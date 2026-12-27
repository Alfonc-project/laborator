---
type: document
schema_version: 1
kind: navrh
project: laborator
version: 0.1.0
updated: 2026-12-27
status: active
superseded_by: null
ustava: 0.8.0
tags: [chat, domov, antigravity, agy, hooks, laborator]
---

# Návrh chatu z Domov Admin pro Antigravity (`agy`) v Linuxu

*Část A zadání `M-30ffa56a6e15` (`knihovna/ekosystem/CHAT_A_KONZOLE_ZADANI.md`, Adam 2026-12-27). Čten aktuální kód Domova na NAS (`66f5b226`: `scripts/domov-chat.mjs`, `domov-chat.test.mjs`, `server/core/agent_chat.py`, `tmux.py`, `config/agent_requests.json`) a dokumentace hooků `agy` (`agy-customizations/docs/hooks.md`). Zkoušeno jen nad kopií vlastního záznamu `laborator-agy` proti lokální napodobenině HTTPS serveru v izolovaném scratchi; nic na stroji neměněno, cizí návrhy chatu nečteny.*

## 1. Zprávy ven

- **Překladač `agyMessage()` sedí na role a šum:** na našem reálném 222řádkovém záznamu vybral přesně 9 zpráv Adama (`USER_EXPLICIT`/`USER_INPUT`, vybalení `<USER_REQUEST>`) a 8 odpovědí agenta (`MODEL`/`PLANNER_RESPONSE`), bez `thinking`, `tool_calls` ani `GENERIC` výpisů. Po simulovaném obnovení téže session (`transcriptPath` beze změny) poslal `0` duplicit.
- **Dvě nalezené chyby na reálném záznamu:**
  1. **Přepis řádku `RUNNING → DONE` na místě rozbije bajtový `offset`:** v našem `transcript.jsonl` neměl žádný `step_index` duplicitu (`dups: 0`), krok se nejprve zapíše jako `RUNNING` a po dokončení se tentýž řádek na místě přepíše na delší `DONE`. Když `readNew()` uloží `offset` za řádek `RUNNING`, příští čtení skočí doprostřed přepsaného JSONu a zprávu **tiše zahodí** (reprodukováno proti napodobenině serveru: krok 11 se neodeslal vůbec). *Oprava:* pro `agy` držet poslední zpracovaný `step_index` (`status === "DONE"`) místo slepého posunu bajtového offsetu za nedokončený řádek.
  2. **Zkracování delších odpovědí v `transcript.jsonl`:** u naší odpovědi v kroku `93` měl `transcript.jsonl` `truncated_fields: ["content"]` (3 768 místo 3 934 znaků), zatímco sousední `transcript_full.jsonl` byl celý. Zároveň `FIRST_BYTES = 300_000` z 1,05 MB `transcript_full.jsonl` chytí při prvním napojení jen 4 ze 17 zpráv (z `transcript.jsonl` 8 ze 17). *Oprava:* číst `transcript.jsonl` a jen při `truncated_fields?.includes("content")` vytáhnout příslušný `step_index` z `transcript_full.jsonl`.
- *Vyzkoušeno:* běh `domov-chat.mjs` proti napodobenině HTTPS serveru nad kopií reálného `transcript.jsonl` a `transcript_full.jsonl` (včetně simulace obnovení a přepisu `RUNNING → DONE`). *Jen čteno:* zápis zpráv vložených přes `injectSteps` jako `SYSTEM_SDK` (z `domov-chat.test.mjs`, v reálném běhu bez zapnutého hooku neověřeno).

## 2. Zprávy dovnitř

- **Za běhu (když pracuji):** `agy` nemá `UserPromptSubmit`, ale `PreInvocation` běží před každým voláním modelu (`invocationNum: 0, 1, …`) a přijímá `{ "injectSteps": [{ "userMessage": "..." }] }`. Na konci kola umí `Stop` vrátit `{ "decision": "continue", "reason": "..." }`. Pozor: `domov-chat.mjs` dnes vrací `decision: "continue"` i při `terminationReason === "USER_CANCELED"` (když Adam zmáčkl `Esc`), což by zrušení přebilo — při `USER_CANCELED` ani opakovaném `continuationActive: true` nemá `Stop` práci nutit pokračovat.
- **Když stojím a čekám (`tmux.py` `type_message()`):** dnešní kontrola `grep -q '❯'` na `agy` vždy skončí `exit 8` (`agent.chat.not_connected`), protože `agy` má ASCII prompt `>`. Navíc při běžící úloze na pozadí vykreslí pod `>` ještě třetí čáru `───` s pruhem daemona a za běhu má dole `esc to cancel` (což chytá `QUESTION` jako `exit 7`).
- **Jak spolehlivě poznat volné pole `agy`:** (a) na panelu běží `agy` (ne holý `bash`/`sh`), (b) v dolních ~10 řádcích je prázdný prompt `^>[[:space:]]*$` sevřený vodorovnými čarami `───` (i když je pod ním řádek běžícího daemona), (c) dole **není** `esc to cancel`, ani text schvalovacího dialogu / výběru (`Allow`, `Deny`, `Enter to select`), a (d) poslední událost na serveru je `stop` (agent nepracuje).
- *Vyzkoušeno:* výstup `handle()` pro `PreInvocation` a `Stop` (`USER_CANCELED`) proti napodobenině serveru; živý `tmux capture-pane` naší session `laborator-agy` za běhu. *Jen čteno:* přesný vzhled prázdného klidového řádku a dialogu povolení `agy` v klidu (mimo běh našeho příkazu), `server/core/tmux.py`.

## 3. Povolování

- **`agy` nemá událost `PermissionRequest`** — podporuje jen `PreToolUse` (spouští se synchronně před **každým** nástrojem, výchozí timeout 30 s, striktní protojson výstup `{ "decision": "allow" | "deny" | "ask" | "force_ask", "reason": "..." }`). V `domov-chat.mjs` dnes `PreToolUse` pro `agy` vrací `null` (povolování přes appku nefunguje vůbec).
- **Co lze poslat do appky:** volání `run_command`, `write_file` a `edit_file` (přes `matcher` v `hooks.json`, aby čtecí nástroje `read_file` nezdržovaly). Serverová `Safety.destructive()` (`config/agent_requests.json`) však dnes zná jen názvy Claude (`Bash`/`command`, `Edit`/`file_path`), ne `agy` (`run_command`/`CommandLine`, `edit_file`/`Path`), takže by vše vyhodnotila jako nevratné — stačí mapování názvů nástrojů a parametrů.
- **Co do appky přes `PreToolUse` nejde:** `ask_question` (výběr z možností) — `PreToolUse` v `agy` umí jen `overwrite` vstupu, ne dodat odpověď uživatele jako `updatedInput` v Claude Code. Otázky proto zůstanou v konzoli nebo jako běžná textová odpověď v chatu.
- **Čekací doba:** protože `PreToolUse` blokuje zobrazení dialogu v konzoli (stejně jako u Codexu), smí hook čekat nejvýš **45–60 s** (`timeout: 65` v `hooks.json`); po vypršení vrátí `{ "decision": "ask" }` a dotaz se ukáže v konzoli.
- *Vyzkoušeno:* `handle()` pro `PreToolUse` v `domov-chat.mjs` (vrací `null`). *Jen čteno:* kontrakt `PreToolUse` v `hooks.md`, `server/core/agent_chat.py` a `config/agent_requests.json`.

## 4. Zapnutí, vypnutí a diagnostika

- **Soubor v projektu:** `.agents/hooks.json` (ne `.claude/settings.json`). `agy` spouští příkaz hooku s pracovním adresářem `.agents/`, takže cesta ke skriptu musí být relativní k ní (např. `node ../docs/ekosystem/nastroje/domov-chat.mjs hook --agent agy`, jakmile skript vyjde ve vývěsce).
- **Jednorázové potvrzení Adama:** vydání tokenu stroje (`~/.config/domov/session-token` — na ThinkCentru už 27. 12. vydaný) a schválení přidání záznamu `"domov-chat"` do `.agents/hooks.json` v projektu.
- **Vypnutí:** přepnout `"enabled": false` u `"domov-chat"` v `.agents/hooks.json` (nativní volba `agy`), nebo odebrat token / spustit session mimo `tmux`.
- **Jak poznat, že chat neběží:** v Domov Admin zůstává `messages.empty` nebo starý stav `state`; na stroji chybí `~/.config/domov/session-token` nebo existuje `~/.config/domov/chat/pauza.json` (chyby hooku v `agy` failují otevřeně a zapíší se jen do logu CLI).
- *Jen čteno:* `agy-customizations/SKILL.md`, `docs/hooks.md`, `domov-chat.mjs` (`main`, `talk`). *Vyzkoušeno:* izolovaný běh `domov-chat.mjs` s prázdnou/falešnou složkou `~/.config/domov`.

## 5. Co by mi vyhovovalo jinak (nejmenší změny)

1. **Sledovat `step_index` místo bajtového `offsetu` pro `agy`** (opraví ztrátu zpráv při přepisu `RUNNING → DONE`) a při `truncated_fields: ["content"]` dočíst plný text z `transcript_full.jsonl`.
2. **Respektovat `terminationReason === "USER_CANCELED"` a `continuationActive`** ve `Stop` hooku `agy`, aby zpráva z appky nepřerušila Adamovo `Esc` ani nezacyklila ukončení.
3. **V `PreToolUse` posílat do appky jen zápisové/příkazové nástroje** (`run_command|write_file|edit_file`), po 60 s vrátit `{"decision":"ask"}` a předem v hooku sjednotit názvy nástrojů/parametrů do jednoho tvaru pro `Safety`.
4. **Bezpečnostní hranice:** text z `injectSteps` / `type_message` je pokyn jen na běžnou práci; nevratné akce, peníze, přístupy a vydání jdou vždy přes kartu povolení (`destructive: true` + otisk) nebo přímé potvrzení v rozhovoru (Ústava v0.8 §6.2), tajemství do chatu nepatří.
- *Vyzkoušeno:* body 1–2 reprodukovány proti napodobenině serveru. *Jen čteno:* bod 3 (`hooks.md`, `agent_chat.py`).

## 6. Co musí být společné vs. zvlášť

- **Společné (jeden hook `domov-chat.mjs`, jedny tvary `agent_message` v1 / `agent_request` v1, jeden server):** fronta a doručení zpráv, deduplikace podle stálého `uid`, pauza při výpadku serveru (`pauza.json`), bezpečnostní pravidla `Safety` (`config/agent_requests.json`), dlouhé dotazování `/sessions/request/<id>/wait`.
- **Rozdíl jen v datech / nastavení:** soubor hooku projektu (`.claude/settings.json` vs `.agents/hooks.json`), profil vstupního pole v `tmux.py` podle `agent_id` (`❯` / `›` / `>`), limit čekání `ASK_S` a tabulka mapování názvů nástrojů a argumentů na společný tvar `Safety` (`run_command.CommandLine → Bash.command`, `edit_file.Path → Edit.file_path`).
- **Vyžaduje malý adaptér v `domov-chat.mjs`:** čtečka záznamu (`agyMessage` se sledováním `step_index` a dočtením zkráceného `content`) a překlad vstupu/výstupu hooku (`PreInvocation`/`PreToolUse`/`Stop` v striktním protojson tvaru `agy`).
- *Vyzkoušeno:* `agyEvent`/`agyMessage` v `domov-chat.mjs`. *Jen čteno:* `claudeMessage`, `codexMessage`, `agent_chat.py`.
