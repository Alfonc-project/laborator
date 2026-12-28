// Lokální HTTP server pro interaktivní plátno volných a silových grafů (L1 Krok A4).
// Spuštění: npm run platno   (nebo: HOST=0.0.0.0 PORT=4310 node platno/server.mjs)
import http from "node:http";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { prevedVztahyNaGraf } from "./adaptery/vztahy_ekosystemu.mjs";
import { nactiUkazky } from "./ukazky/index.mjs";
import { vytvorValidatorGrafu } from "./over-graf.mjs";
import { vytvorBeh, spustBeh, pokracujBeh } from "../engine/bezec.mjs";
import { vytvorFakePoskytovatele, obalStropem } from "../engine/poskytovatele.mjs";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const VYCHOZI_ROOT = resolve(__dirname, "..");

function posliJson(res, status, data) {
  const telo = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(telo);
}

function posliSoubor(res, cesta, mime) {
  const obsah = readFileSync(cesta);
  res.writeHead(200, {
    "Content-Type": mime,
    "Cache-Control": "no-store",
  });
  res.end(obsah);
}

function prectiTelo(req, maxBytes = 2 * 1024 * 1024) {
  return new Promise((resolvePromise, reject) => {
    const kusy = [];
    let celkem = 0;
    req.on("data", (kus) => {
      celkem += kus.length;
      if (celkem > maxBytes) {
        reject(new Error("Tělo požadavku překročilo limit 2 MB."));
        req.destroy();
        return;
      }
      kusy.push(kus);
    });
    req.on("end", () => resolvePromise(Buffer.concat(kusy).toString("utf8")));
    req.on("error", reject);
  });
}

function verejnyBeh(beh) {
  let totalTokens = 0;
  for (const u of beh.usage ?? []) {
    if (typeof u?.total_tokens === "number") totalTokens += u.total_tokens;
  }
  return {
    type: beh.type,
    schema_version: beh.schema_version,
    id: beh.id,
    graph_id: beh.graph_id,
    graph_title: beh.graph_title,
    status: beh.status,
    created_at: beh.created_at,
    updated_at: beh.updated_at,
    order: beh.order,
    nodes: beh.nodes,
    waiting_nodes: beh.waiting_nodes,
    decisions: beh.decisions,
    usage: beh.usage,
    trace: beh.trace,
    summary: {
      total_tokens: totalTokens,
      calls: (beh.usage ?? []).length,
    },
  };
}

export function vytvorServer({ rootDir = VYCHOZI_ROOT } = {}) {
  const validujGraf = vytvorValidatorGrafu(rootDir);
  const behy = new Map();
  const MAX_BEHU = 25;
  const webDir = join(rootDir, "platno/web");
  const mapaDir = join(rootDir, "platno/mapa");
  const staticke = new Map([
    ["/", { path: join(webDir, "index.html"), mime: "text/html; charset=utf-8" }],
    ["/index.html", { path: join(webDir, "index.html"), mime: "text/html; charset=utf-8" }],
    ["/style.css", { path: join(webDir, "style.css"), mime: "text/css; charset=utf-8" }],
    ["/app.js", { path: join(webDir, "app.js"), mime: "application/javascript; charset=utf-8" }],
    ["/jadro.mjs", { path: join(rootDir, "platno/jadro.mjs"), mime: "application/javascript; charset=utf-8" }],
    ["/mapa/", { path: join(mapaDir, "ukazka.html"), mime: "text/html; charset=utf-8" }],
    ["/mapa/ukazka.html", { path: join(mapaDir, "ukazka.html"), mime: "text/html; charset=utf-8" }],
    ["/mapa/mapa.mjs", { path: join(mapaDir, "mapa.mjs"), mime: "application/javascript; charset=utf-8" }],
  ]);

  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");
      const cesta = url.pathname;

      if (req.method === "GET" && cesta === "/mapa") {
        res.writeHead(302, { Location: "/mapa/" });
        res.end();
        return;
      }

      if (req.method === "GET" && staticke.has(cesta)) {
        const s = staticke.get(cesta);
        posliSoubor(res, s.path, s.mime);
        return;
      }

      if (req.method === "GET" && cesta === "/api/examples") {
        const ukazky = nactiUkazky(rootDir);
        posliJson(res, 200, { examples: ukazky.seznam });
        return;
      }

      if (req.method === "GET" && cesta.startsWith("/api/examples/")) {
        const key = decodeURIComponent(cesta.slice("/api/examples/".length));
        if (key === "ekosystem") {
          const seskupitPary = url.searchParams.get("grouped") !== "0";
          const jenAktivni = url.searchParams.get("active") === "1";
          const raw = JSON.parse(
            readFileSync(join(rootDir, "docs/ekosystem/data/vztahy.json"), "utf8"),
          );
          posliJson(res, 200, prevedVztahyNaGraf(raw, { seskupitPary, jenAktivni }));
          return;
        }
        const ukazky = nactiUkazky(rootDir);
        const graf = ukazky.dej(key);
        if (!graf) {
          posliJson(res, 404, { error: `Neznámá ukázka: ${key}` });
          return;
        }
        posliJson(res, 200, graf);
        return;
      }

      if (req.method === "POST" && cesta === "/api/validate") {
        const raw = await prectiTelo(req);
        let parsed;
        try {
          parsed = JSON.parse(raw);
        } catch {
          posliJson(res, 400, { ok: false, errors: ["Neplatný JSON."] });
          return;
        }
        const vysledek = validujGraf(parsed);
        posliJson(res, vysledek.ok ? 200 : 400, vysledek);
        return;
      }

      if (req.method === "POST" && cesta === "/api/run") {
        const raw = await prectiTelo(req);
        let payload;
        try {
          payload = JSON.parse(raw);
        } catch {
          posliJson(res, 400, { ok: false, error: "Neplatný JSON." });
          return;
        }
        let graf = payload?.graph ?? (payload?.type === "graph" ? payload : null);
        if (!graf && typeof payload?.example === "string") {
          const ukazky = nactiUkazky(rootDir);
          graf = ukazky.dej(payload.example);
        }
        if (!graf) {
          posliJson(res, 400, { ok: false, error: "Chybí graf (pole graph) nebo známý klíč example." });
          return;
        }
        const kontrola = validujGraf(graf);
        if (!kontrola.ok) {
          posliJson(res, 400, { ok: false, errors: kontrola.errors });
          return;
        }
        let beh;
        try {
          beh = vytvorBeh(graf, { vstupy: payload?.inputs ?? {} });
        } catch (err) {
          posliJson(res, 400, { ok: false, error: err?.message ?? String(err) });
          return;
        }
        const poskytovatel = obalStropem(vytvorFakePoskytovatele(), {
          maxVolani: 30,
          maxTokenu: 100_000,
        });
        await spustBeh(beh, { poskytovatel });
        behy.set(beh.id, { beh, poskytovatel });
        if (behy.size > MAX_BEHU) {
          const nejstarsi = behy.keys().next().value;
          behy.delete(nejstarsi);
        }
        posliJson(res, 200, { ok: true, run: verejnyBeh(beh) });
        return;
      }

      if (req.method === "POST" && cesta === "/api/run/resume") {
        const raw = await prectiTelo(req);
        let payload;
        try {
          payload = JSON.parse(raw);
        } catch {
          posliJson(res, 400, { ok: false, error: "Neplatný JSON." });
          return;
        }
        const zaznam = behy.get(payload?.run_id);
        if (!zaznam) {
          posliJson(res, 404, { ok: false, error: `Neznámý běh: ${payload?.run_id ?? ""}` });
          return;
        }
        try {
          await pokracujBeh(
            zaznam.beh,
            {
              uzelId: payload.node_id,
              rozhodnuti: payload.decision ?? "approve",
              poznamka: payload.note ?? null,
            },
            { poskytovatel: zaznam.poskytovatel },
          );
        } catch (err) {
          posliJson(res, 400, { ok: false, error: err?.message ?? String(err) });
          return;
        }
        posliJson(res, 200, { ok: true, run: verejnyBeh(zaznam.beh) });
        return;
      }

      posliJson(res, 404, { error: "Nenalezeno." });
    } catch (err) {
      posliJson(res, 500, { error: err?.message ?? String(err) });
    }
  });
}

// Přímé spuštění z příkazové řádky
const jeHlavni = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (jeHlavni) {
  const port = Number(process.env.PORT ?? 4310);
  const host = process.env.HOST ?? "127.0.0.1";
  const server = vytvorServer();
  server.listen(port, host, () => {
    console.log(`Plátno Laboratoře běží na http://${host}:${port}`);
    console.log("Pro přístup z mobilu v místní síti spusť: HOST=0.0.0.0 npm run platno");
  });
}
