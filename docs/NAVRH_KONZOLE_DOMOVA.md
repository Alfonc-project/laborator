---
type: document
schema_version: 1
kind: navrh
project: laborator
version: 0.1.1
updated: 2026-12-27
status: active
superseded_by: null
ustava: 0.8.0
tags: [konzole, domov, tmux, ssh, agenti, laborator]
---

# Konzole Domova: pohled a návrhy z Laboratoře

*Vypracováno na základě úkolu `M-328ab34edad7` (Adam schválil 27. 12. 2026). Čtení repa Domova na ThinkCentru (`/home/alfonc/projekty/server`, commit `745276d`) a živá kontrola na vlastní tmux session `laborator-agy` (jen čtení, na strojích ani v repu Domova se nic neměnilo). Sekce 1–3 vznikly před přečtením `oko/docs/NAVRH_KONZOLE.md`, srovnání s OKO je v sekci 4.*

---

## 1. Co v konzoli Domova funguje výborně a neměnit

- **Bezpečnostní model (`server/core/console.py`, `console_api.py`, `console_ssh.dart`):** žádný terminál na serveru, krátkodobé SSH certifikáty z vlastní CA omezené na `permit-pty` a rozsahy `LAN + Tailscale`, pinning `host_keys`, `force-command` certifikáty pro jednorázové příkazy `ssh_once` a oddělený `console_key` podepsaný hardwarovým 2FA klíčem. Velmi čistý návrh.
- **Držení spojení i záložek (`console_pool.dart`):** návrat bez nového handshake a bez biometrie řeší hlavní zdržení na mobilu.
- **Ochrana proti překreslovací bouři (`console_tile.dart`):** `_keepFull()` (klávesnice nezmenšuje PTY na stroji) a `250 ms` debounce u `onResize`, plus spojování zalomených odstavců při kopírování (`console_copy.dart`).
- **Jasná hranice chatu:** žádné paralelní chatové rozhraní v jiných projektech nestavíme; surová konzole zůstává jako spolehlivý přístup pro shell, TUI a zásahy člověka.

---

## 2. Konkrétní chyby a úzká hrdla (z kódu a živé session `laborator-agy`)

### P0 — Chyby ověřené přímo v kódu a na živé session `laborator-agy`

1. **Rozbitá detekce vstupního pole `inputBox()` u `agy` (Antigravity) s běžící úlohou na pozadí** (`console_tile.dart:408`, `cutAtInputBox()`):
   - Živý výstup `tmux capture-pane -p -J -S -25 -t '=laborator-agy:'` ukázal, že `agy` pod vlastním vstupním polem `>` vykresluje pruh běžícího daemona uzavřený třetí vodorovnou čárou `───`:
     ```text
     ───────────────────────────────────────────────
     >
     ───────────────────────────────────────────────
       ● [09:44:36] HOST=0.0.0.0 npm run ... running
     ───────────────────────────────────────────────
     esc to cancel      ⚑ 1 needs you · alt+[ agents
     ```
   - `inputBox()` bere poslední dvě vodorovné čáry zdola, takže jako „nehybný spodek pro psaní“ připíchne stavový pruh daemona a skutečné vstupní pole `>` nechá zdvojené v historii.
   - **Návrh:** hledat dvojici čar, mezi kterými je skutečný prompt agenta (nebo pravidlo podle `t.agent`: `claude` → `❯`, `agy` → `>`, `codex` → `›`), nikoli slepě poslední dvě čáry od konce obrazovky.

2. **`tmux.py` `type_message()` je napevno svázané s Claude Code (`❯`) a u `agy` / `codex` odmítá psaní** (`server/core/tmux.py:213`):
   - Kontrola `if ! echo "$b" | grep -q '───' || ! echo "$b" | grep -q '❯'; then exit 8; fi` vrací pro `agy` (prompt `>`) i `codex` (prompt `›`) vždy `agent.chat.not_connected`.
   - Navíc `QUESTION` (`esc to cancel|…`) zachytí stavový řádek `agy` (`esc to cancel`) jako „otevřenou otázku“ (`exit 7`) i v situaci, kdy agent jen běží.
   - **Návrh:** přesunout detekci promptu / čekání do per-agent pravidel (data v `console_config` nebo adaptér podle `agent_id`), a v `server/core/session_log.py` (`_notify_system`, ř. 213) stejně jako v `tmux.py` odstraňovat i příponu `-wsl` při odvozování `project_id`.

3. **O(N²) kopírování paměti v `RemoteHelper._data()`** (`console_ssh.dart:163–174`):
   - Při každém příchozím SSH paketu volá `_in.toBytes()`, což zkopíruje celý dosud stažený buffer do nového `Uint8List`.
   - Při stahování 6 000 řádků historie s ANSI barvami (`historyLines = 6000`, řádově stovky KB až jednotky MB) to na Androidu generuje desítky MB zbytečných alokací a GC záseků přímo na UI vláknu.
   - **Návrh:** kontrolovat konec jen nad malým klouzavým oknem o délce `_mark.length` a `_in.takeBytes()` zavolat až jednou při shodě značky.

4. **Tlačítka panelů (`ControlSets` → `sendText()`) neruší `copyMode` tmuxu** (`console_tile.dart:1179`):
   - Na rozdíl od `_submit()`, které před vložením volá `leaveCopyMode()`, metoda `sendText()` vkládá text rovnou. Pokud člověk předtím posunul tmux do režimu kopírování, text z tlačítka panelu se spolkne a neodešle.

### P1 — Výkon historie a spolehlivost spouštění

5. **Přenos historie bez využití `#{history_size}` a s plošným přednačítáním 6 000 řádků** (`console_tile.dart`, `console_ansi.dart`):
   - `_keepNativeReady()` opakovaně na pozadí tahá 300 řádků (a napoprvé rovnou 6 000 řádků s `-e` ANSI barvami) i pro skryté záložky a v Dartu na UI vláknu parsuje/slučuje `mergeHistory()`.
   - Na vlastní `laborator-agy` (517 řádků, šířka mobilu 47 sloupců) trvalo lokálně `tmux display-message -p '#{history_size}|#{pane_height}'` 7,1 ms (16 B) a `capture-pane -p -J -e -S -6000` 5,3 ms (23,5 KB); u 6 000 řádků jde přes SSH už o stovky KB až >1 MB na jednu session.
   - **Návrh:** nejdřív načítat jen menší okno (např. posledních 400–600 řádků) a starší historii **stránkovat na vyžádání** při doscrollování nahoru přes přesný rozsah `capture-pane -S -<od> -E -<do>` podle `#{history_size}`; případně pro velké bloky přes SSH zvážit kompresi nebo přesun `stripAnsi`/`mergeHistory` mimo UI vlákno (`compute`).

6. **Souběh `tmux new -d && tmux send-keys` při startu agenta** (`console_ssh.dart:325`):
   - Při pomalejším startu `.bashrc` na Linuxu se může stát, že `send-keys` dopadne dřív, než je shell připravený. Na Linuxu stojí za zvážení spouštění přes obal `bash -lic '<cmd>; exec bash -i'` (při zachování toho, že po chybě agenta zůstane otevřený shell ve složce projektu).

---

## 3. Zlepšení z pohledu Laboratoře a práce s více agenty (P1–P2)

7. **Režim „Jen sledovat“ (read-only) a ochrana před soubojem rozlišení dvou zařízení (P1):**
   - Při souběžném připojení počítače a mobilu (nebo dvou oken) ke stejné tmux session se tmux ve výchozím `window-size smallest` přeměří na užší displej, čímž vyvolá překreslování TUI a zdvojené řádky v historii.
   - Pro dohled nad dávkami pracantů a běžícími experimenty Laboratoře hodně pomůže přepínač **„Jen sledovat“** (nepřepisuje velikost PTY / `attach -r` nebo náhled z `capture-pane`, zablokuje nechtěné odeslání kláves) a na Linuxu prověřit `tmux set -t <session> window-size latest`.

8. **Vyhledávání v historii a skoky mezi zprávami / chybami (P1):**
   - V 6 000 řádcích výstupu agenta je ruční listování pomalé. Jednoduché pole „Hledat v historii“ a tlačítka „předchozí dotaz / chyba“ v nativním i textovém náhledu výrazně zrychlí kontrolu běhů.

9. **Lehká telemetrie latence přímo v konzoli — kotva místo pocitu (P2):**
   - Přidat do detailu / menu konzole reálně naměřené hodnoty z aktuálního spojení: vybraná šifra (`chacha20` vs `aes-gcm`), čas navázání spojení (ms), poslední RTT pingu (ms), čas a velikost posledního stažení historie (ms, KB). Umožní snadno ověřit dopad každé další optimalizace na reálném telefonu i přes mobilní data.

10. **Rychlý přepínač sessions napříč stroji (P2):**
    - `ConsolePage` dnes drží záložky jen jednoho stroje (`widget.machine`). Při práci na ThinkCentru + minipc + Pi by rychlý přepínač v horní liště (otevřené/držené sessions napříč stroji z `ConsolePool` a `SessionFacts`) ušetřil přepínání přes hlavní přehled.

11. **Postupné rozdělení `console_tile.dart` (2 950 řádků) (P2):**
    - Soubor dnes míchá životní cyklus SSH a reconnectu, správu záložek a historie, detekci gest/výběru, lišty kláves, panel dokumentů i přepínání na rozhovor. Oddělení vrstvy stavu/historie od UI zjednoduší testy a sníží riziko regresí při dalších úpravách gest.

---

## 4. Srovnání s `oko/docs/NAVRH_KONZOLE.md`

*Přečteno až po dokončení sekcí 1–3.*

- **Plná shoda:**
  - držet spojení na pozadí (`ConsolePool`) je zásadní — ušetří opakovaný SSH handshake;
  - nestavět vlastní protokol jako mosh ani lokální hádání kláves (latence klávesy je už na limitu sítě);
  - rychlá šifra ChaCha20 (s pojistkou `strictKex` proti Terrapin na starším OpenSSH), `pipelineChannelRequests` a přímý `attach` na Linuxu — Domov už tyto body 1–3 z OKO zapracoval (`301f658`).
- **Co náš pohled doplňuje nad rámec OKO:**
  - OKO cíleně měřilo **dopravní vrstvu SSH** (a výslovně uvedlo, že neměřilo vykreslování v appce, Android ani chování konkrétních agentů).
  - Náš rozbor navazuje o vrstvu výš — na **aplikační vrstvu v appce, práci s `tmux` historií a chování ne-Claude agentů (`agy`, `codex`)**: odhalil konkrétní chyby `inputBox()` a `type_message()` u `agy`, O(N²) kopírování v `RemoteHelper._data()`, chybějící `leaveCopyMode()` u `sendText()`, a ergonomii pro souběžnou práci více agentů (read-only sledování bez resize souboje, vyhledávání v historii, telemetrie v appce).

---

## 5. Co bylo a nebylo ověřeno

- **Ověřeno:** čtení aktuálního kódu Domova (`745276d`), živé chování `agy` v `tmux` (`=laborator-agy:`, zachycení třetí vodorovné čáry s daemonem a promptu `>`), lokální časy a velikosti `display-message` a `capture-pane` na `laborator-agy`.
- **Neověřeno:** měření přímo na Android telefonu, chování `psmux` na Windows a chování na Dellu (Dell jsme podle pokynu nezatěžovali).

---

## 6. Výběr (tři změny, které má Domov udělat první)

*Doplněno k zadání `M-30ffa56a6e15` po přečtení `oko/docs/NAVRH_KONZOLE.md` (0.1.1) a `adel-4x/docs/NAVRH_KONZOLE.md` (0.1.1); kontrola Domova na NAS `66f5b226` (oprava odesílání do správné záložky `9338e279` už je hotová, znovu ji nenavrhujeme).*

1. **Jednotné rozpoznání vstupního pole pro všechny tři agenty (`claude`, `codex`, `agy`) v `inputBox()` i `tmux.py` (`type_message`)**
   - **Proč první:** Dnes je nehybný spodek u `agy` rozbitý třetí čárou běžícího daemona, `type_message()` kvůli `❯` úplně odmítá `agy` i `codex`, a jak ukázal Codex, samotný znak `›` u něj svítí i při práci. Bez této opravy nefunguje spolehlivě ani konzole, ani chat pro dva ze tří agentů.
   - **Jak poznat, že pomohla:** Unit testy `inputBox`/`cutAtInputBox` projdou na reálných snímcích všech tří agentů (včetně třetí čáry daemona u `agy`) a testy `type_message()` projdou do volného pole každého agenta, zatímco vždy odmítnou běžící shell, pracující session i otevřený dialog.

2. **Při obnově a odesílání hlídat totožnost relace i panelu (`pane_id`) + zrušit `copyMode` i v `sendText()`**
   - **Proč druhá:** Jde o bezpečnost vstupu. Codex v izolovaném tmuxu 3.4 odhalil, že i uvnitř stejné relace `$0` se cíl `=session:` po otevření dalšího okna přesměruje z `%0` na `%1`, a po pádu spojení mezi vložením a Enterem (150 ms) hrozí zápis do cizího kanálu. Současně tlačítka `ControlSets` (`sendText`) dnes neruší `copyMode`.
   - **Jak poznat, že pomohla:** Test výměny kanálu v okně 150 ms (0 bajtů do nového kanálu, zachovaný koncept), test přepnutí tmux okna (zápis cílí na konkrétní `pane_id`, nikam jinam nedojde) a test `sendText()` při aktivním `copyMode`.

3. **Opravit O(N²) kopírování v `RemoteHelper._data()` (`console_ssh.dart`) a přidat lehkou telemetrii do konzole**
   - **Proč třetí:** Malý zásah v jedné metodě odstraní desítky MB zbytečných alokací na UI vláknu při stahování 6 000 řádků historie, a jednoduché měření v appce (šifra, RTT pingu, čas a bajty stažení historie) dodá tvrdou kotvu na reálném telefonu před dalšími úpravami historie.
   - **Jak poznat, že pomohla:** Unit test `RemoteHelper` včetně rozdělení značky `\x1e<id>\x1e` přes dva pakety projde shodným výstupem, a měření na telefonu ukáže nižší čas i alokace pro 6 000 řádků.

**S čím v cizích návrzích nesouhlasím / výhrady:**
- **OKO:** Z měření na ThinkCentru nejde uzavřít, že „psaní na telefonu už nejde zrychlit“ — OKO měřilo jen síť/SSH, nikoli cestu od dotyku v UI a vykreslení na slabším telefonu (shoda s Codexem).
- **Codex:** Náhodný identifikátor v názvu tmux session bych nepřidávala (rozbil by přehlednost i mapování `<projekt>-<agent>`); pro rozlišení nové relace a panelu stačí `#{session_id}` + `#{pane_id}` + `#{pane_pid}` (příp. tmux volba `@domov_id`). Naopak přijímám Codexovu výhradu k mému dřívějšímu nápadu stránkovat historii podle `#{history_size}` — při souběžném výpisu se indexy posouvají, takže nejdřív opravit `RemoteHelper._data()` a ověřit kotvení řádků.

**Co všem třem uniklo (krátký doplněk):**
- Souběžný pohled na tutéž tmux session ze dvou zařízení najednou (mobil + PC/tablet) bez `window-size latest` nebo read-only náhledu způsobuje přeměřování PTY na užší šířku a zdvojování řádků v historii.

