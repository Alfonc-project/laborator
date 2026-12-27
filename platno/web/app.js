import {
  vytvorStav,
  krok,
  usad,
  zmenRozlozeni,
  aplikujPredvolbu,
  rozptylNahodne,
  exportujGraf,
} from "/jadro.mjs";

const $ = (id) => document.getElementById(id);

const canvas = $("graph-canvas");
const ctx = canvas.getContext("2d");

let aktualniGraf = null;
let aktualniKlic = null;
let stav = null;
let bezi = true;
let vybranyUzelId = null;
let vybranaHranaId = null;
let hledanyText = "";
let aktivniBeh = null;

function normalizuj(s) {
  return String(s ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

function spocitejZvyrazneni() {
  const dotaz = normalizuj(hledanyText.trim());
  if (dotaz) {
    const uzly = new Set();
    const hrany = new Set();
    for (const n of stav.nodes) {
      const hay = normalizuj(`${n.label} ${n.id} ${n.kind} ${n.group ?? ""}`);
      if (hay.includes(dotaz)) uzly.add(n.id);
    }
    for (const e of stav.edges) {
      const hay = normalizuj(`${e.label ?? ""} ${e.kind} ${e.id}`);
      if (hay.includes(dotaz) || (uzly.has(e.from) && uzly.has(e.to))) {
        hrany.add(e.id);
        uzly.add(e.from);
        uzly.add(e.to);
      }
    }
    return { aktivni: true, rezim: "hledani", uzly, hrany };
  }
  if (vybranyUzelId) {
    const uzly = new Set([vybranyUzelId]);
    const hrany = new Set();
    for (const e of stav.edges) {
      if (e.from === vybranyUzelId || e.to === vybranyUzelId) {
        hrany.add(e.id);
        uzly.add(e.from);
        uzly.add(e.to);
      }
    }
    return { aktivni: true, rezim: "uzel", uzly, hrany };
  }
  if (vybranaHranaId) {
    const e = stav.edges.find((x) => x.id === vybranaHranaId);
    if (e) {
      return { aktivni: true, rezim: "hrana", uzly: new Set([e.from, e.to]), hrany: new Set([e.id]) };
    }
  }
  return { aktivni: false, rezim: null, uzly: null, hrany: null };
}

function klicUlozeni() {
  return aktualniKlic ? `laborator:platno:draft:${aktualniKlic}` : null;
}

function ulozKoncept() {
  const klic = klicUlozeni();
  if (!klic || !stav) return;
  try {
    localStorage.setItem(klic, JSON.stringify(exportujGraf(stav, aktualniGraf ?? {})));
  } catch {}
}

function nactiKoncept(klic) {
  try {
    const raw = localStorage.getItem(`laborator:platno:draft:${klic}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function smazKoncept() {
  const klic = klicUlozeni();
  if (!klic) return;
  try { localStorage.removeItem(klic); } catch {}
}

// Kamera (svět -> obrazovka)
const kamera = { x: 0, y: 0, zoom: 1 };

// Víceprsté gesto (pinch-to-zoom na mobilu)
const aktivniPrsty = new Map();
let pinch = null;

// Stav ukazatele (táhnutí uzlu nebo posun plochy)
const tah = {
  aktivni: false,
  typ: null, // "node" | "pan"
  uzel: null,
  puvodnePinned: false,
  uzelZamknutTahem: false,
  kandidatUzel: null,
  kandidatHrana: null,
  bylPinch: false,
  startX: 0,
  startY: 0,
  kamStartX: 0,
  kamStartY: 0,
  pohnulSe: false,
};

function jeMobil() {
  return window.innerWidth <= 820;
}

function aktualizujTlacitkaBehu() {
  $("btn-toggle").textContent = bezi ? "⏸ Pauza" : "▶ Běh";
  $("fab-toggle").textContent = bezi ? "⏸" : "▶";
}

function nastavPanel(otevreny) {
  $("sidebar").classList.toggle("collapsed", !otevreny);
  $("btn-panel-toggle").textContent = otevreny ? "✕ Panel" : "☰ Panel";
  obnovInspektor();
  setTimeout(() => {
    upravVelikostCanvasu();
    vykresli();
  }, 20);
}

function nastavHorniListu(otevrena) {
  $("topbar-extra").classList.toggle("collapsed", !otevrena);
  $("btn-topbar-toggle").textContent = otevrena ? "▲ Lišta" : "⚙ Lišta";
  setTimeout(() => {
    upravVelikostCanvasu();
    vykresli();
  }, 20);
}

function ukazZpravu(text, jeChyba = false) {
  const el = $("status-banner");
  el.textContent = text;
  el.classList.toggle("error", jeChyba);
  el.hidden = false;
  clearTimeout(ukazZpravu._t);
  ukazZpravu._t = setTimeout(() => { el.hidden = true; }, 4500);
}

function obrazovkaNaSvet(sx, sy) {
  return {
    x: (sx - kamera.x) / kamera.zoom,
    y: (sy - kamera.y) / kamera.zoom,
  };
}

function priblizVeStredu(faktor) {
  const rect = canvas.getBoundingClientRect();
  const sx = rect.width / 2;
  const sy = rect.height / 2;
  const pred = obrazovkaNaSvet(sx, sy);
  kamera.zoom = Math.min(3, Math.max(0.2, kamera.zoom * faktor));
  kamera.x = sx - pred.x * kamera.zoom;
  kamera.y = sy - pred.y * kamera.zoom;
  vykresli();
}

function vycentrujPohled() {
  if (!stav || stav.nodes.length === 0) return;
  const rect = canvas.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const n of stav.nodes) {
    minX = Math.min(minX, n.x - n.radius - 40);
    maxX = Math.max(maxX, n.x + n.radius + 40);
    minY = Math.min(minY, n.y - n.radius - 40);
    maxY = Math.max(maxY, n.y + n.radius + 40);
  }
  const w = Math.max(100, maxX - minX);
  const h = Math.max(100, maxY - minY);
  const zoom = Math.min(1.3, Math.max(0.22, Math.min((rect.width - 30) / w, (rect.height - 64) / h)));
  kamera.zoom = zoom;
  kamera.x = rect.width / 2 - ((minX + maxX) / 2) * zoom;
  kamera.y = rect.height / 2 - ((minY + maxY) / 2) * zoom;
}

function upravVelikostCanvasu() {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const cilW = Math.max(1, Math.round(rect.width * dpr));
  const cilH = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== cilW || canvas.height !== cilH) {
    canvas.width = cilW;
    canvas.height = cilH;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

// --- Kreslení ---

function spocitejKrivostiHran(edges) {
  const skupiny = new Map();
  for (const e of edges) {
    const klic = e.from < e.to ? `${e.from}::${e.to}` : `${e.to}::${e.from}`;
    if (!skupiny.has(klic)) skupiny.set(klic, []);
    skupiny.get(klic).push(e);
  }
  const offsety = new Map();
  for (const seznam of skupiny.values()) {
    const n = seznam.length;
    for (let i = 0; i < n; i++) {
      const e = seznam[i];
      const smer = e.from < e.to ? 1 : -1;
      const posun = n === 1 ? 0 : (i - (n - 1) / 2) * 34 * smer;
      offsety.set(e.id, posun);
    }
  }
  return offsety;
}

function bodyKrivkyHrany(a, b, krivost) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  return { cx: mx + nx * krivost, cy: my + ny * krivost };
}

function nakresliTvarUzlu(n) {
  const r = n.radius;
  const shape = n.style?.shape ?? "pill";
  ctx.beginPath();
  if (shape === "circle") {
    ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
  } else if (shape === "diamond") {
    ctx.moveTo(n.x, n.y - r * 1.15);
    ctx.lineTo(n.x + r * 1.25, n.y);
    ctx.lineTo(n.x, n.y + r * 1.15);
    ctx.lineTo(n.x - r * 1.25, n.y);
    ctx.closePath();
  } else if (shape === "hex") {
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const px = n.x + Math.cos(a) * r * 1.12;
      const py = n.y + Math.sin(a) * r * 1.12;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else if (shape === "rect") {
    const w = Math.max(r * 2.5, n.label.length * 6.8 + 22);
    const h = r * 1.55;
    ctx.roundRect(n.x - w / 2, n.y - h / 2, w, h, 8);
  } else {
    const w = Math.max(r * 2.4, n.label.length * 6.6 + 24);
    const h = r * 1.45;
    ctx.roundRect(n.x - w / 2, n.y - h / 2, w, h, h / 2);
  }
}

function vykresli() {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const cilW = Math.max(1, Math.round(rect.width * dpr));
  const cilH = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== cilW || canvas.height !== cilH) {
    canvas.width = cilW;
    canvas.height = cilH;
  }
  // Vždy vymazat celý fyzický buffer v identitě (1:1) a pak znovu nastavit dpr:
  // brání rozmazaným stopám na Android Chrome po návratu z jiné appky nebo změně viewportu.
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!stav) return;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.save();
  ctx.translate(kamera.x, kamera.y);
  ctx.scale(kamera.zoom, kamera.zoom);

  // Rámeček ohraničení plochy (bounds)
  if (stav.bounds.mode !== "none") {
    ctx.save();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.28)";
    ctx.lineWidth = 1.5 / kamera.zoom;
    ctx.setLineDash([6, 6]);
    ctx.strokeRect(0, 0, stav.bounds.width, stav.bounds.height);
    ctx.restore();
  }

  // Zvýraznění sousedů vybraného prvku nebo výsledků hledání (vzor Domov GraphView)
  const fokus = spocitejZvyrazneni();

  // Hrany
  const krivosti = spocitejKrivostiHran(stav.edges);
  for (const e of stav.edges) {
    const a = stav.nodes[e.fromIdx];
    const b = stav.nodes[e.toIdx];
    if (!a || !b) continue;

    const jeVybrana = e.id === vybranaHranaId;
    const jeAktivni = !fokus.aktivni || fokus.hrany.has(e.id);
    const krivost = krivosti.get(e.id) ?? 0;
    const { cx, cy } = bodyKrivkyHrany(a, b, krivost);
    const barva = e.style?.color ?? "#64748b";
    const sirka = (e.style?.width ?? 1.8) + (jeVybrana ? 1.8 : fokus.aktivni && jeAktivni ? 0.6 : 0);

    ctx.save();
    if (!jeAktivni) ctx.globalAlpha = 0.14;
    ctx.strokeStyle = jeVybrana ? "#38bdf8" : barva;
    ctx.lineWidth = sirka;
    if (e.style?.line === "dashed") ctx.setLineDash([7, 5]);
    else if (e.style?.line === "dotted") ctx.setLineDash([2.5, 4.5]);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(cx, cy, b.x, b.y);
    ctx.stroke();

    // Šipka u směrované hrany
    if (e.directed) {
      const t = 0.78;
      const px = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * cx + t * t * b.x;
      const py = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * cy + t * t * b.y;
      const tx = 2 * (1 - t) * (cx - a.x) + 2 * t * (b.x - cx);
      const ty = 2 * (1 - t) * (cy - a.y) + 2 * t * (b.y - cy);
      const uhel = Math.atan2(ty, tx);
      const delka = 9;
      ctx.setLineDash([]);
      ctx.fillStyle = jeVybrana ? "#38bdf8" : barva;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - delka * Math.cos(uhel - 0.42), py - delka * Math.sin(uhel - 0.42));
      ctx.lineTo(px - delka * Math.cos(uhel + 0.42), py - delka * Math.sin(uhel + 0.42));
      ctx.closePath();
      ctx.fill();
    }

    // Popisek hrany ve středu křivky (při fokusu skryjeme neaktivní popisky, ať nezaclánějí)
    if (e.label && jeAktivni) {
      const lx = 0.25 * a.x + 0.5 * cx + 0.25 * b.x;
      const ly = 0.25 * a.y + 0.5 * cy + 0.25 * b.y;
      ctx.setLineDash([]);
      ctx.font = "11px system-ui, sans-serif";
      const tw = ctx.measureText(e.label).width;
      ctx.fillStyle = "rgba(11, 17, 32, 0.82)";
      ctx.fillRect(lx - tw / 2 - 4, ly - 8, tw + 8, 16);
      ctx.fillStyle = jeVybrana ? "#e0f2fe" : "#cbd5e1";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(e.label, lx, ly);
    }
    ctx.restore();
  }

  // Uzly
  for (const n of stav.nodes) {
    const jeVybrany = n.id === vybranyUzelId;
    const jeAktivni = !fokus.aktivni || fokus.uzly.has(n.id);
    const barva = n.style?.color ?? "#3b82f6";
    ctx.save();
    const zakladAlpha = jeAktivni ? 1 : 0.22;
    ctx.globalAlpha = zakladAlpha;
    nakresliTvarUzlu(n);
    ctx.fillStyle = "#111827";
    ctx.fill();
    ctx.lineWidth = jeVybrany ? 3.2 : 2;
    ctx.strokeStyle = jeVybrany ? "#f8fafc" : barva;
    ctx.stroke();

    ctx.globalAlpha = zakladAlpha * 0.22;
    ctx.fillStyle = barva;
    ctx.fill();
    ctx.globalAlpha = zakladAlpha;

    ctx.font = "600 12px system-ui, sans-serif";
    ctx.fillStyle = "#f1f5f9";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(n.label, n.x, n.y);

    // Značka kotvy (pinned)
    if (n.pinned) {
      ctx.beginPath();
      ctx.arc(n.x + n.radius * 0.85, n.y - n.radius * 0.72, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = "#f59e0b";
      ctx.fill();
      ctx.strokeStyle = "#0b1120";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Odznak stavu offline běhu (L2)
    const behUzlu = aktivniBeh?.nodes?.[n.id];
    if (behUzlu) {
      const paleta = {
        done: { bg: "#16a34a", fg: "#ffffff", znak: "✓" },
        waiting_human: { bg: "#f59e0b", fg: "#0b1120", znak: "⏸" },
        rejected: { bg: "#ef4444", fg: "#ffffff", znak: "✕" },
        error: { bg: "#dc2626", fg: "#ffffff", znak: "!" },
        skipped: { bg: "#475569", fg: "#e2e8f0", znak: "–" },
        pending: { bg: "#334155", fg: "#94a3b8", znak: "…" },
        running: { bg: "#0284c7", fg: "#ffffff", znak: "▶" },
      };
      const styl = paleta[behUzlu.status] ?? paleta.pending;
      const bx = n.x - n.radius * 0.92;
      const by = n.y - n.radius * 0.78;
      ctx.beginPath();
      ctx.arc(bx, by, 8.5, 0, Math.PI * 2);
      ctx.fillStyle = styl.bg;
      ctx.fill();
      ctx.strokeStyle = "#0b1120";
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.font = "700 10px system-ui, sans-serif";
      ctx.fillStyle = styl.fg;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(styl.znak, bx, by + 0.5);
    }
    ctx.restore();
  }

  ctx.restore();

  $("hud-title").textContent = stav.title;
  const stavText =
    stav.layout.mode === "pinned"
      ? "zamknuto"
      : stav.layout.mode === "random"
        ? "náhodně"
        : stav.settled
          ? "rovnováha"
          : bezi
            ? "běží"
            : "pauza";
  const hledaniInfo =
    fokus.rezim === "hledani" ? ` · nalezeno ${fokus.uzly.size} uzlů` : "";
  $("hud-stats").textContent =
    `${stav.nodes.length} uzlů · ${stav.edges.length} vztahů · krok ${stav.stepCount} · ${stavText}${hledaniInfo}`;
}

function najdiUzel(wx, wy) {
  for (let i = stav.nodes.length - 1; i >= 0; i--) {
    const n = stav.nodes[i];
    const rx = Math.max(n.radius * 1.35, n.label.length * 3.5 + 14);
    const ry = n.radius * 1.25;
    const dx = (wx - n.x) / rx;
    const dy = (wy - n.y) / ry;
    if (dx * dx + dy * dy <= 1) return n;
  }
  return null;
}

function najdiHranu(wx, wy) {
  const krivosti = spocitejKrivostiHran(stav.edges);
  let nej = null;
  let minD = 14 / kamera.zoom;
  for (const e of stav.edges) {
    const a = stav.nodes[e.fromIdx];
    const b = stav.nodes[e.toIdx];
    const { cx, cy } = bodyKrivkyHrany(a, b, krivosti.get(e.id) ?? 0);
    for (let s = 1; s < 16; s++) {
      const t = s / 16;
      const px = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * cx + t * t * b.x;
      const py = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * cy + t * t * b.y;
      const d = Math.hypot(wx - px, wy - py);
      if (d < minD) {
        minD = d;
        nej = e;
      }
    }
  }
  return nej;
}

// --- Synchronizace formulářů ---

function obnovOvladaceFyziky() {
  if (!stav) return;
  $("select-mode").value = stav.layout.mode;
  $("in-bounds").value = stav.bounds.mode;
  $("in-seed").value = stav.physics.seed;
  $("in-repulsion").value = stav.physics.repulsion;
  $("val-repulsion").textContent = String(stav.physics.repulsion);
  $("in-gravity").value = stav.physics.gravity;
  $("val-gravity").textContent = stav.physics.gravity.toFixed(3);
  $("in-damping").value = stav.physics.damping;
  $("val-damping").textContent = stav.physics.damping.toFixed(3);
  $("in-collision").value = stav.physics.collision_strength;
  $("val-collision").textContent = stav.physics.collision_strength.toFixed(2);
  $("in-maxspeed").value = stav.physics.max_speed;
  $("val-maxspeed").textContent = String(stav.physics.max_speed);
}

function obnovPredvolby() {
  const sel = $("select-preset");
  sel.innerHTML = "";
  const prazdna = document.createElement("option");
  prazdna.value = "";
  prazdna.textContent = "— vlastní —";
  sel.appendChild(prazdna);
  for (const p of stav.presets) {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = p.label;
    sel.appendChild(opt);
  }
}

function obnovInspektor() {
  const uzel = stav?.nodes.find((n) => n.id === vybranyUzelId) ?? null;
  const hrana = stav?.edges.find((e) => e.id === vybranaHranaId) ?? null;

  $("inspector-empty").hidden = Boolean(uzel || hrana);
  $("inspector-node").hidden = !uzel;
  $("inspector-edge").hidden = !hrana;

  const selBar = $("selection-bar");
  const panelZavreny = $("sidebar").classList.contains("collapsed");
  if ((uzel || hrana) && panelZavreny) {
    selBar.hidden = false;
    if (uzel) {
      $("sel-summary").textContent = `${uzel.label} (${uzel.kind})${uzel.pinned ? " · kotva" : ""}`;
      $("sel-pin").hidden = false;
      $("sel-pin").textContent = uzel.pinned ? "🔓 Odemknout" : "📌 Zamknout";
    } else if (hrana) {
      const tok =
        hrana.data && typeof hrana.data.flow === "number" && typeof hrana.data.capacity === "number"
          ? ` · tok ${hrana.data.flow}/${hrana.data.capacity}`
          : "";
      $("sel-summary").textContent = `${hrana.label || hrana.kind} (${hrana.from} → ${hrana.to})${tok}`;
      $("sel-pin").hidden = true;
    }
  } else {
    selBar.hidden = true;
  }

  if (uzel) {
    $("node-label").value = uzel.label;
    $("node-kind").value = uzel.kind;
    $("node-shape").value = uzel.style?.shape ?? "pill";
    $("node-color").value = uzel.style?.color ?? "#3b82f6";
    $("node-pinned").checked = uzel.pinned;
    $("node-mass").value = uzel.mass;
    $("node-radius").value = uzel.radius;
    $("node-charge").value = uzel.charge;
    $("node-vx").value = Number(uzel.vx.toFixed(2));
    $("node-vy").value = Number(uzel.vy.toFixed(2));
    const info = {};
    if (uzel.ref) info.ref = uzel.ref;
    if (uzel.data) info.data = uzel.data;
    const behUzlu = aktivniBeh?.nodes?.[uzel.id];
    if (behUzlu) {
      info.beh = {
        status: behUzlu.status,
        ...(behUzlu.output !== null ? { output: behUzlu.output } : {}),
        ...(behUzlu.error ? { error: behUzlu.error } : {}),
      };
    }
    $("node-data").textContent = Object.keys(info).length ? JSON.stringify(info, null, 2) : "(bez dat)";
  }

  if (hrana) {
    $("edge-endpoints").textContent = `${hrana.from} → ${hrana.to} (${hrana.id})`;
    $("edge-label").value = hrana.label ?? "";
    $("edge-kind").value = hrana.kind;
    $("edge-line").value = hrana.style?.line ?? "solid";
    $("edge-color").value = hrana.style?.color ?? "#64748b";
    $("edge-directed").checked = hrana.directed;
    const f = hrana.forces ?? {};
    $("edge-attract").value = f.attract ?? 0;
    $("val-e-attract").textContent = Number(f.attract ?? 0).toFixed(2);
    $("edge-repel").value = f.repel ?? 0;
    $("val-e-repel").textContent = Number(f.repel ?? 0).toFixed(2);
    $("edge-ideal").value = f.ideal_distance ?? "";
    $("edge-stiff").value = f.stiffness ?? 0;
    $("edge-min-dist").value = f.min_distance ?? "";
    $("edge-max-dist").value = f.max_distance ?? "";
    $("edge-asym").checked = Boolean(f.asymmetric);
    $("edge-data").textContent = hrana.data ? JSON.stringify(hrana.data, null, 2) : "(bez dat)";
  }
}

function obnovSelectyProNovouHranu() {
  if (!stav) return;
  for (const id of ["new-edge-from", "new-edge-to"]) {
    const sel = $(id);
    sel.innerHTML = "";
    for (const n of stav.nodes) {
      const opt = document.createElement("option");
      opt.value = n.id;
      opt.textContent = `${n.label} (${n.id})`;
      sel.appendChild(opt);
    }
  }
  if (stav.nodes.length >= 2) {
    $("new-edge-from").value = vybranyUzelId ?? stav.nodes[0].id;
    $("new-edge-to").value = stav.nodes.find((n) => n.id !== $("new-edge-from").value)?.id ?? stav.nodes[1].id;
  }
}

function obnovPanelBehu() {
  const clearBtn = $("btn-run-clear");
  const metrics = $("run-metrics");
  const gateBox = $("run-gate-box");
  const gateBar = $("gate-bar");

  if (!aktivniBeh) {
    clearBtn.hidden = true;
    metrics.hidden = true;
    gateBox.hidden = true;
    gateBar.hidden = true;
    $("run-summary").textContent =
      "Spustí směrované uzly v pořadí DAG přes offline fake poskytovatele (bez API) a zastaví se na lidské bráně.";
    return;
  }

  clearBtn.hidden = false;
  const stavyPopisky = {
    done: "Hotovo ✓",
    waiting_human: "Čeká na schválení ⏸",
    rejected: "Zamítnuto ✕",
    error: "Chyba !",
    running: "Běží…",
  };
  const popis = stavyPopisky[aktivniBeh.status] ?? aktivniBeh.status;
  const celkemTokenu = aktivniBeh.summary?.total_tokens ?? 0;
  const volani = aktivniBeh.usage?.length ?? 0;
  const hotovych = Object.values(aktivniBeh.nodes ?? {}).filter((n) => n.status === "done").length;
  const celkemUzlu = Object.keys(aktivniBeh.nodes ?? {}).length;

  $("run-summary").textContent = `Stav běhu: ${popis}`;
  metrics.hidden = false;
  metrics.textContent =
    `Uzly: ${hotovych}/${celkemUzlu} hotovo · Volání LLM (offline): ${volani} · Tokeny (llm_usage v2): ${celkemTokenu} · Cena: 0 Kč`;

  const cekajiciId = aktivniBeh.waiting_nodes?.[0] ?? null;
  if (aktivniBeh.status === "waiting_human" && cekajiciId) {
    const cekajici = aktivniBeh.nodes[cekajiciId];
    const nazev = `${cekajici?.label ?? cekajiciId} (${cekajiciId})`;
    gateBox.hidden = false;
    $("run-gate-text").textContent = `Brána čeká na rozhodnutí: ${nazev}`;
    gateBar.hidden = false;
    $("gate-bar-label").textContent = nazev;
  } else {
    gateBox.hidden = true;
    gateBar.hidden = true;
  }
}

async function spustOfflineBeh() {
  if (!stav) return;
  const graf = exportujGraf(stav, aktualniGraf ?? {});
  const resp = await fetch("/api/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ graph: graf }),
  });
  const data = await resp.json();
  if (!resp.ok || !data.ok) {
    ukazZpravu(`Spuštění selhalo: ${data.error ?? (data.errors ?? []).join("; ")}`, true);
    return;
  }
  aktivniBeh = data.run;
  obnovPanelBehu();
  obnovInspektor();
  vykresli();
  if (aktivniBeh.status === "waiting_human") {
    ukazZpravu("Běh dorazil k lidské bráně — schval nebo zamítni pokračování.");
  } else {
    ukazZpravu(`Offline běh skončil se stavem: ${aktivniBeh.status} (0 Kč).`);
  }
}

async function rozhodniBranu(decision) {
  const cekajiciId = aktivniBeh?.waiting_nodes?.[0];
  if (!aktivniBeh || !cekajiciId) return;
  const note = $("gate-bar-note").value.trim() || null;
  const resp = await fetch("/api/run/resume", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      run_id: aktivniBeh.id,
      node_id: cekajiciId,
      decision,
      note,
    }),
  });
  const data = await resp.json();
  if (!resp.ok || !data.ok) {
    ukazZpravu(`Pokračování selhalo: ${data.error ?? "neznámá chyba"}`, true);
    return;
  }
  $("gate-bar-note").value = "";
  aktivniBeh = data.run;
  obnovPanelBehu();
  obnovInspektor();
  vykresli();
  ukazZpravu(
    decision === "approve"
      ? `Schváleno — běh dokončen (${aktivniBeh.status}).`
      : "Brána zamítnuta — navazující uzly byly přeskočeny.",
  );
}

function nactiGraf(graf, { vycentrovat = true } = {}) {
  aktualniGraf = graf;
  stav = vytvorStav(graf);
  vybranyUzelId = null;
  vybranaHranaId = null;
  aktivniBeh = null;
  const celkemVazeb = graf.meta?.total_source_relations;
  if (typeof celkemVazeb === "number") {
    $("lbl-eko-all").textContent = `Všech ${celkemVazeb} vazeb`;
  }
  obnovPredvolby();
  obnovOvladaceFyziky();
  obnovPanelBehu();
  obnovInspektor();
  upravVelikostCanvasu();
  if (vycentrovat) vycentrujPohled();
  vykresli();
}

async function nactiUkazkuPodleKlice(klic, { ignorujKoncept = false } = {}) {
  aktualniKlic = klic;
  $("wrap-eko-all").hidden = klic !== "ekosystem";
  const pouzijVse58 = klic === "ekosystem" && $("chk-eko-all").checked;
  const konceptKlic = pouzijVse58 ? `${klic}-all` : klic;
  aktualniKlic = konceptKlic;

  if (!ignorujKoncept) {
    const ulozeny = nactiKoncept(konceptKlic);
    if (ulozeny) {
      nactiGraf(ulozeny);
      ukazZpravu("Obnoveny tvé rozpracované úpravy (tlačítko ↺ Obnovit vrátí výchozí).");
      return;
    }
  }

  const query = pouzijVse58 ? "?grouped=0" : "";
  const resp = await fetch(`/api/examples/${encodeURIComponent(klic)}${query}`);
  if (!resp.ok) {
    ukazZpravu("Nepodařilo se načíst ukázku.", true);
    return;
  }
  const graf = await resp.json();
  nactiGraf(graf);
}

// --- Události myši a dotyku (včetně pinch-to-zoom) ---

function zrusTahUzlu() {
  if (tah.uzelZamknutTahem && tah.uzel) {
    tah.uzel.pinned = tah.puvodnePinned;
  }
  tah.aktivni = false;
  tah.uzel = null;
  tah.uzelZamknutTahem = false;
  canvas.classList.remove("dragging");
}

canvas.addEventListener("pointerdown", (ev) => {
  if (!stav) return;
  const rect = canvas.getBoundingClientRect();
  const sx = ev.clientX - rect.left;
  const sy = ev.clientY - rect.top;
  aktivniPrsty.set(ev.pointerId, { sx, sy });
  canvas.setPointerCapture(ev.pointerId);

  // Na mobilu klepnutí na plátno sbalí otevřený panel, ať nebrání výhledu
  if (jeMobil() && !$("sidebar").classList.contains("collapsed")) {
    nastavPanel(false);
  }

  // Dva prsty = pinch-to-zoom (nikdy nemění výběr ani neposouvá uzel)
  if (aktivniPrsty.size === 2) {
    tah.bylPinch = true;
    tah.kandidatUzel = null;
    tah.kandidatHrana = null;
    zrusTahUzlu();
    const [p1, p2] = [...aktivniPrsty.values()];
    pinch = {
      vzdalenost: Math.hypot(p2.sx - p1.sx, p2.sy - p1.sy) || 1,
      zoomStart: kamera.zoom,
      stredSvet: obrazovkaNaSvet((p1.sx + p2.sx) / 2, (p1.sy + p2.sy) / 2),
    };
    return;
  }

  if (aktivniPrsty.size > 2) return;

  const { x: wx, y: wy } = obrazovkaNaSvet(sx, sy);
  const uzel = najdiUzel(wx, wy);
  tah.aktivni = true;
  tah.startX = sx;
  tah.startY = sy;
  tah.pohnulSe = false;
  tah.bylPinch = false;
  tah.uzelZamknutTahem = false;
  tah.kandidatUzel = uzel;
  tah.kandidatHrana = uzel ? null : najdiHranu(wx, wy);
  canvas.classList.add("dragging");

  if (uzel) {
    tah.typ = "node";
    tah.uzel = uzel;
    tah.puvodnePinned = uzel.pinned;
  } else {
    tah.typ = "pan";
    tah.kamStartX = kamera.x;
    tah.kamStartY = kamera.y;
  }
});

canvas.addEventListener("pointermove", (ev) => {
  if (!stav || !aktivniPrsty.has(ev.pointerId)) return;
  const rect = canvas.getBoundingClientRect();
  const sx = ev.clientX - rect.left;
  const sy = ev.clientY - rect.top;
  aktivniPrsty.set(ev.pointerId, { sx, sy });

  if (aktivniPrsty.size === 2 && pinch) {
    const [p1, p2] = [...aktivniPrsty.values()];
    const novaVzd = Math.hypot(p2.sx - p1.sx, p2.sy - p1.sy) || 1;
    const stredX = (p1.sx + p2.sx) / 2;
    const stredY = (p1.sy + p2.sy) / 2;
    kamera.zoom = Math.min(3, Math.max(0.2, pinch.zoomStart * (novaVzd / pinch.vzdalenost)));
    kamera.x = stredX - pinch.stredSvet.x * kamera.zoom;
    kamera.y = stredY - pinch.stredSvet.y * kamera.zoom;
    vykresli();
    return;
  }

  if (!tah.aktivni) return;
  const prahPohybu = ev.pointerType === "touch" ? 8 : 4;
  if (!tah.pohnulSe && Math.hypot(sx - tah.startX, sy - tah.startY) <= prahPohybu) return;
  tah.pohnulSe = true;

  if (tah.typ === "node" && tah.uzel) {
    if (!tah.uzelZamknutTahem) {
      tah.uzel.pinned = true;
      tah.uzelZamknutTahem = true;
    }
    const { x: wx, y: wy } = obrazovkaNaSvet(sx, sy);
    tah.uzel.x = wx;
    tah.uzel.y = wy;
    tah.uzel.vx = 0;
    tah.uzel.vy = 0;
    stav.settled = false;
  } else if (tah.typ === "pan") {
    kamera.x = tah.kamStartX + (sx - tah.startX);
    kamera.y = tah.kamStartY + (sy - tah.startY);
  }
  vykresli();
});

function ukonciUkazatel(ev) {
  const bylTahUzlu = tah.aktivni && tah.typ === "node" && tah.pohnulSe;
  const cisteKlep = ev.type === "pointerup" && tah.aktivni && !tah.bylPinch && !tah.pohnulSe;
  const kandUzel = tah.kandidatUzel;
  const kandHrana = tah.kandidatHrana;

  aktivniPrsty.delete(ev.pointerId);
  if (aktivniPrsty.size < 2) pinch = null;
  if (aktivniPrsty.size === 0) {
    zrusTahUzlu();
    tah.kandidatUzel = null;
    tah.kandidatHrana = null;
    tah.bylPinch = false;
    if (cisteKlep) {
      if (kandUzel) {
        vybranyUzelId = kandUzel.id;
        vybranaHranaId = null;
      } else if (kandHrana) {
        vybranaHranaId = kandHrana.id;
        vybranyUzelId = null;
      } else {
        vybranyUzelId = null;
        vybranaHranaId = null;
      }
      obnovInspektor();
      vykresli();
    } else if (bylTahUzlu) {
      ulozKoncept();
    }
  }
  try { canvas.releasePointerCapture(ev.pointerId); } catch {}
}

canvas.addEventListener("pointerup", ukonciUkazatel);
canvas.addEventListener("pointercancel", ukonciUkazatel);

canvas.addEventListener("dblclick", (ev) => {
  if (!stav) return;
  const rect = canvas.getBoundingClientRect();
  const { x: wx, y: wy } = obrazovkaNaSvet(ev.clientX - rect.left, ev.clientY - rect.top);
  const uzel = najdiUzel(wx, wy);
  if (uzel) {
    uzel.pinned = !uzel.pinned;
    uzel.vx = 0;
    uzel.vy = 0;
    stav.settled = false;
    vybranyUzelId = uzel.id;
    obnovInspektor();
    ulozKoncept();
    vykresli();
  }
});

canvas.addEventListener("wheel", (ev) => {
  ev.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const sx = ev.clientX - rect.left;
  const sy = ev.clientY - rect.top;
  const pred = obrazovkaNaSvet(sx, sy);
  const faktor = ev.deltaY < 0 ? 1.1 : 0.9;
  kamera.zoom = Math.min(3, Math.max(0.2, kamera.zoom * faktor));
  kamera.x = sx - pred.x * kamera.zoom;
  kamera.y = sy - pred.y * kamera.zoom;
  vykresli();
}, { passive: false });

// --- Události lišty a panelu ---

$("select-example").addEventListener("change", (e) => nactiUkazkuPodleKlice(e.target.value));
$("chk-eko-all").addEventListener("change", () => nactiUkazkuPodleKlice($("select-example").value));

$("in-search").addEventListener("input", (e) => {
  hledanyText = e.target.value;
  vykresli();
});

$("in-search").addEventListener("keydown", (e) => {
  if (e.key !== "Enter" || !stav) return;
  const fokus = spocitejZvyrazneni();
  if (!fokus.aktivni || !fokus.uzly?.size) return;
  const prvniId = [...fokus.uzly][0];
  const uzel = stav.nodes.find((n) => n.id === prvniId);
  if (!uzel) return;
  const rect = canvas.getBoundingClientRect();
  kamera.x = rect.width / 2 - uzel.x * kamera.zoom;
  kamera.y = rect.height / 2 - uzel.y * kamera.zoom;
  if (fokus.uzly.size === 1) {
    vybranyUzelId = uzel.id;
    vybranaHranaId = null;
    obnovInspektor();
  }
  vykresli();
});

$("select-preset").addEventListener("change", (e) => {
  if (!stav || !e.target.value) return;
  aplikujPredvolbu(stav, e.target.value);
  obnovOvladaceFyziky();
  ulozKoncept();
  vykresli();
});

$("select-mode").addEventListener("change", (e) => {
  if (!stav) return;
  const cilovyRezim = e.target.value;
  const predchoziRezim = stav.layout.mode;
  const novaFyzika = { ...stav.physics };
  // Při přepnutí mezi silovým a volným režimem necháme jádro dosadit výchozí gravitaci a tlumení pro daný režim
  if (
    (cilovyRezim === "free" && predchoziRezim !== "free") ||
    (cilovyRezim === "force" && predchoziRezim === "free")
  ) {
    delete novaFyzika.gravity;
    delete novaFyzika.damping;
  }
  zmenRozlozeni(stav, {
    ...stav.layout,
    mode: cilovyRezim,
    bounds: { ...stav.bounds },
    physics: novaFyzika,
  });
  $("select-preset").value = "";
  obnovOvladaceFyziky();
  ulozKoncept();
  vykresli();
});

function prepniBeh() {
  bezi = !bezi;
  aktualizujTlacitkaBehu();
}

$("btn-toggle").addEventListener("click", prepniBeh);
$("fab-toggle").addEventListener("click", prepniBeh);
$("fab-zoom-in").addEventListener("click", () => priblizVeStredu(1.2));
$("fab-zoom-out").addEventListener("click", () => priblizVeStredu(1 / 1.2));
$("fab-fit").addEventListener("click", () => { vycentrujPohled(); vykresli(); });

$("btn-step").addEventListener("click", () => {
  if (!stav) return;
  bezi = false;
  aktualizujTlacitkaBehu();
  krok(stav);
  vykresli();
});

$("btn-settle").addEventListener("click", () => {
  if (!stav) return;
  const res = usad(stav, { maxSteps: 600 });
  ulozKoncept();
  vykresli();
  ukazZpravu(res.settled ? `Usazeno v rovnováze za ${res.steps} kroků.` : `Po ${res.steps} krocích stále v pohybu (energie ${res.energy.toFixed(3)}).`);
});

$("btn-shuffle").addEventListener("click", () => {
  if (!stav) return;
  const novySeed = (stav.physics.seed || 1) + 1;
  rozptylNahodne(stav, novySeed);
  $("in-seed").value = novySeed;
  ulozKoncept();
  vykresli();
});

$("btn-fit").addEventListener("click", () => {
  vycentrujPohled();
  vykresli();
});

$("btn-panel-toggle").addEventListener("click", () => {
  nastavPanel($("sidebar").classList.contains("collapsed"));
});

$("btn-panel-close").addEventListener("click", () => nastavPanel(false));

$("sel-edit").addEventListener("click", () => {
  nastavPanel(true);
  const target = vybranyUzelId ? $("inspector-node") : $("inspector-edge");
  target?.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

$("sel-pin").addEventListener("click", () => {
  const u = stav?.nodes.find((n) => n.id === vybranyUzelId);
  if (!u) return;
  u.pinned = !u.pinned;
  u.vx = 0;
  u.vy = 0;
  stav.settled = false;
  obnovInspektor();
  ulozKoncept();
  vykresli();
});

$("sel-clear").addEventListener("click", () => {
  vybranyUzelId = null;
  vybranaHranaId = null;
  obnovInspektor();
  vykresli();
});

$("btn-reset").addEventListener("click", () => {
  smazKoncept();
  nactiUkazkuPodleKlice($("select-example").value, { ignorujKoncept: true });
  ukazZpravu("Obnovena výchozí ukázka.");
});

$("btn-topbar-toggle").addEventListener("click", () => {
  nastavHorniListu($("topbar-extra").classList.contains("collapsed"));
});

$("btn-run-start").addEventListener("click", spustOfflineBeh);
$("btn-run-top").addEventListener("click", spustOfflineBeh);
$("btn-run-clear").addEventListener("click", () => {
  aktivniBeh = null;
  obnovPanelBehu();
  obnovInspektor();
  vykresli();
});
$("gate-approve").addEventListener("click", () => rozhodniBranu("approve"));
$("gate-reject").addEventListener("click", () => rozhodniBranu("reject"));
$("btn-panel-approve").addEventListener("click", () => rozhodniBranu("approve"));
$("btn-panel-reject").addEventListener("click", () => rozhodniBranu("reject"));

// Živé posuvníky fyziky
function aktualizujFyzikuZPanelu() {
  if (!stav) return;
  stav.bounds.mode = $("in-bounds").value;
  stav.layout.bounds = { ...stav.bounds };
  stav.physics.seed = Math.trunc(Number($("in-seed").value)) || 1;
  stav.physics.repulsion = Number($("in-repulsion").value);
  stav.physics.gravity = Number($("in-gravity").value);
  stav.physics.damping = Number($("in-damping").value);
  stav.physics.collision_strength = Number($("in-collision").value);
  stav.physics.max_speed = Number($("in-maxspeed").value);
  stav.layout.physics = { ...stav.physics };
  stav.settled = false;
  $("select-preset").value = "";
  obnovOvladaceFyziky();
  ulozKoncept();
}

for (const id of ["in-bounds", "in-seed", "in-repulsion", "in-gravity", "in-damping", "in-collision", "in-maxspeed"]) {
  $(id).addEventListener("input", aktualizujFyzikuZPanelu);
  $(id).addEventListener("change", aktualizujFyzikuZPanelu);
}

// Editor uzlu
function aktualizujVybranyUzel() {
  const u = stav?.nodes.find((n) => n.id === vybranyUzelId);
  if (!u) return;
  u.label = $("node-label").value || u.id;
  u.kind = ($("node-kind").value || "tile").toLowerCase().replace(/[^a-z0-9_.-]/g, "-").replace(/^[^a-z0-9]+/, "") || "tile";
  u.style = { ...(u.style ?? {}), shape: $("node-shape").value, color: $("node-color").value };
  u.pinned = $("node-pinned").checked;
  u.mass = Math.max(0.1, Number($("node-mass").value) || 1);
  u.radius = Math.max(8, Number($("node-radius").value) || 20);
  u.charge = Number($("node-charge").value) || 0;
  u.vx = Number($("node-vx").value) || 0;
  u.vy = Number($("node-vy").value) || 0;
  stav.settled = false;
  ulozKoncept();
  vykresli();
}

for (const id of ["node-label", "node-kind", "node-shape", "node-color", "node-pinned", "node-mass", "node-radius", "node-charge", "node-vx", "node-vy"]) {
  $(id).addEventListener("input", aktualizujVybranyUzel);
  $(id).addEventListener("change", aktualizujVybranyUzel);
}

$("btn-del-node").addEventListener("click", () => {
  if (!stav || !vybranyUzelId) return;
  const g = exportujGraf(stav, aktualniGraf ?? {});
  g.nodes = g.nodes.filter((n) => n.id !== vybranyUzelId);
  g.edges = g.edges.filter((e) => e.from !== vybranyUzelId && e.to !== vybranyUzelId);
  nactiGraf(g, { vycentrovat: false });
  ulozKoncept();
});

// Editor hrany
function aktualizujVybranouHranu() {
  const e = stav?.edges.find((x) => x.id === vybranaHranaId);
  if (!e) return;
  e.label = $("edge-label").value || null;
  e.kind = ($("edge-kind").value || "relation").toLowerCase().replace(/[^a-z0-9_.-]/g, "-").replace(/^[^a-z0-9]+/, "") || "relation";
  e.directed = $("edge-directed").checked;
  e.style = { ...(e.style ?? {}), line: $("edge-line").value, color: $("edge-color").value };
  const attract = Number($("edge-attract").value) || 0;
  const repel = Number($("edge-repel").value) || 0;
  const idealRaw = $("edge-ideal").value;
  const ideal = idealRaw !== "" && Number(idealRaw) > 0 ? Number(idealRaw) : null;
  const stiffness = Number($("edge-stiff").value) || 0;
  const minRaw = $("edge-min-dist").value;
  const minDistance = minRaw !== "" && Number(minRaw) >= 0 ? Number(minRaw) : null;
  const maxRaw = $("edge-max-dist").value;
  const maxDistance = maxRaw !== "" && Number(maxRaw) > 0 ? Number(maxRaw) : null;
  const asymmetric = $("edge-asym").checked;
  e.hasCustomForces = true;
  e.forces = {
    attract,
    repel,
    ideal_distance: ideal,
    stiffness,
    min_distance: minDistance,
    max_distance: maxDistance,
    asymmetric,
  };
  $("val-e-attract").textContent = attract.toFixed(2);
  $("val-e-repel").textContent = repel.toFixed(2);
  stav.settled = false;
  ulozKoncept();
  vykresli();
}

for (const id of ["edge-label", "edge-kind", "edge-line", "edge-color", "edge-directed", "edge-attract", "edge-repel", "edge-ideal", "edge-stiff", "edge-min-dist", "edge-max-dist", "edge-asym"]) {
  $(id).addEventListener("input", aktualizujVybranouHranu);
  $(id).addEventListener("change", aktualizujVybranouHranu);
}

$("btn-del-edge").addEventListener("click", () => {
  if (!stav || !vybranaHranaId) return;
  const g = exportujGraf(stav, aktualniGraf ?? {});
  g.edges = g.edges.filter((e) => e.id !== vybranaHranaId);
  nactiGraf(g, { vycentrovat: false });
  ulozKoncept();
});

// Přidávání uzlů a vztahů
$("btn-add-node").addEventListener("click", () => {
  if (!stav) return;
  const g = exportujGraf(stav, aktualniGraf ?? {});
  const cislo = g.nodes.length + 1;
  let id = `uzel-${cislo}`;
  while (g.nodes.some((n) => n.id === id)) id += "x";
  const stred = stav.physics.gravity_center;
  g.nodes.push({
    id,
    label: `Uzel ${cislo}`,
    kind: "tile",
    pos: { x: stred.x + ((cislo * 37) % 120) - 60, y: stred.y + ((cislo * 53) % 120) - 60 },
    pinned: false,
    mass: 1.5,
    radius: 22,
    charge: 1,
    style: { color: "#38bdf8", shape: "pill" },
  });
  nactiGraf(g, { vycentrovat: false });
  vybranyUzelId = id;
  obnovInspektor();
  ulozKoncept();
});

$("btn-add-edge").addEventListener("click", () => {
  if (!stav || stav.nodes.length < 2) {
    ukazZpravu("Pro vztah potřebuješ aspoň 2 uzly.", true);
    return;
  }
  obnovSelectyProNovouHranu();
  $("add-edge-box").hidden = false;
});

$("btn-cancel-edge").addEventListener("click", () => {
  $("add-edge-box").hidden = true;
});

$("btn-create-edge").addEventListener("click", () => {
  if (!stav) return;
  const from = $("new-edge-from").value;
  const to = $("new-edge-to").value;
  if (!from || !to || from === to) {
    ukazZpravu("Vyber dva různé uzly.", true);
    return;
  }
  const typ = $("new-edge-preset").value;
  const g = exportujGraf(stav, aktualniGraf ?? {});
  let id = `vztah-${g.edges.length + 1}`;
  while (g.edges.some((e) => e.id === id)) id += "x";

  const predvolba =
    typ === "attract"
      ? { kind: "attract", forces: { attract: 0.5 }, style: { color: "#22c55e", width: 2, line: "solid" } }
      : typ === "repel"
        ? { kind: "repel", forces: { repel: 0.65 }, style: { color: "#ef4444", width: 2, line: "dashed" } }
        : { kind: "equilibrium", forces: { ideal_distance: 170, stiffness: 0.3 }, style: { color: "#a855f7", width: 2, line: "solid" } };

  g.edges.push({
    id,
    from,
    to,
    directed: true,
    kind: predvolba.kind,
    label: $("new-edge-label").value.trim() || predvolba.kind,
    forces: predvolba.forces,
    style: predvolba.style,
  });
  $("add-edge-box").hidden = true;
  $("new-edge-label").value = "";
  nactiGraf(g, { vycentrovat: false });
  vybranaHranaId = id;
  obnovInspektor();
  ulozKoncept();
});

// Import / Export JSON (ověřený schématem graph v1 na serveru)
$("btn-export").addEventListener("click", async () => {
  if (!stav) return;
  const graf = exportujGraf(stav, aktualniGraf ?? {});
  const resp = await fetch("/api/validate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(graf),
  });
  const check = await resp.json();
  if (!check.ok) {
    ukazZpravu(`Export neprošel schématem: ${check.errors.join("; ")}`, true);
    return;
  }
  const blob = new Blob([JSON.stringify(graf, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${graf.id}.graph.v1.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  ukazZpravu(`Exportován platný graph v1 (${graf.id}).`);
});

$("btn-import").addEventListener("click", () => $("file-import").click());
$("file-import").addEventListener("change", async (ev) => {
  const soubor = ev.target.files?.[0];
  ev.target.value = "";
  if (!soubor) return;
  const text = await soubor.text();
  const resp = await fetch("/api/validate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: text,
  });
  const check = await resp.json();
  if (!check.ok) {
    ukazZpravu(`Neplatný graph v1: ${check.errors.join("; ")}`, true);
    return;
  }
  nactiGraf(JSON.parse(text));
  ulozKoncept();
  ukazZpravu(`Načten ověřený graf z ${soubor.name}.`);
});

// Animační smyčka
function smycka() {
  if (stav && bezi && (stav.layout.mode === "force" || stav.layout.mode === "free")) {
    if (!stav.settled || stav.layout.mode === "free") {
      krok(stav, 1);
      vykresli();
    }
  }
  requestAnimationFrame(smycka);
}

function prekresliPoZmeneOkna() {
  upravVelikostCanvasu();
  vykresli();
}

window.addEventListener("resize", prekresliPoZmeneOkna);
window.addEventListener("pageshow", prekresliPoZmeneOkna);
window.visualViewport?.addEventListener("resize", prekresliPoZmeneOkna);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) prekresliPoZmeneOkna();
});

async function start() {
  // Na mobilu začneme s čistým celoobrazovkovým grafem (lišta i panel sbalené)
  if (jeMobil()) {
    nastavPanel(false);
    nastavHorniListu(false);
  } else {
    nastavPanel(true);
    nastavHorniListu(true);
  }
  aktualizujTlacitkaBehu();
  upravVelikostCanvasu();

  const resp = await fetch("/api/examples");
  const { examples } = await resp.json();
  const sel = $("select-example");
  sel.innerHTML = "";
  for (const ex of examples) {
    const opt = document.createElement("option");
    opt.value = ex.key;
    opt.textContent = `${ex.title} (${ex.nodes}/${ex.edges})`;
    sel.appendChild(opt);
  }
  const vychozi = examples.some((e) => e.key === "adel") ? "adel" : examples[0]?.key;
  if (vychozi) {
    sel.value = vychozi;
    await nactiUkazkuPodleKlice(vychozi);
  }
  requestAnimationFrame(smycka);
}

start();
