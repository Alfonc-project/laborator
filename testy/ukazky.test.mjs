// Testy adaptéru vztahy.json a všech vestavěných ukázkových grafů (L1 Krok A3).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
import { prevedVztahyNaGraf } from "../platno/adaptery/vztahy_ekosystemu.mjs";
import { nactiUkazky } from "../platno/ukazky/index.mjs";
import { vytvorStav, usad, zmenRozlozeni, exportujGraf } from "../platno/jadro.mjs";

const root = process.cwd();
const ajv = new Ajv2020({ allErrors: true, strict: true, allowUnionTypes: true });
ajv.addSchema(JSON.parse(readFileSync(join(root, "docs/ekosystem/common/common.defs.schema.json"), "utf8")));
const validujGraph = ajv.compile(JSON.parse(readFileSync(join(root, "schema/graph.v1.schema.json"), "utf8")));

function overIntegritu(graf) {
  const uzly = new Set();
  for (const n of graf.nodes) {
    assert.ok(!uzly.has(n.id), `duplicitní uzel ${n.id} v ${graf.id}`);
    uzly.add(n.id);
  }
  const hrany = new Set();
  for (const e of graf.edges) {
    assert.ok(!hrany.has(e.id), `duplicitní hrana ${e.id} v ${graf.id}`);
    hrany.add(e.id);
    assert.ok(uzly.has(e.from), `neznámý uzel from=${e.from} v ${graf.id}`);
    assert.ok(uzly.has(e.to), `neznámý uzel to=${e.to} v ${graf.id}`);
  }
}

test("všechny tři vestavěné ukázky (ekosystém, laboratoř, adel) projdou schématem a usadí se v jádru", () => {
  const ukazky = nactiUkazky(root);
  assert.equal(ukazky.seznam.length, 3);

  for (const { key, graph } of ukazky.vsechny()) {
    assert.ok(validujGraph(graph), `${key}: ${ajv.errorsText(validujGraph.errors)}`);
    overIntegritu(graph);

    const s1 = vytvorStav(graph);
    const s2 = vytvorStav(graph);
    if (s1.layout.mode === "pinned") {
      zmenRozlozeni(s1, { ...s1.layout, mode: "force" });
      zmenRozlozeni(s2, { ...s2.layout, mode: "force" });
    }
    const r1 = usad(s1, { maxSteps: 600 });
    const r2 = usad(s2, { maxSteps: 600 });
    assert.equal(r1.settled, true, `${key} se měl usadit do rovnováhy (energy=${r1.energy})`);
    assert.deepEqual(r1, r2, `${key} musí být deterministický`);

    const exp = exportujGraf(s1, graph);
    assert.ok(validujGraph(exp), `export ${key}: ${ajv.errorsText(validujGraph.errors)}`);
  }
});

test("ukázka adel ověřuje souběžný obchod+rivalitu i směrovanou dodávku s kapacitou a tokem v data", () => {
  const ukazky = nactiUkazky(root);
  const adel = ukazky.dej("adel");
  const obchod = adel.edges.find((e) => e.from === "rod-horniku" && e.to === "rada-knezstvi" && e.kind === "trade");
  const rivalita = adel.edges.find((e) => e.from === "rod-horniku" && e.to === "rada-knezstvi" && e.kind === "rivalry");
  assert.ok(obchod && rivalita, "adel má mít souběžný obchod i rivalitu mezi stejnými uzly");

  const dodavka = adel.edges.find((e) => e.kind === "supply" && e.directed === true);
  assert.ok(dodavka, "adel má mít směrovanou dodávku");
  assert.equal(typeof dodavka.data?.capacity, "number");
  assert.equal(typeof dodavka.data?.flow, "number");
  assert.ok(dodavka.data.flow <= dodavka.data.capacity);
});

test("adaptér vztahy.json zvládne i neseskupený režim (všech 58 vazeb) a filtr jenAktivni", () => {
  const raw = JSON.parse(readFileSync(join(root, "docs/ekosystem/data/vztahy.json"), "utf8"));
  const plny = prevedVztahyNaGraf(raw, { seskupitPary: false });
  assert.ok(validujGraph(plny), ajv.errorsText(validujGraph.errors));
  overIntegritu(plny);
  assert.equal(plny.edges.length, raw.items.length);

  const jenAktivni = prevedVztahyNaGraf(raw, { jenAktivni: true, seskupitPary: false });
  assert.ok(validujGraph(jenAktivni), ajv.errorsText(validujGraph.errors));
  assert.ok(jenAktivni.edges.length < plny.edges.length);
  assert.ok(jenAktivni.edges.every((e) => e.data.state !== "pozastaveno"));
});
