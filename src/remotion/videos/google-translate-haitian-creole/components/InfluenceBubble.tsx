import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, FONT_STACK } from "../../../theme";

/**
 * InfluenceBubble — a soft rounded pill that scales in and gently floats.
 * Positioned by absolute centre coordinates so the parent LanguageNetwork can
 * draw matching connector lines.
 */
export const InfluenceBubble: React.FC<{
  x: number;
  y: number;
  label: string;
  sub?: string;
  color: string;
  delay?: number;
  floatPhase?: number;
}> = ({ x, y, label, sub, color, delay = 0, floatPhase = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const e = spring({
    frame: frame - delay,
    fps,
    config: { damping: 180, mass: 0.7 },
    durationInFrames: 22,
  });
  const scale = interpolate(e, [0, 1], [0, 1]);
  const opacity = interpolate(e, [0, 1], [0, 1]);
  const float = Math.sin(frame / 24 + floatPhase) * 6;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + float,
        transform: `translate(-50%, -50%) scale(${scale})`,
        opacity,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          minWidth: 176,
          maxWidth: 268,
          padding: "16px 24px",
          borderRadius: 26,
          background: "rgba(11, 32, 58, 0.78)",
          border: `2px solid ${color}`,
          boxShadow: `0 0 28px ${color}44, 0 12px 30px rgba(2,10,22,0.4)`,
          backdropFilter: "blur(4px)",
        }}
      >
        <div
          style={{
            fontFamily: FONT_STACK,
            fontWeight: 700,
            fontSize: 30,
            color: COLORS.white,
            lineHeight: 1.05,
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </div>
        {sub ? (
          <div
            style={{
              fontFamily: FONT_STACK,
              fontWeight: 500,
              fontSize: 24,
              color,
              marginTop: 3,
              lineHeight: 1.05,
            }}
          >
            {sub}
          </div>
        ) : null}
      </div>
    </div>
  );
};
