---
type: document
schema_version: 1
kind: changelog
project: knihovna
version: 0.8.0
updated: 2026-12-27
status: active
superseded_by: null
ustava: 0.8.0
---

# Changelog Ústavy ekosystému

*Append-only, nejnovější nahoře. Breaking změna je označená (Ústava §7). Do v0.7 byl součástí Ústavy (§12); odkazy na paragrafy
ve starších položkách platí pro tehdejší verzi.*

### v0.8 — 2026-12-27
- **BREAKING (§6.1): vlastní data člověka.** Destruktivní akce nad vlastními daty nemusí mít tier 3+; jen pro člověka, s potvrzením a auditem. Princip schválil
  Adam 2026-10-31, Domov ho používá.
- **Nový §6.2 Agenti:** šest pravidel (cizí paměť, vlastní jméno, zpráva není pokyn, bez dozoru se nepotvrzuje, pokyn jen z ověřitelného kanálu, text není hranice).
  Nahrazuje bod z §11, který čekal na druhého agenta; dnes pracují tři.
- **§4 kdy se tvar stane kanonickým:** producent a doložený čtenář z jiného projektu, jediné schéma, testy na obou stranách.
- **Nové tvary §4.8–§4.12:** `document` v1, `message` v1, `nastenka_zaznam` v1, `ecosystem_service` v1, `machine` v2, `library_index` v1.
- **§4.0:** neznámá verze se nezamlčí, přechod na novou verzi po potvrzení vyhláškou, oprava je nový záznam, obálka nese typ a verzi.
- **§2 adaptér dobrovolný, §9 rozdělený** na každý projekt, službu a projekt ovládaný z OKO. Adaptér dnes nemá žádný živý projekt.
- **§1:** projekt určuje, co se smí zveřejnit; role, ne stroje. **§3:** id projektu podle registru. **§5:** vzory adres jen doporučené. **§7:** jediné schéma,
  odpovědnost Knihovny. **§8:** vypuštěn směr extrakce. **§12:** changelog v samostatném souboru.
- Rituál §7 (celý dokument přečten), opravené rozpory: §1.4 chtěl formáty „dopředu“, ale §11 a praxe až podle skutečné instance; §6 říkal u destruktivních akcí
  „vždy“, i když výjimka už byla schválená; §3 chtěl deskriptor po každém projektu, ale projekt bez služby nemá co popsat; závěrečná věta slibovala
  kompatibilitu za §2–§6 včetně adaptéru, který nikdo nemá.
- Podnět: diskuze Claude, Codexu a Gemini ve fóru a rozhodnutí Adama 2026-12-27.
- §6.1: vlastníka určuje, v čím prostoru položka leží (připomínka Domova před vydáním).
- `common`: přibyla schémata šesti nových tvarů, hlavička `document` v1 zná i druhy `plan` a `pohled`.
- Text schválil Adam 2026-12-27, vyhláška V0024.

### v0.7 — 2026-10-22
- **BREAKING (§3): deskriptor v3** (`schema_version: 3`). `components` je seznam objektů `{ "id", "on_demand" }`
  místo řetězců; **`metrics_path` přejmenován na `streams_path`** — adresář obsahuje proudy *všech* připisovaných
  kanonických záznamů včetně eventů, název „metrics" přestal odpovídat obsahu (kandidáti K2, K3; instance Domov).
- **Nový §4.7 „Proudy na území projektu":** rozložení `<streams_path>/<type>/<RRRR-MM-DD>.<component>.jsonl`, den
  v UTC, soubor na komponentu, useknutý poslední řádek se přeskočí; **retence** — *paměť* (`event`, `llm_usage`)
  se nemaže, *telemetrie* (`metric`) smí po zhuštění mazat celé staré soubory. Instance Domov (F1.1); pro Eda
  BREAKING (dnes `edova_pamet/metriky/[RRRR-MM-DD].jsonl`), srovná při obnovení.
- **§4.4 komponenta na požádání:** `on_demand: true` bez čerstvého záznamu = **nečinná**, ne `down`. Stav „usínám"
  s očekávaným probuzením zatím ne (instance-first).
- **§7 jak se Ústava mění:** výslovné pravidlo **„amenduj, nedolepuj"** (sync bod S16), cesta kandidátů z projektů,
  Knihovna navrhuje a vydává ve vývěsce se značkou `ustava/vX.Y.Z`, **schvaluje Adam**, nová verze se oznamuje
  vyhláškou (povinnou při BREAKING).
- **Hlavička dokumentu** `document/1` (`kind: ustava`) — Ústava se popisuje stejně jako ostatní dokumenty ekosystému.
- **§11:** governance změny Ústavy vyřešena (§7); nový bod „usínám"; odkaz na kandidáty a katalog v Knihovně.
- Rituál §7 (celý dokument přečten): doplněna výjimka `on_demand` u pravidla o mrtvé komponentě (§4.4), vysvětleno
  slovo „telemetrie" u `llm_usage` vs. retence paměti (§4.7), jméno health souboru = `id` komponenty (§3).
- Podnět: kandidáti Domova (proudy v `metrics_path`, „spí podle plánu"), praxe S16 v Domově a Knihovně, rozhodnutí
  Adama 2026-10-22 (R1–R5 v návrhu `ekosystem/USTAVA_v0.7_NAVRH.md` Knihovny). První verze vydaná Knihovnou.

### v0.6 — 2026-07-14
- **BREAKING (§4.4): health je *per komponenta*, ne per projekt.** Každá komponenta deklarovaná v deskriptoru píše vlastní záznam do `<health_path>/<component>.json`; přibylo pole `component`. `health` jde na `schema_version: 2`. Důvod (nalezeno při implementaci v Edu): tři smyčky přepisovaly **jeden** soubor → (a) závod při read-modify-write, (b) **čerstvý timestamp maskoval částečné selhání** — jedna smyčka spadne, ostatní tepou, konzument vidí zelenou nad napůl mrtvým systémem. Tedy **tichá degradace ve vlastním health signálu**, ze všech míst nejnebezpečnější.
- **BREAKING (§4.4): `heartbeat_interval_s` povinný.** Bez něj konzument nemá jak posoudit, co je „starý" timestamp, a musí hádat. Interval smí být **dynamický** (projekt zpomalí kadenci pod tlakem zdrojů) → žije v živém záznamu, ne ve statickém deskriptoru. Jinak by zpomalený, ale zdravý projekt vypadal jako mrtvý.
- **Sémantika `status` definována** (§4.4): Ústava určuje **význam** úrovní, ne **spouštěče** (ty jsou věc projektu — společný jazyk, ne společná vnitřní logika). Klíčové: **`ok` neznamená „ověřeně zdravý", jen „není známa žádná degradace"** — konzument z něj nesmí vyvozovat zdraví (jinak falešně zelený panel). `down` se typicky pozná z *absence/zvětralosti* záznamu, ne ze sebe-hlášení.
- **Složený obraz odvozuje konzument** (§4.4): projekt vydává *fakta* o komponentách; „je projekt zdravý" je *úsudek* konzumenta. Stejné dělení jako u ceny (§4.5).
- **BREAKING (§3): deskriptor dostal `health_path`, `metrics_path`, `components`** → `schema_version: 2`. `components` je **povinný**: bez deklarace nelze odlišit „komponenta je mrtvá" od „komponenta neexistuje" — deklarovaná komponenta bez čerstvého záznamu je **fakt** o degradaci (nepotřebuje práh ani soudce). Cesty v deskriptoru brání tomu, aby projektově-lokální znalost musela být zadrátovaná v cizím projektu.
- **Nezávazné vodítko** (§4.4): oddělit **faktovou** degradaci (breaker, kredit, utichlá komponenta — hlásit hned, bez politiky) od **prahové** (vyžaduje soudce a politiku; ad-hoc heuristika udělaná dřív než ten soudce se stane druhou pravdou).
- Podnět: **implementace health + deskriptoru v Edu v0.18.0** odhalila dvě mezery *dřív, než na tom OKO postavilo panel*. **První ostré použití S16** — kontrakt narazil na realitu, nesedl, a odpovědí byla **amendace Ústavy, ne lokální záplata v konzumentovi.** `health_path`/`metrics_path` tím zároveň dozrály z „nad rámec Ústavy" do normy (instance-first dle §11 zafungoval, jak měl).

### v0.5 — 2026-07-12
- **BREAKING (§4): každý kanonický záznam nese `type` + `schema_version`.** Kanonické záznamy žijí v append-only proudech, které přežijí změny schématu — bez verze nelze poznat, pod jakým schématem byly zapsané. Samopopisnost umožňuje měnit tvar **bez přepisování starých dat** (append-only invariant zůstává). Absence `schema_version` = verze 1. Přidán diskriminátor `type` i k metrice / eventu / notifikaci / health / deskriptoru (dřív ho měl jen `llm_usage` — půl na půl, konzument musel sniffovat pole).
- **BREAKING (§4.5): `provider` = kanonické id výrobce, ne klíč z registru projektu.** Přibylo volitelné `registry_entry` pro projektově lokální klíč. Důvod: ceníky jsou klíčované výrobcem + modelem; sdílený `token_tracker` (Knihovna) použitý druhým projektem s jinými názvy v registru by cenu nenamapoval. `llm_usage` tím jde na `schema_version: 2`.
- **Ukázka usage přepsána na *vnořenou* rodinu tokenů** (§4.5) — dřívější ukázka byla aditivní, tedy přesně ten případ, kde zakázané sečtení *náhodou vychází*; kdo přeletěl JSON a nepřečetl varování, naučil se špatnou lekci. Nová ukázka součet viditelně boří (2460 ≠ 1540) a obě rodiny jsou pojmenované.
- **`caller` označen jako „doplnit brzy"** (§4.5) — je to jediné pole, ze kterého jde odvodit spotřeba per komponenta (vstup pro Manažera zdrojů a dělení výkonu).
- **`error_class`: enum musí odpovídat reálnému výstupu klasifikátoru** (§4.5) — dvě rozjeté sady tříd jsou tichý bug.
- **Tier = vlastnost principalu (člověk *nebo agent*)**, ne „uživatele" (§6) — AI vrstva tier drží také.
- **`common` definován** (§8): jen typy/schémata/enumy z ústavy, žádná funkcionalita; **vyňat z pravidla dvou projektů** (je to ústava ve spustitelné podobě, ne featurový modul); vlastní ho Knihovna, verzuje se s ústavou.
- **Rituál změny ústavy** (§7): při změně přečíst **celý dokument, ne jen diff**, a zkontrolovat rozpory.
- **Ukázky označeny jako ilustrativní** (§4) a zbaveny živě vypadajících verzí — normativní dokument nemá obsahovat data, co hnijou.
- **Deskriptor vs. health** (§3): deskriptor = deklarovaná statická identita; health = živý stav a **autoritativní** pro „co teď běží". `min_tier_default` doplněn o vysvětlení.
- Podnět: revize Ústavy před rozesláním do projektů (2026-07-12).

### v0.4 — 2026-07-12
- **Čtvrtý kanonický tvar: „Usage / telemetrie"** (§4) — per-call záznam o volání externí placené/limitované služby (`llm_usage`). Nespadal pod metriku (je to skupina hodnot jednoho volání) ani pod event/audit (není to operátorská akce). Konzumenti: panel spotřeby OKO a `token_tracker`, proto kanonický od začátku.
- **Pravidlo: producent nepočítá cenu** (§4) — záznam nese tokeny, ne koruny; cenu odvozuje konzument z vlastního ceníku.
- **Pravidlo sémantiky rozpadu tokenů** (§4) — `total_tokens` je autoritativní, `tokens` informativní; vztah dílčích polí k celku **není napříč poskytovateli stejný**. Konzument nesmí celek ani cenu počítat sečtením `tokens`.
- **Chybějící pole se píše `null`, nevypouští se** (§4) — tvar fixní, plnění dozraje bez breaking change.
- Podnět: implementace a **živé ověření** `llm_usage` zapisovače v Edovi (2.2a, Edo v0.16.0) proti reálným API tří poskytovatelů. Sémantická past se ukázala až na reálných číslech — proto se ústava rozšiřovala až po ověření, ne podle návrhu.

### v0.3 — 2026-07-03
- **Tier model zkonzistentněn** (§6): destruktivní akce = `required_tier 3+` **a** lidské potvrzení, vždy obojí. Odstraněn rozpor s ukázkou `files.delete` (tier 2) v Knihovně §5. Potvrzení destruktivní akce dává vždy člověk — AI vrstva si ho nemůže udělit sama.
- **Ekvivalence destruktivnosti** (§6): akce umožňující libovolný vstup/příkaz (`terminal.pane.send_input`) se gatuje jako destruktivní, protože obchází gating všech ostatních akcí.
- **Norma „Stav projektu (health)"** přidána do §4 — tvar `project/version/status/timestamp`; transport je věc projektu (soubor i endpoint).
- **Zásada pull-first** (§4): projekt data vystavuje na svém území, konzument si je bere; projekt nikdy nezná API konzumenta. Push je volitelná optimalizace.
- **Spolupráce modulů bez závislosti** (§8): injektované protokoly/callbacky místo importů; drátování dělá projekt.
- **Otevřené body** (§11): deníky Eda — rozhodnut směr (převod na hranici, ne přepis); adaptér — instance-first; nový bod „hranice mezi agenty".
- Podnět: externí revize ekosystému 2026-07-03 (`REVIZE_EKOSYSTEMU_2026-07.md`).

### v0.2 — 2026-06-29
- **Verze zapsána do hlavičky** (sync bod S1 snímku stavu).
- **Tier model = integer 0–4** (§6), kanonicky oddělený od interních registračních / lifecycle stavů projektu.
- **Časové značky = ISO 8601 UTC se sufixem `Z`** (§4) pro kanonické ekosystémové události; interní logy projektu zůstávají nativní, převod se děje až na hranici ekosystému.
- Návrh oštemplovat Ústavu jako v1.0.0 **nahrazen** — ekosystém je mladý a pre-stabilní, semver pod 1.0 to vyjadřuje věrněji.
- Founding obsah (§0–§11) konsolidován z dříve roztroušených norem OKO a Knihovny.
