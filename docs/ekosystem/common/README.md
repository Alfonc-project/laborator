---
type: document
schema_version: 1
kind: jiny
project: knihovna
version: 0.8.0
updated: 2026-12-27
status: active
superseded_by: null
ustava: 0.8.0
---

# common — JSON Schema kanonických tvarů Ústavy

*Ústava ve spustitelné podobě (Ústava §8): jen typy, schémata a enumy, které Ústava definuje — žádná funkcionalita,
žádné kandidátské tvary projektů. Vlastní ho Knihovna, verzuje se **spolu s Ústavou** (značka `common/vX.Y.Z`
= verze Ústavy). Projekty ho dostanou se staženou vývěskou (`docs/ekosystem/common/`), ověřený manifestem.*
*Převzato z Domova (`schema/`, první instance, 2026-10-22) a doplněno pro Ústavu v0.7 (ADR 0003 Knihovny). Od v0.8 i tvary nástěnky, zpráv, strojů, výdeje dat a hlavička dokumentu.*

| Soubor | Tvar | Ústava |
|---|---|---|
| `common.defs.schema.json` | čas, tier, status health, relativní cesta, jména, komponenta | §3, §4, §5, §6 |
| `descriptor.v3.schema.json` | deskriptor projektu (**platný**: `streams_path`, `components` s `on_demand`) | §3 (v0.7) |
| `descriptor.v2.schema.json` | deskriptor v2 — **jen ke čtení starších záznamů** (§4.0) | §3 (v0.6) |
| `health.v2.schema.json` | health jedné komponenty | §4.4 |
| `metric.v1.schema.json` | bod časové řady | §4.1 |
| `event.v1.schema.json` | event / audit | §4.2 |
| `notification.v1.schema.json` | notifikace (zatím ji nikdo nevydává) | §4.3 |
| `llm_usage.v2.schema.json` | per-call záznam o volání LLM | §4.5 |
| `document.v1.schema.json` | hlavička dokumentu (YAML) | §4.8 |
| `message.v1.schema.json` | zpráva mezi projekty a sessions | §4.9 |
| `nastenka_zaznam.v1.schema.json` | co která session dělá | §4.10 |
| `ecosystem_service.v1.schema.json` | služba a její držitel | §4.11 |
| `machine.v2.schema.json` | stroj | §4.11 |
| `library_index.v1.schema.json` | rejstřík výdeje dat | §4.12 |

**Originál je tady.** `schema/document.v1` a `message.v1`, `nastenka_zaznam.v1`, `library_index.v1` v `data/schema/` jsou shodné kopie
pro dosavadní čtenáře; shodu hlídá test.

Pojmenování: `<type>.v<schema_version>.schema.json`. Nová verze tvaru = nový soubor, starý zůstává — konzument musí
umět starší verze, nebo je vědomě odmítnout (Ústava §4.0). `$id` = `https://knihovna.local/common/<soubor>`.

## Výklad Ústavy ve schématech

*(Převzato z Domova `schema/README.md`; při rozporu platí Ústava a schéma se opraví.)*

- **Všechna pole jsou povinná**, chybějící hodnota je `null` (Ústava §4). Které pole smí být `null`, plyne z významu.
- **Neznámá pole neprojdou** (`additionalProperties: false`). Nové pole = nová `schema_version`. Volné jsou jen
  `event.context`, `metric.tags`, `notification.actions[].args` a `llm_usage.context` (kromě povinných klíčů).
- **Čas** je string se striktním vzorem `RRRR-MM-DDTHH:MM:SS[.zlomky]Z`, záměrně bez `format: date-time`
  (generované typy čas nepřevádějí na objekt s jiným pásmem).
- **Cesty v deskriptoru** jsou relativní, bez `..`, bez `\` a bez písmene disku (§3).
- **Co schéma jednoho souboru neověří** (hlídá zapisovač a testy): `health.component` musí být v `components`
  deskriptoru; `id` komponent v deskriptoru jedinečná; u `llm_usage` se pole `tokens` nikdy nesčítají
  (`total_tokens` je autoritativní, §4.5).

## Testy

`npm test` v Knihovně (`testy/common.test.mjs`, Node + ajv): všechna schémata se zkompilují; **každá ukázka JSON
v textu Ústavy projde svým schématem** (čte se přímo z `vyveska/USTAVA_EKOSYSTEMU.md` — vzor Domova); záměrně chybné
záznamy neprojdou. Při každé změně Ústavy nebo schémat spustit.

## Jak to projekty použijí

- Schémata se berou z vývěsky, needitují se. Typy pro svůj jazyk si projekt **generuje sám** (Domov: quicktype →
  Python + Dart, `scripts/gen-types.sh`); generovaný kód je projektový, ne součást `common`.
- Kandidátské tvary (`capabilities`, `principal`, `command`…) zůstávají v projektu, který je postavil, dokud je
  Ústava nepřijme (katalog ekosystému).
