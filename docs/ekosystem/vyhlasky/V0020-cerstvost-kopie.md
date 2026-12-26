---
type: document
schema_version: 1
kind: vyhlaska
project: knihovna
version: null
updated: 2026-12-25
status: active
superseded_by: null
ustava: 0.7.0
number: V0020
issued: 2026-12-25
severity: doporuceni
applies_to: [domov, oko, laborator, adel-4x, thinkcentre, edo]
deadline: null
relates_to: null
---

# V0020 — Čerstvost kopie: session začíná na aktuálním stavu

## Co se mění

- **Nový nástroj `nastroje/cerstvost.mjs`** (Adam schválil 2026-12-25). Na začátku session porovná kopii projektu s GitHubem:

| Stav kopie | Co udělá |
|---|---|
| aktuální | jeden řádek |
| čistá a jen pozadu | dotáhne ji (`merge --ff-only`) a řekne, které hlavní dokumenty přečíst znovu |
| pozadu a s rozdělanými soubory | nic nemění, upozorní |
| neodeslané commity | nic nemění ani neposílá, upozorní |
| rozešla se s GitHubem | nic nemění, session to řekne Adamovi dřív, než začne |
| GitHub neodpovídá, jiná větev, bez větve | nic nemění, řekne to |

- Instaluje ho `nainstaluj-zpravy.mjs` jako další hook SessionStart. Po zkrácení kontextu se nespouští.

## Proč

Projekty mají kopie na víc strojích a nic nehlídalo, jestli jsou aktuální: kopie OKO ve Windows na ThinkCentru byla 2026-12-25 šest dní stará.

## Co má udělat který projekt

- [ ] **domov, oko, laborator, adel-4x, thinkcentre:** stáhnout vývěsku, spustit `node docs/ekosystem/nastroje/nainstaluj-zpravy.mjs`
  a commitnout `.claude/`. Platí od příští session.
- [ ] **Kdo má `AGENTS.md`:** do části „Náhrada za hooky“ doplnit:
  „**Čerstvost kopie:** jako úplně první věc `node docs/ekosystem/nastroje/cerstvost.mjs`. Když napíše POZOR, řekni to Adamovi dřív, než začneš.“
  (Codex, Gemini / Antigravity a další hooky Claude Code nemají.)
- Na strojích, kde je kopie starší než tahle vyhláška, je potřeba ji jednou dotáhnout ručně (`git pull --ff-only`), pak už se hlídá sama.
- **edo:** pozastaven, při obnovení.

## Potvrzení

Projekt zapíše do hlavičky `docs/PROFIL.md`: `vyhlasky: { V0020: precteno }`, po provedení `provedeno`
(nebo `nerelevantni`).
