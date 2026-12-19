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
number: V0002
issued: 2026-10-22
severity: informace
applies_to: [edo, domov]
deadline: null
relates_to: dokument/rad-dokumentace/v0.1.0
---

# V0002 — Řád dokumentace 0.1.0 schválen; Domov provede V0001 po F2

## Co se mění

1. **Řád dokumentace a komunikace 0.1.0 je schválený** (Adam, 2026-10-22) a platí:
   `vyveska/RAD_DOKUMENTACE.md`, značka `dokument/rad-dokumentace/v0.1.0`. Ve V0001 byl uveden jako návrh.
2. **Domov provede kroky V0001 až po dokončení fáze F2** (rozhodnutí Adama). Do té doby Domov
   pokračuje v F2 beze změny; Knihovna vede Domov ve stavu ekosystému jako „V0001 odloženo do konce F2".
3. Pro Eda se nic nemění: V0001 zůstává doporučením.

## Proč

Aby projekty věděly, že formát hlavičky, povinné minimum a profil už nejsou návrh a dají se zavádět.
Odklad u Domova chrání rozpracovanou fázi F2 (pravidlo „jeden rozdělaný krok naráz").

## Co má udělat který projekt

### Domov
- [ ] Nic do konce F2. Po F2 provést V0001 a potvrdit v profilu `V0001: provedeno`, `V0002: precteno`.

### Edo
- [ ] Při provádění V0001 potvrdit v profilu i `V0002: precteno`.

## Potvrzení

Projekt zapíše do hlavičky `docs/PROFIL.md`: `vyhlasky: { V0002: precteno }`.
