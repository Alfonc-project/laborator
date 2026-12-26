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

**L1 — Sdílené plátno volných a silových grafů (`docs/PLATNO_GRAFU_NAVRH.md`, Adam schválil 2026-12-26).** Kroky A1–A3 hotové, zbývá Krok A4.

## Hotovo

- **L0 hotová:** originály z Knihovny, povinné minimum dokumentace, vývěska `5467046`, vyhlášky V0001–V0022, `AGENTS.md` (šablona 0.1.0), `GEMINI.md`, hooky `.claude/`, oprava odtajnění Adel (2026-12-26), ThinkCentre Linux funkční lokálně.
- **L1 Krok A1 hotový:** návrh `docs/PLATNO_GRAFU_NAVRH.md`, schéma `schema/graph.v1.schema.json`, kandidát `graph` v1 v `docs/USTAVA_KANDIDATI.md` a `docs/PROFIL.md`.
- **L1 Krok A2 hotový:** čisté deterministické fyzikální jádro `platno/jadro.mjs` + testy `testy/jadro.test.mjs`.
- **L1 Krok A3 hotový:** adaptér `platno/adaptery/vztahy_ekosystemu.mjs` (58 vazeb z `vztahy.json`), ukázky `platno/ukazky/laborator_prompty.json` a `adel_vztahy.json`, registr `platno/ukazky/index.mjs`, testy `npm test` 14/14.

## Rozdělané

Nic (Krok A3 dokončen, přecházím na Krok A4).

## Další krok

1. **Krok A4 (L1.3):** tenké lokální webové plátno (`platno/server.mjs` + `platno/web/`).

## Známé problémy

- V kódu žádné.
- Při stahování vývěsky z `/mnt/nas/zalohy/git/knihovna.git` na ThinkCentru hlásí git `dubious ownership` (nahlášeno Knihovně `M-83ff240afacc`).
