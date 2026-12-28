// Standalone interactive SVG city-map module for Adel 4X (v1: M-0e4c4b4503cb, v2: M-643e23a206e3).
// Pure ES module with zero external dependencies and zero game logic.
// Contract: mountMap(element, onSelect, options?) -> render(view)
//
// Supported view shapes:
//   v2 (areas & road network):
//     {
//       lang: "cs" | "en",
//       areas: [{ id, kind: "civil"|"industrial"|"field"|"mining", x, y, label, hero: boolean, slots: [kind|"building"|null], polygon?: [[x,y],...] }],
//       junctions: [{ id, x, y }],
//       roads: [{ id, from, to, level: "side"|"main", open: boolean, flow: number|null, capacity: number, planned?: boolean }],
//       selected: string | null,
//     }
//   v1 (backwards-compatible sites & links):
//     {
//       lang: "cs" | "en",
//       sites: [{ id, kind, x, y, label }],
//       links: [{ id, from, to, open, capacity, flow }],
//       selected: string | null,
//       heroAt: string | null,
//     }

export const VIEWBOX_WIDTH = 1000;
export const VIEWBOX_HEIGHT = 680;
export const PAD_X = 90;
export const PAD_Y = 85;
export const NODE_RADIUS = 30;
export const JUNCTION_RADIUS = 13;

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
    planned: "ve stavbě",
    full: "plná",
    free: "volná",
    mainRoad: "Hlavní cesta",
    sideRoad: "Vedlejší cesta",
    junction: "Křižovatka",
    emptySlot: "Volný slot",
    buildingSlot: "Ve stavbě",
    legendOpen: "Volná",
    legendFull: "Plná",
    legendBroken: "Přerušená",
    legendPlanned: "Ve stavbě",
    siteKinds: Object.freeze({
      mine: "Důl",
      forge: "Kovárna",
      farm: "Statek",
      mill: "Mlýn",
      housing: "Bydlení",
      warehouse: "Sklad",
      building: "Ve stavbě",
      default: "Místo",
    }),
    areaKinds: Object.freeze({
      civil: "Civilní oblast",
      industrial: "Průmyslová oblast",
      field: "Pole",
      mining: "Těžební oblast",
      default: "Oblast",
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
    planned: "planned",
    full: "full",
    free: "open",
    mainRoad: "Main road",
    sideRoad: "Side road",
    junction: "Junction",
    emptySlot: "Empty slot",
    buildingSlot: "Under construction",
    legendOpen: "Open",
    legendFull: "Full",
    legendBroken: "Closed",
    legendPlanned: "Planned",
    siteKinds: Object.freeze({
      mine: "Mine",
      forge: "Forge",
      farm: "Farm",
      mill: "Mill",
      housing: "Housing",
      warehouse: "Warehouse",
      building: "Building",
      default: "Site",
    }),
    areaKinds: Object.freeze({
      civil: "Civil area",
      industrial: "Industrial area",
      field: "Field area",
      mining: "Mining area",
      default: "Area",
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
    roadMainCasing: "#5f4328",
    roadMainSurface: "#e7cfa0",
    roadMainCenter: "#9e7c4c",
    roadSideCasing: "#76573a",
    roadSideSurface: "#efe0b9",
    roadFull: "#c86414",
    roadFullBg: "#fff1df",
    roadFullBorder: "#c86414",
    roadFullText: "#8a3e05",
    roadPlanned: "#9a8d70",
    roadPlannedBg: "#f5eed9",
    roadPlannedBorder: "#9a8d70",
    roadPlannedText: "#5f5540",
    junctionFill: "#efe0b9",
    junctionStroke: "#684c32",
    junctionCore: "#8c6943",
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
    slotFilledBg: "#fcf5de",
    slotEmptyBg: "#ffffff66",
    slotBuildingBg: "#f4e6be",
    slotBorder: "#7c6d4a",
    slotPlus: "#8b7c59",
    areaFill: Object.freeze({
      civil: "#f1e0b6",
      industrial: "#dec4a8",
      field: "#dfe09b",
      mining: "#d2cdc0",
      default: "#e5dcc2",
    }),
    areaStroke: Object.freeze({
      civil: "#7a5430",
      industrial: "#7c4228",
      field: "#567031",
      mining: "#544e41",
      default: "#5b5542",
    }),
    siteFill: Object.freeze({
      mine: "#d9d3c1",
      forge: "#e8ceb8",
      farm: "#dbe6b8",
      mill: "#eadec0",
      housing: "#ecd9b7",
      warehouse: "#d4ddcf",
      default: "#e5dcc2",
    }),
    siteStroke: Object.freeze({
      mine: "#524c3f",
      forge: "#7f3c23",
      farm: "#4f6d31",
      mill: "#7d5131",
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
    mill: `<g stroke="#4f3726" stroke-width="1.6" stroke-linejoin="round">
      <path d="M-11 14 -7-9 H7 L11 14Z" fill="#efe0b4"/>
      <path d="M-9-8 0-18 9-8Z" fill="#a84a2f"/>
      <rect x="-3" y="4" width="6" height="10" fill="#573e2e" stroke="none"/>
      <path d="M-14-18 L14 6 M14-18 L-14 6" stroke="#5a3f28" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M-14-18 L14 6 M14-18 L-14 6" stroke="#fff4d2" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="0" cy="-6" r="2.6" fill="#c7904e"/>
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
    building: `<g stroke="#7a5b32" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="M-13 11 V-9 H13 V11 M-15 11 H15" stroke-dasharray="4 3"/>
      <path d="M-11 10 L11-8 M-11-2 H11"/>
      <circle cx="-6" cy="4" r="1.8" fill="#7a5b32" stroke="none"/>
      <circle cx="0" cy="4" r="1.8" fill="#7a5b32" stroke="none"/>
      <circle cx="6" cy="4" r="1.8" fill="#7a5b32" stroke="none"/>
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
    roadMainCasing: "#0b131a",
    roadMainSurface: "#39566e",
    roadMainCenter: "#8ec5e8",
    roadSideCasing: "#0c151d",
    roadSideSurface: "#2c4356",
    roadFull: "#f59f00",
    roadFullBg: "#3d2908",
    roadFullBorder: "#f59f00",
    roadFullText: "#ffe08a",
    roadPlanned: "#7c95aa",
    roadPlannedBg: "#172531",
    roadPlannedBorder: "#7c95aa",
    roadPlannedText: "#b8cde0",
    junctionFill: "#1a2d3d",
    junctionStroke: "#7eb8da",
    junctionCore: "#d8eefc",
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
    slotFilledBg: "#162430",
    slotEmptyBg: "#101a2366",
    slotBuildingBg: "#272518",
    slotBorder: "#4c6c85",
    slotPlus: "#6789a4",
    areaFill: Object.freeze({
      civil: "#1f2a40",
      industrial: "#332524",
      field: "#1d3328",
      mining: "#25313a",
      default: "#22303c",
    }),
    areaStroke: Object.freeze({
      civil: "#9da5ff",
      industrial: "#f28f6b",
      field: "#7be097",
      mining: "#9db4c7",
      default: "#7d9ab3",
    }),
    siteFill: Object.freeze({
      mine: "#283642",
      forge: "#3c2924",
      farm: "#243b2d",
      mill: "#353022",
      housing: "#2d2f45",
      warehouse: "#23393e",
      default: "#283540",
    }),
    siteStroke: Object.freeze({
      mine: "#9fb3c4",
      forge: "#f28f6b",
      farm: "#8ce09b",
      mill: "#f2ca78",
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
    mill: `<g fill="none" stroke="#f5d282" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-8 12 L-5-5 H5 L8 12 Z"/>
      <path d="M-12-14 L12 6 M12-14 L-12 6"/>
      <circle cx="0" cy="-4" r="2.2" fill="#f5d282"/>
    </g>`,
    housing: `<g fill="none" stroke="#c7caff" stroke-width="2" stroke-linejoin="round">
      <path d="M-14 11V-2L-4-11L6-2V11Z"/>
      <path d="M3 11V1H14V11"/>
    </g>`,
    warehouse: `<g fill="none" stroke="#8de4f5" stroke-width="2" stroke-linejoin="round">
      <rect x="-14" y="-9" width="28" height="20" rx="2"/>
      <path d="M-14-1H14M0-1V11"/>
    </g>`,
    building: `<g fill="none" stroke="#ffd166" stroke-width="1.9" stroke-linecap="round">
      <rect x="-12" y="-10" width="24" height="20" rx="2" stroke-dasharray="4 3"/>
      <circle cx="-5" cy="0" r="1.6" fill="#ffd166" stroke="none"/>
      <circle cx="0" cy="0" r="1.6" fill="#ffd166" stroke="none"/>
      <circle cx="5" cy="0" r="1.6" fill="#ffd166" stroke="none"/>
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
      areaFill: { ...(base.colors?.areaFill ?? {}), ...(override.colors?.areaFill ?? {}) },
      areaStroke: { ...(base.colors?.areaStroke ?? {}), ...(override.colors?.areaStroke ?? {}) },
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

function evalQuadBezier(sx, sy, mx, my, ex, ey, t) {
  const u = 1 - t;
  return {
    x: u * u * sx + 2 * u * t * mx + t * t * ex,
    y: u * u * sy + 2 * u * t * my + t * t * ey,
    tx: 2 * u * (mx - sx) + 2 * t * (ex - mx),
    ty: 2 * u * (my - sy) + 2 * t * (ey - my),
  };
}

export function computeLinkGeometry(
  fromPt,
  toPt,
  parallelIndex = 0,
  parallelCount = 1,
  { startTrim = null, endTrim = null, labelT = 0.5 } = {},
) {
  const dx = toPt.x - fromPt.x;
  const dy = toPt.y - fromPt.y;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  const nx = -uy;
  const ny = ux;

  const sTrim = startTrim !== null ? Math.min(startTrim, dist * 0.32) : Math.min(NODE_RADIUS + 8, dist * 0.28);
  const eTrim = endTrim !== null ? Math.min(endTrim, dist * 0.32) : Math.min(NODE_RADIUS + 8, dist * 0.28);
  const sx = fromPt.x + ux * sTrim;
  const sy = fromPt.y + uy * sTrim;
  const ex = toPt.x - ux * eTrim;
  const ey = toPt.y - uy * eTrim;

  // Offset parallel links symmetrically on opposite sides of the straight segment.
  // Quadratic Bezier midpoint deviates by half of curveOffset, so 120 yields ~60px separation between two links.
  const centered = parallelIndex - (parallelCount - 1) / 2;
  const curveOffset = parallelCount > 1 ? centered * 120 : 0;
  const mx = (sx + ex) / 2 + nx * curveOffset;
  const my = (sy + ey) / 2 + ny * curveOffset;

  const mid = evalQuadBezier(sx, sy, mx, my, ex, ey, 0.5);
  const labelPt = evalQuadBezier(sx, sy, mx, my, ex, ey, clamp(labelT, 0.2, 0.8));
  const angleDeg = (Math.atan2(ey - sy, ex - sx) * 180) / Math.PI;

  const arrow = evalQuadBezier(sx, sy, mx, my, ex, ey, 0.78);
  const arrowAngleDeg = (Math.atan2(arrow.ty, arrow.tx) * 180) / Math.PI;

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
    midX: mid.x,
    midY: mid.y,
    labelX: labelPt.x,
    labelY: labelPt.y,
    nx,
    ny,
    ux,
    uy,
    angleDeg,
    arrowX: arrow.x,
    arrowY: arrow.y,
    arrowAngleDeg,
    curveOffset,
    length: dist,
  };
}

// Compute clamped area bounding box around its slots so edge coordinates (0 or 100) stay visible inside the viewBox.
export function computeAreaBox(area) {
  const slotCount = Math.max(1, area.slots.length);
  const slotStep = slotCount > 4 ? 36 : 44;
  const slotW = slotCount > 4 ? 32 : 38;
  const slotH = 40;
  const labelLen = Math.min(20, area.label.length);
  const w = Math.round(Math.max(118, slotCount * slotStep + 22, labelLen * 8.1 + 28));
  const h = 88;
  const margin = 18;
  const cx = clamp(area.rawX, margin + w / 2, VIEWBOX_WIDTH - margin - w / 2);
  const cy = clamp(area.rawY, margin + h / 2, VIEWBOX_HEIGHT - margin - h / 2);
  return {
    cx: Math.round(cx * 100) / 100,
    cy: Math.round(cy * 100) / 100,
    x: Math.round((cx - w / 2) * 100) / 100,
    y: Math.round((cy - h / 2) * 100) / 100,
    w,
    h,
    slotStep,
    slotW,
    slotH,
  };
}

// Draw area shape as a generic SVG path so it can later be replaced by a free polygon without changing callers.
export function areaOutlinePath(area, box) {
  if (Array.isArray(area.polygon) && area.polygon.length >= 3) {
    const pts = area.polygon
      .filter((p) => Array.isArray(p) && p.length >= 2)
      .map(([px, py]) => percentToCanvas(px, py));
    if (pts.length >= 3) {
      return `M ${pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L ")} Z`;
    }
  }
  const r = 14;
  const { x, y, w, h } = box;
  const x2 = x + w;
  const y2 = y + h;
  return (
    `M ${(x + r).toFixed(1)} ${y.toFixed(1)} ` +
    `H ${(x2 - r).toFixed(1)} Q ${x2.toFixed(1)} ${y.toFixed(1)} ${x2.toFixed(1)} ${(y + r).toFixed(1)} ` +
    `V ${(y2 - r).toFixed(1)} Q ${x2.toFixed(1)} ${y2.toFixed(1)} ${(x2 - r).toFixed(1)} ${y2.toFixed(1)} ` +
    `H ${(x + r).toFixed(1)} Q ${x.toFixed(1)} ${y2.toFixed(1)} ${x.toFixed(1)} ${(y2 - r).toFixed(1)} ` +
    `V ${(y + r).toFixed(1)} Q ${x.toFixed(1)} ${y.toFixed(1)} ${(x + r).toFixed(1)} ${y.toFixed(1)} Z`
  );
}

function normalizeViewV2(src, lang, text) {
  const rawAreas = Array.isArray(src.areas) ? src.areas : [];
  const rawJunctions = Array.isArray(src.junctions) ? src.junctions : [];
  const rawRoads = Array.isArray(src.roads) ? src.roads : [];

  const areas = [];
  const junctions = [];
  const nodeMap = new Map();

  for (const item of rawAreas) {
    if (!item || typeof item.id !== "string" || item.id.length === 0) continue;
    if (nodeMap.has(item.id)) continue;
    const rawPos = percentToCanvas(item.x, item.y);
    const kind = typeof item.kind === "string" && item.kind.length > 0 ? item.kind : "default";
    const label = typeof item.label === "string" && item.label.length > 0 ? item.label : item.id;
    const slots = Array.isArray(item.slots)
      ? item.slots.map((s) => (typeof s === "string" && s.length > 0 ? s : null))
      : [];
    const base = {
      id: item.id,
      entity: "area",
      kind,
      xPct: clamp(toFiniteNumber(item.x, 50), 0, 100),
      yPct: clamp(toFiniteNumber(item.y, 50), 0, 100),
      rawX: rawPos.x,
      rawY: rawPos.y,
      label,
      hero: Boolean(item.hero),
      slots,
      polygon: Array.isArray(item.polygon) ? item.polygon : null,
    };
    const box = computeAreaBox(base);
    const area = {
      ...base,
      x: box.cx,
      y: box.cy,
      box,
      outlinePath: areaOutlinePath(base, box),
    };
    areas.push(area);
    nodeMap.set(area.id, area);
  }

  for (const item of rawJunctions) {
    if (!item || typeof item.id !== "string" || item.id.length === 0) continue;
    if (nodeMap.has(item.id)) continue;
    const pos = percentToCanvas(item.x, item.y);
    const junction = {
      id: item.id,
      entity: "junction",
      xPct: clamp(toFiniteNumber(item.x, 50), 0, 100),
      yPct: clamp(toFiniteNumber(item.y, 50), 0, 100),
      x: pos.x,
      y: pos.y,
    };
    junctions.push(junction);
    nodeMap.set(junction.id, junction);
  }

  const validRoads = [];
  const pairGroups = new Map();

  for (const item of rawRoads) {
    if (!item || typeof item.id !== "string" || item.id.length === 0) continue;
    const fromNode = nodeMap.get(item.from);
    const toNode = nodeMap.get(item.to);
    if (!fromNode || !toNode) continue;
    const pairKey = [fromNode.id, toNode.id].sort().join("\u0000");
    if (!pairGroups.has(pairKey)) pairGroups.set(pairKey, []);
    const group = pairGroups.get(pairKey);
    const flow = item.flow === null || item.flow === undefined ? null : Math.max(0, toFiniteNumber(item.flow, 0));
    const capacity = Math.max(0, toFiniteNumber(item.capacity, 0));
    const open = item.open !== false;
    const planned = Boolean(item.planned);
    const level = item.level === "main" ? "main" : "side";
    const full = open && !planned && flow !== null && capacity > 0 && flow >= capacity;
    const entry = {
      id: item.id,
      from: fromNode.id,
      to: toNode.id,
      level,
      open,
      planned,
      flow,
      capacity,
      full,
      bridge: isBridgeLink(item),
      fromNode,
      toNode,
      pairKey,
      groupIndex: group.length,
    };
    group.push(entry);
    validRoads.push(entry);
  }

  const roads = validRoads.map((entry) => {
    const group = pairGroups.get(entry.pairKey);
    const reversed = entry.from > entry.to;
    const fromIsJunction = entry.fromNode.entity === "junction";
    const toIsJunction = entry.toNode.entity === "junction";
    // Place road badge closer to the junction when connecting an area so it stays clear of the area box.
    const labelT =
      fromIsJunction && !toIsJunction ? 0.36 : !fromIsJunction && toIsJunction ? 0.64 : 0.5;
    const geom = computeLinkGeometry(
      entry.fromNode,
      entry.toNode,
      reversed ? group.length - 1 - entry.groupIndex : entry.groupIndex,
      group.length,
      {
        startTrim: fromIsJunction ? JUNCTION_RADIUS : 20,
        endTrim: toIsJunction ? JUNCTION_RADIUS : 20,
        labelT,
      },
    );
    return {
      id: entry.id,
      from: entry.from,
      to: entry.to,
      level: entry.level,
      open: entry.open,
      planned: entry.planned,
      flow: entry.flow,
      capacity: entry.capacity,
      full: entry.full,
      bridge: entry.bridge,
      geometry: geom,
    };
  });

  const selected = typeof src.selected === "string" && src.selected.length > 0 ? src.selected : null;
  return { version: 2, lang, text, areas, junctions, roads, selected };
}

export function normalizeView(view) {
  const src = view && typeof view === "object" ? view : {};
  const lang = src.lang === "en" ? "en" : "cs";
  const text = I18N[lang];

  if (Array.isArray(src.areas) || Array.isArray(src.roads) || Array.isArray(src.junctions)) {
    return normalizeViewV2(src, lang, text);
  }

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

  return { version: 1, lang, text, sites, links, selected, heroAt };
}

function buildRiverMarkup(edges, colors) {
  const bridge = edges.find((l) => l.bridge);
  if (!bridge) return "";
  const { midX, midY, nx, ny } = bridge.geometry;
  const span = 520;
  const x1 = midX - nx * span;
  const y1 = midY - ny * span;
  const x2 = midX + nx * span;
  const y2 = midY + ny * span;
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

// ── v1 rendering (sites & links) ───────────────────────────────────────────────────────────────────────────────────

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

// ── v2 rendering (areas with slots, junctions, two-level roads) ────────────────────────────────────────────────────

function buildRoadMarkup(road, model, theme, nodeNameById, isDimmed) {
  const colors = theme.colors;
  const g = road.geometry;
  const isSelected = model.selected === road.id;
  const isMain = road.level === "main";
  const casingW = isMain ? 22 : 13;
  const surfaceW = isMain ? 15 : 8;

  const roadState = road.planned
    ? "planned"
    : !road.open
      ? "closed"
      : road.full
        ? "full"
        : "open";

  const casingColor = isSelected
    ? colors.selectedStroke
    : roadState === "closed"
      ? colors.linkClosed
      : roadState === "full"
        ? colors.roadFull
        : roadState === "planned"
          ? colors.roadPlanned
          : isMain
            ? colors.roadMainCasing
            : colors.roadSideCasing;

  const surfaceColor =
    roadState === "closed"
      ? colors.closedBadgeBg
      : roadState === "full"
        ? colors.roadFull
        : roadState === "planned"
          ? colors.roadPlannedBg
          : road.flow !== null && road.flow > 0
            ? colors.linkFlow
            : isMain
              ? colors.roadMainSurface
              : colors.roadSideSurface;

  const dashAttr =
    roadState === "planned"
      ? 'stroke-dasharray="7 6"'
      : roadState === "closed"
        ? 'stroke-dasharray="9 7"'
        : "";

  const centerStripe =
    isMain && roadState === "open"
      ? `<path d="${g.d}" fill="none" stroke="${road.flow !== null && road.flow > 0 ? colors.roadMainSurface : colors.roadMainCenter}" stroke-width="2" stroke-dasharray="10 8" opacity="0.72" pointer-events="none"/>`
      : isMain && roadState === "full"
        ? `<path d="${g.d}" fill="none" stroke="${colors.roadFullBg}" stroke-width="2" stroke-dasharray="10 8" opacity="0.75" pointer-events="none"/>`
        : "";

  const bridgeHalfH = isMain ? 15 : 11;
  const bridgeDeck = road.bridge
    ? `<g class="adel-map-bridge" transform="translate(${g.midX.toFixed(1)} ${g.midY.toFixed(1)}) rotate(${g.angleDeg.toFixed(1)})" pointer-events="none">
        <rect x="-28" y="${-bridgeHalfH}" width="56" height="${bridgeHalfH * 2}" rx="4" fill="${colors.bridgeDeck}" stroke="${road.open ? colors.bridgeWood : colors.linkClosed}" stroke-width="2.4" ${road.open ? "" : 'stroke-dasharray="6 4"'}/>
        <line x1="-24" y1="${-bridgeHalfH}" x2="-24" y2="${bridgeHalfH}" stroke="${colors.bridgeWood}" stroke-width="2.5"/>
        <line x1="24" y1="${-bridgeHalfH}" x2="24" y2="${bridgeHalfH}" stroke="${colors.bridgeWood}" stroke-width="2.5"/>
        <line x1="-28" y1="${-bridgeHalfH + 3}" x2="28" y2="${-bridgeHalfH + 3}" stroke="${colors.bridgeWood}" stroke-width="1.4" opacity="0.8"/>
        <line x1="-28" y1="${bridgeHalfH - 3}" x2="28" y2="${bridgeHalfH - 3}" stroke="${colors.bridgeWood}" stroke-width="1.4" opacity="0.8"/>
      </g>`
    : "";

  const breakSymbol =
    roadState === "closed"
      ? `<g class="adel-map-break" transform="translate(${g.midX.toFixed(1)} ${g.midY.toFixed(1)})" pointer-events="none">
          <circle r="11" fill="${colors.closedBadgeBg}" stroke="${colors.linkClosed}" stroke-width="2.2"/>
          <path d="M-4.5-4.5 L4.5 4.5 M4.5-4.5 L-4.5 4.5" stroke="${colors.linkClosed}" stroke-width="2.6" stroke-linecap="round"/>
        </g>`
      : "";

  const flowStr = road.flow === null ? "·" : String(road.flow);
  const badgeText =
    roadState === "planned"
      ? `… ${model.text.planned}`
      : roadState === "closed"
        ? (g.length < 150 ? "✕" : `✕ ${model.text.closed}`)
        : `${flowStr}/${road.capacity}`;
  const badgeW = Math.max(46, badgeText.length * 7.6 + 16);

  let badgeBg = colors.badgeBg;
  let badgeBorder = colors.badgeBorder;
  let badgeColor = colors.badgeText;
  if (isSelected) {
    badgeBg = colors.selectedFill;
    badgeBorder = colors.selectedStroke;
    badgeColor = colors.selectedText;
  } else if (roadState === "closed") {
    badgeBg = colors.closedBadgeBg;
    badgeBorder = colors.closedBadgeBorder;
    badgeColor = colors.closedBadgeText;
  } else if (roadState === "full") {
    badgeBg = colors.roadFullBg;
    badgeBorder = colors.roadFullBorder;
    badgeColor = colors.roadFullText;
  } else if (roadState === "planned") {
    badgeBg = colors.roadPlannedBg;
    badgeBorder = colors.roadPlannedBorder;
    badgeColor = colors.roadPlannedText;
  }

  const badgeOffsetY = road.bridge
    ? (g.curveOffset > 0 ? 28 : -28)
    : (g.curveOffset > 0 ? 20 : g.curveOffset < 0 ? -20 : 0);

  const fromLabel = nodeNameById.get(road.from) ?? road.from;
  const toLabel = nodeNameById.get(road.to) ?? road.to;
  const levelLabel = isMain ? model.text.mainRoad : model.text.sideRoad;
  const statusLabel =
    roadState === "planned"
      ? model.text.planned
      : roadState === "closed"
        ? model.text.closed
        : roadState === "full"
          ? `${model.text.full} ${flowStr}/${road.capacity}`
          : `${model.text.flowLabel} ${flowStr}/${road.capacity}`;
  const ariaLabel = `${levelLabel} ${fromLabel} – ${toLabel}, ${statusLabel}`;

  const selectionHalo = isSelected
    ? `<path d="${g.d}" fill="none" stroke="${colors.selectedFill}" stroke-width="${casingW + 9}" stroke-linecap="round" opacity="0.78" pointer-events="none"/>`
    : "";

  const badgeMarkup = `<g class="adel-map-road-badge${isSelected ? " is-selected" : ""}${isDimmed ? " is-dimmed" : ""}" data-select-id="${escapeXml(road.id)}" data-entity="road-badge" transform="translate(${g.labelX.toFixed(1)} ${(g.labelY + badgeOffsetY).toFixed(1)})">
    <rect x="${(-Math.max(54, badgeW + 10) / 2).toFixed(1)}" y="-18" width="${Math.max(54, badgeW + 10).toFixed(1)}" height="36" fill="transparent"/>
    <rect x="${(-badgeW / 2).toFixed(1)}" y="-11" width="${badgeW.toFixed(1)}" height="22" rx="11" fill="${badgeBg}" stroke="${badgeBorder}" stroke-width="${isSelected || roadState === "full" ? "2" : "1.5"}"/>
    <text y="4" text-anchor="middle" fill="${badgeColor}" font-size="12" font-weight="700">${escapeXml(badgeText)}</text>
  </g>`;

  const roadMarkup = `<g class="adel-map-road is-${road.level} is-${roadState}${road.bridge ? " is-bridge" : ""}${isSelected ? " is-selected" : ""}${isDimmed ? " is-dimmed" : ""}" data-select-id="${escapeXml(road.id)}" data-entity="road" data-level="${road.level}" data-state="${roadState}" data-open="${road.open ? "true" : "false"}" data-full="${road.full ? "true" : "false"}" data-planned="${road.planned ? "true" : "false"}" data-bridge="${road.bridge ? "true" : "false"}" role="button" tabindex="0" aria-label="${escapeXml(ariaLabel)}" aria-pressed="${isSelected ? "true" : "false"}">
    <path d="${g.d}" fill="none" stroke="transparent" stroke-width="${Math.max(32, casingW + 14)}" stroke-linecap="round"/>
    ${selectionHalo}
    <path d="${g.d}" fill="none" stroke="${casingColor}" stroke-width="${casingW}" stroke-linecap="round" ${dashAttr} opacity="${roadState === "planned" ? "0.7" : "0.95"}" pointer-events="none"/>
    <path d="${g.d}" fill="none" stroke="${surfaceColor}" stroke-width="${surfaceW}" stroke-linecap="round" ${dashAttr} pointer-events="none"/>
    ${centerStripe}
    ${bridgeDeck}
    ${breakSymbol}
  </g>`;

  return { roadMarkup, badgeMarkup };
}

function buildJunctionMarkup(junction, model, theme, isDimmed) {
  const colors = theme.colors;
  const isSelected = model.selected === junction.id;
  const ariaLabel = `${model.text.junction} ${junction.id}`;
  const halo = isSelected
    ? `<circle r="${JUNCTION_RADIUS + 8}" fill="${colors.selectedFill}" fill-opacity="0.4" stroke="${colors.selectedStroke}" stroke-width="3" pointer-events="none"/>`
    : "";

  return `<g class="adel-map-junction${isSelected ? " is-selected" : ""}${isDimmed ? " is-dimmed" : ""}" data-select-id="${escapeXml(junction.id)}" data-entity="junction" transform="translate(${junction.x.toFixed(1)} ${junction.y.toFixed(1)})" role="button" tabindex="0" aria-label="${escapeXml(ariaLabel)}" aria-pressed="${isSelected ? "true" : "false"}">
    <circle r="24" fill="transparent"/>
    ${halo}
    <circle r="${JUNCTION_RADIUS}" fill="${isSelected ? colors.selectedFill : colors.junctionFill}" stroke="${isSelected ? colors.selectedStroke : colors.junctionStroke}" stroke-width="3"/>
    <circle r="4.5" fill="${isSelected ? colors.selectedText : colors.junctionCore}" pointer-events="none"/>
  </g>`;
}

function buildAreaMarkup(area, model, theme, isDimmed) {
  const colors = theme.colors;
  const isSelected = model.selected === area.id;
  const fill = colors.areaFill[area.kind] ?? colors.areaFill.default;
  const stroke = colors.areaStroke[area.kind] ?? colors.areaStroke.default;
  const kindTitle = model.text.areaKinds[area.kind] ?? model.text.areaKinds.default;
  const filledCount = area.slots.filter((s) => s !== null).length;
  const ariaLabel = area.hero
    ? `${area.label} (${kindTitle}, ${filledCount}/${area.slots.length}, ${model.text.hero})`
    : `${area.label} (${kindTitle}, ${filledCount}/${area.slots.length})`;

  const { box } = area;
  const slotsY = box.y + 31;
  const slotsMarkup = area.slots
    .map((slotKind, i) => {
      const sx = box.cx + (i - (area.slots.length - 1) / 2) * box.slotStep;
      const hw = box.slotW / 2;
      const hh = box.slotH / 2;
      if (slotKind === null) {
        return `<g class="adel-map-slot is-empty" data-slot-state="empty" transform="translate(${sx.toFixed(1)} ${slotsY.toFixed(1)})" pointer-events="none">
          <rect x="${(-hw).toFixed(1)}" y="${(-hh).toFixed(1)}" width="${box.slotW}" height="${box.slotH}" rx="6" fill="${colors.slotEmptyBg}" stroke="${colors.slotBorder}" stroke-width="1.3" stroke-dasharray="4 3"/>
          <path d="M-4 0 H4 M0-4 V4" stroke="${colors.slotPlus}" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>
        </g>`;
      }
      const isBuilding = slotKind === "building";
      const iconSvg = theme.icons[slotKind] ?? theme.icons.default;
      const slotBg = isBuilding ? colors.slotBuildingBg : colors.slotFilledBg;
      return `<g class="adel-map-slot ${isBuilding ? "is-building" : "is-filled"}" data-slot-state="${isBuilding ? "building" : "filled"}" data-slot-kind="${escapeXml(slotKind)}" transform="translate(${sx.toFixed(1)} ${slotsY.toFixed(1)})" pointer-events="none">
        <rect x="${(-hw).toFixed(1)}" y="${(-hh).toFixed(1)}" width="${box.slotW}" height="${box.slotH}" rx="6" fill="${slotBg}" stroke="${colors.slotBorder}" stroke-width="1.4" ${isBuilding ? 'stroke-dasharray="4 2"' : ""}/>
        <g transform="scale(0.66)">${iconSvg}</g>
      </g>`;
    })
    .join("");

  const labelW = Math.max(76, Math.min(box.w - 12, area.label.length * 7.8 + 20));
  const labelBg = isSelected ? colors.selectedFill : colors.labelBg;
  const labelColor = isSelected ? colors.selectedText : colors.labelText;
  const labelBorder = isSelected ? colors.selectedStroke : colors.labelBorder;

  const heroBadge = area.hero
    ? `<g class="adel-map-hero" data-hero-at="${escapeXml(area.id)}" transform="translate(${(box.x + box.w - 4).toFixed(1)} ${(box.y + 4).toFixed(1)})" pointer-events="none">
        <circle r="14" fill="${colors.heroFill}" stroke="${colors.heroStroke}" stroke-width="2.4"/>
        ${theme.icons.hero}
      </g>`
    : "";

  const selectionHalo = isSelected
    ? `<path d="${area.outlinePath}" fill="${colors.selectedFill}" fill-opacity="0.22" stroke="${colors.selectedStroke}" stroke-width="5.5" pointer-events="none"/>`
    : "";

  return `<g class="adel-map-area${isSelected ? " is-selected" : ""}${area.hero ? " has-hero" : ""}${isDimmed ? " is-dimmed" : ""}" data-select-id="${escapeXml(area.id)}" data-entity="area" data-kind="${escapeXml(area.kind)}" role="button" tabindex="0" aria-label="${escapeXml(ariaLabel)}" aria-pressed="${isSelected ? "true" : "false"}">
    ${selectionHalo}
    <path class="adel-map-area-shape" d="${area.outlinePath}" fill="${fill}" fill-opacity="0.93" stroke="${isSelected ? colors.selectedStroke : stroke}" stroke-width="${isSelected ? "3" : "2"}" stroke-dasharray="${isSelected ? "" : "6 4"}"/>
    <g class="adel-map-slots">${slotsMarkup}</g>
    <g class="adel-map-caption" transform="translate(${box.cx.toFixed(1)} ${(box.y + box.h - 14).toFixed(1)})" pointer-events="none">
      <rect x="${(-labelW / 2).toFixed(1)}" y="-11" width="${labelW.toFixed(1)}" height="22" rx="5" fill="${labelBg}" stroke="${labelBorder}" stroke-width="1.3"/>
      <text y="4" text-anchor="middle" fill="${labelColor}" font-size="12.5" font-weight="600">${escapeXml(area.label)}</text>
    </g>
    ${heroBadge}
  </g>`;
}

export function buildMapMarkup(model, theme = DEFAULT_THEME) {
  const colors = theme.colors;
  const gridSvg = buildGridMarkup(colors);

  if (model.version === 2) {
    const nodeNameById = new Map([
      ...model.areas.map((a) => [a.id, a.label]),
      ...model.junctions.map((j) => [j.id, `${model.text.junction} ${j.id}`]),
    ]);

    const relatedIds = new Set();
    if (model.selected) {
      relatedIds.add(model.selected);
      for (const road of model.roads) {
        if (road.id === model.selected) {
          relatedIds.add(road.from);
          relatedIds.add(road.to);
        } else if (road.from === model.selected || road.to === model.selected) {
          relatedIds.add(road.id);
          relatedIds.add(road.from);
          relatedIds.add(road.to);
        }
      }
    }
    const hasFocus = model.selected !== null && relatedIds.size > 0;

    const riverSvg = buildRiverMarkup(model.roads, colors);
    const builtRoads = model.roads.map((r) =>
      buildRoadMarkup(r, model, theme, nodeNameById, hasFocus && !relatedIds.has(r.id)),
    );
    const roadsSvg = builtRoads.map((b) => b.roadMarkup).join("");
    const roadBadgesSvg = builtRoads.map((b) => b.badgeMarkup).join("");
    const areasSvg = model.areas
      .map((a) => buildAreaMarkup(a, model, theme, hasFocus && !relatedIds.has(a.id)))
      .join("");
    const junctionsSvg = model.junctions
      .map((j) => buildJunctionMarkup(j, model, theme, hasFocus && !relatedIds.has(j.id)))
      .join("");

    return `${gridSvg}${riverSvg}<g class="adel-map-roads">${roadsSvg}</g><g class="adel-map-areas">${areasSvg}</g><g class="adel-map-junctions">${junctionsSvg}</g><g class="adel-map-road-badges">${roadBadgesSvg}</g>`;
  }

  const siteById = new Map(model.sites.map((s) => [s.id, s]));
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

  const riverSvg = buildRiverMarkup(model.links, colors);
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
.adel-map-site,.adel-map-link,.adel-map-area,.adel-map-junction,.adel-map-road,.adel-map-road-badge{cursor:pointer;transition:opacity 140ms ease}
.adel-map-site:focus-visible,.adel-map-link:focus-visible,.adel-map-area:focus-visible,.adel-map-junction:focus-visible,.adel-map-road:focus-visible{outline:none;filter:drop-shadow(0 0 5px ${c.selectedStroke})}
.adel-map-site.is-dimmed,.adel-map-link.is-dimmed,.adel-map-area.is-dimmed,.adel-map-junction.is-dimmed,.adel-map-road.is-dimmed,.adel-map-road-badge.is-dimmed{opacity:0.42}
.adel-map-controls,.adel-map-legend{position:absolute;display:flex;align-items:center;gap:4px;background:${c.panelBg};border:1px solid ${c.panelBorder};border-radius:8px;box-shadow:0 2px 10px rgba(0,0,0,.15);backdrop-filter:blur(4px)}
.adel-map-controls{right:12px;bottom:12px;padding:3px}
.adel-map-controls button{appearance:none;border:0;background:transparent;color:${c.ink};font:600 18px/1 system-ui,sans-serif;min-width:38px;min-height:38px;border-radius:6px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}
.adel-map-controls button:hover:not(:disabled){background:rgba(128,128,128,.18)}
.adel-map-controls button:disabled{opacity:.4;cursor:default}
.adel-map-scale{font-size:12px;font-variant-numeric:tabular-nums;min-width:44px;text-align:center;font-weight:600}
.adel-map-legend{left:12px;bottom:12px;padding:6px 10px;gap:10px;font-size:12px;flex-wrap:wrap;max-width:calc(100% - 190px)}
.adel-map-legend-item{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.adel-map-swatch{display:inline-block;width:18px;height:0;border-bottom:3px solid ${c.linkFlow}}
.adel-map-swatch.is-full{border-bottom:4px solid ${c.roadFull}}
.adel-map-swatch.is-broken{border-bottom:3px dashed ${c.linkClosed}}
.adel-map-swatch.is-planned{border-bottom:3px dotted ${c.roadPlanned}}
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
    const maxPanX = VIEWBOX_WIDTH * 0.45 * camera.zoom;
    const maxPanY = VIEWBOX_HEIGHT * 0.45 * camera.zoom;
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

  function updateChrome(model) {
    const { text, version } = model;
    svg.setAttribute("aria-label", text.mapLabel);
    btnOut.setAttribute("aria-label", text.zoomOut);
    btnOut.setAttribute("title", text.zoomOut);
    btnIn.setAttribute("aria-label", text.zoomIn);
    btnIn.setAttribute("title", text.zoomIn);
    btnReset.setAttribute("aria-label", text.resetView);
    btnReset.setAttribute("title", text.resetView);
    if (version === 2) {
      legend.innerHTML =
        `<span class="adel-map-legend-item"><i class="adel-map-swatch"></i>${escapeXml(text.legendOpen)}</span>` +
        `<span class="adel-map-legend-item"><i class="adel-map-swatch is-full"></i>${escapeXml(text.legendFull)}</span>` +
        `<span class="adel-map-legend-item"><i class="adel-map-swatch is-broken"></i>${escapeXml(text.legendBroken)}</span>` +
        `<span class="adel-map-legend-item"><i class="adel-map-swatch is-planned"></i>${escapeXml(text.legendPlanned)}</span>` +
        `<span class="adel-map-legend-item"><i class="adel-map-swatch is-hero"></i>${escapeXml(text.hero)}</span>`;
    } else {
      legend.innerHTML =
        `<span class="adel-map-legend-item"><i class="adel-map-swatch"></i>${escapeXml(text.openLink)}</span>` +
        `<span class="adel-map-legend-item"><i class="adel-map-swatch is-broken"></i>${escapeXml(text.brokenLink)}</span>` +
        `<span class="adel-map-legend-item"><i class="adel-map-swatch is-hero"></i>${escapeXml(text.hero)}</span>`;
    }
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
    updateChrome(lastModel);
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
      updateChrome(lastModel);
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

  updateChrome(lastModel);
  applyCamera();
  if (options.initialView) {
    render(options.initialView);
  }

  return render;
}
