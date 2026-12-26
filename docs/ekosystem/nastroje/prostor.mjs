#!/usr/bin/env node
// Prostor pro sessions (ADR 0035): půjčit si výkon jiného stroje na sestavení, testy nebo programování.
// Přiděluje Domov na Pi (server/core/workspace.py), úlohu na stroji spouští tenhle nástroj přes ssh s limitem paměti,
// jader a času. Funguje stejně na Linuxu i v linuxovém prostředí Windows (WSL). Bez závislostí, Node 18+.
//
//   prostor.mjs kde [--potrebuje flutter,jdk] [--pamet 4096] [--jader 2]      který stroj je volný
//   prostor.mjs vezmi [stroj] --na "testy" [--potrebuje …] [--pamet MB] [--jader N] [--minut 60] [--probudit]
//   prostor.mjs posli <id> [složka]                    soubory z gitu (i nové, bez ignorovaných) do složky výpůjčky
//   prostor.mjs spust <id> [--] <příkaz>               spustí ve složce výpůjčky, výstup a kód vrátí
//   prostor.mjs prodluz <id> --minut 60 | vrat <id> | stav [--json]
//
// Session nesmí na stroji instalovat, používat sudo, vypínat ho, uspávat ani přepínat systém. Co chybí, napiš Adamovi.
// Docker běží mimo limit úlohy: kontejnerům dej limit sám (docker run --memory).
import { spawn, spawnSync } from "node:child_process";
import { hostname } from "node:os";
import { basename } from "node:path";
import { pathToFileURL } from "node:url";

const PI = process.env.EKOSYSTEM_PI ? [process.env.EKOSYSTEM_PI] : ["pi5", "pi5-ts"];
const SSH = ["-o", "BatchMode=yes", "-o", "ConnectTimeout=6", "-o", "ServerAliveInterval=15"];
const SLUZBA = "docker exec -i domov-admin-1 python -m jobs.prostor /domov/stav";
const KONTROLA_S = 45; // jak často běžící úloha hlídá, jestli jí správce výpůjčku neodebral

const CHYBY = {
  "workspace.role_off": () => "Stroj nemá zapnutou roli Prostor (zapíná Adam v Domov Admin, Stroje).",
  "workspace.full": (o) => `Nevejde se: volné je ${o.free.memory_mb} MB paměti a ${o.free.cores} jader${o.disk_low ? ", málo místa na disku" : ""}.`
    + o.leases.map((l) => `\n  má ho ${l.project}: ${l.purpose}, do ${cas(l.expires_at)}`).join(""),
  "workspace.too_long": (o) => `Moc dlouho, nejvýš ${o.max_minutes} minut.`,
  "workspace.switching": () => "Stroj se právě přepíná mezi systémy, zkus to za pár minut.",
  "workspace.not_yours": (o) => `Výpůjčka patří session ${o.session}.`,
  "workspace.ended": () => "Výpůjčka už skončila nebo ji odebral správce.",
  "workspace.unknown_lease": () => "Taková výpůjčka není.",
  "workspace.wake_not_allowed": (o) => `Budit stroj teď nejde (dovoleno ${o.wake.from}–${o.wake.to}).`,
};

export const cas = (iso) => new Date(iso).toLocaleTimeString("cs-CZ", { hour: "2-digit", minute: "2-digit" });
export const uvoz = (s) => `'${String(s).replaceAll("'", `'\\''`)}'`;
class Odmitnuto extends Error {}

function naPi(req) {
  let posledni = "";
  for (const stroj of PI) {
    const r = spawnSync("ssh", [...SSH, stroj, SLUZBA], { input: JSON.stringify(req), encoding: "utf8", timeout: 40000 });
    const radek = (r.stdout || "").trim().split("\n").pop();
    if (radek?.startsWith("{")) {
      const out = JSON.parse(radek);
      if (!out.ok) throw new Odmitnuto(CHYBY[out.error]?.(out) ?? `${out.error}${out.detail ? `: ${out.detail}` : ""}`);
      return out;
    }
    posledni = (r.stderr || r.error?.message || "").trim();
    if (r.status !== 255) break; // 255 = ssh se nepřipojilo, zkusit druhou cestu; jinak odpověděl server
  }
  throw new Odmitnuto(`Domov na Pi neodpovídá: ${posledni.slice(0, 300)}`);
}

// Skript jde na vstup `bash -ls`: přihlašovací shell zná cesty k nástrojům a nic se nemusí uvozovat.
function naStroji(pristup, skript, timeout = 20000, spojeni = []) {
  return new Promise((hotovo) => {
    const p = spawn("ssh", [...spojeni, ...SSH, pristup, "bash -ls"], { stdio: ["pipe", "pipe", "pipe"] });
    let out = "", err = "";
    const t = setTimeout(() => p.kill(), timeout);
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", () => {});
    p.on("close", (kod) => { clearTimeout(t); hotovo({ ok: kod === 0, out, err }); });
    p.stdin.on("error", () => {});
    p.stdin.end(skript);
  });
}

// Co stroj má a kolik je volno. Zároveň uklidí složky skončených výpůjček (den po konci, bez neuložené práce).
export const MERENI = `
mem() { awk -v k="$1:" '$1==k {print int($2/1024)}' /proc/meminfo; }
echo "memory_mb=$(mem MemTotal)"; echo "memory_free_mb=$(mem MemAvailable)"
echo "cores=$(nproc)"; echo "disk_free_mb=$(df -Pm "$HOME" | awk 'NR==2 {print $4}')"
for t in git node flutter docker tmux; do command -v $t >/dev/null 2>&1 && echo "umi=$t"; done
command -v python3 >/dev/null 2>&1 && echo umi=python
command -v java >/dev/null 2>&1 && echo umi=jdk
now=$(date +%s)
for d in "$HOME"/prostor/*/; do
  [ -f "$d.prostor" ] || continue
  konec=$(cat "$d.prostor"); case "$konec" in ''|*[!0-9]*) continue ;; esac
  [ $((konec + 86400)) -lt "$now" ] || continue
  if [ -e "$d.git" ]; then
    if [ -n "$(git -C "$d" status --porcelain 2>&1 | grep -v '^?? \\.prostor$')" ] || [ -n "$(git -C "$d" log --oneline --branches --not --remotes 2>&1 | head -1)" ]; then
      echo "nechano=$(basename "$d")"; continue
    fi
  fi
  rm -rf -- "$d" 2>/dev/null || echo "nechano=$(basename "$d")"
done
true
`;

export function rozbor(text) {
  const m = { umi: [], nechano: [] };
  for (const radek of text.split("\n")) {
    const [k, v] = [radek.slice(0, radek.indexOf("=")), radek.slice(radek.indexOf("=") + 1).trim()];
    if (k === "umi" || k === "nechano") m[k].push(v);
    else if (["memory_mb", "memory_free_mb", "cores", "disk_free_mb"].includes(k)) m[k] = Number(v);
  }
  return ["memory_mb", "memory_free_mb", "cores", "disk_free_mb"].every((k) => Number.isFinite(m[k])) ? m : null;
}

// Který systém stroje právě běží: první spojení, které odpoví. Systém se nikdy nepřepíná.
async function zmer(stroj) {
  const cesty = stroj.policy.systems.flatMap((s) => s.access.map((a) => ({ s, a })));
  const vysledky = await Promise.all(cesty.map(async ({ s, a }) => {
    // WSL se bez práce samo zastaví a studený start trvá déle než běžné spojení. Čekat má smysl, jen když běží Windows.
    const studeny = s.environment === "wsl" && stroj.active_system === "windows";
    const r = await naStroji(a, MERENI, studeny ? 40000 : 20000, studeny ? ["-o", "ConnectTimeout=35"] : []);
    const m = r.ok ? rozbor(r.out) : null;
    return m && { ...m, system: s, access: a };
  }));
  return vysledky.find(Boolean) ?? null;
}

export function volno(stroj, m) {
  const moje = stroj.leases.filter((l) => l.system_id === m.system.system_id);
  const soucet = (k) => moje.reduce((a, l) => a + l[k], 0);
  return {
    memory_mb: Math.max(0, Math.min(m.memory_mb - m.system.reserve.memory_mb - soucet("memory_mb"), m.memory_free_mb)),
    cores: Math.max(0, m.cores - m.system.reserve.cores - soucet("cores")),
    disk: m.disk_free_mb >= m.system.reserve.disk_mb,
  };
}

export function hodiSe(stroj, m, chci) {
  if (stroj.switching) return "právě se přepíná mezi systémy";
  if (!m) return "neodpovídá";
  const chybi = chci.potrebuje.filter((x) => !m.umi.includes(x));
  if (chybi.length) return `chybí ${chybi.join(", ")}`;
  const v = volno(stroj, m);
  if (!v.disk) return "málo místa na disku";
  if (v.memory_mb < chci.pamet) return `volných jen ${v.memory_mb} MB paměti`;
  if (v.cores < chci.jader) return `volná jen ${v.cores} jádra`;
  return null;
}

const vychoziSession = () => `${projekt()}-${process.env.EKOSYSTEM_STROJ || (process.platform === "win32" ? "minipc" : hostname().split(".")[0].toLowerCase())}`;
function projekt() {
  if (process.env.EKOSYSTEM_PROJEKT) return process.env.EKOSYSTEM_PROJEKT;
  const r = spawnSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" });
  const jmeno = basename((r.stdout || process.cwd()).trim()).toLowerCase().replace(/[^a-z0-9_-]+/g, "-");
  return jmeno === "server" ? "domov" : jmeno;
}

async function vezmi(jmeno, chci, session) {
  let { machines } = naPi({ action: "list" });
  if (jmeno) machines = machines.filter((m) => m.machine_id === jmeno);
  if (!machines.length) throw new Odmitnuto(CHYBY["workspace.role_off"]());
  let mereni = await Promise.all(machines.map(zmer));
  let probuzeny = null;
  const vhodny = () => machines.map((s, i) => ({ s, m: mereni[i] })).filter(({ s, m }) => !hodiSe(s, m, chci))
    .sort((a, b) => volno(b.s, b.m).memory_mb - volno(a.s, a.m).memory_mb)[0];
  if (!vhodny() && chci.probudit) {
    const i = machines.findIndex((s, n) => !mereni[n] && !s.switching && s.wake_now);
    if (i < 0) throw new Odmitnuto("Není stroj, který by šlo teď probudit.");
    naPi({ action: "wake", machine_id: machines[i].machine_id, session });
    console.error(`budím ${machines[i].label}, nejvýš 5 minut…`);
    for (const konec = Date.now() + 5 * 60000; Date.now() < konec && !mereni[i];) {
      await new Promise((r) => setTimeout(r, 10000));
      mereni[i] = await zmer(machines[i]);
    }
    if (!mereni[i]) throw new Odmitnuto(`${machines[i].label} se do 5 minut neozval.`);
    probuzeny = machines[i].machine_id;
  }
  const v = vhodny();
  if (!v) throw new Odmitnuto("Žádný stroj se nehodí:\n" + machines.map((s, i) => `  ${s.machine_id}: ${hodiSe(s, mereni[i], chci)}`).join("\n"));
  const { lease } = naPi({
    action: "take", machine_id: v.s.machine_id, system_id: v.m.system.system_id, project: projekt(), session,
    agent: process.env.EKOSYSTEM_AGENT || (process.env.CLAUDECODE ? "claude" : null), purpose: chci.na, needs: chci.potrebuje,
    memory_mb: chci.pamet, cores: chci.jader, minutes: chci.minut, woke_machine: probuzeny === v.s.machine_id,
    measured: { memory_mb: v.m.memory_mb, memory_free_mb: v.m.memory_free_mb, cores: v.m.cores, disk_free_mb: v.m.disk_free_mb },
  });
  const r = await naStroji(v.m.access, znacka(lease));
  if (!r.ok) {
    naPi({ action: "return", lease_id: lease.id, session });
    throw new Odmitnuto(`Složku na stroji nejde založit: ${r.err.trim().slice(0, 200)}`);
  }
  return { lease, access: v.m.access };
}

const slozka = (l) => l.folder.replace(/^~\//, ""); // příkazy na stroji začínají v domovské složce
const znacka = (l, konec = l.expires_at) => `mkdir -p ${uvoz(slozka(l))} && echo ${Math.floor(new Date(konec) / 1000)} >${uvoz(slozka(l) + "/.prostor")}\n`;

// Výpůjčka i s cestou k systému, ve kterém vznikla.
async function moje(id) {
  for (const s of naPi({ action: "list" }).machines) {
    const lease = s.leases.find((l) => l.id === id);
    if (!lease) continue;
    for (const access of s.policy.systems.find((x) => x.system_id === lease.system_id).access) {
      if ((await naStroji(access, "true\n")).ok) return { lease, access };
    }
    throw new Odmitnuto(`${s.label} neodpovídá (nebo běží v jiném systému, než ve kterém výpůjčka vznikla).`);
  }
  throw new Odmitnuto(CHYBY["workspace.ended"]());
}

// `oneshot`: jinak systemd bere zastavenou nebo vypršelou úlohu jako úspěch (kód 0) a vypadala by jako prošlé testy.
// Bez --quiet na konci napíše výsledek (třeba `oom-kill` = překročený limit paměti) a spotřebu.
export function spousteni(lease, prikaz, ted = Date.now(), nahoda = Math.random().toString(16).slice(2, 8)) {
  const zbyva = Math.max(1, Math.floor((new Date(lease.expires_at) - ted) / 1000));
  return `export XDG_RUNTIME_DIR=\${XDG_RUNTIME_DIR:-/run/user/$(id -u)}; exec systemd-run --user --collect --wait --pipe -p Type=oneshot`
    + ` --unit=prostor-${lease.id}-${nahoda} -p MemoryMax=${lease.memory_mb}M -p MemorySwapMax=0 -p CPUQuota=${lease.cores * 100}%`
    + ` -p TimeoutStartSec=${zbyva} --working-directory="$HOME/${slozka(lease)}" bash -lc ${uvoz(prikaz)}`;
}

async function spust(id, prikaz) {
  const { lease, access } = await moje(id);
  const p = spawn("ssh", [...SSH, access, spousteni(lease, prikaz)], { stdio: "inherit" });
  const zastav = () => naStroji(access, `XDG_RUNTIME_DIR=/run/user/$(id -u) systemctl --user stop 'prostor-${id}-*.service'\n`);
  let konec = null;
  const hlidac = setInterval(() => {
    try {
      const jeste = naPi({ action: "list" }).machines.some((m) => m.leases.some((l) => l.id === id));
      if (!jeste && !konec) { konec = "Výpůjčka skončila nebo ji odebral správce, úloha se zastavuje."; void zastav(); }
    } catch { /* Pi chvíli nedostupné: úloha běží dál, čas hlídá stroj sám */ }
  }, KONTROLA_S * 1000);
  process.on("SIGINT", () => void zastav());
  const kod = await new Promise((r) => p.on("close", (k) => r(k ?? 1)));
  clearInterval(hlidac);
  if (konec) console.error(konec);
  return konec ? kod || 1 : kod;
}

async function posli(id, odkud) {
  const { lease, access } = await moje(id);
  const seznam = spawnSync("git", ["-C", odkud, "ls-files", "-z", "-co", "--exclude-standard", "--deduplicate"], { maxBuffer: 1 << 28 });
  const smazane = spawnSync("git", ["-C", odkud, "ls-files", "-z", "-d"], { maxBuffer: 1 << 28 });
  if (seznam.status !== 0) throw new Odmitnuto(`${odkud} není složka gitu.`);
  const pryc = new Set(smazane.stdout.toString().split("\0"));
  const soubory = seznam.stdout.toString().split("\0").filter((f) => f && !pryc.has(f));
  const tar = spawn("tar", ["-czf", "-", "--null", "-T", "-"], { cwd: odkud, stdio: ["pipe", "pipe", "inherit"] });
  const ssh = spawn("ssh", [...SSH, access, `tar -xzmf - -C ${uvoz(slozka(lease))}`], { stdio: ["pipe", "inherit", "inherit"] });
  tar.stdout.pipe(ssh.stdin);
  tar.stdin.end(soubory.join("\0") + "\0");
  const [a, b] = await Promise.all([tar, ssh].map((p) => new Promise((r) => p.on("close", r))));
  if (a || b) throw new Odmitnuto("Přenos selhal.");
  console.log(`posláno ${soubory.length} souborů do ${access}:${lease.folder}`);
}

export async function hlavni(argv = process.argv.slice(2)) {
  const [akce, ...args] = argv;
  if (akce === "spust") {
    const [id, ...prikaz] = args[1] === "--" ? [args[0], ...args.slice(2)] : args;
    if (!prikaz.length) throw new Odmitnuto("Chybí příkaz: prostor.mjs spust <id> -- <příkaz>");
    return spust(id, prikaz.join(" "));
  }
  const volba = (j, v = null) => { const i = args.indexOf(j); return i < 0 ? v : args.splice(i, 2)[1]; };
  const prepinac = (j) => { const i = args.indexOf(j); return i >= 0 && !!args.splice(i, 1); };
  const cislo = (j, v) => { const n = Number(volba(j, v)); if (!Number.isInteger(n) || n <= 0) throw new Odmitnuto(`${j} chce kladné celé číslo.`); return n; };
  const session = volba("--session", vychoziSession());
  const json = prepinac("--json");
  if (akce === "kde" || akce === "vezmi") {
    const chci = { potrebuje: volba("--potrebuje", "").split(",").map((x) => x.trim()).filter(Boolean),
      pamet: cislo("--pamet", 2048), jader: cislo("--jader", 1) };
    if (akce === "kde") {
      const { machines } = naPi({ action: "list" });
      if (!machines.length) console.log("Žádný stroj nemá zapnutou roli Prostor.");
      const mereni = await Promise.all(machines.map(zmer));
      if (json) { console.log(JSON.stringify(machines.map((s, i) => ({ ...s, measured: mereni[i], reason: hodiSe(s, mereni[i], chci) })), null, 1)); return 0; }
      machines.forEach((s, i) => {
        const m = mereni[i], proc = hodiSe(s, m, chci), v = m && volno(s, m);
        console.log(`${proc ? "✗" : "✓"} ${s.machine_id}${m ? ` (${m.system.system_id}${m.system.environment === "wsl" ? ", WSL" : ""}): volno ${v.memory_mb} MB, ${v.cores} jader; umí ${m.umi.join(", ")}` : ""}${proc ? ` — ${proc}${!m && s.wake_now ? ", jde probudit (--probudit)" : ""}` : ""}`);
        for (const l of s.leases) console.log(`    má ho ${l.session}: ${l.purpose} (${l.memory_mb} MB, do ${cas(l.expires_at)}) ${l.id}`);
        for (const n of m?.nechano ?? []) console.log(`    složka ~/prostor/${n} čeká na úklid: neuložená práce v gitu`);
      });
      return 0;
    }
    Object.assign(chci, { na: volba("--na"), minut: cislo("--minut", 60), probudit: prepinac("--probudit") });
    if (!chci.na) throw new Odmitnuto('Chybí, na co: --na "testy"');
    const { lease, access } = await vezmi(args[0], chci, session);
    console.log(json ? JSON.stringify({ ...lease, access }, null, 1)
      : `${lease.id}  ${lease.machine_id} do ${cas(lease.expires_at)}, ${lease.memory_mb} MB, ${lease.cores} jader\nsložka ${access}:${lease.folder}\nnakonec: prostor.mjs vrat ${lease.id}`);
    return 0;
  }
  if (akce === "posli") return posli(args[0], args[1] ?? ".").then(() => 0);
  if (akce === "prodluz" || akce === "vrat") {
    const minut = akce === "prodluz" ? cislo("--minut", 60) : null;
    const cil = await moje(args[0]).catch(() => null); // stroj může být vypnutý, vrátit jde i tak
    const { lease } = naPi({ action: akce === "vrat" ? "return" : "extend", lease_id: args[0], session, ...(minut && { minutes: minut }) });
    if (cil) {
      const stop = akce === "vrat" ? `XDG_RUNTIME_DIR=/run/user/$(id -u) systemctl --user stop 'prostor-${lease.id}-*.service' 2>/dev/null\n` : "";
      await naStroji(cil.access, stop + znacka(lease, lease.ended_at ?? lease.expires_at));
    }
    console.log(akce === "vrat" ? `${lease.id} vráceno, složka zůstane ještě den` : `${lease.id} do ${cas(lease.expires_at)}`);
    return 0;
  }
  if (akce === "stav") {
    const { machines } = naPi({ action: "list" });
    if (json) { console.log(JSON.stringify(machines, null, 1)); return 0; }
    for (const s of machines) {
      console.log(`${s.machine_id}: ${s.leases.length ? "" : "volný"}`);
      for (const l of s.leases) console.log(`  ${l.id} ${l.session}: ${l.purpose}, ${l.memory_mb} MB, ${l.cores} jader, do ${cas(l.expires_at)}`);
    }
    return 0;
  }
  console.log("prostor.mjs kde | vezmi | posli | spust | prodluz | vrat | stav (návod na začátku souboru)");
  return akce ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  hlavni().then((k) => (process.exitCode = k), (e) => {
    console.error(e instanceof Odmitnuto ? e.message : e);
    process.exitCode = 1;
  });
}
