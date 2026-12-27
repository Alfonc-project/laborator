// Testy schématu graph.v1 (Krok A1, sdílené plátno volných a silových grafů).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
import { vytvorStav, usad, exportujGraf } from "../platno/jadro.mjs";

const root = process.cwd();
const ajv = new Ajv2020({ allErrors: true, strict: true, allowUnionTypes: true });
ajv.addSchema(JSON.parse(readFileSync(join(root, "docs/ekosystem/common/common.defs.schema.json"), "utf8")));
const validuj = ajv.compile(JSON.parse(readFileSync(join(root, "schema/graph.v1.schema.json"), "utf8")));

function overIntegritu(graf) {
  const uzly = new Set();
  for (const n of graf.nodes) {
    if (uzly.has(n.id)) return `duplicitní uzel ${n.id}`;
    uzly.add(n.id);
  }
  const hrany = new Set();
  for (const e of graf.edges) {
    if (hrany.has(e.id)) return `duplicitní hrana ${e.id}`;
    hrany.add(e.id);
    if (!uzly.has(e.from)) return `hrana ${e.id} odkazuje na neznámý uzel from=${e.from}`;
    if (!uzly.has(e.to)) return `hrana ${e.id} odkazuje na neznámý uzel to=${e.to}`;
  }
  return null;
}

const vzorAdel = {
  type: "graph",
  schema_version: 1,
  id: "adel-vztahy-ukazka",
  title: "Adel: rody a svatyně",
  description: "Ukázka přitahování, odpuzování i obou sil zároveň.",
  source_project: "adel-4x",
  created_at: "2026-12-26T17:55:00Z",
  updated_at: "2026-12-26T17:55:00Z",
  layout: {
    mode: "force",
    bounds: { mode: "contain", width: 1200, height: 800, padding: 32 },
    physics: {
      repulsion: 900,
      repulsion_max_distance: 600,
      gravity: 0.04,
      gravity_center: { x: 600, y: 400 },
      damping: 0.85,
      collision_strength: 0.8,
      max_speed: 40,
      settle_threshold: 0.05,
      seed: 42,
    },
  },
  presets: [
    { id: "mapa", label: "Zamknutá mapa", layout: { mode: "pinned" } },
    {
      id: "volny-let",
      label: "Volný pohyb",
      layout: {
        mode: "free",
        bounds: { mode: "bounce", width: 1200, height: 800 },
        physics: { repulsion: 400, gravity: 0, damping: 0.98, seed: 42 },
      },
    },
  ],
  nodes: [
    {
      id: "misto-svatyne",
      label: "Zatopená svatyně",
      kind: "place",
      group: "mista",
      pos: { x: 600, y: 400 },
      pinned: true,
      mass: 5,
      radius: 28,
      charge: 0.5,
      style: { color: "#4f83cc", shape: "hex", icon: "temple" },
      ref: { project: "adel-4x", type: "place", id: "svatyne-01" },
      data: { scale: "region" },
    },
    {
      id: "rod-horniku",
      label: "Hornický rod",
      kind: "actor",
      group: "rody",
      pos: { x: 350, y: 380 },
      vel: { x: 1.5, y: -0.5 },
      pinned: false,
      mass: 2,
      radius: 22,
      charge: 1.2,
      style: { color: "#d97706", shape: "pill" },
    },
    {
      id: "rada-knezstvi",
      label: "Kněžská rada",
      kind: "actor",
      group: "instituce",
      pinned: false,
      mass: 1.5,
      radius: 20,
    },
  ],
  edges: [
    {
      id: "e-obchod",
      from: "rod-horniku",
      to: "rada-knezstvi",
      directed: false,
      kind: "trade",
      label: "obchod (přitahuje)",
      forces: { attract: 0.6, ideal_distance: 180, stiffness: 0.25 },
      style: { color: "#16a34a", width: 2, line: "solid" },
      data: { trust: 0.3 },
    },
    {
      id: "e-krivda",
      from: "rod-horniku",
      to: "rada-knezstvi",
      directed: true,
      kind: "grudge",
      label: "křivda (odpuzuje)",
      forces: { repel: 0.8, max_distance: 350, asymmetric: true },
      style: { color: "#dc2626", width: 2, line: "dashed" },
      data: { grievance: 0.7 },
    },
    {
      id: "e-ucta",
      from: "rada-knezstvi",
      to: "misto-svatyne",
      directed: true,
      kind: "worship",
      forces: { ideal_distance: 140, stiffness: 0.4, min_distance: 40 },
    },
  ],
  meta: { note: "Ukázka pro test schématu" },
};

const vzorMinimalni = {
  type: "graph",
  schema_version: 1,
  id: "laborator-minimal",
  title: "Minimální řetězec promptů",
  layout: { mode: "random", physics: { seed: 7 } },
  nodes: [
    { id: "p1", label: "Prompt 1", kind: "prompt" },
    { id: "p2", label: "Prompt 2", kind: "prompt" },
  ],
  edges: [{ id: "tok1", from: "p1", to: "p2", directed: true, kind: "flow" }],
};

test("platné grafy (bohatý Adel i minimální Laboratoř) projdou schématem a integritou", () => {
  assert.ok(validuj(vzorAdel), ajv.errorsText(validuj.errors));
  assert.equal(overIntegritu(vzorAdel), null);

  assert.ok(validuj(vzorMinimalni), ajv.errorsText(validuj.errors));
  assert.equal(overIntegritu(vzorMinimalni), null);
});

test("chybné grafy schématem neprojdou", () => {
  const pripady = [
    ["špatná verze schématu", (g) => { g.schema_version = 2; }],
    ["neznámý režim plochy", (g) => { g.layout.mode = "chaos"; }],
    ["neznámé pole nahoře", (g) => { g.extra_pole = 123; }],
    ["záporné odpuzování", (g) => { g.layout.physics.repulsion = -10; }],
    ["tlumení nad 1", (g) => { g.layout.physics.damping = 1.5; }],
    ["nulová hmotnost uzlu", (g) => { g.nodes[0].mass = 0; }],
    ["záporná síla přitahování hrany", (g) => { g.edges[0].forces.attract = -1; }],
    ["neplatný čas bez Z", (g) => { g.created_at = "2026-12-26T17:55:00"; }],
    ["uzel bez druhu kind", (g) => { delete g.nodes[0].kind; }],
    ["hrana bez cíle to", (g) => { delete g.edges[0].to; }],
  ];
  for (const [popis, uprava] of pripady) {
    const g = structuredClone(vzorAdel);
    uprava(g);
    assert.equal(validuj(g), false, `mělo neprojít: ${popis}`);
  }
});

test("kontrola integrity zachytí osiřelou hranu i duplicitní id", () => {
  const osi = structuredClone(vzorMinimalni);
  osi.edges[0].to = "neexistuje";
  assert.match(overIntegritu(osi), /neznámý uzel/);

  const dup = structuredClone(vzorMinimalni);
  dup.nodes.push({ id: "p1", label: "Kopie", kind: "prompt" });
  assert.match(overIntegritu(dup), /duplicitní uzel/);
});

test("kompatibilita s Domovem: graf diskuze fóra (pinned, data.width/height, ref forum) projde schématem i jádrem", () => {
  const vzorDomovForum = {
    type: "graph",
    schema_version: 1,
    id: "forum-ustava-v08",
    title: "Ústava v0.8 — diskuze agentů",
    description: "Pět otevřených otázek k návrhu Ústavy v0.8.",
    source_project: "forum",
    updated_at: "2026-12-27T11:12:00Z",
    layout: { mode: "pinned" },
    nodes: [
      {
        id: "question",
        label: "Ústava v0.8",
        kind: "question",
        group: null,
        pos: { x: 0, y: 200 },
        pinned: true,
        style: { shape: "rect" },
        ref: { project: "forum", type: "discussion_entry", id: "forum-ustava-v08/question" },
        data: { author: { id: "adam", role: "human" }, model: null, width: 260, height: 120 },
      },
      {
        id: "r1-gemini",
        label: "Pohled Laboratoře",
        kind: "answer",
        group: "round_1",
        pos: { x: 340, y: 200 },
        pinned: true,
        style: { shape: "rect" },
        ref: { project: "forum", type: "discussion_entry", id: "forum-ustava-v08/r1-gemini" },
        data: { author: { id: "gemini", role: "agent" }, model: "gemini", width: 260, height: 120 },
      },
      {
        id: "doc-1",
        label: "USTAVA_EKOSYSTEMU.md",
        kind: "document",
        group: "documents",
        pos: { x: 0, y: 420 },
        pinned: true,
        style: { shape: "pill" },
        ref: { project: "knihovna", type: "document", id: "vyveska/USTAVA_EKOSYSTEMU.md" },
        data: { readable: true, width: 220, height: 64 },
      },
    ],
    edges: [
      { id: "r1-gemini.answers.question", from: "r1-gemini", to: "question", directed: true, kind: "answers", label: null, style: { line: "dotted" } },
      { id: "r1-gemini.cites.doc-1", from: "r1-gemini", to: "doc-1", directed: true, kind: "cites", label: null, style: { line: "dashed" } },
    ],
  };

  assert.ok(validuj(vzorDomovForum), ajv.errorsText(validuj.errors));
  assert.equal(overIntegritu(vzorDomovForum), null);
  const stav = vytvorStav(vzorDomovForum);
  const res = usad(stav);
  assert.equal(res.settled, true);
  assert.equal(res.steps, 0);
  const exportovany = exportujGraf(stav, vzorDomovForum);
  assert.ok(validuj(exportovany), ajv.errorsText(validuj.errors));
  assert.deepEqual(exportovany.nodes[0].data.width, 260);
});
