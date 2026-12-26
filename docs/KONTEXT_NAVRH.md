---
type: document
schema_version: 1
kind: navrh
project: laborator
version: 0.1.1
updated: 2026-12-26
status: draft
superseded_by: null
ustava: 0.7.0
tags: [laborator, llm, agenti, dokumentace, vyzkum]
---

# Kontext na vyžádání — návrh (první projekt laboratoře)

*Originál převzat z Knihovny (`knihovna/ekosystem/KONTEXT_NAVRH.md`) 2026-12-19 při založení projektu Laboratoř (Adam); v Knihovně zůstal jen odkaz.*

*Podnět Adama 2026-10-30 (zpráva `M-e3fb92b83fb6`), probráno s Claudem téhož dne. Stav: **plán, nic se nestaví ani
nezkouší**. Adam 2026-10-30: pozornost a prostředky jdou teď do Domova; tohle je **první projekt pro laboratoř**.*

**Podmínka startu:** hotový Domov → z něj OKO (co největší kontrola nad během) → laboratoř v nějaké formě → **vlastní
oddělený účet Claude Code**, který se zabývá jen tímhle. Vyžaduje to plnou pozornost, proto ne dřív.

## 1. O co jde

Projekt si vyžádá kontext ke stavbě a Knihovna mu z dokumentace sestaví souhrn, **proč se co dělá a k čemu to má sloužit**.
Cíl je autonomní práce v budoucnu: agent má pochopit záměr, ne jen zadání.

**Proč to dává smysl:** dokumenty říkají hlavně co a jak, „proč" je rozházené po ADR, denících, poznámkách Adama
a filozofii. Fulltext to nesloží (zkouška 2026-10-30: hledání „kontext" vrací hlavně nadpisy ADR a kopie starých PDF
Eda). Ručně se to už dělá: `PODKLAD_DOMOV_*`, sekce Kontext v Edových `prompt_faze*`. Váže se na Semínko §5
(stejné záznamy → stejná rozhodnutí?).

## 2. Návrh postupu

**Cílený výběr, ne čtení všeho.** Rejstřík má 373 dokumentů a 5 874 oddílů (2026-10-30), z velké části staré verze a kopie.
Skill vybírá přes Kartotéku, štítky, vztahy, katalog a kandidáty a do hloubky čte, co se týká úkolu.

**Kontext ke kroku, ne souhrn projektu.** Začíná se od malých věcí, ať se slabá místa najdou dopředu (Adam 2026-10-30).

1. Žádost: zpráva Knihovně (K35) nebo pokyn Adama.
2. Session Knihovny (později agent) sestaví **kontextový list** na 1–2 strany.
3. List v `vyveska/kontext/<projekt>-<téma>.md` s hlavičkou `document/1`, projekt dostane zprávu s odkazem.

**Obsah listu:** proč a čemu to slouží v celku · co platí (rozhodnutí, hranice) · co už existuje · co se zkoušelo a proč to
nevyšlo · co je jen navržené · co se nepodařilo dohledat.

**Pojistky:**
- každé tvrzení odkazuje na lístek `L-nnnnn`, záměr Adama se cituje doslova;
- co nikde není, je „nedohledáno", nedomýšlí se; ukazuje to díry v dokumentaci;
- list si pamatuje otisky zdrojů a kontrola hlásí, když se zdroj změní;
- soukromé dokumenty do listů nejdou: Knihovna je číst smí, list ale odchází do gitu a do projektů (Adel je od 26. 12. 2026 odtajněný, mezi soukromé dokumenty už nepatří).

**Skill je tenký:** postup žije jako obyčejný dokument, aby šel použít i mimo Claude Code (Semínko §5).

## 3. Pokusy

Rozhodnutí Adama 2026-10-30:

| Pořadí | Na čem | Účel |
|---|---|---|
| 1 | **Edo** | Pokus omyl: jak se postup chová v bordelu. Jen data k analýze, ne srovnání s pravdou. |
| 2 | **Domov**, starší nehotové verze z gitu | Hlavní test, až bude Domov víceméně hotový. Git ukazuje, co se pak opravdu stalo. |

- **Edo nedává historii:** místní git neexistoval, na GitHubu je jen pár pozdních verzí (Adam 2026-10-30). Metoda „zastavit
  čas před fází" na něm spolehlivě nejde; snímky fází v artefaktech mají nejistá data. Kód se bude muset později
  refaktorovat, takže ani kód není vzor.
- **Domov** je opak: git od začátku, ADR, deník. Knihovna dostane stav před zvoleným commitem, sestaví list ke kroku,
  který následoval, a porovná se to se skutečností. Domov může sám zhodnotit výsledek proti své práci.
- **Hlídka se k testu nehodí:** je to čerstvý návrh bez historie. Hodí se až k ostrému použití.

## 4. Slepota a izolace

- Autor listu nesmí vidět nic po zvoleném bodě: pokus potřebuje **vlastní rejstřík jen z kopie**.
- Pokus běží nad **kopií Knihovny**, ať se nesáhne na `kartoteka/listky.jsonl` (originál).
- Kopie projektů bez tajemství (`klice.py`, `.env`) a bez soukromých dokumentů (Adel je od 26. 12. 2026 odtajněný). Sestavení listu projekt nespouští.

## 5. Vyhodnocení

| Co | Jak |
|---|---|
| Přínos oproti nule | Čistá session odpovídá na stejné otázky s listem a bez něj. |
| Správnost „proč" | Otázky a hodnocení od Adama (asi 10 otázek, čtvrt hodiny na kolo). |
| Slabá místa | Zastaralé zdroje, vymyšlená tvrzení, vyznačení mezer. |
| Cena | Délka listu, čas, spotřeba limitů. |

Hodnotící session odpovídá konkrétně, s odkazem na zdroj: co je špatně, co chybělo, co bylo zbytečné, co musela přesto
dohledat. „Je to dobré" nestačí. Výsledky jsou nálezy `lab_finding` s původem (P17).

## 6. Po pokusech

1. Skill `kontext` a postup, až bude jasné, co má dělat.
2. Hlídání zastaralých listů a neplatných zdrojů v kontrole a testech.
3. Stálá „mapa záměrů" po projektech, jen když se v listech opakuje totéž.
4. Vyhláška a řádek v základu, jak o kontext požádat (změna základu, schvaluje Adam).

## 7. Otevřené otázky

- **Rozpor s `LABORATOR_NAVRH.md` §5:** laboratoř čte ekosystém jen přes výdej dat, tenhle pokus potřebuje kopie repozitářů
  s historií. Výjimka pro snímky jen ke čtení, nebo jiná cesta? Rozhodne Adam při zařazení.
- Stupeň izolace (A/B) pro session s odděleným účtem, která pracuje se soubory.
- Kde v ekosystému má bydlet účet laboratoře a jak ho ovládat z OKO.

## Changelog

### 0.1.1 — 2026-12-26
- Oprava po odtajnění Adel (Adam 2026-12-26): odstraněno řazení Adel mezi soukromé/vyloučené dokumenty v §2 a §4.

### 0.1.0 — 2026-10-30
- První zápis z rozhovoru Adama a Clauda: postup, pokusy (Edo jako data, Domov ze starších verzí), slepota, vyhodnocení.
  Odloženo jako první projekt laboratoře, po Domově a OKO, s odděleným účtem Claude Code.
