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
number: V0003
issued: 2026-10-22
severity: doporuceni
applies_to: [edo, domov]
deadline: null
relates_to: dokument/rad-dokumentace/v0.2.0
---

# V0003 — Poznámky Adama v každém projektu a společný základ pro Claude Code

## Co se mění

Řád dokumentace 0.2.0 (na pokyn Adama):

1. **Nový povinný dokument `docs/POZNAMKY_A_PRO_CLAUDE_CODE.md`** — poznámky Adama, od Adama pro Adama
   i pro Claude Code. Záznam má adresáta (tento projekt / knihovna / všechny projekty / jiný projekt / Adam),
   typ a stav. Claude text Adama nepřepisuje, mění jen stav a připisuje, co s tím udělal. Nahrazuje volný
   `NAPADY.md`. Šablona `sablony/POZNAMKY_A_PRO_CLAUDE_CODE.md`, pravidla Řád §3a.
2. **`CLAUDE_ZAKLAD.md` ve vývěsce** — společný základ pokynů pro každou session Claude Code v ekosystému:
   co a kde číst na začátku (stav, deník, poznámky Adama, vývěska), hierarchie pravdy, společná pravidla,
   způsob práce, dokumentace, komunikace s Knihovnou. Projektový `CLAUDE.md` ho **importuje**
   (`@docs/ekosystem/CLAUDE_ZAKLAD.md`) a jen rozšiřuje o specifika projektu. Šablona `sablony/CLAUDE.md`, Řád §3b.

## Proč

Adam chce mít jedno místo na poznámky v každém projektu, které čte on i Claude Code, a které mohou mířit
i do jiných projektů. A chce, aby všechny instance Claude Code v ekosystému pracovaly podle stejného základu,
který se jen rozšíří pro konkrétní projekt — bez opisování pravidel do každého `CLAUDE.md`.

## Co má udělat který projekt

### Domov (až po F2, spolu s V0001)
- [ ] Založit `docs/POZNAMKY_A_PRO_CLAUDE_CODE.md` podle šablony.
- [ ] Na začátek `CLAUDE.md` přidat `@docs/ekosystem/CLAUDE_ZAKLAD.md`; z `CLAUDE.md` vyškrtat, co základ
      už říká (jak pracovat, git, zálohy, dokumentace obecně); co Domov dělá jinak, uvést ve „Výjimkách ze základu".
- [ ] Potvrdit v profilu `V0003: provedeno`.

### Edo
- [ ] Totéž (cesta k vývěsce podle toho, kam ji Edo stáhne, např. `dokumenty/ekosystem/`). Edo má vlastní
      „Co NIKDY nedělat" (např. necommitovat — git řeší Adam): to jsou **výjimky ze základu**, zapsat je tam.
- [ ] Potvrdit v profilu `V0003: provedeno`.

## Potvrzení

Projekt zapíše do hlavičky `docs/PROFIL.md`: `vyhlasky: { V0003: precteno }`, po provedení `provedeno`.
