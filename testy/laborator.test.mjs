// Testy laboratoře (K4): schéma znalostí (lab_finding.v1) a soubor znalostí.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import Ajv2020 from "ajv/dist/2020.js";

const root = process.cwd();
const ajv = new Ajv2020({ allErrors: true, strict: true, allowUnionTypes: true });
ajv.addSchema(JSON.parse(readFileSync(join(root, "docs/ekosystem/common/common.defs.schema.json"), "utf8")));
const validuj = ajv.compile(JSON.parse(readFileSync(join(root, "schema/lab_finding.v1.schema.json"), "utf8")));

const vzor = {
  type: "lab_finding", schema_version: 1, id: "LF-0001", timestamp: "2026-10-22T20:00:00Z", kind: "finding",
  text: "Ukázkový poznatek pro test schématu, ne skutečný nález.",
  tags: ["test", "schema", "laborator"],
  provenance: { provider: null, model: null, prompt_version: null, experiment: "A_vzdat", conditions: { max_hloubka: 3 } },
  evidence: [], supersedes: null, for_projects: ["knihovna"],
};

test("vzorový poznatek projde", () => assert.ok(validuj(vzor), ajv.errorsText(validuj.errors)));

test("chybné poznatky neprojdou", () => {
  const pripady = [
    ["méně než 3 štítky", (u) => { u.tags = ["a", "b"]; }],
    ["chybí provenience", (u) => { delete u.provenance; }],
    ["zneplatnění bez supersedes", (u) => { u.kind = "retraction"; }],
    ["čas bez Z", (u) => { u.timestamp = "2026-10-22T20:00:00"; }],
    ["přepis stavu místo nového záznamu", (u) => { u.status = "deprecated"; }],
  ];
  for (const [popis, uprava] of pripady) {
    const u = structuredClone(vzor); uprava(u);
    assert.equal(validuj(u), false, `mělo neprojít: ${popis}`);
  }
});

test("soubor znalostí (pokud existuje) obsahuje jen platné záznamy s jedinečným id", () => {
  const cesta = join(root, "znalosti.jsonl");
  if (!existsSync(cesta)) return;
  const ids = new Set();
  for (const radek of readFileSync(cesta, "utf8").split("\n").filter((r) => r.trim())) {
    const z = JSON.parse(radek);
    assert.ok(validuj(z), `${z.id}: ${ajv.errorsText(validuj.errors)}`);
    assert.ok(!ids.has(z.id), `duplicitní id ${z.id}`);
    if (z.supersedes) assert.ok(ids.has(z.supersedes), `${z.id} odkazuje na neexistující ${z.supersedes}`);
    ids.add(z.id);
  }
});
