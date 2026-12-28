---
type: document
schema_version: 1
kind: denik
project: laborator
version: null
updated: 2026-12-28
status: active
superseded_by: null
ustava: 0.8.0
---

# Deník práce

*Append-only, nejnovější nahoře. Jeden záznam = jedna session (nebo uzavřený úsek práce).*
*Aktuální snímek je v `docs/STAV.md`; tady je historie, jak se k němu došlo.*

---

## 2026-12-28 — Mapa města verze 2 pro `adel-4x` (`M-643e23a206e3`)

**Kdo pracoval:** Antigravity, Gemini, vysoké úsilí, session `laborator-gemini-thinkcentre` (ThinkCentre Linux).
**Hotovo:**
- Na zadání `adel-4x` (`M-643e23a206e3`, schválil Adam) rozšířen samostatný ES modul `platno/mapa/mapa.mjs` o nativní podporu verze 2 (při zachování 100 % zpětné kompatibility s verzí 1):
  - `areas`: 4 druhy oblastí (`civil`, `industrial`, `field`, `mining`) kreslené jako obecný `<path class="adel-map-area-shape">` přes `areaOutlinePath()` (připravené na budoucí náhradu mnohoúhelníkem `area.polygon`), ohlídání okrajů u `x=0/100`, `y=0/100`, volné (`null`), rozestavěné (`"building"`) i obsazené sloty budov (`mine`, `forge`, `farm`, `mill`, `housing`) a medailon hrdiny (`hero: true`).
  - `junctions`: kompaktní křižovatky bez popisku s velkou dotykovou zónou pro výběr na telefonu.
  - `roads`: dvě úrovně (`main` širší než `side`), jasné rozlišení volné, plné (`flow >= capacity`), přerušené (`open: false`, s mostem a `✕`) a plánované (`planned: true`), korektní zobrazení `flow: null` (`·/kapacita`), štítky cest v horní vrstvě posunuté blíž ke křižovatce a souběžné cesty jako oddělené oblouky.
  - Do obou vyměnitelných motivů (`DEFAULT_THEME` i `SCHEMATIC_THEME`) doplněna ikona `mill`, značka `"building"`, palety zón, křižovatek a stavů cest; `onSelect(id)`, `setTheme`, pan/pinch-to-zoom, klávesnice a `cs`/`en` zachovány.
- Aktualizována živá ukázka `platno/mapa/ukazka.html` o výchozí scénář Živé město v2 podle `adel-4x/data/living.json` (plus stávající v1 scénáře).
- Rozšířeny testy `testy/mapa.test.mjs` o kompletní kontroly v2 (oblasti, okraje, polygon hook, sloty, křižovatky, obě úrovně a stavy cest, `onSelect`, výměna motivu).
- Ověřeno: `node --check platno/mapa/mapa.mjs`, `npm test` **38/38**, `node znalosti/znalosti.mjs over`.
- Zpráva s novým commitem odeslána do `adel-4x` (úkol `M-643e23a206e3` vyřízen).
**Rozhodnuto:** Adam schválil rozšíření modulu mapy na verzi 2.
**Rozdělané:** úkol `M-f7808d130443` (opakování bodů 6 a 7 chatu po restartu session) zůstává odložený dle dřívějšího pokynu Adama.
**Další krok:** vyčkat na převzetí mapy v2 a zpětnou vazbu z `adel-4x`, případně se vrátit ke zkoušce chatu (`M-f7808d130443`) nebo výběru fáze L3.
**Otázky na Adama:** —

---

## 2026-12-28 — Sdílený nástroj `nastroje/nahled.mjs` pro dočasné náhledové servery (LAN + Tailscale)

**Kdo pracoval:** Antigravity, Gemini, vysoké úsilí, session `laborator-gemini-thinkcentre` (ThinkCentre Linux).
**Hotovo:**
- Na pokyn Adama postaven čistý Node ESM nástroj bez závislostí `nastroje/nahled.mjs` (`npm run nahled`):
  - Příkazy `spust` (`--slozka` pro vestavěný read-only statický HTTP server, nebo `--prikaz` pro vlastní server s `HOST`/`PORT` a šablonou `{HOST}`/`{PORT}`), `seznam`, `zastav` (včetně `--vse` a ochrany cizího projektu bez `--vynutit`), `log` a `adresy` (vše s podporou `--json`).
  - Automatické zjištění LAN a Tailscale IPv4 přes `os.networkInterfaces()` (bez externích nástrojů, filtruje `docker0`/virtuální adaptéry), volba `--jen vse|lan|tailscale|local`, automatické přidělování volných portů `4400–4499`, sdílený registr na stroji `~/.ekosystem/nahledy/` (přepisovatelný `EKOSYSTEM_NAHLEDY_DIR`), automatický TTL watchdog (výchozí 120 min, max 480 min) a readiness check před návratem.
- Přidány testy `testy/nahled.test.mjs` (detekce adres, path-traversal ochrana `403`, živý statický i příkazový náhled, ochrana cizího projektu, úklid mrtvých záznamů).
- Ověřeno: `node --check nastroje/nahled.mjs`, `npm test` **36/36**, a živá zkouška CLI na `platno/mapa/` (`LAN HTTP 200` na `192.168.0.108:4400`, `Tailscale HTTP 200` na `100.100.253.67:4400`, `seznam`, `log`, `zastav` a čistý úklid registru).
- Zapsáno do `docs/PROFIL.md` („Nabízí“ + „Pro Knihovnu“); odeslána nabídka Knihovně k zařazení do vývěsky a oznámení `adel-4x`.
**Rozhodnuto (Adam 2026-12-28):** mít jednoduchý společný systém pro spouštění lokálních náhledových serverů přes LAN i Tailscale pro všechny sessions.
**Rozdělané:** úkol `M-f7808d130443` (opakování bodů 6 a 7 chatu po restartu session) zůstává odložený dle pokynu Adama.
**Další krok:** vyčkat na případnou další práci pro `adel-4x` / zpětnou vazbu k `nahled.mjs` z Knihovny, nebo se vrátit ke zkoušce chatu (`M-f7808d130443`) či výběru fáze L3.
**Otázky na Adama:** —

---

## 2026-12-28 — Modul mapy prvního města pro `adel-4x` (`M-0e4c4b4503cb`)

**Kdo pracoval:** Antigravity, Gemini, vysoké úsilí, session `laborator-gemini-thinkcentre` (ThinkCentre Linux).
**Hotovo:**
- Na zadání `adel-4x` (`M-0e4c4b4503cb`, schválil Adam) postaven čistý samostatný ES modul bez závislostí `platno/mapa/mapa.mjs`:
  - Export `mountMap(element, onSelect, options?)` vrací funkci `render(view)` (s volitelným `render.setTheme(theme)`, `render.resetCamera()` a `render.destroy()`), `DEFAULT_THEME`, `SCHEMATIC_THEME`, `mergeTheme`, `normalizeView`, `buildMapMarkup`.
  - Plně dodržuje kontrakt `view = { lang: "cs"|"en", sites: [{ id, kind, x, y, label }], links: [{ id, from, to, open, capacity, flow }], selected, heroAt }` bez herní logiky a beze změny vstupu.
  - Vykresluje v SVG: pevné souřadnice `0–100`, vyměnitelné schematické ikony a barvy pro všech 5 druhů (`mine`, `forge`, `farm`, `housing`, `warehouse`) + zřetelný odznak hrdiny (`heroAt`), směrové spoje se štítkem `flow/capacity`, oddělené oblouky pro souběžné spoje (most + objížďka), čitelný most s řekou a zřetelně přerušenou trasu (`open: false`), pan/zoom/pinch-to-zoom, klávesnici a čistý dotykový výběr až na `pointerup`.
- Přidána živá ukázka `platno/mapa/ukazka.html` (dvouzlový scénář z `PRVNI_MESTO.md` i celé první město s mostem a objížďkou, porucha mostu, přesun hrdiny, `cs`/`en`, přepnutí motivu) a statické cesty `/mapa` → `/mapa/` a `/mapa/mapa.mjs` v `platno/server.mjs`.
- Přidány testy `testy/mapa.test.mjs` (geometrie, paralelní spoje, SVG výstup, `cs`/`en`, escapování, `mountMap` + opakovaný `render` + `onSelect` + tah bez falešného výběru + výměna stylu + HTTP test serveru).
- Ověřeno: `node --check platno/mapa/mapa.mjs`, `npm test` 31/31, `node znalosti/znalosti.mjs over`.
- Zpráva s cestami, výsledky testů a volitelnými možnostmi rozhraní odeslána do `adel-4x` (úkol `M-0e4c4b4503cb` vyřízen).
**Rozhodnuto (Adam 2026-12-28):** zkouška chatu (`M-f7808d130443`) zatím odložena, přednost má součinnost s `adel-4x` na prvním městě; plán modulu mapy schválen.
**Rozdělané:** úkol `M-f7808d130443` (opakování bodů 6 a 7 chatu po restartu session) zůstává záměrně odložený dle pokynu Adama.
**Další krok:** vyčkat na případnou zpětnou vazbu z `adel-4x` po převzetí modulu, nebo se vrátit ke zkoušce chatu (`M-f7808d130443`) či výběru fáze L3.
**Otázky na Adama:** —

---

## 2026-12-28 — Stažení vývěsky `9588065` pro opakování zkoušky chatu (`M-f7808d130443`)

**Kdo pracoval:** Antigravity, Gemini, vysoké úsilí, session `laborator-gemini-thinkcentre` (ThinkCentre Linux).
**Hotovo:**
- Po potvrzení Adama stažena vývěska Knihovny `9588065` přímo z `ssh://pi5/mnt/nas/zalohy/git/knihovna.git` (100 souborů ověřeno proti `MANIFEST.json`, commit `a484acd`), obsahuje opravený `docs/ekosystem/nastroje/domov-chat.mjs` (`force_ask` při vypršení bez odpovědi pro `agy`) a `docs/ekosystem/CHAT_V_PROJEKTU.md` 0.1.3.
- Zkontrolováno `.agents/hooks.json` (`timeout: 75` u `PreToolUse` zůstává správně, reinstalace hooků není potřeba).
- Ověřeno `npm test` (27/27).
**Rozhodnuto:** Adam potvrdil vyřízení prvního kroku `M-f7808d130443` (stažení vývěsky a příprava na restart session).
**Rozdělané:**
- Úkol `M-f7808d130443` záměrně zůstává nevyřízený, dokud po novém spuštění session neprojdeme body 6 a 7 zkoušky chatu a nepošleme výsledek Domovu i Knihovně.
- V repozitáři není žádná necommitnutá změna.
**Další krok:** po novém spuštění session v Domov Admin zopakovat body 6 a 7 z `docs/ekosystem/CHAT_V_PROJEKTU.md`, poslat výsledek Domovu i Knihovně a vyřídit `M-f7808d130443`.
**Otázky na Adama:** —

---

## 2026-12-27 — Živá zkouška chatu v Domov Admin (7 bodů, `M-936890b39cc4`) a živé ověření plátna + L2

**Kdo pracoval:** Antigravity, Gemini, vysoké úsilí, session `laborator-gemini-thinkcentre` (ThinkCentre Linux).
**Hotovo:**
- Provedena živá zkouška 7 bodů chatu v Domov Admin pro `agy` (`docs/ekosystem/CHAT_V_PROJEKTU.md`, vývěska `3e780e5`, `.agents/hooks.json`):
  - Body **1–5 prošly** (nález u bodu 3: při odpovědi `skipped` z Domova se `agy` v konzoli samo ptá na povolení bez zobrazení či upozornění v telefonu).
  - Bod **6 neprošel**: příkaz bez odpovědi v telefonu se po ~60 s spustil sám s `exit 0` bez dotazu v konzoli, protože Adam měl dříve povolené příkazy pro celou konverzaci a `domov-chat.mjs` vrací `{"decision": "ask"}` (respektuje cache) místo `{"decision": "force_ask"}`.
  - Bod **7 částečně / chyba po `Esc`**: po `Esc` u zprávy z telefonu agent zůstal stát, ale další zpráva z telefonu už stojící session přes tmux neprobudila — zůstala ve frontě a dorazila až přes `Stop` hook po ručním probuzení v konzoli (`Esc` přímo uprostřed běžícího nástroje nezkoušeno).
- Výsledek odeslán Knihovně (`M-0ce50c1c4829`, úkol `M-936890b39cc4` vyřízen) a Domovu (`M-af5a54c0853f`).
- Ověřeno `npm test` (27/27), `python3 dekompozice/laborator_dekompozice.py`, `npm run over-graf -- platno/ukazky/adel_vztahy.json --usad` a `node znalosti/znalosti.mjs over`.
- Spuštěn lokální server plátna (`HOST=0.0.0.0 npm run platno`, HTTP 200 na `/` i `/api/examples`); Adam živě vyzkoušel opravy plátna L1 i offline spouštěč prompt-grafů L2 v prohlížeči/mobilu — funguje a dává smysl.
**Rozhodnuto (Adam 2026-12-27):**
- Automatizované spouštění prompt-grafů nepůjde přes osobní předplatné coding agentů (riziko porušení podmínek), ale přes předplacené API (Adam zkontroluje případný kredit u DeepSeek) nebo lokální AI.
- Další ladění plátna počká po více zkušenostech; `adel-4x` teď řeší základní vizi a pomoc Laboratoře zatím nepotřebuje.
**Rozdělané:**
- Žádná nedokončená úprava kódu; lokální server plátna na portu `4310` čistě vypnut.
- Ve schránce čeká nová zpráva `M-f7808d130443` od `knihovna-minipc` (záměrně nevyřízená, „při příští práci po potvrzení Adama“): Domov opravil obě závady chatu (vývěska `9588065`), při příští práci po potvrzení Adama stáhnout vývěsku, commitnout a po novém spuštění session zopakovat body 6 a 7 z `docs/ekosystem/CHAT_V_PROJEKTU.md`.
**Další krok:** při příští práci po potvrzení Adama vyřídit `M-f7808d130443` (vývěska `9588065` + opakování bodů 6 a 7 chatu); pak Adam zkontroluje kredit u DeepSeek (nebo lokální AI) a schválí směr pro fázi L3 nebo další doladění plátna.
**Otázky na Adama:** —

---

## 2026-12-27 — Zkušební nasazení chatu v Domov Admin pro Antigravity (`M-936890b39cc4`) a uložení session

**Kdo pracoval:** Antigravity, Gemini, vysoké úsilí, session `laborator-gemini-thinkcentre` (ThinkCentre Linux).
**Hotovo:**
- Na pokyn Knihovny `M-936890b39cc4` (Adam schválil nasazení přímo v rozhovoru) stažena vývěska Knihovny `3e780e5` (100 souborů ověřeno proti `MANIFEST.json`, commit `e55a3c9`).
- Spuštěn `node docs/ekosystem/nastroje/nainstaluj-chat.mjs --agent agy`, vytvořeno a commitnuto `.agents/hooks.json` (`PreInvocation`, `Stop`, `PreToolUse`, commit `17aa973`); potvrzeno, že připojení stroje k Domovu (`~/.config/domov/`) je nastavené.
- Čistě ukončen zkušební lokální server plátna na portu `4310` před restartem session; ověřeno `npm test` 27/27.
**Rozhodnuto:** Adam schválil zkušební nasazení chatu a restart session pro ověření 7 bodů.
**Rozdělané:**
- Zpráva `M-936890b39cc4` (označena jako přečtená, záměrně nevyřízená): čeká na restart session `laborator-agy` ze spouštěče v Domov Admin a projití 7 testovacích bodů z `docs/ekosystem/CHAT_V_PROJEKTU.md`; po testu poslat výsledek Domovu i Knihovně a zprávu vyřídit.
- V repozitáři není žádná nedokončená změna ani rozpracovaný soubor.
**Další krok:** po restartu session projít s Adamem 7 bodů zkoušky chatu, poslat výsledek Domovu i Knihovně (`M-936890b39cc4`) a pak se vrátit k plátnu a L2 (`HOST=0.0.0.0 npm run platno`).
**Otázky na Adama:** —

---

## 2026-12-27 — Vyhlášky V0023–V0024, návrh chatu/konzole Domova, mobilní opravy L1 a celá fáze L2 (B1–B4)

**Kdo pracoval:** Antigravity, Gemini, vysoké úsilí, session `laborator-gemini-thinkcentre` (ThinkCentre Linux).
**Hotovo:**
- Stažena vývěska Knihovny (`43d2ae1`), provedeny a v `docs/PROFIL.md` potvrzeny vyhlášky V0023 a V0024 (Ústava v0.8, `AGENTS.md` 0.1.1, obnoven skill `zpravy`, zapsáno známé riziko k §6.2 bodům 5–6).
- Vyřízeny úkoly pro Domov a Knihovnu (`M-328ab34edad7`, `M-30ffa56a6e15`): sepsány `docs/NAVRH_KONZOLE_DOMOVA.md` 0.1.1 (včetně oddílu Výběr) a `docs/NAVRH_CHATU.md` (empiricky ověřeno na kopii reálného `transcript.jsonl` proti lokálnímu HTTPS serveru), výsledek poslán Domovu i Knihovně (`M-eeaa53607b20`).
- Doladění L1 plátna (`platno/web/`): plovoucí `#status-banner`, dosah sil `min/max_distance`, auto-save, zvýraznění sousedů po vzoru Domov `GraphView`, vyhledávání bez diakritiky, ověřená bajtová shoda `graph` v1 s Domovem, oprava dotykového výběru (až při čistém `pointerup` bez pohybu/pinche) a oprava rozmazaných stop na Android Chrome (podle Adamových screenshotů z NAS: reset transformace do identity a mazání celého fyzického `canvas.width × canvas.height` + listenery `visibilitychange`/`pageshow`/`visualViewport`).
- **Dokončena fáze L2 (Kroky B1–B4, 0 Kč, bez placených API):**
  - B1: `engine/bezec.mjs` + `testy/bezec.test.mjs` (DAG, paralelní větve, `deterministic`, `join`, obnovitelná `human_gate`, `output`, trajektorie).
  - B2: `engine/poskytovatele.mjs` + `testy/poskytovatele.test.mjs` (fake poskytovatel, record/replay, tvrdý strop volání/tokenů, kanonické `llm_usage` v2 ověřené schématem).
  - B3: `znalosti/znalosti.mjs` + `testy/znalosti_nastroj.test.mjs` (`npm run znalosti`: append-only zápis `lab_finding` v1, odvozování platnosti přes `supersedes`/`retraction`; reálný `znalosti.jsonl` zůstal prázdný).
  - B4: `platno/server.mjs` (`POST /api/run`, `/api/run/resume`) + `platno/web/` (živé offline spuštění grafu na plátně, stavové odznaky uzlů, schválení/zamítnutí `human_gate`, výstup a tokeny v inspektoru) + `testy/server.test.mjs`.
- Ověřeno: `npm test` 27/27, `node --check platno/server.mjs`, `node --check platno/web/app.js`, `node znalosti/znalosti.mjs over`, živý HTTP test serveru na `:4310`.
**Rozhodnuto:** Adam schválil celou fázi L2 (B1–B4, offline za 0 Kč) a ponechání `width`/`height` z Domova zatím v `data`.
**Rozdělané:** běží živý server plátna (`HOST=0.0.0.0 npm run platno`) pro Adamovu zkoušku na mobilu.
**Další krok:** po Adamově kontrole v prohlížeči/mobilu vybrat směr další fáze (např. reálný lokální/API experiment nebo zadání pro `adel-4x`).
**Otázky na Adama:** —

---

## 2026-12-26 — L1 spolupráce s `adel-4x`, CLI validátor `over-graf.mjs` a ergonomie plátna

**Kdo pracoval:** Gemini (Antigravity, vysoké úsilí), session `laborator-gemini-thinkcentre` (ThinkCentre Linux).
**Hotovo:**
- Odeslána zpráva `adel-4x` (`M-15131f341be0`) o první verzi plátna; na dotaz `adel-4x` (`M-5cadeec6b9a4`) doplněna směrovaná dodávka `e-dodavka-zeleza` s `data: { resource, capacity, flow }` a `forces: {}` do `platno/ukazky/adel_vztahy.json` + test, a sladěna hranice (toky počítá `adel-engine`, `graph` v1 je pohled, plátno rozmisťuje uzly; odpověď `M-9fa12a9af89a`). Vyřízena odpověď Knihovny `M-de2848eb1266`.
- Srovnán `README.md` (doplněno plátno grafů) a `docs/LABORATOR_NAVRH.md` 0.3.2 §5 (stav ThinkCentra dle `M-1a07e9df659c` a `M-68a4a8fbab70`).
- Přidán CLI validátor a deterministický simulátor `platno/over-graf.mjs` (`npm run over-graf`) se sdílenou validací pro `platno/server.mjs` a testy `testy/over_graf.test.mjs`.
- Do webového plátna `platno/web/` přidána rychlá lišta výběru pro mobil (`📌 Zamknout`, `✎ Upravit`, zobrazení `flow/capacity` u dodávek) a automatické ukládání rozpracovaných úprav do `localStorage` s tlačítkem `↺ Obnovit`.
- Ověřeno: `npm test` 18/18, CLI `npm run over-graf -- platno/ukazky/adel_vztahy.json --usad`, kontrola syntaxe `platno/web/app.js`, běžící server na portu 4310 podává aktualizované soubory.
**Rozhodnuto:** `adel-4x` + Laboratoř: `graph` v1 funguje jako pohled na herní stav (toky a pravidla počítá `adel-engine`, fyzika plátna jen rozmisťuje uzly).
**Rozdělané:** nic (session čistě uzavřena 2026-12-26; zkušební server na `:4310` zastaven, zítra se spustí přes `HOST=0.0.0.0 npm run platno`; ve schránce 0 nevyřízených zpráv).
**Další krok:** zítra projít plátno hlouběji s Adamem, zapracovat scénář od `adel-4x` a poslat odkaz i Domovu (Krok A5).
**Otázky na Adama:** —

---

## 2026-12-26 — L1 oprava mobilního zobrazení plátna

**Kdo pracoval:** Gemini (Antigravity, vysoké úsilí), session `laborator-gemini-thinkcentre` (ThinkCentre Linux).
**Hotovo:**
- Podle Adamova screenshotu z mobilu (`/mnt/nas/pracovni/Screenshot_20261226-201948.jpg`) opraveno mobilní zobrazení v `platno/web/`:
  - na displejích `<= 820px` začínají pravý panel i rozbalovací horní lišta sbalené, takže graf zabírá skoro celý displej;
  - doplněna tlačítka `⚙ Lišta`, `☰ Panel`, `✕ Zavřít` v hlavičce panelu, klepnutí na plátno na mobilu panel samo sbalí;
  - přidán plovoucí panel rychlých tlačítek (`▶/⏸`, `+`, `−`, `◎`) a dvouprstý pinch-to-zoom;
  - opraven CSS konflikt s `[hidden]` (`!important`) a přetékání polí `Ukázka` / `Seed` (`minmax(0, 1fr)`, `min-width: 0`).
- Ověřeno: `npm test` 15/15, kontrola syntaxe `platno/web/app.js`, živý server na `192.168.0.108:4310` i `100.100.253.67:4310` servíruje novou verzi (HTTP 200).
**Rozhodnuto:** —
**Rozdělané:** běží zkušební server plátna na portu 4310, čeká se na další zkoušku Adama na mobilu.
**Další krok:** vyzkoušet mobilní pohled, případně zařadit stálou službu nebo Krok A5 (`adel-4x`, `domov`).
**Otázky na Adama:** —

---

## 2026-12-26 — L1 Krok A4: tenké lokální webové plátno (`platno/server.mjs` + `platno/web/`)

**Kdo pracoval:** Gemini (Antigravity, vysoké úsilí), session `laborator-gemini-thinkcentre` (ThinkCentre Linux).
**Hotovo:**
- Postaven lokální HTTP server `platno/server.mjs` (`npm run platno`, port `4310`, volitelně `HOST=0.0.0.0` pro mobil v síti) se statickým servírováním webu i sdíleného jádra `/jadro.mjs`, endpointy `/api/examples`, `/api/examples/:key` (včetně `?grouped=0` pro všech 58 vazeb ekosystému) a `/api/validate` (serverová validace `graph` v1 přes Ajv + integrita odkazů).
- Postaveno čisté interaktivní rozhraní `platno/web/` (`index.html`, `style.css`, `app.js`): Canvas s podporou myši i dotyku (táhnutí uzlů, dvojklik = zamknutí/odemknutí kotvy, posun a zoom), vykreslování oblouků pro více paralelních hran najednou, přepínač tří ukázek a předvoleb, režimy `force | pinned | free | random`, živé posuvníky fyziky, přidávání/úprava/mazání uzlů a vztahů (včetně `attract`, `repel`, `ideal_distance`, `stiffness`, `asymmetric`) a ověřený import/export JSON `graph` v1.
- Přidány integrační testy `testy/server.test.mjs`; ověřeno `npm test` 15/15 a kontrola syntaxe `platno/web/app.js`.
**Rozhodnuto:** — (dokončení schváleného plánu A1–A4).
**Rozdělané:** nic (Kroky A1–A4 fáze L1 hotové; čeká se na živou zkoušku Adama a případné předání odkazu do `adel-4x` a `domov`).
**Další krok:** Adam si plátno vyzkouší (`npm run platno` nebo `HOST=0.0.0.0 npm run platno`), případně pošleme zprávu `adel-4x` a `domov` (A5) a vybereme další směr (první srovnávací pokus lore Adel → `graph` v1 a `lab_finding`, nebo další díl Laboratoře).
**Otázky na Adama:** —

---

## 2026-12-26 — L1 Krok A3: adaptér `vztahy.json` a tři reálné ukázky

**Kdo pracoval:** Gemini (Antigravity, vysoké úsilí), session `laborator-gemini-thinkcentre` (ThinkCentre Linux).
**Hotovo:**
- Napsán čistý adaptér `platno/adaptery/vztahy_ekosystemu.mjs` (převod 58 reálných vazeb z `docs/ekosystem/data/vztahy.json` na `graph` v1, podpora seskupení párů i plného režimu a filtru `jenAktivni`).
- Přidány ukázky `platno/ukazky/laborator_prompty.json` (řetězec promptů s větvením, validací, sloučením a lidskou bránou) a `platno/ukazky/adel_vztahy.json` (zamknutá místa + volní aktéři/artefakt s duálním přitahováním a odpuzováním) a katalog `platno/ukazky/index.mjs`.
- Přidány testy `testy/ukazky.test.mjs`: ověřeno `npm test` 14/14 (všechny 3 ukázky i 58vazbový výstup procházejí schématem, deterministicky se usadí v `jadro.mjs` a exportují platný `graph` v1).
**Rozhodnuto:** — (v rámci schváleného plánu L1).
**Rozdělané:** nic (Krok A3 uzavřen).
**Další krok:** Krok A4 — tenké lokální webové plátno (`platno/server.mjs` + `platno/web/`).
**Otázky na Adama:** —

---

## 2026-12-26 — L1 Krok A2: deterministické fyzikální jádro `platno/jadro.mjs`

**Kdo pracoval:** Gemini (Antigravity, vysoké úsilí), session `laborator-gemini-thinkcentre` (ThinkCentre Linux).
**Hotovo:**
- Napsáno čisté deterministické jádro `platno/jadro.mjs` bez vnějších závislostí (Mulberry32 PRNG, režimy `pinned | force | free | random`, ohraničení `none | contain | bounce | wrap`, globální odpuzování s `charge`/`repulsion_max_distance`, kolize uzlů, gravitace, síly hran `attract`/`repel`/`ideal_distance`+`stiffness`/`min_distance`/`max_distance`/`asymmetric`, více paralelních hran, přepínání předvoleb `presets` a validní export zpět do `graph` v1).
- Přidány jednotkové testy `testy/jadro.test.mjs` (determinismus, zamknuté kotvy, přitahování/odpuzování/rovnovážná vzdálenost, duální a asymetrické hrany, `bounce`/`wrap`, usazení u stěn `contain`, validita exportu). Při ověřování test odhalil předčasné zastavení v úvrati kmitu pružiny (nulová rychlost při nenulové síle) — opraveno kontrolou kinetické energie i efektivní zbytkové síly.
- Ověřeno: `npm test` 12/12.
**Rozhodnuto:** — (v rámci schváleného plánu L1).
**Rozdělané:** nic (Krok A2 uzavřen).
**Další krok:** Krok A3 — adaptér `vztahy.json` → `graph` v1 + ukázkové grafy Laboratoře a `adel-4x` + testy.
**Otázky na Adama:** —

---

## 2026-12-26 — L0→L1 Krok A1: návrh a schéma `graph` v1 (sdílené plátno volných grafů)

**Kdo pracoval:** Gemini (Antigravity, vysoké úsilí), session `laborator-gemini-thinkcentre` (ThinkCentre Linux).
**Hotovo:**
- Projit `KATALOG_EKOSYSTEMU.md`, `adel-4x` (`docs/STAV.md`, `docs/ZIVOST_SVETA.md`, `principy a architektura`), `domov` (`docs/ARCHITEKTURA.md` — `domov_vzhled/canvas_grid.dart`) a `docs/ekosystem/data/vztahy.json`; sepsán a Adamem schválen plán A1–A4.
- Vytvořen návrh `docs/PLATNO_GRAFU_NAVRH.md` 0.1.0, schéma `schema/graph.v1.schema.json` (uzly s polohou/rychlostí/zámkem/hmotností/nábojem/odkazem, hrany s přitahováním/odpuzováním/rovnovážnou vzdáleností/dosahem/asymetrií, režimy `pinned | force | free | random`, `bounds`, `presets`), zápis kandidáta `graph` v1 v `docs/USTAVA_KANDIDATI.md` a testy `testy/graph.test.mjs`.
- Srovnán `CLAUDE.md` 0.2.0 (aktivní pomoc projektům v §1, ThinkCentre v §3, přechod na fázi **L1** v §5) a `docs/PROFIL.md` (`candidates: [graph/1]`).
- Ověřeno: `npm test` (6/6), `python3 dekompozice/laborator_dekompozice.py` (deterministické).
**Rozhodnuto (Adam 2026-12-26):**
- První stavba Laboratoře = směr A (sdílené plátno volných a silových grafů, plán A1–A4) v synergii s `adel-4x` a Domov Admin; chování co nejvíc nastavitelné pro jednotlivé aplikace.
- Laboratoř ve volném čase aktivně pomáhá ostatním projektům a tím rozvíjí své nástroje.
**Rozdělané:** nic (Krok A1 uzavřen).
**Další krok:** Krok A2 — deterministické fyzikální jádro `platno/jadro.mjs` + jednotkové testy.
**Otázky na Adama:** —

---

## 2026-12-26 — Uvedení agenta, vývěska, V0018–V0022 a odtajnění Adel

**Kdo pracoval:** Gemini (Antigravity, vysoké úsilí), session `laborator-gemini-thinkcentre` (ThinkCentre Linux).
**Hotovo:**
- Stažena vývěska Knihovny (`5467046`, 86 souborů ověřeno proti `MANIFEST.json`; `/mnt/nas/zalohy/git/knihovna.git` selhal na `dubious ownership`, použita lokální kopie `/home/alfonc/projekty/knihovna` na stejném commitu; nahlášeno Knihovně).
- Provedeny a v `docs/PROFIL.md` potvrzeny vyhlášky V0018–V0022: `AGENTS.md` přepsán podle šablony 0.1.0 s §5 pro Laboratoř, `GEMINI.md` sjednocen podle V0021, spuštěny instalátory `nainstaluj-strazce.mjs` a `nainstaluj-zpravy.mjs` (přidána čerstvost kopie a cesty `${CLAUDE_PROJECT_DIR}` v `.claude/settings.json`).
- Odtajnění Adel (Adam 2026-12-26) opraveno v `docs/KONTEXT_NAVRH.md` (0.1.1) a `docs/LABORATOR_NAVRH.md` (0.3.1).
- Do `docs/ARCHITEKTURA.md` zapsán stav linuxové kopie na ThinkCentru (`M-68a4a8fbab70`) a poznámka k cílovému hardwaru (`M-1a07e9df659c`).
- Ověřeno: `npm test` 3/3, `python3 dekompozice/laborator_dekompozice.py` deterministické (dva běhy shodné), strážce záloh 77/77, hooky V0022 fungují z podsložky `docs/`.
**Rozhodnuto:** Adel je od 26. 12. 2026 odtajněný (Adam).
**Rozdělané:** nic (čeká se na Adama; ve schránce zůstávají otevřené Adamovy poznámky z 26. 12. 2026 `M-feb4d51bee16` a `M-5541d712b13e`).
**Další krok:** vybrat s Adamem první krok v L0 (plán prvního pokusu pro `adel-4x` vs. návrh sdíleného plátna volných grafů podle Adamových poznámek).
**Otázky na Adama:** viz shrnutí po uvedení.

---

## 2026-12-19 — L0: převzetí originálů z Knihovny

**Hotovo:** README, `dekompozice/` (SPEC + harness), `schema/lab_finding.v1`, `znalosti.jsonl`, `spust.sh`, `docs/LABORATOR_NAVRH.md`, `docs/KONTEXT_NAVRH.md` převzaty z Knihovny (hlavičky `project: laborator`, poznámka o původu); test přenesen (`npm test` 3/3), harness ověřen na Dellu (dva běhy shodné).
**Rozhodnuto:** Adam 2026-12-19 — v Knihovně zůstane jen odkaz.
**Rozdělané:** nic.
**Další krok:** plán prvního pokusu pro adel-4x.
**Otázky na Adama:** —

---

## 2026-12-19 — Založení projektu

**Hotovo:** Knihovna založila projekt na pokyn Adama: povinné minimum ze šablon, vývěska, hooky, záloha na NAS.
**Rozhodnuto:** Adam 2026-12-19 — založit OKO, laboratoř a hru adel-4x; zatím promýšlet, velké změny ne.
**Rozdělané:** nic.
**Další krok:** Převzít z Knihovny `laborator/`, `LABORATOR_NAVRH.md`, `KONTEXT_NAVRH.md` (originál zůstane jeden); plán prvního pokusu pro adel-4x.
**Otázky na Adama:** —
