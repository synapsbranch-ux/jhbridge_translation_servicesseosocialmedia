/**
 * Design tokens for the "One Language Workflow" premium product-showcase ad.
 *
 * Palette is locked to the brief's tech-product spec (deep navy → cyan → teal,
 * soft gold highlights, success green). Kept local to this video so it never
 * disturbs the shared brand theme used by the other compositions.
 */

export const C = {
  navy: "#071A2F", // Deep Navy — main background
  navy2: "#0B2748", // Midnight Blue — panels / window base
  navy3: "#0E2E54", // slightly lifted surface
  blue: "#2563EB", // Bright Blue — primary action
  blueSoft: "#3B82F6",
  cyan: "#22D3EE", // Cyan — accents / active states
  teal: "#14B8A6", // Teal
  gold: "#F4C95D", // Soft Gold — premium highlights
  white: "#FFFFFF",
  offWhite: "#F8FAFC", // dashboard card surfaces
  gray: "#CBD5E1", // soft gray (muted text on light)
  graySoft: "#E2E8F0",
  slate: "#94A3B8", // muted text on dark
  slate2: "#64748B",
  ink: "#0F172A", // dark text
  green: "#22C55E", // success only
  redSoft: "#F472B6",
} as const;

export const FONT =
  "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

/** Vertical 1080×1920 stage. */
export const STAGE = {
  width: 1080,
  height: 1920,
  safeX: 64,
  captionTop: 150, // hook captions sit high
  captionMid: 250,
} as const;

/** The floating "app window" that holds the dashboard chrome. */
export const WINDOW = {
  x: 70,
  y: 470,
  w: 940,
  h: 1130,
  radius: 40,
  sidebarW: 150,
  topbarH: 104,
  pad: 30,
} as const;

export const GRAD = {
  /** main navy product background */
  bg: `radial-gradient(120% 92% at 50% 2%, ${C.navy3} 0%, ${C.navy2} 42%, ${C.navy} 100%)`,
  /** soft light final-scene background */
  bgLight: `radial-gradient(120% 100% at 50% 18%, #EAF2FF 0%, #DCE9FF 46%, #C7DBFF 100%)`,
  blueCyan: `linear-gradient(135deg, ${C.blue} 0%, ${C.cyan} 100%)`,
  cyanTeal: `linear-gradient(135deg, ${C.cyan} 0%, ${C.teal} 100%)`,
  gold: `linear-gradient(135deg, ${C.gold} 0%, #E8A93B 100%)`,
  glass: "linear-gradient(160deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.05) 100%)",
  surface: `linear-gradient(180deg, ${C.white} 0%, ${C.offWhite} 100%)`,
} as const;

export const SHADOW = {
  window: "0 50px 120px rgba(2, 10, 24, 0.6), 0 8px 30px rgba(2,10,24,0.4)",
  card: "0 18px 44px rgba(3, 14, 30, 0.18)",
  cardDark: "0 22px 60px rgba(2, 10, 24, 0.5)",
  glow: (c: string, r = 40) => `0 0 ${r}px ${c}`,
} as const;

/** Hex → rgba helper. */
export const rgba = (hex: string, a: number) => {
  const h = hex.replace("#", "");
  const n = parseInt(
    h.length === 3
      ? h
          .split("")
          .map((x) => x + x)
          .join("")
      : h,
    16,
  );
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};
