---
type: document
schema_version: 1
kind: vyhlaska
project: knihovna
version: null
updated: 2026-12-25
status: active
superseded_by: null
ustava: 0.7.0
number: V0019
issued: 2026-12-25
severity: doporuceni
applies_to: [domov, oko, laborator, adel-4x, thinkcentre, edo]
deadline: null
relates_to: "domov:docs/rozhodnuti/0035-prostor-pro-sessions.md"
---

# V0019 — Prostor: půjčení výkonu stroje pro sestavení a testy

## Co se mění

- **Nový nástroj ve vývěsce `nastroje/prostor.mjs`.** Session si s ním půjčí ThinkCentre nebo Dell na sestavení, testy nebo
  programování. Přiděluje Domov na Pi, úloha běží s limitem paměti, jader a času. Originál drží Domov (`scripts/prostor.mjs`,
  ADR 0035), ve vývěsce je nezměněná kopie z commitu `8e1a0ee`. Tvary (`machine_role` v2, `workspace_policy` v1,
  `workspace_lease` v1) schválil Adam pro Domov 2026-12-25; v Ústavě zatím nejsou.

## Jak se používá

```
node docs/ekosystem/nastroje/prostor.mjs kde --potrebuje node
node docs/ekosystem/nastroje/prostor.mjs vezmi thinkcentre --na "testy" --potrebuje node --pamet 4096 --jader 2 --minut 30
node docs/ekosystem/nastroje/prostor.mjs posli <id>
node docs/ekosystem/nastroje/prostor.mjs spust <id> -- npm test
node docs/ekosystem/nastroje/prostor.mjs vrat <id>
```

Potřebuje Node 18+ a ssh spojení na Pi a na stroje (`dell`, `thinkcentre-ubuntu`, `thinkcentre-linux` = Linux ve Windows).

## Pravidla

- **Session na stroji nic neinstaluje, nepoužívá sudo, nevypíná ho, neuspává ani nepřepíná systém.** Co chybí, napíše Adamovi.
- Vždy uveď `--potrebuje`, nástroj podle toho vybere stroj. Po práci výpůjčku vrať.
- **Výsledky si odnes hned.** Složka výpůjčky se den po konci smaže. Zůstane jen, když je v ní git s neuloženou prací;
  `posli` ale git nepřenáší, takže co na stroji vznikne po `posli`, se smaže.
- Docker běží mimo limit úlohy, kontejneru dej vlastní `--memory`.
- Nejdéle 4 hodiny. Volné zůstává 16 GB v Linuxu a 4 GB ve Windows na ThinkCentru (pro OKO) a 2 GB na Dellu.
- Probudit stroj (`--probudit`) jde jen mezi 7. a 22. hodinou.
- Stroj, který se právě přepíná mezi systémy, nástroj nenabídne ani nepůjčí (doplněno 2026-12-25, `8e1a0ee`).

## Co má udělat který projekt

- [ ] **oko, laborator, adel-4x, thinkcentre:** stáhnout vývěsku. Nic se neinstaluje, nástroj se použije, až bude potřeba.
- [ ] **domov:** stáhnout vývěsku; při změně originálu poslat Knihovně zprávu s commitem, ať kopii vymění.
- **edo:** pozastaven, při obnovení.

## Potvrzení

Projekt zapíše do hlavičky `docs/PROFIL.md`: `vyhlasky: { V0019: precteno }`, po provedení `provedeno`
(nebo `nerelevantni`).
