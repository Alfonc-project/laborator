// Offline spouštěcí jádro pro prompt-grafy ve tvaru graph v1 (L2 Krok B1).
// Řídí pořadí kroků (DAG), paralelní větve, čekání/sloučení (join), deterministické kontroly
// bez LLM, zastavení pro člověka (human_gate) a záznam trajektorie + llm_usage v2.

function vychoziCas() {
  return new Date().toISOString();
}

/**
 * Vrátí orientované závislosti grafu (jen hrany s directed === true) a ověří, že graf nemá cyklus.
 */
export function sestavZavislosti(graf) {
  const uzly = new Map();
  const vstupni = new Map();
  const vystupni = new Map();

  for (const n of graf.nodes ?? []) {
    if (uzly.has(n.id)) throw new Error(`Duplicitní id uzlu: ${n.id}`);
    uzly.set(n.id, n);
    vstupni.set(n.id, []);
    vystupni.set(n.id, []);
  }

  for (const e of graf.edges ?? []) {
    if (!uzly.has(e.from) || !uzly.has(e.to)) {
      throw new Error(`Hrana ${e.id} odkazuje na neexistující uzel (${e.from} -> ${e.to}).`);
    }
    if (!e.directed) continue;
    vstupni.get(e.to).push(e);
    vystupni.get(e.from).push(e);
  }

  // Kahnova kontrola acykličnosti (DAG)
  const stupen = new Map([...uzly.keys()].map((id) => [id, vstupni.get(id).length]));
  const fronta = [...uzly.keys()].filter((id) => stupen.get(id) === 0);
  const poradi = [];

  while (fronta.length > 0) {
    const id = fronta.shift();
    poradi.push(id);
    for (const e of vystupni.get(id)) {
      const novy = stupen.get(e.to) - 1;
      stupen.set(e.to, novy);
      if (novy === 0) fronta.push(e.to);
    }
  }

  if (poradi.length !== uzly.size) {
    const vCyklu = [...uzly.keys()].filter((id) => (stupen.get(id) ?? 0) > 0);
    throw new Error(`Graf obsahuje směrovaný cyklus mezi uzly: ${vCyklu.join(", ")}`);
  }

  return { uzly, vstupni, vystupni, poradi };
}

/**
 * Založí serializovatelný stav běhu pro daný graf (graph v1).
 */
export function vytvorBeh(graf, { vstupy = {}, runId = null, casovac = vychoziCas } = {}) {
  const { poradi } = sestavZavislosti(graf);
  const ted = casovac();
  const id = runId ?? `beh-${graf.id}-${ted.replace(/[:.]/g, "-")}`;

  const nodes = {};
  for (const n of graf.nodes) {
    nodes[n.id] = {
      id: n.id,
      label: n.label,
      kind: n.kind,
      status: "pending",
      started_at: null,
      ended_at: null,
      duration_ms: null,
      input: null,
      output: null,
      error: null,
    };
  }

  return {
    type: "lab_run",
    schema_version: 1,
    id,
    graph_id: graf.id,
    graph_title: graf.title,
    status: "ready",
    created_at: ted,
    updated_at: ted,
    order: poradi,
    initial_inputs: structuredClone(vstupy),
    nodes,
    waiting_nodes: [],
    decisions: {},
    usage: [],
    trace: [],
    graph: structuredClone(graf),
  };
}

function vychoziDeterministicky(uzel, vstupy) {
  const klice = Object.keys(vstupy);
  const prazdne = klice.filter((k) => vstupy[k] == null || vstupy[k] === "");
  return {
    ok: prazdne.length === 0,
    checked_inputs: klice,
    missing_inputs: prazdne,
    kotva: uzel.data?.kotva ?? "deterministická kontrola",
    payload: vstupy,
  };
}

function vychoziOfflinePrompt(uzel, vstupy) {
  const provider = uzel.data?.provider ?? "fake";
  const ukol = uzel.data?.ukol ?? uzel.label;
  return {
    output: {
      provider,
      model: `${provider}-offline-fake`,
      text: `[offline-fake:${uzel.id}] ${ukol} (vstupů: ${Object.keys(vstupy).length})`,
      inputs_seen: Object.keys(vstupy),
    },
    usage: null,
  };
}

function sberVstupyUzlu(uzelId, vstupniHrany, stavBehu) {
  const out = {};
  for (const e of vstupniHrany) {
    const pred = stavBehu.nodes[e.from];
    out[e.from] = pred ? pred.output : null;
  }
  return out;
}

function oznacNedosazitelne(startId, vystupni, stavBehu, duvod, casovac) {
  const fronta = [startId];
  const navstiveno = new Set([startId]);
  while (fronta.length > 0) {
    const id = fronta.shift();
    for (const e of vystupni.get(id) ?? []) {
      if (navstiveno.has(e.to)) continue;
      navstiveno.add(e.to);
      const cil = stavBehu.nodes[e.to];
      if (cil && (cil.status === "pending" || cil.status === "waiting_human")) {
        cil.status = "skipped";
        cil.error = duvod;
        cil.ended_at = casovac();
        stavBehu.trace.push({ at: cil.ended_at, node_id: e.to, status: "skipped", reason: duvod });
      }
      fronta.push(e.to);
    }
  }
}

/**
 * Spustí nebo obnoví běh grafu, dokud neskončí, nenarazí na chybu, nebo se nezastaví na human_gate.
 */
export async function spustBeh(
  stavBehu,
  {
    poskytovatel = null,
    deterministicke = {},
    vystupniHandler = null,
    casovac = vychoziCas,
  } = {},
) {
  const { uzly, vstupni, vystupni } = sestavZavislosti(stavBehu.graph);
  stavBehu.status = "running";
  stavBehu.waiting_nodes = [];

  while (true) {
    const pripravene = [];
    for (const id of stavBehu.order) {
      const nStav = stavBehu.nodes[id];
      if (nStav.status !== "pending" && nStav.status !== "waiting_human") continue;
      const predci = vstupni.get(id);
      const vseHotove = predci.every((e) => stavBehu.nodes[e.from].status === "done");
      if (!vseHotove) continue;
      pripravene.push(id);
    }

    if (pripravene.length === 0) break;

    const keSpusteni = [];
    for (const id of pripravene) {
      const uzel = uzly.get(id);
      const nStav = stavBehu.nodes[id];
      if (uzel.kind === "human_gate" && !stavBehu.decisions[id]) {
        if (nStav.status !== "waiting_human") {
          const ted = casovac();
          nStav.status = "waiting_human";
          nStav.started_at = nStav.started_at ?? ted;
          nStav.input = sberVstupyUzlu(id, vstupni.get(id), stavBehu);
          stavBehu.trace.push({ at: ted, node_id: id, status: "waiting_human" });
        }
        continue;
      }
      keSpusteni.push(id);
    }

    if (keSpusteni.length === 0) break;

    // Všechny nezávislé připravené uzly ve frontě běží souběžně (paralelní větve)
    await Promise.all(
      keSpusteni.map(async (id) => {
        const uzel = uzly.get(id);
        const nStav = stavBehu.nodes[id];
        const vstupyUzlu = sberVstupyUzlu(id, vstupni.get(id), stavBehu);
        const t0 = Date.now();
        const zacatek = nStav.started_at ?? casovac();
        nStav.status = "running";
        nStav.started_at = zacatek;
        nStav.input = vstupyUzlu;
        stavBehu.trace.push({ at: zacatek, node_id: id, status: "running" });

        try {
          if (uzel.kind === "input") {
            const zadane = stavBehu.initial_inputs[id];
            nStav.output = zadane !== undefined ? zadane : structuredClone(uzel.data ?? { label: uzel.label });
          } else if (uzel.kind === "prompt") {
            const vysl = poskytovatel
              ? await poskytovatel.zavolej({
                  uzel,
                  vstupy: vstupyUzlu,
                  runId: stavBehu.id,
                  graphId: stavBehu.graph_id,
                })
              : vychoziOfflinePrompt(uzel, vstupyUzlu);
            nStav.output = vysl?.output ?? vysl;
            if (vysl?.usage) stavBehu.usage.push(vysl.usage);
          } else if (uzel.kind === "deterministic") {
            const fn =
              deterministicke[id] ??
              (uzel.data?.kotva ? deterministicke[uzel.data.kotva] : null) ??
              vychoziDeterministicky;
            nStav.output = await fn(uzel, vstupyUzlu, stavBehu);
          } else if (uzel.kind === "join") {
            const vetve = Object.keys(vstupyUzlu);
            nStav.output = {
              branches: vstupyUzlu,
              branch_count: vetve.length,
              summary: `Sloučeno ${vetve.length} větví: ${vetve.join(", ")}`,
            };
          } else if (uzel.kind === "human_gate") {
            const rozhodnuti = stavBehu.decisions[id];
            if (rozhodnuti.decision !== "approve") {
              const konec = casovac();
              nStav.status = "rejected";
              nStav.ended_at = konec;
              nStav.duration_ms = Math.max(0, Date.now() - t0);
              nStav.output = { approved: false, note: rozhodnuti.note ?? null };
              stavBehu.trace.push({ at: konec, node_id: id, status: "rejected", note: rozhodnuti.note ?? null });
              oznacNedosazitelne(id, vystupni, stavBehu, `zamítnuto v bráně ${id}`, casovac);
              return;
            }
            nStav.output = {
              approved: true,
              note: rozhodnuti.note ?? null,
              approved_at: rozhodnuti.at ?? casovac(),
              inputs: vstupyUzlu,
            };
          } else if (uzel.kind === "output") {
            nStav.output = vystupniHandler
              ? await vystupniHandler(uzel, vstupyUzlu, stavBehu)
              : { target: uzel.ref ?? uzel.data ?? null, received: vstupyUzlu };
          } else {
            // Obecný uzel (např. tile/actor) projde jako čistý průchod dat
            nStav.output = { kind: uzel.kind, data: uzel.data ?? null, inputs: vstupyUzlu };
          }

          const konec = casovac();
          nStav.status = "done";
          nStav.ended_at = konec;
          nStav.duration_ms = Math.max(0, Date.now() - t0);
          stavBehu.trace.push({ at: konec, node_id: id, status: "done" });
        } catch (err) {
          const konec = casovac();
          nStav.status = "error";
          nStav.ended_at = konec;
          nStav.duration_ms = Math.max(0, Date.now() - t0);
          nStav.error = err?.message ?? String(err);
          stavBehu.trace.push({ at: konec, node_id: id, status: "error", error: nStav.error });
          oznacNedosazitelne(id, vystupni, stavBehu, `selhal předchůdce ${id}`, casovac);
        }
      }),
    );
  }

  const vsechny = Object.values(stavBehu.nodes);
  stavBehu.waiting_nodes = vsechny.filter((n) => n.status === "waiting_human").map((n) => n.id);
  if (vsechny.some((n) => n.status === "error")) {
    stavBehu.status = "error";
  } else if (vsechny.some((n) => n.status === "rejected")) {
    stavBehu.status = "rejected";
  } else if (stavBehu.waiting_nodes.length > 0) {
    stavBehu.status = "waiting_human";
  } else {
    stavBehu.status = "done";
  }
  stavBehu.updated_at = casovac();
  return stavBehu;
}

/**
 * Zaznamená lidské rozhodnutí pro bránu human_gate a spustí pokračování běhu.
 */
export async function pokracujBeh(stavBehu, { uzelId, rozhodnuti = "approve", poznamka = null }, volby = {}) {
  const nStav = stavBehu.nodes[uzelId];
  if (!nStav || nStav.status !== "waiting_human") {
    throw new Error(`Uzel ${uzelId} nečeká na lidské rozhodnutí.`);
  }
  if (rozhodnuti !== "approve" && rozhodnuti !== "reject") {
    throw new Error(`Neplatné rozhodnutí: ${rozhodnuti} (povoleno: approve | reject).`);
  }
  const casovac = volby.casovac ?? vychoziCas;
  stavBehu.decisions[uzelId] = { decision: rozhodnuti, note: poznamka, at: casovac() };
  return spustBeh(stavBehu, volby);
}
