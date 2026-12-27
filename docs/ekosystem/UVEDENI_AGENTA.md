---
type: document
schema_version: 1
kind: postup
project: knihovna
version: 0.1.1
updated: 2026-12-26
status: active
superseded_by: null
ustava: 0.7.0
---

# Uvedení agenta do projektu

*Pro Codex, Gemini (Antigravity) a další, když v projektu začínají poprvé. Adam 2026-12-26: „prostě je uvést do ekosystému“ a ladit za běhu.*

Jsi **stálá session tohoto projektu** v ekosystému projektů, které spolu mluví přes společné dokumenty, nástěnku a zprávy. Tvůj projekt je složka,
ve které běžíš. Rozhoduje Adam, mluví česky. Udělej kroky popořadě a na konci počkej na Adama.

## 1. Srovnej kopii

1. `git status -sb` a `git fetch --all`. Rozdělané cizí soubory nebo rozejitá větev: zastav se a řekni to Adamovi.
2. Stáhni vývěsku. `<repo>` je v Linuxu na ThinkCentru `/mnt/nas/zalohy/git/knihovna.git`, na minipc `X:/zalohy/git/knihovna.git`:
   `bash docs/ekosystem/nastroje/stahni-vyvesku.sh <repo> docs/ekosystem`
   Když skončí na „dubious ownership“ nebo „unadvertised object“, má projekt starší skript: spusť novější z kopie Knihovny vedle projektu
   (`../knihovna/vyveska/nastroje/stahni-vyvesku.sh`, stejné parametry). Nastavení gitu kvůli tomu neměň.
3. Od téhle chvíle platí strážce: před každým příkazem, který není jen čtení, `node docs/ekosystem/nastroje/strazce-zaloh.mjs over "<příkaz>"`.
   Codex v sandboxu bude na síť (fetch, NAS, zprávy, nástěnka) potřebovat Adamovo povolení, řekni si o něj rovnou.

## 2. Přečti celé, ne jen nadpisy

`docs/ekosystem/sablony/AGENTS.md` · `docs/ekosystem/CLAUDE_ZAKLAD.md` · `CLAUDE.md` · `docs/STAV.md` · poslední záznam `docs/DENIK.md` ·
`docs/POZNAMKY_A_PRO_CLAUDE_CODE.md` · `docs/PROFIL.md` · vyhlášky, které profil ještě nepotvrdil.

## 3. Ohlas se

Id: `<projekt>-<agent>-<stroj>`, např. `adel-4x-codex-thinkcentre`. Potom podle tabulky v §3 šablony: zprávy, nástěnka, zápis na nástěnku.

## 4. Zaveď se v projektu

- `AGENTS.md` podle šablony; vlastní věci starého souboru patří do §5. Gemini navíc `GEMINI.md` s jednou větou „Pokyny jsou v `AGENTS.md`, přečti ho celý
  a řiď se jím.“
- Vyhlášky: udělej, co projektu ukládají (`nainstaluj-zpravy.mjs` spouštěj se svým `--id`), a potvrď je v hlavičce `docs/PROFIL.md`. Co udělat nejde, nech nepotvrzené a řekni proč.
- Deník, stav, changelog (kdo práci dělal: agent, model, úsilí). Commit a push na všechny remoty, které existují.

## 5. Řekni Adamovi, nejvýš na jednu obrazovku

1. Co je projekt a v jaké je fázi, jednou větou.
2. Co jsi zavedl a co se nepovedlo.
3. **Nejvýš tři další kroky** ve fázi projektu, první doporuč. Ptej se, jen když to dokumenty nerozhodují.
4. Čeho sis všiml a nikdo se neptal.

**Pak počkej.** Obsah projektu zatím neměň.

## 6. Napiš Knihovně, co drhlo

`node docs/ekosystem/nastroje/zpravy.mjs posli --komu knihovna "…" --id <id>`: co bylo nejasné nebo zbytečné, který příkaz neprošel a proč, na co ses musel
ptát. Krátce a konkrétně, podle toho se pravidla upraví.

## Changelog

### 0.1.1 — 2026-12-26
- Podle prvních dvou uvedení: starší stahovací skript, strážce hned po stažení, povolení sítě pro Codex, `--id` při instalaci zpráv.

### 0.1.0 — 2026-12-26
- První verze, pro Codex v adel-4x a Gemini v Laboratoři.
