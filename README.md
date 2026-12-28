---
type: document
schema_version: 1
kind: jiny
project: laborator
version: null
updated: 2026-12-28
status: active
superseded_by: null
ustava: 0.8.0
---

# Laboratoř

*Originál převzat z Knihovny (`knihovna/laborator/README.md`) 2026-12-19 při založení projektu Laboratoř (Adam); v Knihovně zůstal jen odkaz.*

*Sada nástrojů a technik, kterou **projekty svými potřebami nutí růst** (V0005, `CLAUDE_ZAKLAD.md` §8). Laboratoř
vyvíjí a ověřuje obecné nástroje (měřicí aparát, LLM smyčky, záznam volání) a drží **znalosti** „co a jak který
model dělá". Využívají ji Edo, Domov/OKO, agenti i samostatný výzkumný projekt (Teorie informačního pole) —
otázky a data mají projekty, laboratoř jim dává nástroje. Nic se nestaví dopředu „pro jistotu".*

## Obsah

| Co | Kde | Stav |
|---|---|---|
| Sdílené plátno volných grafů (L1) | `platno/`, `schema/graph.v1.schema.json`, `docs/PLATNO_GRAFU_NAVRH.md` | **hotovo A1–A4 + mobilní opravy** (2026-12-27): `graph` v1, deterministické fyzikální jádro `platno/jadro.mjs`, CLI kotva `platno/over-graf.mjs`, adaptér `vztahy.json` + 3 ukázky, webové plátno `npm run platno` |
| Modul mapy prvního města (pro `adel-4x`) | `platno/mapa/mapa.mjs`, `platno/mapa/ukazka.html`, `testy/mapa.test.mjs` | **hotovo v2** (`M-0e4c4b4503cb`, `M-643e23a206e3`, 2026-12-28): čistý ES modul bez závislostí (`mountMap(element, onSelect) -> render(view)`), nativní v2 (oblasti se sloty jako `<path>` připravené na mnohoúhelník, křižovatky, hlavní/vedlejší cesty, plná/volná/přerušená/plánovaná cesta, `mill` + `"building"`, paralelní cesty) + zpětná kompatibilita s v1, oba motivy, `cs`/`en`, dostupný i na `/mapa/` v `npm run platno` |
| Náhledové servery pro sessions (LAN + Tailscale) | `nastroje/nahled.mjs`, `testy/nahled.test.mjs` | **hotovo** (2026-12-28, `npm run nahled`): čistý Node ESM bez závislostí, statická složka (`read-only`) i vlastní příkaz (`HOST`/`PORT`, `{HOST}`/`{PORT}`), rozsah portů `4400–4499`, sdílený registr `~/.ekosystem/nahledy/`, TTL auto-vypnutí, hotové odkazy pro LAN i Tailscale; nabídnuto Knihovně do vývěsky |
| Offline spouštěč prompt-grafů (L2) | `engine/bezec.mjs`, `engine/poskytovatele.mjs`, `platno/server.mjs` | **hotovo B1–B4** (2026-12-27, 0 Kč): DAG s paralelními větvemi a `human_gate`, fake + record/replay poskytovatel, strop jako reflex, kanonické `llm_usage` v2, spouštění přímo z webového plátna |
| Nástroj znalostí (L2) | `znalosti/znalosti.mjs`, `znalosti.jsonl` | **hotovo B3** (`npm run znalosti`): append-only zápis, validace, vyhledávání a odvozování platnosti (`lab_finding` v1); samotný `znalosti.jsonl` zatím prázdný (žádný nález se nevymýšlí) |
| Laboratoř dekompozice — SPEC v0.2 | `dekompozice/SPEC_laborator_dekompozice.md` | převzato z artefaktu 2026-10-22 (K4.1) |
| Harness (krok 1, fake) | `dekompozice/laborator_dekompozice.py` | převzato beze změny; běží lokálně na ThinkCentru (`python3`), **deterministický** |
| Spuštění (minipc → Dell) | `spust.sh` | `bash spust.sh` — Python 3.12 na Dellu přes ssh (na ThinkCentru není nutný) |
| Schémata a testy | `schema/*.schema.json`, `testy/` | `npm test` (`lab_finding` v1, `graph` v1, jádro, ukázky, server plátna, modul mapy v1+v2, náhledové servery, engine, znalosti — 38/38) |

Harness: konstantní pozorovací aparát + tři vyměnitelné švy (`Rozhodovac`, `Vykonavatel`, `RidiciPolitika`)
s fake implementací, `Manazer` jako orchestrátor; výstup = strom rozkladu, metriky, trajektorie smyčky, záznam
volání v UTC. Jen standardní knihovna Pythonu, žádný import z Eda (SPEC §8).

## Znalosti laboratoře (`znalosti.jsonl`)

Výchozí bod je Edův deník dlouhodobé zkušenosti (rozhodnutí Adama 2026-10-22; `ekosystem/ZAZNAMY_A_PAMET.md` §3):

- **Jeden poznatek = jeden řádek** (JSONL), tvar `lab_finding` v1. **Append-only** — žádný řádek se nemění ani nemaže.
- **≥ 3 štítky** (vyhledatelnost), **provenience** (výrobce, model, verze promptu, experiment, podmínky) — nálezy
  stárnou a bez původu se z nich stane „zákon" (P17).
- **Oprava / zneplatnění = nový záznam** se `supersedes` (u `kind: retraction` povinné). Jestli poznatek platí, se
  **odvozuje**: platí, dokud na něj neukazuje pozdější záznam.
- `for_projects` — kdo si poznatek vyžádal nebo ho použije (laboratoř roste z potřeb).
- Povýšení poznatku na pravidlo ekosystému (vrstva 3) schvaluje Adam; laboratoř ho jen navrhne.

## Metriky kvality kódu (návrh, Adam 2026-11-08)

**Proč:** u autonomní stavby a lokálních modelů je kontrola výsledného kódu podle Adama „až nutnost". Mají ji hlídat
deterministické metriky, které nezávisí na tom, jaký model kód napsal (kotva, ne přesvědčivost textu).

- **CRAP score** (Change Risk Anti-Patterns) se počítá po funkcích: `složitost² × (1 − pokrytí)³ + složitost`.
  Obvyklá hranice je 30. Měří složitost a netestovanost.
- **Proti Goodhartovi:** agent bude optimalizovat přímo to číslo (rozsekat funkce, psát testy bez ověření).
  Proto CRAP doplnit **mutačním testováním**, které ukáže, jestli testy opravdu něco chytí.
- **Hardener testů** (Adam 2026-11-08) má kontrolovat i výstup a celé funkce, aby agent nemohl podvádět.
  Mutační skóre je jen jedna jeho část. Agent může podvádět několika způsoby: oslabí nebo smaže test, napíše test bez
  ověření, upraví kód na konkrétní testovací případy, natvrdo vrátí očekávanou hodnotu nebo chybu potichu spolkne.
  Proti tomu:
  - **Oddělit role:** testy píše nebo drží jiný agent než ten, kdo píše kód. Část testů je před píšícím agentem skrytá.
  - **Hlídat testy samotné:** brána nepustí změnu, která oslabuje testy (méně asercí, smazaný nebo přeskočený test)
    ve stejném kroku jako změnu kódu.
  - **Mutační testování:** chytí test, který prochází i se zkaženým kódem.
  - **Vlastnostní testy** (property-based): náhodné vstupy a ověření pravidel („výstup je seřazený", „zápis a čtení
    vrátí totéž"). Na konkrétní případy se kód nedá vyladit.
  - **Kontrola výstupu na skutečných datech** (end-to-end, golden output): spustit celek a porovnat s ověřeným
    výsledkem. Nestačí, že prošly testy jednotlivých funkcí.
- **Brána ve vrstvách:**
  1. deterministické kontroly (lint, typy, testy, CRAP, duplicity) **blokují**,
  2. mutační skóre jen na změněném kódu,
  3. LLM review **radí, neblokuje**.
  
  Měří se **změna, ne absolutní stav** („commit nesmí kód zhoršit").
- **Pořadí (Adam):** nejdřív to dáme dohromady my, spolu s tím, jak porostou OKO, autonomní stavba a laboratoř.
  **Edo to převezme později.** Nápad pro obnovený Edo: hlídání kvality jako základní kontrolní funkce **manažera
  dělníků**, ne manažera bezpečnosti, jak je to dnes v návrhu.
- **Cesta:** technika v laboratoři. Z ní modul až podle pravidla dvou projektů. Tvar „zprávy o kvalitě" pak jako kandidát Ústavy.

**První měření (2026-11-08, jen hodnocení, nic se neupravovalo):**

- **Předmět:** skripty Knihovny (`synchronizace/`, `kartoteka/`, `vyveska/nastroje/`), celkem 464 funkcí.
- **Postup:**
  - složitost přes ESLint 9.17 (pravidlo `complexity`),
  - pokrytí přes V8 coverage z `npm test`, řádkově po funkcích,
  - nástroje dočasně mimo repo.
- **Výsledek:** 19 funkcí má CRAP > 30, z toho 13 má nulové pokrytí.
  - Největší je `kontrola.mjs` `zkontroluj` (složitost 37, bez testů, CRAP 1406).
  - Dál `prehled.mjs` `vypis` (380) a `nastenka.mjs` `hlavni` (209).
  - Opačný případ je `zpravy.mjs` `hlavni`: složitost 55, ale pokrytí 81 %, takže CRAP 74. Metrika tu ukazuje
    na rozsekání, ne na testy.
- **Složitost:** 413 funkcí ≤ 5, 33 mezi 6–10, 13 mezi 11–20, 5 nad 20.
- **Postřeh:** testy Knihovny hlídají tvary a data (schémata, rejstřík, zprávy, strážce). Řídicí skripty (kontrola,
  výdej, inventura, přehled) testované nejsou. Kde testy jsou, CRAP vychází dobře.
- **Mez měření:** pokrytí je řádkové a přibližné. Funkce, kterou spustí podproces v testu, se počítá, protože
  `NODE_V8_COVERAGE` se dědí.

## Odchylky SPEC v0.2 od Ústavy v0.7 (K4.4)

SPEC je psaná k Ústavě v0.3. Text SPEC se nepřepisuje (je to návrh v0.2); odchylky se srovnají v další verzi SPEC,
až přijde fáze 2:

1. **Serializace (SPEC §10):** metriky běhu → `metric` v1, záznam volání a trajektorie → `event` v1 — nově vždy s
   `type` + `schema_version` (Ústava §4.0, od v0.5); schémata ve `vyveska/common/`.
2. **Záznam volání LLM** (fáze 2) → `llm_usage` v2 (§4.5): `provider` = výrobce, `total_tokens` autoritativní, cenu
   nepočítat.
3. **Proudy:** kdyby laboratoř běžela jako komponenta, ukládá proudy podle §4.7 (`<streams_path>/<type>/<den>.<komponenta>.jsonl`)
   a v deskriptoru je `on_demand: true` (laboratoř spí, když neběží experiment — §4.4).
4. **Topologie (strom rozkladu)** zůstává lokálním tvarem laboratoře — kandidát K15, až ji vystaví druhý projekt.

## Co dál (K4, podle potřeb projektů)

| Krok | Kdy | Proč |
|---|---|---|
| Fáze 2: `LLMRozhodovac` přes sdílený LLM klient | až ji projekt potřebuje (Edo po obnovení, výzkum, AI vrstva OKO) | LLM klient je dnes jen v Edu (S4); bez potřeby by to byla stavba dopředu |
| Experiment `navrhni_strukturu_ukolu` (S10) | s fází 2 | první splátka laboratoře zpátky do Eda |
| Techniky pro výzkum (řetězy rekonstrukce, šířka kanálu, „tah × obsah") | až o ně výzkumný projekt požádá | `ekosystem/FILOZOFIE_EKOSYSTEMU.md` §4 |
| Code intelligence | až ji projekt potřebuje; dostupná z OKO už ve výzkumné fázi | vize Knihovny v0.2 §8 (`CLAUDE.md` K4) |
| Laboratoř dostupná z OKO | se stavbou OKO | `docs/PRO_OKO.md` #12 |

**Fronta potřeb projektů vůči laboratoři:** Projekty je píšou do profilu („Potřebuje") nebo do
poznámek s „Pro: knihovna" (V0005); Knihovna je sem přepíše.

| Kdy zapsáno | Kdo | Potřeba | Stav |
|---|---|---|---|
| 2026-10-23 | Adam | **Který provider je na co vhodný** (Gemini, Groq, DeepSeek… na stejných úlohách; `lab_finding` s proveniencí) | návrh, nestaví se |
| 2026-10-23 | Adam (výzkum, souvisí s Edem) | **Semínko ekosystému a univerzální řadič** AI klientů a providerů (přednastavit, aktualizovat, pak jen dodat klíče a potvrzení); testovat přes OKO (`ekosystem/SEMINKO_NAVRH.md`) | návrh, nestaví se |
| 2026-10-30 | Adam (autonomní práce) | **Kontext na vyžádání — první projekt laboratoře:** Knihovna sestaví k úkolu souhrn „proč a k čemu"; pokusy na Edovi a starších verzích Domova; oddělený účet Claude Code (`ekosystem/KONTEXT_NAVRH.md`) | plán, start po Domově a OKO |
| 2026-11-08 | Adam (autonomní stavba, OKO, později Edo) | **Metriky kvality kódu a brána kvality** — základní kontrolní funkce nad kódem, který píše AI (viz níže) | návrh, první měření hotové; nestaví se |
| 2026-10-24 | Adam (Edo, výzkum) | **Plátno s prompty** (okénka a vztahy, čekání, provider a model u kroku, async), **řadič s katalogem providerů**, hodnocení jako data, oddělený stroj — vize `ekosystem/LABORATOR_NAVRH.md` | vize, nestaví se |
