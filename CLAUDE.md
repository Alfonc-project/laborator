---
type: document
schema_version: 1
kind: pokyny
project: laborator
version: 0.1.0
updated: 2026-12-19
status: active
superseded_by: null
ustava: 0.7.0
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

- **První zákazník: hra `adel-4x`** (Adam 2026-12-19). Hra je navržená pro vývoj přes LLM a s LLM jako hráčem; laboratoři dává
  skutečná zadání: pracanti po dávkách, kontext na vyžádání (lore + konvence), validace strukturovaných výstupů, import loru do dat,
  simulace AI proti AI (Knihovna `ekosystem/PLAN_ROZJEZDU_NAVRH.md` §8a).
- **Další zákazníci:** výzkum (Teorie informačního pole), Edo (převezme řadič, manažera zdrojů, hodnocení — P24), OKO (laboratoř dostupná z OKO).
- **Podklady (originály tady od 2026-12-19):** vize `docs/LABORATOR_NAVRH.md` 0.3.0 (řadič, plátno, hodnocení, izolace, hřiště
  a pracanti §5d), `docs/KONTEXT_NAVRH.md` (první projekt laboratoře), harness dekompozice `dekompozice/` a formát znalostí
  `lab_finding` (`schema/`, `znalosti.jsonl`), původně Knihovna K4.1–K4.4; přehled v `README.md`.

## 2. Invarianty projektu

- **Nálezy nesou původ a stárnou:** každý nález `lab_finding` s modelem, verzí, datem a podmínkami; append-only, zneplatnění novým záznamem.
- **Pokusy izolovaně:** pokusy nikdy ve stavební virtuálce ani na strojích ekosystému (§5d); ven jen přes hlídaný bod.
- **Peníze od začátku:** strop útraty jako reflex (předplacený kredit bez dobíjení), `llm_usage` z každého volání.
- **Klíče jen v `.env` na stroji**, jména v Knihovně `docs/PRISTUPY.md`.
- **Nic dopředu:** nástroj až na potřebu projektu (fronta potřeb v README).

## 3. Stack a stroje

| Část | Technologie / stroj |
|---|---|
| harness dekompozice | Python (běží na Dellu přes ssh; na minipc Python není) |
| hřiště | nové mini PC (Adam objednává), Proxmox, stavební + pokusná virtuálka — zatím není |
| pracanti | předplatná agentů (nejvýš 4) a levné API — výběr v plánu rozjezdu §5a |

## 4. Struktura repozitáře

```
laborator/
├─ CLAUDE.md, CHANGELOG.md
├─ README.md        přehled nástrojů a fronta potřeb
├─ dekompozice/     SPEC v0.2 + harness (Python, `bash spust.sh` → Dell)
├─ schema/          lab_finding v1;  znalosti.jsonl = nálezy (append-only)
├─ testy/           `npm test`
├─ docs/            povinné minimum + LABORATOR_NAVRH, KONTEXT_NAVRH
│  └─ ekosystem/    vývěska Knihovny (stažená, needitovat)
└─ .claude/         hooky: strážce záloh, zprávy
```

## 5. Aktuální úkol

**Fáze L0 — převzetí a plán (promýšlí se, Adam 2026-12-19):**
- [x] Převzít originály z Knihovny (`laborator/`, `LABORATOR_NAVRH.md`, `KONTEXT_NAVRH.md`) — hotovo 2026-12-19 (Adam schválil; v Knihovně jen odkaz).
- [ ] Plán prvních pokusů pro `adel-4x`: stejné zadání pro víc agentů, hodnocení testy, nález s původem.
- **Hotovo, když:** originály jsou tady (v Knihovně jen odkaz) a Adam schválí první pokus.

**Mimo aktuální fázi nic nestav.** Nápady do `docs/POZNAMKY_A_PRO_CLAUDE_CODE.md` nebo návrhu projektu.

## 6. Specifika práce v projektu

- Testy: `npm test` (schéma `lab_finding` a soubor znalostí; po prvním `npm install`). Harness: `bash spust.sh` (Dell, ověřeno deterministické 2026-12-19).
- Zastav a hlas navíc k základu: cokoli, co utrácí peníze (API), co pouští agenta ven z izolace, nebo co posílá data třetí straně.

## 7. Výjimky ze základu

Žádné.
