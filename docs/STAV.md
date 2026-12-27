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

**L1 — Sdílené plátno volných a silových grafů (`docs/PLATNO_GRAFU_NAVRH.md`): Kroky A1–A4 HOTOVÉ + mobilní ergonomie + CLI kotva `over-graf.mjs` + propojení s `adel-4x` (2026-12-26).**

## Hotovo

- **L0 hotová:** originály z Knihovny, povinné minimum dokumentace, vývěska `43d2ae1`, vyhlášky V0001–V0024 (Ústava v0.8), `AGENTS.md` (šablona 0.1.1), `GEMINI.md`, hooky `.claude/`, oprava odtajnění Adel (2026-12-26), ThinkCentre Linux funkční lokálně.
- **L1 Krok A1–A4 hotové + doladění (2026-12-27):** návrh `docs/PLATNO_GRAFU_NAVRH.md`, schéma `schema/graph.v1.schema.json` (kandidát `graph` v1 převzatý i Domovem pro `GraphView`, bytová shoda ověřena), deterministické fyzikální jádro `platno/jadro.mjs`, adaptér `vztahy.json` + 3 ukázky (včetně souběžného obchodu/rivality a směrované dodávky `flow/capacity` pro `adel-4x`), lokální server `platno/server.mjs` (`npm run platno`) + mobilní webové plátno `platno/web/` (sbalitelná lišta a panel, pinch-to-zoom, rychlá lišta výběru, plovoucí hlášky, dosah sil `min/max_distance`, zvýraznění sousedů po vzoru Domov `GraphView`, vyhledávání bez diakritiky, dynamický počet vazeb ekosystému, auto-save v `localStorage`).
- **CLI kotva a testy:** `platno/over-graf.mjs` (`npm run over-graf`), sdílená validace i pro server; celkem `npm test` 19/19 (včetně kompatibility s grafem fóra Domova).
- **Chat a konzole Domova (`M-328ab34edad7`, `M-30ffa56a6e15`):** dokončen návrh chatu pro Antigravity v Linuxu `docs/NAVRH_CHATU.md` (ověřeno na kopii vlastního záznamu proti napodobenině HTTPS serveru) a oddíl „Výběr“ (3 prioritní změny konzole) v `docs/NAVRH_KONZOLE_DOMOVA.md` 0.1.1; výsledky odeslány zprávou Domovu i Knihovně (2026-12-27).
- **Spolupráce s `adel-4x`:** zpráva odeslána (`M-15131f341be0`) a sladěna hranice pohledu na stav (`M-9fa12a9af89a`). Srovnány `README.md` a `docs/LABORATOR_NAVRH.md` §5.

## Rozdělané

Nic (session uzavřena 2026-12-26; zkušební server plátna zastaven, pro zítřejší prohlížení z mobilu stačí `HOST=0.0.0.0 npm run platno` → `http://192.168.0.108:4310` nebo `http://100.100.253.67:4310`).

## Další krok

1. Zítra projít plátno hlouběji s Adamem (fyzika, ovládání, nápady pro jednotlivé aplikace) a zapracovat případný scénář od `adel-4x`.
2. Poslat zprávu i Domovu (`domov`) s odkazem na `graph` v1 a `platno/jadro.mjs`, a navrhnout první srovnávací pokus pro `znalosti.jsonl`.

## Známé problémy

- V kódu žádné.
- **Známé riziko (Ústava v0.8 §6.2 body 5–6, podrobnosti `docs/ARCHITEKTURA.md`):** přímý SSH přístup na Pi bez podpisu odesílatele a společný uživatelský účet agentů na ThinkCentru; vynucení cílem a oddělenými účty vyřeší návrh Domova a izolace stupně B.
