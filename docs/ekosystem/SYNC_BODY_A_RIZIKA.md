---
type: document
schema_version: 1
kind: registr
project: knihovna
version: null
updated: 2026-10-23
status: active
superseded_by: null
ustava: 0.6.0
---

# Synchronizační body a rizika ekosystému

*Živý registr (vrstva 1 — „jak to je teď", `ekosystem/ZAZNAMY_A_PAMET.md`). **Tohle je primární zdroj** sync bodů
a rizik; stav ekosystému z nich jen přebírá souhrn. Body se nemažou: uzavřený bod zůstává s datem a tím, čím
se uzavřel. Historie změn je v gitu Knihovny a v jejím deníku (vrstva 0).*
*Převzato ze snímku stavu rev 5 (2026-07-13, artefakty) a aktualizováno 2026-10-22.*

**Stavy:** `otevřené` · `sleduje se` (riziko vědomě nesené) · `odloženo` (s důvodem) · `uzavřené` (s datem)

---

## Otevřené a sledované

| # | Bod | Stav | Poslední změna | Poznámka / co ho uzavře |
|---|---|---|---|---|
| S2 | Edovy deníky vs. norma event | odloženo (Edo leží) | 2026-10-22 | směr platí: převod adaptérem na hranici; adaptér nenapsán |
| S3 | Kanonická norma topologie (strom rozkladu) | otevřené | 2026-10-22 | kandidát K15; až ji vystaví druhý projekt |
| S4 | Sdílený OpenAI-kompat klient | otevřené | 2026-10-22 | běží v Edu; uzavře ho druhý skutečný konzument (laboratoř) |
| S5 | Model strings v OKO AI vrstvě | otevřené | 2026-07-13 | ověřit dostupnost před stavbou AI vrstvy |
| S6 | `capability_gating`, `code_intelligence` | otevřené | 2026-10-22 | gating vzniká v **Domově** (F2.5, podklad z Knihovny); code_intelligence otevřené |
| S9 | Edo × kanonické formáty | odloženo (Edo leží) | 2026-10-22 | health + deskriptor ve tvaru v0.5; dluh vůči v0.6 vyřeší přepis |
| S10 | Smyčka laboratoř → Edo | otevřené | 2026-07-13 | cíl fáze 2 laboratoře |
| S11 | Capability-gating invariant | **sleduje se** | 2026-10-22 | norma je, kód ne → **žádné ovládání před gatingem**; uzavře Domov F2.5 |
| S12 | `data_safe` zaznamenané, nevynucené | sleduje se | 2026-07-13 | riziko (Edo); neověřováno od července |
| S13 | Registr providerů v `klice.py` | odloženo (Edo leží) | 2026-10-22 | ověřeno 2026-10-22: `PROVIDERI` pořád v `klice.py` |
| S14 | OpenAI `token_semantics` odvozeno, ne změřeno | otevřené | 2026-07-13 | ověřit jedním voláním, až bude kredit |
| S15 | Matice verzí driftuje strukturálně | **uzavřené** | 2026-10-23 | §0–§3 stavu ekosystému se generují z kontroly, profilů, registru a vývěsky (`synchronizace/stav_ekosystemu.mjs`, K3.3); drift teď ukazují zastaralé profily, ne ruční opis |
| S17 | Projekty na různých verzích Ústavy | sleduje se | 2026-10-22 | Ústava v0.7 vydána; Domov v0.6 (migrace po F2, V0010), Edo v0.5 (po obnovení); přijatelné, dokud je to vidět ve stavu ekosystému |
| S18 | Tajemství v zálohách a kopiích | sleduje se | 2026-10-22 | Knihovna vyčištěna; **plocha vyčištěna** (`Desktop\projekty\PROJEKTY` i `PROJEKTY.zip` smazány 2026-10-22 na pokyn Adama; ověřeno, že kromě klíčů nic unikátního). Klíče dál obsahují živé soubory a zálohy Dellu na NAS (záměrně, hlídá Adam); jména v `docs/PRISTUPY.md` Knihovny |
| S21 | Cloud pro zálohy: ne Google Disk | otevřené | 2026-10-23 | Adam 2026-10-23: cloud se řešit bude, ale **ne Google Disk**; projdou se další možnosti a jejich podmínky používání. Dotýká se Domova: `NAVRH_DOMOV.md` (oddíl „Šifrovaná záloha na Google Disk", Google 400 GB jako kopie mimo dům, seznam externích API). Šifrování u sebe (restic, rclone crypt) na volbě cloudu nezávisí. Uzavře ho výběr cloudu Adamem; Domov pak upraví návrh. **Vyhláška V0012** (povinná): do té doby nic s Google Diskem |
| S20 | Klíče v zálohách na Google Drive | odloženo (Adam 2026-10-22: zatím přeskočit) | 2026-10-22 | 4 zálohy `PROJEKTY*.zip` v „Můj disk" (synchronizováno do cloudu) obsahují 42–66 souborů s klíči. Knihovna je **nemaže** (mimo svou složku nic nemaže). Možnosti pro Adama: zálohy bez klíčů (stejně jako Knihovna) nebo šifrovaný archiv; zvážit rotaci klíčů. Inventura §7a |
| S23 | Agent smaže nebo přepíše zálohy | otevřené | 2026-11-07 | Adam 2026-11-07. Tři vrstvy (`OCHRANA_ZALOH.md`, V0015): **strážce záloh hotov** na minipc (Knihovna + celý stroj); **holá repa na NAS chráněna** (2026-11-07, ověřeno); GitHub bez pravidel větví (Free, přijaté riziko Adam 2026-11-07); **snímky nejdou** (`data` je ext4) → odloženo na upgrade s S24, mezitím zálohy na druhý disk (Adam; **fyzická záloha NAS na externí disk 2026-11-07**); strážce 0.2.0 chrání i koš `#recycle`; čeká: Domov a Edo nainstalují strážce (V0015). Uzavře ho: vrstvy 2 a 3 nastavené a ověřené, strážce ve všech projektech |
| S24 | Vše v ekosystému běží pod admin účtem Adama | sleduje se (Adam 2026-11-07: řešit při upgradu) | 2026-11-07 | NAS (`X:` na minipc), stroje, služby i agenti mají Adamova admin práva → agent by uměl vysypat koš NAS i obejít ochranu rep. Při upgradu (během pár měsíců): vlastní účty bez admin práv pro stroje, služby a agenty, jen nutná oprávnění; svazek pro data na Btrfs s neměnnými snímky (S23). Do té doby: strážce záloh (chyba agenta), zálohy na druhý disk. Poznámka Adama 2026-11-07 |
| S22 | Soukromé věci v historii gitu | sleduje se (Adam 2026-10-24: historii nechat) | 2026-10-24 | V historii Knihovny jsou texty z 28 PDF Adel (únik `20c1f61`–`56711e4`, opraveno `2c9b535`) a podklady Adel v artefaktech. Adam: celý ekosystém je soukromý projekt; **před nasazením kamkoli mimo domácnost** se stejně musí celý pročistit (historie, jména, lokalizace) — tehdy i tohle. Semínko si postaví vše od začátku. Do té doby: repa soukromá, nové výstupy Kartotéky hned mimo zdroje + test |
| S19 | Edo na Dellu nemá úplnou dokumentaci | odloženo (Edo leží) | 2026-10-22 | chybí `EDO_dodatek_ARCHIVAR_faze_tiku.md`, `EDO_RAMEC_EXISTENCE_pojeti_entity.md` (rozbitý znak — opravit), mapa architektury 0.12.0, novější `Claude úvahy a poznámky` (2026-08-10); jsou jen v artefaktech Knihovny. **Úkol pro Eda po obnovení** (Adam): doplnit do `dokumenty/` (inventura §4) |

## Uzavřené

| # | Bod | Uzavřeno | Čím |
|---|---|---|---|
| S1 | Ústava bez version stampu | 2026-06-29 | verze v hlavičce + changelog Ústavy |
| S7 | Edův tier vs. kanonický 0–4 | 2026-07 (Edo 0.14.0) | integer 0–4 oddělený od lifecycle |
| S8 | Spec ↔ kód laboratoře | 2026-07-03 | SPEC laboratoře v0.2 srovnána s kódem |
| S16 | Ústava jako SSOT hranice („amenduj, nedolepuj") | 2026-10-22 | výslovné pravidlo v Ústavě v0.7 §7 (V0010) |
