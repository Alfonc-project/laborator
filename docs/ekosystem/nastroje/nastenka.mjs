// Nástěnka práce ekosystému: kdo co právě dělá (Adam 2026-10-23, vyhláška V0013). Každá session píše JEN svůj záznam, čte všechny.
// Originál vydává Knihovna ve vývěsce (nastroje/); v projektu leží stažený v docs/ekosystem/nastroje/ — needitovat.
// Bez závislostí (Node 18+), spouští se z kořene repa projektu.
// Originál drží služba board_messages (dnes Pi, ~/nastenka/ přes ssh; kdo a kde, najde drzitel.mjs), protože Pi běží pořád a NAS je v noci vypnutý (Adam 2026-11-30, vyhláška V0017).
// Kopii na NAS (pracovni/nastenka/) dělá Pi samo, jen při změně; nástroj ji jen čte, když Pi nejde.
// Kde je NAS: proměnná EKOSYSTEM_NAS, jinak X:/ ve Windows a /mnt/nas v Linuxu.
// Proměnná EKOSYSTEM_PI (čárkami víc adres) hledání držitele obejde.
// Živý stav jako health (Ústava §4.4) — mimo git; historie v <id>.log (append-only).
// Použití:
//   node <cesta>/nastenka.mjs                       výpis všech sessions (--json pro skripty)
//   node <cesta>/nastenka.mjs zapis "co dělám" [--krok "rozdělaný krok"] [--dotyka "soubor,zdroj"] [--potrebuje "…"]
//   --id <projekt-stroj>   jinak z repa a jména stroje (knihovna-minipc, domov-minipc, domov-dell)
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { hostname } from "node:os";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { jmeno, naDrzitele, upozorneni } from "./drzitel.mjs";

export const nasSlozka = (nazev) =>
  `${process.env.EKOSYSTEM_NAS || (process.platform === "win32" ? "X:" : "/mnt/nas")}/pracovni/${nazev}`;
export const NAS = nasSlozka("nastenka"); // jen kopie, kterou dělá Pi; čte se, když Pi nejde
const STARE_MIN = 120; // záznam starší než 2 h = session nejspíš skončila

const REPO_NA_PROJEKT = { server: "domov", edo_companion: "edo" };
const STROJE = { "server-pi5": "pi5" };
function korenRepa() {
  try { return execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); }
  catch { return process.cwd(); }
}

export function vychoziId(koren = korenRepa()) {
  const repo = basename(koren);
  const h = hostname().toLowerCase();
  return `${REPO_NA_PROJEKT[repo] ?? repo}-${STROJE[h] ?? (/^desktop-|^minipc/.test(h) ? "minipc" : h)}`;
}

// Id session → [projekt, zbytek]. Jméno projektu smí mít pomlčku (adel-4x), proto se hledá v registru projektů z vývěsky a vyhrává
// nejdelší. Projekt, který v registru není (nebo registr chybí), se bere jako text před první pomlčkou.
let znameProjekty = null;
export function rozdelId(id) {
  if (!znameProjekty) {
    try { znameProjekty = JSON.parse(readFileSync(new URL("../data/projekty.json", import.meta.url), "utf8")).items.map((p) => p.id); }
    catch { znameProjekty = []; }
  }
  const projekt = znameProjekty.filter((p) => id === p || id.startsWith(`${p}-`)).sort((a, b) => b.length - a.length)[0] ?? id.split("-")[0];
  return [projekt, id.slice(projekt.length + 1) || null];
}

// Jméno souboru z id session nebo odesílatele: jen bezpečné znaky (jde do shellu na Pi).
export const bezpecneJmeno = (s) => typeof s === "string" && /^[A-Za-z0-9_.-]+$/.test(s) && !s.startsWith(".");

// ── Úložiště originálu u držitele služby (sdílí i zpravy.mjs) ──────────────────────────────────────────────────────
export const SLUZBA = "board_messages";
export const naPi = (skript, volby) => naDrzitele(SLUZBA, skript, volby); // jméno z doby, kdy službu mohl držet jen Pi

// Přečte ze složky na NAS soubory s danou koncovkou, vrací jejich texty. Čte je vedlejší proces s časovým limitem:
// NAS je v noci vypnutý a v Linuxu připojený přes NFS natvrdo, takže by čtení mohlo čekat donekonečna.
export function ctiZNas(slozka, koncovka, { timeout = 5000 } = {}) {
  const kod = 'const fs=require("fs"),[d,k]=process.argv.slice(1);'
    + 'process.stdout.write(JSON.stringify(fs.readdirSync(d).filter((f)=>f.endsWith(k)).map((f)=>fs.readFileSync(d+"/"+f,"utf8"))))';
  return JSON.parse(execFileSync(process.execPath, ["-e", kod, slozka, koncovka],
    { timeout, killSignal: "SIGKILL", encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }));
}

// Kus skriptu: zapíše text do souboru na Pi (cíl je cesta pro shell, např. "$HOME/nastenka/x.json").
export const zapisNaPi = (cil, text, pripojit = false) =>
  `base64 -d ${pripojit ? ">>" : ">"} ${cil} <<'KONEC_DAT'\n${Buffer.from(text).toString("base64")}\nKONEC_DAT\n`;

// Záznam: tvar nastenka_zaznam v1 (kandidát K27).
export function zaznam({ id, cinnost, krok = null, dotyka = [], potrebuje = [] }, cas = new Date()) {
  const [project, machine] = rozdelId(id);
  return {
    type: "nastenka_zaznam", schema_version: 1, id, project, machine,
    updated: cas.toISOString(), activity: cinnost, step: krok, touches: dotyka, needs: potrebuje,
  };
}

// Zapíše záznam na Pi (soubor vedle a přejmenování, ať čtenář nevidí půlku) a připíše řádek do historie.
export function zapis(z) {
  if (!bezpecneJmeno(z.id)) throw new Error(`Neplatné id session: ${z.id}`);
  const json = JSON.stringify(z, null, 1) + "\n";
  const radek = `${z.updated}  ${z.activity}${z.step ? `  [krok: ${z.step}]` : ""}\n`;
  const d = '"$HOME/nastenka"';
  try {
    naPi(`set -e\nmkdir -p ${d}\n${zapisNaPi(`${d}/.${z.id}.json.tmp`, json)}mv ${d}/.${z.id}.json.tmp ${d}/${z.id}.json\n`
      + zapisNaPi(`${d}/${z.id}.log`, radek, true));
    return { pi: true };
  } catch (e) { return { pi: false, duvod: String(e.stderr || e.message).trim().split("\n").at(-1) }; }
}

const ctiZaznamy = (out) => out.split(/\n(?=\{)/).filter((s) => s.trim()).flatMap((s) => { try { return [JSON.parse(s)]; } catch { return []; } });

// Přečte všechny záznamy: z Pi, a když nejde, z kopie na NAS (může být o chvíli starší). Vrací { zdroj, zaznamy }.
export function nacti() {
  try {
    const zaznamy = ctiZaznamy(naPi('cat "$HOME"/nastenka/*.json 2>/dev/null || true', { timeout: 8000 }));
    return { zdroj: jmeno(SLUZBA), zaznamy };
  } catch { /* zkusit kopii na NAS */ }
  try {
    return { zdroj: "kopie na NAS (Pi nedostupné)", zaznamy: ctiZNas(NAS, ".json").flatMap(ctiZaznamy) };
  } catch {
    return { zdroj: "nedostupná (Pi ani NAS)", zaznamy: [] };
  }
}

export function posledniRadky(id, n = 8) {
  if (!bezpecneJmeno(id)) return [];
  try {
    return naPi(`tail -n ${Number(n) || 8} "$HOME/nastenka/${id}.log" 2>/dev/null || true`, { timeout: 8000 })
      .trim().split("\n").filter(Boolean);
  } catch { return []; }
}

export function stariMin(z, ted = new Date()) {
  return Math.round((ted - new Date(z.updated)) / 60000);
}

export function hlavni(argv = process.argv.slice(2)) {
  const args = [...argv];
  const volba = (jmeno) => { const i = args.indexOf(jmeno); return i < 0 ? null : args.splice(i, 2)[1]; };
  const seznam = (s) => (s ? s.split(",").map((x) => x.trim()).filter(Boolean) : []);
  const id = volba("--id") || vychoziId();
  if (args[0] === "zapis") {
    const krok = volba("--krok"), dotyka = seznam(volba("--dotyka")), potrebuje = seznam(volba("--potrebuje"));
    const cinnost = args.slice(1).join(" ").trim();
    if (!cinnost) { console.error("Chybí text: nastenka.mjs zapis \"co dělám\""); process.exitCode = 1; return; }
    if (!bezpecneJmeno(id)) { console.error(`Neplatné id session: ${id}`); process.exitCode = 1; return; }
    const v = zapis(zaznam({ id, cinnost, krok, dotyka, potrebuje }));
    console.log(`${id}: ${v.pi ? `zapsáno na ${jmeno(SLUZBA)}` : `NEZAPSÁNO — ${jmeno(SLUZBA)} nedostupné (${v.duvod})`}`);
    process.exitCode = v.pi ? 0 : 1;
    return;
  }
  const { zdroj, zaznamy } = nacti();
  if (args.includes("--json")) { console.log(JSON.stringify({ zdroj, zaznamy }, null, 1)); return; }
  console.log(`Nástěnka (${zdroj})`);
  if (!process.env.EKOSYSTEM_PI && upozorneni()) console.log(`  Pozor: ${upozorneni()}`);
  for (const z of zaznamy.sort((a, b) => b.updated.localeCompare(a.updated))) {
    const st = stariMin(z);
    console.log(`  ${z.id.padEnd(18)} před ${st} min${st > STARE_MIN ? " (staré)" : ""}  ${z.activity}`);
    if (z.step) console.log(`  ${"".padEnd(18)} krok: ${z.step}`);
    if (z.needs?.length) console.log(`  ${"".padEnd(18)} potřebuje: ${z.needs.join("; ")}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) hlavni();
