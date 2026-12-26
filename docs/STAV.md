---
type: document
schema_version: 1
kind: stav
project: laborator
version: null
updated: 2026-12-26
status: active
superseded_by: null
ustava: 0.7.0
---

# Stav projektu

*Snímek, přepisuje se na konci každé session. Historie je v `docs/DENIK.md`.*
*Ruční pohled (Řád §2a): nic, co by nebylo jinde.*

## Fáze

**L1 — Sdílené plátno volných a silových grafů (`docs/PLATNO_GRAFU_NAVRH.md`): Kroky A1–A4 HOTOVÉ (2026-12-26).** Čeká na živé vyzkoušení Adamem a případné oznámení `adel-4x` a `domov`.

## Hotovo

- **L0 hotová:** originály z Knihovny, povinné minimum dokumentace, vývěska `5467046`, vyhlášky V0001–V0022, `AGENTS.md` (šablona 0.1.0), `GEMINI.md`, hooky `.claude/`, oprava odtajnění Adel (2026-12-26), ThinkCentre Linux funkční lokálně.
- **L1 Krok A1 hotový:** návrh `docs/PLATNO_GRAFU_NAVRH.md`, schéma `schema/graph.v1.schema.json`, kandidát `graph` v1 v `docs/USTAVA_KANDIDATI.md` a `docs/PROFIL.md`.
- **L1 Krok A2 hotový:** čisté deterministické fyzikální jádro `platno/jadro.mjs` + testy `testy/jadro.test.mjs`.
- **L1 Krok A3 hotový:** adaptér `platno/adaptery/vztahy_ekosystemu.mjs` (58 vazeb z `vztahy.json`), ukázky `platno/ukazky/laborator_prompty.json` a `adel_vztahy.json`, testy `testy/ukazky.test.mjs`.
- **L1 Krok A4 hotový + mobilní oprava:** lokální server `platno/server.mjs` (`npm run platno`, `HOST=0.0.0.0` pro mobil v síti) + webové rozhraní `platno/web/` nad sdíleným `/jadro.mjs` (na mobilu výchozí celoobrazovkový graf, sbalitelná lišta a panel s `✕ Zavřít`, plovoucí `▶/⏸ + − ◎`, dvouprstý pinch-to-zoom) + integrační testy `testy/server.test.mjs`; celkem `npm test` 15/15.

## Rozdělané

Nic (Kroky A1–A4 hotové, čeká se na Adama).

## Další krok

1. Vyzkoušet plátno naživo (`npm run platno` / `HOST=0.0.0.0 npm run platno`) a případně doladit chování sil či ovládání.
2. **Krok A5 (volitelný):** poslat zprávu `adel-4x` a `domov` s odkazem na hotový tvar `graph` v1 a jádro `platno/jadro.mjs`; navrhnout první srovnávací pokus (převod lore Adel → `graph` v1 a první záznam do `znalosti.jsonl`).

## Známé problémy

- V kódu žádné.
- Při stahování vývěsky z `/mnt/nas/zalohy/git/knihovna.git` na ThinkCentru hlásí git `dubious ownership` (nahlášeno Knihovně `M-83ff240afacc`).
