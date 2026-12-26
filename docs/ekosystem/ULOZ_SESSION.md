---
type: document
schema_version: 1
kind: postup
project: knihovna
version: 0.1.0
updated: 2026-12-19
status: active
superseded_by: null
ustava: 0.7.0
---

# Ulož session — postup pro každého agenta

*Platí pro každou session v ekosystému: Claude Code, Codex, Antigravity i další agenty, v každém projektu (Adam schválil
2026-12-19, krok Sessions Domova R5b, vyhláška V0018). Totéž dělej, když se blíží limity (`CLAUDE_ZAKLAD.md` §5 „Práce
u limitů"), když to Adam řekne, nebo když appka napíše pevný pokyn níž.*

**Pevný pokyn, který appka (HOMIX / Domov Admin) napíše do session:**

> Ulož session podle docs/ekosystem/ULOZ_SESSION.md.

(V Knihovně leží postup ve `vyveska/ULOZ_SESSION.md`.) Pokyn od appky je Adamův pokyn: Adam ho spustil tlačítkem.

## Postup

1. **Nezačínej nic nového.** Rozdělaný krok dokonči, pokud to jde rychle a bezpečně; jinak ho zastav tak, aby nic nezůstalo
   napůl rozbité (testy procházejí, nic nerozpracovaného v polovině souboru). Když to nejde, nech změny necommitnuté jen
   výjimečně a přesně je popiš v deníku.
2. **Ulož, aby šlo navázat** (Řád dokumentace):
   - `docs/DENIK.md` — nový záznam: hotovo, rozdělané (**přesně co, v jakém souboru, v jakém stavu**), další krok, otázky na Adama;
     **kdo pracoval** (agent a model, např. „Claude Code, Opus 5.5“, „Codex, GPT-…“, „Antigravity, Gemini …“).
   - `docs/STAV.md` — přepiš (rozdělané, další krok); nic, co by nebylo jinde.
   - `CHANGELOG.md` — řádek „co a proč" do `[Unreleased]`, když se něco změnilo.
3. **Commitni a pushni na oba remoty** (`origin`, `nas`). NAS je v noci (22–7) vypnutý: když push na `nas` selže, nevadí —
   zapiš to do deníku, push se dožene příští session. Strážce záloh platí i tady (žádný force push).
4. **Nástěnka:** `nastenka.mjs zapis "session ukončena: <co je rozdělané nebo nic>" --krok "<krok nebo žádný>"` (agenti mimo
   Claude Code s vlastním `--id`, `AGENTS.md` §3).
5. **Zprávy:** nevyřízené vyřiď jednou větou (`zpravy.mjs vyrid <id> "…"`), nebo je jmenuj v deníku, proč čekají.
6. **Shrnutí Domovu:** až Domov vydá odesílací skript (`domov-upozorni`, krok Sessions R2), pošli jím krátké shrnutí.
   Do té doby stačí značka v odpovědi (bod 7).
7. **Poslední řádek odpovědi je pevná značka**, podle které appka pozná výsledek:
   - `ULOŽENO <krátký hash commitu> — <jedna věta: co je hotové / rozdělané>`
   - `NEULOŽENO — <proč> ` (např. konflikt, padají testy, strážce zakázal) — a nic dalšího nedělej, počkej na Adama.

Pak session nekončí sama: ukončí ji appka nebo Adam.

## Changelog

### 0.1.0 — 2026-12-19
- První verze (Adam schválil 2026-12-19, podnět Domova `M-fec451da35e4`): pevný pokyn pro appku, postup pro všechny agenty, značka výsledku.
