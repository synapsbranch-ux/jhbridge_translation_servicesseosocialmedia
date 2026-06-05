import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { C, FONT, GRAD, rgba, SHADOW } from "../tokens";
import { IconChip } from "./ui";
import {
  IconCalendar,
  IconFile,
  IconInterpretation,
  IconLock,
  IconQuotes,
  type IconProps,
} from "./icons";

// ── Floating multilingual word-chips ──────────────────────────────────────────
export type FloatItem = {
  text: string;
  x: number;
  y: number;
  size?: number;
  delay?: number;
  accent?: string;
  strong?: boolean;
};

export const FloatingWords: React.FC<{
  items: FloatItem[];
  drift?: number;
  convergence?: number;
}> = ({ items, drift = 1, convergence = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cx = 540;
  const cy = 980;

  return (
    <>
      {items.map((it, i) => {
        const delay = it.delay ?? i * 3;
        const enter = spring({
          frame: frame - delay,
          fps,
          config: { damping: 180, mass: 0.8 },
          durationInFrames: 22,
        });
        const blur = interpolate(enter, [0, 1], [10, 0]);
        const baseO = interpolate(enter, [0, 1], [0, it.strong ? 0.95 : 0.6]);
        const dx = Math.sin(frame / 40 + i * 1.7) * 10 * drift;
        const dy = Math.cos(frame / 46 + i * 1.3) * 9 * drift;
        // convergence pulls chips toward centre while fading
        const px = interpolate(convergence, [0, 1], [it.x + dx, cx]);
        const py = interpolate(convergence, [0, 1], [it.y + dy, cy]);
        const o = baseO * interpolate(convergence, [0, 1], [1, 0]);
        const sc =
          interpolate(enter, [0, 1], [0.8, 1]) *
          interpolate(convergence, [0, 1], [1, 0.4]);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: px,
              top: py,
              transform: `translate(-50%, -50%) scale(${sc})`,
              opacity: o,
              filter: blur > 0.2 ? `blur(${blur}px)` : undefined,
              fontFamily: FONT,
              fontSize: it.size ?? 34,
              fontWeight: it.strong ? 800 : 600,
              color: it.accent ?? (it.strong ? C.white : C.slate),
              letterSpacing: -0.3,
              whiteSpace: "nowrap",
              textShadow: it.accent ? `0 0 22px ${rgba(it.accent, 0.4)}` : "none",
            }}
          >
            {it.text}
          </div>
        );
      })}
    </>
  );
};

// ── Chaotic mini UI cards ─────────────────────────────────────────────────────
type MiniDef = {
  Icon: React.FC<IconProps>;
  title: string;
  sub: string;
  grad: string;
  x: number;
  y: number;
  rot: number;
  delay: number;
};

const MINI: MiniDef[] = [
  { Icon: IconFile, title: "birth-certificate.pdf", sub: "PDF · 2 pages", grad: GRAD.blueCyan, x: 250, y: 760, rot: -7, delay: 0 },
  { Icon: IconCalendar, title: "Interpreter Booking", sub: "Tue · 2:00 PM", grad: GRAD.cyanTeal, x: 800, y: 720, rot: 8, delay: 6 },
  { Icon: IconInterpretation, title: "Marie L.", sub: "Medical Interpreter", grad: GRAD.gold, x: 300, y: 1120, rot: 6, delay: 12 },
  { Icon: IconQuotes, title: "Quote Request", sub: "Certified · FR→EN", grad: GRAD.blueCyan, x: 790, y: 1180, rot: -9, delay: 18 },
  { Icon: IconLock, title: "Secure File", sub: "Encrypted delivery", grad: GRAD.cyanTeal, x: 540, y: 980, rot: -3, delay: 24 },
];

export const FloatingChaosCards: React.FC<{
  /** 0 = chaos, 1 = absorbed into the centre (for the magnetic snap). */
  convergence?: number;
  intro?: boolean;
}> = ({ convergence = 0, intro = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cx = 540;
  const cy = 980;

  return (
    <>
      {/* broken connector lines hinting at the mess */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: interpolate(convergence, [0, 1], [0.3, 0]) }}>
        {[
          [330, 800, 760, 760],
          [360, 1120, 540, 980],
          [760, 1180, 600, 1000],
          [540, 980, 800, 760],
        ].map(([x1, y1, x2, y2], i) => (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={rgba(C.cyan, 0.5)}
            strokeWidth={2}
            strokeDasharray="3 12"
          />
        ))}
      </svg>

      {MINI.map((m, i) => {
        const enter = intro
          ? spring({ frame: frame - m.delay, fps, config: { damping: 160, mass: 0.9 }, durationInFrames: 24 })
          : 1;
        const driftX = Math.sin(frame / 36 + i * 1.9) * 14;
        const driftY = Math.cos(frame / 42 + i * 1.4) * 12;
        const px = interpolate(convergence, [0, 1], [m.x + driftX, cx]);
        const py = interpolate(convergence, [0, 1], [m.y + driftY, cy]);
        const sc =
          interpolate(enter, [0, 1], [0.6, 1]) *
          interpolate(convergence, [0, 1], [1, 0.25]);
        const rot = interpolate(convergence, [0, 1], [m.rot, 0]);
        const o =
          interpolate(enter, [0, 1], [0, 1]) *
          interpolate(convergence, [0.55, 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const blur = interpolate(enter, [0, 1], [6, 0]);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: px,
              top: py,
              width: 312,
              transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${sc})`,
              opacity: o,
              filter: blur > 0.2 ? `blur(${blur}px)` : undefined,
              background: GRAD.glass,
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
              borderRadius: 22,
              border: `1px solid ${rgba(C.white, 0.2)}`,
              boxShadow: `${SHADOW.cardDark}, inset 0 1px 0 ${rgba(C.white, 0.25)}`,
              padding: 20,
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            <IconChip size={56} gradient={m.grad}>
              <m.Icon size={28} color={C.white} stroke={2.2} />
            </IconChip>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontFamily: FONT,
                  fontWeight: 700,
                  fontSize: 26,
                  color: C.white,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {m.title}
              </div>
              <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 20, color: C.slate, marginTop: 4 }}>
                {m.sub}
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
};
