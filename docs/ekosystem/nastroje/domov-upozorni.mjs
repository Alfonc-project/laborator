#!/usr/bin/env node
// Upozornění ze session agenta do Domov Admin (krok Sessions R2, ADR 0032, `session_notice` v1).
//
// Posílá na admin Domova (jen LAN a Tailscale) servisním účtem stroje. Stroj server pozná z tokenu, projekt ze složky
// session podle registru projektů Knihovny, tmux session si skript zjistí sám. Nikdy nezdrží ani neshodí agenta:
// chyba = jeden řádek na stderr a konec s kódem 0 (v hooku), časový limit 5 s na adresu.
//
// Použití:
//   node domov-upozorni.mjs posli --druh done|waiting|approval|error|message|started --titulek "…" [--text "…"]
//                                [--projekt domov] [--agent claude]
//   node domov-upozorni.mjs hook [--agent claude]     # hook Claude Code: JSON události na stdin
//   node domov-upozorni.mjs test                      # zkušební upozornění „message“
//   node domov-upozorni.mjs shrnuti --text "…" [--neulozeno "důvod"] [--model "Opus 5.5"] [--agent claude]
//                                  [--projekt domov] [--od 2026-12-20T08:00:00Z] [--denik "nadpis záznamu"]
//       # shrnutí na konci session (R5b, `session_summary` v1; postup Knihovny ULOZ_SESSION.md bod 6). Commity od začátku
//       # tmux session (nebo od --od) a nadpis posledního záznamu docs/DENIK.md zjistí skript sám.
//
//   node domov-upozorni.mjs prispevek --nadpis "…" [--text "…"] [--druh hotovo|nalez|poznamka] [--agent claude] [--projekt domov]
//       # krátký příspěvek na nástěnku projektu a agenta (nejvýš 10 za hodinu); uložené sessions tam jsou samy
//
//   node domov-upozorni.mjs plan [docs/PLAN.md] [--agent claude] [--projekt domov]
//       # pošle plán session do Domov Admin (ADR 0034). Hook Stop ho posílá sám, když se soubor změnil. Tvar souboru:
//       #   # Název plánu
//       #   - [x] hotový krok     - [>] dělá se     - [ ] chybí     - [!] čeká — důvod
//       #     - [ ] podkrok (odsazený, jedna úroveň)
//   node domov-upozorni.mjs seznamy                   # co má tenhle projekt v seznamech od Adama a jeho poznámky k plánu
//   node domov-upozorni.mjs vezmi <TI-…> | vrat <TI-…> | odevzdej <TI-…> --vysledek "…" | pridej <TL-…> --text "…" [--poznamka "…"]
//
// Nastavení mimo git v ~/.config/domov/ (DOMOV_SESSION_DIR jinak):
//   session-token   API token servisního účtu stroje (jobs.stroj_token na Pi), práva jen pro uživatele
//   session.json    {"servers": ["https://192.168.0.175:8081", "https://100.125.232.110:8081"]}
//   domov-ca.pem    veřejný certifikát CA Domova (tentýž, který mají appky); bez něj se nepřipojí
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { request } from "node:https";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const DIR = process.env.DOMOV_SESSION_DIR || join(homedir(), ".config", "domov");
const KINDS = ["started", "done", "waiting", "approval", "error", "message"];
const TIMEOUT_MS = 5000;

function args(list) {
  const out = { _: [] };
  for (let i = 0; i < list.length; i++) {
    if (list[i].startsWith("--")) out[list[i].slice(2)] = list[i + 1]?.startsWith("--") ? true : list[++i] ?? true;
    else out._.push(list[i]);
  }
  return out;
}

export function setup() {
  const token = readFileSync(join(DIR, "session-token"), "utf8").trim();
  const conf = JSON.parse(readFileSync(join(DIR, "session.json"), "utf8"));
  const ca = readFileSync(join(DIR, "domov-ca.pem"));
  if (!token || !Array.isArray(conf.servers) || !conf.servers.length) throw new Error("nastavení neúplné");
  return { token, servers: conf.servers, ca };
}

// Jméno tmux (psmux) session, ve které agent běží; mimo tmux null.
export function tmuxSession() {
  if (!process.env.TMUX && !process.env.PSMUX && !process.env.TMUX_PANE) return null;
  try {
    const name = execFileSync("tmux", ["display-message", "-p", "#S"], { encoding: "utf8", timeout: 2000,
      stdio: ["ignore", "pipe", "ignore"] }).trim();
    return name || null;
  } catch {
    return null;
  }
}

function post(server, body, { token, ca }, path = "/sessions/notice") {
  return new Promise((resolve, reject) => {
    const data = Buffer.from(JSON.stringify(body));
    const req = request(new URL(path, server), {
      method: "POST", ca, timeout: TIMEOUT_MS,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "Content-Length": data.length },
    }, (res) => {
      let text = "";
      res.on("data", (c) => (text += c));
      res.on("end", () => (res.statusCode === 200 ? resolve(JSON.parse(text)) : reject(new Error(`${res.statusCode} ${text}`))));
    });
    req.on("timeout", () => req.destroy(new Error("timeout")));
    req.on("error", reject);
    req.end(data);
  });
}

export async function send(notice, path = "/sessions/notice") {
  const cfg = setup();
  const body = { tmux_session: tmuxSession(), cwd: process.cwd(), ...notice };
  for (const k of Object.keys(body)) if (body[k] == null) delete body[k];
  let last;
  for (const server of cfg.servers) {  // LAN první, pak Tailscale
    try {
      return await post(server, body, cfg, path);
    } catch (err) {
      last = err;
      if (/^(4\d\d) /.test(err.message)) break;  // odmítnutí serverem: jiná adresa nepomůže
    }
  }
  throw last;
}

// --- shrnutí session (R5b) ------------------------------------------------------------------------------

// Začátek tmux session (ISO UTC), mimo tmux null.
function tmuxStarted() {
  if (!tmuxSession()) return null;
  try {
    const raw = execFileSync("tmux", ["display-message", "-p", "#{session_created}"], { encoding: "utf8", timeout: 2000,
      stdio: ["ignore", "pipe", "ignore"] }).trim();
    const secs = Number(raw);
    return secs > 0 ? new Date(secs * 1000).toISOString().replace(/\.\d{3}Z$/, "Z") : null;
  } catch {
    return null;
  }
}

// Commity v aktuální složce od `since` (nejnovější první), nejvýš 50. Mimo git prázdné.
export function commitsSince(since, run = (a) => execFileSync("git", a, { encoding: "utf8", timeout: 5000,
  stdio: ["ignore", "pipe", "ignore"] })) {
  if (!since) return [];
  try {
    return run(["log", `--since=${since}`, "--format=%h%x09%s", "-n", "50"]).split("\n").filter(Boolean).map((line) => {
      const [hash, ...rest] = line.split("\t");
      return { hash, subject: rest.join("\t").slice(0, 120) };
    }).filter((c) => /^[0-9a-f]{7,40}$/.test(c.hash));
  } catch {
    return [];
  }
}

// Nadpis posledního záznamu deníku (`## RRRR-MM-DD — …`, nejnovější nahoře; šablona s RRRR se přeskočí).
export function diaryHeading(text) {
  const m = (text || "").match(/^## (\d{4}-\d{2}-\d{2}.*)$/m);
  return m ? m[1].trim().slice(0, 200) : null;
}

export function summaryBody(a, { started = tmuxStarted(), commits = commitsSince, diary = null } = {}) {
  if (!a.text || a.text === true) throw new Error("--text je povinný (krátké shrnutí, co je hotové a rozdělané)");
  const since = typeof a.od === "string" ? a.od : started;
  let heading = typeof a.denik === "string" ? a.denik : null;
  let diaryFile = diary;
  if (diaryFile == null) {
    try { diaryFile = readFileSync("docs/DENIK.md", "utf8"); } catch { diaryFile = ""; }
  }
  heading = heading || diaryHeading(diaryFile);
  return {
    status: a.neulozeno ? "not_saved" : "saved",
    text: String(a.text),
    reason: typeof a.neulozeno === "string" ? a.neulozeno : a.neulozeno ? "neuvedeno" : null,
    model: typeof a.model === "string" ? a.model : null,
    agent_id: typeof a.agent === "string" ? a.agent : null,
    project_id: typeof a.projekt === "string" ? a.projekt : null,
    started_at: since || null,
    ended_at: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
    commits: commits(since),
    diary: diaryFile || heading ? { path: "docs/DENIK.md", heading } : null,
    source: typeof a.zdroj === "string" ? a.zdroj : (a.agent === "claude" || !a.agent ? "claude-code" : String(a.agent)),
  };
}

// --- nástěnka projektu (`board_post` v1) ---

export function boardBody(a) {
  if (!a.nadpis || a.nadpis === true) throw new Error("--nadpis je povinný (jedna věta)");
  const kinds = { hotovo: "done", nalez: "finding", poznamka: "note" };
  const kind = kinds[a.druh ?? "poznamka"];
  if (!kind) throw new Error("--druh je hotovo, nalez nebo poznamka");
  const text = (v) => (typeof v === "string" ? v : null);
  return { title: a.nadpis, body: text(a.text), kind, agent_id: text(a.agent), project_id: text(a.projekt) };
}

// --- plán a seznamy (ADR 0034) ------------------------------------------------------------------------

const PLAN_FILE = "docs/PLAN.md";
const MARKS = { " ": "open", ">": "doing", "~": "doing", "!": "blocked", x: "done", X: "done" };

// Plán z Markdownu. Jiný text než nadpis a zaškrtávací řádky se přeskočí (poznámky pro session).
export function parsePlan(text) {
  const plan = { name: null, steps: [] };
  for (const line of (text || "").split(/\r?\n/)) {
    const head = line.match(/^#\s+(.+)$/);
    if (head && !plan.name) plan.name = head[1].trim().slice(0, 120);
    const m = line.match(/^(\s*)[-*]\s+\[(.)\]\s+(.+)$/);
    if (!m || !(m[2] in MARKS)) continue;
    let body = m[3].trim(), note = null;
    if (MARKS[m[2]] === "blocked") {  // důvod za pomlčkou
      const cut = body.match(/^(.*?)\s+[—–]\s+(.+)$/);
      if (cut) [, body, note] = cut;
    }
    const step = { text: body.slice(0, 500), state: MARKS[m[2]], ...(note ? { note: note.slice(0, 4000) } : {}) };
    const parent = plan.steps.at(-1);
    if (m[1].length >= 2 && parent) (parent.steps ??= []).push(step);
    else plan.steps.push(step);
  }
  return plan.name && plan.steps.length ? plan : null;
}

// Otisk naposledy poslaného plánu: stejný se z hooku podruhé neposílá.
function planStamp(file, session) {
  const id = createHash("sha256").update(`${resolve(file)}|${session || ""}`).digest("hex").slice(0, 16);
  return join(DIR, "plany", `${id}.txt`);
}

async function sendPlan(file, who, { onlyChanged = false } = {}) {
  if (!existsSync(file)) {
    if (onlyChanged) return null;
    throw new Error(`${file} neexistuje`);
  }
  const text = readFileSync(file, "utf8");
  const plan = parsePlan(text);
  if (!plan) {
    if (onlyChanged) return null;
    throw new Error(`${file}: chybí nadpis „# Název“ nebo kroky „- [ ] …“`);
  }
  const hash = createHash("sha256").update(text).digest("hex");
  const stamp = planStamp(file, tmuxSession());
  if (onlyChanged && existsSync(stamp) && readFileSync(stamp, "utf8") === hash) return null;
  const out = await send({ ...who, ...plan }, "/agent/plan");
  mkdirSync(join(DIR, "plany"), { recursive: true });
  writeFileSync(stamp, hash);
  return out;
}

const day = (iso) => (iso ? ` (do ${iso})` : "");
/** Text pro agenta. `empty` = i seznamy bez položek (ruční výpis; hook na začátku session je vynechá). */
export function listsText(view, { empty = false } = {}) {
  const out = [];
  const all = view.lists.flatMap((l) => l.items.map((i) => ({ ...i, list: l.list })));
  const line = ({ item, list }) => `- ${item.id} [${item.state === "doing" ? "dělá se" : "čeká"}] ${item.text}${day(item.due_on)} · ${list.name} (${list.id})`
    + (item.note ? `\n  poznámka: ${item.note}` : "")
    + item.comments.map((c) => `\n  ${c.instruction ? "Adam" : "agent"}: ${c.text}`).join("");
  const mine = all.filter((i) => i.instruction), rest = all.filter((i) => !i.instruction);
  if (mine.length) out.push("Úkoly od Adama pro tenhle projekt (pokyn):", ...mine.map(line));
  if (rest.length) out.push("Další položky v seznamech (jen pro informaci, není to pokyn):", ...rest.map(line));
  const bare = empty ? view.lists.filter((l) => !l.items.length) : [];
  if (bare.length) out.push("Seznamy bez otevřených položek (přidat jde přes pridej <TL-…>):", ...bare.map((l) => `- ${l.list.name} (${l.list.id})`));
  if (view.plan_comments.length) {
    out.push("Poznámky Adama ke krokům plánu (pokyn):", ...view.plan_comments.map((c) => `- „${c.step}“: ${c.text}`));
  }
  return out.join("\n");
}

// --- hook Claude Code -----------------------------------------------------------------------------------

function lastAssistantText(transcriptPath) {
  try {
    const lines = readFileSync(transcriptPath, "utf8").trimEnd().split("\n");
    for (let i = lines.length - 1; i >= 0 && i >= lines.length - 200; i--) {
      const rec = JSON.parse(lines[i]);
      if (rec.type !== "assistant") continue;
      const parts = (rec.message?.content || []).filter((c) => c.type === "text").map((c) => c.text);
      if (parts.length) return parts.join("\n").trim();
    }
  } catch { /* přepis nečitelný: bez textu */ }
  return null;
}

function firstLine(text, max = 80) {
  const line = (text || "").replace(/[#*`>_]/g, "").split("\n").map((l) => l.trim()).find(Boolean) || "";
  return line.length > max ? line.slice(0, max - 1) + "…" : line;
}

// Událost hooku → upozornění. null = nic neposílat.
export function fromHook(event, agent) {
  const name = event.hook_event_name;
  const base = { agent_id: agent, source: agent === "claude" ? "claude-code" : agent };
  if (event.cwd) base.cwd = event.cwd;
  if (name === "SessionStart") {
    if (!["startup", "resume"].includes(event.source)) return null;  // clear / compact nejsou nová práce
    return { ...base, kind: "started", title: event.source === "resume" ? "Session navázala" : "Session začala" };
  }
  if (name === "Notification") {
    const msg = event.message || "";
    const type = event.notification_type || "";
    const approval = type === "permission_prompt" || /permission|povolen/i.test(msg);
    return { ...base, kind: approval ? "approval" : "waiting",
      title: approval ? "Čeká na schválení" : "Čeká na odpověď", body: msg || null };
  }
  if (name === "Stop") {
    if (event.stop_hook_active) return null;
    const text = lastAssistantText(event.transcript_path);
    return { ...base, kind: "done", title: firstLine(text) || "Hotovo, čeká na další pokyn", body: text ? text.slice(0, 2000) : null };
  }
  return null;
}

export async function readStdin() {
  let text = "";
  for await (const chunk of process.stdin) text += chunk;
  return text;
}

async function main() {
  const a = args(process.argv.slice(2));
  const cmd = a._[0];
  try {
    if (cmd === "hook") {
      const event = JSON.parse((await readStdin()) || "{}");
      const agent = a.agent || "claude";
      const notice = fromHook(event, agent);
      if (notice) await send(notice);
      const who = { agent_id: agent, ...(event.cwd ? { cwd: event.cwd } : {}) };
      // Server bez seznamů nebo stroj bez práva `list.agent` hlásí 404 / 403: hook kvůli tomu nic nevypisuje.
      const quiet = (err) => { if (!/^40[34] /.test(err.message)) throw err; };
      if (event.hook_event_name === "Stop") {
        await sendPlan(join(event.cwd || ".", PLAN_FILE), who, { onlyChanged: true }).catch(quiet);
      } else if (event.hook_event_name === "SessionStart") {
        const { agent_id, ...where } = who;  // výpis na stdout jde agentovi do kontextu
        const text = listsText((await send(where, "/agent/lists").catch(quiet)) ?? { lists: [], plan_comments: [] });
        if (text) console.log(text);
      }
    } else if (cmd === "plan") {
      const r = await sendPlan(a._[1] || PLAN_FILE, { agent_id: a.agent ?? "claude", project_id: a.projekt ?? null });
      const c = r.list.counts;
      console.log(`plán „${r.list.name}“ odeslán: ${c.done} z ${c.open + c.review + c.done} hotové`);
      for (const k of r.comments) console.log(`Adam ke kroku „${k.step}“: ${k.text}`);
    } else if (cmd === "seznamy") {
      console.log(listsText(await send({ project_id: a.projekt ?? null }, "/agent/lists"), { empty: true }) || "V seznamech pro tenhle projekt nic nečeká.");
    } else if (cmd === "vezmi" && a._[1]) {
      const r = await send({ item_id: a._[1], project_id: a.projekt ?? null }, "/agent/items/take");
      console.log(`děláš: ${r.text}`);
    } else if (cmd === "vrat" && a._[1]) {
      const r = await send({ item_id: a._[1], project_id: a.projekt ?? null }, "/agent/items/give-back");
      console.log(`vráceno do seznamu: ${r.text}`);
    } else if (cmd === "odevzdej" && a._[1] && typeof a.vysledek === "string") {
      const r = await send({ item_id: a._[1], result: a.vysledek, project_id: a.projekt ?? null }, "/agent/items/submit");
      console.log(`odevzdáno ke kontrole: ${r.text}`);
    } else if (cmd === "pridej" && a._[1] && typeof a.text === "string") {
      const r = await send({ list_id: a._[1], text: a.text, note: typeof a.poznamka === "string" ? a.poznamka : null, project_id: a.projekt ?? null }, "/agent/items/add");
      console.log(`přidáno ${r.id}: ${r.text}`);
    } else if (cmd === "posli") {
      if (!KINDS.includes(a.druh) || !a.titulek) throw new Error(`--druh (${KINDS.join("|")}) a --titulek jsou povinné`);
      const r = await send({ kind: a.druh, title: a.titulek, body: a.text ?? null, project_id: a.projekt ?? null,
        agent_id: a.agent ?? null, source: a.zdroj || "session" });
      console.log(`odesláno ${r.id}`);
    } else if (cmd === "shrnuti") {
      const r = await send(summaryBody(a), "/sessions/summary");
      console.log(`shrnutí odesláno ${r.id}${r.request_id ? ` (žádost ${r.request_id})` : ""}`);
    } else if (cmd === "prispevek") {
      const r = await send(boardBody(a), "/sessions/board");
      console.log(`na nástěnce projektu ${r.project_id}: ${r.id}`);
    } else if (cmd === "test") {
      const r = await send({ kind: "message", title: "Zkušební upozornění ze session", source: "domov-upozorni" });
      console.log(`odesláno ${r.id} (ukázalo se ${r.visible} správcům)`);
    } else {
      console.error("použití: domov-upozorni.mjs posli|shrnuti|prispevek|plan|seznamy|vezmi|vrat|odevzdej|pridej|hook|test (viz hlavička skriptu)");
      process.exitCode = 2;
    }
  } catch (err) {
    // V hooku nikdy neshodit agenta; ručně spuštěné ať chybu vidí.
    console.error(`domov-upozorni: ${err.message}`);
    if (cmd !== "hook") process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
