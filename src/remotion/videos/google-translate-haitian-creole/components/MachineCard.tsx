import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, FONT_STACK } from "../../../theme";
import { RobotGlyph, WarnGlyph } from "./scene-extras";

/**
 * MachineCard — Scene 2 "the catch". A machine renders a Haitian Creole proverb
 * word-for-word into English; the literal output briefly glitches and a soft
 * "meaning lost" flag appears. The point isn't that the words are wrong — it's
 * that the meaning doesn't survive a literal pass.
 */
export const MachineCard: React.FC<{
  delay?: number;
  glitchAt?: number;
  kreyol?: string;
  literal?: string;
}> = ({
  delay = 0,
  glitchAt = 24,
  kreyol = "Dèyè mòn, gen mòn.",
  literal = "Behind mountains, mountains.",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: frame - delay,
    fps,
    config: { damping: 200, mass: 0.9 },
    durationInFrames: 22,
  });
  const cardY = interpolate(enter, [0, 1], [36, 0]);
  const cardScale = interpolate(enter, [0, 1], [0.9, 1]);

  // glitch envelope: snap up, decay down
  const g = interpolate(
    frame,
    [glitchAt, glitchAt + 3, glitchAt + 18],
    [0, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const jitter = g * Math.sin(frame * 4.3) * 4;
  const splitX = g * (3 + 5 * Math.abs(Math.sin(frame * 2.1)));

  const tagIn = spring({
    frame: frame - (delay + 30),
    fps,
    config: { damping: 200, mass: 0.8 },
    durationInFrames: 20,
  });

  const literalStyle: React.CSSProperties = {
    position: "relative",
    fontFamily: FONT_STACK,
    fontSize: 38,
    fontWeight: 600,
    color: COLORS.slate,
    letterSpacing: 0.2,
  };

  return (
    <div
      style={{
        opacity: enter,
        transform: `translateY(${cardY}px) translateX(${jitter}px) scale(${cardScale})`,
        width: 740,
        borderRadius: 34,
        padding: "30px 38px 34px",
        background: "rgba(9, 26, 47, 0.86)",
        border: "1px solid rgba(120,160,210,0.22)",
        boxShadow: "0 22px 60px rgba(2,10,22,0.5)",
        backdropFilter: "blur(6px)",
      }}
    >
      {/* header */}
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 14,
            background: "rgba(70,190,240,0.12)",
            border: `1.5px solid ${COLORS.cyan}66`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <RobotGlyph color={COLORS.cyan} size={34} />
        </div>
        <div
          style={{
            fontFamily: FONT_STACK,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: 2,
            textTransform: "uppercase",
            color: COLORS.slate,
          }}
        >
          Word-for-word
        </div>
      </div>

      {/* kreyòl input */}
      <div
        style={{
          fontFamily: FONT_STACK,
          fontSize: 46,
          fontWeight: 800,
          color: COLORS.white,
          marginTop: 22,
          lineHeight: 1.1,
        }}
      >
        {kreyol}
      </div>

      {/* down arrow */}
      <div style={{ display: "flex", justifyContent: "center", margin: "14px 0" }}>
        <svg width={30} height={34} viewBox="0 0 30 34" fill="none" stroke={`${COLORS.slate}aa`} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
          <line x1="15" y1="3" x2="15" y2="27" />
          <path d="M6 19 L15 29 L24 19" />
        </svg>
      </div>

      {/* literal output (glitches) */}
      <div
        style={{
          padding: "18px 24px",
          borderRadius: 18,
          background: "rgba(20,44,72,0.6)",
          border: "1px dashed rgba(169,189,212,0.4)",
        }}
      >
        <div style={literalStyle}>
          {/* RGB-split ghosts */}
          <span style={{ position: "absolute", left: -splitX, top: 0, color: COLORS.cyan, opacity: 0.55 * g }} aria-hidden>
            {literal}
          </span>
          <span style={{ position: "absolute", left: splitX, top: 0, color: COLORS.amber, opacity: 0.5 * g }} aria-hidden>
            {literal}
          </span>
          <span style={{ position: "relative" }}>{literal}</span>
        </div>
      </div>

      {/* meaning-lost tag */}
      <div
        style={{
          marginTop: 18,
          opacity: tagIn,
          transform: `translateY(${interpolate(tagIn, [0, 1], [10, 0])}px)`,
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 20px",
          borderRadius: 999,
          background: "rgba(245,166,35,0.14)",
          border: `1.5px solid ${COLORS.amber}aa`,
        }}
      >
        <WarnGlyph color={COLORS.amber} size={26} />
        <span style={{ fontFamily: FONT_STACK, fontSize: 26, fontWeight: 700, color: COLORS.gold }}>
          meaning lost
        </span>
      </div>
    </div>
  );
};
