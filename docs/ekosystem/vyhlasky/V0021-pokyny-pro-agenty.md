---
type: document
schema_version: 1
kind: vyhlaska
project: knihovna
version: null
updated: 2026-12-26
status: active
superseded_by: null
ustava: 0.7.0
number: V0021
issued: 2026-12-26
severity: doporuceni
applies_to: [domov, oko, laborator, adel-4x, thinkcentre, edo]
deadline: null
relates_to: null
---

# V0021 — Společné pokyny pro agenty mimo Claude Code

*Adam schválil 2026-12-26.*

## Co se mění

- **Nová šablona `sablony/AGENTS.md`** pro Codex, Gemini (Antigravity) a další. Společná část je všude stejná, projekt vyplní jen §5.
- **Základ 0.2.13 (§4):** agent mimo Claude Code se ptá strážce před každým příkazem, který není jen čtení (dřív před každým).
- Nástěnka a zprávy hledají stroj podle služby, ne podle jména (`nastroje/drzitel.mjs`), a v Linuxu najdou kopii na NAS.

## Proč

V pokusu 2026-12-26 oba agenti úkol splnili, ale fázi projektu neřekl žádný, překryv s hotovým kódem nezmínil žádný a jeden četl pokyny jen po
nadpisech. Čtyři projekty nemají stejné pokyny: OKO má nové, Laboratoř a ThinkCentre starší, Domov a adel-4x žádné.

## Co má udělat který projekt

- [ ] **všechny kromě edo:** stáhnout vývěsku včetně `drzitel.mjs` (nástěnka a zprávy ho potřebují).
- [ ] **oko, laborator, thinkcentre:** nahradit `AGENTS.md` šablonou, vlastní věci přesunout do §5.
- [ ] **domov, adel-4x:** založit `AGENTS.md` ze šablony, až v nich má jiný agent pracovat.
- [ ] **Kde pracuje Gemini:** `GEMINI.md` s jedinou větou „Pokyny jsou v `AGENTS.md`, přečti ho celý a řiď se jím.“
- **edo:** pozastaven, při obnovení.

## Potvrzení

Projekt zapíše do hlavičky `docs/PROFIL.md`: `vyhlasky: { V0021: precteno }`, po provedení `provedeno` (nebo `nerelevantni`).
