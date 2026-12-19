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
number: V0001
issued: 2026-10-22
severity: doporuceni
applies_to: [edo, domov]
deadline: null
relates_to: ustava/v0.6.0
---

# V0001 — Knihovna vystavuje Ústavu, stav ekosystému a řád dokumentace

## Co se mění

1. **Originál Ústavy je v Knihovně**, ve složce `vyveska/` (v0.6, značka `ustava/v0.6.0`). Kopie
   v projektech jsou downstream a needitují se (to už říkají CLAUDE.md Eda i Domova).
2. **Stav celého ekosystému vydává Knihovna**: `vyveska/STAV_EKOSYSTEMU_Z_KNIHOVNY.md`. Nahrazuje
   ruční `STAV_EKOSYSTEMU.md` (rev 5), který mají projekty v `docs/` nebo `dokumenty/` jako kopii.
3. **Řád dokumentace a komunikace** (`vyveska/RAD_DOKUMENTACE.md`, **návrh 0.1.0**): hlavička dokumentů,
   povinné minimum, profil projektu, vývěska, vyhlášky.
4. **Návrhy změn Ústavy** se dál píšou v projektu (Domov: `docs/USTAVA_KANDIDATI.md`) a Knihovna je
   sbírá a třídí (`ekosystem/USTAVA_KANDIDATI.md`). Příští verze v0.7 se připravuje z nich.

## Proč

Ekosystém má víc projektů na různých verzích Ústavy (Edo v0.5, Domov v0.6) a ruční snímek stavu
za tři měsíce zastaral. Jedno místo, které Ústavu vydává a stav sleduje, a jeden kanál zpět
(profil projektu) drží dokumentaci v synchronizaci.

## Co má udělat který projekt

Doporučení — řád je zatím návrh, nic se nevynucuje. Udělat, až na to projekt bude mít chvíli.

### Domov
- [ ] Do `CLAUDE.md`: Ústavu a stav ekosystému vydává Knihovna; na začátku session číst
      `docs/ekosystem/STAV_EKOSYSTEMU_Z_KNIHOVNY.md` a nepotvrzené vyhlášky.
- [ ] Založit `docs/PROFIL.md` podle šablony `vyveska/sablony/PROFIL.md` (Domov má všechny podklady
      v `PRO_OKO.md`, `STAV.md`, `USTAVA_KANDIDATI.md`).
- [ ] Až bude skript stahování vývěsky ověřený: stáhnout vývěsku do `docs/ekosystem/`; dosavadní
      `docs/STAV_EKOSYSTEMU.md` označit jako nahrazený.
- [ ] Potvrdit v hlavičce profilu: `V0001: precteno`.

### Edo
- [ ] Do `CLAUDE.md`: Ústavu a stav ekosystému vydává Knihovna (dnes tam stojí „originál žije v Knihovně" — platí).
- [ ] Založit `docs/PROFIL.md` (Edo: `dokumenty/PROFIL.md`); v profilu přiznat dluh vůči Ústavě v0.6.
- [ ] Potvrdit v hlavičce profilu: `V0001: precteno`.

## Potvrzení

Projekt zapíše do hlavičky profilu `vyhlasky: { V0001: precteno }`, po provedení kroků `provedeno`.
