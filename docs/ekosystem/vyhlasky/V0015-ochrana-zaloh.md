---
type: document
schema_version: 1
kind: vyhlaska
project: knihovna
version: null
updated: 2026-11-07
status: active
superseded_by: null
ustava: 0.7.0
number: V0015
issued: 2026-11-07
severity: povinne
applies_to: [domov, edo]
deadline: null
relates_to: null
---

# V0015 — Ochrana záloh: strážce záloh pro každou session

## Co se mění

1. **`CLAUDE_ZAKLAD.md` 0.2.9**, §4: zálohy (git historie, GitHub, NAS, `X:/zalohy`) se nemažou ani nepřepisují. Nové zapisovat
   jde, staré ne. Strážce se neobchází.
2. **Strážce záloh** ve vývěsce `nastroje/`: `strazce-zaloh.mjs` (hook `PreToolUse` pro Bash, PowerShell, Write, Edit; zakáže,
   zeptá se, nebo pustí), `strazce-zaloh.json` (pravidla jako data, 70 příkladů), `nainstaluj-strazce.mjs`.
3. **Postup tří vrstev** `OCHRANA_ZALOH.md`: strážce (omyl agenta) → zálohy se brání samy (holá repa na NAS, pravidla GitHubu)
   → neměnné snímky Synology (Adam v DSM).

## Proč

Adam 2026-11-07: agenti (Claude Code a v budoucnu jiní) nesmí smazat zálohy. Má to být ošetřené v základu pro všechny projekty,
fyzické zálohy bokem dělá Adam sám. Zálohy jsou paměť ekosystému (základ §8 „Paměť = identita", „Vratnost").

## Co má udělat který projekt

### Domov
- [ ] Stáhnout vývěsku a z kořene repa spustit `node docs/ekosystem/nastroje/nainstaluj-strazce.mjs`, pak commitnout `.claude/settings.json`.
      (Pro minipc už `--uzivatel` udělala Knihovna; na Pi a jiném stroji s Claude Code spustit s `--uzivatel` jednou.)
- [ ] Pokud skripty Domova mažou nebo rotují zálohy (retence F8, rotace snapshotů), zapsat je do profilu „Pro Knihovnu".
      Strážce je zastaví, když poběží přes agenta; Knihovna pro ně doplní výjimku, nebo je spouští Adam.
- [ ] Potvrdit v profilu `V0015: provedeno`.

### Edo — po obnovení
- [ ] Totéž pro session na Dellu (`--uzivatel`). Manažeři Eda, kteří spouštějí příkazy, se před spuštěním ptají
      `strazce-zaloh.mjs over "<příkaz>"` (kód 2 = nespouštět).

## Potvrzení

`vyhlasky: { V0015: precteno }` v hlavičce `docs/PROFIL.md`, po provedení `provedeno`.
