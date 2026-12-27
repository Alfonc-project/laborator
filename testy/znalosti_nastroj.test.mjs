// Testy append-only nástroje znalosti/znalosti.mjs (L2 Krok B3).
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { nactiZnalosti, zapisNalez, vyhledejZnalosti } from "../znalosti/znalosti.mjs";

test("zapisNalez je append-only, generuje LF-id a odvozuje platnost přes supersedes a retraction", () => {
  const dir = mkdtempSync(join(tmpdir(), "lab-znalosti-"));
  const soubor = join(dir, "znalosti.jsonl");
  try {
    const z1 = zapisNalez(
      {
        text: "Deterministický fake poskytovatel vrací shodné tokeny při opakovaném běhu.",
        tags: ["offline", "determinismus", "graph"],
        provenance: { provider: "fake", model: "fake-v1", prompt_version: "0.1", experiment: "test-b3", conditions: { seed: 1 } },
        evidence: ["testy/poskytovatele.test.mjs"],
        for_projects: ["laborator", "adel-4x"],
      },
      { soubor, casovac: () => "2026-12-27T15:35:00Z" },
    );
    assert.equal(z1.id, "LF-0001");
    const obsahPoPrvnim = readFileSync(soubor, "utf8");

    const z2 = zapisNalez(
      {
        text: "V aktualizovaném měření platí totéž i pro přehrávání záznamu bez volání sítě.",
        tags: ["offline", "replay", "determinismus"],
        provenance: { provider: "fake", model: "fake-v1", prompt_version: "0.2", experiment: "test-b3", conditions: { seed: 1 } },
        evidence: ["testy/poskytovatele.test.mjs"],
        supersedes: "LF-0001",
        for_projects: ["laborator"],
      },
      { soubor, casovac: () => "2026-12-27T15:36:00Z" },
    );
    assert.equal(z2.id, "LF-0002");

    // Přísně append-only: první řádek zůstal bajt po bajtu nezměněný
    const obsahPoDruhem = readFileSync(soubor, "utf8");
    assert.ok(obsahPoDruhem.startsWith(obsahPoPrvnim));

    const vse = nactiZnalosti(soubor);
    assert.equal(vse.length, 2);
    assert.equal(vse[0]._platny, false);
    assert.equal(vse[0]._nahrazeno_cim, "LF-0002");
    assert.equal(vse[1]._platny, true);

    assert.equal(vyhledejZnalosti(vse, { tag: "replay" }).length, 1);
    assert.equal(vyhledejZnalosti(vse, { projekt: "adel-4x" }).length, 0, "LF-0001 byl nahrazen LF-0002");
    assert.equal(vyhledejZnalosti(vse, { projekt: "adel-4x", vcetneZneplatnenych: true }).length, 1);

    // Zneplatnění (retraction)
    const z3 = zapisNalez(
      {
        kind: "retraction",
        text: "Pokusný záznam stažen po dokončení testu.",
        tags: ["offline", "replay", "retraction"],
        provenance: { provider: null, model: null, prompt_version: null, experiment: "test-b3", conditions: {} },
        supersedes: "LF-0002",
        for_projects: ["laborator"],
      },
      { soubor, casovac: () => "2026-12-27T15:37:00Z" },
    );
    assert.equal(z3.id, "LF-0003");
    assert.equal(vyhledejZnalosti(nactiZnalosti(soubor)).length, 0);

    // Odmítne neexistující supersedes i méně než 3 štítky
    assert.throws(
      () =>
        zapisNalez(
          {
            text: "Neplatný odkaz na neexistující nález.",
            tags: ["a", "b", "c"],
            provenance: { experiment: "x", conditions: {} },
            supersedes: "LF-9999",
          },
          { soubor },
        ),
      /neexistující nález/,
    );
    assert.throws(
      () =>
        zapisNalez(
          {
            text: "Příliš málo štítků pro schématovou kontrolu.",
            tags: ["jen-dva", "stitky"],
            provenance: { experiment: "x", conditions: {} },
          },
          { soubor },
        ),
      /neprošel schématem/,
    );

    // CLI ověření nad reálným (prázdným) znalosti.jsonl i dočasným souborem
    const cliOut = execFileSync("node", ["znalosti/znalosti.mjs", "over", "--soubor", soubor, "--json"], {
      encoding: "utf8",
    });
    assert.deepEqual(JSON.parse(cliOut), { ok: true, total: 3, active: 0 });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
