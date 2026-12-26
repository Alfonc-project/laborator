// Kdo drží službu ekosystému a jak se k němu připojit (návrh OKO NAVRH_ROLE.md krok 2, schválil Adam 2026-12-25 a 26).
// Žádný nástroj nemá znát jméno stroje: zeptá se na službu (např. board_messages = nástěnka a zprávy) a tenhle modul najde
// držitele v seznamu Domova (ecosystem_service v1) a jeho adresy v registru strojů (machine v2).
//
// Seznam: živý od Domova (nejvýš jednou za 10 minut) → místní kopie ~/.ekosystem/sluzby.json → výchozí seznam přibalený tady.
// Stroj se pozná podle otisku klíče z registru, ne podle adresy: cizí stroj na stejné adrese neprojde.
// Chybí držitel, nebo jsou dva: chyba, nic se nehádá. Držitele mění jen člověk.
// Po předání služby má na starém stroji zůstat soubor ~/.ekosystem/prestehovano/<služba>; nástroj pak nic nezapíše a načte nový seznam.
//
//   node <cesta>/drzitel.mjs            výpis služeb a držitelů (--json pro skripty)
//   EKOSYSTEM_PI=host[,host2]           obejde seznam a použije tyhle adresy (testy, nouze)
// Originál vydává Knihovna ve vývěsce (nastroje/) — needitovat v projektu. Bez závislostí (Node 18+).
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const PLATNOST_MS = 10 * 60000;  // jak dlouho se živý seznam znovu nestahuje
const POKUS_MS = 2 * 60000;      // po neúspěchu se to chvíli nezkouší znovu
const PRESTEHOVANO = 75;

const naPi = { kind: "machine", machine_id: "pi", system_id: "linux" };
// Výchozí seznam pro úplně první spuštění: jen to, co je potřeba, aby se nástroj dostal k živému seznamu.
export const VYCHOZI = {
  services: [
    { type: "ecosystem_service", schema_version: 1, id: "board_messages", label: "Nástěnka a zprávy", holder: naPi },
    { type: "ecosystem_service", schema_version: 1, id: "domov", label: "Domov: registr, přihlášení, příkazy, prostor", holder: naPi },
  ],
  machines: [{
    id: "pi",
    systems: [{ id: "linux", console: { user: "alfonc", port: 22 }, host_keys: ["SHA256:0nyG55wPP0+OjiehulG1KeAn7erPx3zlB7Ob3+90xTA"] }],
    addresses: [
      { kind: "lan", host: "192.168.0.175", seen_at: null, system: null },
      { kind: "tailscale", host: "100.125.232.110", seen_at: null, system: "linux" },
    ],
  }],
};
// Přechod: dokud se hledání neosvědčí, zůstávají pro Pi v záloze přezdívky z ~/.ssh/config.
const PREZDIVKY = { pi: ["pi5", "pi5-ts"] };

const bezpecne = (s) => typeof s === "string" && /^[A-Za-z0-9_][A-Za-z0-9_.:-]*$/.test(s);
const chybiSpojeni = (e) => e.status === 255 || e.signal || e.code === "ETIMEDOUT";
const neodpovida = (e) => Boolean(e.signal || e.code === "ETIMEDOUT" ||
  /timed out|no route|unreachable|refused|could not resolve|connection (?:closed|reset)/i.test(String(e.stderr || "")));

export function otisk(klic) {
  return "SHA256:" + createHash("sha256").update(Buffer.from(klic, "base64")).digest("base64").replace(/=+$/, "");
}

// Právě jeden držitel, jinak chyba.
export function najdiDrzitele(services, id) {
  const s = services.filter((x) => x?.type === "ecosystem_service" && x.schema_version === 1 && x.id === id);
  if (!s.length) throw new Error(`služba ${id} v seznamu není`);
  if (s.length > 1) throw new Error(`služba ${id} je v seznamu ${s.length}×, nevím, který držitel platí`);
  const h = s[0].holder;
  if (!h) throw new Error(`služba ${id} nemá držitele`);
  if (h.kind !== "machine" || !bezpecne(h.machine_id) || !bezpecne(h.system_id)) throw new Error(`službu ${id} nedrží stroj ekosystému`);
  return h;
}

// Uživatel, port, otisky a adresy držitele: nejdřív domácí síť, pak Tailscale; od každé ta naposledy viděná (z nastavení = bez data).
export function spojeniNa(machines, h) {
  const m = machines.filter((x) => x?.id === h.machine_id);
  if (m.length !== 1) throw new Error(`stroj ${h.machine_id} v registru ${m.length ? "je víckrát" : "není"}`);
  const s = (m[0].systems || []).find((x) => x.id === h.system_id);
  if (!s) throw new Error(`stroj ${h.machine_id} nemá v registru systém ${h.system_id}`);
  if (!bezpecne(s.console?.user)) throw new Error(`u stroje ${h.machine_id} registr neuvádí uživatele`);
  const adresa = (kind) => (m[0].addresses || [])
    .filter((a) => a.kind === kind && bezpecne(a.host) && (a.system == null || a.system === h.system_id))
    .sort((a, b) => (b.seen_at ?? "9").localeCompare(a.seen_at ?? "9"))[0]?.host;
  const hosty = [adresa("lan"), adresa("tailscale")].filter(Boolean);
  if (!hosty.length) throw new Error(`stroj ${h.machine_id} nemá v registru adresu`);
  return { alias: `${h.machine_id}.${h.system_id}`, user: s.console.user, port: Number(s.console.port) || 22, otisky: s.host_keys || [], hosty };
}

const sshSpust = (args, { input, timeout }) =>
  execFileSync("ssh", args, { input, timeout, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["pipe", "pipe", "pipe"] });
const sshSken = (host, port) =>
  execFileSync("ssh-keyscan", ["-T", "3", "-p", String(port), host], { timeout: 5000, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });

// Všechno vnější (ssh, složka, čas) jde vyměnit, aby šly výpadky a předání zkoušet bez sítě.
export function hledac({ spust = sshSpust, sken = sshSken, ted = () => Date.now(),
  slozka = process.env.EKOSYSTEM_STAV || join(homedir(), ".ekosystem") } = {}) {
  const soubor = join(slozka, "sluzby.json");
  const mrtve = new Set(); // adresy, které v tomhle běhu neodpověděly: podruhé se na ně nečeká
  let stav = null;

  const uloz = (cesta, text) => {
    try {
      mkdirSync(slozka, { recursive: true });
      const tmp = `${cesta}.${process.pid}.tmp`;
      writeFileSync(tmp, text); renameSync(tmp, cesta);
      return true;
    } catch { return false; } // bez místní kopie se jen příště ptá znovu
  };

  function znamyKlic(sp) {
    const cesta = join(slozka, `known_hosts.${sp.alias}`);
    const plati = (r) => { const [, typ, klic] = r.split(" "); return typ && klic && sp.otisky.includes(otisk(klic)); };
    let radky = [];
    try { radky = readFileSync(cesta, "utf8").split("\n").filter(Boolean); } catch { /* první spojení */ }
    if (radky.length && radky.every(plati)) return cesta;
    for (const host of sp.hosty) {
      if (mrtve.has(host)) continue;
      let vystup = "";
      try { vystup = sken(host, sp.port); } catch (e) { if (e.code === "ENOENT") break; } // ssh-keyscan tu není
      if (!vystup.trim()) { mrtve.add(host); continue; }
      radky = vystup.split(/\r?\n/).filter((r) => r && !r.startsWith("#"))
        .map((r) => r.trim().split(/\s+/)).map(([, typ, klic]) => `${sp.alias} ${typ} ${klic}`).filter(plati);
      if (radky.length && uloz(cesta, radky.join("\n") + "\n")) return cesta;
    }
    return null;
  }

  function naHosty(hosty, args, input, timeout) {
    let chyba = null;
    for (const host of hosty) {
      if (mrtve.has(host)) continue;
      try {
        return { out: spust(["-o", "BatchMode=yes", "-o", "ConnectTimeout=4", ...args, host, "sh -s"], { input, timeout }) };
      } catch (e) {
        if (!chybiSpojeni(e)) throw e; // spojení bylo, selhal skript: jiná adresa nepomůže
        if (neodpovida(e)) mrtve.add(host);
        chyba = e;
      }
    }
    return { chyba: chyba ?? new Error("stroj neodpovídá") };
  }

  function naStroj(machines, h, input, timeout) {
    let sp = null, chyba;
    try { sp = spojeniNa(machines, h); } catch (e) { chyba = e; }
    if (sp) {
      const znamy = znamyKlic(sp);
      if (znamy) {
        const v = naHosty(sp.hosty, ["-o", "StrictHostKeyChecking=yes", "-o", `HostKeyAlias=${sp.alias}`,
          "-o", `UserKnownHostsFile="${znamy.replaceAll("\\", "/")}"`, "-p", String(sp.port), "-l", sp.user], input, timeout);
        if (!v.chyba) return v.out;
        chyba = v.chyba;
        if (sp.hosty.every((x) => mrtve.has(x))) throw chyba; // neodpovídá, přezdívka vede na stejný stroj
      } else chyba = new Error(`${h.machine_id} neodpovídá, nebo jeho klíč nesedí s registrem`);
    }
    const v = naHosty(PREZDIVKY[h.machine_id] || [], [], input, timeout);
    if (!v.chyba) return v.out;
    throw chyba;
  }

  function seznam({ vynutit = false } = {}) {
    if (!stav) {
      try {
        const k = JSON.parse(readFileSync(soubor, "utf8"));
        if (Array.isArray(k.services) && Array.isArray(k.machines) && Number.isFinite(k.at)) stav = { ...k, zdroj: "místní kopie" };
      } catch { /* zatím žádná */ }
      stav ??= { ...VYCHOZI, at: null, pokus: null, zdroj: "výchozí seznam" };
    }
    const cerstvy = stav.at !== null && ted() - stav.at < PLATNOST_MS;
    const nedavno = stav.pokus != null && ted() - stav.pokus < POKUS_MS;
    if (!vynutit && (cerstvy || nedavno)) return stav;
    try {
      const out = naStroj(stav.machines, najdiDrzitele(stav.services, "domov"),
        'cd "$HOME/domov/stav/stroje" && cat services.json && printf "\\n%s\\n" ==== && cat machines.v2.json\n', 8000);
      const [a, b] = out.split("\n====\n").map((s) => JSON.parse(s));
      const machines = Array.isArray(b) ? b : b.machines;
      if (!Array.isArray(a) || !a.length || !Array.isArray(machines)) throw new Error("seznam služeb má neznámý tvar");
      stav = { at: ted(), pokus: null, services: a, zdroj: "Domov",
        machines: machines.map(({ id, systems, addresses }) => ({ id, addresses,
          systems: (systems || []).map((s) => ({ id: s.id, console: s.console, host_keys: s.host_keys })) })) };
    } catch { stav = { ...stav, pokus: ted() }; }
    const { zdroj, ...data } = stav;
    if (data.at !== null) uloz(soubor, JSON.stringify(data) + "\n");
    return stav;
  }

  // Spustí shellový skript u držitele služby (jde na stdin, žádný limit délky příkazové řádky). Vrací stdout, jinak hodí chybu.
  function naDrzitele(id, skript, { timeout = 10000 } = {}) {
    if (process.env.EKOSYSTEM_PI) {
      const v = naHosty(process.env.EKOSYSTEM_PI.split(",").map((x) => x.trim()).filter(Boolean), [], skript, timeout);
      if (v.chyba) throw v.chyba;
      return v.out;
    }
    if (!bezpecne(id)) throw new Error(`neplatná služba ${id}`);
    const cely = `[ ! -e "$HOME/.ekosystem/prestehovano/${id}" ] || exit ${PRESTEHOVANO}\n${skript}`;
    let s = seznam();
    const h = najdiDrzitele(s.services, id);
    try { return naStroj(s.machines, h, cely, timeout); } catch (e) {
      if (e.status !== PRESTEHOVANO) throw e;
      s = seznam({ vynutit: true });
      const novy = najdiDrzitele(s.services, id);
      if (novy.machine_id === h.machine_id && novy.system_id === h.system_id) throw new Error(`služba ${id} se právě předává, seznam ještě ukazuje na ${h.machine_id}`);
      return naStroj(s.machines, novy, cely, timeout);
    }
  }

  // Jméno držitele pro výpis („Pi", jinak id stroje).
  const jmeno = (id) => {
    if (process.env.EKOSYSTEM_PI) return "Pi";
    try { const h = najdiDrzitele(seznam().services, id); return h.machine_id === "pi" ? "Pi" : h.machine_id; } catch { return "držitel neznámý"; }
  };
  // Upozornění, když se nepracuje s čerstvým seznamem; jinak null.
  const upozorneni = () => {
    const s = seznam();
    if (s.at === null) return "seznam služeb není k dispozici, platí výchozí";
    const min = Math.round((ted() - s.at) / 60000);
    return min > 60 ? `seznam služeb je starý ${min < 2880 ? `${Math.round(min / 60)} h` : `${Math.round(min / 1440)} dní`}` : null;
  };
  return { naDrzitele, seznam, jmeno, upozorneni };
}

const vychozi = hledac();
export const { naDrzitele, seznam, jmeno, upozorneni } = vychozi;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const s = seznam();
  if (process.argv.includes("--json")) console.log(JSON.stringify({ zdroj: s.zdroj, at: s.at, services: s.services }, null, 1));
  else {
    console.log(`Služby ekosystému (${s.zdroj}${s.at ? `, ${new Date(s.at).toLocaleString("cs-CZ")}` : ""})`);
    for (const x of s.services) {
      const h = x.holder;
      console.log(`  ${x.id.padEnd(16)} ${(h ? (h.kind === "machine" ? `${h.machine_id} / ${h.system_id}` : h.name) : "nikdo").padEnd(24)} ${x.label}`);
    }
    if (upozorneni()) console.log(`  Pozor: ${upozorneni()}`);
  }
}
