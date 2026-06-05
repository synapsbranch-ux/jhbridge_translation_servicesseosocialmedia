import React from "react";
import { C, FONT, GRAD, rgba, SHADOW } from "../tokens";

/** Light dashboard card surface — the premium SaaS look. */
export const Surface: React.FC<{
  style?: React.CSSProperties;
  pad?: number;
  radius?: number;
  children?: React.ReactNode;
}> = ({ style, pad = 22, radius = 24, children }) => (
  <div
    style={{
      background: GRAD.surface,
      borderRadius: radius,
      padding: pad,
      border: `1px solid ${rgba(C.white, 0.7)}`,
      boxShadow: SHADOW.card,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Semi-transparent dark glass card (chaos cards, dark UI bits). */
export const GlassCard: React.FC<{
  style?: React.CSSProperties;
  accent?: string;
  children?: React.ReactNode;
}> = ({ style, accent = C.cyan, children }) => (
  <div
    style={{
      background: GRAD.glass,
      borderRadius: 22,
      border: `1px solid ${rgba(C.white, 0.18)}`,
      boxShadow: `${SHADOW.cardDark}, inset 0 1px 0 ${rgba(C.white, 0.22)}`,
      backdropFilter: "blur(14px)",
      WebkitBackdropFilter: "blur(14px)",
      borderTop: `1px solid ${rgba(C.white, 0.28)}`,
      borderLeft: `2px solid ${rgba(accent, 0.0)}`,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Rounded-square chip holding an icon, with a soft gradient fill. */
export const IconChip: React.FC<{
  size?: number;
  radius?: number;
  gradient?: string;
  glow?: string;
  children?: React.ReactNode;
}> = ({ size = 52, radius = 15, gradient = GRAD.blueCyan, glow, children }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: radius,
      background: gradient,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: glow ? SHADOW.glow(glow, 22) : "0 8px 20px rgba(2,12,28,0.28)",
      flexShrink: 0,
    }}
  >
    {children}
  </div>
);

export type PillTone = "blue" | "cyan" | "teal" | "gold" | "green" | "slate" | "amber";

const PILL_TONE: Record<PillTone, { bg: string; fg: string }> = {
  blue: { bg: rgba(C.blue, 0.14), fg: C.blue },
  cyan: { bg: rgba(C.cyan, 0.16), fg: "#0E7490" },
  teal: { bg: rgba(C.teal, 0.16), fg: "#0F766E" },
  gold: { bg: rgba(C.gold, 0.2), fg: "#9A6B00" },
  amber: { bg: "rgba(245,158,11,0.16)", fg: "#B45309" },
  green: { bg: rgba(C.green, 0.16), fg: "#15803D" },
  slate: { bg: rgba(C.slate2, 0.16), fg: C.slate2 },
};

/** Status / label pill. */
export const Pill: React.FC<{
  tone?: PillTone;
  style?: React.CSSProperties;
  dot?: boolean;
  children?: React.ReactNode;
}> = ({ tone = "blue", style, dot = false, children }) => {
  const t = PILL_TONE[tone];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        background: t.bg,
        color: t.fg,
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: 19,
        lineHeight: 1,
        padding: "9px 15px",
        borderRadius: 999,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {dot && (
        <span
          style={{
            width: 9,
            height: 9,
            borderRadius: 999,
            background: t.fg,
            boxShadow: `0 0 8px ${t.fg}`,
          }}
        />
      )}
      {children}
    </span>
  );
};

/** Circular avatar with initials over a gradient. */
export const Avatar: React.FC<{
  size?: number;
  initials: string;
  gradient?: string;
  ring?: string;
}> = ({ size = 48, initials, gradient = GRAD.cyanTeal, ring }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: 999,
      background: gradient,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: C.white,
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: size * 0.38,
      letterSpacing: 0.5,
      boxShadow: ring ? `0 0 0 3px ${ring}` : "0 6px 16px rgba(2,12,28,0.3)",
      flexShrink: 0,
    }}
  >
    {initials}
  </div>
);

/** Thin animated progress bar. value in 0..1. */
export const ProgressBar: React.FC<{
  value: number;
  height?: number;
  track?: string;
  fill?: string;
  glow?: string;
}> = ({ value, height = 12, track = C.graySoft, fill = GRAD.blueCyan, glow = C.cyan }) => {
  const v = Math.max(0, Math.min(1, value));
  return (
    <div
      style={{
        width: "100%",
        height,
        borderRadius: 999,
        background: track,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: `${v * 100}%`,
          height: "100%",
          borderRadius: 999,
          background: fill,
          boxShadow: v > 0 ? `0 0 14px ${rgba(glow, 0.7)}` : "none",
        }}
      />
    </div>
  );
};
