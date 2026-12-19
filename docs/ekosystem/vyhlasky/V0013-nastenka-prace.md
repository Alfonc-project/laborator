---
type: document
schema_version: 1
kind: vyhlaska
project: knihovna
version: null
updated: 2026-10-23
status: active
superseded_by: null
ustava: 0.7.0
number: V0013
issued: 2026-10-23
severity: doporuceni
applies_to: [domov, edo]
deadline: null
relates_to: K27
---

# V0013 — Nástěnka práce: sessions se hlásí, co dělají

## Co se mění

1. **`CLAUDE_ZAKLAD.md` 0.2.7** — nový §7a a §2 bod 6: každá session Claude Code v ekosystému **zapisuje na nástěnku
   práce**, co dělá, jaký krok má rozdělaný, na co sahá a co potřebuje, a **čte**, co dělají ostatní.
2. **Nástroj `nastroje/nastenka.mjs`** ve vývěsce (Node, bez závislostí). Po stažení vývěsky leží v
   `docs/ekosystem/nastroje/nastenka.mjs`.
3. Kde nástěnka je: originál na NAS `X:/pracovni/nastenka/`, zrcadlo na Pi `~/nastenka/` (Adam: „i na serveru,
   kdyby NAS vypadl"). Každá session píše **jen svůj** záznam `<projekt>-<stroj>`. Tvar `nastenka_zaznam` v1 je
   kandidát Ústavy K27 — mimo git, živý stav jako health.

## Proč

Adam 2026-10-23: sessions mají synchronizovat činnost přes společný záznam, ne jen přes něj — víc sessions pracuje
zároveň (Knihovna, Domov na minipc, Domov na Dellu). Nástěnka ukáže, kdo co dělá, a předejde dvěma zásahům do
téhož (stroj, NAS, vývěska).

## Co má udělat který projekt

### Domov — hned po stažení vývěsky (nebo už teď přes `../knihovna/synchronizace/nastenka.mjs` na minipc)
- [ ] Zapisovat na nástěnku podle `CLAUDE_ZAKLAD.md` §7a (na začátku session, při novém kroku, při čekání a na konci).
- [ ] Session na **Dellu** (bez NAS): zapisovat aspoň zrcadlo přes `ssh pi5`, pokud z Dellu jde; jinak to říct Adamovi.
      Trvalé řešení: připojení přes **Domov API** (sessions jako agenti s tokenem a relací `session` v1, K28) —
      jen v plánu Domova, nic nestavět bez Adama (`docs/PRO_OKO.md` §18 v Knihovně).
- [ ] Potvrdit v profilu `V0013: provedeno` (až profil vznikne po F2; do té doby řádek v deníku).

### Edo — po obnovení
- [ ] Totéž (session na Dellu).

## Potvrzení

`vyhlasky: { V0013: precteno }` v hlavičce `docs/PROFIL.md`.
