---
type: document
schema_version: 1
kind: ustava
project: knihovna
version: 0.7.0
updated: 2026-10-22
status: active
superseded_by: null
ustava: 0.7.0
---

# Ústava ekosystému

*Závazný cross-project kontrakt. Definuje **minimální rámec**, který musí splnit každý projekt — současný (Edo, OKO, Knihovna) i budoucí — aby byl součástí ekosystému a dal se na něm stavět. Sjednocuje normy rozeseté po specifikacích OKO a Knihovny.*

**Verze:** 0.7
**Status:** základní dokument ekosystému (2026-06-28, revize 2026-10-22). Originál a schválenou verzi vydává Knihovna ve vývěsce (§7). Živý, ale **mění se pomalu** — je to ústava, ne katalog featur. Verzovaný (semver, viz §7; changelog §12).

> **Pozor na dvě „ústavy".** Tahle ústava řídí *interoperabilitu mezi projekty*. Edova vlastní ústava (immutable core agenta v `EDO_BEZPECNOST_SEBEMODIFIKACE_A_OBNOVY`) řídí *vnitřní invarianty Eda* a do téhle nepatří. Různé vrstvy, různé domény.

---

## 0. Co ústava je a co není

**Je:** nejmenší množina pravidel a kontraktů, kterou projekt musí ctít, aby si s ostatními rozuměl — formáty dat, konvence API, jak se připojí k OKO, přístupový model, verzování.

**Není:** katalog funkcí, návod, ani předpis vnitřní architektury projektu. Nestandardizuje, jak projekt funguje uvnitř — jen jak komunikuje navenek. (Záměrné hranice viz §10.)

Vůdčí zásada: **standardizuj jen to, co teď reálně potřebuje interoperabilita.** Předspecifikovat víc, než kolik projektů máš, je předčasná abstrakce. Minimální rámec teď, rozšiřovat z prokázané potřeby.

---

## 1. Základní principy (invarianty ekosystému)

Šest závazků, které sdílí každý projekt:

1. **Data vs. displej.** Projekt vystavuje *data*, ne obrazovky. Logika počítá v nástroji; displej jen kreslí. Každý další displej (web, appka) je tím levný.
2. **Generický shell + adaptér.** OKO je projektově-agnostický shell. Každý projekt dodá *adaptér* (§2), který deklaruje, co vystavuje. Přidat projekt = napsat adaptér, ne sáhnout do shellu.
3. **Knihovna drží kód a normy, ne data.** Sdílený *modul* je kód. *Data* (zálohy, paměť, stav) patří projektu. Hranice: modul = kód; záloha = data.
4. **Normy teď, moduly potom.** Datové formáty a konvence se dohodnou *dopředu* (kvůli kompatibilitě). Sdílené *moduly* se extrahují *pozdě* — pravidlo dvou projektů (§8).
5. **Trvanlivost je věc projektu.** Každý projekt si zodpovídá za vlastní zálohy a obnovu. Referenční model je Edova vrstva obnovy (immutable append-only zálohy, time-deep, dumb-seed, paměť a kód jako oddělené domény). Ekosystém ji nestředí.
6. **Dokumentace žije u svého projektu.** Docs leží vedle kódu projektu (proti driftu). Centralizuje se *pohled* (panel dokumentace v OKO), ne *úložiště*. Výjimka: docs, co nepatří žádnému projektu (tahle ústava, ekosystémové normy) — ty žijí v Knihovně.

---

## 2. Kontrakt adaptéru projektu

Aby byl projekt ovladatelný z OKO, jeho adaptér **deklaruje**:

- **Připojení** — kam a jak (SSH / API přes Tailscale).
- **Datové feedy** — logy, statistiky, stav; každý typovaný proud, který umí panel zobrazit (§4).
- **Příkazy** — co jde spustit, ve formátu dle §5.
- **Kořen(y) souborů** — kde projekt žije.
- **Topologie** (volitelně) — uzly + hrany pro mapu projektu.
- **Bespoke panely** (volitelně) — projektově specifické pohledy.
- **Doporučené rozložení** (volitelně) — výchozí uspořádání plochy.

Co nejvíc panelů ať je *obecných s projektovými daty* (log viewer, graf metrik, správce souborů); bespoke minimum.

---

## 3. Deskriptor projektu

Každý projekt má strojově čitelný deskriptor — „občanku" pro ekosystém. Minimálně:

```json
{
  "type": "descriptor",
  "schema_version": 3,
  "project": "priklad",
  "version": "1.4.2",
  "repo": "git@.../priklad.git",
  "docs_path": "dokumenty/",
  "adapter_path": "oko_adapter/",
  "health_path": "stav/health/",
  "streams_path": "stav/proudy/",
  "components": [
    { "id": "komunikace", "on_demand": false },
    { "id": "projekty", "on_demand": false },
    { "id": "laborator", "on_demand": true }
  ],
  "min_tier_default": 1
}
```

- `min_tier_default` — minimální tier (§6), který projekt vyžaduje pro *jakýkoliv* přístup, pokud akce neurčí jinak. Podlaha, ne strop.
- **`health_path`** *(v0.6)* — **adresář** s health záznamy komponent (§4.4). Konzument v něm hledá `<component>.json` pro každou deklarovanou komponentu (jméno souboru = její `id`).
- **`streams_path`** *(v0.7, dřív `metrics_path`)* — adresář s append-only proudy **všech** kanonických záznamů (§4.1 metrika, §4.2 event, §4.5 `llm_usage`). Rozložení souborů a retence: §4.7.
- **`components`** *(v0.6, tvar v0.7)* — seznam komponent, které projekt tvoří. **Povinné.** Každá položka je objekt `{ "id", "on_demand" }`; obě pole povinná. Jednoprocesový projekt deklaruje jednu (např. `[{ "id": "main", "on_demand": false }]`).
  > **Proč povinné:** bez deklarace nelze odlišit *„komponenta je mrtvá"* od *„komponenta neexistuje"*. Deklarovaná komponenta (`on_demand: false`) bez čerstvého health záznamu je **fakt o degradaci** — a fakt nepotřebuje práh ani soudce.
  - `id` — stabilní jméno komponenty; health ji hlásí v poli `component` (§4.4).
  - `on_demand` *(v0.7)* — `true` = komponenta smí **záměrně neběžet** (velký AI stroj, laboratoř, cold storage, úloha spouštěná na požádání). Bez čerstvého záznamu je **nečinná**, ne mrtvá (§4.4).
- **Deskriptor vs. health (§4):** deskriptor je *deklarovaná, statická* identita (co projekt o sobě tvrdí v repu). Health je *živý* stav. Pro otázku „co teď reálně běží" je **autoritativní health**, ne deskriptor.
- **Cesty jsou relativní ke kořeni projektu.** Konzument nesmí žádnou cestu zadrátovat — celý účel deskriptoru je, aby projektově-lokální znalost nemusela žít v cizím projektu.

---

## 4. Datové formáty (normy)

Kanonické tvary. Kdo vystavuje tato data, vystavuje je takto.

> **Ukázky jsou ilustrativní** — hodnoty nejsou živá data a nemají se číst jako fakt o konkrétním projektu.

### 4.0 Samopopisnost: každý záznam nese `type` + `schema_version`

**Každý kanonický záznam povinně nese dvě pole:**

- `type` — který z kanonických tvarů to je (`metric` / `event` / `notification` / `health` / `descriptor` / `llm_usage`).
- `schema_version` — celé číslo, verze *toho tvaru*.

Důvod: kanonické záznamy žijí v **append-only proudech, které přežijí změny schématu**. Bez verze nelze poznat, pod jakým schématem byl záznam zapsán, a konzument musí hádat. Se samopopisností se **staré záznamy nikdy nepřepisují** (append-only invariant zůstává nedotčen) — jen se čtou podle své verze. Je to princip *self-describing memory s frozen meta-formátem* aplikovaný na hranici ekosystému.

Pravidla:
- **Absence `schema_version` = verze 1** (záznamy zapsané před tímto pravidlem). Konzument to tak musí číst.
- **Změna tvaru = inkrement `schema_version` toho tvaru**, ne přepis dat.
- **Konzument musí umět starší verze**, nebo je vědomě odmítnout — nikdy je tiše číst jako novější.

### 4.1 Časová řada (metrika)
```json
{
  "type": "metric",
  "schema_version": 1,
  "metric": "cpu_usage",
  "value": 42.3,
  "unit": "percent",
  "timestamp": "2026-06-28T14:00:00Z",
  "source": "server",
  "tags": { "project": "priklad" }
}
```

### 4.2 Event / audit záznam
```json
{
  "type": "event",
  "schema_version": 1,
  "event": "quicksave.confirmed",
  "actor": "operator",
  "actor_tier": 3,
  "timestamp": "2026-06-28T14:00:00Z",
  "context": { "tag": "...", "project": "priklad" },
  "result": "ok"
}
```

### 4.3 Notifikace
```json
{
  "type": "notification",
  "schema_version": 1,
  "level": "warning",
  "title": "Disk nad 80 %",
  "body": "Zbývá 18 GB.",
  "source": "metrics_collector",
  "timestamp": "2026-06-28T14:00:00Z",
  "actions": [
    { "label": "Spustit zálohu", "command": "backup.profile.run", "args": { "profile_id": "priklad-full" } }
  ]
}
```

### 4.4 Stav projektu (health) — *přidáno v0.3*
Každý projekt vystavuje triviální „žiju + verze". Potřebují ho hned dva konzumenti (service registry OKO, snímek stavu ekosystému).
```json
{
  "type": "health",
  "schema_version": 2,
  "project": "priklad",
  "component": "projekty",
  "version": "1.4.2",
  "status": "ok",
  "timestamp": "2026-07-03T14:00:00Z",
  "heartbeat_interval_s": 30,
  "detail": null
}
```

**Health je *per komponenta*, ne per projekt** *(v0.6)*. Každá komponenta deklarovaná v deskriptoru (§3) píše **vlastní** záznam do `<health_path>/<component>.json`. Jednoprocesový projekt má jednu komponentu — žádná výjimka, jedno pravidlo.

> **Proč per komponenta.** Kdyby víc procesů přepisovalo jeden společný soubor, (a) je to **závod** — read-modify-write ze tří procesů znamená ztracené zápisy nebo zámky, a (b) **čerstvý timestamp by maskoval částečné selhání**: jedna smyčka spadne, ostatní tepou dál, konzument vidí zelenou nad napůl mrtvým systémem. To je přesně **tichá degradace** — a ta se v health signálu nesmí objevit ze všech míst nejvíc. Vlastní soubor = hloupý zapisovač bez závodu; složený obraz si odvodí konzument.

**Pravidla:**

- **Přepisuje se, nepřipisuje.** Health je *snímek aktuálního stavu*, ne historie. (Vědomá výjimka z append-only disciplíny. Kdo chce *historii* zdraví, to je časová řada = metrika, §4.1.)
- **Čerstvost `timestamp` je liveness signál** — ne pole `status`. Starý timestamp se `status: "ok"` znamená *„naposled bylo ok, ale nikdo to neaktualizuje"* = komponenta neběží.
- **`heartbeat_interval_s` je povinný** *(v0.6)* — producent deklaruje, *jak často se hlásí*. Bez toho konzument nemá jak posoudit, co je „starý" timestamp, a musí hádat. Interval **smí být dynamický** (projekt může zpomalit kadenci pod tlakem zdrojů) — proto žije v *živém* záznamu, ne ve statickém deskriptoru. Konzument považuje komponentu za mrtvou, až když `now − timestamp` výrazně překročí deklarovaný interval (doporučeno ≥ 2–3×), ne při prvním zpoždění. *(Výjimka v0.7: komponenta s `on_demand: true` bez čerstvého záznamu není mrtvá, ale nečinná — viz „Komponenta na požádání" níž.)*
- **Transport je věc projektu** — soubor na disku, HTTP endpoint, cokoliv čitelného. Norma říká *tvar*, ne kanál.

**Sémantika `status` — co které slovo znamená** *(v0.6)*. Ústava definuje **význam** úrovní, ne jejich **spouštěče**; co v daném projektu degradaci způsobí, je věc projektu:

| Hodnota | Znamená |
|---------|---------|
| `ok` | Běží a **není známa žádná degradace.** ⚠️ **Neznamená „ověřeně zdravý".** Hloubka sebe-posouzení je věc projektu a smí být mělká. Konzument z `ok` **nesmí** vyvozovat zdraví — jen nepřítomnost *známého* problému. |
| `degraded` | Běží, ale se **známým omezením** (snížená schopnost, stále však obsluhuje). |
| `down` | Neplní funkci. Typicky se **nezjistí ze záznamu, ale z jeho absence/zvětralosti** — mrtvá komponenta o sobě zpravidla nenapíše, že je mrtvá. |

**Komponenta na požádání** *(v0.7)*. Komponenta deklarovaná v deskriptoru s `on_demand: true` (§3), která **nemá čerstvý** health záznam, je **nečinná (spí)** — konzument ji **nesmí** zobrazit jako `down` ani z ní vyvozovat degradaci projektu. Když běží, hlásí se stejně jako ostatní komponenty (vlastní `<component>.json`, `heartbeat_interval_s`) a platí pro ni celá tabulka výše. *(Stav „usínám" s očekávaným probuzením Ústava zatím nedefinuje — přijde s prvním strojem, který opravdu spí podle plánu.)*

**Složený obraz odvozuje konzument, ne producent** *(v0.6)*. Projekt vydává **fakta** o svých komponentách; „je projekt X zdravý" je **úsudek**, který si složí konzument z deklarovaných komponent + čerstvosti jejich záznamů. (Stejné dělení jako u ceny, §4.5: producent nepočítá odvozené hodnoty.)

> **Nezávazné vodítko k `status` (není norma, jen zkušenost):** oddělit **faktovou** degradaci (circuit breaker odpojil providera, došel kredit, deklarovaná komponenta utichla) od **prahové** („míra chyb je moc vysoká"). Fakta lze hlásit hned a bez politiky. Prahy vyžadují soudce a definovanou politiku — a ad-hoc heuristika vytvořená dřív než ten soudce se stane druhou pravdou, které si pozdější řádné posouzení odporuje.

### 4.5 Usage / telemetrie (per-call záznam) — *přidáno v0.4, tvar změněn v0.5*
Záznam o jednom volání externí placené/limitované služby (dnes LLM). Nespadá pod metriku (je to *skupina* hodnot patřících k jednomu volání) ani pod event/audit (není to operátorská akce). Konzumenti: panel spotřeby v OKO a `token_tracker` (kandidát Knihovny), proto je kanonický od začátku.

```json
{
  "type": "llm_usage",
  "schema_version": 2,
  "timestamp": "2026-07-12T12:01:14Z",
  "provider": "openai",
  "registry_entry": "openai-mini",
  "model": "gpt-5.4-mini",
  "requested_model": "gpt-5.4",
  "fallback_level": 1,
  "tokens": { "input": 1200, "cached_input": 800, "output": 340, "reasoning": 120 },
  "total_tokens": 1540,
  "latency_ms": 1830,
  "result": "ok",
  "error_class": null,
  "context": { "project": "edo", "caller": "manazer_projektu", "request_id": "..." }
}
```

- **`provider` = kanonické id výrobce** (`openai`, `google`, `deepseek`, `groq`, `anthropic`…), malými písmeny, stabilní napříč projekty. **Není to klíč z registru projektu.** *(v0.5 — dřív se sem psal registrový klíč; ceníky jsou ale klíčované výrobcem + modelem, takže sdílený `token_tracker` použitý druhým projektem s jinými názvy v registru by cenu nenamapoval.)*
- **`registry_entry` = klíč z registru daného projektu** (`openai-mini`) — projektově lokální, volitelný, jen pro dohledatelnost zpět do configu. Konzument na něm nesmí záviset.
- **Žádná spočtená cena.** Záznam nese *fakta* (tokeny), ne koruny. Cenu odvozuje konzument (tokeny × ceník z vlastního configu). Producent neví, kolik to stálo — a nemá to vědět.
- `model` = ten, co volání **reálně obsloužil**; `requested_model` = první volba; `fallback_level` = kolikátý v pořadí uspěl (0 = první volba). Z těchto tří se odvozuje *míra tiché degradace* — bez nich ji nelze zrekonstruovat.
- `latency_ms` = latence **logického volání** včetně času neúspěšných pokusů (co volající reálně čekal), ne čas obsluhy jedním providerem.
- `error_class` při `result: "error"`: `rate_limit` / `billing_permanent` / `model` / `other`. Na úspěch `null`. **Enum musí odpovídat tomu, co reálně emituje klasifikátor chyb** — dvě rozjeté sady tříd jsou tichý bug.
- **`caller`** = komponenta, která volání vyvolala (manažer, dělník…). Je to jediné pole, ze kterého jde odvodit **spotřeba per komponenta** — vstup pro Manažera zdrojů a pro dělení výkonu. Zatím smí být `null`, ale **doplnit brzy**.
- Pole, které daný poskytovatel nedává, se píše `null` — **nevypouští se**. Tvar je fixní; plnění může dozrát bez breaking change.

> **Sémantika rozpadu tokenů (kritické — ověřeno naživo).** `total_tokens` je **autoritativní**; `tokens` je **informativní rozpad** a jeho vztah k celku **není napříč poskytovateli stejný**. Existují dvě rodiny:
> - **Aditivní:** `input + output (+ reasoning) = total`.
> - **Vnořená:** `cached_input` je sub-počet *uvnitř* `input` a `reasoning` sub-počet *uvnitř* `output`; platí `input + output = total`.
>
> V ukázce výš (vnořená rodina) je naivní součet polí `tokens` = 2460, ale skutečný celek = **1540**. **Konzument proto nikdy nesmí cenu ani celek počítat sečtením polí `tokens`** — u vnořené rodiny by započítal reasoning i cache dvakrát. Kdo potřebuje celek, bere `total_tokens`. Kdo počítá cenu z dílčích sazeb, musí znát sémantiku konkrétního výrobce — a ta patří do **registru poskytovatelů** (udržovaná data), ne do ústavy (viz §11). Tohle je past, kterou odhalilo až živé volání; proto je pravidlo v ústavě, ne v poznámce.

### 4.6 Zásada směru toku dat (pull-first)
Projekt svá data (metriky, eventy, health) *vystavuje* v kanonickém tvaru na svém území (typicky soubory/endpoint); konzument (OKO) si je *bere*. Projekt nikdy nemusí znát API konzumenta — jinak se obrací závislost a projekt přestává fungovat samostatně. Push mechanismy jsou volitelná optimalizace, ne předpoklad.

### 4.7 Proudy na území projektu — *přidáno v0.7*
Kanonické záznamy, které se **připisují** (metrika §4.1, event §4.2, `llm_usage` §4.5), leží jako soubory pod
`streams_path` deskriptoru (§3) takto:

```
<streams_path>/<type>/<RRRR-MM-DD>.<component>.jsonl
```

- **JSONL**, jeden kanonický záznam na řádek, jen se připisuje.
- **Den** podle `timestamp` záznamu v UTC.
- **Soubor na komponentu** — žádný sdílený soubor mezi procesy (stejný důvod jako health per komponenta, §4.4).
- Podadresář `<type>` je pomůcka pro čtení; **zdrojem pravdy je `type` v každém řádku** (§4.0).
- **Useknutý poslední řádek** (pád při zápisu) konzument přeskočí, nesmí kvůli němu odmítnout celý soubor.
- **Retence.** Proudy jsou buď **paměť**, nebo **telemetrie**:
  - *paměť* — `event` (včetně auditu) a `llm_usage` (skutečná spotřeba a cena — „telemetrie" v názvu §4.5 znamená
    *per-call záznam*, pro retenci je to paměť): **nemaže se**;
  - *telemetrie* — `metric`: po zhuštění (agregace, souhrn) smí projekt mazat **celé staré soubory**; řádky se
    nikdy nepřepisují ani nemažou jednotlivě.

  Projekt svou retenci popíše v dokumentaci pro konzumenty.
- Platí pro **soubory na území projektu**. Jiný transport (HTTP endpoint) zůstává věcí projektu (§4.6), tvar záznamů
  je stejný.

---

## 5. Konvence API

Závazné pro všechny projekty (sjednocuje OKO příkazy s normou Knihovny):

- **Příkazy:** `noun.verb` nebo `noun.noun.verb` — `git.quicksave.prepare`, `backup.profile.run`.
- **Typované parametry:** každý příkaz má jasný název, popis a typované parametry — **zároveň příprava pro LLM tool definitions** (dobře pojmenované API = polovina práce pro AI vrstvu).
- **REST endpointy:** `/noun/id/noun` — `/terminal/sessions/edo/windows`.
- **Websocket streamy:** `WS /noun/id/stream`.

---

## 6. Tier model (přístup)

Přístupový model **sdílený napříč projekty.** Tier je vlastnost **principalu** — člověka *nebo agenta*. OKO i Edo (i budoucí projekt) ho respektují konzistentně.

| Tier | Název | Co smí |
|------|-------|--------|
| 0 | Pozorovatel | Read-only — stav, logy, grafy |
| 1 | Uživatel | Bezpečné příkazy, čtení dat |
| 2 | Operátor | Zálohy, restart, běžné operace |
| 3 | Správce | Konfigurace, profily, workspaces |
| 4 | Admin | Vše — kill switch, správa uživatelů, Knihovna |

Pravidla:
- **Tier je vlastnost principalu, ne role v projektu.** *(v0.5 — dřív „uživatele"; agenti tier drží také, viz AI vrstva níž.)*
- Každá akce má **minimální required tier** (definovaný u capability-gating).
- **Destruktivní akce** (smazání, kill switch): `required_tier: 3+` **a zároveň** `requires_confirmation: true`. Obě podmínky, vždy. Tier říká *kdo smí*, potvrzení říká *že to člověk vědomě chce teď*.
- **Potvrzení destruktivní akce dává vždy člověk.** AI vrstva ho nemůže udělit sama sobě — dvoukrokové `prepare → confirm` u destruktivních akcí končí u lidského klienta, bez ohledu na tier volajícího.
- **AI vrstva operuje na tier 2**, pokud není explicitně povýšena. Tím na destruktivní akce (tier 3+) nedosáhne vůbec; při explicitním povýšení pro ni stále platí lidské potvrzení.
- **Ekvivalence destruktivnosti:** akce, která umožňuje spustit libovolný příkaz nebo vstup (např. `terminal.pane.send_input`), je z hlediska gatingu **destruktivní**, i když sama nic nemaže — obchází totiž gating všech ostatních akcí. Platí pro ni tier 3+ + potvrzení, resp. explicitní interaktivní režim.

---

## 7. Verzování a kompatibilita

- **Semver** všude — moduly, adaptéry, i tahle ústava.
- **Breaking change = major verze.** (Ekosystém je pre-1.0; pod 1.0 smí breaking změna přijít i s minor bumpem — je ale vždy **označená jako breaking** v changelogu.)
- Projekty a moduly se upgradují **nezávisle**.
- **Changelog** per modul i pro ústavu. (Changelog Ústavy: §12.)
- Breaking změna ústavy je vážná věc — dělá se vědomě a oznamuje všem projektům.
- **Amenduj, nedolepuj** *(v0.7)*. Konzument nebo producent, kterému kanonický tvar chybí nebo nestačí,
  **navrhne změnu Ústavy — nedolepuje si tvar lokálně.** Lokální obcházka v jednom projektu znamená dvě pravdy
  a kontrakt přestává platit. Projekt zapíše kandidáta u sebe (`docs/USTAVA_KANDIDATI.md`: proč, kde se použil,
  tvar, otevřené otázky) a ohlásí ho.
- **Kdo Ústavu mění** *(v0.7)*. Kandidáty ze všech projektů sbírá a třídí **Knihovna**, ta navrhuje novou verzi;
  **schvaluje Adam**. Schválenou verzi vydává Knihovna ve **vývěsce** (originál), každá verze má značku
  `ustava/vX.Y.Z`. Projekty mají kopii (staženou s vývěskou, ověřenou hashem) a needitují ji.
- **Oznámení** *(v0.7)*. Nová verze se oznamuje **vyhláškou** Knihovny; obsahuje-li BREAKING změnu, je vyhláška
  **povinná** a nese migraci pro každý projekt. Projekty smí zaostávat, ale musí to být vidět (stav ekosystému).
- **Rituál změny ústavy** *(v0.5)*: při každé změně **přečíst celý dokument, ne jen diff**, a zkontrolovat rozpory. Jednou už se rozpor propašoval (tier vs. `files.delete`); s délkou dokumentu to riziko roste, a tichý rozpor v normě je horší než chybějící norma.

---

## 8. Pravidla pro sdílené moduly (Knihovna)

- **Pravidlo dvou projektů:** modul jde do Knihovny, **až existuje ve dvou projektech** a ukáže se, co se opravdu opakuje. Ne dřív.
- **Moduly nezávisí jeden na druhém.** Sdílené potřeby → `common` (viz níž). Mezimodulové závislosti = hniloba.
- **`common` = normy Ústavy převedené do kódu** *(v0.5)*. Obsahuje **jen** typy, schémata a enumy, které definuje tahle ústava: kanonické tvary §4 (včetně `type`/`schema_version`), tier enum §6, deskriptor §3. **Nic víc — žádnou funkcionalitu.** Je **vyňat z pravidla dvou projektů**, protože není featurový modul vzniklý z opakování; je to *ústava ve spustitelné podobě*, a existuje od chvíle, kdy existuje ústava. Vlastní ho Knihovna; verzuje se spolu s ústavou.
- **Spolupráce bez závislosti = injektované protokoly.** Když modul potřebuje schopnost jiného (scheduler chce logovat audit, notifications chtějí číst metriku), **neimportuje ho** — deklaruje protokol/callback a dostane implementaci zvenčí od projektu, který moduly skládá (`scheduler(audit=zapis_audit)`). Modul zůstává testovatelný s fake implementací a přenositelný sám o sobě; drátování je zodpovědnost projektu, ne Knihovny.
- **Modul je kód, ne data.** `backup` (kód, co zálohuje) klidně modulem — *zálohy* (data) ne.
- **Distribuce:** verzované git repo, na které se projekty připnou (pip z gitu / submodule). Plné PyPI je zatím overkill.
- **Směr extrakce není jednotný:** většina poteče Edo → Knihovna (zralejší), ale `capability_gating` a `code_intelligence` nejspíš OKO → Knihovna.

---

## 9. Jak se přidá nový projekt (onboarding)

Aby byl projekt členem ekosystému, stačí:

1. **Deskriptor** (§3) — kdo jsem, kde mám adaptér a docs.
2. **Adaptér pro OKO** (§2) — co vystavuji a co umím spustit.
3. **Ctít normy** — datové formáty (§4, včetně `type`/`schema_version`), API konvence (§5), tier model (§6).
4. **Vlastní trvanlivost** — zařídit si zálohy a obnovu (§1.5).
5. **Docs u sebe** — dokumentace v repu projektu (§1.6).

Nic víc ústava nevyžaduje. Jak projekt funguje uvnitř, je jeho věc.

---

## 10. Co ústava záměrně nestandardizuje

Aby zůstala minimální:

- **Vnitřní architekturu** projektu (jazyk, frameworky, struktura).
- **Cokoliv, co nepotřebuje interoperabilita** — jen kontrakt navenek, ne vnitřek.
- **Featury** — co projekt umí, je na projektu; ústava řeší jen *jak* to vystaví, když to vystaví.

Když něco není v ústavě, je to svoboda projektu, ne mezera k zaplnění.

---

## 11. Otevřené body (dorostou s ekosystémem)

- Přesný formát kontraktu adaptéru a manifestu (strojové schéma §2 + §3). *Postup: schéma se neformalizuje dopředu — napíše se Edův adaptér jako první konkrétní instance a schéma se z ní **odvodí** (instance-first, konzistentní s pravidlem dvou projektů §8).*
- Kontrakt modulu — co musí modul deklarovat, aby ho Knihovna přijala.
- Governance — kdo smí publikovat **moduly** do Knihovny. *(Kdo mění Ústavu, řeší od v0.7 §7.)*
- Sjednocení Edova existujícího formátu deníků s normou event/audit (§4) — *rozhodnutý směr: deníky se **nepřepisují**, zůstávají nativní; převod na kanonický tvar dělá adaptér na hranici ekosystému. Potvrdit proti kódu při psaní adaptéru (Edo je od 2026-10-22 pozastaven).*
- Stav „usínám" s očekávaným probuzením pro komponenty na požádání (§4.4) — až s prvním strojem, který spí podle plánu.
- **Kde se vedou další návrhy:** kandidáti na příští verze ze všech projektů se sbírají a třídí v Knihovně
  (`ekosystem/USTAVA_KANDIDATI.md`); co se v ekosystému už používá a odkud to brát, eviduje katalog ve vývěsce
  (`KATALOG_EKOSYSTEMU.md`).
- Vrstvenost „nadřazenosti" OKO nad spravovanými procesy.
- **Sémantika rozpadu tokenů per výrobce** (v0.4, zpřesněno v0.5): konzument, který chce **přesnou cenu z dílčích sazeb**, potřebuje vědět, do které rodiny (aditivní / vnořená) výrobce patří. To je znalost o *výrobci*, ne o záznamu → patří do **registru poskytovatelů** jako udržované pole (viz poznámka pro kódovací chat). Dořešit při stavbě `token_tracker`.
- **Hranice mezi agenty** (dorostou s AI vrstvou OKO): až v ekosystému poběží druhý agent (AI vrstva OKO) vedle Eda, bude potřeba norma interoperability *agentů*, ne jen dat. Pracovní znění zásady: **agent nikdy nepíše do paměti jiného agenta a nikdy nemluví jeho jménem.** Pozorovat, číst vystavená data a orchestrovat příkazy smí; identitní substrát (paměť, deníky, prompty) druhého agenta je nedotknutelný. Zároveň držet otevřenou pozitivní stranu: vnější agent jako „pohled zvenčí", který si systém sám o sobě z principu nemůže dát.

---

## 12. Changelog

*Append-only. Nejnovější nahoře. Breaking změna = označená (§7).*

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

---

*Ústava ekosystému — minimální závazný rámec, ne katalog. Mění se pomalu a vědomě. Když projekt ctí §2–§6, je kompatibilní; zbytek je jeho svoboda. Při pochybnosti: standardizuj jen to, co interoperabilita teď reálně potřebuje.*
