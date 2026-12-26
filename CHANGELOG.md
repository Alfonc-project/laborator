---
type: document
schema_version: 1
kind: changelog
project: laborator
version: null
updated: 2026-12-26
status: active
superseded_by: null
ustava: 0.7.0
---

# Changelog

*Append-only, nejnovější nahoře. [Keep a Changelog](https://keepachangelog.com/cs/), [semver](https://semver.org/lang/cs/).
Pod 1.0 smí breaking změna přijít i v minor verzi, ale vždy je označená **BREAKING** (Ústava §7).*

## [Unreleased]

### Změněno
- Uvedení agenta Gemini (Antigravity, vysoké úsilí) na ThinkCentru (2026-12-26): stažena vývěska Knihovny (`5467046`), provedeny a v `docs/PROFIL.md` potvrzeny vyhlášky V0018–V0022 (`AGENTS.md` podle šablony 0.1.0, `GEMINI.md`, hooky `.claude/settings.json` s čerstvostí kopie a cestami od kořene projektu), opraveno odtajnění Adel v `docs/KONTEXT_NAVRH.md` a `docs/LABORATOR_NAVRH.md`, doplněn stav stroje ThinkCentre do `docs/ARCHITEKTURA.md`.

### Přidáno
- `AGENTS.md` a `GEMINI.md`: pokyny pro agenty mimo Claude Code (Codex, Gemini), kteří tu poběží jako sessions z konzole HOMIXu (Adam 2026-12-19); ruční náhrada hooků (strážce, nástěnka a zprávy s vlastním `--id`).
- L0: originály laboratoře převzaty z Knihovny (harness dekompozice, `lab_finding` v1, znalosti, návrhy laboratoře a kontextu), testy `npm test`.
- Založení projektu (2026-12-19, Knihovna na pokyn Adama): povinné minimum dokumentace, vývěska, strážce záloh a zprávy, záloha na NAS.
