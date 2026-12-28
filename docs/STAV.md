---
type: document
schema_version: 1
kind: stav
project: laborator
version: null
updated: 2026-12-28
status: active
superseded_by: null
ustava: 0.8.0
---

# Stav projektu

*Snímek, přepisuje se na konci každé session. Historie je v `docs/DENIK.md`.*
*Ruční pohled (Řád §2a): nic, co by nebylo jinde.*

## Fáze

**L2 — Offline spouštěč prompt-grafu + znalosti (0 Kč, bez placených API): Kroky B1–B4 HOTOVÉ a živě ověřené Adamem (2026-12-27).** Fáze L1 (sdílené plátno grafů) hotová, doladěná a živě ověřená.

## Hotovo

- **L0 hotová:** originály z Knihovny, povinné minimum dokumentace, vývěska `9588065`, vyhlášky V0001–V0024 (Ústava v0.8), `AGENTS.md` (šablona 0.1.1), `GEMINI.md`, hooky `.claude/` a `.agents/hooks.json`, oprava odtajnění Adel (2026-12-26), ThinkCentre Linux funkční lokálně.
- **L1 hotová, doladěná a živě ověřená (2026-12-26–27):** návrh `docs/PLATNO_GRAFU_NAVRH.md`, schéma `schema/graph.v1.schema.json` (kandidát `graph` v1 převzatý i Domovem pro `GraphView`, bajtová shoda ověřena), deterministické fyzikální jádro `platno/jadro.mjs`, CLI kotva `platno/over-graf.mjs`, adaptér `vztahy.json` + 3 ukázky (včetně souběžného obchodu/rivality a směrované dodávky `flow/capacity` pro `adel-4x`), lokální server `platno/server.mjs` + mobilní webové plátno `platno/web/` (sbalitelná lišta a panel, pinch-to-zoom, čistý dotykový výběr bez náhodného označení při posunu/zoomu, oprava Android Chrome Canvas stop přes mazání plného bufferu v identitě, zvýraznění sousedů, vyhledávání bez diakritiky, dynamický počet 59 vazeb, `min/max_distance`, auto-save v `localStorage`).
- **L2 Kroky B1–B4 hotové a živě ověřené Adamem (2026-12-27, 0 Kč):**
  - `engine/bezec.mjs` (DAG řazení, paralelní větve `prompt`, deterministické kontroly, `join`, obnovitelná brána `human_gate`, `output`, trajektorie).
  - `engine/poskytovatele.mjs` (šev poskytovatelů, deterministický offline fake, nahrávání/přehrávání, tvrdý strop volání/tokenů jako reflex, kanonické `llm_usage` v2 ověřené proti `docs/ekosystem/common/llm_usage.v2.schema.json`).
  - `znalosti/znalosti.mjs` (`npm run znalosti`: append-only zápis, generování `LF-0001`, čtení, filtrování a odvozování platnosti přes `supersedes`/`retraction`; reálný `znalosti.jsonl` zůstává čistý — 0 vymyšlených nálezů).
  - Napojení na plátno (`platno/server.mjs` `POST /api/run` a `/api/run/resume` + `platno/web/`: tlačítko `⚡ Spustit graf`, odznaky stavu uzlů na plátně, plovoucí i panelová lišta `✓ Schválit` / `✕ Zamítnout` pro `human_gate`, výstup a tokeny v inspektoru).
  - Ověřeno `npm test` 27/27, Python harness, `over-graf` i `znalosti over`.
- **Chat a konzole Domova (`M-328ab34edad7`, `M-30ffa56a6e15`, `M-936890b39cc4`):** dokončen návrh chatu pro Antigravity `docs/NAVRH_CHATU.md` a `docs/NAVRH_KONZOLE_DOMOVA.md` 0.1.1; provedena živá zkouška 7 bodů chatu pro `agy` (body 1–5 prošly s nálezem ke `skipped`, bod 6 neprošel kvůli `ask` vs. `force_ask`, bod 7 částečně — po `Esc` další zpráva neprobudila session přes tmux); výsledek odeslán Knihovně (`M-0ce50c1c4829`, `M-936890b39cc4` vyřízeno) i Domovu (`M-af5a54c0853f`).
- **Spolupráce s `adel-4x`:** hotov samostatný webový ES modul mapy prvního města v2 `platno/mapa/mapa.mjs` (nativní oblasti se sloty jako `<path>` připravené na mnohoúhelník, křižovatky, hlavní/vedlejší cesty, plná/volná/přerušená/plánovaná cesta, ikona `mill` a `"building"`, paralelní cesty + zpětná kompatibilita s v1) + živá ukázka `platno/mapa/ukazka.html` + testy `testy/mapa.test.mjs` (`M-0e4c4b4503cb`, `M-643e23a206e3`, 2026-12-28, `npm test` 38/38); výsledek a commit předány zprávou zpět do `adel-4x`.
- **Sdílený spouštěč náhledových serverů (`nastroje/nahled.mjs`, `npm run nahled`):** hotov a živě ověřen na ThinkCentru (LAN `192.168.0.108` i Tailscale `100.100.253.67`, 2026-12-28, `npm test` 36/36). Spouští read-only statickou složku i vlastní příkaz (`HOST`/`PORT`, `{HOST}`/`{PORT}`), přiděluje volné porty `4400–4499`, drží sdílený registr `~/.ekosystem/nahledy/`, hlídá TTL auto-vypnutí a chrání cizí náhledy. Nabídnuto Knihovně do vývěsky a oznámeno `adel-4x`.

## Rozdělané

- Nic v kódu ani v dokumentaci; lokální server plátna na portu `4310` čistě vypnut.
- Ve schránce čeká rozpracovaný úkol `M-f7808d130443` od Knihovny: vývěska `9588065` je stažená a commitnutá (`a484acd`), `.agents/hooks.json` beze změny (`timeout: 75` u `PreToolUse`). Zbývá po novém spuštění session zopakovat body 6 a 7 z `docs/ekosystem/CHAT_V_PROJEKTU.md` a poslat výsledek Domovu i Knihovně.
- Živý náhled libovolné složky nebo serveru (LAN + Tailscale) lze kdykoli pustit jedním příkazem přes `npm run nahled -- spust --nazev <id> --slozka <cesta> [--cesta /soubor.html]` nebo `--prikaz "<příkaz>"` (např. `platno/mapa/` na `/ukazka.html` nebo `node platno/server.mjs` na `/mapa/`).

## Další krok

1. Po novém spuštění session zopakovat s Adamem body 6 a 7 zkoušky chatu (`docs/ekosystem/CHAT_V_PROJEKTU.md`), poslat výsledek Domovu i Knihovně a vyřídit `M-f7808d130443`.
2. Adam zkontroluje případný kredit u DeepSeek (nebo možnost lokální AI); pro automatizované spouštění prompt-grafů se nebudou používat osobní předplatné coding agentů.
3. Po výběru a výslovném schválení Adama navrhnout fázi **L3** (OpenAI-kompatibilní adaptér v `engine/poskytovatele.mjs` s tvrdým stropem útraty a kanonickým `llm_usage` v2), případně později doladit plátno podle zkušeností z používání.

## Známé problémy

- V kódu žádné.
- **Známé riziko (Ústava v0.8 §6.2 body 5–6, podrobnosti `docs/ARCHITEKTURA.md`):** přímý SSH přístup na Pi bez podpisu odesílatele a společný uživatelský účet agentů na ThinkCentru; vynucení cílem a oddělenými účty vyřeší návrh Domova a izolace stupně B.
