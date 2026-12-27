// Jednotkové testy spouštěcího jádra prompt-grafů engine/bezec.mjs (L2 Krok B1).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { sestavZavislosti, vytvorBeh, spustBeh, pokracujBeh } from "../engine/bezec.mjs";

const ukazkaPrompty = JSON.parse(
  readFileSync(join(process.cwd(), "platno/ukazky/laborator_prompty.json"), "utf8"),
);

test("spuštění reálné ukázky laborator_prompty.json projde paralelní větve, join a zastaví se u zastav-adam", async () => {
  const poradiStartu = [];
  let soubezne = 0;
  let maxSoubezne = 0;

  const poskytovatel = {
    async zavolej({ uzel, vstupy }) {
      poradiStartu.push(uzel.id);
      soubezne += 1;
      maxSoubezne = Math.max(maxSoubezne, soubezne);
      await new Promise((r) => setTimeout(r, 15));
      soubezne -= 1;
      return {
        output: { text: `výstup ${uzel.id}`, vstup: vstupy.zadani?.tema ?? null },
        usage: null,
      };
    },
  };

  const beh = vytvorBeh(ukazkaPrompty, { vstupy: { zadani: { tema: "test-l2" } } });
  await spustBeh(beh, { poskytovatel });

  assert.equal(beh.status, "waiting_human");
  assert.deepEqual(beh.waiting_nodes, ["zastav-adam"]);
  assert.equal(maxSoubezne, 2, "prompt-codex a prompt-gemini musí běžet paralelně");
  assert.equal(beh.nodes["slouceni"].status, "done");
  assert.equal(beh.nodes["slouceni"].output.branch_count, 2);
  assert.equal(beh.nodes["nalez"].status, "pending", "output za bránou se nesmí spustit před schválením");

  // Schválení brány odemkne finální uzel nalez
  await pokracujBeh(beh, { uzelId: "zastav-adam", rozhodnuti: "approve", poznamka: "V pořádku" }, { poskytovatel });
  assert.equal(beh.status, "done");
  assert.equal(beh.nodes["zastav-adam"].status, "done");
  assert.equal(beh.nodes["nalez"].status, "done");
  assert.equal(beh.nodes["nalez"].output.received["zastav-adam"].note, "V pořádku");
});

test("zamítnutí na human_gate přeskočí navazující uzly a ukončí běh jako rejected", async () => {
  const beh = vytvorBeh(ukazkaPrompty);
  await spustBeh(beh);
  assert.equal(beh.status, "waiting_human");

  await pokracujBeh(beh, { uzelId: "zastav-adam", rozhodnuti: "reject", poznamka: "Přepracovat" });
  assert.equal(beh.status, "rejected");
  assert.equal(beh.nodes["zastav-adam"].status, "rejected");
  assert.equal(beh.nodes["nalez"].status, "skipped");
});

test("cyklický směrovaný graf je odmítnut před spuštěním", () => {
  const cyklus = {
    type: "graph",
    schema_version: 1,
    id: "cyklus",
    title: "Cyklus",
    layout: { mode: "pinned" },
    nodes: [
      { id: "a", label: "A", kind: "prompt" },
      { id: "b", label: "B", kind: "prompt" },
    ],
    edges: [
      { id: "e1", from: "a", to: "b", directed: true, kind: "flow" },
      { id: "e2", from: "b", to: "a", directed: true, kind: "flow" },
    ],
  };
  assert.throws(() => sestavZavislosti(cyklus), /cyklus/i);
});

test("chyba v jedné větvi zastaví navazující uzly a zapíše status error", async () => {
  const beh = vytvorBeh(ukazkaPrompty);
  const poskytovatel = {
    async zavolej({ uzel }) {
      if (uzel.id === "prompt-codex") throw new Error("simulovaný výpadek");
      return { output: { ok: true }, usage: null };
    },
  };
  await spustBeh(beh, { poskytovatel });
  assert.equal(beh.status, "error");
  assert.equal(beh.nodes["prompt-codex"].status, "error");
  assert.equal(beh.nodes["validator"].status, "skipped");
  assert.equal(beh.nodes["slouceni"].status, "skipped");
  assert.equal(beh.nodes["zastav-adam"].status, "skipped");
  assert.equal(beh.nodes["nalez"].status, "skipped");
});
