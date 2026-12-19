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
number: V0011
issued: 2026-10-22
severity: doporuceni
applies_to: [edo, domov]
deadline: null
relates_to: common/v0.7.0
---

# V0011 — `common` (JSON Schema kanonických tvarů) vydává Knihovna

## Co se mění

1. **JSON Schema kanonických tvarů Ústavy je ve vývěsce:** `common/` (značka `common/v0.7.0`, verzuje se s Ústavou).
   Obsah: `common.defs`, `descriptor.v3` (platný) a `descriptor.v2` (ke čtení starších), `health.v2`, `metric.v1`,
   `event.v1`, `notification.v1`, `llm_usage.v2`. Výklad Ústavy ve schématech a pravidla: `common/README.md`.
2. Výchozí obsah je **převzatý z Domova** (`schema/`), doplněný o tvary, které Domov nepotřeboval, a o deskriptor v3.
3. Knihovna testuje, že každá ukázka JSON v textu Ústavy projde schématem (ADR 0003 Knihovny).

## Proč

Ústava §8: `common` vlastní Knihovna a verzuje se s Ústavou. Dosud existoval jen v Domově a ve verzi pro Ústavu v0.6;
Ústava v0.7 potřebuje deskriptor v3 a projekty mají brát normu od toho, kdo ji vydává.

## Co má udělat který projekt

### Domov — po F2, spolu s V0010
- [ ] Kanonická schémata brát z vývěsky (`docs/ekosystem/common/`): `descriptor.v3` použít při migraci deskriptoru.
- [ ] Ve vlastním `schema/` ponechat jen kandidátské tvary (+ jejich `common.defs` s `entity_id`, `capability_grant`).
- [ ] Generování typů (`scripts/gen-types.sh`) a testy nasměrovat na schémata z vývěsky.
- [ ] Potvrdit v profilu `V0011: provedeno`.

### Edo — po obnovení
- [ ] `llm_usage` a deskriptor ověřovat proti schématům z vývěsky.

## Potvrzení

`vyhlasky: { V0011: precteno }` v hlavičce `docs/PROFIL.md`.
