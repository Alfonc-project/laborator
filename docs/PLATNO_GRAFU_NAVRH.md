---
type: document
schema_version: 1
kind: navrh
project: laborator
version: 0.1.0
updated: 2026-12-26
status: active
superseded_by: null
ustava: 0.7.0
tags: [laborator, graf, platno, adel-4x, domov]
---

# Sdílené plátno volných a silových grafů — návrh (L1)

*Podnět a schválení Adama 2026-12-26 (zprávy `M-feb4d51bee16`, `M-5541d712b13e` a rozhovor v Laboratoři). Navazuje na
`docs/LABORATOR_NAVRH.md` §3 („Plátno s prompty (graf)“).*

## 1. Proč a pro koho (synergie tří projektů)

Jeden datový tvar grafu a jedno zobrazení volných objektů se vztahy poslouží všem třem projektům:

| Projekt | Co jsou uzly (dlaždice / tlačítka / objekty) | Co jsou vztahy (čáry a síly) |
|---|---|---|
| **Laboratoř** | kroky promptů, čekání a sloučení, zpracování bez LLM, zastavení pro člověka | předání výsledku, čekání na větve, pořadí toku (později spouštění přes řadič) |
| **`adel-4x`** | místa, aktéři (rody, postavy, instituce, bohové), artefakty, události, zboží | důvěra (přitahuje), křivdy a rivalita (odpuzuje), obchod + napětí zároveň, vazby na mapě i v příbězích |
| **Domov Admin / OKO** | projekty, stroje, služby, dokumenty Kartotéky, dlaždice příkazů | závislosti, výdej dat, souvislosti dokumentů (`vztahy.json`, Kartotéka) |

## 2. Co už v ekosystému existuje a proč to nestačí

- **Domov `domov_vzhled/canvas_grid.dart` (`personal_layout` v3):** mřížková plocha pro dlaždice a panely tlačítek. Neumí volnou polohu mimo mřížku, hrany vztahů ani silové uspořádání.
- **Knihovna `relations` v1 (`docs/ekosystem/data/vztahy.json`):** seznam vazeb mezi projekty bez modelu uzlů, poloh, sil a zobrazovače. Použijeme ho jako první reálný zdroj dat.
- **Laboratoř `dekompozice/`:** stromový rozklad bez obecného grafu, bez fyziky a bez UI.

## 3. Architektura ve třech oddělených vrstvách

Aby stejný základ fungoval na webu (ThinkCentre + mobil v síti) a dal se později přenést do Flutteru (Domov Admin) i C#/Godotu (`adel-4x`):

1. **Datový tvar `graph` v1** (`schema/graph.v1.schema.json`) — samopopisný JSON (`type: "graph"`, `schema_version: 1`).
   - **Uzly:** `id`, `label`, `kind`, volitelně `pos`, `vel`, `pinned` (kotva na ploše), `mass`, `radius`, `charge` (vlastní násobič globálního odpuzování/přitahování), `group`, `style`, `ref` (odkaz do ekosystému), `data`.
   - **Vztahy (hrany):** `id`, `from`, `to`, `directed`, `kind`, `label`, `forces` (`attract`, `repel`, `ideal_distance`, `stiffness`, `min_distance`, `max_distance`, `asymmetric`), `style`, `data`. Mezi stejnými dvěma uzly může vést libovolný počet hran (např. obchod přitahuje a křivda současně odpuzuje).
   - **Plocha (`layout`) a předvolby (`presets`):**
     - `mode: "pinned"` — uzly zamknuté na zadaných souřadnicích;
     - `mode: "force"` — hledání rovnovážných stavů přitahování a odpuzování (zamknuté uzly zůstávají jako kotvy);
     - `mode: "free"` — volný pohyb v prostoru podle definovaných sil a rychlostí (nízké tlumení, volitelné ohraničení `bounds`: `none | contain | bounce | wrap`);
     - `mode: "random"` — deterministický náhodný rozptyl podle `seed`.
     - `presets` — pojmenovaná přepínatelná nastavení plochy a fyziky přímo v datech grafu.
2. **Čisté deterministické jádro** (`platno/jadro.mjs`, bez UI a bez cizích závislostí):
   - stejný `seed` a vstup dávají vždy shodný výsledek;
   - `step(stav, dt)` pro živou animaci i `settle(stav)` pro výpočet rovnováhy s metrikou energie a stropem kroků;
   - srozumitelná matematika snadno přenositelná do Dartu i C#.
3. **Tenké webové plátno** (`platno/server.mjs` + `platno/web/`):
   - čisté HTML/JS + Canvas servírované lokálně z Node (bez těžkého build řetězce);
   - přepínání režimů, předvoleb a tří reálných ukázek (ekosystém z `vztahy.json`, řetězec promptů Laboratoře, síť světa Adel);
   - tahání a zamykání uzlů, přidávání/úprava uzlů a vztahů, živé ladění všech parametrů fyziky, import/export JSON `graph` v1.

## 4. Stav: hotovo vs. navrženo

| Krok | Co | Stav |
|---|---|---|
| **A1** | Návrh, schéma `schema/graph.v1.schema.json`, kandidát Ústavy, testy schématu (`testy/graph.test.mjs`) | **hotovo** (2026-12-26) |
| **A2** | Deterministické fyzikální jádro `platno/jadro.mjs` + testy (`testy/jadro.test.mjs`) | **hotovo** (2026-12-26) |
| **A3** | Adaptér `vztahy.json` → `graph` v1 + ukázky Laboratoře a `adel-4x` + testy (`testy/ukazky.test.mjs`) | **hotovo** (2026-12-26) |
| **A4** | Lokální webové plátno `platno/server.mjs` + `platno/web/` + testy (`testy/server.test.mjs`) | **hotovo** (2026-12-26) |
| **A5** | Oznámení `adel-4x` a `domov`; první pokus lore Adel → `graph` v1 a zápis `lab_finding` | další volitelný krok (čeká na Adama) |

## Changelog

### 0.1.0 — 2026-12-26
- První návrh sdíleného plátna volných a silových grafů (Krok A1, schválil Adam 2026-12-26).
