#!/usr/bin/env node
// Sdílený spouštěč dočasných lokálních náhledových serverů pro sessions ekosystému (LAN + Tailscale).
// Čistý ES modul bez vnějších závislostí (Node 18+), funguje na Linuxu i Windows.
// Sdílený registr na stroji: ~/.ekosystem/nahledy/ (přepisovatelné proměnnou EKOSYSTEM_NAHLEDY_DIR).
//
// Použití:
//   nahled.mjs spust --nazev <id> --slozka <cesta> [--cesta /soubor.html] [--port N] [--minut 120] [--jen vse|lan|tailscale|local] [--nahradit]
//   nahled.mjs spust --nazev <id> --prikaz "<příkaz>" [--cesta /] [--port N] [--minut 120] [--jen vse|lan|tailscale|local] [--nahradit]
//   nahled.mjs seznam [--json]
//   nahled.mjs zastav <nazev> [--vynutit] | nahled.mjs zastav --vse [--vynutit]
//   nahled.mjs log <nazev> [--radky 40]
//   nahled.mjs adresy [--json]

import http from "node:http";
import net from "node:net";
import { spawn, execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  statSync,
  unlinkSync,
  writeFileSync,
  openSync,
  closeSync,
  createReadStream,
} from "node:fs";
import { homedir, hostname, networkInterfaces } from "node:os";
import { basename, extname, join, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const PORT_MIN = 4400;
export const PORT_MAX = 4499;
export const DEFAULT_TTL_MIN = 120;
export const MAX_TTL_MIN = 480;
const READY_TIMEOUT_MS = 12_000;

const MIME = Object.freeze({
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".cjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jsonl": "application/x-ndjson; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".wasm": "application/wasm",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
});

const VIRTUAL_IFACE_RE =
  /^(docker|br-|veth|virbr|cni|flannel|podman|cali|kube|tun|tap|wg|utun|vbox|vmnet|wsl|vethernet|hyper-v|loopback|lo)/i;

const REPO_TO_PROJECT = { server: "domov", edo_companion: "edo" };

export function bezpecnyNazev(s) {
  return typeof s === "string" && /^[a-z0-9][a-z0-9_-]{0,47}$/.test(s);
}

export function registrSlozka() {
  return process.env.EKOSYSTEM_NAHLEDY_DIR || join(homedir(), ".ekosystem", "nahledy");
}

function zajistiSlozku(dir = registrSlozka()) {
  mkdirSync(dir, { recursive: true });
  return dir;
}

export function zjistiProjekt(cwd = process.cwd()) {
  try {
    const root = execFileSync("git", ["rev-parse", "--show-toplevel"], {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    const repo = basename(root);
    return REPO_TO_PROJECT[repo] ?? repo;
  } catch {
    return basename(resolve(cwd));
  }
}

export function vychoziSessionId(cwd = process.cwd()) {
  const projekt = zjistiProjekt(cwd);
  const host = hostname().toLowerCase().replace(/[^a-z0-9_-]+/g, "-");
  return `${projekt}-${host}`;
}

export function jeTailscaleIp(ip) {
  if (typeof ip !== "string") return false;
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;
  return parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127;
}

export function jePrivatniLanIp(ip) {
  if (typeof ip !== "string") return false;
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;
  if (parts[0] === 192 && parts[1] === 168) return true;
  if (parts[0] === 10) return true;
  if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
  return false;
}

export function zjistiAdresy(ifaces = networkInterfaces()) {
  const lan = [];
  const tailscale = [];

  for (const [name, entries] of Object.entries(ifaces || {})) {
    if (!Array.isArray(entries)) continue;
    const isTsName = /tailscale/i.test(name);
    const isVirtual = VIRTUAL_IFACE_RE.test(name);

    for (const item of entries) {
      const fam = typeof item.family === "number" ? (item.family === 4 ? "IPv4" : "IPv6") : item.family;
      if (fam !== "IPv4" || item.internal) continue;
      const ip = item.address;
      if (isTsName || jeTailscaleIp(ip)) {
        if (!tailscale.includes(ip)) tailscale.push(ip);
      } else if (!isVirtual && jePrivatniLanIp(ip)) {
        if (!lan.includes(ip)) lan.push(ip);
      }
    }
  }

  return {
    lan: lan[0] ?? null,
    lanAll: lan,
    tailscale: tailscale[0] ?? null,
    tailscaleAll: tailscale,
    local: "127.0.0.1",
  };
}

export function normalizujCestuUrl(cesta) {
  if (!cesta || typeof cesta !== "string") return "/";
  const trimmed = cesta.trim();
  if (!trimmed) return "/";
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

export function sestavOdkazy({ scope = "vse", host, port, path = "/", adresy = zjistiAdresy() }) {
  const p = normalizujCestuUrl(path);
  const urls = {};
  if (scope === "vse") {
    if (adresy.lan) urls.lan = `http://${adresy.lan}:${port}${p}`;
    if (adresy.tailscale) urls.tailscale = `http://${adresy.tailscale}:${port}${p}`;
    urls.local = `http://127.0.0.1:${port}${p}`;
  } else if (scope === "lan") {
    urls.lan = `http://${host}:${port}${p}`;
  } else if (scope === "tailscale") {
    urls.tailscale = `http://${host}:${port}${p}`;
  } else {
    urls.local = `http://${host}:${port}${p}`;
  }
  return urls;
}

export function zijeProces(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err?.code === "EPERM";
  }
}

function zapisZaznamAtomicky(dir, nazev, zaznam) {
  zajistiSlozku(dir);
  const cil = join(dir, `${nazev}.json`);
  const tmp = join(dir, `.${nazev}.${process.pid}.tmp`);
  writeFileSync(tmp, `${JSON.stringify(zaznam, null, 2)}\n`, "utf8");
  renameSync(tmp, cil);
}

function smazSouborBezpecne(cesta) {
  try {
    if (existsSync(cesta)) unlinkSync(cesta);
  } catch {
    // Ignore cleanup race conditions.
  }
}

function ukonciProcesSkupinu(pid, signal = "SIGTERM") {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  let ok = false;
  if (process.platform !== "win32") {
    try {
      process.kill(-pid, signal);
      ok = true;
    } catch {
      // Fall back to direct PID below.
    }
  }
  try {
    process.kill(pid, signal);
    ok = true;
  } catch {
    // Process may have already exited.
  }
  return ok;
}

export function nactiZaznamy({ dir = registrSlozka(), uklid = true, ted = Date.now() } = {}) {
  if (!existsSync(dir)) return [];
  const vysledek = [];
  for (const soubor of readdirSync(dir)) {
    if (!soubor.endsWith(".json") || soubor.startsWith(".")) continue;
    const cesta = join(dir, soubor);
    let z;
    try {
      z = JSON.parse(readFileSync(cesta, "utf8"));
    } catch {
      if (uklid) smazSouborBezpecne(cesta);
      continue;
    }
    const expiroval = z?.expires_at ? Date.parse(z.expires_at) <= ted : false;
    const zije = zijeProces(z?.pid);
    if (!zije || expiroval) {
      if (uklid) {
        if (zije && expiroval) ukonciProcesSkupinu(z.pid, "SIGTERM");
        smazSouborBezpecne(cesta);
      }
      continue;
    }
    vysledek.push(z);
  }
  return vysledek.sort((a, b) => (a.port ?? 0) - (b.port ?? 0));
}

export function jePortVolny(port, host = "0.0.0.0") {
  return new Promise((resolvePromise) => {
    const srv = net.createServer();
    srv.unref();
    srv.once("error", () => resolvePromise(false));
    srv.once("listening", () => {
      srv.close(() => resolvePromise(true));
    });
    try {
      srv.listen(port, host);
    } catch {
      resolvePromise(false);
    }
  });
}

export async function najdiVolnyPort({
  pozadovany = null,
  host = "0.0.0.0",
  min = PORT_MIN,
  max = PORT_MAX,
  dir = registrSlozka(),
} = {}) {
  const zive = nactiZaznamy({ dir, uklid: true });
  const obsazene = new Set(zive.map((z) => z.port));

  if (pozadovany !== null && pozadovany !== undefined) {
    const p = Number(pozadovany);
    if (!Number.isInteger(p) || p < 1024 || p > 65535) {
      throw new Error(`Neplatný port: ${pozadovany} (povoleno 1024–65535).`);
    }
    if (obsazene.has(p)) {
      throw new Error(`Port ${p} už používá jiný náhled.`);
    }
    if (!(await jePortVolny(p, host))) {
      throw new Error(`Port ${p} je obsazený na adrese ${host}.`);
    }
    return p;
  }

  for (let p = min; p <= max; p += 1) {
    if (obsazene.has(p)) continue;
    if (await jePortVolny(p, host)) return p;
  }
  throw new Error(`Žádný volný port v rozsahu ${min}–${max}.`);
}

export function vyresStatickouCestu(rootDir, urlPathname) {
  const koren = resolve(rootDir);
  let dekodovano;
  try {
    dekodovano = decodeURIComponent(urlPathname || "/");
  } catch {
    return null;
  }
  if (dekodovano.includes("\0")) return null;
  const relativni = dekodovano.replace(/^\/+/, "");
  const cil = resolve(koren, relativni);
  if (cil !== koren && !cil.startsWith(koren + sep)) {
    return null;
  }
  return cil;
}

export function vytvorStatickyServer(rootDir) {
  const koren = resolve(rootDir);
  return http.createServer((req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Pouze GET/HEAD (read-only náhled).");
      return;
    }

    const rawPath = (req.url ?? "/").split("?")[0];
    const url = new URL(req.url ?? "/", "http://localhost");
    const cil = vyresStatickouCestu(koren, rawPath);
    if (!cil) {
      res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Zakázaná cesta.");
      return;
    }

    let finalPath = cil;
    if (!existsSync(finalPath)) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Nenalezeno.");
      return;
    }

    let st = statSync(finalPath);
    if (st.isDirectory()) {
      if (!url.pathname.endsWith("/")) {
        res.writeHead(302, { Location: `${url.pathname}/${url.search}` });
        res.end();
        return;
      }
      const indexFile = join(finalPath, "index.html");
      if (existsSync(indexFile) && statSync(indexFile).isFile()) {
        finalPath = indexFile;
        st = statSync(finalPath);
      } else {
        const soubory = readdirSync(finalPath)
          .filter((n) => !n.startsWith("."))
          .sort();
        const odkazy = soubory
          .map((n) => {
            const jeDir = statSync(join(finalPath, n)).isDirectory();
            const jmeno = jeDir ? `${n}/` : n;
            const esc = jmeno.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
            return `<li><a href="${encodeURIComponent(n)}${jeDir ? "/" : ""}">${esc}</a></li>`;
          })
          .join("");
        res.writeHead(200, {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
        });
        if (req.method === "HEAD") {
          res.end();
          return;
        }
        res.end(
          `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">` +
            `<title>Náhled ${basename(koren)}</title><style>body{font:16px/1.6 system-ui,sans-serif;max-width:680px;margin:24px auto;padding:0 16px}a{color:#1b5c4a}</style>` +
            `<h1>${basename(finalPath)}/</h1><ul>${odkazy}</ul>`,
        );
        return;
      }
    }

    const mime = MIME[extname(finalPath).toLowerCase()] || "application/octet-stream";
    res.writeHead(200, {
      "Content-Type": mime,
      "Content-Length": st.size,
      "Cache-Control": "no-store",
    });
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    const stream = createReadStream(finalPath);
    stream.on("error", () => {
      if (!res.headersSent) res.writeHead(500);
      res.end();
    });
    stream.pipe(res);
  });
}

function pockejNaPort({ host, port, pid, timeoutMs = READY_TIMEOUT_MS }) {
  const probeHost = host === "0.0.0.0" || host === "::" ? "127.0.0.1" : host;
  const deadline = Date.now() + timeoutMs;

  return new Promise((resolvePromise) => {
    const zkus = () => {
      if (!zijeProces(pid)) {
        resolvePromise({ ok: false, reason: "proces skončil dřív, než otevřel port" });
        return;
      }
      const sock = net.createConnection({ host: probeHost, port });
      let hotovo = false;
      const konec = (ok) => {
        if (hotovo) return;
        hotovo = true;
        sock.destroy();
        if (ok) {
          resolvePromise({ ok: true });
        } else if (Date.now() >= deadline) {
          resolvePromise({ ok: false, reason: `port ${port} neodpověděl do ${Math.round(timeoutMs / 1000)} s` });
        } else {
          setTimeout(zkus, 150);
        }
      };
      sock.setTimeout(500);
      sock.once("connect", () => konec(true));
      sock.once("error", () => konec(false));
      sock.once("timeout", () => konec(false));
    };
    zkus();
  });
}

export function dosadSablonuPrikazu(prikaz, { host, port }) {
  return String(prikaz)
    .replaceAll("{HOST}", String(host))
    .replaceAll("{PORT}", String(port));
}

function ctiKonecLogu(cesta, radku = 25) {
  if (!cesta || !existsSync(cesta)) return "";
  const text = readFileSync(cesta, "utf8");
  return text.split(/\r?\n/).slice(-radku).join("\n").trim();
}

export async function spustNahled({
  nazev,
  slozka = null,
  prikaz = null,
  cesta = "/",
  port = null,
  minut = DEFAULT_TTL_MIN,
  jen = "vse",
  nahradit = false,
  cwd = process.cwd(),
  projekt = zjistiProjekt(cwd),
  sessionId = vychoziSessionId(cwd),
  dir = registrSlozka(),
  adresy = zjistiAdresy(),
  readyTimeoutMs = READY_TIMEOUT_MS,
}) {
  if (!bezpecnyNazev(nazev)) {
    throw new Error(`Neplatný název "${nazev}" — povoleno jen a-z, 0-9, -, _ (max 48 znaků, začíná písmenem nebo číslicí).`);
  }
  if (Boolean(slozka) === Boolean(prikaz)) {
    throw new Error("Zadej právě jedno z --slozka <cesta> nebo --prikaz \"<příkaz>\".");
  }
  if (!["vse", "lan", "tailscale", "local"].includes(jen)) {
    throw new Error(`Neplatné --jen "${jen}" (povoleno: vse, lan, tailscale, local).`);
  }

  const ttlMin = Number(minut);
  if (!Number.isFinite(ttlMin) || ttlMin <= 0 || ttlMin > MAX_TTL_MIN) {
    throw new Error(`Neplatný čas --minut ${minut} (povoleno 1–${MAX_TTL_MIN}).`);
  }

  let bindHost = "0.0.0.0";
  if (jen === "local") bindHost = "127.0.0.1";
  else if (jen === "lan") {
    if (!adresy.lan) throw new Error("Nebyla nalezena žádná LAN IPv4 adresa.");
    bindHost = adresy.lan;
  } else if (jen === "tailscale") {
    if (!adresy.tailscale) throw new Error("Nebyla nalezena žádná Tailscale IPv4 adresa.");
    bindHost = adresy.tailscale;
  }

  let absSlozka = null;
  if (slozka) {
    absSlozka = resolve(cwd, slozka);
    if (!existsSync(absSlozka) || !statSync(absSlozka).isDirectory()) {
      throw new Error(`Složka neexistuje: ${absSlozka}`);
    }
  }

  const zive = nactiZaznamy({ dir, uklid: true });
  const existujici = zive.find((z) => z.name === nazev);
  if (existujici) {
    if (!nahradit) {
      throw new Error(`Náhled "${nazev}" už běží na portu ${existujici.port} (projekt ${existujici.project}). Použij --nahradit nebo ho nejdřív zastav.`);
    }
    if (existujici.project !== projekt) {
      throw new Error(`Náhled "${nazev}" patří projektu "${existujici.project}" — nejdřív ho vědomě zastav přes: zastav ${nazev} --vynutit`);
    }
    await zastavNahled({ nazev, dir, projekt, vynutit: true });
  }

  const pridelenyPort = await najdiVolnyPort({ pozadovany: port, host: bindHost, dir });
  zajistiSlozku(dir);

  const logPath = join(dir, `${nazev}.log`);
  const cfgPath = join(dir, `.${nazev}.cfg.json`);
  const startMs = Date.now();
  const expiresIso = new Date(startMs + ttlMin * 60_000).toISOString();
  const normPath = normalizujCestuUrl(cesta);
  const urls = sestavOdkazy({ scope: jen, host: bindHost, port: pridelenyPort, path: normPath, adresy });

  const cfg = {
    name: nazev,
    mode: absSlozka ? "static" : "command",
    dir: absSlozka,
    command: prikaz ? dosadSablonuPrikazu(prikaz, { host: bindHost, port: pridelenyPort }) : null,
    cwd: resolve(cwd),
    host: bindHost,
    port: pridelenyPort,
    ttlMs: Math.round(ttlMin * 60_000),
    recordPath: join(dir, `${nazev}.json`),
    cfgPath,
  };
  writeFileSync(cfgPath, `${JSON.stringify(cfg, null, 2)}\n`, "utf8");

  const logFd = openSync(logPath, "w");
  let child;
  try {
    child = spawn(process.execPath, [fileURLToPath(import.meta.url), "__bezet", cfgPath], {
      cwd: resolve(cwd),
      detached: true,
      stdio: ["ignore", logFd, logFd],
      env: { ...process.env },
    });
    child.unref();
  } finally {
    closeSync(logFd);
  }

  const zaznam = {
    type: "preview_server",
    schema_version: 1,
    name: nazev,
    project: projekt,
    session: sessionId,
    mode: cfg.mode,
    target: absSlozka ?? cfg.command,
    cwd: cfg.cwd,
    scope: jen,
    host: bindHost,
    port: pridelenyPort,
    path: normPath,
    pid: child.pid,
    started_at: new Date(startMs).toISOString(),
    expires_at: expiresIso,
    urls,
    log: logPath,
  };
  zapisZaznamAtomicky(dir, nazev, zaznam);

  const ready = await pockejNaPort({ host: bindHost, port: pridelenyPort, pid: child.pid, timeoutMs: readyTimeoutMs });
  if (!ready.ok) {
    ukonciProcesSkupinu(child.pid, "SIGTERM");
    smazSouborBezpecne(join(dir, `${nazev}.json`));
    smazSouborBezpecne(cfgPath);
    const konec = ctiKonecLogu(logPath, 25);
    throw new Error(`Náhled "${nazev}" nenaběhl (${ready.reason}).${konec ? `\n--- log ---\n${konec}` : ""}`);
  }

  return zaznam;
}

export async function zastavNahled({
  nazev,
  dir = registrSlozka(),
  projekt = zjistiProjekt(),
  vynutit = false,
} = {}) {
  const zive = nactiZaznamy({ dir, uklid: true });
  const z = zive.find((item) => item.name === nazev);
  if (!z) {
    return { stopped: false, reason: "neběží" };
  }
  if (!vynutit && z.project && projekt && z.project !== projekt) {
    throw new Error(`Náhled "${nazev}" patří projektu "${z.project}" (teď jsi v "${projekt}"). Přidej --vynutit, pokud ho opravdu chceš vypnout.`);
  }

  ukonciProcesSkupinu(z.pid, "SIGTERM");
  const deadline = Date.now() + 2500;
  while (zijeProces(z.pid) && Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 100));
  }
  if (zijeProces(z.pid)) {
    ukonciProcesSkupinu(z.pid, "SIGKILL");
  }
  smazSouborBezpecne(join(dir, `${nazev}.json`));
  smazSouborBezpecne(join(dir, `.${nazev}.cfg.json`));
  return { stopped: true, record: z };
}

function spustInterniBeh(cfgPath) {
  let cfg;
  try {
    cfg = JSON.parse(readFileSync(cfgPath, "utf8"));
  } catch (err) {
    console.error(`Nelze načíst konfiguraci ${cfgPath}: ${err.message}`);
    process.exit(1);
  }

  let server = null;
  let child = null;
  let koncim = false;

  const uklidAExit = (kod = 0, duvod = null) => {
    if (koncim) return;
    koncim = true;
    if (duvod) console.log(`[nahled:${cfg.name}] ${duvod}`);
    smazSouborBezpecne(cfg.recordPath);
    smazSouborBezpecne(cfg.cfgPath);
    if (child && zijeProces(child.pid)) {
      ukonciProcesSkupinu(child.pid, "SIGTERM");
      setTimeout(() => {
        if (zijeProces(child.pid)) ukonciProcesSkupinu(child.pid, "SIGKILL");
        process.exit(kod);
      }, 1200).unref();
    }
    if (server) {
      server.close(() => process.exit(kod));
      setTimeout(() => process.exit(kod), 1200).unref();
    } else if (!child || !zijeProces(child.pid)) {
      process.exit(kod);
    }
  };

  process.on("SIGTERM", () => uklidAExit(0, "přijat SIGTERM, vypínám"));
  process.on("SIGINT", () => uklidAExit(0, "přijat SIGINT, vypínám"));

  const timer = setTimeout(() => {
    uklidAExit(0, "vypršel časový limit (TTL), vypínám");
  }, cfg.ttlMs);
  timer.unref?.();

  console.log(`[nahled:${cfg.name}] start (${cfg.mode}) na ${cfg.host}:${cfg.port}, TTL ${Math.round(cfg.ttlMs / 60000)} min`);

  if (cfg.mode === "static") {
    server = vytvorStatickyServer(cfg.dir);
    server.on("error", (err) => {
      console.error(`[nahled:${cfg.name}] chyba serveru: ${err.message}`);
      uklidAExit(1);
    });
    server.listen(cfg.port, cfg.host, () => {
      console.log(`[nahled:${cfg.name}] servíruji složku ${cfg.dir}`);
    });
    return;
  }

  child = spawn(cfg.command, {
    cwd: cfg.cwd,
    shell: true,
    detached: process.platform !== "win32",
    stdio: "inherit",
    env: {
      ...process.env,
      HOST: cfg.host,
      PORT: String(cfg.port),
    },
  });

  child.on("error", (err) => {
    console.error(`[nahled:${cfg.name}] nepodařilo se spustit příkaz: ${err.message}`);
    uklidAExit(1);
  });

  child.on("exit", (code, signal) => {
    console.log(`[nahled:${cfg.name}] příkaz skončil (code=${code}, signal=${signal})`);
    uklidAExit(code ?? 0);
  });
}

function formatZbyva(expiresIso) {
  const min = Math.max(0, Math.round((Date.parse(expiresIso) - Date.now()) / 60_000));
  return `${min} min`;
}

function vypisZaznam(z) {
  console.log(`${z.name}  [${z.project} · ${z.mode} · port ${z.port} · zbývá ${formatZbyva(z.expires_at)}]`);
  if (z.urls.lan) console.log(`  LAN:       ${z.urls.lan}`);
  if (z.urls.tailscale) console.log(`  Tailscale: ${z.urls.tailscale}`);
  if (z.urls.local) console.log(`  Lokálně:   ${z.urls.local}`);
  console.log(`  Cíl:       ${z.target}`);
}

function napoveda() {
  console.log(`Náhledové servery ekosystému (LAN + Tailscale)

Použití:
  nahled.mjs spust --nazev <id> --slozka <cesta> [--cesta /soubor.html] [--port N] [--minut 120] [--jen vse|lan|tailscale|local] [--nahradit]
  nahled.mjs spust --nazev <id> --prikaz "<příkaz>" [--cesta /] [--port N] [--minut 120] [--jen vse|lan|tailscale|local] [--nahradit]
  nahled.mjs seznam [--json]
  nahled.mjs zastav <nazev> [--vynutit]
  nahled.mjs zastav --vse [--vynutit]
  nahled.mjs log <nazev> [--radky 40]
  nahled.mjs adresy [--json]`);
}

export async function hlavni(argv = process.argv.slice(2)) {
  if (argv[0] === "__bezet") {
    spustInterniBeh(argv[1]);
    return;
  }

  const args = [...argv];
  const cmd = args.shift();
  const prepinac = (flag) => {
    const i = args.indexOf(flag);
    if (i < 0) return false;
    args.splice(i, 1);
    return true;
  };
  const volba = (flag) => {
    const i = args.indexOf(flag);
    if (i < 0) return null;
    if (i + 1 >= args.length) throw new Error(`Chybí hodnota pro ${flag}.`);
    return args.splice(i, 2)[1];
  };

  if (!cmd || cmd === "-h" || cmd === "--help" || cmd === "napoveda") {
    napoveda();
    return;
  }

  const json = prepinac("--json");

  if (cmd === "adresy") {
    const a = zjistiAdresy();
    if (json) {
      console.log(JSON.stringify(a, null, 2));
      return;
    }
    console.log(`LAN:       ${a.lan ?? "(nenalezeno)"}`);
    console.log(`Tailscale: ${a.tailscale ?? "(nenalezeno)"}`);
    console.log(`Lokálně:   ${a.local}`);
    return;
  }

  if (cmd === "seznam") {
    const zive = nactiZaznamy();
    if (json) {
      console.log(JSON.stringify({ items: zive, addresses: zjistiAdresy() }, null, 2));
      return;
    }
    if (!zive.length) {
      console.log("Žádný dočasný náhled neběží.");
      return;
    }
    for (const z of zive) vypisZaznam(z);
    return;
  }

  if (cmd === "spust") {
    const nazev = volba("--nazev");
    const slozka = volba("--slozka");
    const prikaz = volba("--prikaz");
    const cesta = volba("--cesta") ?? "/";
    const port = volba("--port");
    const minut = volba("--minut") ?? DEFAULT_TTL_MIN;
    const jen = volba("--jen") ?? "vse";
    const id = volba("--id") ?? vychoziSessionId();
    const nahradit = prepinac("--nahradit");
    if (!nazev) throw new Error("Chybí povinný parametr --nazev <id>.");

    const z = await spustNahled({
      nazev,
      slozka,
      prikaz,
      cesta,
      port: port !== null ? Number(port) : null,
      minut: Number(minut),
      jen,
      nahradit,
      sessionId: id,
    });
    if (json) {
      console.log(JSON.stringify(z, null, 2));
      return;
    }
    vypisZaznam(z);
    console.log(`  Zastavit:  node nastroje/nahled.mjs zastav ${z.name}`);
    return;
  }

  if (cmd === "zastav") {
    const vse = prepinac("--vse");
    const vynutit = prepinac("--vynutit");
    const projekt = zjistiProjekt();
    if (vse) {
      const zive = nactiZaznamy();
      const moje = vynutit ? zive : zive.filter((z) => z.project === projekt);
      const preskocene = zive.length - moje.length;
      for (const z of moje) {
        await zastavNahled({ nazev: z.name, projekt, vynutit });
      }
      console.log(`Zastaveno: ${moje.length}${preskocene ? ` (přeskočeno ${preskocene} cizích — přidej --vynutit)` : ""}.`);
      return;
    }
    const nazev = args[0];
    if (!nazev) throw new Error("Zadej název náhledu k zastavení (nebo --vse).");
    const v = await zastavNahled({ nazev, projekt, vynutit });
    console.log(v.stopped ? `Zastaven náhled "${nazev}" (port ${v.record.port}).` : `Náhled "${nazev}" neběží.`);
    return;
  }

  if (cmd === "log") {
    const nazev = args[0];
    const radky = Number(volba("--radky") ?? 40);
    if (!nazev || !bezpecnyNazev(nazev)) throw new Error("Zadej platný název náhledu.");
    const logPath = join(registrSlozka(), `${nazev}.log`);
    if (!existsSync(logPath)) {
      console.log(`Log pro "${nazev}" neexistuje.`);
      return;
    }
    console.log(ctiKonecLogu(logPath, radky));
    return;
  }

  throw new Error(`Neznámý příkaz "${cmd}". Použij --help.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  hlavni().catch((err) => {
    console.error(`Chyba: ${err?.message ?? err}`);
    process.exit(1);
  });
}
