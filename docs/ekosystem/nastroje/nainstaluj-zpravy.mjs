// Nainstaluje do projektu zprávy ekosystému (V0014, V0016): hook na začátku session Claude Code (vypíše schránku),
// hooky za běhu (UserPromptSubmit, PostToolUse: nové zprávy do kontextu; Stop: pojistka před koncem odpovědi)
// a skill `zpravy`. Opakovatelné: nic nezdvojí, cizí nastavení v .claude/settings.json nechá být.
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
const prikaz = `node ${skript} start`;

// 1) Hook SessionStart v .claude/settings.json (sdílené nastavení projektu, patří do gitu).
const nastaveni = join(koren, ".claude", "settings.json");
const s = existsSync(nastaveni) ? JSON.parse(readFileSync(nastaveni, "utf8")) : {};
s.hooks ??= {};
s.hooks.SessionStart ??= [];
const uz = s.hooks.SessionStart.some((g) => g.hooks?.some((h) => /zpravy\.mjs start/.test(h.command || "")));
if (!uz) s.hooks.SessionStart.push({ hooks: [{ type: "command", command: prikaz, timeout: 30 }] });
// Hooky za běhu (V0016): jeden příkaz `hook`, událost pozná ze vstupu. Bez matcheru = po každém nástroji
// (skript sám kontroluje nejvýš jednou za 5 minut). Nic neposílají, jen čtou a značí přečtení.
const prikazHook = `node ${skript} hook`;
const pridano = [];
for (const udalost of ["UserPromptSubmit", "PostToolUse", "Stop"]) {
  s.hooks[udalost] ??= [];
  if (s.hooks[udalost].some((g) => g.hooks?.some((h) => /zpravy.mjs hook/.test(h.command || "")))) continue;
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
const vystup = execFileSync("node", [skript, "start", "--nech"], { cwd: koren, encoding: "utf8" }).split("\n")[0];
execFileSync("node", [skript, "hook"], { cwd: koren, input: JSON.stringify({ hook_event_name: "PreToolUse" }), encoding: "utf8" });
console.log(`Hook SessionStart ${uz ? "už byl" : "přidán"}: ${prikaz}\n`
  + `Hooky za běhu: ${pridano.length ? "přidány " + pridano.join(", ") : "už byly"} (${prikazHook})\n`
  + `Skill: .claude/skills/zpravy/SKILL.md\nOvěřeno: ${vystup}\nTeď commitni .claude/.`);
