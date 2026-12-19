---
type: document
schema_version: 1
kind: rad
project: knihovna
version: 0.3.1
updated: 2026-10-22
status: active
superseded_by: null
ustava: 0.6.0
---

# Řád dokumentace a komunikace

*Jak projekty ekosystému zapisují své základní dokumenty a jak si vyměňují informace s Knihovnou.*
*Vydává Knihovna. Verze 0.3.1 (0.1.0 schválena Adamem 2026-10-22, 0.2.0 a 0.3.0 na jeho pokyn). Při rozporu platí Ústava.*

Ústava řídí hranici *dat* mezi projekty. Tento řád řídí hranici *dokumentace*: co projekt o sobě vede,
v jakém tvaru, a jak to Knihovna čte a vrací zpět jako stav celého ekosystému. Až se osvědčí,
navrhne se jeho jádro do Ústavy (kandidáti K18–K20).

---

## 1. Zásady

1. **Pull-first oběma směry** (jako Ústava §4.6). Projekt vystavuje svou dokumentaci ve svém repu,
   Knihovna si ji bere. Knihovna vystavuje vývěsku ve svém repu, projekt si ji bere. **Nikdo nepíše do cizího repa.**
2. **Každý dokument se popisuje sám** (jako Ústava §4.0): hlavička s `type` + `schema_version`.
3. **Stroj čte hlavičky a pevné nadpisy, ne prózu.** Text zůstává volný a lidský.
4. **Minimum je povinné, zbytek je svoboda projektu.** Projekt smí mít libovolné další dokumenty.
5. **Jeden originál.** Co vystavuje Knihovna, se v projektech needituje; co vystavuje projekt, Knihovna nepřepisuje.

---

## 2. Hlavička dokumentu

Každý základní dokument začíná hlavičkou YAML (frontmatter). Schéma: `vyveska/schema/document.v1.schema.json`.

```yaml
---
type: document          # vždy "document"
schema_version: 1       # verze tvaru hlavičky
kind: stav              # druh dokumentu, viz §3
project: domov          # id projektu (jako v deskriptoru)
version: null           # semver dokumentu, má-li vlastní verze (návrh, architektura, řád); jinak null
updated: 2026-10-22     # datum poslední věcné změny (RRRR-MM-DD)
status: active          # active | draft | frozen | archived | superseded
superseded_by: null     # cesta k náhradě, když status = superseded
ustava: 0.6.0           # verze Ústavy, podle které je dokument psaný
---
```

- Názvy polí anglicky (jako v Ústavě), hodnoty `kind` česky (podle názvů souborů).
- `status`: `active` = platí a žije; `draft` = návrh; `frozen` = platí, ale nemění se (zmrazené zadání);
  `archived` = jen historie; `superseded` = nahrazený jiným dokumentem.
- Pole se nevypouští; neznámá hodnota je `null` (jako Ústava §4).
- Druh-specifická pole se přidávají pod společná (např. u vyhlášky, profilu).
- Ústava má od v0.7 hlavičku také (`kind: ustava`, `version` = verze Ústavy).

---

## 2a. Vrstvy záznamů a ruční pohledy

Každý dokument (i datový záznam) patří do jedné ze čtyř vrstev. Vrstva říká, **jestli se smí přepsat a co
se stane, když se ztratí** (podrobně: Knihovna, `ekosystem/ZAZNAMY_A_PAMET.md`).

| Vrstva | Odpovídá na | Pravidlo | Druhy dokumentů (`kind`) |
|---|---|---|---|
| **0 Substrát** | *Co se stalo?* | nikdy se nepřepisuje; oprava = nový záznam | `denik`, `changelog`, `historie`, `poznamky_pro_claude`¹ |
| **1 Stav** | *Jak to je teď?* | mění se na místě; změna zanechá stopu ve vrstvě 0 (deník, git) | `registr`, `kandidati` |
| **2 Pohled** | *Jak to vypadá shrnuté?* | smí se kdykoli celý přepsat; **při rozporu platí zdroj** | `stav`, `profil`, `architektura`², `stav_ekosystemu` |
| **3 Zkušenost** | *Co platí trvale?* | mění se jen novou verzí nebo novým záznamem; povyšuje Adam | `pokyny`, `rozhodnuti`, `vyhlaska`, `rad`, `claude_zaklad`, `ustava` |

¹ Poznámky Adama jsou append-only; měnit se smí jen jejich *Stav*. ² Architektura je pohled na kód — zdrojem je kód.

**Ruční pohled** = pohled, který zatím nikdo neumí spočítat, a proto ho píše člověk nebo Claude Code
(typicky `docs/STAV.md`, profil, psaný přehled ve stavu ekosystému). Platí pro něj:

1. **Smí se přepsat celý, kdykoli** — historie je ve vrstvě 0.
2. **Nesmí být jediným místem, kde něco je.** Test: *„Kdybych tenhle soubor smazal, přišel bych o něco, co nikde
   jinde není?"* Pokud ano, ten obsah patří jinam:
   - co se stalo / co se rozhodlo → deník, ADR (`docs/rozhodnuti/`);
   - fakta o tom, jak to je teď (stroje, adresy, zálohy, otevřená rizika) → vlastní dokument vrstvy 1
     (`kind: registr`, např. `docs/STROJE.md`, `docs/RIZIKA.md`) nebo do kódu/konfigurace;
   - pravidla → `CLAUDE.md` nebo ADR.
3. **Při rozporu vyhrává zdroj** (kód, deník, registr, vyhláška). Rozpor se opraví v pohledu.
4. **Nese datum** (`updated` v hlavičce) — pohled stárne a datum to ukáže.
5. **Co jde spočítat, má se časem počítat** (skript, generátor). Ručně zůstává jen úsudek: další krok, priority.

---

## 3. Povinné minimum dokumentů projektu

| `kind` | Soubor (doporučený) | K čemu | Pevná struktura |
|---|---|---|---|
| `pokyny` | `CLAUDE.md` | jak se v projektu pracuje (pro lidi i Claude Code); **importuje základ z vývěsky** (§3b) | šablona `sablony/CLAUDE.md` |
| `poznamky_pro_claude` | `docs/POZNAMKY_A_PRO_CLAUDE_CODE.md` | **poznámky Adama** — pro projekt, Knihovnu i jiné projekty (§3a) | záznam `## RRRR-MM-DD — název` + Pro / Typ / Stav |
| `profil` | `docs/PROFIL.md` | **co projekt vystavuje navenek** — hlavní kanál pro Knihovnu (§4) | nadpisy dle šablony |
| `stav` | `docs/STAV.md` | pracovní snímek, přepisuje se každou session — **ruční pohled** (§2a: nic, co není jinde) | Fáze · Hotovo · Rozdělané · Další krok · Známé problémy |
| `denik` | `docs/DENIK.md` | historie sessions, append-only, nejnovější nahoře | záznam `## RRRR-MM-DD — název` + štítky Hotovo / Rozhodnuto / Rozdělané / Další krok / Otázky |
| `changelog` | `CHANGELOG.md` | změny chování, semver | [Keep a Changelog](https://keepachangelog.com/cs/): `## [Unreleased]`, `## [X.Y.Z] — datum`, sekce Přidáno / Změněno / Opraveno / Odstraněno, **BREAKING** označené |
| `architektura` | `docs/ARCHITEKTURA.md` | kód, jak skutečně je (ne vize) | volná |
| `rozhodnuti` | `docs/rozhodnuti/NNNN-nazev.md` | záznamy rozhodnutí (ADR) | Kontext · Možnosti · Rozhodnutí · Důsledky; `status` v hlavičce |
| `kandidati` | `docs/USTAVA_KANDIDATI.md` | návrhy změn Ústavy z praxe | záznam `## <tvar> — <stav>` + Proč / Kde se použil / Tvar / Otevřené otázky |

- **Názvy souborů jsou doporučené, závazný je `kind`.** Projekt s jinými jmény (Edo:
  `EDO_ARCHITEKTURA_v0_2.md`) nemusí přejmenovávat — stačí hlavička se správným `kind`.
- Projekt, který něco z minima ještě nemá (např. kandidáty), to uvede v profilu; prázdný soubor není potřeba.
- Šablony všech druhů: `vyveska/sablony/`.

### 3a. Poznámky Adama: `docs/POZNAMKY_A_PRO_CLAUDE_CODE.md`

Každý projekt vede soubor, kam Adam zapisuje (nebo nechá Claude Code zapsat) své poznámky: od Adama pro
Adama i pro Claude Code. Týkají se projektu, ale mohou být adresované i Knihovně, jiným projektům nebo
všem instancím Claude Code. Nahrazuje dřívější volný `NAPADY.md`.

```
## RRRR-MM-DD — krátký název
- **Pro:** tento projekt | knihovna | všechny projekty | <id projektu> | Adam
- **Typ:** pokyn | poznámka | nápad | otázka | připomínka
- **Stav:** nové | přečteno | trvá | vyřízeno (kde)

<text Adama>

> Claude (RRRR-MM-DD): <co s tím udělal>
```

- Append-only, nejnovější nahoře. **Text Adama se nepřepisuje ani nemaže.** Claude Code smí měnit jen
  **Stav** a připsat řádky `> Claude (…)`.
- `trvá` = trvalý pokyn; když platí pro každou session, patří časem do `CLAUDE.md` (navrhne Claude, rozhodne Adam).
- **Pro: knihovna / všechny projekty / <jiný projekt>:** Knihovna záznamy čte z NAS. Co se týká všech,
  předá vyhláškou nebo stavem ekosystému; co se týká jednoho projektu, zapíše do stavu ekosystému k tomu projektu.
  Vyřízení Knihovna zapíše do *svých* dokumentů a odkáže na záznam (do cizího repa nepíše).

### 3b. Základ pro Claude Code: `CLAUDE_ZAKLAD.md` ve vývěsce

Společná část pokynů pro všechny sessions Claude Code v ekosystému (odkud číst, hierarchie pravdy, společná
pravidla, způsob práce, dokumentace, komunikace s Knihovnou) žije **jednou**, ve vývěsce. Projektový
`CLAUDE.md` ho načte importem na začátku a dál jen **rozšiřuje** o vlastní věci:

```
# CLAUDE.md — <Projekt>

@docs/ekosystem/CLAUDE_ZAKLAD.md
```

- Cesta odpovídá místu, kam projekt stahuje vývěsku (typicky `docs/ekosystem/`).
- Co platí všude, se do projektového `CLAUDE.md` neopisuje. Když projekt vědomě dělá něco jinak,
  uvede to v sekci **Výjimky ze základu** (co, proč, od kdy).
- Změny základu jdou přes Knihovnu (vyhláška); v projektu se kopie needituje.

---

## 4. Projekt → Knihovna: profil

`docs/PROFIL.md` je jediné místo, kde projekt mluví k ekosystému. Mění se po fázích a když se změní
něco, co se týká ostatních — ne každou session (na to je `STAV.md`).

**Hlavička profilu** nese navíc strojová fakta:

```yaml
ecosystem:
  implements: [descriptor/2, health/2, metric/1, event/1]   # kanonické tvary Ústavy: type/schema_version
  candidates: [capabilities/1, layout/1]                    # vlastní tvary čekající na Ústavu
  vyhlasky:                                                 # potvrzení vyhlášek Knihovny
    V0001: precteno                                         # precteno | provedeno | nerelevantni
```

**Pevné nadpisy profilu:**
1. **Shrnutí** — co projekt je, 3–5 řádků.
2. **Fáze a verze** — kde projekt je.
3. **Co vystavuje** — datové proudy, endpointy, soubory a kde leží.
4. **Co využívá z Ústavy** — tabulka paragrafů: ✓ / částečně / ne / netýká se + poznámka.
5. **To-do pro ekosystém** — jen to, co se týká ostatních: dluh vůči Ústavě, co chystá, co změní.
6. **Nabízí / potřebuje / převzal** — co projekt nabízí ostatním (tvar, vzor, modul, nástroj, postup a kde leží),
   co čeká od jiných projektů nebo od laboratoře, a **co převzal odjinud** (z čeho, kdy). Z toho Knihovna vede
   `KATALOG_EKOSYSTEMU.md` (vývěska) — jedno místo, odkud se bere napříč projekty.
7. **Pro Knihovnu** — otázky, rozpory, návrhy. Knihovna je čte a odpoví vyhláškou nebo ve stavu ekosystému.

Knihovna čte profily z větve `main` holých repozitářů na NAS (registr `synchronizace/projekty.json`).

---

## 5. Knihovna → projekty: vývěska

Knihovna vystavuje ve složce `vyveska/`:

| Soubor | Co to je | Jak se mění |
|---|---|---|
| `USTAVA_EKOSYSTEMU.md` | **aktuální schválená** Ústava | jen novou verzí (rituál §7), vždy se značkou `ustava/vX.Y.Z` |
| `STAV_EKOSYSTEMU_Z_KNIHOVNY.md` | poslední slovo o celém systému — **čistý pohled** (vrstva 2) | po každé změně v ekosystému, kterou Knihovna zjistí |
| `SYNC_BODY_A_RIZIKA.md` | registr synchronizačních bodů a rizik (vrstva 1, primární) | při změně bodu; body se nemažou, uzavírají s datem |
| `KATALOG_EKOSYSTEMU.md` | **co se v ekosystému používá a odkud to brát** (tvary, vzory, moduly, nástroje, postupy; zralost až ke standardu) — registr, vrstva 1 | když projekt něco vytvoří, převezme nebo když se z toho stane standard |
| `HISTORIE_STAVU_EKOSYSTEMU.md` | revize stavu ekosystému (vrstva 0) | jen přibývá řádek |
| `vyhlasky/VNNNN-nazev.md` | oběžníky pro projekty | append-only; oprava = nová vyhláška |
| `RAD_DOKUMENTACE.md` | tento řád | semver, changelog na konci |
| `CLAUDE_ZAKLAD.md` | základ pokynů pro Claude Code, projekty ho importují (§3b) | semver, changelog na konci |
| `sablony/` | šablony dokumentů | s řádem |
| `schema/` | schémata hlaviček | s řádem |
| `MANIFEST.json` | seznam souborů vývěsky s hashi (generuje skript) | při každé změně vývěsky |

Ve vývěsce je jen to, co Knihovna **vystavuje**. Rozpracované věci (kandidáti, návrhy příští Ústavy)
jsou v `ekosystem/` a projekty je nečtou.

**Jak si to projekt bere:** skriptem `vyveska/nastroje/stahni-vyvesku.sh` si stáhne vývěsku do
`docs/ekosystem/`, ověří hashe proti manifestu a **commitne ji**. Commit tak říká, s jakou verzí vývěsky
projekt pracoval. Ruční úprava kopie se pozná podle hashe.

**Na začátku session** to, co číst, říká `CLAUDE_ZAKLAD.md` §2 (načtený importem z `CLAUDE.md` projektu):
stav ekosystému, nepotvrzené vyhlášky, poznámky Adama.

---

## 6. Vyhlášky

Vyhláška je oznámení Knihovny všem projektům: nová verze Ústavy, nový řád, změna postupu, upozornění.

```yaml
---
type: document
schema_version: 1
kind: vyhlaska
project: knihovna
version: null
updated: 2026-10-22
status: active
superseded_by: null
ustava: 0.6.0
number: V0001
issued: 2026-10-22
severity: doporuceni      # informace | doporuceni | povinne
applies_to: [edo, domov]
deadline: null
relates_to: null          # např. ustava/v0.7.0
---
```

- **Závaznost:** `informace` = vzít na vědomí; `doporuceni` = udělat, až to jde; `povinne` = projekt
  bez provedení přestává být v souladu (typicky nová verze Ústavy s BREAKING změnou).
- Obsah: **Co se mění · Proč · Co má udělat který projekt** (checklist po projektech).
- Projekt potvrzuje v hlavičce profilu (`precteno` → `provedeno`). Knihovna nepotvrzené vyhlášky
  uvádí ve stavu ekosystému.
- Vyhláška se nemění. Oprava nebo zrušení = nová vyhláška s odkazem.

---

## 7. Stav ekosystému z Knihovny

Stav ekosystému je rozdělený podle vrstev (§2a):

- **`STAV_EKOSYSTEMU_Z_KNIHOVNY.md` — čistý pohled (vrstva 2):** matice verzí, kdo jede na jaké Ústavě, tabulka
  `implements`, to-do projektů, potvrzení vyhlášek, souhrn rizik a směru s odkazy na zdroje. Zatím ho Knihovna
  píše ručně; cílem je generovat ho skriptem z profilů, registru a vyhlášek (S15).
- **`SYNC_BODY_A_RIZIKA.md` — registr (vrstva 1):** synchronizační body a rizika; primární zdroj.
- **`HISTORIE_STAVU_EKOSYSTEMU.md` — historie (vrstva 0):** revize stavu, jen přibývají.
- **Rozhodnutí** mají domov ve vyhláškách a v řádu/základu (vrstva 3); stav je jen shrnuje.

Dřívější dělení na „odvozenou" a „neodvoditelnou" polovinu (snímek rev 5) bylo nepřesné: „neodvoditelná"
polovina nebyla pohled, ale primární data ve stejném souboru — proto se těžko udržovala.

Nahrazuje dřívější ruční snímek `STAV_EKOSYSTEMU.md` (rev 5, 2026-07-13, v artefaktech).

---

## 8. Kdo co dělá

| Kdo | Co |
|---|---|
| **Projekt** (jeho session) | vede minimum dokumentů s hlavičkami, aktualizuje profil, stahuje vývěsku, potvrzuje vyhlášky, zapisuje kandidáty, vyřizuje poznámky Adama |
| **Knihovna** (její session) | čte projekty z NAS (včetně poznámek Adama adresovaných jí a ostatním), píše stav ekosystému, vydává vyhlášky, spravuje Ústavu, tento řád a základ pro Claude Code |
| **Laboratoř** (později, LLM) | návrhy: psaná část stavu ze shrnutí profilů a deníků, hledání rozporů mezi dokumenty a Ústavou, návrh vyhlášky z rozdílu verzí. Vše jen jako návrh. |
| **Adam** | schvaluje Ústavu, řád a povinné vyhlášky; rozesílá, když session projektu neběží |

---

## Changelog

### 0.3.1 — 2026-10-22
- **Katalog ekosystému** (`vyveska/KATALOG_EKOSYSTEMU.md`): seznam všeho, co se v ekosystému používá, kde to žije
  a odkud to brát; vede Knihovna. Profil (§4) má sekci „Nabízí / potřebuje / převzal" jako zdroj pro katalog.
  Na pokyn Adama, vyhláška V0008.

### 0.3.0 — 2026-10-22
- **§2a Vrstvy záznamů a ruční pohledy:** každý druh dokumentu patří do vrstvy (substrát, stav, pohled,
  zkušenost); pravidla ručního pohledu — smí se přepsat, **nesmí být jediným zdrojem** (test smazání), při
  rozporu vyhrává zdroj, nese datum, co jde spočítat, má se počítat. Na pokyn Adama.
- Nové druhy `registr` (vrstva 1) a `historie` (vrstva 0); `STAV.md` výslovně ruční pohled.
- §5, §7: stav ekosystému rozdělen na pohled + `SYNC_BODY_A_RIZIKA.md` (registr) + `HISTORIE_STAVU_EKOSYSTEMU.md`.
- Vyhláška V0007.

### 0.2.0 — 2026-10-22
- Nový povinný dokument **`docs/POZNAMKY_A_PRO_CLAUDE_CODE.md`** (`kind: poznamky_pro_claude`, §3a):
  poznámky Adama s adresátem, typem a stavem; nahrazuje volný `NAPADY.md`. Na pokyn Adama.
- **`CLAUDE_ZAKLAD.md` ve vývěsce** (§3b): společný základ pokynů pro Claude Code, projektový `CLAUDE.md`
  ho importuje (`@docs/ekosystem/CLAUDE_ZAKLAD.md`) a jen rozšiřuje. Šablona `sablony/CLAUDE.md`. Na pokyn Adama.
- Co číst na začátku session teď říká základ (§5).

### 0.1.0 — 2026-10-22
- První verze: hlavička dokumentu, povinné minimum, profil, vývěska, vyhlášky, stav ekosystému.
- **Schváleno Adamem 2026-10-22** (vyhláška V0002).
