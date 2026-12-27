---
type: document
schema_version: 1
kind: architektura
project: laborator
version: 0.1.0
updated: 2026-12-27
status: active
superseded_by: null
ustava: 0.8.0
---

# Architektura — Laboratoř

*Zatím jen kostra (projekt založen 2026-12-19). Rozliš, co existuje v kódu, a co je záměr.*

## Existuje v kódu a na strojích

- **ThinkCentre (Linux):** `/home/alfonc/projekty/laborator` (`ssh thinkcentre-ubuntu`, od 2026-12-24). Node testy (`npm test`) i Python harness (`python3 dekompozice/laborator_dekompozice.py`) běží lokálně bez potřeby Dellu; disk s Linuxem má ~76 GB volného místa, grafika GT 710 na lokální LLM modely nestačí (zpráva Knihovny `M-68a4a8fbab70`).
- **Kód a schémata:** harness dekompozice (`dekompozice/`, fake implementace bez LLM), schéma `schema/lab_finding.v1.schema.json` + prázdný append-only `znalosti.jsonl` + CLI/knihovna `znalosti/znalosti.mjs` (`npm run znalosti`), schéma `schema/graph.v1.schema.json`, offline spouštěč prompt-grafů `engine/` (`bezec.mjs`, `poskytovatele.mjs` — DAG, `human_gate`, replay, strop, kanonické `llm_usage` v2), sdílené plátno grafů v `platno/` (čisté deterministické jádro `jadro.mjs`, CLI validátor/simulátor `over-graf.mjs`, adaptér `vztahy_ekosystemu.mjs`, 3 ukázky, lokální server `server.mjs` včetně `/api/run` + webové rozhraní `web/`, spuštění `npm run platno` / `npm run over-graf`), testy v `testy/`.

## Záměr

- Viz `docs/LABORATOR_NAVRH.md` (řadič, plátno s prompty, hodnocení, izolace stupně A/B) a `docs/KONTEXT_NAVRH.md` (kontext na vyžádání). Podle zprávy Knihovny `M-1a07e9df659c` (Adam 2026-12-21) bude ThinkCentre M900 SFF stroj laboratoře a výpočetního výkonu (RAM 2× 16 GB, cíl Proxmox, SSD 256 a 120 GB + HDD 1 TB).

## Známá rizika

- **Ústava v0.8 §6.2 body 5 a 6 (text není hranice, ověřitelný pokyn):** agenti na ThinkCentru zatím běží pod společným uživatelským účtem a mají přímý SSH přístup na Pi (zprávy a nástěnka nemají kryptografický podpis odesílatele); u agentů mimo Claude Code se omezení opírá o pokyny (`AGENTS.md`) a ruční volání strážce záloh, ne o vynucení cílem či odděleným prostředím. Plně vyřeší až podpis zpráv a omezené účty (návrh Domova/Knihovny) a oddělené hřiště stupně B (`docs/LABORATOR_NAVRH.md` §5d).
