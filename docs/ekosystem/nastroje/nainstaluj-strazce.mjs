// Nainstaluje strážce záloh (V0015) jako hook PreToolUse Claude Code. Opakovatelné: nic nezdvojí, cizí nastavení nechá být.
//
//   node docs/ekosystem/nastroje/nainstaluj-strazce.mjs              do projektu (.claude/settings.json, patří do gitu)
//   node docs/ekosystem/nastroje/nainstaluj-strazce.mjs --uzivatel   navíc pro celý stroj (~/.claude/settings.json):
//        zkopíruje strážce do ~/.claude/hooks/strazce-zaloh/, takže platí v každém projektu i v novém repu
//
// Spouští se z kořene repa projektu. Originál vydává Knihovna ve vývěsce (nastroje/) — needitovat v projektu.
// Na konci ověří, že strážce projde všechny příklady a že hook opravdu zakáže force push.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, relative } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const tady = dirname(fileURLToPath(import.meta.url));
const koren = process.cwd();
const uzivatel = process.argv.includes("--uzivatel");
const NASTROJE = "Bash|PowerShell|Write|Edit|MultiEdit|NotebookEdit";

function pridejHook(soubor, prikaz) {
  const s = existsSync(soubor) ? JSON.parse(readFileSync(soubor, "utf8")) : {};
  s.hooks ??= {};
  s.hooks.PreToolUse ??= [];
  const skupina = s.hooks.PreToolUse.find((g) => g.hooks?.some((h) => /strazce-zaloh\.mjs/.test(h.command || "")));
  if (skupina) {
    skupina.matcher = NASTROJE;
    for (const h of skupina.hooks) if (/strazce-zaloh\.mjs/.test(h.command || "")) h.command = prikaz;
  } else {
    s.hooks.PreToolUse.push({ matcher: NASTROJE, hooks: [{ type: "command", command: prikaz, timeout: 10 }] });
  }
  mkdirSync(dirname(soubor), { recursive: true });
  writeFileSync(soubor, JSON.stringify(s, null, 2) + "\n");
  return skupina ? "aktualizován" : "přidán";
}

function over(skript) {
  // a) příklady z pravidel, b) skutečný hook: událost s force pushem musí dostat "deny"
  const test = execFileSync("node", [skript, "test"], { encoding: "utf8" }).trim();
  const udalost = JSON.stringify({ tool_name: "Bash", tool_input: { command: "git push --force origin main" } });
  const odpoved = JSON.parse(execFileSync("node", [skript], { input: udalost, encoding: "utf8" }));
  if (odpoved.hookSpecificOutput?.permissionDecision !== "deny") throw new Error("hook nezakázal force push");
  return `${test} Hook zakázal zkušební force push.`;
}

const vystup = [];

// 1) Projekt: hook ukazuje na strážce ve vývěsce projektu (jde s verzí vývěsky).
const skript = relative(koren, join(tady, "strazce-zaloh.mjs")).replaceAll("\\", "/");
if (skript.startsWith("..")) { console.error("Spusť z kořene repa projektu."); process.exit(1); }
// Od kořene projektu: session může být zrovna v podsložce a relativní cesta by strážce nenašla (V0022).
const prikaz = `node "\${CLAUDE_PROJECT_DIR}/${skript}"`;
const stav = pridejHook(join(koren, ".claude", "settings.json"), prikaz);
vystup.push(`Projekt: hook ${stav} (.claude/settings.json → ${prikaz})`, `  ${over(skript)}`);

// 2) Uživatel (celý stroj): kopie strážce mimo repa, aby platil i tam, kde vývěska není.
if (uzivatel) {
  const cil = join(homedir(), ".claude", "hooks", "strazce-zaloh");
  mkdirSync(cil, { recursive: true });
  for (const f of ["strazce-zaloh.mjs", "strazce-zaloh.json"]) copyFileSync(join(tady, f), join(cil, f));
  const kopie = join(cil, "strazce-zaloh.mjs").replaceAll("\\", "/");
  const stavU = pridejHook(join(homedir(), ".claude", "settings.json"), `node "${kopie}"`);
  vystup.push(`Stroj: hook ${stavU} (~/.claude/settings.json → ${kopie})`, `  ${over(kopie)}`);
}

console.log(vystup.join("\n") + "\nTeď commitni .claude/settings.json. Nový hook platí od příští session (nebo po /hooks).");
