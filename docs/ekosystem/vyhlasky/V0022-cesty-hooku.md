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
number: V0022
issued: 2026-12-26
severity: povinne
applies_to: [domov, oko, laborator, adel-4x, thinkcentre, edo]
deadline: null
relates_to: null
---

# V0022 — Hooky fungují i z podsložky

*Adam schválil 2026-12-26. Chybu nahlásil Domov (`M-be87e14107e9`).*

## Co se mění

- **Instalátory** `nainstaluj-strazce.mjs` a `nainstaluj-zpravy.mjs` zapisují cestu od kořene projektu:
  `node "${CLAUDE_PROJECT_DIR}/docs/ekosystem/nastroje/…"`. Staré relativní cesty samy přepíšou, cizí hooky nechají být.
- **Zprávy a čerstvost** v hooku patří projektu, kde session začala, i když je zrovna v cizím repu.
- **Strážce záloh** se spustí i přes symbolický odkaz nebo při jiné velikosti písmene disku. Dřív by v tom případě mlčky nic nehlídal.

## Proč

Když session přešla do podsložky, hook se nenašel: nechodily zprávy za běhu a **neběžel projektový strážce záloh**. Kde není strážce
nainstalovaný i pro celý stroj (Dell, Pi), nehlídal zálohy nikdo.

## Co má udělat který projekt

- [ ] **všechny kromě edo:** stáhnout vývěsku a z kořene repa spustit oba instalátory, pak commitnout `.claude/`:
  `node docs/ekosystem/nastroje/nainstaluj-strazce.mjs` a `node docs/ekosystem/nastroje/nainstaluj-zpravy.mjs`
- [ ] **domov:** stejně opravit i vlastní hook `scripts/domov-upozorni.mjs`, má také relativní cestu a instalátory na něj nesahají.
- **edo:** pozastaven, při obnovení.

Nové cesty platí nejpozději od příští session. Ověření: v podsložce projektu má hook dál vypisovat zprávy a nehlásit `Cannot find module`.

## Potvrzení

Projekt zapíše do hlavičky `docs/PROFIL.md`: `vyhlasky: { V0022: precteno }`, po provedení `provedeno` (nebo `nerelevantni`).
