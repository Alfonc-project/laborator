---
type: document
schema_version: 1
kind: vyhlaska
project: knihovna
version: null
updated: 2026-11-30
status: active
superseded_by: null
ustava: 0.7.0
number: V0017
issued: 2026-11-30
severity: povinne
applies_to: [domov, edo]
deadline: null
relates_to: K27, K35
---

# V0017 — Nástěnka a zprávy mají originál na Pi

## Co se mění

NAS je od 2026-11-30 každou noc vypnutý (22:00–7:00, Adam). Pi běží pořád, proto (Adam schválil 2026-11-30, dotaz Domova
`M-16272911f55f`, jeho krok Noční vypínání NAS, bod N7):

1. **Originál nástěnky a zpráv je na Pi:** `~/nastenka/` a `~/zpravy/` uživatele `alfonc`. Nástroje z vývěsky
   (`nastroje/nastenka.mjs`, `nastroje/zpravy.mjs`) na něj zapisují a čtou ho přes ssh (skript jde na stdin, jedno spojení
   na zápis i na čtení, kolem 0,7 s). Adresy Pi: `pi5`, pak `pi5-ts`, nebo proměnná `EKOSYSTEM_PI` (čárkami).
2. **NAS je jen kopie**, kterou dělá Pi (Domov, bod 2 níže). Nástroje do ní nezapisují. Když Pi nejde, čtou kopii z NAS
   (výpis to řekne: „kopie na NAS (Pi nedostupné)") a zprávy počkají v místní odchozí frontě jako dosud.
3. **Starý soubor poznámek** `X:/pracovni/poznamky/poznamky.jsonl` se už nečte (od V0014 je převedený a Domov píše
   poznámky Adama rovnou jako zprávy do `adam.jsonl`). Kdo ho potřebuje, nastaví `ZPRAVY_POZNAMKY`.
4. **`CLAUDE_ZAKLAD.md` 0.2.11** §7a a §7b to popisují. Tvary `nastenka_zaznam` v1 a `message` v1 se nemění.

Přechod je bezpečný: staré verze nástrojů zapisují na NAS i na Pi, takže na Pi je všechno. Starší verze ale čtou z NAS
a do zrcadlení z bodu 2 tam neuvidí, co nová verze zapsala jen na Pi. Proto je vyhláška povinná a má se provést hned.
Stav před přesunem je na Pi v `~/zalohy-pred-presunem/` (Knihovna, 2026-11-30); rozdíl NAS proti Pi byl jeden řádek
historie nástěnky Domova a ten je doplněný.

## Proč

Hooky schránky a nástěnka mají běžet i v noci. Na Windows by navíc sáhnutí na vypnutý disk `X:` mohlo viset. A Pi
je stroj, který běží pořád, takže tam patří i originál (Adam: „ať vše potřebné dělá neustále běžící stroj").

## Co má udělat který projekt

### Domov
- [ ] Stáhnout vývěsku (nové `nastenka.mjs` a `zpravy.mjs`). Hooky se nemění, instalovat nic není potřeba.
- [ ] Na Pi v `ekosystem-obnov.sh nastenka`:
  - číst nástěnku z `~/nastenka/` (místně) místo z `/mnt/nas/pracovni/nastenka`;
  - zrcadlit `~/nastenka/` a `~/zpravy/` (včetně `obsah/`) na NAS `pracovni/nastenka/` a `pracovni/zpravy/`, jen když
    `nas-smi.sh` dovolí a jen při změně (`na_nas`). Na NAS nic nemazat. Soubory začínající tečkou jsou rozepsané, ty vynechat;
  - zrcadlit Adamovy poznámky jen do `~/zpravy/` (na NAS je dostanou se zrcadlem).
- [ ] Dell zatím na Pi přes ssh nevidí (alias ani klíč). Session `domov-dell` tak nástěnku ani zprávy nezapíše. **Rozhodnuto (Adam
      2026-11-30): teď se nedělá.** Přístup z Dellu se zařídí až při stavbě OKO, které ho bude potřebovat (ssh nebo API).
- [ ] Potvrdit v profilu `V0017: provedeno`.

### Edo — po obnovení
- [ ] Stáhnout vývěsku. Přístup z Dellu na Pi přijde s OKO (Edo se staví až po něm, Adam 2026-11-30).

## Potvrzení

`vyhlasky: { V0017: precteno }` v hlavičce `docs/PROFIL.md`, po provedení `provedeno`.
