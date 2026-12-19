---
type: document
schema_version: 1
kind: navrh
project: laborator
version: 0.2.0
updated: 2026-12-19
status: active
superseded_by: null
ustava: 0.3.0
---

> **Převzato do Knihovny 2026-10-22 (K4.1)** z artefaktu `artefakty/2026-10-22 velka zaloha z telefonu/KNIHOVNA - zálohy/Laboratoř/SPEC_laborator_dekompozice.md` (SPEC v0.2, 2026-07-03) beze změny textu. Psáno k Ústavě v0.3 — odchylky od v0.7 a další kroky: `laborator/README.md`.

# Specifikace — Laboratoř dekompozice úkolů

*Originál převzat z Knihovny (`knihovna/laborator/dekompozice/SPEC_laborator_dekompozice.md`) 2026-12-19 při založení projektu Laboratoř (Adam); v Knihovně zůstal jen odkaz.*

**Verze:** 0.2 (2026-07-03) · **Typ:** kandidát na modul Knihovny · **Stav:** krok 1 implementován; SPEC srovnána s kódem (uzavírá sync bod S8 snímku stavu)
**Vztah k ekosystému:** samostatný modul, ctí Ústavu ekosystému v0.3 (časové značky UTC ISO 8601 `Z`, semver při povýšení do Knihovny). Závislost smí jednou vést *Edo → laboratoř*, nikdy naopak.

> **Změna v0.2 (spec ↔ kód):** v0.1 popisovala dva švy (`Rozhodovac` + `StrategieDekompozice`). Implementace kroku 1 kontrakt rozšířila na **tři švy + orchestrátor**, aby modelovala celou sekvenční smyčku manažera (rozlož → zpracuj list → vyhodnoť → reaguj), ne jen rozpad: `Rozhodovac` (per-uzel rozhodnutí), `Vykonavatel` (zpracuj list), `RidiciPolitika` (reakce manažera na výsledek); řízení toku drží třída `Manazer` jako orchestrátor. Role dřívější `StrategieDekompozice` se rozpadla na `RidiciPolitika` + `Manazer`. §2 a §4 níže odpovídají kódu.

---

## 1. Účel a hranice

**Co to je.** Izolované „hřiště" na studium toho, jak se úkol rozkládá na podúkoly. Slouží učení a experimentování: měníš jednu podmínku (kdo rozhoduje o rozpadu, jaká promptovací strategie, jaké zastavovací podmínky) a pozoruješ, jak se změní výsledek — na reálných, ne jen teoretických výstupech.

**Co to NENÍ.**
- Není součást Eda. Neimportuje Edův balík, nesahá na Edovu paměť, DB ani schránky.
- Není produkční pipeline. Je to měřicí a pozorovací nástroj.
- Není (v prvním kroku) o paralelismu ani časové ose — ty přijdou, až se bude zkoumat zrovna concurrency.

**Vůdčí princip — experimentální kontrola.** Pozorovací aparát (strom, metriky, smyčka) se postaví **jednou** a je konstantní. Vše, co chceš zkoumat, je **vyměnitelné** a zasouvá se do švů. Cílem je „změň jednu věc, zbytek drž" — bez toho se z laboratoře stane jen další skript.

---

## 2. Dvě nezávislé osy (jádro designu)

Smyčka manažera má tři oddělené odpovědnosti (v0.2 — rozšířeno ze dvou podle implementace kroku 1). Jejich oddělení je celý smysl kontraktu:

| Šev | Otázka | Co do něj patří | První implementace |
|-----|--------|----------------|--------------------|
| **Rozhodovač** | „Má se *tenhle jeden* úkol rozdělit, a když ano, na co?" | rozhodnutí o jednom uzlu | `FakeRozhodovac` (deterministický) |
| **Vykonavatel** | „Zpracuj list a vrať výsledek." | provedení listového úkolu | `FakeVykonavatel` (stub) |
| **Řídicí politika** | „Manažer dostal výsledek — jaká akce?" (přijmi / přerozděl / selži) | reakce na výsledek, zastavovací pravidla | `FakePolitika` (deterministická) |

Řízení toku (sekvenční smyčka nad uzly, strop kol, strop přerozdělení) drží **`Manazer` — orchestrátor**, který je součástí konstantního pozorovacího aparátu, ne šev. Tím jsou nezávisle vyměnitelné tři dimenze: zdroj rozhodnutí × způsob provedení × reakční politika — lze měnit jednu bez ostatních. (Alternativní orchestrace — BFS, beam — je případná budoucí čtvrtá dimenze; teď se vědomě nestaví.)

---

## 3. Datový kontrakt

### `Uloha`
Minimální popis úkolu. Žádná vazba na Edovy kontrakty.
- `id: str` — stabilní identifikátor uzlu (např. `U-0`, `U-0.1`).
- `text: str` — zadání úkolu.
- `hloubka: int` — úroveň ve stromu (kořen = 0).
- `rodic_id: Optional[str]` — id nadřazeného uzlu (kořen = None).

### `Rozhodnuti`
Co vrací rozhodovač pro jeden uzel. Nese i materiál k pozdější analýze.
- `rozdelit: bool` — má se uzel dělit? (False = list)
- `poduphy: list[str]` — texty podúkolů (prázdné, když `rozdelit=False`).
- `oduvodneni: str` — proč tak rozhodl (u LLM jeho zdůvodnění; u fake popis pravidla).
- `meta: dict` — volné pole pro analýzu (latence, tokeny, model, …). U fake prázdné.

### `VysledekBehu`
Co harness vrátí po jednom běhu.
- `strom: Uzel` — kořen rozkladového stromu (uzel = `Uloha` + jeho `Rozhodnuti` + děti).
- `metriky: Metriky` — viz §5.
- `zaznam: list[ZaznamVolani]` — append-only log všech volání rozhodovače (viz §6).

---

## 4. Protokoly (vyměnitelné švy)

### `Rozhodovac` (Protocol)
```
rozhodni(uloha: Uloha, kontext: KontextBehu, vynutit: bool = False) -> Rozhodnuti
```
**Navržen tak, aby stejně sedl na fake i na reálný LLM.** Proto kontrakt od začátku počítá s tím, že reálná varianta je **pomalá, může selhat a stojí peníze** (viz §6). Fake variantu nic z toho netrápí, ale rozhraní je společné, takže se reálný rozhodovač později jen zapojí — harness se nepředělává. Parametr `vynutit` slouží řídicí politice: „přerozděl, i když jsi minule řekl ne" (reakce na neúspěšný list).

- `FakeRozhodovac` — referenční, deterministická implementace. Pravidlo je explicitní a bez vnějších závislostí (např. „rozděl na `k` podúkolů, dokud `hloubka < D` a `len(text) > L`"). Stejný vstup → stejný výstup, vždy, zdarma, okamžitě. Slouží jako (a) pevný referenční bod, proti kterému poznáš, jestli kolísání výsledku způsobil model nebo tvůj harness, a (b) nulová cena na ladění aparátu, než do něj pustíš drahá volání.
- `LLMRozhodovac` — *druhá vlna*. Pod kapotou použije generický `OpenAIKompatKlient` (tentýž, co vzniká v Edově B.5.2a — jeden klient slouží Edovi i laboratoři). Promptovací strategie je jeho parametr → další experimentální osa.

### `Vykonavatel` (Protocol) *(v0.2)*
```
zpracuj(uloha: Uloha, kontext: KontextBehu) -> VysledekUkolu
```
Zpracování listového úkolu. V kroku 1 `FakeVykonavatel` (deterministický stub); reálná varianta je později tentýž šev, do kterého se zasune LLM dělník — nebo doručení promptu do vnější konzole (§11.6).

### `RidiciPolitika` (Protocol) *(v0.2)*
```
vyhodnot(uloha: Uloha, vysledek: VysledekUkolu, kontext: KontextBehu) -> RozhodnutiManazera
```
Reakce manažera na výsledek listu: přijmout / vynutit přerozdělení / označit chybu. Zde žijí zastavovací pravidla reakce (strop přerozdělení na uzel). `FakePolitika` je deterministická; reálná varianta může být LLM hodnotitel — třetí experimentální osa.

### `Manazer` (orchestrátor — konstantní aparát, ne šev)
Sekvenční smyčka nad uzly: *rozlož → zpracuj list → vyhodnoť → reaguj → opakuj*, se stropem kol (pojistka proti zacyklení). Je **věrným přepisem Edovy sekvenční smyčky manažera** (`manazer_projektu` + `manazer_delniku` + `delnik_jadro`) — to je kotva: studuješ reálné Edo, ne reimplementaci od oka. Orchestrátor se mezi experimenty nemění; mění se jen švy.

### `KontextBehu`
Neměnné parametry běhu, sdílené napříč švy: `max_hloubka`, `max_poduloh_na_uzel`, stropy kol a přerozdělení, seed (pro reprodukovatelnost), identifikace experimentu. Limity drží orchestrátor a politika, ale čtou je z kontextu, ať jdou měnit zvenčí.

---

## 5. Pozorování a metriky

Výstup musí dovolit **položit dvě strategie vedle sebe a vidět rozdíl** — bez toho se nedá učit.

**Struktura (strom):** čitelný výpis rozkladu — odsazený strom uzlů s textem a značkou list/větev, a u každého uzlu, proč se (ne)dělil.

**Metriky (porovnatelná čísla):**
- `pocet_uzlu`, `pocet_listu`
- `max_hloubka`, `prumerna_hloubka_listu`
- `pocet_poduloh_celkem`, `prumerny_vetveni` (branching factor)
- `tally_zastaveni` — proč uzly skončily jako listy: `dosazena_max_hloubka` / `rozhodovac_rekl_ne` / `chyba` / …

**Záznam volání** (pro reálný LLM klíčové): viz §6.

Příklad srovnání, které má laboratoř umožnit: *„`FakeRozhodovac(k=2)` vs. `LLMRozhodovac(prompt=A)` na téže úloze — kolik listů, jaká hloubka, kde se zastavily a proč."*

---

## 6. Co reálný LLM přitáhne (zabudovat do kontraktu hned)

Fake to nepotřebuje, ale reálný rozhodovač ano — a když to je v kontraktu od začátku, reálná vlna se jen zapojí:

- **Záznam každého volání** (`ZaznamVolani`): vstupní úloha, výstupní `Rozhodnuti`, latence, tokeny, model, časová značka **UTC ISO 8601 `Z`** (ústava §4). Append-only — neslévat, nepřepisovat. Materiál k zpětné analýze „proč model rozhodl takhle".
- **Cache:** stejná úloha + stejná konfigurace rozhodovače → neplať a nečekej dvakrát. Klíč deterministický (hash textu + parametrů). Vypínatelná (někdy chceš čerstvé volání).
- **Odolnost vůči selhání:** model vrátí nevalidní/nezparsovatelný rozpad nebo spadne → harness to **zachytí, zaznamená jako uzel s chybou a pokračuje**, nespadne celý běh. Chybové uzly se počítají v `tally_zastaveni`.

> Reálného `LLMRozhodovac` píšeme až ve druhé vlně; tyto tři věci ale patří do kontraktu teď, aby se harness pak nepředělával.

---

## 7. Navržený tvar modulu

Balík `laborator_dekompozice/` (bez diakritiky v názvech, dle konvence):

- `uloha.py` — `Uloha`, `Rozhodnuti`, `Uzel`, `VysledekBehu`, `KontextBehu`
- `rozhodovac.py` — protokol `Rozhodovac` + `FakeRozhodovac` (LLM varianta později)
- `strategie.py` — protokol `StrategieDekompozice` + `RekurzivniBaseline`
- `zaznam.py` — `ZaznamVolani`, cache, odolný wrapper volání (UTC časy)
- `harness.py` — runner: prožene úlohu strategií+rozhodovačem, postaví strom, spočítá metriky, vypíše pozorování
- `experiment.py` — ukázkový běh: jeden vstup, dvě konfigurace vedle sebe
- `test_laborator.py` — testy

---

## 8. Akceptační kritéria pro krok 2 (kód minimálního harnessu)

Harness je „hotový pro první vlnu", když:
1. Prožene `Uloha` přes `RekurzivniBaseline` + `FakeRozhodovac` end-to-end a vrátí `VysledekBehu`.
2. Vypíše čitelný strom **a** sadu metrik z §5.
3. Je **deterministický a reprodukovatelný** — stejný vstup + seed → bitově stejný výsledek (proto fake, ne LLM).
4. Švy z §6 (záznam, cache, odolnost) **existují jako rozhraní**, i když reálný LLM ještě není zapojený — fake jimi prochází taky.
5. **Žádný import z Edova balíku.** Sdílí se jen myšlenka, ne kód.
6. `experiment.py` ukáže dvě konfigurace vedle sebe, ať je vidět rozdíl v metrikách.

---

## 9. Mimo rozsah prvního kroku (vědomě odloženo)

- Reálný `LLMRozhodovac` (druhá vlna — kontrakt na něj ale připraven).
- Paralelní streamy a časová osa běhu.
- Jiné strategie než rekurzivní baseline (BFS, beam, …).
- Povýšení do Knihovny (semver, changelog, downstream) — až to vynutí druhý reálný konzument, ne dřív.

---

## 10. Styčné body s ekosystémem (serializace a normy)

Laboratoř není izolovaná — vystavuje svá data v normovaných tvarech, aby je OKO mohlo zobrazit obecnými panely (data vs. displej; Ústava §1.1). Serializační vrstva je tenký překladač z vnitřních objektů (`Uzel`, `VysledekBehu`, `ZaznamVolani`) do kanonických JSON tvarů ekosystému. Nepočítá, jen překládá.

**Kde norma existuje — ctíme ji (laboratoř je konzument):**
- **Metriky běhu** → časová řada (Ústava §4). Pro graf panel OKO.
- **Záznam volání + trajektorie** → event/audit (Ústava §4). Pro strukturovaný log panel OKO. (`ZaznamVolani` má pole `cas`/`druh`/`vstup`/`vystup` — namapovat na `timestamp`/`event`/`actor`/`context`/`result`, nebo zarovnat rovnou.)

**Kde norma chybí — navrhujeme ji (laboratoř je první autor):**
- **Strom rozkladu** → topologie (uzly + hrany). Ústava ji jako kanonický formát zatím nemá (otevřený bod §11). Navrhuje se v laboratoři **vědomě tak, aby na ni sedl i Edův strom úkolů** (status uzlu, hrany rodič→dítě, důvod zastavení) — viz OKO „vizualizér stromu úkolů". Datovou normu lze dohodnout dopředu (Ústava §1.4: formáty teď, moduly potom).

**Kandidát na kanonickou normu (NEpovyšovat předčasně):** tvar topologie je zatím **lokální kód laboratoře**. Povýší se do Ústavy §4 (nebo jako norma Knihovny) **až ho začne vystavovat druhý projekt** (Edův strom úkolů) a potvrdí se, že tvar sedí oběma — pravidlo dvou projektů (Ústava §8). Do té doby je to návrh, ne závazná norma. Ústava se kvůli tomu teď neotvírá.

---

## 11. Vize: laboratoř jako pracovní prostředí (kam to roste)

> Tahle sekce je **směr, ne specifikace prvního kroku.** Drží zaznamenané, kam laboratoř míří, aby se jádro (§3–§4) navrhlo dost otevřené, aby tuhle vizi uneslo — ale realizuje se postupně, šev po švu. Plná automatizace NENÍ cílem; cílem jsou **nástroje pro práci**, na kterých se automatizace může později postavit, až to dá smysl.

### 11.1 Dvojí účel — sandbox i líheň pracovního nástroje

Laboratoř má dvě role, které sdílejí tělo, ale liší se účelem:
- **Sandbox (teď):** izolované hřiště na výzkum — zkoumat, jak se úkol rozkládá, co umí který model, co je na co dobré. Zahoditelné běhy, nic se nerozbije.
- **Líheň pracovního nástroje (výhled):** tytéž díly (řetězce kroků, doručení promptu, katalog promptů a providerů) se znovupoužijí v nástroji, kterým se **reálně pracuje** na projektech ekosystému.

**Klíčové rozlišení — dva nástroje, sdílené součástky:**

| | Sandbox (laboratoř) | Pracovní orchestrátor (výhled) |
|---|---|---|
| Účel | *zkoumat* | *vyrobit* |
| Izolace | klíčová (nesmí nic rozbít) | opačná (musí sahat na reálné repo/dokumenty) |
| Riziko selhání | zahodíš běh | rozbije repo / přepíše docs |
| Vztah | bezpečné místo, kde se nástroj vyladí | dědí vyladěné díly ze sandboxu |

Hranice „teď zkouším" → „teď to píše do mého repa" musí být **viditelná a chtěná, ne plíživá.** Společné díly se časem stanou modulem Knihovny (pravidlo dvou projektů, Ústava §8) a oba nástroje si je berou.

### 11.2 Trojúrovňová hierarchie prostředí

```
Výzkum / projekt (kategorie)
  └── Experiment / smyčka (jeden běh: konfigurace + švy + vstup → výsledek)
        └── Krok (jeden článek sekvence: dekompozice / prompt / exekuce / vyhodnocení)
```

- **Výzkum** = kontejner s identitou (název, popis), drží experimenty na společné téma. Nepočítá, jen sdružuje.
- **Experiment / smyčka** = reprodukovatelná jednotka: zafixovaný kontext, vybrané švy, vstup. Dva experimenty se liší *jednou* věcí (experimentální kontrola).
- **Krok** = článek uvnitř běhu. Dnešní `Manazer` smyčka je generátor kroků.

### 11.3 Katalogy (z čeho se skládá experiment)

Aby šlo „jednoduše linkovat prompty a skládat sekvence", prostředí drží katalogy:
- **Katalog švů** — co je k zasunutí (dnes fake; zítra LLM rozhodovač, analyzátor kódu, spouštěč Claude Code).
- **Katalog promptů** — pojmenované, verzovatelné prompty. Krok na ně *odkazuje*, nemá je zadrátované → tentýž prompt sdílí víc experimentů, mění se na jednom místě.
- **Katalog providerů** — dostupné LLM (Gemini, Grok, OpenAI-kompat…). Krok řekne „použij providera X", katalog ví jak. Čeká na Edův `OpenAIKompatKlient`.
- **Katalog sekvencí** — uložené smyčky kroků, znovupoužitelné. „Ukládat, kde jsem skončil" + „navázat".

### 11.4 Dvě osy rozkladu — hloubka i šířka

Rozhodovač není jen pro strom do hloubky. Tytéž švy zvládají dvě osy:
- **Hloubka (strom):** úkol → podúkoly → rekurze. Klasická dekompozice (§2).
- **Šířka (varianty):** jeden problém → N cílů. Např. *„vyřeš tentýž problém napříč OKO + Edo + Knihovna"* → rozhodovač vygeneruje prompt pro každý cíl. Strom je placatý: kořen + N listů, každý míří jinam.

Obě osy jsou **nastavení téhož aparátu**, ne dva nástroje. To je důvod, proč pracovní rozcestník a laboratoř jsou jedna věc.

### 11.5 Cesta a sekvence (uložitelné, definované předem)

Srdce pracovního použití: **cíl musí jít definovat a uložit předem.** Jedna uložená **cesta** nese:
- **kam** — který projekt, která tmux session/pane („přihrádka" nachystaná pro vložení do Claude Code)
- **co** — šablona promptu / téma, ze kterého se generuje
- **kdo generuje** — který model dekomponuje (např. Gemini, velký kontext), který doručuje (např. Grok)
- **jak je to poskládané** — kolik cílů, zda souvisejí

**Sekvence** = uložený seznam takových kroků. „Vyřeš problém X napříč třemi projekty" je uložená sekvence; příště změníš jen téma, cíle zůstanou nachystané. Tři typické režimy (všechny tatáž operace, jiné nastavení cílů):
- *jeden projekt, víc nesouvisejících částí* (OKO: displeje + notifikace)
- *jeden projekt, kolidující části* (dvě místa téhož problému → společný test)
- *víc projektů, společné téma* (nový modul do všech tří naráz → hromadné chytání chyb)

**Merge krok u kolidujících cílů je první třídy, ne úklid.** Když dvě paralelní změny míří do míst, co na sebe narážejí, každá ve své Claude Code instanci, můžou si vzájemně rozbít předpoklady. Sekvence pro kolidující cíle proto má **povinný slučovací/testovací krok na konci** — vědomě v návrhu, ne jako dodatečná záchrana.

### 11.6 Doručení promptu (makro, ne automatizace)

Doručení do projektu = **cílené poslání do správné tmux session/pane** (`tmux send-keys`), ne slepé „ctrl+v do okna v popředí" (křehké: špatné okno, sdílená schránka, časování fokusu). OKO tmux sessions/windows/panes už staví (`OKO_nastroj_01_terminal`) — styčný bod, laboratoř to sdílí.

Člověk zůstává v kruhu: *nastav kroky → u každého klikni → makro doručí prompt do správné konzole → zkontroluj výstup → další.* Mechanickou otravnost (kopír-vlož-enter do správného okna) odbavuje stroj; rozhodnutí dělá člověk klikem.

> **Otevřená otázka k ověření (billing a podmínky použití):** zda simulované vložení promptu do běžící Claude Code session zůstává v rámci předplatného (Max limity), nebo spadá pod „automatizaci" (API billing). Ověřit u Anthropic supportu před stavbou workflow fáze 3. **Bezpečný předpoklad do té doby (v0.2):** interaktivní session na předplatném je určená pro člověka — plně automatizované řízení session (makro samo posílá text *i Enter* bez lidského kroku) je nutné považovat za automatizaci, která tam nepatří. Dvě bezpečné cesty: (1) **makro připraví a doručí text do správného pane, ale odeslání (Enter) potvrzuje člověk** — mechanickou otravnost řeší stroj, akt odeslání zůstává lidský (což je i tak duch návrhu „člověk zůstává v kruhu"); (2) headless `claude -p` / API billing pro skutečně automatizované kroky. (Předplatné a API jsou oddělené peněženky z téhož účtu — API nečerpá limity předplatného.)

### 11.7 Dokumenty jako kontext (a architektura odkazující sama na sebe)

Ke kroku **nebo globálně pro celou smyčku** musí jít přiřadit dokumenty, které se přibalí k promptu — k dekompozici (rozhodovač čte specifikace) i k finálnímu promptu pro vykonavatele. Dvě úrovně:
- **Globální kontext smyčky** — dokumenty pro celou sekvenci (Ústava, spec projektu — co má vědět každý krok).
- **Kontext kroku** — dokumenty jen pro konkrétní krok (krok míří do OKO → přibal OKO docs).

Je to tentýž vzor jako Edův `delnik_jadro` (skládá kontext z výsledků předchůdců a zhušťuje ho), rozšířený o **přiřazené dokumenty** jako další zdroj kontextu.

**Architektura odkazuje sama na sebe:** dokumenty přibalené jako kontext jsou tytéž, co systém **produkuje** jako výstup práce (aktualizovaná dokumentace). Výstup jednoho běhu = vstup dalšího. To je v souladu s OKO („dokumentace = lidská tvář paměti projektu") i Knihovnou („první uživatel vlastních modulů"). Teď ručně (ty řekneš, který dokument přibalit); automatizace později (systém ví, který je aktuální, a přibalí ho sám).

> **Pojistka:** smyčka odkazuje na dokument **cestou (živý soubor), ne kopií** — aby „vždy aktuální" platilo samo, bez ručního hlídání verzí.

### 11.8 Fázování (každá fáze je užitečná sama o sobě)

- **Fáze 0 (mimo laboratoř):** API rozhodovač — LLM dekompozice s odolností. Vzniká v Edovi, laboratoř si půjčí (S4).
- **Fáze 1 (jádro):** kontrakty + serializace na normy + fake švy + výzkum/experiment/krok. Deterministické, bez LLM. Staví se hned, nezávisle na fázi 0.
- **Fáze 2 (reálný šev):** zapojí se LLM rozhodovač z fáze 0. Vykonavatel pořád stub. Laboratoř *zkoumá* reálné modely.
  **První reálný experiment (v0.2 — cíl fáze 2):** spolehlivost Edovy `navrhni_strukturu_ukolu`. Je to známý slabý bod (3× retry → fallback na 1 stream, sledovaný counterem tichých degradací) a zároveň ideální experiment „změň jednu věc": tatáž sada testovacích zadání × (prompt A vs. prompt B vs. jiný model vs. jiná teplota), metriky a záznam volání už harness má. Výstupem není paper, ale **konkrétní oprava promptu/modelu zpátky do Eda** — první splátka smyčky laboratoř → Edo. Tím laboratoř přestává být jen hřiště.
- **Fáze 3 (doručení):** makro doručí prompt do správné tmux session (`tmux send-keys`). Katalog cest a sekvencí. Dokumenty jako kontext.
- **Fáze 4 (výhled, možná nikdy):** plný orchestrátor na ostré repo. Odložen vědomě; teď se nestaví.

Displeje běží paralelně od fáze 1 (samostatný chat o displejích v OKO) — laboratoř vystavuje data, displej je věc zvlášť.

---

*Princip nad vším: pozorovací aparát je konstanta, experiment je to, co se do něj zasouvá. Stav se nedrží v hlavě, drží se v záznamu. Co je obecné, se ukáže až druhým použitím — do té doby je to Edův baseline věrně přepsaný, ne předčasná abstrakce. Nástroje se staví postupně z nejmenšího užitečného jádra; automatizace se postaví později na hotových nástrojích, až to dá smysl — ne dřív.*
