#!/usr/bin/env node
// CLI validátor a deterministický simulátor grafů graph v1 (kotva pro agenty a pokusy).
// Použití: node platno/over-graf.mjs <soubor.json> [--usad] [--max-steps 600] [--out <vystup.json>] [--json]
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import { vytvorStav, usad, exportujGraf } from "./jadro.mjs";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const VYCHOZI_ROOT = resolve(__dirname, "..");

const cacheValidatoru = new Map();

export function vytvorValidatorGrafu(rootDir = VYCHOZI_ROOT) {
  if (cacheValidatoru.has(rootDir)) return cacheValidatoru.get(rootDir);
  const ajv = new Ajv2020({ allErrors: true, strict: true, allowUnionTypes: true });
  ajv.addSchema(
    JSON.parse(readFileSync(join(rootDir, "docs/ekosystem/common/common.defs.schema.json"), "utf8")),
  );
  const validujSchema = ajv.compile(
    JSON.parse(readFileSync(join(rootDir, "schema/graph.v1.schema.json"), "utf8")),
  );

  const fn = function validujGraf(graf) {
    if (!validujSchema(graf)) {
      return {
        ok: false,
        errors: (validujSchema.errors ?? []).map((e) => `${e.instancePath || "/"}: ${e.message}`),
      };
    }
    const chyby = [];
    const uzly = new Set();
    for (const n of graf.nodes) {
      if (uzly.has(n.id)) chyby.push(`duplicitní uzel: ${n.id}`);
      uzly.add(n.id);
    }
    const hrany = new Set();
    for (const e of graf.edges) {
      if (hrany.has(e.id)) chyby.push(`duplicitní hrana: ${e.id}`);
      hrany.add(e.id);
      if (!uzly.has(e.from)) chyby.push(`hrana ${e.id}: neznámý uzel from=${e.from}`);
      if (!uzly.has(e.to)) chyby.push(`hrana ${e.id}: neznámý uzel to=${e.to}`);
    }
    return chyby.length === 0 ? { ok: true, errors: [] } : { ok: false, errors: chyby };
  };

  cacheValidatoru.set(rootDir, fn);
  return fn;
}

export function overGrafObjekt(graf, { rootDir = VYCHOZI_ROOT, usadit = false, maxSteps = 600 } = {}) {
  const validuj = vytvorValidatorGrafu(rootDir);
  const kontrola = validuj(graf);
  if (!kontrola.ok) {
    return { ok: false, errors: kontrola.errors, stats: null, settledGraph: null };
  }

  const stats = {
    id: graf.id,
    mode: graf.layout.mode,
    nodes: graf.nodes.length,
    edges: graf.edges.length,
  };

  if (!usadit) {
    return { ok: true, errors: [], stats, settledGraph: null };
  }

  const stav = vytvorStav(graf);
  const sim = usad(stav, { maxSteps });
  const exportovany = exportujGraf(stav, graf);
  const kontrolaExportu = validuj(exportovany);
  if (!kontrolaExportu.ok) {
    return {
      ok: false,
      errors: kontrolaExportu.errors.map((e) => `export: ${e}`),
      stats: { ...stats, ...sim },
      settledGraph: null,
    };
  }

  return {
    ok: true,
    errors: [],
    stats: { ...stats, steps: sim.steps, settled: sim.settled, energy: Number(sim.energy.toFixed(6)) },
    settledGraph: exportovany,
  };
}

function parsujArgs(argv) {
  const res = { soubor: null, usadit: false, maxSteps: 600, out: null, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--usad") res.usadit = true;
    else if (a === "--json") res.json = true;
    else if (a === "--max-steps") res.maxSteps = Math.max(1, Number(argv[++i]) || 600);
    else if (a === "--out") res.out = argv[++i] ?? null;
    else if (!a.startsWith("-") && !res.soubor) res.soubor = a;
  }
  return res;
}

const jeHlavni = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (jeHlavni) {
  const args = parsujArgs(process.argv.slice(2));
  if (!args.soubor) {
    console.error("Použití: node platno/over-graf.mjs <soubor.json> [--usad] [--max-steps 600] [--out <vystup.json>] [--json]");
    process.exit(2);
  }
  let graf;
  try {
    graf = JSON.parse(readFileSync(args.soubor, "utf8"));
  } catch (err) {
    console.error(`Nelze načíst JSON (${args.soubor}): ${err.message}`);
    process.exit(2);
  }

  const vysledek = overGrafObjekt(graf, { usadit: args.usadit || Boolean(args.out), maxSteps: args.maxSteps });
  if (vysledek.ok && args.out && vysledek.settledGraph) {
    writeFileSync(args.out, `${JSON.stringify(vysledek.settledGraph, null, 2)}\n`, "utf8");
  }

  if (args.json) {
    console.log(JSON.stringify({ ok: vysledek.ok, errors: vysledek.errors, stats: vysledek.stats }));
  } else if (vysledek.ok) {
    const s = vysledek.stats;
    const simCast = s.steps !== undefined ? `, usazeno=${s.settled} (${s.steps} kroků, energie ${s.energy})` : "";
    console.log(`OK ${s.id}: ${s.nodes} uzlů, ${s.edges} vztahů, režim ${s.mode}${simCast}`);
  } else {
    console.error(`CHYBA (${args.soubor}):`);
    for (const e of vysledek.errors) console.error(`  - ${e}`);
  }
  process.exit(vysledek.ok ? 0 : 1);
}
