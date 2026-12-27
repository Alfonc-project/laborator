// Šev poskytovatelů LLM pro spouštěč prompt-grafů (L2 Krok B2).
// Žádná síťová volání ani placená API: jen deterministický fake, nahrávání/přehrávání (record & replay),
// strop jako reflex (CLAUDE.md §2) a kanonický záznam llm_usage v2 (Ústava §4.5).
import { createHash } from "node:crypto";

function vychoziCas() {
  return new Date().toISOString();
}

function stabilniJson(hodnota) {
  if (hodnota === null || typeof hodnota !== "object") return JSON.stringify(hodnota);
  if (Array.isArray(hodnota)) return `[${hodnota.map(stabilniJson).join(",")}]`;
  const klice = Object.keys(hodnota).sort();
  return `{${klice.map((k) => `${JSON.stringify(k)}:${stabilniJson(hodnota[k])}`).join(",")}}`;
}

function kanonickyIdentifikator(raw, vychozi = "fake") {
  const ciste = String(raw ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "-")
    .replace(/^[^a-z]+/, "");
  return ciste || vychozi;
}

/**
 * Sestaví kanonický záznam llm_usage v2 (docs/ekosystem/common/llm_usage.v2.schema.json).
 * Producent cenu nepočítá; total_tokens je autoritativní.
 */
export function vytvorLlmUsage({
  timestamp = vychoziCas(),
  provider = "fake",
  registry_entry = null,
  model = null,
  requested_model = null,
  fallback_level = 0,
  tokens = {},
  total_tokens = null,
  latency_ms = 0,
  result = "ok",
  error_class = null,
  project = "laborator",
  caller = "engine.bezec",
  request_id = null,
}) {
  return {
    type: "llm_usage",
    schema_version: 2,
    timestamp,
    provider: kanonickyIdentifikator(provider, "fake"),
    registry_entry,
    model,
    requested_model,
    fallback_level,
    tokens: {
      input: tokens.input ?? null,
      cached_input: tokens.cached_input ?? null,
      output: tokens.output ?? null,
      reasoning: tokens.reasoning ?? null,
    },
    total_tokens,
    latency_ms,
    result,
    error_class: result === "error" ? (error_class ?? "other") : null,
    context: {
      project: kanonickyIdentifikator(project, "laborator"),
      caller,
      request_id,
    },
  };
}

/**
 * Deterministický otisk požadavku pro nahrávání a přehrávání bez opakovaného volání.
 */
export function klicPozadavku({ uzel, vstupy }) {
  const otisk = stabilniJson({
    node_id: uzel.id,
    provider: uzel.data?.provider ?? "fake",
    model: uzel.data?.model ?? null,
    ukol: uzel.data?.ukol ?? uzel.label,
    vstupy,
  });
  return createHash("sha256").update(otisk).digest("hex").slice(0, 24);
}

/**
 * Deterministický offline poskytovatel (0 Kč, bez sítě). Vhodný pro testy a vývoj grafů.
 */
export function vytvorFakePoskytovatele({
  odpovedi = {},
  casovac = vychoziCas,
  project = "laborator",
} = {}) {
  let citac = 0;
  return {
    async zavolej({ uzel, vstupy, runId }) {
      citac += 1;
      const provider = kanonickyIdentifikator(uzel.data?.provider, "fake");
      const model = uzel.data?.model ?? `${provider}-offline-v1`;
      const ukol = uzel.data?.ukol ?? uzel.label;
      const vstupText = stabilniJson(vstupy);
      const vstupTokeny = Math.max(8, Math.ceil((ukol.length + vstupText.length) / 4));

      const vlastni = odpovedi[uzel.id];
      const text =
        typeof vlastni === "function"
          ? await vlastni({ uzel, vstupy })
          : typeof vlastni === "string"
            ? vlastni
            : `[offline:${provider}/${uzel.id}] ${ukol} — zpracováno (${Object.keys(vstupy).length} vstupů).`;
      const vystupTokeny = Math.max(6, Math.ceil(String(text).length / 4));

      const usage = vytvorLlmUsage({
        timestamp: casovac(),
        provider,
        registry_entry: `offline:${provider}`,
        model,
        requested_model: model,
        fallback_level: 0,
        tokens: {
          input: vstupTokeny,
          cached_input: 0,
          output: vystupTokeny,
          reasoning: 0,
        },
        total_tokens: vstupTokeny + vystupTokeny,
        latency_ms: 1,
        result: "ok",
        error_class: null,
        project,
        caller: `graph:${uzel.id}`,
        request_id: `${runId ?? "beh"}-${citac}`,
      });

      return {
        output: {
          provider,
          model,
          text,
          inputs_seen: Object.keys(vstupy),
        },
        usage,
      };
    },
  };
}

/**
 * Obalí libovolného poskytovatele nahráváním: každý úspěšný výsledek uloží do mapy `zaznam` pod deterministickým klíčem.
 */
export function vytvorNahravaciPoskytovatele(vnitrni, zaznam = {}) {
  return {
    zaznam,
    async zavolej(req) {
      const klic = klicPozadavku(req);
      const vysl = await vnitrni.zavolej(req);
      zaznam[klic] = {
        node_id: req.uzel.id,
        output: structuredClone(vysl.output),
        usage: vysl.usage ? structuredClone(vysl.usage) : null,
      };
      return vysl;
    },
  };
}

/**
 * Přehrávací poskytovatel: nikdy nevolá síť ani model, vrací dříve nahranou odpověď za 0 Kč.
 */
export function vytvorPrehravaciPoskytovatele(zaznam, { casovac = vychoziCas, project = "laborator" } = {}) {
  let citac = 0;
  return {
    async zavolej(req) {
      citac += 1;
      const klic = klicPozadavku(req);
      const polozka = zaznam[klic];
      if (!polozka) {
        throw new Error(`V záznamu pro přehrávání chybí odpověď pro uzel ${req.uzel.id} (klíč ${klic}).`);
      }
      const puvodni = polozka.usage;
      const usage = vytvorLlmUsage({
        timestamp: casovac(),
        provider: puvodni?.provider ?? req.uzel.data?.provider ?? "fake",
        registry_entry: "replay",
        model: puvodni?.model ?? null,
        requested_model: puvodni?.requested_model ?? null,
        fallback_level: 0,
        tokens: puvodni?.tokens ?? {},
        total_tokens: puvodni?.total_tokens ?? null,
        latency_ms: 0,
        result: "ok",
        error_class: null,
        project,
        caller: `replay:${req.uzel.id}`,
        request_id: `${req.runId ?? "replay"}-${citac}`,
      });
      return {
        output: structuredClone(polozka.output),
        usage,
      };
    },
  };
}

/**
 * Strop jako reflex (CLAUDE.md §2): tvrdá brzda počtu volání a tokenů před dalším voláním poskytovatele.
 */
export function obalStropem(vnitrni, { maxVolani = 20, maxTokenu = 50_000 } = {}) {
  let volani = 0;
  let tokeny = 0;

  return {
    stav() {
      return { volani, tokeny, maxVolani, maxTokenu };
    },
    async zavolej(req) {
      if (volani >= maxVolani) {
        throw new Error(`Strop volání překročen (${volani}/${maxVolani}) u uzlu ${req.uzel.id}.`);
      }
      if (tokeny >= maxTokenu) {
        throw new Error(`Strop tokenů překročen (${tokeny}/${maxTokenu}) u uzlu ${req.uzel.id}.`);
      }
      volani += 1;
      const vysl = await vnitrni.zavolej(req);
      const pridano = vysl?.usage?.total_tokens ?? 0;
      tokeny += pridano;
      if (tokeny > maxTokenu) {
        throw new Error(`Strop tokenů překročen po volání (${tokeny}/${maxTokenu}) u uzlu ${req.uzel.id}.`);
      }
      return vysl;
    },
  };
}
