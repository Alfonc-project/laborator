---
type: document
schema_version: 1
kind: registr
project: knihovna
version: null
updated: 2026-12-26
status: active
superseded_by: null
ustava: 0.6.0
---

# Katalog ekosystému

*Co se v ekosystému **používá** — datové tvary, vzory v kódu, moduly, nástroje a postupy — **kde to žije a odkud
to brát**. Jedno místo pro všechny projekty: než něco postavíš, podívej se sem, jestli to už někde není.*
*Vede Knihovna (vrstva 1 — registr). Po vzoru `USTAVA_KANDIDATI.md` z Domova. Princip „Jeden projekt učí druhý"
(`CLAUDE_ZAKLAD.md` §8): co se osvědčí v jednom projektu a převezme ho druhý, se tady posune ke **standardu**.*

**Originál položky žije vždy ve svém projektu** (soubor v „Odkud brát"); katalog nekopíruje kód ani schémata,
jen eviduje, popisuje a odkazuje. Při rozporu platí originál.

---

## Jak se katalog čte a vede

**Druh:** `tvar` (datový tvar, JSON) · `vzor` (logika v kódu, kterou jde napodobit) · `modul` (kód připravený
k převzetí) · `nástroj` (skript) · `postup` (způsob práce, dokumentace).

**Zralost** — cesta ke standardu:

| Zralost | Znamená |
|---|---|
| `návrh` | popsané, v kódu zatím ne |
| `1 projekt` | používá se v jednom projektu |
| `převzato` | převzal ho druhý projekt (nebo ho reálně používají dva) → kandidát na standard |
| `standard` | v Ústavě, modul Knihovny nebo v řádu / základu — bere se odtud |
| `pozastaveno` | žije v pozastaveném projektu (Edo) — učební látka, k převzetí |

**Formát položky** (jako kandidáti Ústavy):

```
### <název> — <druh> · <zralost>
**Co to je / proč:** …
**Kde se používá:** projekt: soubor (verze)
**Odkud brát:** originál (cesta)
**Tvar / rozhraní:** krátce, nebo odkaz na schéma
**Vazby:** Ústava §, kandidát Kxx, související položky
**Kdo může vzít / otevřené otázky:** …
```

**Jak se do katalogu dostane nová věc:** projekt ji zapíše u sebe (kandidáti Ústavy, profil — „Nabízí",
poznámka pro Knihovnu); Knihovna ji při čtení projektů z NAS zapíše sem. Když projekt něco **převezme**, uvede to
v profilu a Knihovna posune zralost.

---

## Přehled

| Položka | Druh | Zralost | Kde | Vazba |
|---|---|---|---|---|
| **Kanonické tvary Ústavy** | | | | |
| `descriptor` v3 | tvar | standard (v0.7) | Domov v3 (E4 2026-10-23), Edo v1 | Ústava §3 |
| `health` v2 | tvar | standard | Domov ✓, Edo v1 | Ústava §4.4 |
| `metric` v1 | tvar | standard | Domov | §4.1 |
| `event` v1 | tvar | standard | Domov | §4.2 |
| `notification` v1 | tvar | standard (nikdo zatím nevydává) | — | §4.3, K11 |
| `llm_usage` v2 | tvar | standard | Edo | §4.5 |
| **Kandidátské tvary** | | | | |
| `command` v1 | tvar | návrh — **tvar schválen Adamem 2026-10-22**, kód v Domově F2.5 | Domov F2.5 | K25 |
| `layout` v2 | tvar | návrh — **tvar schválen Adamem 2026-10-22**, kód v Domově F2.5 | Domov F2.5 (v1 v kódu) | K9 |
| `capabilities` v1 | tvar | 1 projekt | Domov | K4 |
| `storage_volume` v1 | tvar | 1 projekt | Domov | K8 |
| `design_profile` v1 | tvar | 1 projekt | Domov | K10 |
| `principal` v1 | tvar | 1 projekt (Edo má vlastní CRM s tiery) | Domov | K5 |
| `auth_policy`, `trusted_device`, `device`, `invite` v1 | tvar | 1 projekt | Domov | K6, K7 |
| `session` v1 | tvar | 1 projekt (F2.6, 2026-10-23) | Domov | K28 |
| `document` v1 (hlavička dokumentu) | tvar | standard (Ústava v0.8 §4.8) | Knihovna | K18 |
| `vyveska_manifest` v1 | tvar | 1 projekt | Knihovna | — |
| **Vzory a moduly v kódu** | | | | |
| Zapisovač health per komponenta | modul | 1 projekt (Edo má vlastní v1) | Domov | Ústava §4.4 |
| Proudy JSONL po dnech a komponentách | modul | 1 projekt; rozložení je od v0.7 standard (Ústava §4.7) | Domov | Ústava §4.7 |
| Běh komponenty (tik, heartbeat, degradace) | vzor | 1 projekt (Edo podobně) | Domov | `SPOLECNE_PRVKY` B |
| Úložiště se značkou a limitem | vzor | 1 projekt | Domov | — |
| SQLite WAL + migrace `user_version` | vzor | převzato (Edo i Domov SQLite WAL) | Domov, Edo | `ZAZNAMY_A_PAMET` §3 |
| Registr příkazů + `prepare → confirm` | vzor | návrh (Domov F2.5) | Domov | K25, Ústava §6 |
| LLM klient a router (fallback, breaker, klasifikace chyb) | modul | pozastaveno | Edo | S4 |
| Fronta úkolů s odklady a závislostmi | vzor | pozastaveno | Edo | K12 |
| Counter tichých degradací | vzor | pozastaveno | Edo | P6 |
| Deníky JSONL + Zkušenost + DEPRECATED | vzor | pozastaveno (laboratoř z něj vyjde) | Edo | `ZAZNAMY_A_PAMET` |
| Klíče místo dat (velký obsah odkazem) | vzor | pozastaveno | Edo | K23 |
| Jádro + wrapper | vzor | pozastaveno | Edo | — |
| Adaptivní odesílání do Telegramu | vzor | pozastaveno | Edo | `SPOLECNE_PRVKY` §4a |
| Shell (dlaždice z dat, úsudek „down" u konzumenta) | modul | 1 projekt (pro OKO) | Domov | K9, K10 |
| Klíč zařízení (Android Keystore / Windows) | modul | 1 projekt | Domov | — |
| Harness laboratoře (švy s fake implementací) | vzor | 1 projekt | Knihovna `laborator/` | K4 |
| Znalosti laboratoře (`lab_finding` v1, vzor Edova zkušenost) | tvar | 1 projekt (zatím prázdné) | Knihovna `laborator/` | K4 |
| **Nástroje a postupy** | | | | |
| JSON Schema kanonických tvarů (`common`) | tvar | **standard** (vývěska `common/`) | Knihovna (z Domova); Domov ho zpět převzal z vývěsky (E4) | ADR 0003 |
| JSON Schema → typy Python + Dart | nástroj | 1 projekt | Domov | `common` |
| Testy schémat proti ukázkám z Ústavy (Node + ajv) | postup | převzato (Domov Python → Knihovna Node) | Domov, Knihovna | ADR 0003 |
| Testy proti ukázkám přímo z textu Ústavy | postup | 1 projekt | Domov | P15 |
| Kroky na strojích jako skript + jeden řádek | postup | standard (základ) | Domov → všichni | `CLAUDE_ZAKLAD` §5 |
| Kandidáti Ústavy (nedolepovat lokálně) | postup | standard (základ) | Domov → všichni | S16, K21 |
| Řád dokumentace, hlavičky, profil, poznámky Adama | postup | standard (řád) | Knihovna | K18–K20 |
| Vývěska: manifest + stažení s ověřením | nástroj | 1 projekt | Knihovna | ADR 0001, 0002 |
| Standard záloh (GitHub + NAS) | postup | standard (základ) | všichni | `CLAUDE_ZAKLAD` §5 |
| Role, ne stroje; přístup a sdílení podle rolí | postup | 1 projekt (zásada Adama 2026-10-23) | Domov | K29, K30 |
| Inventura dokumentů (otisky, kopie, verze napříč zdroji) | nástroj | 1 projekt | Knihovna | K1 |
| Kartotéka: rejstřík, hledání, přehled naživo | nástroj | 1 projekt | Knihovna | ADR 0004, K26 |
| Nástěnka práce (kdo z sessions co dělá) | nástroj | 1 projekt, ve vývěsce pro všechny | Knihovna | K27, V0013 |
| Zprávy mezi projekty a sessions (`message` v1, hooky na startu i za běhu, pojistky proti zacyklení, skill) | nástroj + tvar | standard (Ústava v0.8 §4.9) | Knihovna | K35, V0014, V0016, V0024 |
| Chat se session v Domov Admin (hook pro Claude Code, Codex a Antigravity, instalace jedním příkazem) | nástroj + tvar | 1 projekt (Domov), zkouška v adel-4x a Laboratoři | Domov `scripts/domov-chat.mjs`, kopie ve vývěsce `nastroje/` | `CHAT_V_PROJEKTU.md`, `agent_message` a `agent_request` v1 |
| Strážce záloh (hook, pravidla jako data) + ochrana záloh ve třech vrstvách | nástroj + postup | 1 projekt, ve vývěsce pro všechny | Knihovna | V0015 |
| `AGENTS.md` — pokyny pro agenty mimo Claude Code (Codex, Gemini): čti základ, ruční strážce, nástěnka a zprávy s vlastním `--id` | postup | návrh → 1 projekt (oko, laborator, 2026-12-19) | Knihovna | `oko/AGENTS.md`; do vývěsky, až se osvědčí |
| Ověřování záloh (`backup_audit` v1; týdně noční snímek; `backup.verified` / `backup.verify_failed`, `verify` v profilu, `alert_policy` `backup_verify`) — Pi ověřuje i zálohy ostatních projektů | postup + tvar | 1 projekt (Domov, na Pi běží od 2026-12-01: 14 cílů v `config/backup_audit.json`, první běh vše v pořádku; nový cíl = řádek Domovu) | Domov | kandidát `backup_audit` v1 Domova, úkol `M-54d838e18760` |
| Výdej dat projektu (JSON + schéma + INDEX) | tvar | 1 projekt | Knihovna `vyveska/data/` | K31 |
| Balík Čítárny: oddíly, odkazy, texty, slovník štítků (`kartoteka_tags` v2) | tvar | převzato (Knihovna vydává, Domov Č2–Č4c čte) | Knihovna `kartoteka/vydej/` → Domov | K31, Čítárna |
| `document_annotation` v1 (štítky a poznámky jako proud) | tvar | převzato (Domov drží a zrcadlí, Knihovna čte) | Domov `stav/citarna/`, NAS `X:/pracovni/citarna/` | K32 |
| `collection` v1 (oblíbené a sbírky napříč typy) | tvar | 1 projekt (Domov Č5, schváleno 2026-10-24) | Domov `schema/collection.v1.schema.json` | K33 |
| `machine` v2 (registr strojů: role, identita, adresy podle priority) | tvar + data | standard (Ústava v0.8 §4.11) | schéma `common/machine.v2.schema.json`, data Domov, výdej `X:/pracovni/stroje/machines.json` | K34 |
| Soukromý balík projektu (`scope: private` + `owner` = principal Domova) | vzor | návrh (Knihovna Adel hotová, Domov Č7 čeká) | Knihovna `X:/pracovni/citarna/soukrome/` | K31, Čítárna §2a |

---

## Kanonické tvary Ústavy

*Normy. Bere se z Ústavy (vývěska); **JSON Schema ve vývěsce `common/`** (od 2026-10-22, ADR 0003; převzato z Domova).*

### `descriptor` v3, `health` v2, `metric` v1, `event` v1 — tvar · standard
**Kde se používá:** Domov (`schema/*.schema.json`, zapisovače v `server/core/`; deskriptor v3 od E4 2026-10-23 — V0010); Edo `descriptor` a `health` ve tvaru v1 (`kostra/hranice.py`, pozastaven).
**Odkud brát:** text Ústava §3–§4 (vývěska); strojově **vývěska `common/`** (Domov ho od E4 bere odtud, `docs/ekosystem/common/`) + generované typy (`server/core/canonical/`, `app/packages/common`).
**Vazby:** výklad Ústavy ve schématech (které pole smí být `null`, žádná neznámá pole) v `Documents\server\schema\README.md`.

### `llm_usage` v2 — tvar · standard
**Kde se používá:** Edo `kostra/llm_klient.py` (`_zapis_usage_record`), proud `edova_pamet/metriky/`.
**Odkud brát:** Ústava §4.5, schéma **`vyveska/common/llm_usage.v2.schema.json`**; vzor zapisovače v Edovi (artefakt / Dell, jen čtení).
**Kdo může vzít:** laboratoř (záznam volání), budoucí AI vrstva OKO. **Pozor:** `total_tokens` je autoritativní, `tokens` se nikdy nesčítá (Ústava §4.5).

---

## Kandidátské tvary

*Bere se z projektu, který je postavil. Do Ústavy podle třídění v `ekosystem/USTAVA_KANDIDATI.md` (Knihovna).*

### `command` v1 — tvar · návrh, tvar schválen (Adam 2026-10-22)
**Co to je / proč:** deklarace příkazu `noun.verb` s `capability`, `min_tier`, `destructive`, `requires_confirmation`, `arbitrary_input`, `params` (JSON Schema = i tool definition), `scope_param`, `audit`. Jedno místo pravdy pro oprávnění příkazu; z registru se odvodí gating, audit, dlaždice, paleta, Telegram i nástroje agenta.
**Kde se používá:** Domov F2.5 (plán: `server/core/commands.py`, `GET /commands`, `POST /commands/{id}/run|prepare`, `POST /commands/confirm`).
**Odkud brát:** `Documents\server\docs\USTAVA_KANDIDATI.md` § „F2.5: příkazy a `capability_gating`" (originál tvaru, invarianty, odpověď `prepare`); podklad Knihovny `ekosystem/PODKLAD_DOMOV_F2.5_REGISTR_PRIKAZU.md`.
**Vazby:** K25, Ústava §5–§6, S11 (první kód gatingu v ekosystému), `layout` v2.
**Kdo může vzít:** OKO (konzole, terminál), Edo po obnovení (Telegram příkazy — mapování v podkladu §4), AI agenti (tools).
**Stav:** tvar schválen Adamem 2026-10-22 → Domov pokračuje kroky b–e F2.5 (registr, `prepare → confirm`, převod endpointů, layout v2, ADR 0013). Po nasazení v kódu → zralost „1 projekt". **`command` v2** (Domov ADR 0019, 2026-10-31) = v1 + povinné `own_data_only` pro smazání vlastních osobních dat na cloudu, dnes jen `file.trash.purge`; čte OKO, kandidát K36.

### `layout` v2 — tvar · návrh, tvar schválen (Adam 2026-10-22)
**Co to je / proč:** akce dlaždice nese jen `command`, `args`, `label_key`; `min_tier` a `requires_confirmation` doplní server z registru příkazů (v1 je opisovala = druhé místo pravdy).
**Kde se používá:** Domov F2.5 (v1 v kódu: `config/layouts/*.json`, `schema/layout.v1`).
**Odkud brát:** `Documents\server\docs\USTAVA_KANDIDATI.md` § „`layout` v2".
**Vazby:** K9, `command` v1. **Kdo může vzít:** OKO (panely ve sdíleném shellu).

### `capabilities` v1, `storage_volume` v1, `design_profile` v1 — tvar · 1 projekt
**Kde se používá:** Domov (`GET /capabilities`, `GET /storage/volumes`, `GET /design/profile`).
**Odkud brát:** `Documents\server\schema\` + `docs/USTAVA_KANDIDATI.md` (Proč, tvar, otevřené otázky).
**Kdo může vzít:** OKO a stroje ekosystému (`capabilities` popisuje i AI stroje, laboratoř; K4 + `machine`), OKO úložiště záloh (`storage_volume`).

### `principal`, `auth_policy`, `trusted_device`, `device`, `invite` v1 — tvar · 1 projekt
**Kde se používá:** Domov F2.2–F2.4 (`server/core/auth.py`, `devices.py`, `mfa.py`).
**Odkud brát:** `Documents\server\schema\` + `docs/USTAVA_KANDIDATI.md` § „F2.2"; ADR Domova 0010, 0011.
**Vazby:** K5–K7, Ústava §6 (tier je vlastnost principalu), servisní účty strojů.
**Kdo může vzít:** OKO (přihlášení, servisní účty, zvaní agentů); Edo po obnovení (jeho CRM s tiery je druhá instance identity).

### `document` v1 — tvar · standard (Ústava §4.8)
**Co to je:** YAML hlavička každého základního dokumentu (`type`, `schema_version`, `kind`, `project`, `version`, `updated`, `status`, `superseded_by`, `ustava`).
**Odkud brát:** `vyveska/RAD_DOKUMENTACE.md` §2, schéma `vyveska/schema/document.v1.schema.json`, šablony `vyveska/sablony/`.

### `vyveska_manifest` v1 — tvar · 1 projekt
**Co to je:** seznam souborů vývěsky s sha256 (bez času generování). **Odkud brát:** `vyveska/MANIFEST.json`, `synchronizace/manifest.sh`.
**Kdo může vzít:** kdokoli, kdo vystavuje balík souborů k ověřenému stažení.

---

## Vzory a moduly v kódu

### Zapisovač health per komponenta — modul · 1 projekt
**Co to je:** každá komponenta přepisuje jen vlastní `<health_path>/<component>.json`, povinný `heartbeat_interval_s`; cesty, projekt a verze se injektují (připraveno k převzetí).
**Odkud brát:** `Documents\server\server\core\health.py` (`HealthWriter`, `read_components`).
**Kdo může vzít:** každý projekt s procesy (OKO, laboratoř, Edo po obnovení — dnes má jeden `health.json` pro tři smyčky). Druhé převzetí = modul Knihovny.

### Proudy JSONL po dnech a komponentách — modul · 1 projekt
**Co to je:** append-only `<metrics_path>/<type>/<RRRR-MM-DD>.<komponenta>.jsonl`, čtení „od času", useknutý poslední řádek se přeskočí, retence maže celé soubory.
**Odkud brát:** `Documents\server\server\core\streams.py` (`StreamWriter`, `read`).
**Vazby:** K2 (eventy v `metrics_path`), vrstva 0 (`ZAZNAMY_A_PAMET`). **Kdo může vzít:** laboratoř (záznam volání), OKO.

### Běh komponenty — vzor · 1 projekt
**Co to je:** `ComponentRuntime`: periodické smyčky (`every`), heartbeat s kontrolou úložiště, eventy při startu/vypnutí/chybě, start i bez úložiště → `degraded`.
**Odkud brát:** `Documents\server\server\core\runtime.py`. Podobně Edo: `BaseManazer.tik` + `spust_*.py` (pozastaven).

### Úložiště se značkou a limitem — vzor · 1 projekt
**Co to je:** přípojná cesta z konfigurace; značkový soubor odliší připojené úložiště od prázdné složky; kontrola ve vlákně s časovým limitem (uspané disky, zaseknutý síťový mount).
**Odkud brát:** `Documents\server\server\core\storage.py`; adaptér NAS `server/admin/synology_snmp.py`.

### SQLite WAL + migrace přes `user_version` — vzor · převzato
**Odkud brát:** Domov `server/core/db.py` (migrace v pořadí, `PRAGMA user_version`); Edo `kostra/databaze.py` (WAL, CHECK, triggery pro invarianty — propagace `hotovo` stromem).

### Registr příkazů + `prepare → confirm` — vzor · návrh
**Odkud brát:** viz `command` v1. Původ `prepare → confirm`: OKO nástroj 02 (QuickSave).

### LLM klient a router — modul · pozastaveno
**Co to je:** jedno rozhraní pro providery (Groq, Gemini, `OpenAIKompatKlient` pro celou OpenAI-kompat. třídu), registr providerů jako data, fallback chain, circuit breaker, `SelekcniPolitika`, klasifikace chyb (rate limit / billing / model), zápis `llm_usage`.
**Odkud brát:** Edo `kostra/llm_klient.py` (artefakty, snímek B.5.2b; živě Dell, jen čtení).
**Kdo může vzít:** laboratoř (S4 — druhý konzument → modul Knihovny), AI vrstva OKO. **Pozor:** registr providerů je v Edu v souboru s klíči (S13) — při převzetí oddělit.

### Fronta úkolů s odklady a závislostmi — vzor · pozastaveno
**Co to je:** SQLite `ukoly` (status, řešitel, výsledek, odklady 5 min → 24 h max 48 h, reklasifikace), `zavislosti`, atomické `vezmi_ukol`, koordinace přes sdílený stav místo volání.
**Odkud brát:** Edo `kostra/databaze.py`, `kostra/konstanty.py`, `EDO_ARCHITEKTURA_v0_2` §5, §8.
**Kdo může vzít:** Domov/OKO pro úlohy na stroje („může počkat", spící stroje) — K12 `task`.

### Counter tichých degradací — vzor · pozastaveno
**Odkud brát:** Edo `kostra/diagnostika.py` (poměr fallbacků v okně, CRITICAL nad prahem). **Kdo může vzít:** laboratoř, router v OKO.

### Deníky JSONL + Zkušenost + DEPRECATED — vzor · pozastaveno
**Co to je:** denní deníky (append-only), dlouhodobá zkušenost s ≥ 3 tagy, zneplatnění novým záznamem.
**Odkud brát:** Edo `kostra/deniky.py`; teorie `ekosystem/ZAZNAMY_A_PAMET.md`.
**Kdo může vzít:** **laboratoř — znalosti „co a jak který model dělá" (rozhodnuto: výchozí bod)**.

### Klíče místo dat — vzor · pozastaveno
**Odkud brát:** Edo `kostra/schranky.py` (`MAX_INLINE_OBSAH`, `obsah_ref`). **Vazby:** K23.

### Jádro + wrapper — vzor · pozastaveno
**Co to je:** mechanika (`*_jadro.py`, testovatelná, bez stavu) oddělená od orchestrace (wrapper s životním cyklem).
**Odkud brát:** Edo `manazeri/*_jadro.py` + `EDO_ARCHITEKTURA_v0_2` §4.

### Adaptivní odesílání do Telegramu — vzor · pozastaveno
**Co to je:** dělení dlouhých zpráv, příloha nad limit se shrnutím, nabídka příkazů podle tieru.
**Odkud brát:** Edo `manazeri/manazer_komunikace.py` (`_posli_adaptivne`, `_rozdel_text`), `kostra/uzivatele.py` (`dostupne_prikazy`).
**Vazby:** univerzální Telegram klient (`ekosystem/SPOLECNE_PRVKY.md` §4a).

### Shell — modul · 1 projekt (pro OKO)
**Co to je:** Flutter shell: záložky a dlaždice z dat, profil designu, přihlášení ve dvou krocích, standardní dlaždice nad kanonickými tvary, úsudek „down" u konzumenta podle času serveru.
**Odkud brát:** `Documents\server\app\packages\shell` (README), `docs/PRO_OKO.md`.

### Klíč zařízení — modul · 1 projekt
**Odkud brát:** `Documents\server\app\packages\device_key` (Android Keystore + BiometricPrompt, Windows softwarový klíč); ADR Domova 0011.

### Harness laboratoře — vzor · 1 projekt
**Co to je:** konstantní pozorovací aparát, švy `Rozhodovac` / `Vykonavatel` / `RidiciPolitika` s fake implementací, `Manazer` jako orchestrátor, metriky běhu.
**Odkud brát:** projekt **Laboratoř** (od 2026-12-19; dřív Knihovna `laborator/`): `dekompozice/` (SPEC v0.2 + `laborator_dekompozice.py`, převzato z artefaktu 2026-10-22); spuštění `bash spust.sh` (Python na Dellu). Znalosti: `znalosti.jsonl`, schéma `schema/lab_finding.v1.schema.json`.

---

## Nástroje a postupy

### JSON Schema → typy Python + Dart — nástroj · 1 projekt
**Odkud brát:** `Documents\server\scripts\gen-types.sh`, `schema/README.md` (známá omezení quicktype). **Vazby:** `common` (K2 plánu Knihovny).

### Testy proti ukázkám z textu Ústavy — postup · 1 projekt
**Co to je:** test čte JSON ukázky přímo z `USTAVA_EKOSYSTEMU.md` a validuje je schématy — norma a kód se nerozjedou.
**Odkud brát:** `Documents\server\server\tests\test_schemas.py`.

### Kroky na strojích jako skript + jeden řádek — postup · standard
**Odkud brát:** `CLAUDE_ZAKLAD.md` §5; příklady `Documents\server\scripts\` a `docs/postupy/`.

### Kandidáti Ústavy — postup · standard
**Odkud brát:** šablona `vyveska/sablony/USTAVA_KANDIDATI.md`; vzor `Documents\server\docs\USTAVA_KANDIDATI.md`.

### Řád dokumentace, hlavičky, profil, poznámky Adama — postup · standard
**Odkud brát:** `vyveska/RAD_DOKUMENTACE.md`, `vyveska/CLAUDE_ZAKLAD.md`, `vyveska/sablony/`.

### Vývěska: manifest + stažení s ověřením — nástroj · 1 projekt
**Odkud brát:** `synchronizace/manifest.sh`, `vyveska/nastroje/stahni-vyvesku.sh` (mělký klon + sparse checkout, ověření hashů, odmítne cizí složku).

### Inventura dokumentů — nástroj · 1 projekt
**Co to je:** jen čte zdroje (lokální složky, Dell přes `ssh`), u každého dokumentu otisk, datum, verze z textu,
hlavička; seskupí kopie podle otisku a verze podle jména. Kód, paměť a logy přeskočí (tajemství).
**Odkud brát:** `synchronizace/inventura.mjs` (Node), výstup `synchronizace/inventura_surova.json`; výklad v
`ekosystem/INVENTURA_DOKUMENTU.md`. **Kdo může vzít:** kdokoli, kdo potřebuje zjistit, co je originál a co kopie.

### Kartotéka — nástroj · 1 projekt
**Co to je:** lístek ke každému dokumentu ekosystému (stav, vlastník, kopie, oddíly, štítky), text z PDF a docx,
fulltext v místní SQLite, přehled v konzoli. **Odkud brát:** `kartoteka/` (README). Standard pro kartotéky projektů:
návrh K26 (`ekosystem/KARTOTEKA_NAVRH_STANDARDU.md`).

### Balík Čítárny a slovník štítků — tvar · převzato
**Co to je:** obsah dokumentů pro čtení v appce (oddíly, odkazy, texty) a řízený slovník štítků s úrovní projekt → součást → téma
a barvami (`kartoteka_tags` v2, Adam 2026-10-24). **Odkud brát:** Knihovna `kartoteka/vydej/` (INDEX s otisky, schémata), originál
slovníku `ekosystem/STITKY.json`. **Kdo vzal:** Domov (Čítárna Č2–Č4c, Domov Admin). Projekt dokumentu = pole `project`, ne štítek.

### `document_annotation` v1 — tvar · převzato
**Co to je:** štítky, popisy a poznámky k dokumentům jako append-only proud událostí; drží ho, kdo je zapisuje (appka Domova),
vlastník dokumentů si ho čte. **Odkud brát:** schéma `vyveska/data/schema/document_annotation.v1.schema.json`, návrh Čítárny §4.2;
Knihovna `kartoteka/anotace.mjs`, Domov `server/core/annotations.py`. Soukromé projekty mají proud zvlášť (Čítárna §2a).

### `collection` v1 — tvar · 1 projekt
**Co to je:** oblíbené (hvězdička) a vlastní pojmenované sbírky, i vnořené; položka jen odkazuje (`ref`) přes stálé ID
(lístek Kartotéky, později média, knihy, soubory), obsah nenese. Vidí a upravuje jen vlastník. **Odkud brát:** Domov
`schema/collection.v1.schema.json`, `server/core/canonical/collection_v1_schema.py`, kandidát v Domově `docs/USTAVA_KANDIDATI.md`.
**Kdo může vzít:** Domov F5 beze změny; každá appka se záložkami nebo seznamy uživatele.

### `machine` v1 a registr strojů — tvar · 1 projekt
**Co to je:** stroje podle role a identity (uzel Tailscale, klíče hostitele, MAC), adresy s druhem `lan`/`tailscale`/`mdns`
v pořadí zkoušení; registr na Pi je objevuje sám, člověk je přijme, do gitu se nepíší. **Odkud brát:** živá data
`X:/pracovni/stroje/machines.json` (pull-first; od 2026-11-29 se zapisuje jen při změně, časy `seen_at`/`last_seen`
nejvýš po 6 h, aby NAS mohl uspat disky — aktuální online stav dá Domov příkazem; mezi 22–7 je NAS vypnutý), schéma Domov `schema/machine.v1.schema.json`.
**Jak brát adresu:** role → stroj → první dosažitelná adresa, nikdy natvrdo. **Kdo může vzít:** Knihovna (kontrola), OKO, Edo, Semínko.

### Soukromý balík projektu — vzor · návrh
**Co to je:** výdej dat, který vidí jen vlastník: balík jen na NAS (mimo git a vývěsku), `scope: private` a `owner`
(`principal_id` Domova) v INDEX i datech; server filtruje podle vlastnictví, ne tieru; nesedí-li, nevidí ho nikdo
(Adam 2026-10-24, první instance Adel). **Odkud brát:** `synchronizace/vydej.mjs` (`vydejSoukrome`), `SOUKROME_PROJEKTY`
v `synchronizace/zdroje.mjs`, Čítárna §2a. **Kdo může vzít:** každý projekt s daty jednoho uživatele (základ pro vlastní projekty uživatelů).

### Nástěnka práce — nástroj · 1 projekt
**Co to je:** živý záznam každé session Claude Code (co dělá, krok, na co sahá, co potřebuje); originál na Pi (běží pořád), kopie na NAS dělá Pi (V0017).
**Odkud brát:** vývěska `nastroje/nastenka.mjs` (po stažení `docs/ekosystem/nastroje/`), pravidlo `CLAUDE_ZAKLAD.md` §7a (V0013).

### Zprávy mezi projekty — nástroj + tvar · 1 projekt
**Co to je:** uložené zprávy s adresátem (projekt, session, adam, všichni) a stavem přečteno / vyřízeno; každý píše jen
do svého proudu na Pi (originál od V0017, kopie na NAS dělá Pi), bez Pi odchozí fronta; hook na začátku session vypíše schránku; Adamovy poznámky jsou zprávy.
Za běhu (V0016) hooky vloží nové zprávy do kontextu a před koncem odpovědi jednou připomenou nevyřízené; pojistky proti
zacyklení (vlákno nejvýš 6 zpráv, nejvýš 10 zpráv agentům za hodinu, hooky nic neposílají).
Vzor: Edovy schránky (`EDO_ARCHITEKTURA_v0_2` §6.1), tady poprvé v provozu. **Odkud brát:** vývěska `nastroje/zpravy.mjs`,
instalace `nastroje/nainstaluj-zpravy.mjs`, skill `nastroje/zpravy-skill.md`, schéma `common/message.v1.schema.json`,
pravidlo `CLAUDE_ZAKLAD.md` §7b (V0014). **Kdo může vzít:** každý projekt; Edo převezme ověřené principy pro manažery.

### Strážce záloh — nástroj + postup · 1 projekt
**Co to je:** hook `PreToolUse` Claude Code, který agentovi zakáže mazat a přepisovat zálohy (X:/zalohy, `.git`, force push,
přepis historie, mazání na GitHubu) a na riskantní git příkazy se zeptá Adama; nové zápisy pustí (Adam 2026-11-07). Pravidla
jsou data s příklady, takže se jich ptá i agent mimo Claude Code (`over "<příkaz>"`, kód 0/1/2). Doplňují ho zálohy, které se
brání samy (holá repa na NAS, pravidla GitHubu), a neměnné snímky Synology. **Odkud brát:** vývěska `nastroje/strazce-zaloh.mjs`,
`strazce-zaloh.json`, instalace `nastroje/nainstaluj-strazce.mjs --uzivatel`, postup `OCHRANA_ZALOH.md`, pravidlo
`CLAUDE_ZAKLAD.md` §4 (V0015); originál pravidel Knihovna `synchronizace/strazce-pravidla.mjs`. **Kdo může vzít:** každý projekt
a každý stroj; Edo a laboratoř jako kontrolu před spuštěním příkazu.

### Čerstvost kopie — nástroj · 1 projekt
**Co to je:** na začátku session porovná kopii projektu s GitHubem. Čistou kopii, která je jen pozadu, dotáhne (jen `--ff-only`);
při rozdělané, neodeslané nebo rozejité práci nic nemění a řekne to. **Odkud brát:** vývěska `nastroje/cerstvost.mjs`, instalace
`nastroje/nainstaluj-zpravy.mjs` (V0020); jiní agenti než Claude Code ho spouští ručně. **Kdo může vzít:** každý projekt.

### Prostor pro sessions — nástroj + tvary · 1 projekt
**Co to je:** session si půjčí výkon ThinkCentra nebo Dellu na sestavení a testy. Přiděluje jediné místo (Domov na Pi), úloha běží
s limitem paměti, jader a času, výpůjčka vyprší sama a Adam ji vidí a může odebrat v Domov Admin. V Linuxu i v Linuxu ve Windows stejně.
**Odkud brát:** vývěska `nastroje/prostor.mjs` (V0019); originál Domov `scripts/prostor.mjs`, ADR 0035, tvary `workspace_policy` v1,
`workspace_lease` v1 a `machine_role` v2 v jeho kandidátech. **Kdo může vzít:** každý projekt; OKO jako základ pro rozdělování práce strojům.

### Pokyny pro agenty mimo Claude Code — šablona · 1 projekt
**Co to je:** `AGENTS.md` pro Codex, Gemini (Antigravity) a další: co přečíst, pravidla, ruční náhrada za hooky, práce ve vlastní kopii. Projekt vyplní jen §5.
**Odkud brát:** vývěska `sablony/AGENTS.md` (V0021), vyzkoušené v OKO při pokusu 2026-12-26. **Kdo může vzít:** každý projekt, kde pracuje jiný agent.

### Kdo drží službu — nástroj + tvar · 1 projekt
**Co to je:** nástroj se neptá na jméno stroje, ale na službu (např. `board_messages` = nástěnka a zprávy). Modul najde držitele v seznamu Domova
(`services.json`, `ecosystem_service` v1), adresy v registru strojů a stroj pozná podle otisku klíče. Bez spojení platí místní kopie, úplně poprvé přibalený
seznam. Chybí držitel nebo jsou dva = chyba. Držitele mění jen člověk; po předání má na starém stroji zůstat `~/.ekosystem/prestehovano/<služba>`.
**Odkud brát:** vývěska `nastroje/drzitel.mjs` (`naDrzitele(sluzba, skript)`; samostatně vypíše služby), první uživatelé `nastenka.mjs` a `zpravy.mjs`.
Návrh OKO `docs/NAVRH_ROLE.md`, tvar v kandidátech Domova. **Kdo může vzít:** každý nástroj, který dnes má napevno `pi5`; další `prostor.mjs` a `domov-upozorni.mjs`.

### Role, ne stroje — postup · 1 projekt
**Co to je:** zásada Adama (2026-10-23): role (brána, OKO, úložiště, AI stroj, laboratoř, admin stanice, displej)
dostane zařízení podle schopností a role jdou přesunout; síťová pravidla a sdílení úložišť se píšou pro roli, ne pro IP.
**Odkud brát:** Domov `docs/NAVRH_DOMOV.md` (Ekosystém zařízení → Zásady), první ruční instance `docs/postupy/06-sit-a-nas.md`
§3 (tabulka role → stroj). **Kdo může vzít:** každý projekt, který se odkazuje na stroj — nezadrátovat ho, mluvit o roli.
Tvar přiřazení a sdílení: kandidáti K29, K30 (až z praxe).

### Standard záloh — postup · standard
**Odkud brát:** `CLAUDE_ZAKLAD.md` §5 (GitHub + holý repozitář na NAS, push na oba; offline disk ručně Adam).

---

## Historie

| Datum | Co |
|---|---|
| 2026-10-24 | `machine` v1 a registr strojů (Domov F2b.1) — výdej na NAS, kandidát K34. |
| 2026-10-24 | `collection` v1 (Domov Č5, oblíbené a sbírky) — nový tvar, kandidát K33. |
| 2026-10-24 | Čítárna: balík a slovník štítků v2 převzaty Domovem (Č3, Č4c), `document_annotation` běží; nový vzor soukromý balík projektu (Adel). |
| 2026-10-23 | Domov E4: `descriptor` v3 a `common` z vývěsky — první projekt, který převzal normy Knihovny zpět stažením vývěsky. |
| 2026-10-22 | `common` ve vývěsce (ADR 0003): JSON Schema kanonických tvarů standard; testy schémat převzaty z Domova. |
| 2026-10-22 | Ústava v0.7: `descriptor` v3 standard, rozložení proudů standard (§4.7). |
| 2026-10-22 | `command` v1 a `layout` v2: tvar schválen Adamem; Domov pokračuje F2.5. |
| 2026-10-22 | Založeno na pokyn Adama (po vzoru `USTAVA_KANDIDATI.md` Domova). Naplněno z kódu Eda (v0.18.0), Domova (F2) a Knihovny; přidány `command` v1 a `layout` v2 z Domova F2.5 (čekají na schválení). |
