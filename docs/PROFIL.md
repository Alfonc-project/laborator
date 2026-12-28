---
type: document
schema_version: 1
kind: profil
project: laborator
version: null
updated: 2026-12-28
status: active
superseded_by: null
ustava: 0.8.0
ecosystem:
  implements: []
  candidates: [graph/1]
  vyhlasky: { V0001: provedeno, V0002: provedeno, V0003: provedeno, V0004: precteno, V0005: precteno, V0006: precteno, V0007: provedeno, V0008: provedeno, V0009: precteno, V0010: nerelevantni, V0011: nerelevantni, V0012: precteno, V0013: provedeno, V0014: provedeno, V0015: provedeno, V0016: provedeno, V0017: provedeno, V0018: provedeno, V0019: provedeno, V0020: provedeno, V0021: provedeno, V0022: provedeno, V0023: provedeno, V0024: provedeno }
---

# Profil projektu Laboratoř

*Co projekt vystavuje navenek. Čte ho Knihovna (Řád dokumentace §4). Mění se po fázích, ne každou session.*

## Shrnutí

Sada nástrojů a technik pro práci s LLM, kterou projekty nutí růst: pracanti po dávkách, kontext na vyžádání, řadič (klient API se stropem útraty), hodnocení a nálezy s původem. První zákazník hra adel-4x.

## Fáze a verze

- Verze: žádná (není kód)
- Fáze: L2 — offline spouštěč prompt-grafu + znalosti (Kroky B1–B4 hotové za 0 Kč; L1 plátno grafů hotové a doladěné)
- Repo: `origin` GitHub `Alfonc-project/laborator` (od 2026-12-19), `nas` `ssh://pi5/mnt/nas/zalohy/git/laborator.git` (na minipc `X:/zalohy/git/laborator.git` + záložní `nas-pi`); linuxová kopie na ThinkCentru `/home/alfonc/projekty/laborator`

## Co vystavuje

Zatím nic.

## Co využívá z Ústavy

Platí v0.8 (hranice pro agenty §6.2; projekt bez služby nepotřebuje deskriptor ani health dle §2 a §9; vyhlášky V0010 a V0011 se týkají až služby, která něco vystaví).

## To-do pro ekosystém

- [ ] Deskriptor a health, až bude co vystavit.

## Nabízí / potřebuje / převzal

- **Nabízí:** kandidátský tvar `graph` v1 (`schema/graph.v1.schema.json` — už převzatý i Domovem pro diskuze fóra, připravený k posouzení do Ústavy dle §11), čisté deterministické fyzikální jádro `platno/jadro.mjs`, lokální webové plátno `npm run platno` (pro Laboratoř, `adel-4x` i Domov Admin; návrh `docs/PLATNO_GRAFU_NAVRH.md`), samostatný embedovatelný ES modul mapy `platno/mapa/mapa.mjs` v2 (`mountMap(element, onSelect) -> render(view)` pro oblasti se sloty, křižovatky a dvě úrovně cest + zpětná kompatibilita s v1, pro `adel-4x` První město), sdílený spouštěč dočasných náhledových serverů `nastroje/nahled.mjs` (LAN + Tailscale, porty `4400–4499`, registr `~/.ekosystem/nahledy/`, TTL, bez závislostí — kandidát do vývěsky pro všechny sessions), offline spouštěč prompt-grafů `engine/` (DAG, `human_gate`, replay, strop, kanonické `llm_usage` v2) a append-only nástroj `znalosti/znalosti.mjs` (`lab_finding` v1).
- **Potřebuje:** stroj na hřiště (mini PC, Adam), předplatná agentů a kredit API (plán rozjezdu §5a); zadání od adel-4x.
- **Převzal:** šablony (`AGENTS.md`), vývěsku (`9588065`), strážce záloh, zprávy, čerstvost kopie, chat pro `agy` (`.agents/hooks.json`, zkouška) a nástroj `prostor.mjs` od Knihovny (2026-12-19, aktualizováno 2026-12-28); vzor ztlumení nesousedících uzlů a hran při výběru převzat z Domov `GraphView` (`app/packages/vzhled/lib/src/graph_view.dart`, 2026-12-27).

## Pro Knihovnu

- **Návrh nástroje do vývěsky (`nastroje/nahled.mjs`):** na pokyn Adama (2026-12-28) postaven v Laboratoři čistý bezestavový Node ESM nástroj pro spouštění dočasných lokálních náhledových serverů (přes LAN i Tailscale, statická složka i vlastní příkaz, přidělování portů `4400–4499`, sdílený registr `~/.ekosystem/nahledy/`, TTL auto-vypnutí, ochrana cizích náhledů). Ověřen 36/36 testy i živě na LAN a Tailscale ThinkCentra; připraven k posouzení pro zařazení do vývěsky `nastroje/` a katalogu ekosystému.
