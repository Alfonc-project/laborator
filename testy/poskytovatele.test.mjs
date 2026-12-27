// Testy švu poskytovatelů, record/replay, stropu a kanonického llm_usage v2 (L2 Krok B2).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
import { vytvorBeh, spustBeh, pokracujBeh } from "../engine/bezec.mjs";
import {
  vytvorFakePoskytovatele,
  vytvorNahravaciPoskytovatele,
  vytvorPrehravaciPoskytovatele,
  obalStropem,
} from "../engine/poskytovatele.mjs";

const root = process.cwd();
const ajv = new Ajv2020({ allErrors: true, strict: true, allowUnionTypes: true });
ajv.addSchema(JSON.parse(readFileSync(join(root, "docs/ekosystem/common/common.defs.schema.json"), "utf8")));
const validujUsage = ajv.compile(
  JSON.parse(readFileSync(join(root, "docs/ekosystem/common/llm_usage.v2.schema.json"), "utf8")),
);

const ukazkaPrompty = JSON.parse(readFileSync(join(root, "platno/ukazky/laborator_prompty.json"), "utf8"));

test("fake poskytovatel emituje platné kanonické llm_usage v2 a nahrávání/přehrávání dává shodné výstupy", async () => {
  const casovac = () => "2026-12-27T15:30:00Z";
  const fake = vytvorFakePoskytovatele({ casovac });
  const nahravani = vytvorNahravaciPoskytovatele(fake);

  const beh1 = vytvorBeh(ukazkaPrompty, { runId: "beh-rec-1", casovac });
  await spustBeh(beh1, { poskytovatel: nahravani, casovac });
  await pokracujBeh(beh1, { uzelId: "zastav-adam", rozhodnuti: "approve" }, { poskytovatel: nahravani, casovac });

  assert.equal(beh1.status, "done");
  assert.equal(beh1.usage.length, 2, "dvě prompt větve mají zapsat dva záznamy llm_usage v2");
  for (const u of beh1.usage) {
    assert.ok(validujUsage(u), `llm_usage v2 musí projít schématem Ústavy: ${ajv.errorsText(validujUsage.errors)}`);
  }

  // Přehrávání: původní poskytovatel se vůbec nevolá, výstupy jsou bitově shodné
  const prehravac = vytvorPrehravaciPoskytovatele(nahravani.zaznam, { casovac });
  const beh2 = vytvorBeh(ukazkaPrompty, { runId: "beh-rep-1", casovac });
  await spustBeh(beh2, { poskytovatel: prehravac, casovac });
  await pokracujBeh(beh2, { uzelId: "zastav-adam", rozhodnuti: "approve" }, { poskytovatel: prehravac, casovac });

  assert.equal(beh2.status, "done");
  assert.deepEqual(beh2.nodes["prompt-codex"].output, beh1.nodes["prompt-codex"].output);
  assert.deepEqual(beh2.nodes["prompt-gemini"].output, beh1.nodes["prompt-gemini"].output);
  assert.equal(beh2.usage.length, 2);
  for (const u of beh2.usage) {
    assert.ok(validujUsage(u), ajv.errorsText(validujUsage.errors));
    assert.equal(u.registry_entry, "replay");
  }
});

test("strop volání a tokenů funguje jako tvrdý reflex a zastaví běh", async () => {
  const fake = vytvorFakePoskytovatele({ casovac: () => "2026-12-27T15:30:00Z" });
  const omezeny = obalStropem(fake, { maxVolani: 1, maxTokenu: 10000 });

  const beh = vytvorBeh(ukazkaPrompty);
  await spustBeh(beh, { poskytovatel: omezeny });

  assert.equal(beh.status, "error");
  assert.equal(omezeny.stav().volani, 1, "druhé volání nesmí projít přes strop 1");
  const chyby = Object.values(beh.nodes).filter((n) => n.status === "error");
  assert.equal(chyby.length, 1);
  assert.match(chyby[0].error, /Strop volání překročen/);
});
