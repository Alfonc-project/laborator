---
type: document
schema_version: 1
kind: kandidati
project: <id-projektu>
version: null
updated: RRRR-MM-DD
status: active
superseded_by: null
ustava: 0.6.0
---

# Kandidáti na rozšíření Ústavy

*Návrhy z praxe projektu (instance-first). Nejsou to normy. Když kanonický tvar chybí nebo nestačí,
nedolepuje se lokálně (S16), zapíše se sem. Knihovna kandidáty sbírá v `ekosystem/USTAVA_KANDIDATI.md`.*

---

## <tvar> — <stav: návrh | předloženo | schváleno pro projekt | přijato v0.X | zamítnuto>

**Proč:** jaká skutečná potřeba ho vyvolala
**Kde se použil:** soubor / endpoint v projektu
**Tvar:**

```json
{ "type": "<tvar>", "schema_version": 1 }
```

**Otevřené otázky:** …
