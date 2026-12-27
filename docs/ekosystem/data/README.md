---
type: document
schema_version: 1
kind: readme
project: knihovna
version: null
updated: 2026-12-20
status: active
superseded_by: null
ustava: 0.7.0
tags: [dokumentace, synchronizace, oko]
---

# Výdej dat Knihovny

*Co Knihovna ví o ekosystému, jako data ke čtení (Adam schválil 2026-10-23, kandidát Ústavy K31). První konzument je appka
Domova (zobrazení Knihovny), pak OKO a semínko (`ekosystem/SEMINKO_NAVRH.md`).*

**Generuje se** (`node synchronizace/vydej.mjs`, celý řetěz `npm run obnov`) — **needitovat ručně**. Každý soubor nese
`type` a `schema_version`; schéma je v `schema/<type>.v1.schema.json`, test v `npm test` ověřuje data i otisky.

| Soubor | `type` | Obsah | Zdroj v Knihovně |
|---|---|---|---|
| `INDEX.json` | `library_index` | seznam souborů, tvary, počty položek, sha256 | výdej |
| `stav.json` | `ecosystem_status` | projekty: stav, verze, poslední commit, deskriptor, Ústava, nepotvrzené vyhlášky, problémy | `synchronizace/kontrola_projektu.json` |
| `vyhlasky.json` | `notices` | vyhlášky: číslo, název, závaznost, komu, kdy | hlavičky `vyveska/vyhlasky/` |
| `katalog.json` | `catalog` | položky katalogu po skupinách: druh, zralost, kde, vazba | `vyveska/KATALOG_EKOSYSTEMU.md` (Přehled) |
| `kandidati.json` | `constitution_candidates` | kandidáti Ústavy: číslo, název, odkud, stav, třídění, svazek | `ekosystem/USTAVA_KANDIDATI.md` (Přehled) |
| `vztahy.json` | `relations` | vztahy mezi projekty po úrovních (ruční + z vazeb) | `ekosystem/VZTAHY.jsonl` + Kartotéka |
| `kartoteka.json` | `kartoteka` **v2** | lístky dokumentů: **stálé číslo lístku** `L-nnnnn` (`id`), otisk obsahu (`content_id`), projekt, místo, jméno, přípona, velikost, datum změny, **druh** (`kind`, odkud `kind_from`), **kategorie** (`category`) a **práce** (`work`: pracovní / reference / archiv; 2026-12-20), stav, čím nahrazen (i jako lístek), verze, štítky, počty odkazů ven a sem, místa kopií | `kartoteka/rejstrik.jsonl`, `kartoteka/listky.jsonl` |
| `projekt_dokumenty.json` | `project_documents` | **dokumenty na stránce projektu** (2026-12-20): pro každý projekt lístky v rolích `ecosystem` (vývěska; vyhlášky jen adresátům), `own` (vlastní, bez kopie vývěsky), `assigned` (přiřazené ručně nebo štítkem projektu, s důvodem `why`), u každého druh, kategorie, práce, stav, datum | Kartotéka + `kartoteka/prirazeni.jsonl` + `synchronizace/projekty.json` |
| `projekty.json` | `project_registry` | projekty: id, jméno, stav, štítek, repa, **kde leží** (stroj = id z `console_config` Domova, absolutní cesta), co z repa smí ukázat appka (`include` / `exclude` / `top`) | `synchronizace/projekty.json` |

## Pravidla

- **Jen ke čtení.** Konzument data nemění; chybu nebo potřebu hlásí Knihovně (profil „Pro Knihovnu", přímá zpráva).
- **Nic soukromého:** v `kartoteka.json` jen dokumenty se soukromím `plne` (od 2026-12-26 včetně Adel), nikde text dokumentů ani tajemství.
- **Balík Čítárny je mimo vývěsku** (`kartoteka/vydej/`: `oddily.json` = obsah dokumentů, `vazby.json` = odkazy, `stitky.json` = slovník štítků, `druhy.json` = slovník druhů a kategorií v pořadí; stejný `INDEX.json` se
  `schema/`), ať si ho projekty se stažením vývěsky netahají. Bere ho Domov z repa Knihovny (`ekosystem/CITARNA_NAVRH.md`).
- **Nová verze tvaru = nové schéma vedle starého** (`kartoteka.v1` zůstává ve `schema/`); konzument ověřuje podle `type` + `schema_version`.
- **Živé věci sem nepatří:** nástěnka práce se čte přímo (NAS `X:/pracovni/nastenka/`, zrcadlo na Pi).
- **Jak se k datům dostat:** se staženou vývěskou (`docs/ekosystem/data/`), nebo čtením repa Knihovny na NAS
  (`X:/zalohy/git/knihovna.git`, složka `vyveska/data/`). Čerstvost = poslední commit Knihovny.
- Pole jsou anglicky (hranice ekosystému je anglicky), hodnoty z dokumentů zůstávají česky.
