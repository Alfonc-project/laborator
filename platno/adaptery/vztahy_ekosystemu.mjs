// Adaptér: převod docs/ekosystem/data/vztahy.json (relations v1) na graph v1.
// Čistá funkce bez vedlejších efektů, použitelná v testech, na serveru i v Domov Admin.

const PROJEKT_STYL = {
  knihovna: { label: "Knihovna", color: "#3b82f6", shape: "hex", group: "jadro", pinned: true, pos: { x: 600, y: 400 }, mass: 4, radius: 30 },
  domov: { label: "Domov (Admin)", color: "#10b981", shape: "rect", group: "jadro", mass: 3, radius: 26 },
  oko: { label: "OKO", color: "#06b6d4", shape: "rect", group: "jadro", mass: 2.5, radius: 24 },
  laborator: { label: "Laboratoř", color: "#f59e0b", shape: "rect", group: "stavba", mass: 2.5, radius: 25 },
  "adel-4x": { label: "Adel 4X", color: "#a855f7", shape: "rect", group: "stavba", mass: 2.5, radius: 25 },
  thinkcentre: { label: "ThinkCentre", color: "#64748b", shape: "pill", group: "stroje", mass: 2, radius: 22 },
  edo: { label: "Edo (pozastaven)", color: "#6b7280", shape: "pill", group: "pozastaveno", mass: 1.5, radius: 20 },
  adel: { label: "Svět Adel", color: "#c084fc", shape: "diamond", group: "obsah", mass: 1.8, radius: 22 },
  vyzkum: { label: "Výzkum", color: "#ec4899", shape: "diamond", group: "vyhled", mass: 1.5, radius: 20 },
  vse: { label: "Všechny projekty", color: "#94a3b8", shape: "circle", group: "ekosystem", mass: 2, radius: 22 },
};

const SMER_BARVA = {
  vystavuje: "#3b82f6",
  prevzal: "#10b981",
  pouziva: "#06b6d4",
  sdili: "#8b5cf6",
  uci: "#f59e0b",
  ceka_na: "#f97316",
};

function silyProVztah(stav, smer, pocet = 1) {
  const vaha = Math.min(2.2, 1 + (pocet - 1) * 0.25);
  if (stav === "pozastaveno") {
    return { repel: 0.22, ideal_distance: 310, stiffness: 0.05 };
  }
  if (stav === "ceka" || smer === "ceka_na") {
    return { ideal_distance: 235, stiffness: 0.08 * vaha };
  }
  return {
    attract: Number((0.14 * vaha).toFixed(3)),
    ideal_distance: 205,
    stiffness: Number((0.12 * vaha).toFixed(3)),
  };
}

function stylHrany(stav, smer, pocet = 1) {
  return {
    color: stav === "pozastaveno" ? "#6b7280" : (SMER_BARVA[smer] ?? "#94a3b8"),
    width: Math.min(4.5, 1.4 + Math.log2(pocet) * 0.9),
    line: stav === "pozastaveno" ? "dotted" : stav === "ceka" ? "dashed" : "solid",
  };
}

/**
 * Převede objekt z vztahy.json na platný graf graph v1.
 */
export function prevedVztahyNaGraf(vztahyData, { jenAktivni = false, seskupitPary = true } = {}) {
  const polozky = (vztahyData?.items ?? []).filter((it) => !jenAktivni || it.state !== "pozastaveno");

  const stupen = new Map();
  for (const it of polozky) {
    stupen.set(it.from, (stupen.get(it.from) ?? 0) + 1);
    stupen.set(it.to, (stupen.get(it.to) ?? 0) + 1);
  }

  const jmenaUzlu = [...stupen.keys()].sort();
  const nodes = jmenaUzlu.map((id, i) => {
    const info = PROJEKT_STYL[id] ?? {
      label: id,
      color: "#64748b",
      shape: "pill",
      group: "jine",
      mass: 1.5,
      radius: 20,
    };
    const uhel = (2 * Math.PI * i) / Math.max(1, jmenaUzlu.length);
    const vychoziPos = info.pos ?? {
      x: Number((600 + Math.cos(uhel) * 260).toFixed(1)),
      y: Number((400 + Math.sin(uhel) * 210).toFixed(1)),
    };
    const uzel = {
      id,
      label: info.label,
      kind: id === "vse" ? "group" : "project",
      group: info.group,
      pos: vychoziPos,
      pinned: Boolean(info.pinned),
      mass: info.mass,
      radius: info.radius,
      charge: id === "edo" ? 1.4 : 1,
      style: { color: info.color, shape: info.shape },
      ref: { project: "knihovna", type: "project", id },
      data: {
        pocet_vazeb: stupen.get(id) ?? 0,
      },
    };
    return uzel;
  });

  let edges;
  if (seskupitPary) {
    const skupiny = new Map();
    for (const it of polozky) {
      const klic = `${it.from}__${it.to}__${it.direction}__${it.state}`;
      if (!skupiny.has(klic)) {
        skupiny.set(klic, {
          from: it.from,
          to: it.to,
          direction: it.direction,
          state: it.state,
          levels: new Set(),
          items: [],
        });
      }
      const g = skupiny.get(klic);
      g.levels.add(it.level);
      g.items.push({ id: it.id, level: it.level, what: it.what, since: it.since, basis: it.basis });
    }
    let idx = 1;
    edges = [...skupiny.values()].map((g) => {
      const pocet = g.items.length;
      const popisek = pocet > 1 ? `${g.direction} (${pocet}×)` : g.direction;
      return {
        id: `rel-${String(idx++).padStart(3, "0")}`,
        from: g.from,
        to: g.to,
        directed: g.direction !== "sdili",
        kind: g.direction,
        label: popisek,
        forces: silyProVztah(g.state, g.direction, pocet),
        style: stylHrany(g.state, g.direction, pocet),
        data: {
          state: g.state,
          levels: [...g.levels],
          count: pocet,
          items: g.items,
        },
      };
    });
  } else {
    edges = polozky.map((it) => ({
      id: it.id,
      from: it.from,
      to: it.to,
      directed: it.direction !== "sdili",
      kind: it.direction,
      label: `${it.direction}: ${it.level}`,
      forces: silyProVztah(it.state, it.direction, 1),
      style: stylHrany(it.state, it.direction, 1),
      data: {
        level: it.level,
        state: it.state,
        what: it.what,
        since: it.since,
        basis: it.basis,
      },
    }));
  }

  return {
    type: "graph",
    schema_version: 1,
    id: "ekosystem-vztahy",
    title: "Ekosystém — reálné vztahy projektů (vztahy.json)",
    description: `Vygenerováno z docs/ekosystem/data/vztahy.json (${polozky.length} vazeb Knihovny). Knihovna je zakotvená ve středu, pozastavený Edo má jemné odpuzování na okraj.`,
    source_project: "knihovna",
    layout: {
      mode: "force",
      bounds: { mode: "contain", width: 1200, height: 800, padding: 48 },
      physics: {
        repulsion: 1400,
        gravity: 0.05,
        gravity_center: { x: 600, y: 400 },
        damping: 0.84,
        collision_strength: 0.9,
        max_speed: 35,
        settle_threshold: 0.02,
        seed: 42,
      },
    },
    presets: [
      {
        id: "rovnovaha",
        label: "Rovnovážné vztahy",
        layout: {
          mode: "force",
          bounds: { mode: "contain", width: 1200, height: 800, padding: 48 },
          physics: { repulsion: 1400, gravity: 0.05, damping: 0.84, collision_strength: 0.9, seed: 42 },
        },
      },
      {
        id: "zamknuto",
        label: "Zamknutý přehled",
        layout: { mode: "pinned", bounds: { mode: "contain", width: 1200, height: 800, padding: 48 } },
      },
      {
        id: "volny-let",
        label: "Volný prostor (odrazy)",
        layout: {
          mode: "free",
          bounds: { mode: "bounce", width: 1200, height: 800, padding: 48 },
          physics: { repulsion: 600, gravity: 0, damping: 0.985, collision_strength: 0.7, seed: 42 },
        },
      },
      {
        id: "nahodny",
        label: "Náhodný rozptyl",
        layout: {
          mode: "random",
          bounds: { mode: "contain", width: 1200, height: 800, padding: 48 },
          physics: { seed: 42 },
        },
      },
    ],
    nodes,
    edges,
    meta: {
      source_file: "docs/ekosystem/data/vztahy.json",
      total_source_relations: polozky.length,
      grouped: seskupitPary,
    },
  };
}
