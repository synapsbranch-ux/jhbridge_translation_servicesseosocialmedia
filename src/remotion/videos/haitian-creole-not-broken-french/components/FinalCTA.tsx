import React from "react";
import {
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import logoWhite from "../assets/logo-white.png";
import { COLORS, FONT_STACK } from "../../../theme";

const LOGO_RATIO = 638 / 1080;

/** A drawn suspension-bridge line — a nod to the JHBRIDGE mark. */
const BridgeLine: React.FC<{ draw: number; width: number; color: string; accent: string }> = ({
  draw,
  width,
  color,
  accent,
}) => {
  const h = 64;
  const w = width;
  const deckY = 46;
  const t1 = w * 0.32;
  const t2 = w * 0.68;
  const deck = `M 4 ${deckY} Q ${w / 2} ${deckY - 16} ${w - 4} ${deckY}`;
  const cable = `M 4 ${deckY - 2} Q ${t1} ${4} ${(t1 + t2) / 2} ${22} Q ${t2} ${4} ${w - 4} ${deckY - 2}`;
  const deckLen = w * 1.05;
  const cableLen = w * 1.2;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      {/* cables */}
      <path
        d={cable}
        fill="none"
        stroke={accent}
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeDasharray={cableLen}
        strokeDashoffset={cableLen * (1 - draw)}
      />
      {/* towers */}
      {[t1, t2].map((x, i) => (
        <line
          key={i}
          x1={x}
          y1={10}
          x2={x}
          y2={deckY}
          stroke={color}
          strokeWidth={4}
          strokeLinecap="round"
          opacity={interpolate(draw, [0.3, 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        />
      ))}
      {/* deck */}
      <path
        d={deck}
        fill="none"
        stroke={color}
        strokeWidth={5}
        strokeLinecap="round"
        strokeDasharray={deckLen}
        strokeDashoffset={deckLen * (1 - draw)}
      />
    </svg>
  );
};

/**
 * FinalCTA — Scene 8.
 * Phase 1 (≈0:39–0:42): closing line "So no — Haitian Creole isn't broken
 * French. It's a bridge between histories." (myth negated, respectfully).
 * Phase 2 (≈0:42–0:45): brand resolve — "Haitian Creole is a language.",
 * a drawn bridge line, the JHBRIDGE signature, and the soft, non-salesy CTA
 * "Follow for more language & culture stories."
 */
export const FinalCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ---- Phase 1: closing negation line ----
  const p1In = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 20 });
  const p1Out = interpolate(frame, [82, 96], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p1Y = interpolate(p1Out, [0, 1], [26, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const p1Words: { w: string; kind: "n" | "neg" | "bridge" }[] = [
    { w: "So", kind: "n" },
    { w: "no", kind: "neg" },
    { w: "—", kind: "n" },
    { w: "Haitian", kind: "n" },
    { w: "Creole", kind: "n" },
    { w: "isn't", kind: "neg" },
    { w: "broken", kind: "n" },
    { w: "French.", kind: "n" },
    { w: "It's", kind: "n" },
    { w: "a", kind: "n" },
    { w: "bridge", kind: "bridge" },
    { w: "between", kind: "bridge" },
    { w: "histories.", kind: "bridge" },
  ];

  // ---- Phase 2: brand resolve ----
  const p2Start = 86;
  const p2In = spring({
    frame: frame - p2Start,
    fps,
    config: { damping: 200, mass: 0.9 },
    durationInFrames: 24,
  });
  const headlineScale = interpolate(p2In, [0, 1], [0.86, 1]);
  const bridgeDraw = spring({
    frame: frame - (p2Start + 8),
    fps,
    config: { damping: 200 },
    durationInFrames: 34,
  });
  const logoIn = spring({
    frame: frame - (p2Start + 18),
    fps,
    config: { damping: 200, mass: 0.9 },
    durationInFrames: 26,
  });
  // CTA arrives in the final ~2 seconds (local frame 120 = 0:43)
  const ctaIn = spring({
    frame: frame - 120,
    fps,
    config: { damping: 200, mass: 0.8 },
    durationInFrames: 22,
  });

  const logoW = 300;

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {/* Phase 1 */}
      <div
        style={{
          position: "absolute",
          top: 720,
          left: 0,
          right: 0,
          opacity: p1Out,
          transform: `translateY(${p1Y}px)`,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "baseline",
          gap: "10px 16px",
          padding: `0 ${90}px`,
          textAlign: "center",
        }}
      >
        {p1Words.map((word, i) => {
          const e = spring({
            frame: frame - i * 1.8,
            fps,
            config: { damping: 200, mass: 0.7 },
            durationInFrames: 16,
          });
          const color =
            word.kind === "bridge"
              ? COLORS.gold
              : word.kind === "neg"
                ? COLORS.cyan
                : COLORS.white;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                transform: `translateY(${interpolate(e, [0, 1], [18, 0])}px)`,
                opacity: interpolate(e, [0, 1], [0, 1]) * p1In,
                fontFamily: FONT_STACK,
                fontSize: 54,
                fontWeight: word.kind === "n" ? 700 : 800,
                color,
                letterSpacing: -0.5,
                textShadow:
                  word.kind === "bridge"
                    ? `0 2px 22px ${COLORS.gold}55`
                    : "0 3px 16px rgba(0,0,0,0.5)",
              }}
            >
              {word.w}
            </span>
          );
        })}
      </div>

      {/* Phase 2 — brand resolve */}
      <div
        style={{
          position: "absolute",
          top: 640,
          left: 0,
          right: 0,
          opacity: p2In,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            transform: `scale(${headlineScale})`,
            fontFamily: FONT_STACK,
            fontSize: 74,
            fontWeight: 800,
            color: COLORS.white,
            textAlign: "center",
            lineHeight: 1.08,
            letterSpacing: -1,
            textShadow: "0 4px 22px rgba(0,0,0,0.5)",
            padding: "0 80px",
          }}
        >
          Haitian Creole is
          <br />
          <span style={{ color: COLORS.tealSoft }}>a language.</span>
        </div>

        <div style={{ marginTop: 18, height: 64 }}>
          <BridgeLine draw={bridgeDraw} width={520} color={COLORS.white} accent={COLORS.bridgeGreen} />
        </div>

        {/* CTA */}
        <div
          style={{
            marginTop: 8,
            opacity: ctaIn,
            transform: `translateY(${interpolate(ctaIn, [0, 1], [16, 0])}px)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div
            style={{
              fontFamily: FONT_STACK,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 3,
              textTransform: "uppercase",
              color: COLORS.gold,
            }}
          >
            Follow for more
          </div>
          <div
            style={{
              fontFamily: FONT_STACK,
              fontSize: 38,
              fontWeight: 600,
              color: COLORS.white,
              textAlign: "center",
              lineHeight: 1.2,
            }}
          >
            language &amp; culture stories
          </div>
        </div>
      </div>

      {/* JHBRIDGE signature */}
      <div
        style={{
          position: "absolute",
          bottom: 250,
          left: "50%",
          transform: `translateX(-50%) translateY(${interpolate(logoIn, [0, 1], [12, 0])}px)`,
          opacity: interpolate(logoIn, [0, 1], [0, 0.92]),
          width: logoW,
          height: logoW * LOGO_RATIO,
        }}
      >
        <Img src={logoWhite} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
      </div>
    </div>
  );
};
