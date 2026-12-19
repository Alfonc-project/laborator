---
type: document
schema_version: 1
kind: postup
project: knihovna
version: 0.2.0
updated: 2026-11-07
status: active
superseded_by: null
ustava: 0.7.0
---

# Ochrana záloh před agenty

*Zadání Adam 2026-11-07: agenti (Claude Code a v budoucnu jiní) nesmí smazat zálohy (git, GitHub, NAS). Nové věci zapisovat
jde, staré smazat ani přepsat ne. Fyzické zálohy bokem dělá Adam sám (mimo dosah agentů i tohoto postupu).*

## Tři vrstvy

Žádná vrstva sama nestačí (obrana do hloubky). Hook zachytí omyl, ale agent, který se rozhodne škodit, ho obejde. Zálohy,
které se brání samy, neobejde přes git, ale jen přes git. Neměnné snímky na NAS neobejde nikdo kromě Adama s přístupem do DSM.

| Vrstva | Chrání před | Kdo nastaví | Stav (minipc, 2026-11-07) |
|---|---|---|---|
| **1. Strážce záloh** (hook Claude Code) | omyl agentu: mazání v `X:/zalohy`, `.git`, force push, přepis historie, smazání repa na GitHubu | instalátor, session projektu | **hotovo**: Knihovna + celý minipc |
| **2. Zálohy se brání samy** | force push a mazání větví do NAS; GitHub: force push a smazání `main` | Adam (skript, web GitHubu) | NAS: **hotovo** 2026-11-07 (domov.git, knihovna.git; ověřeno); GitHub: bez pravidel (Free, přijaté riziko, §2b) |
| **3. Neměnné snímky NAS** | cokoli: smazání souborů, přepis, ransomware, agent mimo Claude Code | Adam v DSM | **nejde** (ext4); odloženo na upgrade (§3, S24) |
| (fyzické zálohy) | ztráta celého NAS, požár, krádež | Adam | Adam ručně, mimo tento postup; poslední: NAS → externí disk 2026-11-07 |

## 1. Strážce záloh

Hook `PreToolUse` pro Bash, PowerShell, Write, Edit. Ke každému příkazu řekne **zakázat**, **zeptat se Adama** nebo **pustit**.

- **Zakáže vždy:** mazání, přesun a přepis v zálohách (`X:/zalohy`, `/x/zalohy`, `\\NAS\…`, `/volume1/zalohy` přes ssh),
  `rsync --delete` a `robocopy /MIR` do záloh, změny holých rep na NAS, smazání `.git`, rekurzivní smazání `.`, `~`, `/` a disku,
  force push v každé podobě (`--force`, `-f`, `--force-with-lease`, `+větev`, `--mirror`), push mazající větve (`--delete`, `:větev`, `--prune`),
  přepis historie (`filter-repo`, `filter-branch`, BFG, `reflog expire`, `gc --prune`, `prune`, `update-ref -d`),
  mazání a zápis v koši NAS (`#recycle`), vypnutí ochrany vrstvy 2 (`receive.deny*`), `gh repo delete` a `DELETE` na API GitHubu, formátování disku,
  zápis nástrojem Write/Edit do záloh nebo do vnitřku `.git`.
- **Zeptá se Adama:** `reset --hard`, `clean -f`, `branch -D`, `tag -d`, změna remotů (`origin`, `nas`), `stash drop/clear`,
  zahození změn (`checkout -- .`), a **úprava strážce samotného nebo nastavení hooků** (agent se nesmí sám odjistit).
- **Pustí:** všechno ostatní, včetně běžného `git push`, čtení záloh a kopírování nových souborů do záloh.

**Soubory** (vývěska `nastroje/`): `strazce-zaloh.mjs` (hook i příkazová řádka), `strazce-zaloh.json` (pravidla jako data,
s příklady), `nainstaluj-strazce.mjs`. Originál pravidel je v Knihovně `synchronizace/strazce-pravidla.mjs`, JSON se z něj generuje.

**Instalace v projektu** (z kořene repa, jednou, pak commitnout `.claude/settings.json`):

```
node docs/ekosystem/nastroje/nainstaluj-strazce.mjs --uzivatel
```

`--uzivatel` zapíše hook i do `~/.claude/settings.json` a strážce zkopíruje do `~/.claude/hooks/strazce-zaloh/`. Pak platí pro
všechny projekty na stroji i pro nová repa. **Na každém stroji jednou** (minipc hotovo; Dell a Pi, až tam poběží Claude Code).
Po nové verzi vývěsky spustit znovu, aby se aktualizovala i kopie v `~/.claude/hooks/`.

**Jiní agenti než Claude Code** (Edo, laboratoř, budoucí agenti) se zeptají stejného strážce, než příkaz spustí:
`node strazce-zaloh.mjs over "<příkaz>"` vrátí JSON a kód 0 = pustit, 1 = zeptat se člověka, 2 = zakázat
(`soubor "<cesta>"` pro zápis do souboru). Nebo načtou `strazce-zaloh.json` sami. Vlastní kontrola agenta je nutná
(hook Claude Code je nehlídá).

**Meze (poctivě):** strážce čte text příkazu. Obejít ho jde skriptem, který příkaz skládá za běhu, cestou v proměnné prostředí
nebo programem v jiném jazyce. Plané poplachy: slovo `rm` v textu commitu spolu s cestou do záloh. Proto vrstvy 2 a 3.

## 2. Zálohy se brání samy

### 2a. Holá repa na NAS

Adam spustí jednou a po přidání každého nového repa do `X:/zalohy/git` znovu (agentovi to strážce zakáže):

```
bash scripts/ochrana-zaloh-nas.sh
```

Nastaví v každém holém repu `receive.denyNonFastForwards` a `receive.denyDeletes` (force push a smazání větve repo odmítne,
nové commity a větve projdou) a nekonečný reflog (`core.logAllRefUpdates always`, `gc.*Expire never`): i kdyby něco prošlo,
stará verze zůstane dohledatelná. Na konci ochranu vyzkouší na dočasném repu. Vypnout dočasně (např. kvůli přepisu historie
po úniku tajemství) jde jen ručně: `git -C X:/zalohy/git/<repo>.git config receive.denyNonFastForwards false`.

**Nechrání** před smazáním souborů na disku NAS mimo git (`rm` přímo na `X:`). To drží vrstvy 1 a 3.

### 2b. GitHub

- **Smazání repa** jde jen přes web nebo token s právem `delete_repo`. Agenti pushují SSH klíčem, ten repo smazat neumí.
  Zásada: **agent nikdy nedostane token s `delete_repo` ani `admin`**. `gh` na minipc není (2026-11-07); kdyby se instaloval,
  přihlásit ho s nejmenším rozsahem.
- **Force push a smazání `main`** zakazuje pravidlo větve (Settings → Rules → Rulesets → New branch ruleset: cíl „Default branch",
  zapnout *Restrict deletions* a *Block force pushes*, Enforcement *Active*). **Pozor:** u soukromých rep pravidla vyžadují
  placený tarif (GitHub Pro); na Free platí jen pro veřejná repa. Ověřit, jaký tarif účet `Alfonc-project` má. Bez Pro drží GitHub
  jen vrstva 1 a záloha na NAS (z té jde GitHub kdykoli obnovit).
  **Rozhodnutí Adama 2026-11-07:** placený GitHub není, pravidla větví se nenastavují; přijaté riziko, GitHub chrání strážce
  a záloha na NAS. Znovu otevřít jen při přechodu na placený tarif.

## 3. Neměnné snímky na NAS (Synology)

**Stav 2026-11-07:** sdílená složka `data` (v ní `zalohy`, `pracovni`) leží na **ext4**, snímky na ní nejdou. Adam rozhodl:
zatím zálohy na druhý disk, Btrfs a snímky **při upgradu** (během pár měsíců), spolu s vlastními účty bez admin práv (S24).
Koš složky `data` je zapnutý a jen pro administrátory od začátku; protože ale všechno (i `X:` na minipc) běží pod Adamovým
admin účtem, agent by ho vysypat uměl — proto strážce 0.2.0 zakazuje mazání v `#recycle`. Postup níž platí pro Btrfs po upgradu.

Snímek je zmrazený stav sdílené složky. Neměnný snímek (*immutable snapshot*, DSM 7.2+) po stanovenou dobu nesmaže nikdo,
ani admin, ani ransomware. Smazání souborů v `X:/zalohy` se pak vrátí ze snímku. Nastavuje Adam v DSM:

1. Ověřit, že svazek se `zalohy` je **Btrfs** (Úložiště → svazek). Ext4 snímky neumí.
2. Nainstalovat balíček **Snapshot Replication** (Centrum balíčků).
3. Snapshot Replication → Snímky → sdílená složka `zalohy` (a další důležité, např. `pracovni`) → Nastavení:
   - **plán:** denně (případně po hodinách),
   - **uchovávání:** např. 30 denních a 12 týdenních,
   - **Neměnné snímky:** zapnout, ochrana např. **14 dní**.
4. Ověřit: v Snímky je vidět první snímek s ikonou zámku. Zkusit ho smazat: musí to odmítnout.
5. Volitelně: Koš pro sdílenou složku (Ovládací panel → Sdílená složka → Upravit → Povolit koš), jen pro místní pohodlí, ne ochrana.

Snímky leží na stejném NAS: nechrání před jeho ztrátou. Proti té jsou fyzické zálohy bokem.

## Changelog

### 0.2.0 — 2026-11-07
- Strážce 0.2.0: zákaz mazání a zápisu v koši NAS (`#recycle`), chráněný i originál pravidel. §3: `data` je ext4, snímky
  odloženy na upgrade; GitHub Free jako přijaté riziko (§2b); holá repa na NAS chráněna.

### 0.1.0 — 2026-11-07
- První verze: tři vrstvy, strážce záloh 0.1.0 (hook, pravidla jako data, instalátor), skript ochrany holých rep na NAS,
  postup pro GitHub a neměnné snímky Synology. Adam schválil.
