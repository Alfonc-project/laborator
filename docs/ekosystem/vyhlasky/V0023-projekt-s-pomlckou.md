---
type: document
schema_version: 1
kind: vyhlaska
project: knihovna
version: null
updated: 2026-12-27
status: active
superseded_by: null
ustava: 0.7.0
number: V0023
issued: 2026-12-27
severity: doporuceni
applies_to: [domov, oko, laborator, adel-4x, thinkcentre, edo]
deadline: null
relates_to: V0014
---

# V0023 — Zprávy a nástěnka poznají projekt s pomlčkou ve jménu

*Adam schválil 2026-12-27. Chybu našli Claude a Codex v diskuzi o Ústavě v0.8.*

## Co se mění

`zpravy.mjs` a `nastenka.mjs` určí projekt z id session podle registru projektů (`data/projekty.json` ve vývěsce). Dřív braly text před první
pomlčkou. Příkazy ani tvar záznamů se nemění.

## Proč

Z `adel-4x-codex-thinkcentre` vznikl projekt `adel`. Zprávu poslanou projektu `adel-4x` proto jeho session neviděla a na nástěnce měla špatný
projekt. Zprávy poslané přímo na id session chodily.

## Co má udělat který projekt

- [ ] **adel-4x:** stáhnout vývěsku co nejdřív, commitnout a projít schránku (`zpravy.mjs start --id <id>`). Čekají v ní starší zprávy.
- [ ] **domov:** stáhnout vývěsku a stejně opravit `project_of` v `server/core/messages.py`.
- [ ] **ostatní:** stáhnout vývěsku při nejbližší práci. Projekty bez pomlčky ve jménu chyba nezasáhla.
- **edo:** pozastaven, při obnovení.

## Potvrzení

Projekt zapíše do hlavičky `docs/PROFIL.md`: `vyhlasky: { V0023: precteno }`, po provedení `provedeno` (nebo `nerelevantni`).
