---
type: document
schema_version: 1
kind: stav
project: laborator
version: null
updated: 2026-12-27
status: active
superseded_by: null
ustava: 0.8.0
---

# Stav projektu

*Snímek, přepisuje se na konci každé session. Historie je v `docs/DENIK.md`.*
*Ruční pohled (Řád §2a): nic, co by nebylo jinde.*

## Fáze

**L2 — Offline spouštěč prompt-grafu + znalosti (0 Kč, bez placených API): Kroky B1–B4 HOTOVÉ (2026-12-27).** Fáze L1 (sdílené plátno grafů) hotová a doladěná.

## Hotovo

- **L0 hotová:** originály z Knihovny, povinné minimum dokumentace, vývěska `43d2ae1`, vyhlášky V0001–V0024 (Ústava v0.8), `AGENTS.md` (šablona 0.1.1), `GEMINI.md`, hooky `.claude/`, oprava odtajnění Adel (2026-12-26), ThinkCentre Linux funkční lokálně.
- **L1 hotová + mobilní opravy (2026-12-26–27):** návrh `docs/PLATNO_GRAFU_NAVRH.md`, schéma `schema/graph.v1.schema.json` (kandidát `graph` v1 převzatý i Domovem pro `GraphView`, bytová shoda ověřena), deterministické fyzikální jádro `platno/jadro.mjs`, CLI kotva `platno/over-graf.mjs`, adaptér `vztahy.json` + 3 ukázky (včetně souběžného obchodu/rivality a směrované dodávky `flow/capacity` pro `adel-4x`), lokální server `platno/server.mjs` + mobilní webové plátno `platno/web/` (sbalitelná lišta a panel, pinch-to-zoom, čistý dotykový výběr bez náhodného označení při posunu/zoomu, oprava Android Chrome Canvas stop přes mazání plného bufferu v identitě, zvýraznění sousedů, vyhledávání bez diakritiky, dynamický počet 59 vazeb, `min/max_distance`, auto-save v `localStorage`).
- **L2 Kroky B1–B4 hotové (2026-12-27, 0 Kč):**
  - `engine/bezec.mjs` (DAG řazení, paralelní větve `prompt`, deterministické kontroly, `join`, obnovitelná brána `human_gate`, `output`, trajektorie).
  - `engine/poskytovatele.mjs` (šev poskytovatelů, deterministický offline fake, nahrávání/přehrávání, tvrdý strop volání/tokenů jako reflex, kanonické `llm_usage` v2 ověřené proti `docs/ekosystem/common/llm_usage.v2.schema.json`).
  - `znalosti/znalosti.mjs` (`npm run znalosti`: append-only zápis, generování `LF-0001`, čtení, filtrování a odvozování platnosti přes `supersedes`/`retraction`; reálný `znalosti.jsonl` zůstává čistý — 0 vymyšlených nálezů).
  - Napojení na plátno (`platno/server.mjs` `POST /api/run` a `/api/run/resume` + `platno/web/`: tlačítko `⚡ Spustit graf`, odznaky stavu uzlů na plátně, plovoucí i panelová lišta `✓ Schválit` / `✕ Zamítnout` pro `human_gate`, výstup a tokeny v inspektoru).
  - Celkem `npm test` 27/27 zelených.
- **Chat a konzole Domova (`M-328ab34edad7`, `M-30ffa56a6e15`):** dokončen návrh chatu pro Antigravity v Linuxu `docs/NAVRH_CHATU.md` a oddíl „Výběr“ v `docs/NAVRH_KONZOLE_DOMOVA.md` 0.1.1; výsledky odeslány Domovu i Knihovně (2026-12-27).
- **Spolupráce s `adel-4x`:** zpráva odeslána (`M-15131f341be0`) a sladěna hranice pohledu na stav (`M-9fa12a9af89a`).

## Rozdělané

- **Zkouška chatu v Domov Admin pro Antigravity (`M-936890b39cc4`):** vývěska aktualizována na `3e780e5`, spuštěno `nainstaluj-chat.mjs --agent agy` a commitnut `.agents/hooks.json` (připojení k Domovu na stroji je nastavené). Čeká na restart session `laborator-agy` Adamem a průchod 7 testovacích bodů z `docs/ekosystem/CHAT_V_PROJEKTU.md`; pak poslat výsledek Domovu i Knihovně a zprávu `M-936890b39cc4` vyřídit.
- Živý lokální server plátna lze kdykoli spustit přes `HOST=0.0.0.0 npm run platno` (LAN `http://192.168.0.108:4310`, Tailscale `http://100.100.253.67:4310`).

## Další krok

1. Po restartu session `laborator-agy` projít s Adamem 7 bodů zkoušky chatu (`docs/ekosystem/CHAT_V_PROJEKTU.md`) a poslat výsledek Domovu i Knihovně (`M-936890b39cc4`).
2. Potom se vrátit k plátnu a L2 (Adam vyzkouší opravený dotyk, překreslování Canvasu a offline spouštěč prompt-grafu s `human_gate`).

## Známé problémy

- V kódu žádné.
- **Známé riziko (Ústava v0.8 §6.2 body 5–6, podrobnosti `docs/ARCHITEKTURA.md`):** přímý SSH přístup na Pi bez podpisu odesílatele a společný uživatelský účet agentů na ThinkCentru; vynucení cílem a oddělenými účty vyřeší návrh Domova a izolace stupně B.
