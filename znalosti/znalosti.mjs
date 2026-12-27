#!/usr/bin/env node
// Append-only nástroj pro čtení, ověřování a zápis poznatků laboratoře (lab_finding v1, znalosti.jsonl).
// L2 Krok B3: staré řádky se nikdy nemění ani nemažou; oprava či zneplatnění je nový záznam se `supersedes`.
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const VYCHOZI_ROOT = resolve(__dirname, "..");

const cacheValidatoru = new Map();

export function vytvorValidatorNalezu(rootDir = VYCHOZI_ROOT) {
  if (cacheValidatoru.has(rootDir)) return cacheValidatoru.get(rootDir);
  const ajv = new Ajv2020({ allErrors: true, strict: true, allowUnionTypes: true });
  ajv.addSchema(
    JSON.parse(readFileSync(join(rootDir, "docs/ekosystem/common/common.defs.schema.json"), "utf8")),
  );
  const validuj = ajv.compile(
    JSON.parse(readFileSync(join(rootDir, "schema/lab_finding.v1.schema.json"), "utf8")),
  );
  const fn = (zaznam) =>
    validuj(zaznam)
      ? { ok: true, errors: [] }
      : { ok: false, errors: (validuj.errors ?? []).map((e) => `${e.instancePath || "/"}: ${e.message}`) };
  cacheValidatoru.set(rootDir, fn);
  return fn;
}

function normalizuj(s) {
  return String(s ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

/**
 * Načte všechny řádky ze souboru JSONL a odvodí, které záznamy jsou dosud platné.
 */
export function nactiZnalosti(soubor = join(VYCHOZI_ROOT, "znalosti.jsonl"), { rootDir = VYCHOZI_ROOT } = {}) {
  const validuj = vytvorValidatorNalezu(rootDir);
  if (!existsSync(soubor)) return [];
  const text = readFileSync(soubor, "utf8");
  const surove = [];
  const znameId = new Set();

  for (const [idx, radek] of text.split(/\r?\n/).entries()) {
    const orezany = radek.trim();
    if (!orezany) continue;
    let obj;
    try {
      obj = JSON.parse(orezany);
    } catch (err) {
      throw new Error(`Neplatný JSON na řádku ${idx + 1} (${soubor}): ${err.message}`);
    }
    const kontrola = validuj(obj);
    if (!kontrola.ok) {
      throw new Error(`Neplatný lab_finding na řádku ${idx + 1}: ${kontrola.errors.join("; ")}`);
    }
    if (znameId.has(obj.id)) {
      throw new Error(`Duplicitní id nálezu na řádku ${idx + 1}: ${obj.id}`);
    }
    znameId.add(obj.id);
    surove.push(obj);
  }

  // Odvození platnosti: novější záznam ukazující přes `supersedes` zneplatní starší.
  const nahrazenoCim = new Map();
  for (const z of surove) {
    if (z.supersedes) nahrazenoCim.set(z.supersedes, z.id);
  }

  return surove.map((z) => ({
    ...z,
    _platny: z.kind === "finding" && !nahrazenoCim.has(z.id),
    _nahrazeno_cim: nahrazenoCim.get(z.id) ?? null,
  }));
}

/**
 * Vrátí nejbližší volné stabilní id tvaru LF-0001, LF-0002…
 */
export function dalsiIdZnalosti(zaznamy) {
  let maxCislo = 0;
  for (const z of zaznamy) {
    const m = /^LF-([0-9]+)$/.exec(z.id);
    if (m) maxCislo = Math.max(maxCislo, Number(m[1]));
  }
  return `LF-${String(maxCislo + 1).padStart(4, "0")}`;
}

/**
 * Připíše jeden nový ověřený nález na konec souboru (přísně append-only).
 */
export function zapisNalez(
  vstup,
  { soubor = join(VYCHOZI_ROOT, "znalosti.jsonl"), rootDir = VYCHOZI_ROOT, casovac = () => new Date().toISOString() } = {},
) {
  const existujici = nactiZnalosti(soubor, { rootDir });
  const znameId = new Set(existujici.map((z) => z.id));

  const zaznam = {
    type: "lab_finding",
    schema_version: 1,
    id: vstup.id ?? dalsiIdZnalosti(existujici),
    timestamp: vstup.timestamp ?? casovac(),
    kind: vstup.kind ?? "finding",
    text: vstup.text,
    tags: vstup.tags,
    provenance: {
      provider: vstup.provenance?.provider ?? null,
      model: vstup.provenance?.model ?? null,
      prompt_version: vstup.provenance?.prompt_version ?? null,
      experiment: vstup.provenance?.experiment,
      conditions: vstup.provenance?.conditions ?? {},
    },
    evidence: vstup.evidence ?? [],
    supersedes: vstup.supersedes ?? null,
    for_projects: vstup.for_projects ?? [],
  };

  const validuj = vytvorValidatorNalezu(rootDir);
  const kontrola = validuj(zaznam);
  if (!kontrola.ok) {
    throw new Error(`Nález neprošel schématem lab_finding v1: ${kontrola.errors.join("; ")}`);
  }
  if (znameId.has(zaznam.id)) {
    throw new Error(`Id nálezu už existuje: ${zaznam.id}`);
  }
  if (zaznam.supersedes && !znameId.has(zaznam.supersedes)) {
    throw new Error(`Odkaz supersedes ukazuje na neexistující nález: ${zaznam.supersedes}`);
  }

  // Přísně append-only: nikdy nepřepisujeme starý obsah
  appendFileSync(soubor, `${JSON.stringify(zaznam)}\n`, "utf8");
  return zaznam;
}

/**
 * Vyhledá platné (nebo všechny) poznatky podle štítku, projektu, modelu či textu.
 */
export function vyhledejZnalosti(
  zaznamy,
  {
    tag = null,
    projekt = null,
    provider = null,
    model = null,
    experiment = null,
    dotaz = null,
    vcetneZneplatnenych = false,
  } = {},
) {
  const hledany = dotaz ? normalizuj(dotaz.trim()) : "";
  return zaznamy.filter((z) => {
    if (!vcetneZneplatnenych && !z._platny) return false;
    if (tag && !z.tags.includes(tag)) return false;
    if (projekt && !z.for_projects.includes(projekt)) return false;
    if (provider && z.provenance?.provider !== provider) return false;
    if (model && z.provenance?.model !== model) return false;
    if (experiment && z.provenance?.experiment !== experiment) return false;
    if (hledany) {
      const hay = normalizuj(`${z.id} ${z.text} ${z.tags.join(" ")} ${z.provenance?.experiment ?? ""}`);
      if (!hay.includes(hledany)) return false;
    }
    return true;
  });
}

// CLI: node znalosti/znalosti.mjs [vypis|over] [--soubor ...] [--tag ...] [--projekt ...] [--dotaz ...] [--vse] [--json]
const jeHlavni = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (jeHlavni) {
  const args = process.argv.slice(2);
  const prikaz = args[0] && !args[0].startsWith("-") ? args[0] : "vypis";
  const opt = (jmeno) => {
    const i = args.indexOf(jmeno);
    return i >= 0 ? args[i + 1] ?? null : null;
  };
  const soubor = opt("--soubor") ?? join(VYCHOZI_ROOT, "znalosti.jsonl");
  const json = args.includes("--json");

  try {
    const vse = nactiZnalosti(soubor);
    if (prikaz === "over") {
      const platnych = vse.filter((z) => z._platny).length;
      if (json) console.log(JSON.stringify({ ok: true, total: vse.length, active: platnych }));
      else console.log(`OK ${soubor}: ${vse.length} záznamů celkem, ${platnych} platných.`);
      process.exit(0);
    }

    const nalezene = vyhledejZnalosti(vse, {
      tag: opt("--tag"),
      projekt: opt("--projekt"),
      provider: opt("--provider"),
      model: opt("--model"),
      dotaz: opt("--dotaz"),
      vcetneZneplatnenych: args.includes("--vse"),
    });
    if (json) {
      console.log(JSON.stringify(nalezene, null, 2));
    } else if (nalezene.length === 0) {
      console.log(`Žádné odpovídající nálezy (${soubor}).`);
    } else {
      for (const z of nalezene) {
        const stav = z._platny ? "platný" : z.kind === "retraction" ? "stažení" : `nahrazen ${z._nahrazeno_cim}`;
        console.log(`${z.id} [${stav}] (${z.tags.join(", ")}): ${z.text}`);
      }
    }
  } catch (err) {
    console.error(`CHYBA: ${err.message}`);
    process.exit(1);
  }
}
