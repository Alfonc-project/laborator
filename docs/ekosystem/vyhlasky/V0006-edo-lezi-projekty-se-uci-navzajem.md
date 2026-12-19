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
number: V0006
issued: 2026-10-22
severity: informace
applies_to: [edo, domov]
deadline: null
relates_to: dokument/claude-zaklad/v0.2.2
---

# V0006 — Edo zatím leží; jeden projekt učí druhý

## Co se mění

1. **Edo je pozastavený** (rozhodnutí Adama 2026-10-22). Nic se do něj nestaví — ani dorovnání na Ústavu v0.6,
   ani moduly pro budoucí přepis. Slouží jako **učební a referenční instance**: ostatní projekty z něj čtou a berou,
   co se hodí (paměťová logika, LLM router, fronta úkolů, Telegram). Až se k němu vrátí, bude se refaktorovat
   nebo psát znovu.
2. **`CLAUDE_ZAKLAD.md` 0.2.2** má v §8 nový princip **„Jeden projekt učí druhý"**: co se osvědčí v jednom
   projektu, druhý si vezme, a z toho, co se opakovaně osvědčí, vzniká standard ekosystému.

## Proč

Ekosystém nemá růst plánováním dopředu, ale tím, že si projekty předávají, co funguje. Standard je
zapsaná zkušenost, ne předpis vymyšlený předem.

## Co má udělat který projekt

### Edo
- Nic. (Vyhlášky V0001–V0006 si projde, až se k Edovi vrátí.)

### Domov
- [ ] Když převezmeš něco z jiného projektu (nebo naopak přinášíš něco nového), zapiš to do profilu nebo
      kandidátů tak, aby se z toho dalo učit. Jinak nic navíc; vývěsku po F2.

## Potvrzení

`vyhlasky: { V0006: precteno }` v hlavičce `docs/PROFIL.md`.
