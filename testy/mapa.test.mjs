import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_THEME,
  SCHEMATIC_THEME,
  VIEWBOX_WIDTH,
  VIEWBOX_HEIGHT,
  PAD_X,
  PAD_Y,
  areaOutlinePath,
  normalizeView,
  buildMapMarkup,
  mountMap,
  mergeTheme,
} from "../platno/mapa/mapa.mjs";
import { vytvorServer } from "../platno/server.mjs";

// Minimal synthetic DOM for testing mountMap in Node without external dependencies.
function createFakeDocument() {
  class FakeClassList {
    constructor() {
      this.set = new Set();
    }
    add(...names) {
      for (const n of names) this.set.add(n);
    }
    remove(...names) {
      for (const n of names) this.set.delete(n);
    }
    contains(name) {
      return this.set.has(name);
    }
  }

  class FakeElement {
    constructor(tagName, ownerDocument) {
      this.tagName = tagName;
      this.ownerDocument = ownerDocument;
      this.attributes = new Map();
      this.children = [];
      this.parentNode = null;
      this.listeners = new Map();
      this.classList = new FakeClassList();
      this._innerHTML = "";
      this.textContent = "";
      this.className = "";
      this.disabled = false;
      this.type = "";
    }
    set innerHTML(val) {
      this._innerHTML = String(val ?? "");
      if (this._innerHTML === "") this.children = [];
    }
    get innerHTML() {
      return this._innerHTML;
    }
    setAttribute(name, value) {
      this.attributes.set(name, String(value));
      if (name === "class") this.className = String(value);
    }
    getAttribute(name) {
      return this.attributes.has(name) ? this.attributes.get(name) : null;
    }
    appendChild(child) {
      child.parentNode = this;
      this.children.push(child);
      return child;
    }
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, new Set());
      this.listeners.get(type).add(fn);
    }
    removeEventListener(type, fn) {
      this.listeners.get(type)?.delete(fn);
    }
    dispatch(type, event = {}) {
      const evt = {
        type,
        target: this,
        preventDefault() {},
        ...event,
      };
      for (const fn of [...(this.listeners.get(type) ?? [])]) {
        fn(evt);
      }
    }
    getBoundingClientRect() {
      return { left: 0, top: 0, width: VIEWBOX_WIDTH, height: VIEWBOX_HEIGHT };
    }
    findFirst(predicate) {
      if (predicate(this)) return this;
      for (const c of this.children) {
        const hit = c.findFirst(predicate);
        if (hit) return hit;
      }
      return null;
    }
  }

  const doc = {
    createElement(tag) {
      return new FakeElement(tag, doc);
    },
    createElementNS(_ns, tag) {
      return new FakeElement(tag, doc);
    },
  };
  return doc;
}

const SAMPLE_TWO_NODES = Object.freeze({
  lang: "cs",
  sites: [
    { id: "mine", kind: "mine", x: 18, y: 50, label: "Důl" },
    { id: "forge", kind: "forge", x: 82, y: 50, label: "Kovárna" },
  ],
  links: [
    { id: "bridge", from: "mine", to: "forge", open: true, capacity: 6, flow: 6 },
  ],
  selected: "bridge",
  heroAt: "forge",
});

const SAMPLE_CITY = Object.freeze({
  lang: "cs",
  sites: [
    { id: "mine", kind: "mine", x: 14, y: 46, label: "Důl" },
    { id: "warehouse", kind: "warehouse", x: 46, y: 42, label: "Sklad" },
    { id: "forge", kind: "forge", x: 76, y: 28, label: "Kovárna" },
    { id: "farm", kind: "farm", x: 84, y: 74, label: "Statek" },
    { id: "housing", kind: "housing", x: 36, y: 80, label: "Bydlení" },
  ],
  links: [
    { id: "bridge", from: "mine", to: "warehouse", open: false, capacity: 6, flow: 0 },
    { id: "detour-ferry", from: "mine", to: "warehouse", open: true, capacity: 4, flow: 4 },
    { id: "road-ore", from: "warehouse", to: "forge", open: true, capacity: 6, flow: 4 },
  ],
  selected: "mine",
  heroAt: "warehouse",
});

test("normalizeView dodrží souřadnice 0–100, nemění vstup a odliší paralelní spoje", () => {
  const snapshot = JSON.stringify(SAMPLE_CITY);
  const model = normalizeView(SAMPLE_CITY);
  assert.equal(JSON.stringify(SAMPLE_CITY), snapshot);

  assert.equal(model.lang, "cs");
  assert.equal(model.sites.length, 5);
  assert.equal(model.links.length, 3);
  assert.equal(model.heroAt, "warehouse");
  assert.equal(model.selected, "mine");

  for (const s of model.sites) {
    assert.ok(s.x >= PAD_X && s.x <= VIEWBOX_WIDTH - PAD_X);
    assert.ok(s.y >= PAD_Y && s.y <= VIEWBOX_HEIGHT - PAD_Y);
  }

  // Parallel links between mine and warehouse must curve apart with distinct SVG paths.
  const bridge = model.links.find((l) => l.id === "bridge");
  const detour = model.links.find((l) => l.id === "detour-ferry");
  assert.equal(bridge.bridge, true);
  assert.equal(bridge.open, false);
  assert.equal(detour.bridge, false);
  assert.equal(detour.open, true);
  assert.ok(bridge.geometry.d.includes(" Q "));
  assert.ok(detour.geometry.d.includes(" Q "));
  assert.notEqual(bridge.geometry.d, detour.geometry.d);
  const midSeparation = Math.hypot(
    bridge.geometry.midX - detour.geometry.midX,
    bridge.geometry.midY - detour.geometry.midY,
  );
  assert.ok(midSeparation >= 50, `Očekáván rozestup paralelních spojů >= 50 px, vyšlo ${midSeparation}`);
});

test("buildMapMarkup vykreslí všech 5 druhů míst, hrdinu, most, přerušení, cs/en a escapuje znaky", () => {
  const modelCs = normalizeView(SAMPLE_CITY);
  const svgCs = buildMapMarkup(modelCs, DEFAULT_THEME);

  for (const kind of ["mine", "warehouse", "forge", "farm", "housing"]) {
    assert.ok(svgCs.includes(`data-kind="${kind}"`), `Chybí druh místa ${kind}`);
  }
  assert.ok(svgCs.includes('data-hero-at="warehouse"'));
  assert.ok(svgCs.includes('data-select-id="bridge"'));
  assert.ok(svgCs.includes('data-open="false"'));
  assert.ok(svgCs.includes('data-bridge="true"'));
  assert.ok(svgCs.includes("adel-map-break"));
  assert.ok(svgCs.includes("✕ přerušeno"));
  assert.ok(svgCs.includes(">4/4<"));

  const modelEn = normalizeView({
    ...SAMPLE_CITY,
    lang: "en",
    sites: [
      ...SAMPLE_CITY.sites.slice(0, 4),
      { id: "housing", kind: "housing", x: 36, y: 80, label: 'Housing <North> & "East"' },
    ],
  });
  const svgEn = buildMapMarkup(modelEn, DEFAULT_THEME);
  assert.ok(svgEn.includes("✕ closed"));
  assert.ok(svgEn.includes("Housing &lt;North&gt; &amp; &quot;East&quot;"));
  assert.ok(!svgEn.includes("<North>"));
});

test("mountMap podporuje opakovaný render, onSelect pro místo i spoj, ignoruje tah a umí vyměnit styl", () => {
  const doc = createFakeDocument();
  const host = doc.createElement("div");
  const selected = [];

  const render = mountMap(host, (id) => selected.push(id));
  assert.equal(typeof render, "function");

  render(SAMPLE_TWO_NODES);
  const root = host.children[0];
  const svg = root.findFirst((el) => el.tagName === "svg");
  const world = root.findFirst((el) => el.getAttribute("data-layer") === "world");
  const legend = root.findFirst((el) => el.className === "adel-map-legend");
  assert.ok(svg && world && legend);

  assert.ok(world.innerHTML.includes('data-select-id="bridge"'));
  assert.ok(world.innerHTML.includes('data-hero-at="forge"'));
  assert.ok(world.innerHTML.includes(">6/6<"));
  assert.ok(legend.innerHTML.includes("Otevřený spoj"));

  // Clean tap on a link calls onSelect("bridge").
  const linkTarget = doc.createElement("path");
  const linkGroup = doc.createElement("g");
  linkGroup.setAttribute("data-select-id", "bridge");
  linkGroup.appendChild(linkTarget);
  svg.dispatch("pointerdown", { pointerId: 1, pointerType: "touch", clientX: 200, clientY: 200, target: linkTarget });
  svg.dispatch("pointerup", { pointerId: 1, pointerType: "touch", clientX: 201, clientY: 201, target: linkTarget });
  assert.deepEqual(selected, ["bridge"]);

  // Dragging over a site must NOT trigger onSelect.
  const siteGroup = doc.createElement("g");
  siteGroup.setAttribute("data-select-id", "mine");
  svg.dispatch("pointerdown", { pointerId: 2, pointerType: "touch", clientX: 100, clientY: 100, target: siteGroup });
  svg.dispatch("pointermove", { pointerId: 2, pointerType: "touch", clientX: 145, clientY: 120, target: siteGroup });
  svg.dispatch("pointerup", { pointerId: 2, pointerType: "touch", clientX: 145, clientY: 120, target: siteGroup });
  assert.deepEqual(selected, ["bridge"]);

  // Keyboard Enter on site triggers onSelect("mine").
  svg.dispatch("keydown", { key: "Enter", target: siteGroup });
  assert.deepEqual(selected, ["bridge", "mine"]);

  // Re-render without remounting: break bridge, move hero to mine, switch to EN.
  render({
    ...SAMPLE_TWO_NODES,
    lang: "en",
    links: [{ id: "bridge", from: "mine", to: "forge", open: false, capacity: 6, flow: 0 }],
    selected: "mine",
    heroAt: "mine",
  });
  assert.equal(host.children[0], root, "Opakovaný render nesmí znovu montovat kořen");
  assert.ok(world.innerHTML.includes('data-hero-at="mine"'));
  assert.ok(world.innerHTML.includes("✕ closed"));
  assert.ok(legend.innerHTML.includes("Broken link"));

  // Theme swap changes visuals while keeping exact site coordinates and state.
  const customTheme = mergeTheme(SCHEMATIC_THEME, {
    id: "custom-test",
    icons: { mine: '<rect class="custom-mine-icon" x="-8" y="-8" width="16" height="16"/>' },
  });
  render.setTheme(customTheme);
  assert.equal(root.getAttribute("data-theme"), "custom-test");
  assert.ok(world.innerHTML.includes("custom-mine-icon"));
  assert.ok(world.innerHTML.includes('data-hero-at="mine"'));

  // Destroy detaches listeners and cleans up host element.
  render.destroy();
  assert.equal(host.innerHTML, "");
  assert.equal(svg.listeners.get("pointerdown")?.size ?? 0, 0);
});

const SAMPLE_V2 = Object.freeze({
  lang: "cs",
  areas: [
    { id: "hill", kind: "mining", x: 3, y: 14, label: "Rudný vrch", hero: false, slots: ["mine", null] },
    { id: "old-town", kind: "civil", x: 10, y: 96, label: "Staré město", hero: false, slots: ["housing", "building", null] },
    { id: "smithy", kind: "industrial", x: 66, y: 6, label: "Kovářská", hero: true, slots: ["forge", null, null] },
    { id: "riverside", kind: "industrial", x: 100, y: 48, label: "Podříčí", hero: false, slots: ["mill", null] },
    { id: "fields", kind: "field", x: 76, y: 98, label: "Jižní pole", hero: false, slots: ["farm", null] },
  ],
  junctions: [
    { id: "west", x: 27, y: 50 },
    { id: "east", x: 64, y: 50 },
  ],
  roads: [
    { id: "bridge", from: "west", to: "east", level: "main", open: false, flow: 0, capacity: 80, planned: false },
    { id: "detour", from: "west", to: "east", level: "side", open: true, flow: 36, capacity: 36, planned: false },
    { id: "bypass", from: "west", to: "east", level: "main", open: true, flow: null, capacity: 80, planned: true },
    { id: "hill-road", from: "hill", to: "west", level: "side", open: true, flow: null, capacity: 36, planned: false },
    { id: "riverside-road", from: "riverside", to: "east", level: "side", open: true, flow: 18, capacity: 36, planned: false },
  ],
  selected: "detour",
});

test("v2: normalizeView a buildMapMarkup vykreslí oblasti se sloty, křižovatky, obě úrovně cest a stavy", () => {
  const snapshot = JSON.stringify(SAMPLE_V2);
  const model = normalizeView(SAMPLE_V2);
  assert.equal(JSON.stringify(SAMPLE_V2), snapshot);
  assert.equal(model.version, 2);
  assert.equal(model.areas.length, 5);
  assert.equal(model.junctions.length, 2);
  assert.equal(model.roads.length, 5);

  // Edge areas (x=100, y=98) stay clamped inside the viewBox.
  for (const a of model.areas) {
    assert.ok(a.box.x >= 0 && a.box.x + a.box.w <= VIEWBOX_WIDTH, `Oblast ${a.id} přetéká vodorovně`);
    assert.ok(a.box.y >= 0 && a.box.y + a.box.h <= VIEWBOX_HEIGHT, `Oblast ${a.id} přetéká svisle`);
    assert.ok(a.outlinePath.startsWith("M ") && a.outlinePath.endsWith(" Z"));
  }

  // Polygon hook works cleanly for future polygon area outlines.
  const polyPath = areaOutlinePath({ polygon: [[10, 10], [40, 10], [30, 40]] }, model.areas[0].box);
  assert.ok(polyPath.startsWith("M ") && polyPath.includes(" L ") && polyPath.endsWith(" Z"));

  // Parallel roads between west and east have distinct paths and proper state flags.
  const bridge = model.roads.find((r) => r.id === "bridge");
  const detour = model.roads.find((r) => r.id === "detour");
  const bypass = model.roads.find((r) => r.id === "bypass");
  const hillRoad = model.roads.find((r) => r.id === "hill-road");
  assert.equal(bridge.level, "main");
  assert.equal(bridge.open, false);
  assert.equal(detour.level, "side");
  assert.equal(detour.full, true);
  assert.equal(bypass.planned, true);
  assert.equal(hillRoad.flow, null);
  assert.notEqual(bridge.geometry.d, detour.geometry.d);
  assert.notEqual(detour.geometry.d, bypass.geometry.d);

  const svgCs = buildMapMarkup(model, DEFAULT_THEME);
  // All 4 area kinds and area shapes as <path>.
  for (const kind of ["mining", "civil", "industrial", "field"]) {
    assert.ok(svgCs.includes(`data-entity="area" data-kind="${kind}"`), `Chybí druh oblasti ${kind}`);
  }
  assert.ok(svgCs.includes('class="adel-map-area-shape"'));
  // Filled slots (including mill), building slot, and empty slot.
  for (const bKind of ["mine", "forge", "farm", "mill", "housing", "building"]) {
    assert.ok(svgCs.includes(`data-slot-kind="${bKind}"`), `Chybí slot ${bKind}`);
  }
  assert.ok(svgCs.includes('data-slot-state="empty"'));
  assert.ok(svgCs.includes('data-hero-at="smithy"'));
  // Junctions are selectable without text captions.
  assert.ok(svgCs.includes('data-select-id="west" data-entity="junction"'));
  assert.ok(svgCs.includes('data-select-id="east" data-entity="junction"'));
  // Roads distinguish main vs side widths, full vs open vs closed vs planned, and null flow.
  assert.ok(svgCs.includes('data-select-id="bridge" data-entity="road" data-level="main" data-state="closed"'));
  assert.ok(svgCs.includes('data-select-id="detour" data-entity="road" data-level="side" data-state="full"'));
  assert.ok(svgCs.includes('data-select-id="bypass" data-entity="road" data-level="main" data-state="planned"'));
  assert.ok(svgCs.includes(">36/36<"));
  assert.ok(svgCs.includes(">·/36<"));
  assert.ok(svgCs.includes("… ve stavbě"));
  assert.ok(svgCs.includes('stroke-width="22"'), "Hlavní cesta musí být širší");
  assert.ok(svgCs.includes('stroke-width="13"'), "Vedlejší cesta musí být užší");

  // English labels and schematic dark theme work cleanly too.
  const modelEn = normalizeView({ ...SAMPLE_V2, lang: "en" });
  const svgEnDark = buildMapMarkup(modelEn, SCHEMATIC_THEME);
  assert.ok(svgEnDark.includes("… planned"));
  assert.ok(svgEnDark.includes("Junction west"));
});

test("v2: mountMap vybírá oblast, křižovatku i cestu a zachová stav při přepnutí motivu", () => {
  const doc = createFakeDocument();
  const host = doc.createElement("div");
  const picked = [];

  const render = mountMap(host, (id) => picked.push(id));
  render(SAMPLE_V2);

  const root = host.children[0];
  const svg = root.findFirst((el) => el.tagName === "svg");
  const world = root.findFirst((el) => el.getAttribute("data-layer") === "world");
  const legend = root.findFirst((el) => el.className === "adel-map-legend");

  assert.ok(legend.innerHTML.includes("Plná"));
  assert.ok(legend.innerHTML.includes("Ve stavbě"));

  for (const id of ["riverside", "west", "detour"]) {
    const node = doc.createElement("g");
    node.setAttribute("data-select-id", id);
    svg.dispatch("pointerdown", { pointerId: 1, pointerType: "touch", clientX: 50, clientY: 50, target: node });
    svg.dispatch("pointerup", { pointerId: 1, pointerType: "touch", clientX: 50, clientY: 50, target: node });
  }
  assert.deepEqual(picked, ["riverside", "west", "detour"]);

  render.setTheme(SCHEMATIC_THEME);
  assert.equal(root.getAttribute("data-theme"), "schematic");
  assert.ok(world.innerHTML.includes('data-select-id="riverside"'));
  assert.ok(world.innerHTML.includes('data-hero-at="smithy"'));

  render.destroy();
});

test("server plátna servíruje živou ukázku mapy (/mapa -> /mapa/ a /mapa/mapa.mjs)", async () => {
  const server = vytvorServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    const rRedirect = await fetch(`${base}/mapa`, { redirect: "manual" });
    assert.equal(rRedirect.status, 302);
    assert.equal(rRedirect.headers.get("location"), "/mapa/");

    const rHtml = await fetch(`${base}/mapa/`);
    assert.equal(rHtml.status, 200);
    const html = await rHtml.text();
    assert.ok(html.includes('from "./mapa.mjs"'));

    const rMod = await fetch(`${base}/mapa/mapa.mjs`);
    assert.equal(rMod.status, 200);
    const js = await rMod.text();
    assert.ok(js.includes("export function mountMap("));
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
