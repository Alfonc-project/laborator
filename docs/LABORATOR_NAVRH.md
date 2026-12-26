---
type: document
schema_version: 1
kind: navrh
project: laborator
version: 0.3.2
updated: 2026-12-26
status: draft
superseded_by: null
ustava: 0.7.0
tags: [laborator, llm, dekompozice, smycky, vyzkum]
---

# Laboratoř — návrh (vize)

*Originál převzat z Knihovny (`knihovna/ekosystem/LABORATOR_NAVRH.md`) 2026-12-19 při založení projektu Laboratoř (Adam); v Knihovně zůstal jen odkaz.*

*Brainstorm Adama a Clauda 2026-10-24. Stav: **vize, rozpracovává se postupně** a ještě se bude měnit a upřesňovat
(Adam: „bude nějakou dobu trvat, než se k tomu dostaneme konkrétně"). Nic se nestaví, dokud Adam nezařadí krok.*
*Adam 2026-10-24: laboratoř přijde **až po dokončení jiných věcí** a s lepším strojem; teď jde o základní plán a koncept,
aby se nestavělo na zelené louce. Principy, nápady a směr se už teď berou z Eda a ostatních projektů.*
*Navazuje na: `laborator/README.md` (co laboratoř dnes je), SPEC dekompozice v0.2 §11 (vize pracovního prostředí),
`ekosystem/SEMINKO_NAVRH.md` (řadič, seznam API), `docs/PRO_OKO.md` #12 a #20, rizika S4, S10, S12, S13, S14.*

## 1. Proč a pro koho

Edo se zastavil kvůli penězům za placená API a proto, že nebylo jasné, co se vlastně má postavit (Adam 2026-10-24).
Laboratoř je místo, kde se to **Adam naučí zkoumat a vyhodnocovat** — jak se informace v řetězech promptů zpracovávají,
který model je na co, dekompozice, asynchronní běh — aby Edo měl na čem stavět, aspoň rámec.

**Vztah Edo ↔ nástroje (Adam 2026-10-24):**

```
Edo → vize, zkušenosti, co je potřeba → stavba lešení a nástrojů → nástroje postaví Eda → Edo je bere za vlastní
```

Nástroje (Knihovna, Kartotéka, laboratoř, Domov/OKO) se staví **z pohledu uživatele**: co pohodlně ovládá člověk,
zvládne i LLM systém a může si to ještě vylepšit. Tentýž nástroj použije Adam i Edo. (Princip P24 ve
`FILOZOFIE_EKOSYSTEMU.md`, schválil Adam 2026-10-24.)

## 2. Řadič (LLM klient a router)

- **Základ = Edův rozdělaný řadič** (klient, router, fallback, klasifikace chyb, registr providerů). Vzít hotové a
  rozšířit, nebo předělat; Edo je zastavený, ale brát z něj se smí. Uzavře S4 (druhý konzument).
- **Katalog providerů a modelů jako data:** seznam API bez klíčů (jméno, typ, `base_url`, `data_safe`, podmínky —
  např. zdarma verze, které trénují na vstupech). Řadič se umí providerů zeptat na modely a katalog sám obnovit;
  z katalogu se plní menu pro člověka i volba Eda. **Aktuální seznam providerů a modelů** je užitečný i sám o sobě.
- **Klíče zvlášť** (S13): hodnoty dnes v Edově `klice.py` na Dellu, jména v `docs/PRISTUPY.md`. Při převzetí:
  seznam jako data v gitu, klíče v `.env` na stroji laboratoře.
- **Peníze od začátku:** limit na běh a experiment, odhad ceny před spuštěním, zdarma verze jako první volba (P8),
  `llm_usage` v2 z každého volání.
- **Nahrávání a přehrávání odpovědí:** opakovaný běh nic nestojí a dá stejný výsledek (deterministický harness i s LLM,
  poctivé porovnání).
- **Lokální modely** (hardware po prodeji domu, za pár měsíců): jen další provider (OpenAI-kompat), nic se nestaví dopředu.

## 3. Plátno s prompty (graf)

Volná plocha, kam se přidávají **okénka** (uzly) a mezi nimi **čáry** (definované vztahy). Adam 2026-10-24:

- okénko = malý samostatný krok: vlastní text, **výsledek předchozího okénka**, **globální prompt** celé linie nebo stromu;
- u každého okénka **výběr providera a modelu** z katalogu (§2);
- čára = vztah, např. `prompt1 --(předej výsledek)--> prompt2`;
- u okénka nastavit, **jestli a na co čeká** — paralelní běh: „počkej na prompt1 + prompt2" → „udělej tohle" → pošli dál /
  zobraz / vytáhni z toho tohle.

Doplněno v brainstormu:

- **Graf jako data** (JSON se schématem a verzí), ne jen obrázek: kreslí ho Adam, Edo ho umí číst, upravit i vytvořit;
  ke každému běhu se uloží přesná verze grafu a promptů.
- **Druhy okének:** LLM prompt · čekání a sloučení · zpracování bez LLM (vytáhni, převeď na JSON, filtr) · výstup
  (zobraz, ulož) · **zastavení pro člověka** („ukaž a počkej na mě").
- **Dynamický graf:** dekompozice je rekurzivní — okénko „rozlož" vyrobí podgraf. Tady se plátno potká s dnešním
  harnessem dekompozice (SPEC §11.2 výzkum → experiment → krok, §11.4 hloubka i šířka).
- **Asynchronní běh od začátku** — paralelní větve a čekání jsou zároveň předmět výzkumu pro Eda.
- **Srovnání:** tentýž graf s různými providery vedle sebe.
- **Katalog promptů s verzemi** (SPEC §11.3), jinak nebude jasné, co se testovalo.
- **Inspirace, ne základ:** Langflow, Flowise, n8n, ComfyUI řeší totéž plátno — podívat se, jak řeší uzly, čekání a ladění;
  formát grafu má ale patřit ekosystému a Edovi (P18: půjčovat formáty, ne vlastnictví dat).

**Kde se ovládá (Adam 2026-10-24): z obou míst.** Appka Domova na mobilu (v práci upravit, zkusit, část napsat) i
**prohlížeč přes místní síť** (doma dva monitory nebo jiný počítač bez appky; výpis z appky vedle na tabletu).
Z toho plyne: engine a graf jako data na serveru laboratoře, dvě tenká rozhraní nad stejným API.

## 4. Hodnocení a Kartotéka

- Hodnotit se nejdřív učí Adam; hodnocení se zapisuje **jako data**, aby ho Edo mohl převzít.
- **Tvar skoro máme:** `document_annotation` (append-only proud štítků a poznámek, kdo a kdy) → obdobně hodnocení
  výstupu okénka nebo běhu (známka, poznámka, štítky).
- **Měřítka:** kvalita (hodnocení), cena, čas, tokeny, stabilita mezi opakováními; efektivita celých řetězců, ne jen modelů.
- **Nálezy** (`lab_finding`) vznikají z hodnocení, s původem (model, verze grafu a promptu, datum — P17).
- **Kartotéka** (Adam: „veskrze užitečná"): běhy, hodnocení a nálezy se v ní hledají jako dokumenty; dokumenty
  z Kartotéky jako kontext okének (SPEC §11.7) — soukromí z lístku rozhoduje, co smí k providerovi (S12 `data_safe`).
- Hodnoticí sada zadarmo: 302 dokumentů s ručními štítky a popisem (LLM štítky a shrnutí proti ručním, K4.5).

## 5. Izolace: laboratoř jako komponenta na odděleném stroji

Adam 2026-10-24: **komponenta na úplně odděleném stroji, co nejvíc izolovaná** — zkoumat autonomní agenty chce oddělené hřiště.

| Stupeň | Co | Kde |
|---|---|---|
| **A** | plátno s prompty přes API: posílá text, ukládá výsledky | může začít v kontejneru (Dell nebo Pi), vlastní klíče a složka výsledků |
| **B** | autonomní agenti, kteří spouštějí kód a sahají na soubory | **jen oddělený stroj** (nový hardware) |

Pravidla hranice: laboratoř čte ekosystém **jen přes výdej dat** (pull, jen čtení); zapisuje jen do svého (proudy §4.7,
výsledky, nálezy); vlastní značka v Tailscale s omezeným přístupem; žádné klíče mimo své; agent jako `principal` s tierem
(K5), nikdy jménem Adama (P20). Deskriptor s `on_demand: true` (spí, když neběží experiment). Jádro (řadič, formát grafu,
engine) psané tak, aby šel stroj vyměnit. Adresa stroje z registru strojů (`machine` v1, K34), ne natvrdo.

**Stroj laboratoře a výpočetního výkonu (aktualizováno 2026-12-26 podle `M-1a07e9df659c`, `M-68a4a8fbab70` a `PLAN_ROZJEZDU_NAVRH.md` §3b):**
Lenovo ThinkCentre M900 SFF (i5-6500, rozšířeno na 40 GB RAM DDR4, SSD Samsung 256 GB Windows + SSD WD 120 GB Ubuntu 24.04 Linux + HDD Seagate 1 TB k otestování; GeForce GT 710 na lokální LLM nestačí). Na ThinkCentru v Linuxu (`/home/alfonc/projekty/laborator`) už přímo běží testy, plátno grafů i Python harness bez potřeby Dellu. EliteDesk 705 G4 Mini slouží jako nová konzole/domácí PC, ne hřiště. Plánovaná klec (Proxmox / virtuálky §5d) a externí GPU zůstávají výhledem.

### 5a. Monitoring provozu a řízený přístup na internet (Adam 2026-10-24)

Laboratoř jde na internet **jen přes vlastní monitorovanou bránu**: ví se, **kam** se agent připojuje, **na jak dlouho**,
kolik dat a čím (proces, komponenta, experiment). Návrh:

- **Výchozí stav zakázáno** (stupeň B): ven jen na povolené cíle — API providerů z katalogu (§2), nic jiného bez povolení.
  Povolení je **data** (cíl, účel, kdo, platnost) jako `storage_share` (K30), odvolatelné; zásah člověka u nového cíle.
- **Záznam každého spojení** jako proud `net.connection` a `dns.query` (K13): čas začátku a konce, cíl, doména, objem,
  povoleno / zamítnuto, který experiment a agent.
- **Brána není laboratoř**: běží mimo stroj laboratoře (agent ji nesmí vypnout ani obejít, P20, P12 — hloupý kód
  na kritickém místě), laboratoř nemá jinou cestu ven (firewall stroje + síť).
- **Co už je navrženo v Domově** (`NAVRH_DOMOV.md`, Monitoring sítě a zařízení, F2b): DNS server na Pi (AdGuard Home /
  Pi-hole), **„pro agenty a OKO volitelně výstupní uzel doma, aby veškerý provoz šel přes jeden hlídaný bod"**, sběrač
  spojení na Windows, registr zařízení a strojů (K34 postaven). Brána laboratoře = tentýž hlídaný bod s přísnějšími
  pravidly pro roli `laborator`; vzniká v Domově F2b, laboratoř ji jen používá.

### 5b. Statistiky běhů LLM a manažer zdrojů (Adam 2026-10-24)

Statistiky všech běhů LLM — **lokálních i cloudových přes API** — vedené od prvního volání; poslouží i **Edovu manažerovi zdrojů**.

- **Surovina už je v Ústavě:** `llm_usage` v2 (výrobce, model, tokeny, `total_tokens` autoritativní) z každého volání
  řadiče; doplnit vazbu na experiment, graf a okénko, latenci, výsledek (ok / chyba / 429 / fallback) a u lokálních
  modelů stroj a čas běhu (lokální běh nestojí peníze, ale stojí čas a energii).
- **Návrh v Edovi (B.5, B.6, `EDO_B5_B6_MYTNA_BRANA_A_MANAZER_ZDROJU.md`):** **mýtná brána** — fallback mezi providery
  i mezi modely, výběrová politika vyměnitelná (`vyber_model(dostupné, constraint_hint)`); **manažer zdrojů** — rozpočet,
  kadence, paralelismus, stavový automat ABUNDANT / NORMAL / CONSTRAINED / CRITICAL s hysterezí; **viabilní snímek** jako
  sdílený append-only kontrakt (úspěšnost, zotavení, fallback rate, náklady vůči stropu, propustnost a latence, uptime);
  **strop = reflex** pod manažerem, ne jeho rozhodnutí. To je přesně řadič z §2 — laboratoř ho postaví, Edo ho vezme.
- **Statistiky jako odvozený pohled**, ne ručně: z proudů `llm_usage` (jako stav ekosystému z kontroly); přehled v OKO
  a v appce (spotřeba po providerech, modelech, experimentech, trend vůči rozpočtu).
- Cena: `llm_usage` cenu u producenta nepočítá (Ústava §4.5) — ceník je data v katalogu providerů a cena se odvozuje.

**Skoro všechno z laboratoře se hodí Edovi** (Adam, P24): řadič a mýtná brána, manažer zdrojů, statistiky, síťová brána,
hodnocení, plátno. Laboratoř je místo, kde se to postaví a vyzkouší; Edo to převezme.

### 5c. Edo jako výzkumník — až s lokálními modely (Adam 2026-10-24)

Cíl: **Edo sám zkoumá běhy LLM**, zkouší různé vzory a způsoby, sbírá „zkušenosti" a časem si **vyvine vlastní způsoby
zpracování informací**. Laboratoř mu dodá nástroje: plátno / graf jako data (§3 — Edo si grafy sám skládá a upravuje),
řadič a statistiky (§2, §5b), hodnocení a nálezy (§4), Kartotéku jako paměť zkušeností.

- **Pojede to ve smyčkách** (navrhni vzor → spusť → změř → ohodnoť → zapiš nález → další varianta) — tisíce volání.
  Na placených API by to bylo nezaplatitelné, proto **čeká na lokální modely** (hardware po prodeji domu).
- **Lokální model = pracant smyček**, cloud jen střídmě: kalibrace, referenční srovnání, rozhodčí u vzorku.
  Manažer zdrojů (§5b) to hlídá rozpočtem, strop jako reflex.
- **Do té doby se Adam učí hodnotit ručně** (§4) — jeho hodnocení jsou první data a rámec, ze kterého Edo vyjde;
  automatické hodnocení se kalibruje proti lidskému.
- **Lešení:** Edo zkoumá v izolované laboratoři (stupeň B, §5, síťová brána §5a); co si vyvine, je nález s původem
  (P17) a do ostatních projektů se povyšuje jen se schválením Adama (P10 — autonomie se získává prokázanou schopností).

### 5d. Hřiště a druhý pracant (Adam 2026-10-31)

**Účel:** druhý účet Claude Code (nebo agent OpenAI, Adam ještě ověřuje podmínky) na stroji z §5 nejdřív postaví funkční laboratoř,
ta pak slouží k pokusům. Vedle toho může stavět a testovat vybrané díly pro ekosystém, třeba grafické prostředí laboratoře
nebo části OKO. Běží jako samostatné prostředí, není napojený na ekosystém, řídí se ale od začátku Ústavou.

**Schváleno Adamem:**

- **Oddělení:** žádný Tailscale, NAS, přístup k Pi a Dellu, žádné tokeny ekosystému. Odchylka od §5 (značka v Tailscale, čtení přes výdej dat).
- **Schránka je soukromé git repo:** Knihovna tam dává zadání, agent si je stahuje a vrací výsledky. Na minipc může být most ke `zpravy.mjs`.
- **Dvě virtuálky:** stavební (čistá, stálá, ven jen na nutné cíle) a pokusná (zahazuje se po pokusu, standardně bez internetu).
  Pokusy nikdy neběží ve stavební, protože její kód míří do ekosystému.
- **Model dávek:** běh spouští vždy člověk (podle Adama to vyžadují podmínky účtu, ověřuje). Automatizovaný je jen přísun zadání, žádný
  projekt pracanta neúkoluje ani nespouští. Adam jedním pokynem spustí dávku, agent prochází frontu, každé zadání commitne a skončí
  při prázdné frontě nebo limitu. Nezastavuje se na dotazech: rozhodne, zapíše do `ROZHODNUTI.md` a pokračuje. Na konci souhrn na jednu stránku.
  Plná automatika až s placeným API (§6 Placení).

**Návrh Knihovny (Adam ho vzal v diskusi, otevřené jsou body níž):**

- **Výřez, ne repa:** vývěska jako snímek souborů bez gitu (původně i kvůli textům Adel v historii Knihovny, S22 — Adel je od 26. 12. 2026 odtajněný; výřez zůstává kvůli velikosti a oddělení), u dílů kontrakt a ukázková data, nikdy ostrá data ani tajemství.
- **Volnost uvnitř, hranice pevná:** vnitřek si agent určuje sám, refaktoring je levný. Kontrakt, testy přijetí a zákaz tajemství jsou pevné.
- **Kontrola:** přijímá session projektu, kam díl patří; agent si nekontroluje práci sám. U laboratoře Knihovna, včetně hledání tajemství.
- **Co pracant dostane:** samostatné díly s jasným rozhraním. Ne identitu, oprávnění, migrace ani soukromá data. Jedna fronta přes Knihovnu.
- **Klec staví člověk:** Proxmox, síť a firewall nastaví Adam s Knihovnou předem, agent dostane jen virtuálku. Povolení vypnutá jen uvnitř ní.
- **Disky:** Proxmox a virtuálky na stávající SSD 256 GB, SSD 128 GB na pokusy, HDD 1 TB po otestování na zálohy virtuálek.

**Síť (návrh, Adam 2026-10-31 nabídl druhý router):** domácí síť jde přes Archer C6, hřiště dostane vlastní TP-Link TL-WR840N v6.20
za ním. Pozor: druhý router chrání domácí síť před příchozím provozem z internetu, ale **neoddělí hřiště od domácí sítě směrem ven**, jeho
horní rozsah je pro něj cíl jako každý jiný. Skutečná hranice proto musí být ve firewallu Proxmoxu: zákaz privátních rozsahů a povolené
cíle ven. **Konzole:** monitor přímo na stroji a vyhrazený tablet s Termuxem v síti hřiště; z domácí sítě žádná cesta dovnitř, přesměrování portu ne.
**Brána (Adam potvrdil 2026-10-31):** firewall Proxmoxu mimo virtuálky jako přechodné řešení místo samostatného stroje (odchylka od §5a),
přesun před prvním autonomním během. DNS na Pi (Domov F2b) ji nenahradí: agent ho obejde přímou adresou a hřiště by muselo na Pi dosáhnout.
Povolené cíle podle domén řeší malý filtr na hostiteli Proxmoxu, ne ve virtuálce. Tablet nesmí nést přihlášení do ekosystému.

## 6. Na co nezapomenout

- **Prompt injection:** text z dokumentů a webu může „radit" modelu; u stupně A malé riziko, u B velké.
- **Placení za automatizaci Claude Code** (SPEC §11.6): neověřeno; do té doby Enter mačká člověk, automatické kroky přes API.
- **Kam surová data běhů** (stromy, trajektorie, volání) a jak dlouho je držet; nálezy jsou destilát.
- **Dlouhé běhy:** noční fronta (`task`, K12), upozornění po doběhnutí (Telegram).
- **Semínko:** měření „čistý stroj + semínko + AI" potřebuje zahoditelný kontejner nebo VM.

## 7. Možné pořadí (k rozhodnutí, nic nezařazeno)

**Změna (Adam 2026-10-31):** stavba laboratoře začíná po Domově, souběžně s OKO, jako vedlejší projekt druhého pracanta (§5d). Vědomá výjimka
z „nikdy dva otevřené kroky ve dvou projektech" (základ §5). Nejdřív funkční laboratoř, potom pokusy.

**První projekt laboratoře (Adam 2026-10-30): kontext na vyžádání** (`ekosystem/KONTEXT_NAVRH.md`), s odděleným účtem Claude Code.
Pořadí níže je stavba nástrojů, nezařazené.

1. Řadič z Edova klientu + katalog providerů bez klíčů + `llm_usage` + nahrávání odpovědí.
2. Formát grafu a engine (async), nejdřív bez plátna (graf jako soubor); první experiment nad Kartotékou
   (štítky nebo shrnutí proti ručním).
3. Plátno: web v místní síti a appka Domova nad stejným API.
4. Dekompozice (S10, uzel „rozlož") a asynchronní běh pro Eda.
5. Stupeň B a Semínko — až s odděleným strojem.

## 8. Otevřené otázky

- Vzít Edův řadič a rozšířit, nebo předělat? (Rozhodne se po přečtení kódu na Dellu.)
- Kde běží stupeň A do příchodu nového hardwaru (Dell v kontejneru, nebo Pi)?
- Kdo staví plátno v appce — Domov (Flutter, Čítárna jako vzor), web laboratoř sama?
- Hodnoticí stupnice: známka, porovnání dvojic, nebo volný text + štítky?

## Changelog

### 0.3.2 — 2026-12-26
- §5: srovnán stav stroje ThinkCentre M900 SFF podle `M-1a07e9df659c`, `M-68a4a8fbab70` a `PLAN_ROZJEZDU_NAVRH.md` §3b (40 GB RAM, Ubuntu Linux funkční lokálně, EliteDesk = konzole).

### 0.3.1 — 2026-12-26
- §5d: oprava poznámky u výřezu vývěsky po odtajnění Adel (Adam 2026-12-26).

### 0.3.0 — 2026-10-31
- §5d hřiště a druhý pracant: oddělené prostředí, git repo jako schránka, dvě virtuálky, model dávek, síť a konzole (Adam). §7 změna pořadí.

### 0.2.3 — 2026-10-31
- §5 kandidát na stroj stupně B: ThinkCentre M900 SFF, parametry a návrh hřiště (Adam dodal parametry, návrh neschválený).

### 0.2.2 — 2026-10-30
- §7 první projekt laboratoře: kontext na vyžádání, po Domově a OKO, s odděleným účtem Claude Code (Adam).

### 0.2.1 — 2026-10-24
- §5c Edo jako výzkumník: sám zkoumá běhy a vzory ve smyčkách, laboratoř dodá nástroje; čeká na lokální modely (Adam).

### 0.2.0 — 2026-10-24
- §5a monitoring provozu a řízený přístup na internet přes vlastní hlídanou bránu; §5b statistiky běhů LLM (lokální
  i cloud) a manažer zdrojů — z návrhů Domova (F2b) a Eda (B.5, B.6), které už existují (Adam).

### 0.1.1 — 2026-10-24
- P24 schválen; laboratoř až po jiných věcech a s lepším strojem (Adam).

### 0.1.0 — 2026-10-24
- První zápis z brainstormu Adama a Clauda: vztah Edo ↔ nástroje, řadič s katalogem providerů, plátno s prompty
  (graf, čekání, výběr modelu u kroku), ovládání z appky i prohlížeče, hodnocení jako data, izolace (stupně A/B), pořadí.
