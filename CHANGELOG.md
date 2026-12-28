---
type: document
schema_version: 1
kind: changelog
project: laborator
version: null
updated: 2026-12-28
status: active
superseded_by: null
ustava: 0.8.0
---

# Changelog

*Append-only, nejnovější nahoře. [Keep a Changelog](https://keepachangelog.com/cs/), [semver](https://semver.org/lang/cs/).
Pod 1.0 smí breaking změna přijít i v minor verzi, ale vždy je označená **BREAKING** (Ústava §7).*

## [Unreleased]

### Přidáno
- Sdílený nástroj `nastroje/nahled.mjs` (`npm run nahled`, schválil Adam, Antigravity, Gemini, vysoké úsilí, 2026-12-28) pro spouštění dočasných lokálních náhledových serverů dostupných přes LAN i Tailscale všem sessions: čistý Node ESM bez závislostí, read-only statická složka (`--slozka`) i vlastní příkaz (`--prikaz` s `HOST`/`PORT` a `{HOST}`/`{PORT}`), automatické přidělování portů `4400–4499`, sdílený registr `~/.ekosystem/nahledy/`, TTL auto-vypnutí, ochrana cizích náhledů a testy `testy/nahled.test.mjs` (`npm test` 36/36); nabídnuto Knihovně do vývěsky.
- Samostatný webový ES modul mapy prvního města pro `adel-4x` (`M-0e4c4b4503cb`, schválil Adam, Antigravity, Gemini, vysoké úsilí, 2026-12-28): `platno/mapa/mapa.mjs` (`mountMap(element, onSelect) -> render(view)` bez závislostí a bez herní logiky, pevné souřadnice `0–100`, vyměnitelné schematické ikony a motivy pro `mine`/`forge`/`farm`/`housing`/`warehouse` + `heroAt`, čitelný most, přerušená trasa, paralelní spoje, pan/pinch-to-zoom, `cs`/`en`), živá ukázka `platno/mapa/ukazka.html` (servírovaná i na `/mapa/` v `platno/server.mjs`) a testy `testy/mapa.test.mjs` (`npm test` 31/31).
- Zkušební nasazení chatu v Domov Admin pro Antigravity (`M-936890b39cc4`, schválil Adam, Antigravity, Gemini, vysoké úsilí, 2026-12-27): stažena vývěska Knihovny `3e780e5` (100 souborů ověřeno proti `MANIFEST.json`), spuštěn `nainstaluj-chat.mjs --agent agy` a přidán `.agents/hooks.json` (připraveno na restart session a zkoušku 7 bodů z `docs/ekosystem/CHAT_V_PROJEKTU.md`).
- L2 Kroky B1–B4 — Offline spouštěč prompt-grafu + znalosti za 0 Kč (Antigravity, Gemini, vysoké úsilí, 2026-12-27):
  - `engine/bezec.mjs` + `testy/bezec.test.mjs`: offline DAG spouštěč nad `graph` v1 (paralelní `prompt` větve, `deterministic`, `join`, obnovitelná lidská brána `human_gate`, `output`, trajektorie).
  - `engine/poskytovatele.mjs` + `testy/poskytovatele.test.mjs`: šev poskytovatelů s deterministickým offline fake poskytovatelem, nahráváním/přehráváním, tvrdým stropem volání/tokenů (`obalStropem`) a kanonickými záznamy `llm_usage` v2 ověřenými proti schématu ekosystému.
  - `znalosti/znalosti.mjs` (`npm run znalosti`) + `testy/znalosti_nastroj.test.mjs`: striktně append-only zapisovač, čtečka, validátor a vyhledávač pro `lab_finding` v1 (`znalosti.jsonl`, odvozování platnosti přes `supersedes`/`retraction`).
  - `platno/server.mjs` (`POST /api/run`, `POST /api/run/resume`) + `platno/web/` + `testy/server.test.mjs`: živé offline spouštění grafů z plátna, stavové odznaky na uzlech, lišta schválení/zamítnutí lidské brány a výstup s tokeny v inspektoru.
- Návrh chatu z Domov Admin pro Antigravity (`agy`) v Linuxu `docs/NAVRH_CHATU.md` a oddíl „Výběr“ (top 3 změny konzole po srovnání všech tří návrhů) v `docs/NAVRH_KONZOLE_DOMOVA.md` 0.1.1 (úkol `M-30ffa56a6e15`, Antigravity, Gemini, vysoké úsilí, 2026-12-27); ověřeno nad kopií vlastního záznamu `laborator-agy` proti lokální napodobenině HTTPS serveru, výsledek poslán Domovu i Knihovně.
- Nezávislý rozbor a návrhy pro konzoli Domova `docs/NAVRH_KONZOLE_DOMOVA.md` (úkol `M-328ab34edad7`, Antigravity, Gemini, vysoké úsilí, 2026-12-27): pohled z kódu Domova (`745276d`) a živé session `laborator-agy` (chyby `inputBox()`/`type_message()` u `agy`, O(N²) v `RemoteHelper._data()`, chybějící `leaveCopyMode()` v `sendText()`, stránkování historie přes `#{history_size}`, read-only náhled bez souboje rozlišení, vyhledávání v historii, telemetrie) + srovnání s `oko/docs/NAVRH_KONZOLE.md`; výsledek poslán zprávou Domovu.
- L1 CLI validátor a deterministický simulátor `platno/over-graf.mjs` (`npm run over-graf`, Gemini, Antigravity, vysoké úsilí, 2026-12-26) + testy `testy/over_graf.test.mjs`, sdílený validátor pro `platno/server.mjs`.
- L1 Krok A4 (Gemini, Antigravity, vysoké úsilí, 2026-12-26): lokální server `platno/server.mjs` (`npm run platno`) a interaktivní webové plátno `platno/web/` (sdílené `/jadro.mjs`, živé ladění fyziky, editor uzlů a vztahů, přepínač ukázek a předvoleb, ověřený import/export JSON `graph` v1) + integrační testy `testy/server.test.mjs`.
- L1 Krok A3 (Gemini, Antigravity, vysoké úsilí, 2026-12-26): adaptér `platno/adaptery/vztahy_ekosystemu.mjs` (reálná data `vztahy.json` → `graph` v1), ukázkové grafy `platno/ukazky/laborator_prompty.json` a `adel_vztahy.json`, registr `platno/ukazky/index.mjs` a testy `testy/ukazky.test.mjs`.
- L1 Krok A2 (Gemini, Antigravity, vysoké úsilí, 2026-12-26): deterministické fyzikální jádro `platno/jadro.mjs` (bez vnějších závislostí, všechny režimy plochy, ohraničení, síly hran a export `graph` v1) a jednotkové testy `testy/jadro.test.mjs`.
- L1 Krok A1 (Gemini, Antigravity, vysoké úsilí, 2026-12-26): návrh `docs/PLATNO_GRAFU_NAVRH.md`, schéma `schema/graph.v1.schema.json` (kandidát Ústavy `graph` v1 pro sdílené plátno volných a silových grafů — Laboratoř, `adel-4x`, Domov Admin) a testy `testy/graph.test.mjs`.

### Změněno
- Vývěska Knihovny aktualizována na `9588065` (`M-f7808d130443`, schválil Adam, Antigravity, Gemini, vysoké úsilí, 2026-12-28): 100 souborů ověřeno proti `MANIFEST.json` (`domov-chat.mjs` s `force_ask` při nevyřízeném dotazu pro `agy`, `CHAT_V_PROJEKTU.md` 0.1.3), připraveno k restartu session a opakování bodů 6 a 7 zkoušky chatu.
- Živá zkouška chatu v Domov Admin pro Antigravity (`M-936890b39cc4`, Antigravity, Gemini, vysoké úsilí, 2026-12-27): projity všechny 7 bodů (1–5 prošly s nálezem ke `skipped`, 6 neprošel kvůli `ask` vs. `force_ask`, 7 částečně — po `Esc` další zpráva neprobudila session přes tmux), výsledky odeslány Knihovně (`M-0ce50c1c4829`) a Domovu (`M-af5a54c0853f`); zároveň Adam živě ověřil opravy plátna L1 i offline spouštěč prompt-grafů L2 v prohlížeči/mobilu.
- Oprava artefaktů (stop předchozích snímků) v `platno/web/app.js` na Android Chrome (Antigravity, Gemini, vysoké úsilí, 2026-12-27): podle Adamových screenshotů z NAS `vykresli()` vždy maže celý fyzický buffer `canvas.width × canvas.height` v identitě a znovu nastavuje `dpr` transformaci, plus přibylo překreslení při `visibilitychange`, `pageshow` a `visualViewport.resize`.
- Dotykový výběr ve webovém plátně `platno/web/app.js` (Antigravity, Gemini, vysoké úsilí, 2026-12-27): výběr a zvýraznění uzlu/hrany se spouští až při čistém klepnutí (`pointerup` bez pohybu a bez `pinch`), takže posun plochy ani přibližování dvěma prsty nechtěně nevybírají ani neztlumují graf.
- Webové plátno `platno/web/` a kandidát `graph` v1 (Antigravity, Gemini, vysoké úsilí, 2026-12-27): po vzoru Domov `GraphView` přidáno zvýraznění vybraného uzlu/hrany a přímých sousedů se ztlumením zbytku a skrytím cizích popisků, přidáno vyhledávání uzlů/vztahů bez diakritiky (`#in-search` + Enter vycentruje), opraven dynamický počet vazeb ekosystému (`Všech 59 vazeb`), doplněn křížový test kompatibility s grafem fóra Domova v `testy/graph.test.mjs` (shoda schémat ověřena bajt po bajtu) a zapsána druhá instance Domova do `docs/USTAVA_KANDIDATI.md` a `docs/PROFIL.md`.
- Vývěska Knihovny aktualizována na `43d2ae1` a provedena povinná vyhláška V0024 — Ústava ekosystému v0.8 (Antigravity, Gemini, vysoké úsilí, 2026-12-27): 96 souborů ověřeno proti `MANIFEST.json`; aktualizovány odkazy na Ústavu v0.8 (`CLAUDE.md`, `docs/PROFIL.md`, `docs/ARCHITEKTURA.md`, `docs/STAV.md`), převzata šablona `AGENTS.md` 0.1.1 (§3 pravidlo pro zprávy od `adam`), obnoven skill `zpravy` (`nainstaluj-zpravy.mjs --id laborator-gemini-thinkcentre`), zapsáno známé riziko k §6.2 bodům 5–6 do `docs/ARCHITEKTURA.md` a `docs/STAV.md`, a V0024 potvrzena v `docs/PROFIL.md`.
- Vývěska Knihovny aktualizována na `40a41ea` a potvrzena vyhláška V0023 (Antigravity, Gemini, vysoké úsilí, 2026-12-27): 87 souborů ověřeno proti `MANIFEST.json` (staženo novým skriptem přímo z NAS přes SSH); `zpravy.mjs` a `nastenka.mjs` rozpoznávají projekty s pomlčkou ve jménu podle `data/projekty.json`, V0023 zapsána jako `provedeno` v `docs/PROFIL.md`.
- Vývěska Knihovny aktualizována na `39baf2f` (Antigravity, Gemini, vysoké úsilí, 2026-12-27): 86 souborů ověřeno proti `MANIFEST.json`; opravený `stahni-vyvesku.sh` (NAS/SSH), `--id` v `nainstaluj-zpravy.mjs`, `UVEDENI_AGENTA.md` 0.1.1, aktuální data ekosystému (59 vazeb ve `vztahy.json`, stav projektů z 27. 12.); vyhlášky zůstávají na V0022 (všechny potvrzené v `docs/PROFIL.md`).
- Webové plátno `platno/web/` (Antigravity, Gemini, vysoké úsilí, 2026-12-27): stavový banner přesunut jako plovoucí nad plátno (viditelný i při sbaleném panelu na mobilu), editor vztahů zachovává a zpřístupňuje `min_distance`/`max_distance`, ukládání konceptu do `localStorage` při všech úpravách, přidání/smazání uzlu či vztahu neresetuje kameru, přepnutí mezi režimy `force`/`free` dosazuje odpovídající výchozí gravitaci a tlumení.
- Webové plátno `platno/web/` a ukázka `adel_vztahy.json` (Gemini, Antigravity, vysoké úsilí, 2026-12-26): doplněna směrovaná dodávka `flow/capacity` na dotaz `adel-4x` (`M-5cadeec6b9a4`), rychlá lišta vybraného prvku na mobilu (`📌 Zamknout`, `✎ Upravit`), `localStorage` auto-save s tlačítkem `↺ Obnovit`; srovnány `README.md` a `docs/LABORATOR_NAVRH.md` §5.
- Mobilní zobrazení plátna `platno/web/` (Gemini, Antigravity, vysoké úsilí, 2026-12-26): na úzkém displeji začínají panel i rozbalovací lišta sbalené, přidáno `✕ Zavřít`, plovoucí tlačítka (`▶/⏸`, `+`, `−`, `◎`), dvouprstý pinch-to-zoom a oprava CSS `[hidden]` a přetékání polí.
- `CLAUDE.md` 0.2.0 a `docs/PROFIL.md` (Gemini, Antigravity, vysoké úsilí, 2026-12-26): přechod z L0 do L1, doplněna role aktivní pomoci projektům a aktuální stav ThinkCentra.
- Uvedení agenta Gemini (Antigravity, vysoké úsilí) na ThinkCentru (2026-12-26): stažena vývěska Knihovny (`5467046`), provedeny a v `docs/PROFIL.md` potvrzeny vyhlášky V0018–V0022 (`AGENTS.md` podle šablony 0.1.0, `GEMINI.md`, hooky `.claude/settings.json` s čerstvostí kopie a cestami od kořene projektu), opraveno odtajnění Adel v `docs/KONTEXT_NAVRH.md` a `docs/LABORATOR_NAVRH.md`, doplněn stav stroje ThinkCentre do `docs/ARCHITEKTURA.md`.

### Přidáno
- `AGENTS.md` a `GEMINI.md`: pokyny pro agenty mimo Claude Code (Codex, Gemini), kteří tu poběží jako sessions z konzole HOMIXu (Adam 2026-12-19); ruční náhrada hooků (strážce, nástěnka a zprávy s vlastním `--id`).
- L0: originály laboratoře převzaty z Knihovny (harness dekompozice, `lab_finding` v1, znalosti, návrhy laboratoře a kontextu), testy `npm test`.
- Založení projektu (2026-12-19, Knihovna na pokyn Adama): povinné minimum dokumentace, vývěska, strážce záloh a zprávy, záloha na NAS.
