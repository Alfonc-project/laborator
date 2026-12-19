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
number: V0007
issued: 2026-10-22
severity: doporuceni
applies_to: [edo, domov]
deadline: null
relates_to: dokument/rad-dokumentace/v0.3.0
---

# V0007 — Vrstvy záznamů a ruční pohledy

## Co se mění

Řád dokumentace 0.3.0 (§2a) a `CLAUDE_ZAKLAD.md` 0.2.3 (na pokyn Adama):

1. **Každý dokument patří do jedné ze čtyř vrstev:** substrát (*co se stalo* — nepřepisuje se), stav (*jak to je
   teď* — mění se, změna zanechá stopu), pohled (*shrnutí* — smí se přepsat, při rozporu platí zdroj),
   zkušenost (*co platí trvale* — mění se novou verzí, povyšuje Adam).
2. **Ruční pohled** (`docs/STAV.md`, profil) **nesmí být jediným místem, kde něco je.** Test: *„Kdybych ho smazal,
   přišel bych o něco, co nikde jinde není?"* Co neprojde, patří jinam — fakta o strojích, zálohách, rizicích do
   dokumentu `kind: registr` (např. `docs/STROJE.md`, `docs/RIZIKA.md`), rozhodnutí do deníku nebo ADR.
3. Nové druhy dokumentů `registr` (vrstva 1) a `historie` (vrstva 0).
4. Knihovna to udělala jako první: stav ekosystému je teď čistý pohled; sync body a rizika mají vlastní registr
   (`SYNC_BODY_A_RIZIKA.md`), historie revizí vlastní soubor (`HISTORIE_STAVU_EKOSYSTEMU.md`).

## Proč

Pohled, který obsahuje i primární informace, se nedá bezpečně přepsat — a při běžném přepisu na konci session
se z něj tiše ztrácí, co nikde jinde nebylo. Oddělení podle vrstev dovolí pohledy přepisovat bez obav a časem
je počítat strojově.

## Co má udělat který projekt

### Domov (po F2, spolu s V0001 a V0003)
- [ ] Projít `docs/STAV.md` testem smazání. Nejspíš neprojdou sekce *Stroje*, *Zálohy* a část *Známé problémy*
      (fakta, která jinde zapsaná nejsou) → přesunout do registru (např. `docs/STROJE.md`, `docs/ZALOHY.md`)
      a ve STAVu nechat jen odkaz a shrnutí.
- [ ] Potvrdit v profilu `V0007: provedeno`.

### Edo
- Nic (pozastaven).

## Potvrzení

`vyhlasky: { V0007: precteno }` v hlavičce `docs/PROFIL.md`, po provedení `provedeno`.
