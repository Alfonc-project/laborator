#!/usr/bin/env node
// Čerstvost kopie (V0020): na začátku session porovná místní kopii projektu s GitHubem (remote `origin`).
// Čistou kopii, která je jen pozadu, dotáhne na aktuální stav. Ve všech ostatních případech nic nemění a řekne, co se děje:
// rozdělané soubory, neodeslané commity, rozejité větve, jiná větev, síť nejde.
// Nikdy nespojuje, nezahazuje, neodkládá (stash) ani neposílá. Bez závislostí, Node 18+. Vždy skončí kódem 0, session nezdrží.
//
//   cerstvost.mjs start      hook SessionStart (vstup JSON na stdin; po zkrácení kontextu `compact` se nedělá nic)
//   cerstvost.mjs            totéž ručně
//   cerstvost.mjs --jen      jen zjistí a řekne, nic nedotáhne
//
// Instaluje nainstaluj-zpravy.mjs. Originál vydává Knihovna ve vývěsce (nastroje/), needitovat v projektu.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const LIMIT_MS = Number(process.env.CERSTVOST_LIMIT_MS) || 15000;
const pocet = (n, a, b, c) => `${n} ${n === 1 ? a : n < 5 ? b : c}`;
const commitu = (n) => pocet(n, "commit", "commity", "commitů");

export function zkontroluj(slozka = process.cwd(), { jen = false } = {}) {
  // --no-optional-locks: čtení stavu nezamkne index jiné session ve stejné složce.
  const git = (...a) => {
    const r = spawnSync("git", ["--no-optional-locks", "-C", slozka, ...a], { encoding: "utf8", timeout: LIMIT_MS, maxBuffer: 1 << 26 });
    return { ok: r.status === 0, out: (r.stdout || "").trim() };
  };
  if (!git("rev-parse", "--show-toplevel").ok) return { stav: "neni_git", text: null };
  if (!git("remote", "get-url", "origin").ok) return { stav: "bez_origin", text: "Kopie projektu: nemá origin (GitHub), čerstvost nejde ověřit." };
  const vetev = git("symbolic-ref", "--short", "-q", "HEAD").out;
  if (!vetev) return { stav: "mimo_vetev", text: "Kopie projektu: není na žádné větvi (nebo běží rebase), nic jsem nedotahoval. Řekni to Adamovi, než začneš." };

  // Projekt může mít vlastní klíč (core.sshCommand); ten se zachová, jen se zakáže čekání na heslo.
  const ssh = process.env.GIT_SSH_COMMAND || git("config", "core.sshCommand").out || "ssh";
  // Bez rour: po vypršení času by na ně osiřelé ssh ve Windows drželo a hook by visel dál.
  const f = spawnSync("git", ["-C", slozka, "fetch", "-q", "origin"], { stdio: "ignore", timeout: LIMIT_MS,
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_SSH_COMMAND: `${ssh} -o BatchMode=yes -o ConnectTimeout=6` } });
  const zmeny = git("status", "--porcelain").out.split("\n").filter(Boolean).length;
  const rozdelane = zmeny ? `, rozdělané soubory: ${zmeny}` : "";
  if (f.status !== 0) return { stav: "nedostupne", text: `Kopie projektu: GitHub neodpověděl, nevím, jestli je aktuální${rozdelane}. Před prací zkus \`git fetch origin\`.` };

  const cil = `refs/remotes/origin/${vetev}`;
  if (!git("rev-parse", "-q", "--verify", cil).ok) return { stav: "vetev_jen_tady", text: `Kopie projektu: větev ${vetev} na GitHubu není, práce je jen na tomhle stroji${rozdelane}.` };
  const pomer = git("rev-list", "--left-right", "--count", `HEAD...${cil}`);
  if (!pomer.ok) return { stav: "nejasne", text: "Kopie projektu: porovnání s GitHubem selhalo, nic jsem neměnil." };
  const [napred, pozadu] = pomer.out.split(/\s+/).map(Number);
  const tady = git("rev-parse", "--short", "HEAD").out;

  if (napred && pozadu) {
    return { stav: "rozeslo", text: `POZOR, kopie projektu se rozešla s GitHubem: tady ${commitu(napred)} neodeslané, na GitHubu ${commitu(pozadu)} navíc${rozdelane}. `
      + "Nic jsem neměnil. Řekni to Adamovi a domluv spojení, než začneš pracovat." };
  }
  if (napred) return { stav: "neodeslane", text: `Kopie projektu: ${commitu(napred)} ještě není na GitHubu${rozdelane}. Jiný stroj je nevidí; odešli je na oba remoty.` };
  if (!pozadu) return { stav: "aktualni", text: `Kopie projektu je aktuální (${vetev} ${tady})${rozdelane}.` };
  if (zmeny || jen) {
    return { stav: "pozadu", text: `POZOR, kopie projektu je pozadu o ${commitu(pozadu)}${rozdelane}. Nic jsem neměnil. `
      + (zmeny ? "Než začneš, zjisti, čí ty soubory jsou, a řekni to Adamovi." : "Dotáhneš ji: `git merge --ff-only`.") };
  }
  const soubory = git("diff", "--name-only", "HEAD", cil).out.split("\n");
  // merge --ff-only se sám odmítne, kdyby měl cokoli přepsat nebo spojovat.
  if (!git("merge", "--ff-only", "-q", cil).ok) return { stav: "pozadu", text: `POZOR, kopie projektu je pozadu o ${commitu(pozadu)} a dotáhnout nešla. Zkus \`git merge --ff-only origin/${vetev}\` a přečti si chybu.` };
  const znovu = ["CLAUDE.md", "AGENTS.md", "docs/STAV.md", "docs/DENIK.md"].filter((s) => soubory.includes(s));
  return { stav: "dotazeno", text: `Kopie projektu byla pozadu o ${commitu(pozadu)}, dotáhl jsem ji (${tady} → ${git("rev-parse", "--short", "HEAD").out}).`
    + (znovu.length ? ` Změnily se i ${znovu.join(", ")}: přečti je ze souboru, ne z toho, co se načetlo na začátku.` : "") };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const args = process.argv.slice(2);
    let vstup = {};
    if (args.includes("start") && !process.stdin.isTTY) {
      try { vstup = JSON.parse(readFileSync(0, "utf8") || "{}"); } catch { /* bez vstupu se jede dál */ }
    }
    if (vstup.source !== "compact") {
      // Hook hlídá projekt, ve kterém session začala, ne složku, kde zrovna je.
      const { text } = zkontroluj((args.includes("start") && process.env.CLAUDE_PROJECT_DIR) || process.cwd(), { jen: args.includes("--jen") });
      if (text) console.log(text);
    }
  } catch (e) {
    console.log(`Kopie projektu: kontrola čerstvosti selhala (${e.message}), nic se nezměnilo.`);
  }
  process.exitCode = 0;
}
