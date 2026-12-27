---
type: document
schema_version: 1
kind: kandidati
project: laborator
version: null
updated: 2026-12-27
status: active
superseded_by: null
ustava: 0.8.0
---

# Kandidáti na rozšíření Ústavy

*Návrhy z praxe projektu (instance-first). Nejsou to normy. Když kanonický tvar chybí nebo nestačí,
nedolepuje se lokálně (S16), zapíše se sem. Knihovna kandidáty sbírá v `ekosystem/USTAVA_KANDIDATI.md`.*

---

## `graph` v1 — schváleno pro projekt

**Proč:** Společný datový tvar pro volné a silové grafy (dlaždice/tlačítka/entity se vztahy a nastavitelnou fyzikou přitahování, odpuzování, rovnovážné vzdálenosti, zámku na ploše a volného či náhodného rozložení) sdílený mezi Laboratoří (plátno promptů), `adel-4x` (vztahy světa, rodů, postav, míst, artefaktů) a Domov Admin (vztahy projektů, strojů a Kartotéky). Stávající `layout` v2 / `personal_layout` v3 řeší jen mřížku bez hran a fyziky; `relations` v1 řeší jen seznam vazeb. (Podnět Adama 2026-12-26, zprávy `M-feb4d51bee16`, `M-5541d712b13e`.)
**Kde se použil:**
- **Laboratoř (producent i čtenář):** `schema/graph.v1.schema.json`, návrh `docs/PLATNO_GRAFU_NAVRH.md`, deterministické jádro `platno/jadro.mjs`, CLI validátor `platno/over-graf.mjs`, adaptér `vztahy.json`, webové plátno `platno/web/` a testy `testy/graph.test.mjs`.
- **Domov (druhý živý projekt — splňuje pravidlo dvou projektů Ústavy v0.8 §4, zařazeno v §11 k posouzení):** převod diskuzí fóra `server/core/forum.py` (`graph()`), zobrazovač `app/packages/vzhled/lib/src/graph_view.dart` (`GraphView`), bytově shodná kopie schématu `schema/cizi/graph.v1.schema.json` (zpráva `M-9585c64298ca`, ověřeno 2026-12-27).
- **Chystané použití:** `adel-4x` (pohled na živý svět a toky `flow/capacity` v `data`, sladěno v `M-9fa12a9af89a`).
**Tvar:**

```json
{
  "type": "graph",
  "schema_version": 1,
  "id": "ukazka-vztahy",
  "title": "Ukázkový graf",
  "layout": {
    "mode": "force",
    "bounds": { "mode": "contain", "width": 1200, "height": 800, "padding": 40 },
    "physics": { "repulsion": 800, "gravity": 0.05, "damping": 0.85, "seed": 42 }
  },
  "nodes": [
    { "id": "u1", "label": "Uzel A", "kind": "actor", "pinned": false, "mass": 1, "charge": 1 },
    { "id": "u2", "label": "Uzel B", "kind": "place", "pos": { "x": 400, "y": 300 }, "pinned": true }
  ],
  "edges": [
    {
      "id": "e1",
      "from": "u1",
      "to": "u2",
      "directed": true,
      "kind": "trade",
      "forces": { "attract": 0.4, "repel": 0.1, "ideal_distance": 180, "stiffness": 0.2 }
    }
  ]
}
```

**Otevřené otázky:**
- Jestli pro budoucí 3D pohled stačí rozšíření `vec2` na volitelné `z` v `graph` v2, nebo zůstat u 2D plochy.
- Jestli skupinové síly (přitahování v rámci stejného `group`) přidat do `layout.physics`, až si to vyžádá druhý projekt (`adel-4x` nebo Domov Admin).
- **Rozměry okénka (`width`/`height`):** Domov je zatím dává do `node.data.width` / `node.data.height`; Adam 2026-12-27 potvrdil nechat to zatím v `data` a případná volitelná pole v `node.style` přidat až ve chvíli, kdy karty proměnlivé velikosti začnou kreslit aspoň dva projekty (zpětně kompatibilní rozšíření v1).
