---
type: document
schema_version: 1
kind: profil
project: <id-projektu>
version: null
updated: RRRR-MM-DD
status: active
superseded_by: null
ustava: 0.6.0
ecosystem:
  implements: []          # např. [descriptor/2, health/2, metric/1, event/1]
  candidates: []          # vlastní tvary čekající na Ústavu, např. [capabilities/1]
  vyhlasky: {}            # např. { V0001: precteno }
---

# Profil projektu <Název>

*Co projekt vystavuje navenek. Čte ho Knihovna (Řád dokumentace §4). Mění se po fázích, ne každou session.*

## Shrnutí

<3–5 řádků: co projekt je, k čemu slouží, kde běží.>

## Fáze a verze

- Verze: <X.Y.Z> (zdroj pravdy: <soubor / konstanta>)
- Fáze: <název a stav>
- Repo: `origin` <GitHub>, `nas` <cesta>

## Co vystavuje

| Co | Tvar | Kde |
|---|---|---|
| Deskriptor | `descriptor/<v>` | `<cesta>` |
| Health | `health/<v>` | `<health_path>` |

## Co využívá z Ústavy

| § | Téma | Stav | Poznámka |
|---|---|---|---|
| §3 | Deskriptor | ✓ / částečně / ne / netýká se | |
| §4.0 | `type` + `schema_version` | | |
| §4.1 | Metrika | | |
| §4.2 | Event / audit | | |
| §4.3 | Notifikace | | |
| §4.4 | Health per komponenta | | |
| §4.5 | `llm_usage` | | |
| §4.6 | Pull-first | | |
| §5 | Konvence API | | |
| §6 | Tiery a destruktivní akce | | |
| §8 | Sdílené moduly | | |

## To-do pro ekosystém

- [ ] <dluh vůči Ústavě, co projekt chystá a týká se ostatních>

## Nabízí / potřebuje / převzal

- **Nabízí:** <tvar, vzor, modul, nástroj, postup — co to je a kde leží (cesta)>
- **Potřebuje:** <co čeká od jiných projektů, od laboratoře nebo od Knihovny>
- **Převzal:** <co si vzal odjinud — z kterého projektu / z katalogu, kdy>

*Z této sekce Knihovna vede `KATALOG_EKOSYSTEMU.md` (vývěska).*

## Pro Knihovnu

- <otázky, rozpory, návrhy; Knihovna odpoví vyhláškou nebo ve stavu ekosystému>
