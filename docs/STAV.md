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

**L0 — převzetí originálů z Knihovny (hotovo) a plán prvních pokusů.** Projekt založen 2026-12-19 Knihovnou (`knihovna/synchronizace/zaloz-projekt.sh`), plán v `knihovna/ekosystem/PLAN_ROZJEZDU_NAVRH.md`.

## Hotovo

- Povinné minimum dokumentace, vývěska Knihovny (`5467046`), vyhlášky V0001–V0022 potvrzené v `docs/PROFIL.md` (V0018–V0022 zavedeny 2026-12-26).
- `AGENTS.md` podle šablony 0.1.0, `GEMINI.md` podle V0021, hooky `.claude/settings.json` včetně čerstvosti kopie a cest od kořene projektu (V0020, V0022).
- **L0 převzetí hotové:** originály z Knihovny tady (README, dekompozice, schéma, znalosti, návrhy), `npm test` 3/3, Python harness deterministický lokálně na ThinkCentru v Linuxu (`/home/alfonc/projekty/laborator`, bez Dellu).
- Odtajnění Adel (Adam 2026-12-26) promítnuto v `docs/KONTEXT_NAVRH.md` a `docs/LABORATOR_NAVRH.md`.

## Rozdělané

Nic (čeká se na rozhodnutí Adama po uvedení agenta; ve schránce zpráv jsou otevřené Adamovy poznámky z 26. 12. 2026 `M-feb4d51bee16` a `M-5541d712b13e` k volným grafům a synergii s `adel-4x` a Domov Admin).

## Další krok

1. Srovnat s Adamem první krok L0: plán prvního pokusu pro `adel-4x` a/nebo návrh sdíleného plátna volných grafů (viz Adamovy poznámky `M-feb4d51bee16`, `M-5541d712b13e`).

## Známé problémy

- V kódu žádné.
- Při stahování vývěsky z `/mnt/nas/zalohy/git/knihovna.git` na ThinkCentru hlásí git `dubious ownership` (řešeno lokální kopií `/home/alfonc/projekty/knihovna`, nahlášeno Knihovně).
