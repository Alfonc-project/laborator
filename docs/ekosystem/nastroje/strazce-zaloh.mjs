// Strážce záloh ekosystému (vrstva 1 ochrany záloh). Nedovolí agentovi smazat zálohy: git historii, repa na GitHubu
// a NAS, X:/zalohy. Nové zápisy projdou, mazání a přepis historie ne. Pravidla jsou data: strazce-zaloh.json vedle.
//
//   jako hook Claude Code (PreToolUse):   node strazce-zaloh.mjs            (čte JSON události ze stdin)
//   pro jiné agenty a ruční ověření:      node strazce-zaloh.mjs over "<příkaz>"     → exit 0 pustit, 1 zeptat se, 2 zakázat
//                                         node strazce-zaloh.mjs soubor "<cesta>"    (zápis do souboru)
//                                         node strazce-zaloh.mjs test               (všechny příklady z pravidel)
//
// Je to pojistka proti omylu, ne proti agentovi, který se rozhodne škodit (umí obejít regulární výrazy).
// Skutečnou ochranu drží vrstvy 2 a 3: zálohy, které se brání samy, a neměnné snímky na NAS.
// Originál vydává Knihovna ve vývěsce (nastroje/) — needitovat v projektu.
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const tady = dirname(fileURLToPath(import.meta.url));

export function nactiPravidla(cesta = join(tady, "strazce-zaloh.json")) {
  const p = JSON.parse(readFileSync(cesta, "utf8"));
  const re = (s, citlive) => new RegExp(s, citlive ? "m" : "im");
  return {
    verze: p.verze,
    zalohy: re(p.cesty_zaloh),
    maze: re(p.slovesa_mazani),
    zapisuje: re(p.slovesa_zapisu),
    presmerovani: p.presmerovani,
    chranene: re(p.chranene_soubory),
    prikazy: p.prikazy.map((r) => ({ ...r, re: r.vzor ? re(r.vzor, r.citlive_na_velikost) : null })),
    soubory: p.soubory.map((r) => ({ ...r, re: re(r.vzor) })),
    priklady: p.priklady,
    priklady_souboru: p.priklady_souboru,
    surova: p,
  };
}

function shoda(r, prikaz, P) {
  const cesta = P.zalohy.test(prikaz);
  switch (r.kdy) {
    case "cesta_zaloh+mazani":
      return cesta && (P.maze.test(prikaz) || new RegExp(P.presmerovani + P.surova.cesty_zaloh, "im").test(prikaz));
    case "chraneny_soubor+zapis":
      return P.chranene.test(prikaz) &&
        (P.zapisuje.test(prikaz) || new RegExp(P.presmerovani + `[^\\s;|&]*(?:${P.surova.chranene_soubory})`, "im").test(prikaz));
    case "cesta_zaloh":
      return cesta && r.re.test(prikaz);
    default:
      return r.re.test(prikaz);
  }
}

// Výsledek: { rozhodnuti: "deny" | "ask" | "allow", pravidlo, popis }. Zakázání má přednost před dotazem.
export function overPrikaz(prikaz, P = nactiPravidla()) {
  const zasahy = P.prikazy.filter((r) => shoda(r, String(prikaz ?? ""), P));
  const r = zasahy.find((z) => z.rozhodnuti === "deny") ?? zasahy.find((z) => z.rozhodnuti === "ask");
  return r ? { rozhodnuti: r.rozhodnuti, pravidlo: r.id, popis: r.popis } : { rozhodnuti: "allow" };
}

export function overSoubor(cesta, P = nactiPravidla()) {
  const zasahy = P.soubory.filter((r) => r.re.test(String(cesta ?? "")));
  const r = zasahy.find((z) => z.rozhodnuti === "deny") ?? zasahy.find((z) => z.rozhodnuti === "ask");
  return r ? { rozhodnuti: r.rozhodnuti, pravidlo: r.id, popis: r.popis } : { rozhodnuti: "allow" };
}

export function overUdalost(u, P = nactiPravidla()) {
  const vstup = u?.tool_input ?? {};
  if (["Bash", "PowerShell"].includes(u?.tool_name)) return overPrikaz(vstup.command, P);
  // Soubory hlídá jen u nástrojů, které zapisují; čtení (Read, Grep, Glob) je vždy volné.
  if (["Write", "Edit", "MultiEdit", "NotebookEdit"].includes(u?.tool_name)) {
    return overSoubor(vstup.file_path ?? vstup.notebook_path, P);
  }
  return { rozhodnuti: "allow" };
}

function duvod(v, verze) {
  const kdo = v.rozhodnuti === "deny"
    ? "Zálohy smí mazat nebo přepisovat jen Adam ručně. Neobcházej to jiným příkazem; řekni Adamovi, co potřebuješ."
    : "Potvrď jen tehdy, když víš, proč to agent dělá.";
  return `Strážce záloh ${verze} (${v.pravidlo}): ${v.popis}. ${kdo}`;
}

function hook() {
  let v, P;
  try {
    P = nactiPravidla();
    v = overUdalost(JSON.parse(readFileSync(0, "utf8") || "{}"), P);
  } catch (e) {
    // Strážce se rozbil: nepustit naslepo, ale ani nezablokovat práci — zeptat se člověka.
    v = { rozhodnuti: "ask", pravidlo: "chyba-strazce", popis: `strážce selhal (${e.message})` };
  }
  if (v.rozhodnuti === "allow") return;
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: v.rozhodnuti,
      permissionDecisionReason: duvod(v, P?.verze ?? "?"),
    },
  }));
}

export function spustPriklady(P = nactiPravidla()) {
  const chyby = [];
  for (const [prikaz, ceka] of P.priklady) {
    const v = overPrikaz(prikaz, P);
    if (v.rozhodnuti !== ceka) chyby.push(`příkaz ${JSON.stringify(prikaz)}: čeká ${ceka}, je ${v.rozhodnuti} ${v.pravidlo ?? ""}`);
  }
  for (const [cesta, ceka] of P.priklady_souboru) {
    const v = overSoubor(cesta, P);
    if (v.rozhodnuti !== ceka) chyby.push(`soubor ${JSON.stringify(cesta)}: čeká ${ceka}, je ${v.rozhodnuti} ${v.pravidlo ?? ""}`);
  }
  return { celkem: P.priklady.length + P.priklady_souboru.length, chyby };
}

// Skutečné cesty: přes odkaz nebo s jinou velikostí písmene disku by se strážce jinak mlčky nespustil.
const skutecna = (c) => { const r = realpathSync.native(c); return process.platform === "win32" ? r.toLowerCase() : r; };
if (process.argv[1] && existsSync(process.argv[1]) && skutecna(fileURLToPath(import.meta.url)) === skutecna(process.argv[1])) {
  const [, , prikaz, arg] = process.argv;
  const kod = { allow: 0, ask: 1, deny: 2 };
  if (!prikaz) hook();
  else if (prikaz === "over" || prikaz === "soubor") {
    const v = prikaz === "over" ? overPrikaz(arg) : overSoubor(arg);
    console.log(JSON.stringify(v));
    process.exitCode = kod[v.rozhodnuti];
  } else if (prikaz === "test") {
    const { celkem, chyby } = spustPriklady();
    for (const c of chyby) console.log("CHYBA " + c);
    console.log(`Strážce záloh: ${celkem - chyby.length}/${celkem} příkladů v pořádku.`);
    process.exitCode = chyby.length ? 1 : 0;
  } else {
    console.error("Použití: strazce-zaloh.mjs [over <příkaz> | soubor <cesta> | test]");
    process.exitCode = 64;
  }
}
