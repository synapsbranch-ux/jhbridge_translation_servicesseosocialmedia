/**
 * JHBRIDGE brand theme — palette, typography and layout constants shared by
 * all motion-graphic components. Inspired by jhbridgetranslation.com:
 * deep navy for trust, bright blue / cyan accents, soft teal, warm gold
 * highlights, clean off-white surfaces.
 */

export const COLORS = {
  navy900: "#06182E",
  navy800: "#0A2540",
  navy700: "#103a5e",
  blueDeep: "#1A5FBF",
  blue: "#2E8BE6",
  cyan: "#46BEF0",
  teal: "#2DD4BF",
  tealSoft: "#7FE3D4",
  gold: "#FFC857",
  amber: "#F5A623",
  cream: "#F6F9FC",
  white: "#FFFFFF",
  slate: "#A9BDD4",
  slate600: "#6B7C93",
  ink: "#0B1B2B",
  // a restrained nod to the bridge logo's green — used sparingly
  bridgeGreen: "#8DC63F",
} as const;

export const FONT_STACK =
  "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

/** Main navy brand background gradient. */
export const BG_GRADIENT = `radial-gradient(135% 105% at 50% 6%, ${COLORS.navy700} 0%, ${COLORS.navy800} 48%, ${COLORS.navy900} 100%)`;

/** Reusable accent gradients. */
export const GRADIENTS = {
  tealCyan: `linear-gradient(135deg, ${COLORS.teal} 0%, ${COLORS.cyan} 100%)`,
  navyBlue: `linear-gradient(135deg, ${COLORS.blueDeep} 0%, ${COLORS.blue} 100%)`,
  gold: `linear-gradient(135deg, ${COLORS.gold} 0%, ${COLORS.amber} 100%)`,
  cream: `linear-gradient(180deg, ${COLORS.white} 0%, ${COLORS.cream} 100%)`,
};

/** Safe-zone + stage layout for the vertical 1080x1920 canvas. */
export const LAYOUT = {
  width: 1080,
  height: 1920,
  safeX: 74,
  // the area where hero visuals (cards, network, bubbles) live
  stageTop: 300,
  stageHeight: 760,
  // the lower band reserved for animated captions (within mobile safe zone)
  captionTop: 1140,
  captionHeight: 380,
  watermarkTop: 116,
};

/** Soft shadow presets. */
export const SHADOW = {
  card: "0 24px 60px rgba(3, 16, 32, 0.45)",
  cardSoft: "0 14px 40px rgba(3, 16, 32, 0.35)",
  glow: (c: string) => `0 0 48px ${c}`,
};
