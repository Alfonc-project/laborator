---
type: document
schema_version: 1
kind: pokyny
project: laborator
version: 0.3.0
updated: 2026-12-27
status: active
superseded_by: null
ustava: 0.8.0
---

# CLAUDE.md — Laboratoř

@docs/ekosystem/CLAUDE_ZAKLAD.md

*Řádek výš načte společný základ z vývěsky Knihovny (jak pracovat, co a kde číst, dokumentace).
Tento soubor ho jen **rozšiřuje** o to, co je specifické pro projekt. Co platí všude, sem neopisuj.*

*Projekt založen 2026-12-19 Knihovnou na pokyn Adama (`knihovna/ekosystem/PLAN_ROZJEZDU_NAVRH.md`).*

---

## 1. Co projekt je

**Laboratoř je sada nástrojů a technik pro práci s LLM, kterou projekty svými potřebami nutí růst** (základ §8,
„nástroje rostou z potřeb"). Zkoumá, jak se modely chovají (smyčky, dekompozice, zpracování dat, hodnocení), a co se osvědčí,
krystalizuje do nástrojů, které projekty použijí („hodí data, vezmou výsledek").

- **Aktivní pomoc projektům (Adam 2026-12-26):** Laboratoř ve volném čase aktivně pomáhá ostatním projektům v ekosystému a tím rozvíjí své sdílené nástroje.
- **První zákazník: hra `adel-4x`** (Adam 2026-12-19, synergie potvrzena 2026-12-26). Hra je navržená pro vývoj přes LLM a s LLM jako hráčem; s Laboratoří a Domov Admin sdílí plátno volných/silových grafů (`docs/PLATNO_GRAFU_NAVRH.md`), a laboratoři dává i další zadání: pracanti po dávkách, kontext na vyžádání (lore + konvence), validace strukturovaných výstupů, import loru do dat, simulace AI proti AI (Knihovna `ekosystem/PLAN_ROZJEZDU_NAVRH.md` §8a).
- **Další zákazníci:** Domov Admin (sdílené grafy vztahů), výzkum (Teorie informačního pole), Edo (převezme řadič, manažera zdrojů, hodnocení — P24), OKO (laboratoř dostupná z OKO).
- **Podklady (originály tady od 2026-12-19):** vize `docs/LABORATOR_NAVRH.md` 0.3.1 (řadič, plátno, hodnocení, izolace, hřiště
  a pracanti §5d), `docs/KONTEXT_NAVRH.md` 0.1.1, `docs/PLATNO_GRAFU_NAVRH.md` 0.1.0, harness dekompozice `dekompozice/` a schémata
  `lab_finding` v1 + `graph` v1 (`schema/`, `znalosti.jsonl`); přehled v `README.md`.

## 2. Invarianty projektu

- **Nálezy nesou původ a stárnou:** každý nález `lab_finding` s modelem, verzí, datem a podmínkami; append-only, zneplatnění novým záznamem.
- **Pokusy izolovaně:** pokusy nikdy ve stavební virtuálce ani na strojích ekosystému (§5d); ven jen přes hlídaný bod.
- **Peníze od začátku:** strop útraty jako reflex (předplacený kredit bez dobíjení), `llm_usage` z každého volání.
- **Klíče jen v `.env` na stroji**, jména v Knihovně `docs/PRISTUPY.md`.
- **Nic dopředu:** nástroj až na potřebu projektu (fronta potřeb v README).

## 3. Stack a stroje

| Část | Technologie / stroj |
|---|---|
| pracovní stroj (Linux) | ThinkCentre M900 SFF (`/home/alfonc/projekty/laborator`, i5-6500, 40 GB RAM, GT 710 na lokální LLM nestačí) — Node i Python harness běží přímo lokálně |
| harness dekompozice | Python (`python3 dekompozice/laborator_dekompozice.py`; z minipc bez Pythonu přes `bash spust.sh` na Dell) |
| testy a plátno | Node 24+ (`npm test`, čistý JS/HTML bez těžkých frameworků) |
| pracanti | předplatná agentů (Claude Code, Codex, Antigravity) a později levné API — výběr v plánu rozjezdu §5a |

## 4. Struktura repozitáře

```
laborator/
├─ CLAUDE.md, CHANGELOG.md
├─ README.md        přehled nástrojů a fronta potřeb
├─ dekompozice/     SPEC v0.2 + harness (Python, `bash spust.sh` → Dell)
├─ engine/          offline spouštěč prompt-grafů (`bezec.mjs`, `poskytovatele.mjs` — DAG, human_gate, replay, strop, `llm_usage` v2)
├─ platno/          plátno grafů: `jadro.mjs`, `over-graf.mjs`, `adaptery/`, `ukazky/`, `server.mjs`, `web/` (`npm run platno`)
├─ znalosti/        append-only CLI a knihovna nad `znalosti.jsonl` (`znalosti.mjs` — `npm run znalosti`)
├─ schema/          lab_finding v1, graph v1;  znalosti.jsonl = nálezy (append-only)
├─ testy/           `npm test` (schémata, fyzikální jádro, ukázky, server plátna, engine, znalosti)
├─ docs/            povinné minimum + LABORATOR_NAVRH, KONTEXT_NAVRH, PLATNO_GRAFU_NAVRH
│  └─ ekosystem/    vývěska Knihovny (stažená, needitovat)
└─ .claude/         hooky: strážce záloh, zprávy
```

## 5. Aktuální úkol

**Fáze L0 — převzetí a plán: HOTOVO (2026-12-26).**

**Fáze L1 — Sdílené plátno volných a silových grafů (`docs/PLATNO_GRAFU_NAVRH.md`, Adam schválil 2026-12-26):**
- [x] **Krok A1:** návrh plátna, schéma `graph` v1 (`schema/graph.v1.schema.json`), kandidát Ústavy a testy schématu.
- [x] **Krok A2:** čisté deterministické fyzikální jádro `platno/jadro.mjs` (zamknuté, rovnovážné síly, volný let, náhodné) + testy.
- [x] **Krok A3:** adaptér `vztahy.json` → `graph` v1 + ukázkové grafy Laboratoře a `adel-4x` + testy.
- [x] **Krok A4:** tenké lokální webové plátno (`platno/server.mjs` + `platno/web/`) s živým laděním sil a import/export JSON.
- **Stav L1:** Kroky A1–A4 jsou hotové (2026-12-26–27), včetně mobilní ergonomie, opravy dotykového výběru a Android Canvas překreslování, zvýraznění sousedů, vyhledávání, CLI kotvy `over-graf.mjs` a ověřené shody `graph` v1 s Domovem i `adel-4x`.

**Fáze L2 — Offline spouštěč prompt-grafu + znalosti (0 Kč, bez placených API, Adam schválil 2026-12-27):**
- [x] **Krok B1:** offline DAG spouštěč `engine/bezec.mjs` (paralelní větve, `deterministic`, `join`, obnovitelná brána `human_gate`, `output`, trajektorie) + testy.
- [x] **Krok B2:** šev poskytovatelů `engine/poskytovatele.mjs` (deterministický fake za 0 Kč, nahrávání/přehrávání, tvrdý strop volání/tokenů jako reflex, kanonické `llm_usage` v2 ověřené schématem) + testy.
- [x] **Krok B3:** append-only nástroj `znalosti/znalosti.mjs` (`npm run znalosti`) pro zápis, čtení, filtrování a validaci `lab_finding` v1 nad `znalosti.jsonl` (odvozování platnosti přes `supersedes`/`retraction`) + testy.
- [x] **Krok B4:** napojení offline spouštěče do `platno/server.mjs` (`POST /api/run`, `/api/run/resume`) a webového plátna `platno/web/` (odznaky stavů na uzlech, lišta schválení/zamítnutí `human_gate`, výstup a tokeny v inspektoru) + testy.
- **Stav L2:** Kroky B1–B4 jsou hotové a živě vyzkoušené Adamem (2026-12-27); čeká se na výběr a samostatné schválení další fáze (např. L3: OpenAI-kompatibilní adaptér pro předplacené API typu DeepSeek nebo lokální AI se stropem útraty, bez zneužití předplatného agentů).

**Mimo aktuální fázi nic nestav.** Nápady do `docs/POZNAMKY_A_PRO_CLAUDE_CODE.md` nebo návrhu projektu.

## 6. Specifika práce v projektu

- Testy: `npm test` (schémata `lab_finding` v1 a `graph` v1, fyzikální jádro, ukázky, server plátna, offline spouštěč prompt-grafů i nástroj znalostí; po prvním `npm install`). Plátno: `npm run platno` (lokálně na `http://127.0.0.1:4310`, z mobilu v síti `HOST=0.0.0.0 npm run platno`). Znalosti: `npm run znalosti -- over | seznam | zapis`. Harness: `python3 dekompozice/laborator_dekompozice.py` (z minipc `bash spust.sh` na Dell).
- Zastav a hlas navíc k základu: cokoli, co utrácí peníze (API), co pouští agenta ven z izolace, nebo co posílá data třetí straně.

## 7. Výjimky ze základu

Žádné.
