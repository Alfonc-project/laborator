// Standalone interactive SVG city-map module for Adel 4X (M-0e4c4b4503cb).
// Pure ES module with zero external dependencies and zero game logic.
// Contract: mountMap(element, onSelect, options?) -> render(view)
//   view = {
//     lang: "cs" | "en",
//     sites: [{ id, kind, x, y, label }],
//     links: [{ id, from, to, open, capacity, flow }],
//     selected: string | null,
//     heroAt: string | null,
//   }

export const VIEWBOX_WIDTH = 1000;
export const VIEWBOX_HEIGHT = 680;
export const PAD_X = 90;
export const PAD_Y = 85;
export const NODE_RADIUS = 30;

export const I18N = Object.freeze({
  cs: Object.freeze({
    mapLabel: "Mapa města",
    zoomIn: "Přiblížit",
    zoomOut: "Oddálit",
    resetView: "Vycentrovat mapu",
    openLink: "Otevřený spoj",
    brokenLink: "Přerušený spoj",
    bridge: "Most",
    hero: "Hrdina",
    flowLabel: "Tok",
    closed: "přerušeno",
    siteKinds: Object.freeze({
      mine: "Důl",
      forge: "Kovárna",
      farm: "Statek",
      housing: "Bydlení",
      warehouse: "Sklad",
      default: "Místo",
    }),
  }),
  en: Object.freeze({
    mapLabel: "City map",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    resetView: "Reset camera",
    openLink: "Open link",
    brokenLink: "Broken link",
    bridge: "Bridge",
    hero: "Hero",
    flowLabel: "Flow",
    closed: "closed",
    siteKinds: Object.freeze({
      mine: "Mine",
      forge: "Forge",
      farm: "Farm",
      housing: "Housing",
      warehouse: "Warehouse",
      default: "Site",
    }),
  }),
});

// Swappable default cartographic theme inspired by adel-4x/docs/mapa.html.
export const DEFAULT_THEME = Object.freeze({
  id: "cartographic",
  name: { cs: "Kartografický", en: "Cartographic" },
  colors: Object.freeze({
    bgInner: "#f5edd5",
    bgOuter: "#cbbd96",
    grid: "#9b8c67",
    riverOuter: "#597970",
    riverInner: "#7bb3b0",
    riverHighlight: "#cbe9dc",
    ink: "#203b34",
    panelBg: "#fcf7e9ee",
    panelBorder: "#998c6888",
    labelBg: "#223b32",
    labelText: "#fff7dd",
    labelBorder: "#5c4e2e",
    selectedFill: "#ffdf84",
    selectedStroke: "#c97c1e",
    selectedText: "#2a2013",
    linkCasing: "#f1da9c",
    linkOpen: "#7a4c28",
    linkFlow: "#266858",
    linkIdle: "#8f8368",
    linkClosed: "#b53324",
    bridgeWood: "#8f5b2e",
    bridgeDeck: "#e5c589",
    badgeBg: "#fcf6e5",
    badgeBorder: "#7a6842",
    badgeText: "#23332c",
    closedBadgeBg: "#fff1ee",
    closedBadgeBorder: "#b53324",
    closedBadgeText: "#991f14",
    heroFill: "#1f4e78",
    heroStroke: "#f5d784",
    heroAccent: "#fff8df",
    siteFill: Object.freeze({
      mine: "#d9d3c1",
      forge: "#e8ceb8",
      farm: "#dbe6b8",
      housing: "#ecd9b7",
      warehouse: "#d4ddcf",
      default: "#e5dcc2",
    }),
    siteStroke: Object.freeze({
      mine: "#524c3f",
      forge: "#7f3c23",
      farm: "#4f6d31",
      housing: "#7c5230",
      warehouse: "#36564c",
      default: "#5b5542",
    }),
  }),
  icons: Object.freeze({
    mine: `<g stroke="#433428" stroke-width="1.6" stroke-linejoin="round">
      <path d="M-21 12 -15-7 -7-15 6-14 14-6 21 12Z" fill="#8f8b78"/>
      <path d="M-10 12V-4H10V12Z" fill="#2c2923"/>
      <path d="M-12 12V-5H-8V12M8 12V-5H12V12M-14-4V-8H14V-4Z" fill="#c7904e"/>
      <path d="M-6 15 -2 2M6 15 2 2M-5 11H5M-4 6H4" fill="none" stroke="#d8c39b" stroke-width="1.4"/>
    </g>`,
    forge: `<g stroke="#4c2c1d" stroke-width="1.6" stroke-linejoin="round">
      <rect x="-17" y="-4" width="34" height="17" rx="1.5" fill="#d9b98c"/>
      <path d="M-20-3 0-16 20-3Z" fill="#a8482d"/>
      <rect x="8" y="-17" width="6" height="11" fill="#6b5e55"/>
      <path d="M-8 13V4Q0 0 8 4V13Z" fill="#3a2319"/>
      <path d="M-4 12Q0 4 4 12Z" fill="#f39c38" stroke="none"/>
      <path d="M11-20Q14-24 11-26" fill="none" stroke="#857b72" stroke-width="2" stroke-linecap="round"/>
    </g>`,
    farm: `<g stroke="#4b5a28" stroke-width="1.5" stroke-linejoin="round">
      <path d="M-20 12Q-4 4 20 12V15H-20Z" fill="#d8b967"/>
      <path d="M-16 14L-4 8M-6 14L6 8M4 14L15 9" stroke="#a17b32" stroke-width="1.6"/>
      <rect x="-15" y="-5" width="18" height="14" fill="#f0d99f"/>
      <path d="M-18-4 -6-15 6-4Z" fill="#b45633"/>
      <path d="M10 9V-9M10-5 6-10M10-2 14-7M10 2 6-3M10 5 14 0" fill="none" stroke="#6c8b34" stroke-width="1.8" stroke-linecap="round"/>
    </g>`,
    housing: `<g stroke="#543c2a" stroke-width="1.5" stroke-linejoin="round">
      <rect x="-19" y="-2" width="15" height="14" fill="#efd8a1"/>
      <path d="M-21-1 -11.5-10 -2-1Z" fill="#b35436"/>
      <rect x="-2" y="-8" width="17" height="20" fill="#e2be84"/>
      <path d="M-4-7 6.5-18 17-7Z" fill="#97432a"/>
      <rect x="-14" y="4" width="4" height="8" fill="#5b412e" stroke="none"/>
      <rect x="4" y="-2" width="4" height="4" fill="#5b412e" stroke="none"/>
      <rect x="10" y="-2" width="4" height="4" fill="#5b412e" stroke="none"/>
      <rect x="5" y="5" width="5" height="7" fill="#5b412e" stroke="none"/>
    </g>`,
    warehouse: `<g stroke="#344a42" stroke-width="1.6" stroke-linejoin="round">
      <rect x="-19" y="-6" width="38" height="19" rx="1.5" fill="#d3c59e"/>
      <path d="M-21-6 0-16 21-6Z" fill="#527569"/>
      <rect x="-11" y="0" width="22" height="13" fill="#745838"/>
      <path d="M-11 0L11 13M11 0L-11 13" stroke="#cbb287" stroke-width="1.3"/>
      <rect x="-17" y="6" width="5" height="7" fill="#b9864a"/>
      <rect x="12" y="6" width="5" height="7" fill="#b9864a"/>
    </g>`,
    default: `<g stroke="#4b4738" stroke-width="1.6">
      <polygon points="0,-16 15,0 0,16 -15,0" fill="#d9c696"/>
      <circle r="5" fill="#5b6d5a"/>
    </g>`,
    hero: `<g stroke="#203142" stroke-width="1.2" stroke-linejoin="round">
      <path d="M0-9 3-3 9-2 4.5 2 6 8 0 5 -6 8 -4.5 2 -9-2 -3-3Z" fill="#f7da78"/>
    </g>`,
  }),
});

// Second swappable theme proving style swap without affecting coordinates or simulation state.
export const SCHEMATIC_THEME = Object.freeze({
  id: "schematic",
  name: { cs: "Schematický (tmavý)", en: "Schematic (dark)" },
  colors: Object.freeze({
    bgInner: "#1b2833",
    bgOuter: "#101820",
    grid: "#355066",
    riverOuter: "#163649",
    riverInner: "#1e4f6b",
    riverHighlight: "#3a7fa3",
    ink: "#e4eef6",
    panelBg: "#121e28ee",
    panelBorder: "#3a576e",
    labelBg: "#0d161e",
    labelText: "#eaf4fc",
    labelBorder: "#4e7491",
    selectedFill: "#ffd166",
    selectedStroke: "#ffd166",
    selectedText: "#101820",
    linkCasing: "#0e171f",
    linkOpen: "#6fb3d2",
    linkFlow: "#38d9a9",
    linkIdle: "#6c8499",
    linkClosed: "#ff6b6b",
    bridgeWood: "#f4a261",
    bridgeDeck: "#2b4257",
    badgeBg: "#13212e",
    badgeBorder: "#486b86",
    badgeText: "#e6f2fa",
    closedBadgeBg: "#3a161b",
    closedBadgeBorder: "#ff6b6b",
    closedBadgeText: "#ffc2c2",
    heroFill: "#ffd166",
    heroStroke: "#101820",
    heroAccent: "#101820",
    siteFill: Object.freeze({
      mine: "#283642",
      forge: "#3c2924",
      farm: "#243b2d",
      housing: "#2d2f45",
      warehouse: "#23393e",
      default: "#283540",
    }),
    siteStroke: Object.freeze({
      mine: "#9fb3c4",
      forge: "#f28f6b",
      farm: "#8ce09b",
      housing: "#b4b8ff",
      warehouse: "#76d7ea",
      default: "#8ea8bd",
    }),
  }),
  icons: Object.freeze({
    mine: `<g fill="none" stroke="#cfe0ee" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-13 11L0-12L13 11Z"/>
      <path d="M-5 11V2H5V11"/>
    </g>`,
    forge: `<g fill="none" stroke="#f7a889" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-14 6H14M-10 6V-4H6L14-10H-12V-4"/>
      <circle cx="0" cy="-11" r="2.5" fill="#f7a889"/>
    </g>`,
    farm: `<g fill="none" stroke="#9be8a8" stroke-width="2" stroke-linecap="round">
      <path d="M-13 9H13M-11 3H11M-8-3H8M0 11V-11M0-6L-5-10M0-3L5-7"/>
    </g>`,
    housing: `<g fill="none" stroke="#c7caff" stroke-width="2" stroke-linejoin="round">
      <path d="M-14 11V-2L-4-11L6-2V11Z"/>
      <path d="M3 11V1H14V11"/>
    </g>`,
    warehouse: `<g fill="none" stroke="#8de4f5" stroke-width="2" stroke-linejoin="round">
      <rect x="-14" y="-9" width="28" height="20" rx="2"/>
      <path d="M-14-1H14M0-1V11"/>
    </g>`,
    default: `<circle r="11" fill="none" stroke="#a6bfd4" stroke-width="2"/>`,
    hero: `<polygon points="0,-9 8,0 0,9 -8,0" fill="#101820" stroke="#fff7d6" stroke-width="1.3"/>`,
  }),
});

export function mergeTheme(base = DEFAULT_THEME, override = null) {
  if (!override || typeof override !== "object") return base;
  return {
    ...base,
    ...override,
    name: { ...(base.name ?? {}), ...(override.name ?? {}) },
    colors: {
      ...(base.colors ?? {}),
      ...(override.colors ?? {}),
      siteFill: { ...(base.colors?.siteFill ?? {}), ...(override.colors?.siteFill ?? {}) },
      siteStroke: { ...(base.colors?.siteStroke ?? {}), ...(override.colors?.siteStroke ?? {}) },
    },
    icons: {
      ...(base.icons ?? {}),
      ...(override.icons ?? {}),
    },
  };
}

export function escapeXml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function toFiniteNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function percentToCanvas(xPct, yPct) {
  const cx = clamp(toFiniteNumber(xPct, 50), 0, 100);
  const cy = clamp(toFiniteNumber(yPct, 50), 0, 100);
  return {
    x: Math.round((PAD_X + (cx / 100) * (VIEWBOX_WIDTH - 2 * PAD_X)) * 100) / 100,
    y: Math.round((PAD_Y + (cy / 100) * (VIEWBOX_HEIGHT - 2 * PAD_Y)) * 100) / 100,
  };
}

export function isBridgeLink(link) {
  if (!link || typeof link !== "object") return false;
  if (link.bridge === true || link.kind === "bridge") return true;
  const id = String(link.id ?? "").toLowerCase();
  return id.includes("bridge") || id.includes("most");
}

export function computeLinkGeometry(fromPt, toPt, parallelIndex = 0, parallelCount = 1) {
  const dx = toPt.x - fromPt.x;
  const dy = toPt.y - fromPt.y;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  const nx = -uy;
  const ny = ux;

  const trim = Math.min(NODE_RADIUS + 8, dist * 0.28);
  const sx = fromPt.x + ux * trim;
  const sy = fromPt.y + uy * trim;
  const ex = toPt.x - ux * trim;
  const ey = toPt.y - uy * trim;

  // Offset parallel links symmetrically on opposite sides of the straight segment.
  // Quadratic Bezier midpoint deviates by half of curveOffset, so 120 yields ~60px separation between two links.
  const centered = parallelIndex - (parallelCount - 1) / 2;
  const curveOffset = parallelCount > 1 ? centered * 120 : 0;
  const mx = (sx + ex) / 2 + nx * curveOffset;
  const my = (sy + ey) / 2 + ny * curveOffset;

  // Quadratic Bezier point at t = 0.5
  const midX = 0.25 * sx + 0.5 * mx + 0.25 * ex;
  const midY = 0.25 * sy + 0.5 * my + 0.25 * ey;

  // Tangent at t = 0.5 equals (ex - sx, ey - sy), normalized to (ux, uy).
  const angleDeg = (Math.atan2(ey - sy, ex - sx) * 180) / Math.PI;

  // Arrowhead point slightly before the target node (t = 0.78 on Bezier).
  const t = 0.78;
  const oneMinusT = 1 - t;
  const arrowX = oneMinusT * oneMinusT * sx + 2 * oneMinusT * t * mx + t * t * ex;
  const arrowY = oneMinusT * oneMinusT * sy + 2 * oneMinusT * t * my + t * t * ey;
  const tx = 2 * oneMinusT * (mx - sx) + 2 * t * (ex - mx);
  const ty = 2 * oneMinusT * (my - sy) + 2 * t * (ey - my);
  const arrowAngleDeg = (Math.atan2(ty, tx) * 180) / Math.PI;

  const d =
    parallelCount > 1
      ? `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`
      : `M ${sx.toFixed(1)} ${sy.toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)}`;

  return {
    d,
    sx,
    sy,
    ex,
    ey,
    mx,
    my,
    midX,
    midY,
    nx,
    ny,
    ux,
    uy,
    angleDeg,
    arrowX,
    arrowY,
    arrowAngleDeg,
    curveOffset,
    length: dist,
  };
}

export function normalizeView(view) {
  const src = view && typeof view === "object" ? view : {};
  const lang = src.lang === "en" ? "en" : "cs";
  const text = I18N[lang];

  const rawSites = Array.isArray(src.sites) ? src.sites : [];
  const sites = [];
  const siteMap = new Map();

  for (const item of rawSites) {
    if (!item || typeof item.id !== "string" || item.id.length === 0) continue;
    if (siteMap.has(item.id)) continue;
    const pos = percentToCanvas(item.x, item.y);
    const kind = typeof item.kind === "string" && item.kind.length > 0 ? item.kind : "default";
    const site = {
      id: item.id,
      kind,
      xPct: clamp(toFiniteNumber(item.x, 50), 0, 100),
      yPct: clamp(toFiniteNumber(item.y, 50), 0, 100),
      x: pos.x,
      y: pos.y,
      label: typeof item.label === "string" && item.label.length > 0 ? item.label : item.id,
    };
    sites.push(site);
    siteMap.set(site.id, site);
  }

  const rawLinks = Array.isArray(src.links) ? src.links : [];
  const validLinks = [];
  const pairGroups = new Map();

  for (const item of rawLinks) {
    if (!item || typeof item.id !== "string" || item.id.length === 0) continue;
    const fromSite = siteMap.get(item.from);
    const toSite = siteMap.get(item.to);
    if (!fromSite || !toSite) continue;
    const pairKey = [fromSite.id, toSite.id].sort().join("\u0000");
    if (!pairGroups.has(pairKey)) pairGroups.set(pairKey, []);
    const group = pairGroups.get(pairKey);
    const entry = {
      id: item.id,
      from: fromSite.id,
      to: toSite.id,
      open: item.open !== false,
      capacity: Math.max(0, toFiniteNumber(item.capacity, 0)),
      flow: Math.max(0, toFiniteNumber(item.flow, 0)),
      bridge: isBridgeLink(item),
      fromSite,
      toSite,
      pairKey,
      groupIndex: group.length,
    };
    group.push(entry);
    validLinks.push(entry);
  }

  const links = validLinks.map((entry) => {
    const group = pairGroups.get(entry.pairKey);
    // Keep canonical direction for normal offset so opposite-direction links curve apart cleanly.
    const reversed = entry.from > entry.to;
    const geom = computeLinkGeometry(
      entry.fromSite,
      entry.toSite,
      reversed ? group.length - 1 - entry.groupIndex : entry.groupIndex,
      group.length,
    );
    const utilization = entry.capacity > 0 ? clamp(entry.flow / entry.capacity, 0, 1.5) : 0;
    return {
      id: entry.id,
      from: entry.from,
      to: entry.to,
      open: entry.open,
      capacity: entry.capacity,
      flow: entry.flow,
      bridge: entry.bridge,
      utilization,
      geometry: geom,
    };
  });

  const selected = typeof src.selected === "string" && src.selected.length > 0 ? src.selected : null;
  const heroAt = typeof src.heroAt === "string" && siteMap.has(src.heroAt) ? src.heroAt : null;

  return { lang, text, sites, links, selected, heroAt };
}

function buildRiverMarkup(model, colors) {
  // Draw a subtle river passing beneath bridge links (if any) so bridges visually span water.
  const bridge = model.links.find((l) => l.bridge);
  if (!bridge) return "";
  const { midX, midY, nx, ny } = bridge.geometry;
  const span = 520;
  const x1 = midX - nx * span;
  const y1 = midY - ny * span;
  const x2 = midX + nx * span;
  const y2 = midY + ny * span;
  // Gentle S-curve crossing perpendicular to the bridge midpoint.
  const c1x = midX - nx * 160 + bridge.geometry.ux * 36;
  const c1y = midY - ny * 160 + bridge.geometry.uy * 36;
  const c2x = midX + nx * 160 - bridge.geometry.ux * 36;
  const c2y = midY + ny * 160 - bridge.geometry.uy * 36;
  const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  return `<g class="adel-map-river" pointer-events="none" fill="none" stroke-linecap="round">
    <path d="${d}" stroke="${colors.riverOuter}" stroke-width="38" opacity="0.62"/>
    <path d="${d}" stroke="${colors.riverInner}" stroke-width="30" opacity="0.78"/>
    <path d="${d}" stroke="${colors.riverHighlight}" stroke-width="3" stroke-dasharray="18 14" opacity="0.55"/>
  </g>`;
}

function buildGridMarkup(colors) {
  const lines = [];
  for (let p = 20; p <= 80; p += 20) {
    const { x } = percentToCanvas(p, 0);
    const { y } = percentToCanvas(0, p);
    lines.push(`<line x1="${x}" y1="${PAD_Y - 30}" x2="${x}" y2="${VIEWBOX_HEIGHT - PAD_Y + 30}"/>`);
    lines.push(`<line x1="${PAD_X - 30}" y1="${y}" x2="${VIEWBOX_WIDTH - PAD_X + 30}" y2="${y}"/>`);
  }
  return `<g class="adel-map-grid" pointer-events="none" stroke="${colors.grid}" stroke-width="1" stroke-dasharray="4 8" opacity="0.22">${lines.join("")}</g>`;
}

function buildLinkMarkup(link, model, theme, siteById, isDimmed) {
  const colors = theme.colors;
  const g = link.geometry;
  const isSelected = model.selected === link.id;
  const hasFlow = link.open && link.flow > 0;
  const strokeColor = !link.open
    ? colors.linkClosed
    : hasFlow
      ? colors.linkFlow
      : colors.linkIdle;
  const strokeWidth = !link.open ? 5 : hasFlow ? 4 + Math.min(4, link.utilization * 3.5) : 3.5;

  const fromLabel = siteById.get(link.from)?.label ?? link.from;
  const toLabel = siteById.get(link.to)?.label ?? link.to;
  const statusText = link.open
    ? `${model.text.flowLabel} ${link.flow}/${link.capacity}`
    : model.text.closed;
  const kindPrefix = link.bridge ? `${model.text.bridge} ` : "";
  const ariaLabel = `${kindPrefix}${fromLabel} → ${toLabel}, ${statusText}`;

  const bridgeDeck = link.bridge
    ? `<g class="adel-map-bridge" transform="translate(${g.midX.toFixed(1)} ${g.midY.toFixed(1)}) rotate(${g.angleDeg.toFixed(1)})" pointer-events="none">
        <rect x="-26" y="-12" width="52" height="24" rx="4" fill="${colors.bridgeDeck}" stroke="${link.open ? colors.bridgeWood : colors.linkClosed}" stroke-width="2.4" ${link.open ? "" : 'stroke-dasharray="6 4"'}/>
        <line x1="-22" y1="-12" x2="-22" y2="12" stroke="${colors.bridgeWood}" stroke-width="2.5"/>
        <line x1="22" y1="-12" x2="22" y2="12" stroke="${colors.bridgeWood}" stroke-width="2.5"/>
        <line x1="-26" y1="-9" x2="26" y2="-9" stroke="${colors.bridgeWood}" stroke-width="1.4" opacity="0.8"/>
        <line x1="-26" y1="9" x2="26" y2="9" stroke="${colors.bridgeWood}" stroke-width="1.4" opacity="0.8"/>
      </g>`
    : "";

  const arrowMarkup = link.open
    ? `<g transform="translate(${g.arrowX.toFixed(1)} ${g.arrowY.toFixed(1)}) rotate(${g.arrowAngleDeg.toFixed(1)})" pointer-events="none">
        <path d="M-9-6 L4 0 L-9 6 L-6 0 Z" fill="${strokeColor}" stroke="${colors.linkCasing}" stroke-width="1.1"/>
      </g>`
    : "";

  const badgeText = link.open ? `${link.flow}/${link.capacity}` : `✕ ${model.text.closed}`;
  const badgeW = Math.max(46, badgeText.length * 7.6 + 18);
  const badgeSide = g.curveOffset > 0 ? 1 : -1;
  const badgeOffsetY = link.bridge
    ? (g.curveOffset > 0 ? 27 : -27)
    : (g.curveOffset !== 0 ? badgeSide * 20 : -18);
  const badgeBg = isSelected
    ? colors.selectedFill
    : link.open
      ? colors.badgeBg
      : colors.closedBadgeBg;
  const badgeBorder = isSelected
    ? colors.selectedStroke
    : link.open
      ? colors.badgeBorder
      : colors.closedBadgeBorder;
  const badgeColor = isSelected
    ? colors.selectedText
    : link.open
      ? colors.badgeText
      : colors.closedBadgeText;

  const breakSymbol = !link.open
    ? `<g class="adel-map-break" transform="translate(${g.midX.toFixed(1)} ${g.midY.toFixed(1)})" pointer-events="none">
        <circle r="11" fill="${colors.closedBadgeBg}" stroke="${colors.linkClosed}" stroke-width="2.2"/>
        <path d="M-4.5-4.5 L4.5 4.5 M4.5-4.5 L-4.5 4.5" stroke="${colors.linkClosed}" stroke-width="2.6" stroke-linecap="round"/>
      </g>`
    : "";

  const selectionHalo = isSelected
    ? `<path d="${g.d}" fill="none" stroke="${colors.selectedFill}" stroke-width="${(strokeWidth + 10).toFixed(1)}" stroke-linecap="round" opacity="0.72" pointer-events="none"/>`
    : "";

  return `<g class="adel-map-link${link.open ? " is-open" : " is-closed"}${link.bridge ? " is-bridge" : ""}${isSelected ? " is-selected" : ""}${isDimmed ? " is-dimmed" : ""}" data-select-id="${escapeXml(link.id)}" data-entity="link" data-open="${link.open ? "true" : "false"}" data-bridge="${link.bridge ? "true" : "false"}" role="button" tabindex="0" aria-label="${escapeXml(ariaLabel)}" aria-pressed="${isSelected ? "true" : "false"}">
    <path d="${g.d}" fill="none" stroke="transparent" stroke-width="32" stroke-linecap="round"/>
    ${selectionHalo}
    <path d="${g.d}" fill="none" stroke="${colors.linkCasing}" stroke-width="${(strokeWidth + 5).toFixed(1)}" stroke-linecap="round" opacity="${link.open ? "0.85" : "0.45"}" pointer-events="none"/>
    <path d="${g.d}" fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth.toFixed(1)}" stroke-linecap="round" ${link.open ? (hasFlow ? "" : 'stroke-dasharray="7 6"') : 'stroke-dasharray="9 7"'} pointer-events="none"/>
    ${bridgeDeck}
    ${arrowMarkup}
    ${breakSymbol}
    <g class="adel-map-link-badge" transform="translate(${g.midX.toFixed(1)} ${(g.midY + badgeOffsetY).toFixed(1)})" pointer-events="none">
      <rect x="${(-badgeW / 2).toFixed(1)}" y="-11" width="${badgeW.toFixed(1)}" height="22" rx="11" fill="${badgeBg}" stroke="${badgeBorder}" stroke-width="1.5"/>
      <text y="4" text-anchor="middle" fill="${badgeColor}" font-size="12" font-weight="700">${escapeXml(badgeText)}</text>
    </g>
  </g>`;
}

function buildSiteMarkup(site, model, theme, isDimmed) {
  const colors = theme.colors;
  const isSelected = model.selected === site.id;
  const hasHero = model.heroAt === site.id;
  const fill = colors.siteFill[site.kind] ?? colors.siteFill.default;
  const stroke = colors.siteStroke[site.kind] ?? colors.siteStroke.default;
  const iconSvg = theme.icons[site.kind] ?? theme.icons.default;
  const kindTitle = model.text.siteKinds[site.kind] ?? model.text.siteKinds.default;
  const ariaLabel = hasHero
    ? `${site.label} (${kindTitle}, ${model.text.hero})`
    : `${site.label} (${kindTitle})`;

  const labelW = Math.max(66, site.label.length * 8.1 + 22);
  const labelBg = isSelected ? colors.selectedFill : colors.labelBg;
  const labelColor = isSelected ? colors.selectedText : colors.labelText;
  const labelBorder = isSelected ? colors.selectedStroke : colors.labelBorder;

  const heroBadge = hasHero
    ? `<g class="adel-map-hero" data-hero-at="${escapeXml(site.id)}" transform="translate(24 -24)" pointer-events="none">
        <circle r="14" fill="${colors.heroFill}" stroke="${colors.heroStroke}" stroke-width="2.4"/>
        ${theme.icons.hero}
      </g>`
    : "";

  const selectionRing = isSelected
    ? `<circle r="${NODE_RADIUS + 7}" fill="${colors.selectedFill}" fill-opacity="0.28" stroke="${colors.selectedStroke}" stroke-width="3.5" pointer-events="none"/>`
    : "";

  return `<g class="adel-map-site${isSelected ? " is-selected" : ""}${hasHero ? " has-hero" : ""}${isDimmed ? " is-dimmed" : ""}" data-select-id="${escapeXml(site.id)}" data-entity="site" data-kind="${escapeXml(site.kind)}" transform="translate(${site.x.toFixed(1)} ${site.y.toFixed(1)})" role="button" tabindex="0" aria-label="${escapeXml(ariaLabel)}" aria-pressed="${isSelected ? "true" : "false"}">
    <circle r="${NODE_RADIUS + 10}" fill="transparent"/>
    ${selectionRing}
    <circle r="${NODE_RADIUS}" fill="${fill}" stroke="${isSelected ? colors.selectedStroke : stroke}" stroke-width="${isSelected ? "3.2" : "2.4"}"/>
    <g class="adel-map-icon" pointer-events="none">${iconSvg}</g>
    ${heroBadge}
    <g class="adel-map-caption" transform="translate(0 ${NODE_RADIUS + 16})" pointer-events="none">
      <rect x="${(-labelW / 2).toFixed(1)}" y="-12" width="${labelW.toFixed(1)}" height="24" rx="5" fill="${labelBg}" stroke="${labelBorder}" stroke-width="1.4"/>
      <text y="4.5" text-anchor="middle" fill="${labelColor}" font-size="13" font-weight="600">${escapeXml(site.label)}</text>
    </g>
  </g>`;
}

export function buildMapMarkup(model, theme = DEFAULT_THEME) {
  const colors = theme.colors;
  const siteById = new Map(model.sites.map((s) => [s.id, s]));

  // Subtle focus dimming when a site or link is selected.
  const relatedIds = new Set();
  if (model.selected) {
    relatedIds.add(model.selected);
    for (const link of model.links) {
      if (link.id === model.selected) {
        relatedIds.add(link.from);
        relatedIds.add(link.to);
      } else if (link.from === model.selected || link.to === model.selected) {
        relatedIds.add(link.id);
        relatedIds.add(link.from);
        relatedIds.add(link.to);
      }
    }
  }
  const hasFocus = model.selected !== null && relatedIds.size > 0;

  const gridSvg = buildGridMarkup(colors);
  const riverSvg = buildRiverMarkup(model, colors);
  const linksSvg = model.links
    .map((l) => buildLinkMarkup(l, model, theme, siteById, hasFocus && !relatedIds.has(l.id)))
    .join("");
  const sitesSvg = model.sites
    .map((s) => buildSiteMarkup(s, model, theme, hasFocus && !relatedIds.has(s.id)))
    .join("");

  return `${gridSvg}${riverSvg}<g class="adel-map-links">${linksSvg}</g><g class="adel-map-sites">${sitesSvg}</g>`;
}

function buildStyles(theme) {
  const c = theme.colors;
  return `
.adel-map-root{position:relative;width:100%;height:100%;min-height:280px;overflow:hidden;border-radius:8px;background:radial-gradient(circle at 50% 45%,${c.bgInner},${c.bgOuter});color:${c.ink};font:14px/1.35 system-ui,-apple-system,sans-serif;user-select:none;-webkit-user-select:none}
.adel-map-svg{display:block;width:100%;height:100%;touch-action:none;cursor:grab}
.adel-map-svg.is-dragging{cursor:grabbing}
.adel-map-site,.adel-map-link{cursor:pointer;transition:opacity 140ms ease}
.adel-map-site:focus-visible,.adel-map-link:focus-visible{outline:none}
.adel-map-site:focus-visible circle:nth-of-type(2),.adel-map-link:focus-visible path:nth-of-type(2){filter:drop-shadow(0 0 5px ${c.selectedStroke})}
.adel-map-site.is-dimmed,.adel-map-link.is-dimmed{opacity:0.42}
.adel-map-controls,.adel-map-legend{position:absolute;display:flex;align-items:center;gap:4px;background:${c.panelBg};border:1px solid ${c.panelBorder};border-radius:8px;box-shadow:0 2px 10px rgba(0,0,0,.15);backdrop-filter:blur(4px)}
.adel-map-controls{right:12px;bottom:12px;padding:3px}
.adel-map-controls button{appearance:none;border:0;background:transparent;color:${c.ink};font:600 18px/1 system-ui,sans-serif;min-width:38px;min-height:38px;border-radius:6px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}
.adel-map-controls button:hover:not(:disabled){background:rgba(128,128,128,.18)}
.adel-map-controls button:disabled{opacity:.4;cursor:default}
.adel-map-scale{font-size:12px;font-variant-numeric:tabular-nums;min-width:44px;text-align:center;font-weight:600}
.adel-map-legend{left:12px;bottom:12px;padding:6px 10px;gap:10px;font-size:12px;flex-wrap:wrap;max-width:calc(100% - 190px)}
.adel-map-legend-item{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.adel-map-swatch{display:inline-block;width:18px;height:0;border-bottom:3px solid ${c.linkFlow}}
.adel-map-swatch.is-broken{border-bottom:3px dashed ${c.linkClosed}}
.adel-map-swatch.is-hero{width:11px;height:11px;border:2px solid ${c.heroStroke};background:${c.heroFill};border-radius:50%}
@media (max-width: 600px){
  .adel-map-legend{left:8px;top:8px;bottom:auto;max-width:calc(100% - 16px);padding:4px 8px;gap:8px;font-size:11px}
  .adel-map-controls{right:8px;bottom:8px}
  .adel-map-controls button{min-width:40px;min-height:40px}
}
`;
}

export function mountMap(element, onSelect, options = {}) {
  if (!element) {
    throw new Error("mountMap requires a target DOM element.");
  }

  const doc = element.ownerDocument ?? (typeof document !== "undefined" ? document : null);
  if (!doc) {
    throw new Error("mountMap requires a DOM document.");
  }

  let theme = mergeTheme(DEFAULT_THEME, options.theme);
  let lastView = null;
  let lastModel = normalizeView(options.initialView ?? {});

  const camera = {
    zoom: 1,
    x: 0,
    y: 0,
    minZoom: 0.7,
    maxZoom: 3,
  };

  element.innerHTML = "";

  const root = doc.createElement("div");
  root.className = "adel-map-root";
  root.setAttribute("data-theme", theme.id);

  const styleEl = doc.createElement("style");
  styleEl.textContent = buildStyles(theme);
  root.appendChild(styleEl);

  const SVG_NS = "http://www.w3.org/2000/svg";
  const svg = doc.createElementNS
    ? doc.createElementNS(SVG_NS, "svg")
    : doc.createElement("svg");
  svg.setAttribute("class", "adel-map-svg");
  svg.setAttribute("viewBox", `0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`);
  svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
  svg.setAttribute("role", "group");
  svg.setAttribute("aria-label", lastModel.text.mapLabel);

  const cameraGroup = doc.createElementNS
    ? doc.createElementNS(SVG_NS, "g")
    : doc.createElement("g");
  cameraGroup.setAttribute("data-layer", "camera");

  const worldGroup = doc.createElementNS
    ? doc.createElementNS(SVG_NS, "g")
    : doc.createElement("g");
  worldGroup.setAttribute("data-layer", "world");

  cameraGroup.appendChild(worldGroup);
  svg.appendChild(cameraGroup);
  root.appendChild(svg);

  const legend = doc.createElement("div");
  legend.className = "adel-map-legend";
  legend.setAttribute("aria-hidden", "true");
  root.appendChild(legend);

  const controls = doc.createElement("div");
  controls.className = "adel-map-controls";

  const btnOut = doc.createElement("button");
  btnOut.type = "button";
  btnOut.textContent = "−";

  const scaleLabel = doc.createElement("span");
  scaleLabel.className = "adel-map-scale";

  const btnIn = doc.createElement("button");
  btnIn.type = "button";
  btnIn.textContent = "+";

  const btnReset = doc.createElement("button");
  btnReset.type = "button";
  btnReset.textContent = "◎";

  controls.appendChild(btnOut);
  controls.appendChild(scaleLabel);
  controls.appendChild(btnIn);
  controls.appendChild(btnReset);
  root.appendChild(controls);

  element.appendChild(root);

  function emitSelect(id) {
    if (typeof onSelect === "function" && typeof id === "string" && id.length > 0) {
      onSelect(id);
    }
  }

  function applyCamera() {
    const maxPanX = (VIEWBOX_WIDTH * 0.45) * camera.zoom;
    const maxPanY = (VIEWBOX_HEIGHT * 0.45) * camera.zoom;
    camera.x = clamp(camera.x, -maxPanX, maxPanX);
    camera.y = clamp(camera.y, -maxPanY, maxPanY);

    const cx = VIEWBOX_WIDTH / 2;
    const cy = VIEWBOX_HEIGHT / 2;
    const tx = cx + camera.x - cx * camera.zoom;
    const ty = cy + camera.y - cy * camera.zoom;
    cameraGroup.setAttribute(
      "transform",
      `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${camera.zoom.toFixed(3)})`,
    );
    scaleLabel.textContent = `${Math.round(camera.zoom * 100)} %`;
    btnOut.disabled = camera.zoom <= camera.minZoom + 0.001;
    btnIn.disabled = camera.zoom >= camera.maxZoom - 0.001;
  }

  function zoomBy(factor, anchorSvgX = VIEWBOX_WIDTH / 2, anchorSvgY = VIEWBOX_HEIGHT / 2) {
    const prev = camera.zoom;
    const next = clamp(prev * factor, camera.minZoom, camera.maxZoom);
    if (Math.abs(next - prev) < 0.0001) return;
    const ratio = next / prev;
    const cx = VIEWBOX_WIDTH / 2;
    const cy = VIEWBOX_HEIGHT / 2;
    camera.x = (anchorSvgX - cx) * (1 - ratio) + camera.x * ratio;
    camera.y = (anchorSvgY - cy) * (1 - ratio) + camera.y * ratio;
    camera.zoom = next;
    applyCamera();
  }

  function resetCamera() {
    camera.zoom = 1;
    camera.x = 0;
    camera.y = 0;
    applyCamera();
  }

  function clientToSvgDelta(dxPx, dyPx) {
    const rect = svg.getBoundingClientRect ? svg.getBoundingClientRect() : null;
    if (!rect || rect.width <= 0 || rect.height <= 0) return { dx: dxPx, dy: dyPx };
    const scale = Math.min(rect.width / VIEWBOX_WIDTH, rect.height / VIEWBOX_HEIGHT) || 1;
    return { dx: dxPx / scale, dy: dyPx / scale };
  }

  function clientToSvgPoint(clientX, clientY) {
    const rect = svg.getBoundingClientRect ? svg.getBoundingClientRect() : null;
    if (!rect || rect.width <= 0 || rect.height <= 0) {
      return { x: VIEWBOX_WIDTH / 2, y: VIEWBOX_HEIGHT / 2 };
    }
    const scale = Math.min(rect.width / VIEWBOX_WIDTH, rect.height / VIEWBOX_HEIGHT) || 1;
    const offsetX = (rect.width - VIEWBOX_WIDTH * scale) / 2;
    const offsetY = (rect.height - VIEWBOX_HEIGHT * scale) / 2;
    return {
      x: (clientX - rect.left - offsetX) / scale,
      y: (clientY - rect.top - offsetY) / scale,
    };
  }

  function findSelectId(target) {
    let cur = target;
    while (cur && cur !== svg) {
      if (typeof cur.getAttribute === "function") {
        const id = cur.getAttribute("data-select-id");
        if (id) return id;
      }
      cur = cur.parentNode;
    }
    return null;
  }

  function updateChrome(text) {
    svg.setAttribute("aria-label", text.mapLabel);
    btnOut.setAttribute("aria-label", text.zoomOut);
    btnOut.setAttribute("title", text.zoomOut);
    btnIn.setAttribute("aria-label", text.zoomIn);
    btnIn.setAttribute("title", text.zoomIn);
    btnReset.setAttribute("aria-label", text.resetView);
    btnReset.setAttribute("title", text.resetView);
    legend.innerHTML =
      `<span class="adel-map-legend-item"><i class="adel-map-swatch"></i>${escapeXml(text.openLink)}</span>` +
      `<span class="adel-map-legend-item"><i class="adel-map-swatch is-broken"></i>${escapeXml(text.brokenLink)}</span>` +
      `<span class="adel-map-legend-item"><i class="adel-map-swatch is-hero"></i>${escapeXml(text.hero)}</span>`;
  }

  // Pointer pan, pinch-to-zoom, and clean tap selection on pointerup.
  const pointers = new Map();
  let drag = null;
  let pinch = null;
  let suppressClickUntil = 0;

  const onPointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    pointers.set(e.pointerId ?? 0, { x: e.clientX ?? 0, y: e.clientY ?? 0 });
    if (typeof svg.setPointerCapture === "function" && e.pointerId !== undefined) {
      try {
        svg.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failures in synthetic environments.
      }
    }

    if (pointers.size === 1) {
      drag = {
        pointerId: e.pointerId ?? 0,
        startX: e.clientX ?? 0,
        startY: e.clientY ?? 0,
        camX: camera.x,
        camY: camera.y,
        moved: false,
        selectId: findSelectId(e.target),
      };
      pinch = null;
    } else if (pointers.size === 2) {
      const [p1, p2] = [...pointers.values()];
      pinch = {
        dist: Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1,
        zoom: camera.zoom,
        mid: clientToSvgPoint((p1.x + p2.x) / 2, (p1.y + p2.y) / 2),
      };
      if (drag) drag.moved = true;
    }
  };

  const onPointerMove = (e) => {
    const pid = e.pointerId ?? 0;
    if (!pointers.has(pid)) return;
    pointers.set(pid, { x: e.clientX ?? 0, y: e.clientY ?? 0 });

    if (pointers.size === 2 && pinch) {
      const [p1, p2] = [...pointers.values()];
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
      const targetZoom = clamp(pinch.zoom * (dist / pinch.dist), camera.minZoom, camera.maxZoom);
      zoomBy(targetZoom / camera.zoom, pinch.mid.x, pinch.mid.y);
      return;
    }

    if (drag && drag.pointerId === pid && pointers.size === 1) {
      const dxPx = (e.clientX ?? 0) - drag.startX;
      const dyPx = (e.clientY ?? 0) - drag.startY;
      if (!drag.moved && Math.hypot(dxPx, dyPx) < 6) return;
      if (!drag.moved) {
        drag.moved = true;
        svg.classList?.add("is-dragging");
      }
      const delta = clientToSvgDelta(dxPx, dyPx);
      camera.x = drag.camX + delta.dx;
      camera.y = drag.camY + delta.dy;
      applyCamera();
    }
  };

  const onPointerUp = (e) => {
    const pid = e.pointerId ?? 0;
    const wasDragging = drag && drag.pointerId === pid;
    const hadPinch = Boolean(pinch);
    const moved = Boolean(wasDragging && drag.moved);
    const cleanTapId = wasDragging && !moved && !hadPinch ? drag.selectId : null;
    pointers.delete(pid);
    if (pointers.size < 2) pinch = null;
    if (wasDragging) {
      svg.classList?.remove("is-dragging");
      drag = null;
    }
    if (moved || hadPinch) {
      suppressClickUntil = Date.now() + 400;
      return;
    }
    if (cleanTapId) {
      suppressClickUntil = Date.now() + 400;
      emitSelect(cleanTapId);
    }
  };

  const onPointerCancel = (e) => {
    pointers.delete(e.pointerId ?? 0);
    if (pointers.size < 2) pinch = null;
    drag = null;
    svg.classList?.remove("is-dragging");
  };

  const onClick = (e) => {
    if (Date.now() < suppressClickUntil) return;
    const id = findSelectId(e.target);
    if (id) emitSelect(id);
  };

  const onWheel = (e) => {
    if (typeof e.preventDefault === "function") e.preventDefault();
    const anchor = clientToSvgPoint(e.clientX ?? 0, e.clientY ?? 0);
    zoomBy(e.deltaY < 0 ? 1.15 : 1 / 1.15, anchor.x, anchor.y);
  };

  const onKeyDown = (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const id = findSelectId(e.target);
    if (!id) return;
    if (typeof e.preventDefault === "function") e.preventDefault();
    emitSelect(id);
  };

  const onZoomIn = () => zoomBy(1.25);
  const onZoomOut = () => zoomBy(0.8);
  const onReset = () => resetCamera();

  svg.addEventListener("pointerdown", onPointerDown);
  svg.addEventListener("pointermove", onPointerMove);
  svg.addEventListener("pointerup", onPointerUp);
  svg.addEventListener("pointercancel", onPointerCancel);
  svg.addEventListener("click", onClick);
  svg.addEventListener("wheel", onWheel, { passive: false });
  svg.addEventListener("keydown", onKeyDown);
  btnIn.addEventListener("click", onZoomIn);
  btnOut.addEventListener("click", onZoomOut);
  btnReset.addEventListener("click", onReset);

  function render(view) {
    lastView = view;
    lastModel = normalizeView(view);
    updateChrome(lastModel.text);
    worldGroup.innerHTML = buildMapMarkup(lastModel, theme);
    applyCamera();
  }

  render.setTheme = (nextTheme) => {
    theme = mergeTheme(DEFAULT_THEME, nextTheme);
    root.setAttribute("data-theme", theme.id);
    styleEl.textContent = buildStyles(theme);
    if (lastView !== null) {
      render(lastView);
    } else {
      updateChrome(lastModel.text);
    }
  };

  render.resetCamera = resetCamera;

  render.destroy = () => {
    svg.removeEventListener("pointerdown", onPointerDown);
    svg.removeEventListener("pointermove", onPointerMove);
    svg.removeEventListener("pointerup", onPointerUp);
    svg.removeEventListener("pointercancel", onPointerCancel);
    svg.removeEventListener("click", onClick);
    svg.removeEventListener("wheel", onWheel);
    svg.removeEventListener("keydown", onKeyDown);
    btnIn.removeEventListener("click", onZoomIn);
    btnOut.removeEventListener("click", onZoomOut);
    btnReset.removeEventListener("click", onReset);
    element.innerHTML = "";
  };

  updateChrome(lastModel.text);
  applyCamera();
  if (options.initialView) {
    render(options.initialView);
  }

  return render;
}
