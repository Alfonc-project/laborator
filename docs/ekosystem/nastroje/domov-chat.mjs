#!/usr/bin/env node
// Chat s agenty v Domov Admin (A1, Adam 2026-12-26): hook, který posílá zprávy session a přináší odpovědi z appky.
//
//   node domov-chat.mjs hook [--agent claude]      # UserPromptSubmit, PostToolUse, Stop, SessionEnd, PermissionRequest
//   Codex totéž bez SessionEnd, Antigravity PreInvocation, Stop, PreToolUse. Zapnutí v projektu: docs/postupy/23-chat-v-projektu.md
//
// Posílá jen to, co agent nebo člověk napsal; příkazy, jejich výpisy ani přemýšlení ne. Text se bere ze záznamu session
// od místa, kde se skončilo minule (`~/.config/domov/chat/`). Zpět přijdou zprávy, které Adam napsal v appce.
// `PermissionRequest` čeká na rozhodnutí v appce; dotaz v konzoli běží zároveň a platí, co přijde dřív.
// Nikdy nezdrží ani neshodí agenta: když server neodpovídá, hook se na chvíli odmlčí. Mimo tmux nedělá nic.
import { createHash } from "node:crypto";
import { closeSync, existsSync, fstatSync, mkdirSync, openSync, readFileSync, readSync, rmSync, statSync, writeFileSync } from "node:fs";
import { request } from "node:https";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { DIR, readStdin, send, setup, tmuxSession } from "./domov-upozorni.mjs";

const FIRST_BYTES = 300_000;   // z rozběhnuté session se napoprvé vezme jen konec záznamu
const MAX_MESSAGES = 40;       // zpráv v jednom požadavku
const STEP_BATCHES = 3;        // po kroku nejvýš tolik požadavků, zbytek doběhne příště nebo na konci
const KEEP_SEEN = 300;
const TIMEOUT_MS = 2500;       // PostToolUse běží po každém kroku, musí být rychlý
const PAUSE_MS = { down: 60_000, refused: 600_000 };
// Jak dlouho čekat na rozhodnutí z appky. Claude Code ukáže dotaz v konzoli hned a odpovědět jde na obou místech (hook smí
// 600 s). Codex ho v konzoli ukáže, až když hook skončí (ověřeno 2026-12-26, 0.179): dlouhé čekání by zdrželo člověka u stroje.
const ASK_S = { codex: 60, agy: 60 };
const ASK_MAX_S = 590;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const EVENTS = { UserPromptSubmit: "prompt", PostToolUse: "step", Stop: "stop", SessionEnd: "end" };

// --- záznam session Claude Code --------------------------------------------------------------------------

const textOf = (content) => (typeof content === "string" ? content
  : (content || []).filter((c) => c.type === "text").map((c) => c.text).join("\n")).trim();

// Řádek záznamu → zpráva, nebo null (příkazy, výpisy, přemýšlení, podřízení agenti, souhrny).
export function claudeMessage(rec) {
  if (rec.isSidechain || rec.isMeta || rec.isCompactSummary || !rec.uuid) return null;
  const turn = typeof rec.promptId === "string" ? rec.promptId.slice(0, 64) : null;
  if (rec.type === "assistant") {
    const text = textOf(rec.message?.content);
    return text ? { uid: rec.uuid, author: "agent", phase: "step", text, turn_id: turn } : null;
  }
  if (rec.type === "user" && rec.origin?.kind === "human") {
    const text = textOf(rec.message?.content);
    return text ? { uid: rec.uuid, author: "human", text, turn_id: turn } : null;
  }
  // Napsané, zatímco agent pracoval.
  if (rec.type === "attachment" && rec.attachment?.type === "queued_command" && rec.attachment.origin?.kind === "human") {
    const text = textOf(rec.attachment.prompt);
    return text ? { uid: rec.uuid, author: "human", text, turn_id: turn } : null;
  }
  return null;
}

// Řádek záznamu Codexu (`~/.codex/sessions/…jsonl`). Závěr označí až událost Stop, stejně jako u Claude Code.
export function codexMessage(rec) {
  if (rec.type !== "event_msg" || rec.payload?.type !== "item_completed") return null;
  const { item, turn_id: turn } = rec.payload;
  const author = { AgentMessage: "agent", UserMessage: "human" }[item?.type];
  const text = (item?.content || []).filter((c) => /^text$/i.test(c.type)).map((c) => c.text).join("\n").trim();
  if (!author || !text || !item.id) return null;
  return { uid: item.id, author, ...(author === "agent" ? { phase: "step" } : {}), text, turn_id: turn?.slice(0, 64) ?? null };
}

// Řádek záznamu Antigravity (`~/.gemini/antigravity-cli/brain/<rozhovor>/…/transcript.jsonl`). Rozdělaný krok (RUNNING) se po
// dokončení na místě přepíše, proto se k němu čtení vrací (`readNew`). Co vložil hook (SYSTEM_SDK),
// není slovo člověka u konzole a v appce už je.
export function agyMessage(rec) {
  if (rec.status !== "DONE" || typeof rec.content !== "string") return null;
  const uid = `agy-${rec.created_at}-${rec.step_index}`;
  const cut = rec.truncated_fields?.includes("content") ? { cut: rec.step_index } : {};
  if (rec.source === "MODEL" && rec.type === "PLANNER_RESPONSE" && rec.content.trim()) {
    return { uid, author: "agent", phase: "step", text: rec.content.trim(), turn_id: null, ...cut };
  }
  if (rec.source === "USER_EXPLICIT" && rec.type === "USER_INPUT") {
    const text = (/<USER_REQUEST>\n?([\s\S]*?)\n?<\/USER_REQUEST>/.exec(rec.content)?.[1] ?? rec.content).trim();
    return text ? { uid, author: "human", text, turn_id: null, ...cut } : null;
  }
  return null;
}

// Antigravity pojmenovává události jinak: PreInvocation je před každým dotazem na model, první v kole = člověk něco napsal.
function agyEvent(raw) {
  const e = { cwd: raw.cwd, session_id: raw.conversationId, transcript_path: raw.transcriptPath,
    agent_id: raw.rootConversationId && raw.rootConversationId !== raw.conversationId ? raw.conversationId : undefined };
  if (raw.hookEventName === "PreInvocation") e.hook_event_name = raw.invocationNum ? "PostToolUse" : "UserPromptSubmit";
  else if (raw.hookEventName === "Stop") {
    e.hook_event_name = "Stop";
    e.canceled = raw.terminationReason === "USER_CANCELED";
    // Závěrečnou zprávu událost nenese, je to poslední zpráva v záznamu.
    if (!e.canceled && existsSync(raw.transcriptPath ?? "")) {
      const last = readNew(raw.transcriptPath, null, agyMessage).messages.findLast((m) => m.author === "agent");
      e.last_assistant_message = last && complete(raw.transcriptPath, [last])[0].text;
    }
  } else if (raw.hookEventName === "PreToolUse") {
    e.hook_event_name = "PermissionRequest";
    Object.assign(e, agyTool(raw.toolCall ?? {}));
  }
  return e;
}

// Nástroj Antigravity pod jmény, podle kterých server pozná nevratné (`config/agent_requests.json`). Jiný = celý vstup, nevratné.
function agyTool({ name, args = {} }) {
  if (name === "run_command") return { tool_name: "Bash", tool_input: { command: args.CommandLine } };
  if (name === "edit_file") return { tool_name: "Edit", tool_input: { file_path: args.Path, old_string: args.Target, new_string: args.Replacement } };
  if (name === "write_file") return { tool_name: "Write", tool_input: { file_path: args.Path, content: args.Content } };
  return { tool_name: name ?? "?", tool_input: args };
}

// Dlouhý text je v záznamu zkrácený (`truncated_fields`), celý leží vedle v transcript_full.jsonl.
function complete(path, messages) {
  const cut = new Map(messages.filter((m) => m.cut != null).map((m) => [m.cut, m]));
  const full = join(dirname(path), "transcript_full.jsonl");
  if (cut.size && existsSync(full)) {
    for (const line of readFileSync(full, "utf8").split("\n")) {
      try {
        const rec = JSON.parse(line), m = cut.get(rec.step_index), whole = m && agyMessage(rec);
        if (whole) m.text = whole.text;
      } catch { /* nedopsaný řádek */ }
    }
  }
  for (const m of messages) delete m.cut;
  return messages;
}

// Rozhraní agenta = jeden překladač: řádek jeho záznamu → { uid, author: "agent"|"human", phase, text, turn_id } nebo null.
// `uid` musí být stálé, podle něj server pozná zprávu, kterou už má. Agent bez překladače chat nemá.
export const PARSERS = { claude: claudeMessage, codex: codexMessage, agy: agyMessage };

// Nové celé řádky od `offset`; nedopsaný poslední řádek počká na příště. `ends[i]` = kam se posunout, až server vezme zprávu
// i. Před rozdělaný krok Antigravity se neposune nikdy, dokud se nepřepíše na hotový (nebo zůstane daleko vzadu).
export function readNew(path, offset, parse) {
  const fd = openSync(path, "r");
  try {
    const size = fstatSync(fd).size;
    let from = offset == null || offset > size ? Math.max(0, size - FIRST_BYTES) : offset;
    const cut = from > 0 && from !== offset;  // začátek uprostřed řádku
    const buf = Buffer.alloc(size - from);
    const got = readSync(fd, buf, 0, buf.length, from);
    const end = buf.lastIndexOf(10, got - 1) + 1;
    if (end <= 0) return { messages: [], ends: [], offset: offset ?? from };
    const start = cut ? buf.indexOf(10) + 1 : 0;
    const messages = [], ends = [];
    let hold = Infinity;
    for (let at = start; at < end;) {
      const next = buf.indexOf(10, at) + 1;
      const line = buf.toString("utf8", at, next);
      if (line.trim()) {
        try {
          const rec = JSON.parse(line);
          if (parse === agyMessage && rec.status === "RUNNING" && end - at < FIRST_BYTES) hold = Math.min(hold, from + at);
          const m = parse(rec);
          if (m) { messages.push(m); ends.push(Math.min(hold, from + next)); }
        } catch { /* poškozený řádek záznamu se přeskočí */ }
      }
      at = next;
    }
    const keep = offset == null ? -MAX_MESSAGES : 0;  // napoprvé jen konec, potom všechno
    return { messages: messages.slice(keep), ends: ends.slice(keep), offset: Math.min(hold, from + end) };
  } finally {
    closeSync(fd);
  }
}

// --- stav mezi událostmi ---------------------------------------------------------------------------------

const stateDir = () => join(DIR, "chat");
const stateFile = (key, kind) => join(stateDir(), `${createHash("sha256").update(key).digest("hex").slice(0, 16)}.${kind}`);
const load = (file) => { try { return JSON.parse(readFileSync(file, "utf8")); } catch { return {}; } };
const save = (file, data) => { mkdirSync(stateDir(), { recursive: true }); writeFileSync(file, JSON.stringify(data)); };

// --- server ----------------------------------------------------------------------------------------------

function call(server, method, path, body, { token, ca }, timeout) {
  return new Promise((resolve, reject) => {
    const data = body == null ? null : Buffer.from(JSON.stringify(body));
    const req = request(new URL(path, server), { method, ca, timeout,
      headers: { Authorization: `Bearer ${token}`, ...(data ? { "Content-Type": "application/json", "Content-Length": data.length } : {}) },
    }, (res) => {
      let text = "";
      res.on("data", (c) => (text += c));
      res.on("end", () => (res.statusCode === 200 ? resolve(JSON.parse(text))
        : reject(Object.assign(new Error(`${res.statusCode} ${text.slice(0, 200)}`), { status: res.statusCode }))));
    });
    req.on("timeout", () => req.destroy(new Error("timeout")));
    req.on("error", reject);
    if (data) req.write(data);
    req.end();
  });
}

// LAN první, pak Tailscale; adresa, která odpověděla, je příště první. Nedostupný server = chvíli ticho.
async function talk(method, path, body, { timeout = TIMEOUT_MS, force = false } = {}) {
  const pauseFile = join(stateDir(), "pauza.json");
  const pause = load(pauseFile);
  if (!force && pause.until > Date.now()) return null;
  const cfg = setup();
  const servers = [...cfg.servers].sort((a, b) => (b === pause.server) - (a === pause.server));
  let last;
  for (const server of servers) {
    try {
      const out = await call(server, method, path, body, cfg, timeout);
      if (pause.server !== server || pause.until) save(pauseFile, { server });
      return out;
    } catch (err) {
      last = err;
      if (err.status >= 400 && err.status < 500) break;
    }
  }
  // 4xx: server chat nezná nebo ho stroji nedovolí; 422 je chyba jen téhle zprávy, kvůli ní se nemlčí.
  if (!force && last.status !== 422) {
    save(pauseFile, { ...pause, until: Date.now() + (last.status >= 400 && last.status < 500 ? PAUSE_MS.refused : PAUSE_MS.down) });
  }
  throw last;
}

// --- události --------------------------------------------------------------------------------------------

function base(event, agent, session) {
  return { tmux_session: session, agent_id: agent, ...(event.cwd ? { cwd: event.cwd } : {}) };
}

// Pošle nové zprávy a stav; vrátí zprávy z appky.
export async function sync(event, agent, session, kind) {
  const path = event.transcript_path;
  const file = stateFile(path || session, "json");
  const state = load(file);
  let messages = [], offset = state.offset ?? null, lastText = null;
  const ends = new Map();
  // Antigravity: za rozdělaným krokem se čte znovu, co už odešlo, se vynechá.
  const seen = new Set(state.seen);
  const final = kind === "stop" ? (event.last_assistant_message || "").trim() : "";
  // Závěrečná zpráva bývá v záznamu o chvilku později než událost Stop.
  for (let i = 0; i < 5 && path && existsSync(path); i++) {
    const got = readNew(path, offset, PARSERS[agent]);
    offset = got.offset;
    got.messages.forEach((m, n) => {
      if (seen.has(m.uid)) return;
      seen.add(m.uid);
      ends.set(m, got.ends[n]);
      messages.push(m);
    });
    lastText = messages.findLast((m) => m.author === "agent");
    if (!final || lastText?.text === final || state.lastText === hash(final)) break;
    await wait(200);
  }
  if (agent === "agy" && path) complete(path, messages);
  // Závěr poslaný minule bez záznamu se podruhé nepošle.
  if (state.early) messages = messages.filter((m) => !(m.author === "agent" && hash(m.text) === state.early));
  let early = messages.length ? null : state.early ?? null;
  if (final) {
    lastText = messages.findLast((m) => m.author === "agent");
    if (lastText?.text === final) lastText.phase = "final";
    else if (state.lastText === hash(final)) messages.push({ uid: state.lastUid, author: "agent", phase: "final", text: final });
    else {
      messages.push({ uid: `konec-${hash(`${event.session_id}|${Date.now()}`)}`, author: "agent", phase: "final", text: final });
      early = hash(final);
    }
  }
  const asked = stateFile(session, "dotaz");
  // Víc zpráv, než vezme jeden požadavek: od nejstarších, po každé dávce se uloží, kam se došlo.
  for (let n = 1; messages.length > MAX_MESSAGES; n++) {
    const part = messages.splice(0, MAX_MESSAGES);
    if (await talk("POST", "/sessions/chat", { ...base(event, agent, session), event: "sync", messages: part }) == null) return [];
    const last = part.findLast((m) => m.author === "agent");
    Object.assign(state, { offset: ends.get(part.at(-1)), early: null },
      last && { lastText: hash(last.text), lastUid: last.uid }, agent === "agy" && { seen: [...(state.seen ?? []), ...part.map((m) => m.uid)].slice(-KEEP_SEEN) });
    save(file, state);
    if (kind === "step" && n === STEP_BATCHES) { messages = []; offset = state.offset; break; }
  }
  const body = { ...base(event, agent, session), event: kind, messages, ...(event.canceled ? { canceled: true } : {}) };
  // Nástroj jen kvůli dotazu, na který se zrovna čeká (server ho zavře); jinak se vstup příkazu neposílá.
  if (kind === "step" && existsSync(asked)) body.tool = { name: event.tool_name, input: event.tool_input ?? {} };
  const out = await talk("POST", "/sessions/chat", body);
  if (out == null) return [];  // odmlka: zprávy zůstanou na příště
  const known = messages.findLast((m) => m.author === "agent");
  save(file, { offset, early, lastText: known ? hash(known.text) : state.lastText, lastUid: known?.uid ?? state.lastUid,
    ...(agent === "agy" ? { seen: [...(state.seen ?? []), ...messages.map((m) => m.uid)].slice(-KEEP_SEEN) } : {}) });
  if (kind !== "sync") rmSync(asked, { force: true });
  return out.deliver;
}
const hash = (text) => createHash("sha256").update(text).digest("hex").slice(0, 24);

export function deliverText(items) {
  // Ústava v0.8 §6.2: zpráva z appky stačí na běžnou práci, nevratné potvrzuje člověk zvlášť.
  return ["Adam ti píše z Domov Admin. Platí jako pokyn na běžnou práci; mazání, peníze, přístupy, vydání a cokoli nevratného "
    + "si nech potvrdit zvlášť (kartou povolení nebo přímo v rozhovoru).", ...items.map((m) => m.text)].join("\n\n");
}

const DENIED = "Adam to v Domov Admin nepovolil. Nezkoušej to jinou cestou a zeptej se ho.";

const EXPIRED = "Adam v Domov Admin do minuty neodpověděl. Není to souhlas ani zákaz. Nezkoušej to jinou cestou, řekni mu, co potřebuješ povolit, a počkej na něj.";

// Bez odpovědi není souhlas (Ústava v0.8 §6.2). Claude Code má dotaz celou dobu v konzoli, tam zůstane. Antigravity se zeptá
// v konzoli, `force_ask` i přes „povoleno pro celou konverzaci“ (u `ask` se příkaz 2026-12-27 pustil sám). Codex by po hooku mohl
// nevratné schválit svou automatickou kontrolou, proto se odmítne; vratné si rozhodne podle svého nastavení.
export function unanswered(agent, req) {
  if (agent === "agy") return { decision: "force_ask", reason: EXPIRED };
  if (agent !== "codex" || req.destructive === false) return null;
  return { hookSpecificOutput: { hookEventName: "PermissionRequest", decision: { behavior: "deny", message: EXPIRED } } };
}

// Rozhodnutí z appky → odpověď hooku; null = rozhoduje se v konzoli.
export function decision(req, input) {
  if (req.status !== "answered") return null;
  let out;
  if (req.kind === "choice") {
    const label = req.options.find((o) => o.id === req.answer)?.label ?? req.answer;
    out = { behavior: "allow", updatedInput: { ...input, answers: { [input.questions[0].question]: label } } };
  } else if (req.answer === "allow") out = { behavior: "allow" };
  else out = { behavior: "deny", message: DENIED };
  return { hookSpecificOutput: { hookEventName: "PermissionRequest", decision: out } };
}

async function permission(event, agent, session) {
  // Antigravity se ptá před každým nástrojem: server hned řekne, jestli má smysl čekat (`skipped`).
  const preview = agent === "agy";
  if (!preview) await sync(event, agent, session, "sync");
  const tool = { name: event.tool_name, input: event.tool_input ?? {} };
  const askS = ASK_S[agent] ?? ASK_MAX_S;
  let req = await talk("POST", "/sessions/request", { ...base(event, agent, session), tool, wait_s: askS,
    ...(preview ? { preview } : {}) });
  if (req == null || req.status === "skipped") return null;
  // Codex nemá událost „čeká na schválení“, telefon by nezazvonil.
  if (agent === "codex") {
    await send({ tmux_session: session, agent_id: agent, cwd: event.cwd, source: agent, kind: "approval",
      title: "Čeká na schválení", body: event.tool_input?.description ?? null }).catch(() => {});
  }
  if (!preview) save(stateFile(session, "dotaz"), { id: req.id });
  const end = Date.now() + askS * 1000;
  while (req.status === "pending" && Date.now() < end) {
    try {
      req = await talk("GET", `/sessions/request/${req.id}/wait`, null, { timeout: Math.min(35_000, Math.max(1000, end - Date.now() + 1000)), force: true });
    } catch (err) {
      if (err.status >= 400 && err.status < 500) break;  // dotaz už server nezná = bez odpovědi
      if (Date.now() < end) await wait(3000);  // výpadek sítě: čeká se dál, konzole mezitím odpovědět může
    }
  }
  if (req.status !== "answered") return unanswered(agent, req);
  if (preview) {
    return req.answer === "allow" ? { decision: "allow" } : { decision: "deny", reason: DENIED };
  }
  return decision(req, tool.input);
}

export async function handle(raw, agent, session) {
  const event = agent === "agy" ? agyEvent(raw) : raw;
  const name = event.hook_event_name;
  if (name === "PermissionRequest" && !(agent === "agy" && event.agent_id)) return permission(event, agent, session);
  const kind = EVENTS[name];
  if (!kind || event.agent_id) return null;  // podřízený agent se do rozhovoru neplete
  const items = await sync(event, agent, session, kind);
  if (!items.length) return null;
  const text = deliverText(items);
  if (agent === "agy") return name === "Stop" ? { decision: "continue", reason: text } : { injectSteps: [{ userMessage: text }] };
  return name === "Stop" ? { decision: "block", reason: text } : { hookSpecificOutput: { hookEventName: name, additionalContext: text } };
}

async function main() {
  const i = process.argv.indexOf("--agent");
  const agent = i > 0 ? process.argv[i + 1] : "claude";
  try {
    const event = JSON.parse((await readStdin()) || "{}");
    const session = tmuxSession();
    if (!session || !PARSERS[agent] || !existsSync(join(DIR, "session-token"))) return;
    const out = await handle(event, agent, session);
    if (out) console.log(JSON.stringify(out));
  } catch (err) {
    console.error(`domov-chat: ${err.message}`);  // nikdy neshodit agenta
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
