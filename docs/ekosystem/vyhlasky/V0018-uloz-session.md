---
type: document
schema_version: 1
kind: vyhlaska
project: knihovna
version: null
updated: 2026-12-19
status: active
superseded_by: null
ustava: 0.7.0
number: V0018
issued: 2026-12-19
severity: doporuceni
applies_to: [domov, oko, laborator, adel-4x, edo]
deadline: null
relates_to: dokument/claude-zaklad/v0.2.12
---

# V0018 — Ulož session: jeden postup pro všechny agenty

## Co se mění

- **Nový postup ve vývěsce `ULOZ_SESSION.md`** (0.1.0): co session udělá, když dostane pokyn „Ulož session podle
  docs/ekosystem/ULOZ_SESSION.md." — dokončit nebo bezpečně zastavit krok, deník, stav, changelog (s tím, kdo pracoval),
  commit a push na oba remoty, nástěnka, zprávy, a **poslední řádek odpovědi `ULOŽENO <hash> — …` nebo `NEULOŽENO — …`**.
- **Základ 0.2.12** §5 „Práce u limitů" odkazuje na tento postup; platí pro Claude Code, Codex, Antigravity i další agenty.

## Proč

Domov staví v Domov Admin tlačítko „Uložit a ukončit session" (krok Sessions R5b, Adam schválil 2026-12-19): appka napíše
do běžící session pevný pokyn a podle značky pozná výsledek. Projekty teď mají sessions různých agentů (OKO, Laboratoř),
proto jeden text a jeden postup pro všechny, bez skillů jednoho agenta.

## Co má udělat který projekt

### domov
- [ ] Stáhnout vývěsku; tlačítko píše přesně pevný pokyn a čte poslední řádek (`ULOŽENO` / `NEULOŽENO`).
- [ ] Až bude `domov-upozorni` vyzkoušený, poslat ho Knihovně do vývěsky (bod 6 postupu).

### oko, laborator (adel-4x: jen stáhnout vývěsku, `AGENTS.md` zatím nemá)
- [ ] Stáhnout vývěsku a do `AGENTS.md` (§2 „Konec práce") doplnit odkaz na `docs/ekosystem/ULOZ_SESSION.md` — udělá session projektu (první úkol pro agenta, zkouška synchronizace).

### edo
- Pozastaven; při obnovení.

## Potvrzení

Projekt zapíše do hlavičky `docs/PROFIL.md`: `vyhlasky: { V0018: precteno }`, po provedení `provedeno`
(nebo `nerelevantni`).
