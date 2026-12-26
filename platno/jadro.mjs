// Čisté deterministické jádro pro rozložení a fyziku grafů (graph v1).
// Žádné závislosti na prohlížeči ani externích balíčcích — snadno přenositelné do Dartu i C#.

export const VYCHOZI_FYZIKA = Object.freeze({
  repulsion: 800,
  repulsion_max_distance: null,
  gravity: 0.04,
  gravity_center: null,
  damping: 0.85,
  collision_strength: 0.5,
  max_speed: 40,
  settle_threshold: 0.02,
  seed: 1,
});

export const VYCHOZI_HRANICE = Object.freeze({
  mode: "none",
  width: 1200,
  height: 800,
  padding: 24,
});

const VYCHOZI_HRANA_SILY = Object.freeze({
  ideal_distance: 150,
  stiffness: 0.08,
});

const K_REPULSE_GLOBAL = 50;
const K_GRAVITY = 0.05;
const K_SPRING = 0.05;
const K_ATTRACT_DIST = 0.02;
const K_ATTRACT_BASE = 1.0;
const K_REPEL_EDGE = 800;
const K_COLLISION = 0.5;

/**
 * Deterministický 32bitový PRNG (Mulberry32). Bez Math.random().
 */
export function vytvorPrng(seed = 1) {
  let a = (seed | 0) >>> 0;
  return function dalsi() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function vyresHranice(bounds) {
  if (!bounds) return { ...VYCHOZI_HRANICE };
  return {
    mode: bounds.mode ?? VYCHOZI_HRANICE.mode,
    width: bounds.width ?? VYCHOZI_HRANICE.width,
    height: bounds.height ?? VYCHOZI_HRANICE.height,
    padding: bounds.padding ?? VYCHOZI_HRANICE.padding,
  };
}

function vyresFyziku(layout, bounds) {
  const p = layout?.physics ?? {};
  const jeVolny = layout?.mode === "free";
  const stred = p.gravity_center
    ? { x: p.gravity_center.x, y: p.gravity_center.y }
    : bounds.mode !== "none"
      ? { x: bounds.width / 2, y: bounds.height / 2 }
      : { x: 0, y: 0 };

  return {
    repulsion: p.repulsion ?? VYCHOZI_FYZIKA.repulsion,
    repulsion_max_distance:
      p.repulsion_max_distance === undefined
        ? VYCHOZI_FYZIKA.repulsion_max_distance
        : p.repulsion_max_distance,
    gravity: p.gravity ?? (jeVolny ? 0 : VYCHOZI_FYZIKA.gravity),
    gravity_center: stred,
    damping: p.damping ?? (jeVolny ? 0.985 : VYCHOZI_FYZIKA.damping),
    collision_strength: p.collision_strength ?? VYCHOZI_FYZIKA.collision_strength,
    max_speed: p.max_speed ?? VYCHOZI_FYZIKA.max_speed,
    settle_threshold: p.settle_threshold ?? VYCHOZI_FYZIKA.settle_threshold,
    seed: p.seed ?? VYCHOZI_FYZIKA.seed,
  };
}

function nahodnaPoloha(prng, bounds, stred, radius) {
  if (bounds.mode !== "none") {
    const okraj = bounds.padding + radius;
    const minX = okraj;
    const maxX = Math.max(minX + 1, bounds.width - okraj);
    const minY = okraj;
    const maxY = Math.max(minY + 1, bounds.height - okraj);
    return {
      x: minX + prng() * (maxX - minX),
      y: minY + prng() * (maxY - minY),
    };
  }
  const rozsahX = bounds.width * 0.5;
  const rozsahY = bounds.height * 0.5;
  return {
    x: stred.x + (prng() - 0.5) * rozsahX,
    y: stred.y + (prng() - 0.5) * rozsahY,
  };
}

function polohaNaKruhu(index, pocet, stred, prng) {
  const uhel = (2 * Math.PI * index) / Math.max(1, pocet);
  const polomer = 80 + Math.min(240, pocet * 18);
  const chveni = (prng() - 0.5) * 12;
  return {
    x: stred.x + Math.cos(uhel) * polomer + chveni,
    y: stred.y + Math.sin(uhel) * polomer + (prng() - 0.5) * 12,
  };
}

/**
 * Vytvoří simulovatelný stav ze vstupního grafu (graph v1).
 */
export function vytvorStav(graf) {
  const layout = structuredClone(graf.layout ?? { mode: "force" });
  const bounds = vyresHranice(layout.bounds);
  const physics = vyresFyziku(layout, bounds);
  const prng = vytvorPrng(physics.seed);
  const pocet = graf.nodes.length;

  const nodes = graf.nodes.map((n, i) => {
    const radius = n.radius ?? 20;
    let pos;
    if (layout.mode === "random" && !n.pinned) {
      pos = nahodnaPoloha(prng, bounds, physics.gravity_center, radius);
    } else if (n.pos) {
      pos = { x: n.pos.x, y: n.pos.y };
    } else if (layout.mode === "random") {
      pos = nahodnaPoloha(prng, bounds, physics.gravity_center, radius);
    } else {
      pos = polohaNaKruhu(i, pocet, physics.gravity_center, prng);
    }
    return {
      id: n.id,
      label: n.label,
      kind: n.kind,
      group: n.group ?? null,
      x: pos.x,
      y: pos.y,
      vx: n.vel?.x ?? 0,
      vy: n.vel?.y ?? 0,
      pinned: Boolean(n.pinned),
      mass: n.mass ?? 1,
      radius,
      charge: n.charge ?? 1,
      style: n.style ? structuredClone(n.style) : undefined,
      ref: n.ref ? structuredClone(n.ref) : undefined,
      data: n.data ? structuredClone(n.data) : undefined,
    };
  });

  const indexUzlu = new Map(nodes.map((n, i) => [n.id, i]));
  const edges = graf.edges.map((e) => {
    const fromIdx = indexUzlu.get(e.from);
    const toIdx = indexUzlu.get(e.to);
    if (fromIdx === undefined || toIdx === undefined) {
      throw new Error(`Hrana ${e.id} odkazuje na neexistující uzel (${e.from} -> ${e.to}).`);
    }
    return {
      id: e.id,
      from: e.from,
      to: e.to,
      fromIdx,
      toIdx,
      directed: Boolean(e.directed),
      kind: e.kind,
      label: e.label ?? null,
      hasCustomForces: e.forces !== undefined,
      forces: e.forces ? structuredClone(e.forces) : undefined,
      style: e.style ? structuredClone(e.style) : undefined,
      data: e.data ? structuredClone(e.data) : undefined,
    };
  });

  const presets = graf.presets ? structuredClone(graf.presets) : [];

  return {
    id: graf.id,
    title: graf.title,
    description: graf.description ?? null,
    source_project: graf.source_project ?? null,
    layout,
    bounds,
    physics,
    presets,
    nodes,
    edges,
    stepCount: 0,
    energy: 0,
    settled: layout.mode === "pinned" || layout.mode === "random",
  };
}

/**
 * Přerozmístí všechny nezamknuté uzly náhodně a deterministicky ze seedu.
 */
export function rozptylNahodne(stav, seed = stav.physics.seed) {
  const prng = vytvorPrng(seed);
  for (const n of stav.nodes) {
    if (n.pinned) {
      n.vx = 0;
      n.vy = 0;
      continue;
    }
    const pos = nahodnaPoloha(prng, stav.bounds, stav.physics.gravity_center, n.radius);
    n.x = pos.x;
    n.y = pos.y;
    n.vx = 0;
    n.vy = 0;
  }
  stav.physics.seed = seed;
  stav.energy = 0;
  stav.settled = stav.layout.mode === "pinned" || stav.layout.mode === "random";
  return stav;
}

/**
 * Změní režim a parametry plochy; při přepnutí do random uzly deterministicky rozptýlí.
 */
export function zmenRozlozeni(stav, noveLayout) {
  stav.layout = structuredClone(noveLayout);
  stav.bounds = vyresHranice(stav.layout.bounds);
  stav.physics = vyresFyziku(stav.layout, stav.bounds);
  if (stav.layout.mode === "random") {
    rozptylNahodne(stav, stav.physics.seed);
  } else if (stav.layout.mode === "pinned") {
    for (const n of stav.nodes) {
      n.vx = 0;
      n.vy = 0;
    }
    stav.energy = 0;
    stav.settled = true;
  } else {
    stav.settled = false;
  }
  return stav;
}

/**
 * Přepne stav na jednu z pojmenovaných předvoleb v grafu.
 */
export function aplikujPredvolbu(stav, presetId) {
  const predvolba = stav.presets.find((p) => p.id === presetId);
  if (!predvolba) throw new Error(`Neznámá předvolba rozložení: ${presetId}`);
  return zmenRozlozeni(stav, predvolba.layout);
}

function deterministickySmer(i, j) {
  const uhel = ((i * 73856093) ^ (j * 19349663)) * 0.0001;
  return { ux: Math.cos(uhel), uy: Math.sin(uhel) };
}

function omezHranicemi(n, bounds) {
  let blokX = false;
  let blokY = false;
  if (bounds.mode === "none") return { blokX, blokY };
  const okraj = bounds.padding + n.radius;
  const minX = okraj;
  const maxX = Math.max(minX, bounds.width - okraj);
  const minY = okraj;
  const maxY = Math.max(minY, bounds.height - okraj);

  if (bounds.mode === "contain") {
    if (n.x < minX) { n.x = minX; if (n.vx <= 0) { n.vx = 0; blokX = true; } }
    if (n.x > maxX) { n.x = maxX; if (n.vx >= 0) { n.vx = 0; blokX = true; } }
    if (n.y < minY) { n.y = minY; if (n.vy <= 0) { n.vy = 0; blokY = true; } }
    if (n.y > maxY) { n.y = maxY; if (n.vy >= 0) { n.vy = 0; blokY = true; } }
    return { blokX, blokY };
  }

  if (bounds.mode === "bounce") {
    if (n.x < minX) { n.x = minX; n.vx = Math.abs(n.vx) * 0.9; }
    if (n.x > maxX) { n.x = maxX; n.vx = -Math.abs(n.vx) * 0.9; }
    if (n.y < minY) { n.y = minY; n.vy = Math.abs(n.vy) * 0.9; }
    if (n.y > maxY) { n.y = maxY; n.vy = -Math.abs(n.vy) * 0.9; }
    return { blokX, blokY };
  }

  if (bounds.mode === "wrap") {
    const sirka = Math.max(1, maxX - minX);
    const vyska = Math.max(1, maxY - minY);
    if (n.x < minX) n.x = maxX - ((minX - n.x) % sirka);
    if (n.x > maxX) n.x = minX + ((n.x - maxX) % sirka);
    if (n.y < minY) n.y = maxY - ((minY - n.y) % vyska);
    if (n.y > maxY) n.y = minY + ((n.y - maxY) % vyska);
  }
  return { blokX, blokY };
}

/**
 * Jeden deterministický krok simulace.
 * V režimech pinned a random nemění polohy.
 */
export function krok(stav, dt = 1) {
  const rezim = stav.layout.mode;
  if (rezim === "pinned" || rezim === "random") {
    stav.energy = 0;
    stav.settled = true;
    return { stepCount: stav.stepCount, energy: 0, settled: true };
  }

  const { nodes, edges, physics, bounds } = stav;
  const pocet = nodes.length;
  const fx = new Float64Array(pocet);
  const fy = new Float64Array(pocet);

  // 1. Globální odpuzování a kolize párů uzlů
  for (let i = 0; i < pocet; i++) {
    const a = nodes[i];
    for (let j = i + 1; j < pocet; j++) {
      const b = nodes[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const distSq = dx * dx + dy * dy;
      const dist = Math.sqrt(distSq);
      let ux;
      let uy;
      if (dist > 1e-4) {
        ux = dx / dist;
        uy = dy / dist;
      } else {
        ({ ux, uy } = deterministickySmer(i, j));
      }

      if (physics.repulsion > 0) {
        const vDosahu =
          physics.repulsion_max_distance === null || dist <= physics.repulsion_max_distance;
        const naboj = a.charge * b.charge;
        if (vDosahu && naboj !== 0) {
          const sila = (physics.repulsion * K_REPULSE_GLOBAL * naboj) / (distSq + 100);
          fx[i] -= ux * sila;
          fy[i] -= uy * sila;
          fx[j] += ux * sila;
          fy[j] += uy * sila;
        }
      }

      if (physics.collision_strength > 0) {
        const minDist = a.radius + b.radius;
        if (dist < minDist) {
          const prekryv = minDist - dist;
          const kolize = prekryv * physics.collision_strength * K_COLLISION;
          fx[i] -= ux * kolize;
          fy[i] -= uy * kolize;
          fx[j] += ux * kolize;
          fy[j] += uy * kolize;
        }
      }
    }
  }

  // 2. Síly vztahů (hran): přitahování, odpuzování i rovnovážná vzdálenost
  for (const e of edges) {
    if (e.fromIdx === e.toIdx) continue;
    const a = nodes[e.fromIdx];
    const b = nodes[e.toIdx];
    const sily = e.hasCustomForces
      ? e.forces
      : rezim === "force"
        ? VYCHOZI_HRANA_SILY
        : null;
    if (!sily) continue;

    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (sily.min_distance != null && dist < sily.min_distance) continue;
    if (sily.max_distance != null && dist > sily.max_distance) continue;

    let ux;
    let uy;
    if (dist > 1e-4) {
      ux = dx / dist;
      uy = dy / dist;
    } else {
      ({ ux, uy } = deterministickySmer(e.fromIdx, e.toIdx));
    }

    let celkova = 0;

    if (sily.attract > 0) {
      celkova += sily.attract * (dist * K_ATTRACT_DIST + K_ATTRACT_BASE);
    }

    if (sily.repel > 0) {
      celkova -= sily.repel * (K_REPEL_EDGE / (dist + 30));
    }

    if (sily.ideal_distance != null && (sily.stiffness ?? 0) > 0) {
      celkova += sily.stiffness * (dist - sily.ideal_distance) * K_SPRING;
    }

    if (celkova === 0) continue;

    fx[e.fromIdx] += ux * celkova;
    fy[e.fromIdx] += uy * celkova;
    if (!sily.asymmetric) {
      fx[e.toIdx] -= ux * celkova;
      fy[e.toIdx] -= uy * celkova;
    }
  }

  // 3. Přitahování ke středu (gravitace) a integrace pohybu
  let soucetEnergie = 0;
  let soucetSil = 0;
  let pohyblivych = 0;
  const maxSpeedSq = physics.max_speed * physics.max_speed;

  for (let i = 0; i < pocet; i++) {
    const n = nodes[i];
    if (n.pinned) {
      n.vx = 0;
      n.vy = 0;
      continue;
    }
    pohyblivych += 1;

    if (physics.gravity > 0) {
      fx[i] += (physics.gravity_center.x - n.x) * physics.gravity * K_GRAVITY;
      fy[i] += (physics.gravity_center.y - n.y) * physics.gravity * K_GRAVITY;
    }

    const ax = fx[i] / n.mass;
    const ay = fy[i] / n.mass;

    let vx = (n.vx + ax * dt) * physics.damping;
    let vy = (n.vy + ay * dt) * physics.damping;

    const speedSq = vx * vx + vy * vy;
    if (speedSq > maxSpeedSq) {
      const pomer = physics.max_speed / Math.sqrt(speedSq);
      vx *= pomer;
      vy *= pomer;
    }

    n.vx = vx;
    n.vy = vy;
    n.x += vx * dt;
    n.y += vy * dt;

    const { blokX, blokY } = omezHranicemi(n, bounds);
    const effAx = blokX ? 0 : ax;
    const effAy = blokY ? 0 : ay;
    soucetSil += 0.5 * n.mass * (effAx * effAx + effAy * effAy);
    soucetEnergie += 0.5 * n.mass * (n.vx * n.vx + n.vy * n.vy);
  }

  stav.stepCount += 1;
  stav.energy = pohyblivych > 0 ? soucetEnergie / pohyblivych : 0;
  stav.forceEnergy = pohyblivych > 0 ? soucetSil / pohyblivych : 0;
  // Skutečná rovnováha: nízká kinetická energie i zbytková síla (nezastaví se v úvrati kmitu)
  stav.settled =
    stav.energy <= physics.settle_threshold &&
    stav.forceEnergy <= physics.settle_threshold;
  return {
    stepCount: stav.stepCount,
    energy: stav.energy,
    forceEnergy: stav.forceEnergy,
    settled: stav.settled,
  };
}

/**
 * Krokuje simulaci, dokud nedosáhne rovnováhy nebo stropu kroků.
 */
export function usad(stav, { maxSteps = 600, dt = 1 } = {}) {
  if (stav.layout.mode === "pinned" || stav.layout.mode === "random") {
    stav.energy = 0;
    stav.settled = true;
    return { steps: 0, settled: true, energy: 0 };
  }
  let kroku = 0;
  for (let i = 0; i < maxSteps; i++) {
    const vysledek = krok(stav, dt);
    kroku += 1;
    // Aspoň několik kroků necháme rozběhnout rychlosti z klidu
    if (kroku >= 5 && vysledek.settled) {
      return { steps: kroku, settled: true, energy: vysledek.energy };
    }
  }
  return { steps: kroku, settled: stav.settled, energy: stav.energy };
}

/**
 * Převede aktuální stav zpět na platný JSON graph v1 (se zapsanými polohami a rychlostmi).
 */
export function exportujGraf(stav, zaklad = {}) {
  const out = {
    type: "graph",
    schema_version: 1,
    id: stav.id,
    title: stav.title,
    layout: structuredClone(stav.layout),
    nodes: stav.nodes.map((n) => {
      const uzel = {
        id: n.id,
        label: n.label,
        kind: n.kind,
        pos: { x: Number(n.x.toFixed(3)), y: Number(n.y.toFixed(3)) },
        vel: { x: Number(n.vx.toFixed(4)), y: Number(n.vy.toFixed(4)) },
        pinned: n.pinned,
        mass: n.mass,
        radius: n.radius,
        charge: n.charge,
      };
      if (n.group !== null) uzel.group = n.group;
      if (n.style) uzel.style = structuredClone(n.style);
      if (n.ref) uzel.ref = structuredClone(n.ref);
      if (n.data) uzel.data = structuredClone(n.data);
      return uzel;
    }),
    edges: stav.edges.map((e) => {
      const hrana = {
        id: e.id,
        from: e.from,
        to: e.to,
        directed: e.directed,
        kind: e.kind,
      };
      if (e.label !== null) hrana.label = e.label;
      if (e.hasCustomForces && e.forces) hrana.forces = structuredClone(e.forces);
      if (e.style) hrana.style = structuredClone(e.style);
      if (e.data) hrana.data = structuredClone(e.data);
      return hrana;
    }),
  };
  if (stav.description !== null) out.description = stav.description;
  if (stav.source_project !== null) out.source_project = stav.source_project;
  if (zaklad.created_at !== undefined) out.created_at = zaklad.created_at;
  if (zaklad.updated_at !== undefined) out.updated_at = zaklad.updated_at;
  if (stav.presets.length > 0) out.presets = structuredClone(stav.presets);
  if (zaklad.meta !== undefined) out.meta = structuredClone(zaklad.meta);
  return out;
}

// Anglické aliasy pro pohodlí napříč ekosystémem
export const createState = vytvorStav;
export const step = krok;
export const settle = usad;
export const exportGraph = exportujGraf;
