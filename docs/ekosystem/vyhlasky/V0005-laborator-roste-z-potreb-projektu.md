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
number: V0005
issued: 2026-10-22
severity: informace
applies_to: [edo, domov]
deadline: null
relates_to: dokument/claude-zaklad/v0.2.1
---

# V0005 — Oprava V0004: laboratoř roste z potřeb projektů; „Proč a jak pracujeme"

## Co se mění

1. **Oprava bodu 2 vyhlášky V0004.** Správně: výzkum (Teorie informačního pole) je samostatný projekt, který
   laboratoř **využívá** — stejně jako Edo, Domov/OKO a budoucí agenti. Laboratoř je **sada nástrojů a technik**
   a **projekty ji svými potřebami nutí růst**. (V0004 chybně uvedla, že vylepšování laboratoře pro výzkumný
   cíl je práce výzkumu.)
2. **`CLAUDE_ZAKLAD.md` 0.2.1:** §8 se jmenuje **„Proč a jak pracujeme"** a má nový princip
   **„Nástroje rostou z potřeb, ne dopředu"**.

## Proč

Aby bylo jasné, kudy do laboratoře teče práce: od projektů. Když projekt potřebuje něco umět, řekne to —
laboratoř to vyvine jako obecný nástroj nebo techniku, kterou pak mohou použít všichni.

## Co má udělat který projekt

- [ ] Potřebu, kterou by měla řešit laboratoř (měření, zpracování, spolehlivost LLM, prompt), zapsat do
      `docs/PROFIL.md` v sekci „Nabízí / potřebuje" (nebo do poznámek s „Pro: knihovna").
- Jinak nic — nová verze základu přijde se stažením vývěsky. Domov po F2.

## Potvrzení

`vyhlasky: { V0005: precteno }` v hlavičce `docs/PROFIL.md`.
