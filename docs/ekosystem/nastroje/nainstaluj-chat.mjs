// Zapne v projektu chat session s Domov Admin (Domov, krok K6; návod CHAT_V_PROJEKTU.md ve vývěsce).
//   node docs/ekosystem/nastroje/nainstaluj-chat.mjs --agent claude|codex|agy          zapne
//   node docs/ekosystem/nastroje/nainstaluj-chat.mjs --agent claude|codex|agy --vypni  odebere jen hooky chatu
// Spouští se z kořene projektu. Opakovatelné: nic nezdvojí, ostatní hooky a nastavení nechá být. Needitovat v projektu.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const kde = process.argv.indexOf("--agent");
const agent = kde > 0 ? process.argv[kde + 1] : null;
const vypni = process.argv.includes("--vypni");
const SOUBORY = { claude: ".claude/settings.json", codex: ".codex/hooks.json", agy: ".agents/hooks.json" };
if (!SOUBORY[agent]) { console.error("Použití: nainstaluj-chat.mjs --agent claude|codex|agy [--vypni]"); process.exit(2); }

const koren = process.cwd();
const slozka = relative(koren, dirname(fileURLToPath(import.meta.url))).replaceAll("\\", "/");
if (slozka.startsWith("..") || !existsSync(join(koren, ".git"))) { console.error("Spusť z kořene repa projektu."); process.exit(1); }

const soubor = join(koren, SOUBORY[agent]);
const s = existsSync(soubor) ? JSON.parse(readFileSync(soubor, "utf8")) : {};
const NASE = /[\\/]domov-chat\.mjs"? hook/;

if (agent === "agy") {
  // Antigravity spouští příkaz ve složce .agents, cesta je od ní.
  const hook = (timeout) => ({ type: "command", command: `node ../${slozka}/domov-chat.mjs hook --agent agy`, timeout });
  if (vypni) delete s["domov-chat"];
  else s["domov-chat"] = { PreInvocation: [hook(15)], Stop: [hook(15)],
    PreToolUse: [{ matcher: "run_command|write_file|edit_file", hooks: [hook(75)] }] };
} else {
  const cesta = agent === "claude" ? `"\${CLAUDE_PROJECT_DIR}/${slozka}/domov-chat.mjs"` : `${slozka}/domov-chat.mjs`;
  const udalosti = { UserPromptSubmit: 15, PostToolUse: 15, Stop: 15,
    ...(agent === "claude" ? { SessionEnd: 15, PermissionRequest: 600 } : { PermissionRequest: 75 }) };
  s.hooks ??= {};
  for (const [udalost, timeout] of Object.entries(udalosti)) {
    // Dřívější podoba našeho hooku pryč, cizí hooky ve stejné skupině zůstanou.
    const skupiny = (s.hooks[udalost] ?? []).map((g) => ({ ...g, hooks: (g.hooks ?? []).filter((h) => !NASE.test(h.command ?? "")) }))
      .filter((g) => g.hooks.length);
    if (!vypni) skupiny.push({ hooks: [{ type: "command", command: `node ${cesta} hook --agent ${agent}`, timeout }] });
    if (skupiny.length) s.hooks[udalost] = skupiny; else delete s.hooks[udalost];
  }
}
mkdirSync(dirname(soubor), { recursive: true });
writeFileSync(soubor, JSON.stringify(s, null, 2) + "\n");

console.log(`Chat ${vypni ? "vypnutý" : "zapnutý"} pro ${agent}: ${SOUBORY[agent]}. Teď soubor commitni a session spusť znovu.`);
if (!vypni) {
  const nastaveni = process.env.DOMOV_SESSION_DIR || join(homedir(), ".config", "domov");
  const chybi = ["session-token", "session.json", "domov-ca.pem"].filter((f) => !existsSync(join(nastaveni, f)));
  console.log(chybi.length ? `POZOR: na stroji chybí ${chybi.join(", ")} v ${nastaveni}, chat zatím nepoběží. Řekni to Adamovi.`
    : "Připojení stroje k Domovu je nastavené.");
  if (agent === "codex") console.log("Adam musí v Codexu jednou potvrdit důvěru hookům, do té doby je Codex přeskočí.");
}
