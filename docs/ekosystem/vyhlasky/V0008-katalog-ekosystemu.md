---
type: document
schema_version: 1
kind: vyhlaska
project: knihovna
version: null
updated: 2026-10-22
status: active
superseded_by: null
ustava: 0.6.0
number: V0008
issued: 2026-10-22
severity: doporuceni
applies_to: [edo, domov]
deadline: null
relates_to: dokument/rad-dokumentace/v0.3.1
---

# V0008 — Katalog ekosystému: co se používá a odkud to brát

## Co se mění

1. **Nový dokument ve vývěsce: `KATALOG_EKOSYSTEMU.md`** (na pokyn Adama, po vzoru `USTAVA_KANDIDATI.md`
   Domova). Jedno místo pro všechny projekty: datové tvary, vzory v kódu, moduly, nástroje a postupy, které se
   v ekosystému používají — **kde žijí, odkud je brát a jak jsou zralé** (návrh → 1 projekt → převzato →
   standard; „pozastaveno" pro Eda). Vede ho Knihovna; originál každé položky zůstává ve svém projektu.
2. **Řád 0.3.1:** sekce profilu se jmenuje „Nabízí / potřebuje / **převzal**" — z ní Knihovna katalog vede.
3. **`CLAUDE_ZAKLAD.md` 0.2.4 §7:** než projekt něco postaví, podívá se do katalogu.

## Proč

Princip „Jeden projekt učí druhý" potřebuje místo, kde je vidět, co už existuje. Bez něj každý projekt staví
znovu to, co jiný už má, a standard nevznikne.

## Co má udělat který projekt

### Domov
- [ ] F2.5: `command` v1 a `layout` v2 jsou v katalogu jako návrh (čekají na schválení Adamem) — to je ten
      „dokument v Knihovně", na který F2.5 čeká. Po schválení Knihovna posune zralost.
- [ ] Po F2 (s V0001): v profilu vyplnit „Nabízí / potřebuje / převzal".

### Edo
- Nic (pozastaven). Jeho vzory jsou v katalogu jako „pozastaveno" — k převzetí.

## Potvrzení

`vyhlasky: { V0008: precteno }` v hlavičce `docs/PROFIL.md`.
