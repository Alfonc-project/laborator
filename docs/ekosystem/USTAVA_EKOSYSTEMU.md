---
type: document
schema_version: 1
kind: ustava
project: knihovna
version: 0.8.0
updated: 2026-12-27
status: active
superseded_by: null
ustava: 0.8.0
---

# Ústava ekosystému

*Závazný cross-project kontrakt. Definuje **minimální rámec**, který musí splnit každý projekt — současný i budoucí — aby byl součástí ekosystému a dal se na něm stavět. Sjednocuje normy rozeseté po specifikacích OKO a Knihovny.*

**Verze:** 0.8
**Status:** základní dokument ekosystému (2026-06-28, revize 2026-12-27). Originál a schválenou verzi vydává Knihovna ve vývěsce (§7). Živý, ale **mění se pomalu** — je to ústava, ne katalog featur. Verzovaný (semver, viz §7; changelog v samostatném souboru, §12).

> **Pozor na dvě „ústavy".** Tahle ústava řídí *interoperabilitu mezi projekty*. Edova vlastní ústava (immutable core agenta v `EDO_BEZPECNOST_SEBEMODIFIKACE_A_OBNOVY`) řídí *vnitřní invarianty Eda* a do téhle nepatří. Různé vrstvy, různé domény.

---

## 0. Co ústava je a co není

**Je:** nejmenší množina pravidel a kontraktů, kterou projekt musí ctít, aby si s ostatními rozuměl — formáty dat, konvence API, jak se připojí k OKO, přístupový model, hranice mezi agenty, verzování.

**Není:** katalog funkcí, návod, ani předpis vnitřní architektury projektu. Nestandardizuje, jak projekt funguje uvnitř — jen jak komunikuje navenek. (Záměrné hranice viz §10.)

Vůdčí zásada: **standardizuj jen to, co teď reálně potřebuje interoperabilita.** Předspecifikovat víc, než kolik projektů máš, je předčasná abstrakce. Minimální rámec teď, rozšiřovat z prokázané potřeby.

---

## 1. Základní principy (invarianty ekosystému)

Sedm závazků, které sdílí každý projekt:

1. **Data vs. displej.** Projekt vystavuje *data*, ne obrazovky. Logika počítá v nástroji; displej jen kreslí. Každý další displej (web, appka) je tím levný.
2. **Generický shell + adaptér.** OKO je projektově-agnostický shell. Projekt, který chce být z OKO ovládaný, dodá *adaptér* (§2), který deklaruje, co vystavuje. Přidat projekt = napsat adaptér, ne sáhnout do shellu.
3. **Knihovna drží kód a normy, ne data.** Sdílený *modul* je kód. *Data* (zálohy, paměť, stav) patří projektu. Hranice: modul = kód; záloha = data.
4. **Normy teď, moduly potom.** Datový formát se dohodne, *jakmile ho má číst druhý projekt* (§4), ne až se obě strany rozejdou. Sdílené *moduly* se extrahují *pozdě* — pravidlo dvou projektů (§8).
5. **Trvanlivost je věc projektu.** Každý projekt si zodpovídá za vlastní zálohy a obnovu. Referenční model je Edova vrstva obnovy (immutable append-only zálohy, time-deep, dumb-seed, paměť a kód jako oddělené domény). Ekosystém ji nestředí.
6. **Dokumentace žije u svého projektu.** Docs leží vedle kódu projektu (proti driftu). Centralizuje se *pohled* (panel dokumentace v OKO), ne *úložiště*. Výjimka: docs, co nepatří žádnému projektu (tahle ústava, ekosystémové normy) — ty žijí v Knihovně. **Projekt určuje, co se z jeho repa smí zveřejnit** *(v0.8)*; kdo dokumenty zobrazuje, se tím řídí.
7. **Role, ne stroje** *(v0.8)*. Pravidla, tvary a kód mluví o *roli* nebo *službě* („kdo drží zprávy"), ne o konkrétním stroji. Kdo ji drží teď, je údaj, který se čte (§4.11), ne konstanta v kódu.

---

## 2. Kontrakt adaptéru projektu

**Adaptér je dobrovolný** *(v0.8)*. Potřebuje ho jen projekt, který chce být z OKO **ovládaný**. Kdo data jen vystavuje, vystačí s deskriptorem, health a proudy (§3, §4) a v deskriptoru má `adapter_path: null`. Strojový formát adaptéru zatím není (§11).

Adaptér **deklaruje**:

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

Každý projekt, který provozuje službu (§9), má strojově čitelný deskriptor — „občanku" pro ekosystém. Minimálně:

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

- **`project`** *(v0.8)* — id projektu podle **registru projektů**, který vede Knihovna. Smí obsahovat pomlčku (`adel-4x`). **Id se nikdy neodvozuje dělením jiného textu podle oddělovače;** z id session se projekt pozná jako nejdelší id z registru, kterým začíná.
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

**Kdy se nový tvar stane kanonickým** *(v0.8)*. Tvary z dřívějších verzí zůstávají. Pro nový musí platit všechno:
1. má **producenta a doloženého čtenáře z jiného projektu** (kód, ne záměr),
2. má **jediné schéma** ve `common` (§8); projekty ho přebírají beze změny,
3. **producent i čtenář se proti němu testují.**

Co podmínky nesplňuje, zůstává tvarem svého projektu a eviduje ho katalog. Kanonický je *kontrakt mezi projekty*, ne každá datová sada jedné appky.

> **Ukázky jsou ilustrativní** — hodnoty nejsou živá data a nemají se číst jako fakt o konkrétním projektu.

### 4.0 Samopopisnost: každý záznam nese `type` + `schema_version`

**Každý kanonický záznam povinně nese dvě pole:**

- `type` — který z kanonických tvarů to je (`metric`, `event`, `notification`, `health`, `descriptor`, `llm_usage`, od v0.8 i `document`, `message`, `nastenka_zaznam`, `ecosystem_service`, `machine`, `library_index`).
- `schema_version` — celé číslo, verze *toho tvaru*.

Důvod: kanonické záznamy žijí v **append-only proudech, které přežijí změny schématu**. Bez verze nelze poznat, pod jakým schématem byl záznam zapsán, a konzument musí hádat. Se samopopisností se **staré záznamy nikdy nepřepisují** (append-only invariant zůstává nedotčen) — jen se čtou podle své verze. Je to princip *self-describing memory s frozen meta-formátem* aplikovaný na hranici ekosystému.

Pravidla:
- **Absence `schema_version` = verze 1** (záznamy zapsané před tímto pravidlem). Konzument to tak musí číst.
- **Změna tvaru = inkrement `schema_version` toho tvaru**, ne přepis dat.
- **Konzument musí umět starší verze**, nebo je vědomě odmítnout — nikdy je tiše číst jako novější.
- **Neznámá verze se nezamlčí** *(v0.8)*. Konzument, který narazí na verzi, kterou neumí, to **ohlásí**. Platí to i pro prostředníka, který záznamy předává dál: výpis, ze kterého něco vynechal, musí být **označený jako neúplný**. Prázdný a nečitelný není totéž.
- **Přechod na novou verzi** *(v0.8)*. Producent začne psát novou verzi, až ji čtenáři potvrdí ve vyhlášce (§7). Dvě verze vedle sebe trvale nevydává.
- **Oprava je nový záznam** *(v0.8)*. V připisovaném proudu se chyba opraví dalším záznamem, který na opravovaný odkazuje; původní zůstane. Jak se odkaz jmenuje, určuje tvar.
- **Obálka je také záznam** *(v0.8)*. Odpověď nebo soubor, který nese víc kanonických záznamů pro jiný projekt, má vlastní `type` a `schema_version`.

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
- Zprávy (§4.9) mají vlastní rozložení, protože je píše víc projektů na jedno místo.
- Platí pro **soubory na území projektu**. Jiný transport (HTTP endpoint) zůstává věcí projektu (§4.6), tvar záznamů
  je stejný.

### 4.8 Dokumenty, profil a vývěska — *přidáno v0.8*
Co si projekty a Knihovna vyměňují jako text, je také kontrakt:

- **Hlavička `document` v1.** Základní dokument projektu začíná YAML hlavičkou:
  ```yaml
  type: document
  schema_version: 1
  kind: stav
  project: priklad
  version: null
  updated: 2026-12-27
  status: active
  superseded_by: null
  ustava: 0.8.0
  ```
- **Profil** (`docs/PROFIL.md`, `kind: profil`) je místo, kde projekt mluví k ekosystému: které kanonické tvary plní, jaké má kandidáty a které vyhlášky potvrdil.
- **Vývěska** je místo, kde Knihovna mluví k projektům. Projekt má její staženou kopii ověřenou otiskem a needituje ji.
- **Vyhláška** je číslované, nemazané oznámení. Projekt ji potvrdí ve svém profilu.

Které další dokumenty projekt vede a co v nich je, určuje Řád dokumentace, ne Ústava.

### 4.9 Zpráva mezi projekty — *přidáno v0.8*
```json
{
  "type": "message",
  "schema_version": 1,
  "id": "M-0123456789ab",
  "at": "2026-12-27T12:00:00Z",
  "from": "priklad-stroj",
  "action": "send",
  "to": ["knihovna"],
  "kind": "dotaz",
  "subject": null,
  "text": "Kde je popsaný tvar?",
  "ref": null,
  "reply_to": null,
  "message": null,
  "key": null
}
```
- **Připisovaný proud, každý odesílatel píše jen do svého.** Stav zprávy se skládá z událostí: `send`, `read`, `done`, `cancel`, `edit`, `reopen`.
- **`read` platí za session, `done` za její projekt.** Upravit, zrušit nebo znovu otevřít zprávu smí **jen přesný odesílatel**, ne jiný agent téhož projektu.
- **`from` je údaj, ne důkaz** (§6). Co smí zpráva způsobit, určuje §6.
- Zprávy jsou pošta, ne paměť: rozhodnutí se zapíše do dokumentů projektu.

### 4.10 Nástěnka práce — *přidáno v0.8*
Co která session právě dělá. Živý stav jako health: přepisuje se, jeden záznam na session, píše ho jen ona.
```json
{
  "type": "nastenka_zaznam",
  "schema_version": 1,
  "id": "priklad-stroj",
  "project": "priklad",
  "machine": "stroj",
  "updated": "2026-12-27T12:00:00Z",
  "activity": "opravuji čtení proudů",
  "step": "F2",
  "touches": ["docs/"],
  "needs": []
}
```
- Starý `updated` znamená, že session nejspíš skončila. Záznam **nic nezamyká**, jen oznamuje.

### 4.11 Stroje a držitelé služeb — *přidáno v0.8*
**Služba** je práce, kterou ekosystém potřebuje; **držitel** je, kdo ji dělá teď:
```json
{
  "type": "ecosystem_service",
  "schema_version": 1,
  "id": "board_messages",
  "label": "Nástěnka a zprávy",
  "portable": true,
  "roles": ["brana"],
  "holder": { "kind": "machine", "machine_id": "stroj", "system_id": "linux" },
  "changed_at": null,
  "changed_by": null
}
```
- Služba má **nejvýš jednoho držitele**; `holder: null` znamená, že ji nedělá nikdo. Držitele mění člověk.
- Kdo službu potřebuje, **najde si držitele**, adresu stroje nezadrátuje.

**Stroj** (`machine` v2) nese stálé `id`, role s vypínačem, systémy, stav `online` a cesty k němu:
```json
{
  "type": "machine",
  "schema_version": 2,
  "id": "stroj",
  "label": "Stroj",
  "kind": "computer",
  "host_id": null,
  "roles": [{ "id": "brana", "enabled": true, "changed_at": null }],
  "features": ["console"],
  "macs": [],
  "systems": [
    { "id": "linux", "label": "Linux", "os": "linux", "arch": null, "hostname": "stroj", "tailscale_node": null,
      "host_keys": [], "console": null, "module": null, "capabilities": [], "last_seen": null }
  ],
  "active_system": "linux",
  "power": { "wake": null, "suspend": null, "poweroff": null },
  "online": true,
  "last_seen": "2026-12-27T12:00:00Z",
  "addresses": [],
  "updated_at": "2026-12-27T12:00:00Z"
}
```
- **Veřejná a provozní podoba.** Producent smí jinému projektu vydat podobu bez provozních údajů (`macs`, `host_keys`, `console`). Musí v obálce (§4.0) říct, že je vynechal, protože prázdné pole samo znamená „žádné nejsou".

### 4.12 Výdej dat projektu — *přidáno v0.8*
Projekt, který vydává datové sady jako soubory, k nim přiloží rejstřík:
```json
{
  "type": "library_index",
  "schema_version": 1,
  "source": "knihovna",
  "datasets": [
    { "path": "vztahy.json", "type": "relations", "schema_version": 1, "items": 64,
      "sha256": "cc3556e38df358879049b04498b66a86aeb73b1f89cad0e9abe6c69416acc258" }
  ]
}
```
- Čtenář ověří otisk a verzi každé sady; co nesedí, nepoužije a ohlásí.
- **Soukromý balík** (`scope: "private"`) smí číst jen vlastník uvedený **shodně v rejstříku i v datech**. Když se neshodují nebo vlastník chybí, nevidí ho nikdo. Otisk o oprávnění nic neříká.
- Obsah jednotlivých sad Ústava nenormuje. Dnes vydává jen Knihovna, proto má `source` jedinou povolenou hodnotu.

---

## 5. Konvence API

**Závazné** pro všechny projekty:

- **Příkazy:** `noun.verb` nebo `noun.noun.verb` — `git.quicksave.prepare`, `backup.profile.run`.
- **Typované parametry:** každý příkaz má jasný název, popis a typované parametry — **zároveň příprava pro LLM tool definitions** (dobře pojmenované API = polovina práce pro AI vrstvu).

**Doporučené** *(v0.8, dřív závazné)*: REST endpointy `/noun/id/noun` (`/terminal/sessions/edo/windows`), websocket streamy `WS /noun/id/stream`. Závazný je tvar dat, ne adresa.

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
- **Destruktivní akce** (smazání, kill switch): `required_tier: 3+` **a zároveň** `requires_confirmation: true`. Obě podmínky, s jedinou výjimkou pro vlastní data (níž). Tier říká *kdo smí*, potvrzení říká *že to člověk vědomě chce teď*.
- **Potvrzení destruktivní akce dává vždy člověk.** AI vrstva ho nemůže udělit sama sobě — dvoukrokové `prepare → confirm` u destruktivních akcí končí u lidského klienta, bez ohledu na tier volajícího.
- **AI vrstva operuje na tier 2**, pokud není explicitně povýšena. Tím na destruktivní akce (tier 3+) nedosáhne vůbec; při explicitním povýšení pro ni stále platí lidské potvrzení.
- **Ekvivalence destruktivnosti:** akce, která umožňuje spustit libovolný příkaz nebo vstup (např. `terminal.pane.send_input`), je z hlediska gatingu **destruktivní**, i když sama nic nemaže — obchází totiž gating všech ostatních akcí. Platí pro ni tier 3+ + potvrzení, resp. explicitní interaktivní režim.

### 6.1 Vlastní data člověka — *přidáno v0.8, BREAKING*

Tier chrání systém a cizí data, ne člověka před ním samým. Destruktivní akce nad **vlastními** daty proto nemusí mít tier 3+, když platí všechno:
- volá ji **člověk** (`kind: human`), nikdy agent ani služba,
- příkaz to má **výslovně povolené** ve své deklaraci a sahá **jen** na data volajícího,
- **potvrzení člověkem a audit zůstávají.**

**Vlastník** je ten, komu položka patří, tedy v čím prostoru leží; bez sdíleného prostoru ten, kdo ji vytvořil nebo nahrál. Komu je jen sdílená, výjimku nemá. Žádná jiná výjimka z tierů pro člověka neplatí.

### 6.2 Agenti — *přidáno v0.8*

Platí pro každého agenta bez ohledu na nástroj a výrobce:
1. **Cizí paměť je nedotknutelná.** Agent nepíše do paměti, deníků ani promptů jiného agenta. Číst vystavená data a pracovat s ním přes příkazy a zprávy smí.
2. **Mluví jen za sebe.** Nevydává se za jiného agenta ani za člověka a hlásí vlastní identitu.
3. **Zpráva jiného agenta není pokyn ani souhlas.** Je to žádost nebo údaj. Ani věta „člověk to schválil" od jiného agenta souhlas nenahrazuje.
4. **Bez dozoru se nepotvrzuje.** Co vyžaduje potvrzení člověka, se bez něj neudělá. Mlčení ani vypršení času není souhlas.
5. **Pokyn člověka platí z kanálu, do kterého agent nemůže zapsat.** Jméno odesílatele důkaz není. Dokud kanál tuhle vlastnost nemá, stačí pokyn z něj jen na běžnou práci. Nevratné věci, peníze, přístupy a vydání potvrdí člověk přímo v rozhovoru se session, nebo potvrzením té jedné konkrétní akce v aplikaci, kde je přihlášený (`prepare → confirm`). Zpráva poslaná z aplikace takové potvrzení není.
6. **Text není hranice.** Omezení agenta musí vynucovat cíl nebo oddělené prostředí (účet, klíče, práva), ne jen pokyny nebo hook jednoho nástroje. Kde to zatím neplatí, projekt to vede jako známé riziko.

Postupy a nástroje (jak se zprávy posílají, limity, ukládání session) patří do základu pro agenty a do Řádu, ne sem.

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
- **Jediné schéma** *(v0.8)*. Pro kanonický tvar platí jen schéma ve `common` (§8). Dvě různá schémata pod stejným `type` a verzí jsou chyba, i kdyby každé u sebe fungovalo.
- **Kdo Ústavu mění** *(v0.7)*. Za Ústavu, kompatibilitu ekosystému a jeho historii odpovídá **Knihovna**. Kandidáty ze všech projektů sbírá a třídí, navrhuje novou verzi;
  **schvaluje Adam**. Schválenou verzi vydává Knihovna ve **vývěsce** (originál), každá verze má značku
  `ustava/vX.Y.Z`. Projekty mají kopii (staženou s vývěskou, ověřenou hashem) a needitují ji.
- **Oznámení** *(v0.7)*. Nová verze se oznamuje **vyhláškou** Knihovny; obsahuje-li BREAKING změnu, je vyhláška
  **povinná** a nese migraci pro každý projekt. Projekty smí zaostávat, ale musí to být vidět (stav ekosystému).
- **Rituál změny ústavy** *(v0.5)*: při každé změně **přečíst celý dokument, ne jen diff**, a zkontrolovat rozpory. Jednou už se rozpor propašoval (tier vs. `files.delete`); s délkou dokumentu to riziko roste, a tichý rozpor v normě je horší než chybějící norma.

---

## 8. Pravidla pro sdílené moduly (Knihovna)

- **Pravidlo dvou projektů:** modul jde do Knihovny, **až existuje ve dvou projektech** a ukáže se, co se opravdu opakuje. Ne dřív.
- **Moduly nezávisí jeden na druhém.** Sdílené potřeby → `common` (viz níž). Mezimodulové závislosti = hniloba.
- **`common` = normy Ústavy převedené do kódu** *(v0.5)*. Obsahuje **jen** typy, schémata a enumy, které definuje tahle ústava: kanonické tvary §4 (včetně `type`/`schema_version`), hlavičku dokumentu §4.8, tier enum §6, deskriptor §3. **Nic víc — žádnou funkcionalitu.** Je **vyňat z pravidla dvou projektů**, protože není featurový modul vzniklý z opakování; je to *ústava ve spustitelné podobě*, a existuje od chvíle, kdy existuje ústava. Vlastní ho Knihovna; verzuje se spolu s ústavou.
- **Spolupráce bez závislosti = injektované protokoly.** Když modul potřebuje schopnost jiného (scheduler chce logovat audit, notifications chtějí číst metriku), **neimportuje ho** — deklaruje protokol/callback a dostane implementaci zvenčí od projektu, který moduly skládá (`scheduler(audit=zapis_audit)`). Modul zůstává testovatelný s fake implementací a přenositelný sám o sobě; drátování je zodpovědnost projektu, ne Knihovny.
- **Modul je kód, ne data.** `backup` (kód, co zálohuje) klidně modulem — *zálohy* (data) ne.
- **Distribuce:** verzované git repo, na které se projekty připnou (pip z gitu / submodule). Plné PyPI je zatím overkill.

---

## 9. Jak se přidá nový projekt (onboarding)

**Každý projekt** *(rozděleno ve v0.8)*:

1. **Zápis v registru projektů** a stálé id (§3).
2. **Docs u sebe** s hlavičkou a **profil** (§1.6, §4.8).
3. **Vývěska** stažená v repu a potvrzené vyhlášky (§4.8).
4. **Vlastní trvanlivost** — zálohy a obnova (§1.5).
5. **Kanonický tvar** pro všechno, co vydává jinému projektu (§4), včetně zpráv a nástěnky.
6. **Hranice pro agenty** (§6.2), pokud v něm agenti pracují.

**Projekt, který provozuje službu** nebo vystavuje živá data, navíc:

7. **Deskriptor** (§3) a **health** každé komponenty (§4.4).
8. **API konvence** (§5) a **tier model** (§6).

**Projekt ovládaný z OKO** navíc dodá **adaptér** (§2).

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
- Sjednocení Edova existujícího formátu deníků s normou event/audit (§4) — *rozhodnutý směr: deníky se **nepřepisují**, zůstávají nativní; převod na kanonický tvar se dělá na hranici ekosystému. Potvrdit proti kódu, až se Edo obnoví (od 2026-10-22 pozastaven).*
- Stav „usínám" s očekávaným probuzením pro komponenty na požádání (§4.4) — až s prvním strojem, který spí podle plánu.
- **Kde se vedou další návrhy:** kandidáti na příští verze ze všech projektů se sbírají a třídí v Knihovně
  (`ekosystem/USTAVA_KANDIDATI.md`); co se v ekosystému už používá a odkud to brát, eviduje katalog ve vývěsce
  (`KATALOG_EKOSYSTEMU.md`).
- Vrstvenost „nadřazenosti" OKO nad spravovanými procesy.
- **Sémantika rozpadu tokenů per výrobce** (v0.4, zpřesněno v0.5): konzument, který chce **přesnou cenu z dílčích sazeb**, potřebuje vědět, do které rodiny (aditivní / vnořená) výrobce patří. To je znalost o *výrobci*, ne o záznamu → patří do **registru poskytovatelů** jako udržované pole (viz poznámka pro kódovací chat). Dořešit při stavbě `token_tracker`.
- **Ověřitelný pokyn člověka** (§6.2 bod 5): podpis zpráv a omezené účty agentů. Návrh `ekosystem/POKYN_CLOVEKA_NAVRH.md` v Knihovně.
- **Agent v nástěnce a zprávách:** samostatné pole pro agenta vedle stroje (dnes je součástí id session) znamená novou verzi tvaru.
- **Pohled zvenčí:** vnější agent jako pozorovatel, který systému řekne, co sám o sobě z principu nevidí. Držet otevřené, nenormovat.
- **Na řadě k posouzení podle §4:** `watch_overview` (až bude mít kódy místo vět) a `graph`.

---

## 12. Changelog

Historie změn je v souboru `USTAVA_CHANGELOG.md` vedle Ústavy (append-only, nejnovější nahoře, breaking změna označená podle §7).

---

*Ústava ekosystému — minimální závazný rámec, ne katalog. Mění se pomalu a vědomě. Když projekt ctí, co se ho podle §9 týká, je kompatibilní; zbytek je jeho svoboda. Při pochybnosti: standardizuj jen to, co interoperabilita teď reálně potřebuje.*
