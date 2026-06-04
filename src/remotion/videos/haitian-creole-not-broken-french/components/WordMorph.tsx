import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, FONT_STACK, GRADIENTS } from "../../../theme";

/**
 * WordMorph — one "French word → Haitian Creole word" row.
 * The French chip slides in from the left, an arrow draws across, and the
 * Creole chip resolves in from the right (blur→sharp). Small respectful labels
 * ("French" / "Kreyòl") frame the pair — shared vocabulary, two real languages.
 */
export const WordMorph: React.FC<{
  french: string;
  creole: string;
  delay?: number;
  fontSize?: number;
  outAt?: number;
}> = ({ french, creole, delay = 0, fontSize = 46, outAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const eL = spring({
    frame: frame - delay,
    fps,
    config: { damping: 200, mass: 0.8 },
    durationInFrames: 24,
  });
  const eR = spring({
    frame: frame - delay - 6,
    fps,
    config: { damping: 200, mass: 0.8 },
    durationInFrames: 24,
  });
  const arrow = spring({
    frame: frame - delay - 4,
    fps,
    config: { damping: 200 },
    durationInFrames: 18,
  });

  const frX = interpolate(eL, [0, 1], [-70, 0]);
  const crX = interpolate(eR, [0, 1], [70, 0]);
  const crBlur = interpolate(eR, [0, 1], [7, 0]);
  const crScale = interpolate(eR, [0, 1], [0.9, 1]);

  let opacity = Math.min(eL, 1);
  if (outAt !== undefined) {
    opacity *= interpolate(frame, [outAt, outAt + 12], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }

  const chip: React.CSSProperties = {
    fontFamily: FONT_STACK,
    fontSize,
    fontWeight: 700,
    padding: "16px 30px",
    borderRadius: 22,
    whiteSpace: "nowrap",
    lineHeight: 1,
  };
  const label: React.CSSProperties = {
    fontFamily: FONT_STACK,
    fontSize: 19,
    fontWeight: 600,
    letterSpacing: 2.5,
    textTransform: "uppercase",
    color: COLORS.slate,
    marginBottom: 9,
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 18,
        opacity,
      }}
    >
      {/* French */}
      <div
        style={{
          transform: `translateX(${frX}px)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div style={label}>French</div>
        <div
          style={{
            ...chip,
            color: COLORS.white,
            background: "rgba(15, 40, 70, 0.6)",
            border: "1px solid rgba(255,255,255,0.12)",
          }}
        >
          {french}
        </div>
      </div>

      {/* arrow */}
      <svg width={84} height={40} viewBox="0 0 84 40" style={{ flexShrink: 0 }}>
        <line
          x1={6}
          y1={20}
          x2={62}
          y2={20}
          stroke={COLORS.teal}
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray={60}
          strokeDashoffset={interpolate(arrow, [0, 1], [60, 0])}
        />
        <path
          d="M58 8 L78 20 L58 32"
          fill="none"
          stroke={COLORS.teal}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={interpolate(arrow, [0.4, 1], [0, 1], {
            extrapolateLeft: "clamp",
          })}
        />
      </svg>

      {/* Haitian Creole */}
      <div
        style={{
          transform: `translateX(${crX}px) scale(${crScale})`,
          filter: `blur(${crBlur}px)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div style={{ ...label, color: COLORS.tealSoft }}>Kreyòl</div>
        <div
          style={{
            ...chip,
            color: COLORS.navy900,
            background: GRADIENTS.tealCyan,
            boxShadow: `0 12px 34px ${COLORS.cyan}44`,
          }}
        >
          {creole}
        </div>
      </div>
    </div>
  );
};
