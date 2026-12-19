---
type: document
schema_version: 1
kind: vyhlaska
project: knihovna
version: null
updated: 2026-10-22
status: active
superseded_by: null
ustava: 0.7.0
number: V0010
issued: 2026-10-22
severity: povinne
applies_to: [edo, domov]
deadline: null
relates_to: ustava/v0.7.0
---

# V0010 — Ústava ekosystému v0.7 (BREAKING: deskriptor v3)

## Co se mění

Ústava v0.7 je schválená Adamem (2026-10-22) a vydaná ve vývěsce (`USTAVA_EKOSYSTEMU.md`, značka `ustava/v0.7.0`).
Celý changelog je v její §12. Shrnutí:

1. **BREAKING — deskriptor v3 (§3):** `schema_version: 3`; **`metrics_path` → `streams_path`**; `components` je seznam
   objektů `{ "id", "on_demand" }` místo řetězců.
2. **Nový §4.7 — proudy na území projektu:** `<streams_path>/<type>/<RRRR-MM-DD>.<component>.jsonl`, den v UTC,
   soubor na komponentu; retence: *paměť* (`event`, `llm_usage`) se nemaže, *telemetrie* (`metric`) smí mazat celé
   staré soubory po zhuštění.
3. **§4.4 — komponenta na požádání:** `on_demand: true` bez čerstvého záznamu = nečinná, ne `down`.
4. **§7 — jak se Ústava mění:** „amenduj, nedolepuj", kandidáti v projektu, Knihovna navrhuje a vydává, Adam schvaluje,
   oznámení vyhláškou.
5. Ústava má hlavičku `document/1` (`kind: ustava`).

## Proč

Jedním breaking krokem se řeší dvě mezery v deskriptoru (eventy neměly svou cestu, spící stroje by vypadaly jako
mrtvé) a výslovně se zapisuje, jak Ústava vzniká. Podrobně: Knihovna `ekosystem/USTAVA_v0.7_NAVRH.md`.

## Co má udělat který projekt

### Domov — **po F2** (rozhodnutí Adama R5), spolu s V0001
Udělat **v jednom kroku** (testy Domova čtou ukázky JSON přímo z textu Ústavy):
- [ ] Zkopírovat Ústavu v0.7 (se staženou vývěskou, V0001) a v `CLAUDE.md` změnit odkaz na verzi.
- [ ] `schema/descriptor.v3.schema.json` (v2 zůstává — konzument čte starší verze, Ústava §4.0); `components` jako
      objekty, `streams_path`. Přegenerovat typy (`scripts/gen-types.sh`).
- [ ] `descriptor.json`: `schema_version: 3`, `streams_path: "stav/metriky/"` (adresář může zůstat, mění se jen jméno
      pole — nebo přejmenovat i adresář, rozhodne Domov), `components: [{ "id": "api", "on_demand": false },
      { "id": "admin", "on_demand": false }]`.
- [ ] Kód, který čte `metrics_path` / `components` (`server/core/descriptor.py`, `read_api.py`, shell `componentView`),
      na nový tvar; v shellu `on_demand` bez čerstvého záznamu = „nečinná".
- [ ] §4.7 Domov splňuje (F1.1). Doplnit do dokumentace pro OKO retenci: eventy se nemažou, metriky po zhuštění.
- [ ] Testy zelené; ADR k přechodu na v3; CHANGELOG s **BREAKING**.
- [ ] Potvrdit v profilu `V0010: provedeno`.

### Edo — po obnovení (pozastaven)
- [ ] Deskriptor v1 → v3, health per komponenta (dluh z v0.6), `llm_usage` do rozložení §4.7
      (`<streams_path>/llm_usage/<den>.<komponenta>.jsonl`), kopie Ústavy v0.7.

## Termín

Domov: po dokončení F2. Edo: po obnovení. Do té doby je stav vidět ve stavu ekosystému (Domov v0.6, Edo v0.5 — S17).

## Potvrzení

`vyhlasky: { V0010: precteno }` v hlavičce `docs/PROFIL.md`, po migraci `provedeno`.
