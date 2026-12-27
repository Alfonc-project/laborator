// Nainstaluje do projektu zprávy ekosystému (V0014, V0016): hook na začátku session Claude Code (vypíše schránku),
// hooky za běhu (UserPromptSubmit, PostToolUse: nové zprávy do kontextu; Stop: pojistka před koncem odpovědi)
// a skill `zpravy`. Přidá i kontrolu čerstvosti kopie na začátku session (V0020, cerstvost.mjs). Opakovatelné: nic nezdvojí, cizí nastavení v .claude/settings.json nechá být.
// Spouští se z kořene repa projektu:  node docs/ekosystem/nastroje/nainstaluj-zpravy.mjs
// Originál vydává Knihovna ve vývěsce (nastroje/) — needitovat v projektu. Na konci ověří, že hook běží.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const tady = dirname(fileURLToPath(import.meta.url));
const koren = process.cwd();
const skript = relative(koren, join(tady, "zpravy.mjs")).replaceAll("\\", "/");
if (skript.startsWith("..")) { console.error("Spusť z kořene repa projektu."); process.exit(1); }
// Od kořene projektu: session může být zrovna v podsložce a relativní cesta by skript nenašla (V0022).
const odKorene = (cesta, arg) => `node "\${CLAUDE_PROJECT_DIR}/${cesta}" ${arg}`;
// Agent mimo Claude Code předá své --id, aby se kontrola na konci nehlásila jako session Claude Code.
const kdeId = process.argv.indexOf("--id");
const idAgenta = kdeId > 0 && process.argv[kdeId + 1] ? ["--id", process.argv[kdeId + 1]] : [];

const prikaz = odKorene(skript, "start");
let opraveno = 0;
// Najde hook skriptu (i ve starém tvaru s relativní cestou) a srovná mu příkaz. Vrátí, jestli už byl.
function srovnej(udalost, vzor, novy) {
  const nase = s.hooks[udalost].flatMap((g) => g.hooks ?? []).filter((h) => vzor.test(h.command || ""));
  for (const h of nase) if (h.command !== novy) { h.command = novy; opraveno++; }
  return nase.length > 0;
}

// 1) Hook SessionStart v .claude/settings.json (sdílené nastavení projektu, patří do gitu).
const nastaveni = join(koren, ".claude", "settings.json");
const s = existsSync(nastaveni) ? JSON.parse(readFileSync(nastaveni, "utf8")) : {};
s.hooks ??= {};
s.hooks.SessionStart ??= [];
const uz = srovnej("SessionStart", /[\\/]zpravy\.mjs"? start/, prikaz);
if (!uz) s.hooks.SessionStart.push({ hooks: [{ type: "command", command: prikaz, timeout: 30 }] });
// Čerstvost kopie (V0020): jen na začátku session, porovná kopii s GitHubem a čistou dotáhne.
const prikazCerstvost = odKorene(relative(koren, join(tady, "cerstvost.mjs")).replaceAll("\\", "/"), "start");
const uzCerstvost = srovnej("SessionStart", /[\\/]cerstvost\.mjs"? start/, prikazCerstvost);
if (!uzCerstvost) s.hooks.SessionStart.push({ hooks: [{ type: "command", command: prikazCerstvost, timeout: 60 }] });
// Hooky za běhu (V0016): jeden příkaz `hook`, událost pozná ze vstupu. Bez matcheru = po každém nástroji
// (skript sám kontroluje nejvýš jednou za 5 minut). Nic neposílají, jen čtou a značí přečtení.
const prikazHook = odKorene(skript, "hook");
const pridano = [];
for (const udalost of ["UserPromptSubmit", "PostToolUse", "Stop"]) {
  s.hooks[udalost] ??= [];
  if (srovnej(udalost, /[\\/]zpravy\.mjs"? hook/, prikazHook)) continue;
  s.hooks[udalost].push({ hooks: [{ type: "command", command: prikazHook, timeout: 15 }] });
  pridano.push(udalost);
}
mkdirSync(dirname(nastaveni), { recursive: true });
writeFileSync(nastaveni, JSON.stringify(s, null, 2) + "\n");

// 2) Skill .claude/skills/zpravy/SKILL.md ze šablony ve vývěsce (vždy přepsat — jde s verzí vývěsky).
const skill = join(koren, ".claude", "skills", "zpravy", "SKILL.md");
mkdirSync(dirname(skill), { recursive: true });
writeFileSync(skill, readFileSync(join(tady, "zpravy-skill.md"), "utf8").replaceAll("{{ZPRAVY}}", skript));

// 3) Ověření: hook jde spustit a skript odpoví; hook za běhu přijme vstup a doběhne bez chyby.
const vystup = execFileSync("node", [skript, "start", "--nech", ...idAgenta], { cwd: koren, encoding: "utf8" }).split("\n")[0];
execFileSync("node", [skript, "hook"], { cwd: koren, input: JSON.stringify({ hook_event_name: "PreToolUse" }), encoding: "utf8" });
const kopie = execFileSync("node", [join(tady, "cerstvost.mjs"), "--jen"], { cwd: koren, encoding: "utf8" }).trim();
console.log(`Hook SessionStart ${uz ? "už byl" : "přidán"}: ${prikaz}\n`
  + `Čerstvost kopie: ${uzCerstvost ? "už byla" : "přidána"} (${prikazCerstvost})\n  ${kopie}\n`
  + `Hooky za běhu: ${pridano.length ? "přidány " + pridano.join(", ") : "už byly"} (${prikazHook})\n`
  + `Cesty srovnané na kořen projektu: ${opraveno}\n`
  + `Skill: .claude/skills/zpravy/SKILL.md\nOvěřeno: ${vystup}\nTeď commitni .claude/.`);
