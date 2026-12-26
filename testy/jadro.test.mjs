// Jednotkové testy deterministického fyzikálního jádra platno/jadro.mjs (L1 Krok A2).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
import {
  vytvorStav,
  krok,
  usad,
  zmenRozlozeni,
  aplikujPredvolbu,
  rozptylNahodne,
  exportujGraf,
} from "../platno/jadro.mjs";

const root = process.cwd();
const ajv = new Ajv2020({ allErrors: true, strict: true, allowUnionTypes: true });
ajv.addSchema(JSON.parse(readFileSync(join(root, "docs/ekosystem/common/common.defs.schema.json"), "utf8")));
const validujGraph = ajv.compile(JSON.parse(readFileSync(join(root, "schema/graph.v1.schema.json"), "utf8")));

function vzdalenost(a, b) {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

test("determinismus: dva běhy se stejným seedem dávají bitově shodné polohy", () => {
  const graf = {
    type: "graph",
    schema_version: 1,
    id: "det-test",
    title: "Deterministický graf",
    layout: {
      mode: "force",
      bounds: { mode: "contain", width: 800, height: 600, padding: 20 },
      physics: { repulsion: 700, gravity: 0.05, damping: 0.85, seed: 123 },
    },
    nodes: [
      { id: "a", label: "A", kind: "actor" },
      { id: "b", label: "B", kind: "actor" },
      { id: "c", label: "C", kind: "place", pinned: true, pos: { x: 400, y: 300 } },
      { id: "d", label: "D", kind: "artifact" },
    ],
    edges: [
      { id: "e1", from: "a", to: "b", kind: "trade", forces: { attract: 0.5 } },
      { id: "e2", from: "a", to: "d", kind: "grudge", forces: { repel: 0.6 } },
      { id: "e3", from: "b", to: "c", kind: "near", forces: { ideal_distance: 120, stiffness: 0.3 } },
    ],
  };

  const s1 = vytvorStav(graf);
  const s2 = vytvorStav(graf);
  const r1 = usad(s1, { maxSteps: 400 });
  const r2 = usad(s2, { maxSteps: 400 });

  assert.deepEqual(r1, r2);
  assert.deepEqual(
    s1.nodes.map((n) => [n.id, n.x, n.y, n.vx, n.vy]),
    s2.nodes.map((n) => [n.id, n.x, n.y, n.vx, n.vy]),
  );
  assert.equal(r1.settled, true);
});

test("zamknutý uzel (pinned) a režim pinned se ani nehnou", () => {
  const graf = {
    type: "graph",
    schema_version: 1,
    id: "pin-test",
    title: "Kotva",
    layout: { mode: "force", physics: { repulsion: 1200, gravity: 0.2, seed: 5 } },
    nodes: [
      { id: "kotva", label: "Kotva", kind: "place", pos: { x: 100, y: 150 }, pinned: true },
      { id: "volny", label: "Volný", kind: "actor", pos: { x: 110, y: 150 }, pinned: false },
    ],
    edges: [],
  };

  const stav = vytvorStav(graf);
  usad(stav, { maxSteps: 100 });
  assert.equal(stav.nodes[0].x, 100);
  assert.equal(stav.nodes[0].y, 150);
  assert.notEqual(stav.nodes[1].x, 110);

  zmenRozlozeni(stav, { mode: "pinned" });
  const predX = stav.nodes[1].x;
  krok(stav);
  assert.equal(stav.nodes[1].x, predX);
  assert.equal(stav.settled, true);
});

test("přitahování přiblíží, odpuzování vzdálí a rovnovážná vzdálenost najde střed", () => {
  // 1) Čisté přitahování vs. čisté odpuzování bez globálního odpuzování a gravitace
  const sPritah = vytvorStav({
    type: "graph",
    schema_version: 1,
    id: "att",
    title: "Přitahování",
    layout: { mode: "force", physics: { repulsion: 0, gravity: 0, collision_strength: 0, damping: 0.8 } },
    nodes: [
      { id: "a", label: "A", kind: "actor", pos: { x: 0, y: 0 } },
      { id: "b", label: "B", kind: "actor", pos: { x: 300, y: 0 } },
    ],
    edges: [{ id: "e1", from: "a", to: "b", kind: "ally", forces: { attract: 0.6 } }],
  });
  for (let i = 0; i < 30; i++) krok(sPritah);
  assert.ok(vzdalenost(sPritah.nodes[0], sPritah.nodes[1]) < 200, "přitahované uzly se mají přiblížit");

  const sOdpuz = vytvorStav({
    type: "graph",
    schema_version: 1,
    id: "rep",
    title: "Odpuzování",
    layout: { mode: "force", physics: { repulsion: 0, gravity: 0, collision_strength: 0, damping: 0.8 } },
    nodes: [
      { id: "a", label: "A", kind: "actor", pos: { x: 0, y: 0 } },
      { id: "b", label: "B", kind: "actor", pos: { x: 100, y: 0 } },
    ],
    edges: [{ id: "e1", from: "a", to: "b", kind: "enemy", forces: { repel: 0.8 } }],
  });
  for (let i = 0; i < 30; i++) krok(sOdpuz);
  assert.ok(vzdalenost(sOdpuz.nodes[0], sOdpuz.nodes[1]) > 200, "odpuzované uzly se mají vzdálit");

  // 2) Obojí zároveň: rovnovážná vzdálenost (blíž odpuzuje, dál přitahuje)
  const sRovnovahaBlizko = vytvorStav({
    type: "graph",
    schema_version: 1,
    id: "eq1",
    title: "Rovnováha z blízka",
    layout: { mode: "force", physics: { repulsion: 0, gravity: 0, collision_strength: 0, damping: 0.82 } },
    nodes: [
      { id: "a", label: "A", kind: "actor", pos: { x: 0, y: 0 } },
      { id: "b", label: "B", kind: "actor", pos: { x: 40, y: 0 } },
    ],
    edges: [{ id: "e1", from: "a", to: "b", kind: "orbit", forces: { ideal_distance: 180, stiffness: 0.4 } }],
  });
  const res = usad(sRovnovahaBlizko, { maxSteps: 500 });
  assert.equal(res.settled, true);
  const d = vzdalenost(sRovnovahaBlizko.nodes[0], sRovnovahaBlizko.nodes[1]);
  assert.ok(Math.abs(d - 180) < 3, `očekávána rovnovážná vzdálenost ~180, vyšlo ${d}`);
});

test("více paralelních vztahů (přitahuje i odpuzuje zároveň) a asymetrický vztah", () => {
  // Dva vztahy mezi stejnými uzly: obchod přitahuje, křivda odpuzuje -> rovnováha v mezilehlé vzdálenosti
  const sDual = vytvorStav({
    type: "graph",
    schema_version: 1,
    id: "dual",
    title: "Obchod a křivda",
    layout: { mode: "force", physics: { repulsion: 0, gravity: 0, collision_strength: 0, damping: 0.85 } },
    nodes: [
      { id: "a", label: "A", kind: "actor", pos: { x: 0, y: 0 }, pinned: true },
      { id: "b", label: "B", kind: "actor", pos: { x: 50, y: 0 } },
    ],
    edges: [
      { id: "obchod", from: "a", to: "b", kind: "trade", forces: { attract: 0.5 } },
      { id: "krivda", from: "a", to: "b", kind: "grudge", forces: { repel: 0.8 } },
    ],
  });
  const rDual = usad(sDual, { maxSteps: 600 });
  assert.equal(rDual.settled, true);
  const dDual = vzdalenost(sDual.nodes[0], sDual.nodes[1]);
  assert.ok(dDual > 80 && dDual < 350, `rovnováha mezi obchodem a křivdou má být mezi 80 a 350, vyšlo ${dDual}`);

  // Asymetrický vztah: from je tažen k to, ale to se nehne
  const sAsym = vytvorStav({
    type: "graph",
    schema_version: 1,
    id: "asym",
    title: "Asymetrie",
    layout: { mode: "force", physics: { repulsion: 0, gravity: 0, collision_strength: 0, damping: 0.85 } },
    nodes: [
      { id: "nasledovnik", label: "Následovník", kind: "actor", pos: { x: 0, y: 0 } },
      { id: "cil", label: "Cíl", kind: "actor", pos: { x: 200, y: 0 } },
    ],
    edges: [{ id: "sleduje", from: "nasledovnik", to: "cil", directed: true, kind: "follow", forces: { attract: 0.5, asymmetric: true } }],
  });
  for (let i = 0; i < 20; i++) krok(sAsym);
  assert.ok(sAsym.nodes[0].x > 20, "uzel from se má přiblížit k cíli");
  assert.equal(sAsym.nodes[1].x, 200, "uzel to u asymetrické hrany nemá být tažen");
});

test("režim free s ohraničením bounce a wrap, přepnutí předvolby a export projde schématem", () => {
  const graf = {
    type: "graph",
    schema_version: 1,
    id: "free-test",
    title: "Volný let",
    layout: {
      mode: "free",
      bounds: { mode: "bounce", width: 200, height: 200, padding: 10 },
      physics: { repulsion: 0, gravity: 0, damping: 1, collision_strength: 0, seed: 9 },
    },
    presets: [
      { id: "nahodne", label: "Náhodně", layout: { mode: "random", bounds: { mode: "contain", width: 200, height: 200, padding: 10 }, physics: { seed: 99 } } },
    ],
    nodes: [
      { id: "u1", label: "Letec", kind: "tile", pos: { x: 170, y: 100 }, vel: { x: 15, y: 0 }, radius: 10 },
    ],
    edges: [],
  };

  const stav = vytvorStav(graf);
  krok(stav);
  krok(stav);
  assert.ok(stav.nodes[0].vx < 0, "po nárazu do pravé stěny se má uzel odrazit zpět");
  assert.ok(stav.nodes[0].x <= 180);

  // Wrap přes levý okraj
  zmenRozlozeni(stav, {
    mode: "free",
    bounds: { mode: "wrap", width: 200, height: 200, padding: 10 },
    physics: { repulsion: 0, gravity: 0, damping: 1, collision_strength: 0 },
  });
  stav.nodes[0].x = 25;
  stav.nodes[0].vx = -20;
  krok(stav);
  assert.ok(stav.nodes[0].x > 150, `u wrap má uzel přejít na pravou stranu, x=${stav.nodes[0].x}`);

  // Předvolba + rozptyl + validní export
  aplikujPredvolbu(stav, "nahodne");
  const x1 = stav.nodes[0].x;
  rozptylNahodne(stav, 100);
  assert.notEqual(stav.nodes[0].x, x1);

  const exportovany = exportujGraf(stav, graf);
  assert.ok(validujGraph(exportovany), ajv.errorsText(validujGraph.errors));
});

test("odpuzované uzly v ohraničení contain se u stěn řádně usadí do rovnováhy", () => {
  const stav = vytvorStav({
    type: "graph",
    schema_version: 1,
    id: "wall-settle",
    title: "Stěny contain",
    layout: {
      mode: "force",
      bounds: { mode: "contain", width: 200, height: 200, padding: 10 },
      physics: { repulsion: 1200, gravity: 0, damping: 0.85, seed: 1 },
    },
    nodes: [
      { id: "a", label: "A", kind: "actor", pos: { x: 90, y: 100 }, radius: 10 },
      { id: "b", label: "B", kind: "actor", pos: { x: 110, y: 100 }, radius: 10 },
    ],
    edges: [],
  });
  const res = usad(stav, { maxSteps: 200 });
  assert.equal(res.settled, true);
  assert.equal(stav.nodes[0].x, 20);
  assert.equal(stav.nodes[1].x, 180);
});
