---
type: document
schema_version: 1
kind: jiny
project: knihovna
version: null
updated: 2026-12-27
status: active
superseded_by: null
ustava: 0.8.0
---

# Vývěska Knihovny

*Co Knihovna vystavuje všem projektům ekosystému. Projekty si ji berou (pull-first), nikdo ji v projektech needituje.*
*Pravidla: `RAD_DOKUMENTACE.md` §5.*

| Soubor | Co to je | Stav |
|---|---|---|
| `USTAVA_EKOSYSTEMU.md` | aktuální **schválená** Ústava ekosystému | v0.8 (`ustava/v0.8.0`) |
| `USTAVA_CHANGELOG.md` | historie změn Ústavy (jen přibývá) | v0.2–v0.8 |
| `STAV_EKOSYSTEMU_Z_KNIHOVNY.md` | poslední stav celého systému — čistý pohled | revize 6, 2026-10-22 |
| `SYNC_BODY_A_RIZIKA.md` | registr synchronizačních bodů a rizik (primární) | 2026-10-22 |
| `HISTORIE_STAVU_EKOSYSTEMU.md` | historie revizí stavu ekosystému (jen přibývá) | revize 1–6 |
| `KATALOG_EKOSYSTEMU.md` | **co se v ekosystému používá a odkud to brát** (tvary, vzory, moduly, nástroje, postupy) | 2026-10-22 |
| `RAD_DOKUMENTACE.md` | jak projekty zapisují dokumenty a jak komunikují s Knihovnou | 0.3.1 |
| `CLAUDE_ZAKLAD.md` | společný základ pro Claude Code; projektový `CLAUDE.md` ho importuje | 0.2.14 |
| `ULOZ_SESSION.md` | **ulož session**: postup pro všechny agenty (pokyn z appky, značka `ULOŽENO` / `NEULOŽENO`), V0018 | 0.1.0 |
| `UVEDENI_AGENTA.md` | **uvedení agenta do projektu**: první kroky pro Codex, Gemini a další | 0.1.0 |
| `CHAT_V_PROJEKTU.md` | **chat se session v Domov Admin**: zapnutí, vypnutí a zkouška (zatím jen adel-4x a Laboratoř) | 0.1.0, návrh |
| `vyhlasky/` | oběžníky Knihovny (append-only, číslované) | V0001–V0024 |
| `sablony/` | šablony základních dokumentů (včetně `CLAUDE.md`, `AGENTS.md` pro ostatní agenty (V0021) a poznámek Adama) | k řádu 0.3.1 |
| `common/` | **JSON Schema kanonických tvarů Ústavy** (Ústava ve spustitelné podobě) | `common/v0.8.0` |
| `schema/` | JSON Schema hlavičky dokumentu (kopie, originál v `common/`) | `document.v1` |
| `nastroje/` | skripty pro projekty: stažení vývěsky, **nástěnka práce** (`nastenka.mjs`, V0013), **zprávy** (`zpravy.mjs`, `nainstaluj-zpravy.mjs`, šablona skillu, V0014; zprávy za běhu a pojistky, V0016; originál nástěnky a zpráv na Pi, V0017), **strážce záloh** (`strazce-zaloh.mjs`, pravidla `strazce-zaloh.json`, `nainstaluj-strazce.mjs`, V0015), **prostor** (`prostor.mjs`: půjčení výkonu stroje, originál u Domova, V0019), **čerstvost kopie** (`cerstvost.mjs`: na začátku session dotáhne čistou kopii z GitHubu, instaluje `nainstaluj-zpravy.mjs`, V0020), **chat** (`domov-chat.mjs`, `domov-upozorni.mjs`: kopie z Domova `9b3eaa7`, zapíná `nainstaluj-chat.mjs`; zkouška) | |
| `data/` | **výdej dat Knihovny** (stav, vyhlášky, katalog, kandidáti, vztahy, kartotéka) jako JSON se schématy; generuje `synchronizace/vydej.mjs` | `INDEX.json` |
| `OCHRANA_ZALOH.md` | **ochrana záloh před agenty**: tři vrstvy (strážce, zálohy se brání samy, neměnné snímky NAS) | 0.1.0 |
| `MANIFEST.json` | soubory vývěsky s hashi; generuje `synchronizace/manifest.sh`, ručně se needituje | |

**Projekt si vývěsku stáhne** (Git Bash na minipc, bash na Dellu):

```
bash vyveska/nastroje/stahni-vyvesku.sh <repo-knihovny> docs/ekosystem
```

`<repo-knihovny>` je `X:/zalohy/git/knihovna.git` (minipc) nebo GitHub `git@github.com:Alfonc-project/knihovna.git`.
Skript ověří hashe proti manifestu; pak vývěsku commitnout.
