---
type: document
schema_version: 1
kind: postup
project: knihovna
version: 0.1.0
updated: 2026-12-27
status: draft
superseded_by: null
ustava: 0.8.0
---

# Chat se session v Domov Admin

*Adam vidí zprávy session v telefonu, odpovídá na ně a povoluje příkazy (konzole, ⋮ → Jen zprávy). **Zatím zkouška** v adel-4x (Codex) a Laboratoři
(Antigravity). Ostatní projekty počkají na vyhlášku. Chat a skripty vyvíjí Domov, vývěska je rozesílá.*

## Zapnout

1. Stáhni vývěsku a z kořene projektu spusť: `node docs/ekosystem/nastroje/nainstaluj-chat.mjs --agent claude` (nebo `codex`, `agy`).
2. Commitni soubor, který příkaz vypsal.
3. Adam spustí session znovu ze spouštěče v Domov Admin. V Codexu jednou potvrdí důvěru hookům.

Session musí běžet v tmuxu a stroj musí mít připojení k Domovu (`~/.config/domov/`). Když chybí, příkaz to řekne.

**Vypnout:** stejný příkaz s `--vypni` a session spustit znovu.

## Co odchází

Jen text, který napíše člověk nebo agent. Výpisy příkazů a přemýšlení ne. U žádosti o povolení odejde i příkaz nebo úprava, o kterou jde.
**Tajemství do rozhovoru nepiš.** Zpráva z appky je pokyn na běžnou práci, nevratné věci potvrzuje Adam zvlášť (Ústava §6.2).

## Zkouška s Adamem na telefonu

| # | Co | Má se stát |
|---|---|---|
| 1 | Adam něco napíše v konzoli | zpráva i odpověď jsou v Jen zprávy, každá jednou |
| 2 | Adam píše z telefonu, když agent stojí | agent odpoví |
| 3 | Adam píše z telefonu, když agent pracuje | agent zprávu dostane při dalším kroku nebo na konci |
| 4 | V konzoli je rozepsaný text a Adam píše z telefonu | appka odmítne, nic se nesmíchá |
| 5 | Neškodný příkaz, který chce povolení: jednou povolit, jednou odmítnout | platí volba z telefonu |
| 6 | Stejný příkaz bez odpovědi | nejdéle po minutě se agent zeptá v konzoli (Claude Code se ptá v konzoli hned) |
| 7 | Esc v konzoli, zatímco čeká zpráva z telefonu | agent zůstane stát |

Výsledek pošli Domovu i Knihovně: která čísla prošla, která ne a co se stalo. Co nešlo zkusit, napiš taky.

## Changelog

### 0.1.0 — 2026-12-27
- První verze pro zkoušku, podle postupu 23 Domova.
