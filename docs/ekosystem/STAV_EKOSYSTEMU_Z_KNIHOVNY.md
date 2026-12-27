---
type: document
schema_version: 1
kind: stav_ekosystemu
project: knihovna
version: null
updated: 2026-10-23
status: active
superseded_by: null
ustava: 0.6.0
---

# Stav ekosystému z Knihovny

*Poslední slovo o celém systému. Vydává Knihovna, projekty ho čtou na začátku session (Řád dokumentace §5, §7).*
*Revize 8 (2026-10-23): §0–§3 generované z dat (K3.3). Obnova: `node synchronizace/kontrola.mjs` (nebo `npm run obnov`).*

> **Tohle je pohled (vrstva 2).** Nic tu není jen tady: každý řádek má zdroj v projektu (profil, deskriptor,
> changelog), v registru nebo ve vyhlášce. Smí se kdykoli celý přepsat; **při rozporu platí zdroj**.
> **§0–§3 se generují** (K3.3, S15: `synchronizace/stav_ekosystemu.mjs` z kontroly projektů, profilů, registru a vývěsky —
> mezi značkami GENEROVANO nic ručně neupravovat). Ručně je jen neodvoditelné: části bez repa, rizika (§4), směr (§5).
>
> Primární soubory vedle: **`SYNC_BODY_A_RIZIKA.md`** (registr, vrstva 1) · **`HISTORIE_STAVU_EKOSYSTEMU.md`**
> (historie revizí, vrstva 0) · **`vyhlasky/`** (rozhodnutí oznámená projektům, vrstva 3).

---

<!-- GENEROVANO §0: synchronizace/stav_ekosystemu.mjs — neupravovat ručně -->
## 0. Automaticky zjištěno

*Ze zdrojů projektů (NAS / Dell / lokálně), jen čtení. Platná Ústava v0.8.0, deskriptor v3. Data: `synchronizace/kontrola_projektu.json`. `!` = povinná vyhláška.*

| Projekt | Poslední commit | Verze | Deskriptor | Kopie Ústavy | Vývěska | Profil | CLAUDE.md | Kandidáti | Nepotvrzené vyhlášky |
|---|---|---|---|---|---|---|---|---|---|
| **edo** (pozastaven) | `9f8d96a` 2026-07-14 | 0.18.0 | v1 | v0.5 (neshoduje se s žádným vydáním) | nestažena | ne | odkaz na Knihovnu | — | V0001, V0002, V0003, V0004, V0005, V0006, V0007, V0008, V0009, V0010!, V0011, V0012!, V0013, V0014, V0015!, V0016, V0017!, V0018, V0019, V0020, V0021, V0022!, V0023, V0024! |
| **domov** | `9338e27` 2026-12-27 | 0.10.0 | v3 | v0.7.0 (shodná s vydáním) | zastaralá (11 norem) | ano | importuje základ | 85 (48 čeká) | V0024! |
| **knihovna** | `cc403ed` 2026-12-27 | — | — | v0.8.0 (shodná s vydáním) | originál | ano | importuje základ | — | — |
| **oko** | `8e81f50` 2026-12-27 | — | — | v0.7.0 (shodná s vydáním) | zastaralá (11 norem) | ano | importuje základ | 2 (2 čeká) | V0024! |
| **laborator** | `c26be69` 2026-12-27 | — | — | v0.7.0 (shodná s vydáním) | zastaralá (11 norem) | ano | importuje základ | 1 (0 čeká) | V0024! |
| **adel-4x** | `603554e` 2026-12-27 | — | — | v0.7.0 (shodná s vydáním) | zastaralá (11 norem) | ano | importuje základ | 1 (1 čeká) | V0024! |
| **thinkcentre** | `1789f0a` 2026-12-24 | — | — | v0.7.0 (shodná s vydáním) | zastaralá (16 norem) | ano | importuje základ | 1 (1 čeká) | V0019, V0020, V0021, V0022!, V0023, V0024! |

Mimo projekty: **forum** (diskuze), poslední commit `94ef30d` 2026-12-27.

**Drift a chybějící věci:**

- **edo** *(pozastaven)*: deskriptor v1 < v3
- **edo** *(pozastaven)*: Ústava 0.5 < platná 0.8.0
- **edo** *(pozastaven)*: vývěska nestažena
- **edo** *(pozastaven)*: profil chybí
- **edo** *(pozastaven)*: nepotvrzená povinná vyhláška
- **domov**: Ústava 0.7.0 < platná 0.8.0
- **domov**: vývěska zastaralá: CLAUDE_ZAKLAD.md, USTAVA_EKOSYSTEMU.md, common/README.md, common/document.v1.schema.json, common/ecosystem_service.v1.schema.json, common/library_index.v1.schema.json, common/machine.v2.schema.json, common/message.v1.schema.json, common/nastenka_zaznam.v1.schema.json, schema/document.v1.schema.json, vyhlasky/V0024-ustava-v0.8.md
- **domov**: nepotvrzená povinná vyhláška
- **oko**: Ústava 0.7.0 < platná 0.8.0
- **oko**: vývěska zastaralá: CLAUDE_ZAKLAD.md, USTAVA_EKOSYSTEMU.md, common/README.md, common/document.v1.schema.json, common/ecosystem_service.v1.schema.json, common/library_index.v1.schema.json, common/machine.v2.schema.json, common/message.v1.schema.json, common/nastenka_zaznam.v1.schema.json, schema/document.v1.schema.json, vyhlasky/V0024-ustava-v0.8.md
- **oko**: nepotvrzená povinná vyhláška
- **laborator**: Ústava 0.7.0 < platná 0.8.0
- **laborator**: vývěska zastaralá: CLAUDE_ZAKLAD.md, USTAVA_EKOSYSTEMU.md, common/README.md, common/document.v1.schema.json, common/ecosystem_service.v1.schema.json, common/library_index.v1.schema.json, common/machine.v2.schema.json, common/message.v1.schema.json, common/nastenka_zaznam.v1.schema.json, schema/document.v1.schema.json, vyhlasky/V0024-ustava-v0.8.md
- **laborator**: nepotvrzená povinná vyhláška
- **adel-4x**: Ústava 0.7.0 < platná 0.8.0
- **adel-4x**: vývěska zastaralá: CLAUDE_ZAKLAD.md, USTAVA_EKOSYSTEMU.md, common/README.md, common/document.v1.schema.json, common/ecosystem_service.v1.schema.json, common/library_index.v1.schema.json, common/machine.v2.schema.json, common/message.v1.schema.json, common/nastenka_zaznam.v1.schema.json, schema/document.v1.schema.json, vyhlasky/V0024-ustava-v0.8.md
- **adel-4x**: nepotvrzená povinná vyhláška
- **thinkcentre**: Ústava 0.7.0 < platná 0.8.0
- **thinkcentre**: vývěska zastaralá: CLAUDE_ZAKLAD.md, USTAVA_EKOSYSTEMU.md, common/README.md, common/document.v1.schema.json, common/ecosystem_service.v1.schema.json, common/library_index.v1.schema.json, common/machine.v2.schema.json, common/message.v1.schema.json, common/nastenka_zaznam.v1.schema.json, schema/document.v1.schema.json, vyhlasky/V0019-prostor-pro-sessions.md, vyhlasky/V0020-cerstvost-kopie.md, vyhlasky/V0021-pokyny-pro-agenty.md, vyhlasky/V0022-cesty-hooku.md, vyhlasky/V0023-projekt-s-pomlckou.md, vyhlasky/V0024-ustava-v0.8.md
- **thinkcentre**: nepotvrzená povinná vyhláška
<!-- /GENEROVANO §0 -->

---

<!-- GENEROVANO §1: synchronizace/stav_ekosystemu.mjs — neupravovat ručně -->
## 1. Matice verzí

*Projekty: verze z deskriptoru, fáze a hlášená Ústava z profilu (`docs/PROFIL.md`), poznámka z registru `synchronizace/projekty.json`. Normy: hlavička originálu ve vývěsce. Starý profil = starý řádek — opraví ho projekt.*

| Projekt | Verze | Hlásí se k Ústavě | Kopie Ústavy | Fáze (z profilu) | Profil z | Poznámka (registr) |
|---|---|---|---|---|---|---|
| **edo** (pozastaven) | 0.18.0 | — (profil chybí) | v0.5 (neshoduje se s žádným vydáním) | — (profil chybí) | — | POZASTAVEN (Adam 2026-10-22, V0006): učební a referenční instance. Do odvolání zastavený (Adam 2026-10-23): jen se z něj bere a inspiruje, nic se kolem něj nedělá; předělá se podle nových standardů. Holý repozitář na NAS chybí (standard záloh). |
| **domov** | 0.10.0 | 0.7.0 | v0.7.0 (shodná s vydáním) | F0–F9 hotové (zabezpečení DSM a ACL, noční záloha cloudu a router odložené na test ostrého provozu). Další fázi vybere Adam. Plán v `CLAUDE.md` §5. Kandidáti z F3–F9 (F9: `conversation`, `conversation_key`, `chat_message` s doplněním `attachments` a `event`; F8: retence a typy `event`, `log_entry`, `alert_policy`, `disk_health`, `backup_profile`, `backup_manifest`, události `machine.wake_*` a `machine.sleep_*`; F7: `privacy_keys`, `note` v2 a v3, `vault_node`, `vault_trash_item`, `cloud_quota` v2, `folder_key`, `notebook`, `notebook_key`; Social: `space`, `thread`, `post`, `attachment`, `link`, `inbox_entry`, rozšíření `search_result` o vlákna; `file_item`, `cloud_quota`, `file_share`, `content_item`, `progress`, `content_check`, `intake_hold`, `clip`, `note`, `search_result`, rozšíření `command` v2 o `note.delete` a další) jsou v `docs/USTAVA_KANDIDATI.md`. | 2026-12-27 | Patří pod OKO, první reálná stavba OKO. Kanonická schémata bere z vývěsky (docs/ekosystem/common/, V0011, E4 2026-10-23); v schema/ jen kandidáti a domov.defs. |
| **knihovna** | — | 0.8.0 | v0.8.0 (shodná s vydáním) | K0, K1, K1b (Ústava v0.7), K2 `common` hotové; **K3 synchronizace** (K3.1–K3.5 hotové, stav ekosystému generovaný z dat); **Kartotéka** (rejstřík, vazby, vztahy, stálá čísla lístků) a zadání **Čítárny** pro Domov (Č1 hotovo); K4 laboratoř K4.1–K4.4. | 2026-12-27 | Originál Ústavy a vývěska. Deskriptor zatím nemá. |
| **oko** | — | 0.7.0 | v0.7.0 (shodná s vydáním) | O0 hotová; O1 hlídač s pamětí, kroky H1, H2 (zprávy na Telegram) a H3 (paměť ekosystému), běží na Dellu na zkoušku od 2026-12-26 (`docs/PLAN_HLIDAC.md`) | 2026-12-27 | Založeno 2026-12-19 (Adam). Operátorská konzole; převezme funkční díly z Domova. Fáze O0 (promýšlí se). GitHub od 2026-12-19. Staví se na ThinkCentru v Linuxu (Adam 2026-12-24). |
| **laborator** | — | 0.7.0 | v0.7.0 (shodná s vydáním) | L1 — sdílené plátno volných a silových grafů (Kroky A1–A4 hotové, čeká na zkoušku Adama a oznámení `adel-4x` a `domov`) | 2026-12-27 | Založeno 2026-12-19 (Adam). Originály převzaty z Knihovny 2026-12-19. Od 2026-12-26 session na ThinkCentru vede Gemini (Antigravity). |
| **adel-4x** | — | 0.7.0 | v0.7.0 (shodná s vydáním) | A0 — promyslet první prototyp (konvence, moduly pro pracanty) | 2026-12-27 | Založeno 2026-12-19 (Adam). Hra ze světa Adel, tahoun laboratoře. Adel odtajněn (Adam 2026-12-26), v Kartotéce jako běžný projekt. GitHub od 2026-12-26. Session na ThinkCentru vede Codex. |
| **thinkcentre** | — | 0.7.0 | v0.7.0 (shodná s vydáním) | T0 Windows hotová, T1 dva systémy a společný disk | 2026-12-24 | Založeno 2026-12-24 (Adam). Malá laboratoř na jednom stroji: hardware, dva systémy, společný disk, poznatky. Pracuje se přímo na ThinkCentru; kopie na minipc jen pro čtení Knihovnou. |

| Norma | Verze | Aktualizováno | Hlásí se k Ústavě | Stav | Originál |
|---|---|---|---|---|---|
| **Ústava ekosystému** | 0.8.0 | 2026-12-27 | 0.8.0 | active | `vyveska/USTAVA_EKOSYSTEMU.md` |
| **Řád dokumentace** | 0.3.1 | 2026-10-22 | 0.6.0 | active | `vyveska/RAD_DOKUMENTACE.md` |
| **Základ pro Claude Code** | 0.2.14 | 2026-12-27 | 0.8.0 | active | `vyveska/CLAUDE_ZAKLAD.md` |
| **`common` (JSON Schema)** | 0.8.0 | 2026-12-27 | 0.8.0 | active | `vyveska/common/README.md` |
<!-- /GENEROVANO §1 -->

**Části ekosystému bez vlastního repa** (ručně — nemají profil ani deskriptor):

| Část | Stav | Zdroj |
|---|---|---|
| **OKO** | vlastní repo od 2026-12-19 (`oko`, fáze O0 — promýšlí se); dosud se realizuje přes Domov (shell, dlaždice, admin, Čítárna jako první virtuální kořen správce souborů) | dokumenty v artefaktech (zmrazené zadání), Knihovna `docs/PRO_OKO.md` |
| **Laboratoř** | samostatný projekt od 2026-12-19 (`laborator`, originály převzaty z Knihovny): harness dekompozice běží a je deterministický, formát znalostí; první zákazník hra `adel-4x` | `laborator/README.md`, `docs/LABORATOR_NAVRH.md` |
| **Adel 4X** | hra ze světa Adel, založena 2026-12-19 (`adel-4x`, fáze A0 — promýšlí se); tahoun laboratoře | `adel-4x/docs/hra/` |
| **Výzkum** (Teorie informačního pole) | samostatný plánovaný projekt (2026-10-22); repo zatím nemá; laboratoř využívá | artefakty Knihovny, V0005 |
| **Semínko** | jen vize (Adam 2026-10-23), staví se, až bude projekt dál | `ekosystem/SEMINKO_NAVRH.md` |

<!-- GENEROVANO §2: synchronizace/stav_ekosystemu.mjs — neupravovat ručně -->
## 2. Co projekty implementují (kanonické tvary Ústavy)

*Tvary = schémata ve vývěsce `common/`; projekt podle `implements` v hlavičce profilu (bez profilu jen deskriptor z kontroly). ✓ = platná verze, ⚠ = starší.*

| Tvar | Ústava v0.8.0 | **edo** (pozastaven) | **domov** |
|---|---|---|---|
| `descriptor` | v3 | **v1** ⚠ | v3 ✓ |
| `document` | v1 | ? (profil chybí) | — |
| `ecosystem_service` | v1 | ? (profil chybí) | — |
| `event` | v1 | ? (profil chybí) | v1 ✓ |
| `health` | v2 | ? (profil chybí) | v2 ✓ |
| `library_index` | v1 | ? (profil chybí) | — |
| `llm_usage` | v2 | ? (profil chybí) | — |
| `machine` | v2 | ? (profil chybí) | — |
| `message` | v1 | ? (profil chybí) | — |
| `metric` | v1 | ? (profil chybí) | v1 ✓ |
| `nastenka_zaznam` | v1 | ? (profil chybí) | — |
| `notification` | v1 | ? (profil chybí) | — |

**Vlastní tvary čekající na Ústavu** (`candidates` v profilu; evidence a třídění `ekosystem/USTAVA_KANDIDATI.md`):

- **domov:** `document_annotation/1`, `capabilities/1`, `storage_volume/1`, `layout/1`, `layout/2`, `design_profile/1`, `principal/1`, `auth_policy/1`, `trusted_device/1`, `device/1`, `invite/1`, `command/1`, `session/1`, `connection/1`, `connection/2`, `app_traffic/1`
- **knihovna:** `kartoteka/2`, `document_annotation/1`, `lab_finding/1`
- **laborator:** `graph/1`
<!-- /GENEROVANO §2 -->

<!-- GENEROVANO §3: synchronizace/stav_ekosystemu.mjs — neupravovat ručně -->
## 3. To-do projektů pro ekosystém

*Otevřené body sekce „To-do pro ekosystém" z profilů. Pozastavený projekt se nevede (poznámka v registru).*

- **edo** — pozastaven: POZASTAVEN (Adam 2026-10-22, V0006): učební a referenční instance. Do odvolání zastavený (Adam 2026-10-23): jen se z něj bere a inspiruje, nic se kolem něj nedělá; předělá se podle nových standardů. Holý repozitář na NAS chybí (standard záloh).
- **domov:** Sessions Claude Code jako agenti s tokenem a relací přes Domov API (nástěnka z Dellu bez NAS) — jen v plánu, nestavět bez Adama (V0013, Knihovna `PRO_OKO.md` §18).
- **domov:** Retence proudů `stav/metriky/` (zatím není, ~11 MB/den na stroj).
- **knihovna:** Čítárna: číst proud `document_annotation` z `X:/pracovni/citarna/` (až Domov Č4) a balík textů (Č3).
- **oko:** Převzít držení služby `watch` (`ecosystem_service` v1), až projde ostrou zkouškou (H5).
- **laborator:** Deskriptor a health, až bude co vystavit.
- **adel-4x:** Deskriptor a health, až bude co vystavit.
- **thinkcentre:** Nic.

**Vyhlášky a jejich potvrzení** (hlavička profilu `ecosystem.vyhlasky`):

| Vyhláška | Závaznost | **edo** (pozastaven) | **domov** | **oko** | **laborator** | **adel-4x** | **thinkcentre** |
|---|---|---|---|---|---|---|---|
| V0001 Knihovna vystavuje Ústavu, stav ekosystému a řád dokumentace | doporučení | — (pozastaven) | provedeno | netýká se | netýká se | netýká se | netýká se |
| V0002 Řád dokumentace 0.1.0 schválen; Domov provede V0001 po F2 | informace | — (pozastaven) | přečteno | netýká se | netýká se | netýká se | netýká se |
| V0003 Poznámky Adama v každém projektu a společný základ pro Claude Code | doporučení | — (pozastaven) | provedeno | netýká se | netýká se | netýká se | netýká se |
| V0004 Základ pro Claude Code 0.2.0: „Proč tak pracujeme"; výzkum jako samostatný projekt | informace | — (pozastaven) | přečteno | netýká se | netýká se | netýká se | netýká se |
| V0005 Oprava V0004: laboratoř roste z potřeb projektů; „Proč a jak pracujeme" | informace | — (pozastaven) | přečteno | netýká se | netýká se | netýká se | netýká se |
| V0006 Edo zatím leží; jeden projekt učí druhý | informace | — (pozastaven) | provedeno | netýká se | netýká se | netýká se | netýká se |
| V0007 Vrstvy záznamů a ruční pohledy | doporučení | — (pozastaven) | provedeno | netýká se | netýká se | netýká se | netýká se |
| V0008 Katalog ekosystému: co se používá a odkud to brát | doporučení | — (pozastaven) | provedeno | netýká se | netýká se | netýká se | netýká se |
| V0009 Kam ekosystém míří; Kompas z plánu stavby | informace | — (pozastaven) | přečteno | netýká se | netýká se | netýká se | netýká se |
| **V0010 Ústava ekosystému v0.7 (BREAKING: deskriptor v3)** | **povinné** | — (pozastaven) | provedeno | netýká se | netýká se | netýká se | netýká se |
| V0011 `common` (JSON Schema kanonických tvarů) vydává Knihovna | doporučení | — (pozastaven) | provedeno | netýká se | netýká se | netýká se | netýká se |
| **V0012 Nic s Google Diskem; cloud pro zálohy se teprve vybírá** | **povinné** | — (pozastaven) | provedeno | netýká se | netýká se | netýká se | netýká se |
| V0013 Nástěnka práce: sessions se hlásí, co dělají | doporučení | — (pozastaven) | provedeno | netýká se | netýká se | netýká se | netýká se |
| V0014 Zprávy mezi projekty a sessions (hook, skill, schránka) | doporučení | — (pozastaven) | provedeno | netýká se | netýká se | netýká se | netýká se |
| **V0015 Ochrana záloh: strážce záloh pro každou session** | **povinné** | — (pozastaven) | provedeno | netýká se | netýká se | netýká se | netýká se |
| V0016 Zprávy za běhu session a pojistky proti zacyklení | doporučení | — (pozastaven) | provedeno | netýká se | netýká se | netýká se | netýká se |
| **V0017 Nástěnka a zprávy mají originál na Pi** | **povinné** | — (pozastaven) | provedeno | netýká se | netýká se | netýká se | netýká se |
| V0018 Ulož session: jeden postup pro všechny agenty | doporučení | — (pozastaven) | přečteno | provedeno | provedeno | provedeno | netýká se |
| V0019 Prostor: půjčení výkonu stroje pro sestavení a testy | doporučení | — (pozastaven) | provedeno | provedeno | provedeno | provedeno | nepotvrzeno |
| V0020 Čerstvost kopie: session začíná na aktuálním stavu | doporučení | — (pozastaven) | provedeno | provedeno | provedeno | provedeno | nepotvrzeno |
| V0021 Společné pokyny pro agenty mimo Claude Code | doporučení | — (pozastaven) | provedeno | provedeno | provedeno | provedeno | nepotvrzeno |
| **V0022 Hooky fungují i z podsložky** | **povinné** | — (pozastaven) | provedeno | provedeno | provedeno | provedeno | **nepotvrzeno** |
| V0023 Zprávy a nástěnka poznají projekt s pomlčkou ve jménu | doporučení | — (pozastaven) | provedeno | provedeno | provedeno | provedeno | nepotvrzeno |
| **V0024 Ústava ekosystému v0.8 (BREAKING: vlastní data člověka)** | **povinné** | — (pozastaven) | **nepotvrzeno** | **nepotvrzeno** | **nepotvrzeno** | **nepotvrzeno** | **nepotvrzeno** |
<!-- /GENEROVANO §3 -->

## 4. Synchronizační body a rizika — souhrn

*Zdroj: `SYNC_BODY_A_RIZIKA.md` (registr). Tady jen přehled.*

- **Sleduje se (vědomě nesená rizika):** S11 žádné ovládání před gatingem (uzavře Domov F2.5) · S12 `data_safe`
  nevynucené · S17 dva projekty na dvou verzích Ústavy · S18 tajemství v zálohách a kopiích.
- **Otevřené:** S3, S4, S5, S6, S10, S14.
- **Odloženo (Edo leží):** S2, S9, S13, S19 (Edova dokumentace na Dellu neúplná — úkol po obnovení).
- **Uzavřené:** S1, S7, S8, S15 (stav generovaný z dat, 2026-10-23), S16 (pravidlo „amenduj, nedolepuj" v Ústavě v0.7 §7).

## 5. Směr — souhrn

*Každý bod má zdroj; tady jen přehled toho, kam ekosystém míří.*

| Co | Zdroj |
|---|---|
| **Cíl celku:** víc projektů v synergii, univerzální pro každé zařízení, celé prostředí (projekty, stroje, Claude Code, provideři, API) ovladatelné na dálku, práce rozdělená v rámci dne | V0009; `CLAUDE_ZAKLAD.md` §1 |
| Knihovna je domov Ústavy a dokumentace ekosystému; Ústava se navrhuje a vydává tady; jede se podle poslední schválené verze, v synergii všech projektů | V0001; `CLAUDE.md` Knihovny §1 |
| Řád dokumentace (hlavička, povinné minimum, profil, vývěska, vyhlášky, poznámky Adama, import základu, vrstvy a ruční pohledy) | `RAD_DOKUMENTACE.md`; V0002, V0003, V0007 |
| Principy „Proč a jak pracujeme" (včetně „Jeden projekt učí druhý", „Nástroje rostou z potřeb") | `CLAUDE_ZAKLAD.md` §8; V0004–V0006 |
| Edo zatím leží — učební a referenční instance; až se obnoví, refaktor nebo přepis | V0006 |
| Laboratoř = sada nástrojů a technik, kterou projekty nutí růst; výzkum je samostatný projekt, který ji využívá | V0005 |
| Vlastní Telegram bot pro projekt, univerzální klient jako kandidát | `ekosystem/SPOLECNE_PRVKY.md` §4a (dílna, návrh) |
| Standard záloh: GitHub + NAS, push na oba; později cold storage; offline disk ručně Adam | `CLAUDE_ZAKLAD.md` §5 |
| Ústava v0.7 vydána (deskriptor v3, proudy §4.7, komponenty na požádání, jak se Ústava mění); další kandidáti (identita, příkazy, dokumentace, záznamy) čekají na druhou instanci | V0010; `ekosystem/USTAVA_KANDIDATI.md` (dílna) |

## 6. Historie

Historie revizí stavu ekosystému: **`HISTORIE_STAVU_EKOSYSTEMU.md`** (vrstva 0). Poslední: revize 8, 2026-10-23 (§0–§3 generované).
