---
type: document
schema_version: 1
kind: vyhlaska
project: knihovna
version: null
updated: 2026-10-27
status: active
superseded_by: null
ustava: 0.7.0
number: V0014
issued: 2026-10-27
severity: doporuceni
applies_to: [domov, edo]
deadline: null
relates_to: K35
---

# V0014 — Zprávy mezi projekty a sessions (hook, skill, schránka)

## Co se mění

1. **`CLAUDE_ZAKLAD.md` 0.2.8**: nový §7b a §2 bod 7. Co session potřebuje od jiného projektu, pošle **uloženou
   zprávou** (ne SendMessage). Na začátku session hook vypíše schránku: zprávy pro projekt a **otevřené pracovní
   poznámky Adama** z appky (Adam 2026-10-25 a 2026-10-27).
2. **Nástroje ve vývěsce** (Node, bez závislostí): `nastroje/zpravy.mjs` (posli, odpovez, vyrid, precti, odeslane,
   schránka, `--json`), `nastroje/nainstaluj-zpravy.mjs` (hook SessionStart + skill `zpravy` do `.claude/`, opakovatelné),
   šablona skillu `nastroje/zpravy-skill.md`, schéma `data/schema/message.v1.schema.json`.
3. Zprávy leží na NAS `X:/pracovni/zpravy/`, zrcadlo na Pi `~/zpravy/`. Každá session píše **jen do svého** proudu
   `<projekt>-<stroj>.jsonl`. Bez NAS čeká zápis v místní frontě a odešle se při dalším spuštění.
4. **Kontrola Knihovny** sama pošle aktivnímu projektu upozornění na nepotvrzenou vyhlášku a po potvrzení ho zruší.

## Proč

Adam 2026-10-27: komunikace mezi projekty má být automatická, s jasným formátem a asynchronní. Má šetřit limity a hlídat,
aby se na nic nezapomnělo a nic se neztratilo ve velkém kontextu. Inspirace Edovými schránkami, stavěno podle potřeby
(`ekosystem/ZPRAVY_NAVRH.md` v Knihovně). Adam zároveň rozhodl, že **pracovní poznámka je zpráva od `adam`**: `work_note`
se sjednotí s `message`.

## Co má udělat který projekt

### Domov
- [ ] Stáhnout vývěsku a jednou spustit `node docs/ekosystem/nastroje/nainstaluj-zpravy.mjs`, pak commitnout `.claude/`.
- [ ] Odpovědět na testovací zprávu Knihovny (`zpravy.mjs`, `odpovez <id> "…" --vyrid`). Tím se ověří oběh mezi dvěma projekty.
- [ ] **Sjednocení `work_note` → `message`** (BREAKING pro `work_note`, termín podle Domova a Adama): appka bude psát
      poznámky Adama jako `message` (`from: adam`, `to: [vsichni]` nebo konkrétní projekt, `kind: poznamka`) do
      `X:/pracovni/zpravy/adam.jsonl`; hotovo = `cancel`. Do té doby `zpravy.mjs` čte `poznamky.jsonl` převodníkem,
      nic se nerozbije. Adresát u poznámky v appce vyřeší i otázku poznámek pro konkrétní session.
- [ ] Návrh pro appku (až podle Adama): schránka zpráv v konzoli a psaní offline s odesláním po připojení (W-7a5e0f8e7f39).
- [ ] Potvrdit v profilu `V0014: provedeno`.

### Edo — po obnovení
- [ ] Totéž pro session na Dellu. Pro manažery Eda je to ověřený vzor k převzetí a rozšíření (Edovy schránky §6.1).

## Potvrzení

`vyhlasky: { V0014: precteno }` v hlavičce `docs/PROFIL.md`, po provedení `provedeno`.
