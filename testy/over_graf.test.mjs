// Testy CLI validátoru a simulátoru platno/over-graf.mjs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { overGrafObjekt } from "../platno/over-graf.mjs";

const root = process.cwd();

test("over-graf.mjs přes CLI ověří a usadí ukázku adel_vztahy.json a zapíše výstup", () => {
  const docasna = mkdtempSync(join(tmpdir(), "lab-over-graf-"));
  const vystup = join(docasna, "usazeny.json");
  try {
    const stdout = execFileSync(
      process.execPath,
      [join(root, "platno/over-graf.mjs"), join(root, "platno/ukazky/adel_vztahy.json"), "--usad", "--out", vystup, "--json"],
      { encoding: "utf8" },
    );
    const vysledek = JSON.parse(stdout);
    assert.equal(vysledek.ok, true);
    assert.equal(vysledek.stats.id, "adel-vztahy-sveta");
    assert.equal(vysledek.stats.settled, true);
    assert.ok(vysledek.stats.steps > 0);

    const ulozeny = JSON.parse(readFileSync(vystup, "utf8"));
    const kontrola = overGrafObjekt(ulozeny);
    assert.equal(kontrola.ok, true);
  } finally {
    rmSync(docasna, { recursive: true, force: true });
  }
});

test("over-graf.mjs vrátí exit 1 a popis chyby pro neplatný graf", () => {
  const docasna = mkdtempSync(join(tmpdir(), "lab-over-graf-bad-"));
  const spatny = join(docasna, "spatny.json");
  writeFileSync(
    spatny,
    JSON.stringify({
      type: "graph",
      schema_version: 1,
      id: "bad",
      title: "Špatný",
      layout: { mode: "force" },
      nodes: [{ id: "a", label: "A", kind: "actor" }],
      edges: [{ id: "e1", from: "a", to: "neexistuje", kind: "flow" }],
    }),
    "utf8",
  );
  try {
    let kod = 0;
    let vystup = "";
    try {
      execFileSync(process.execPath, [join(root, "platno/over-graf.mjs"), spatny, "--json"], { encoding: "utf8" });
    } catch (err) {
      kod = err.status;
      vystup = err.stdout || "";
    }
    assert.equal(kod, 1);
    const parsed = JSON.parse(vystup);
    assert.equal(parsed.ok, false);
    assert.ok(parsed.errors.some((e) => e.includes("neexistuje")));
  } finally {
    rmSync(docasna, { recursive: true, force: true });
  }
});
