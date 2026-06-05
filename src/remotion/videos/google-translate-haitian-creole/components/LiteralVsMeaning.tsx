import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, FONT_STACK, GRADIENTS } from "../../../theme";
import { RobotGlyph, HumanGlyph } from "./scene-extras";

/**
 * LiteralVsMeaning — one Haitian Creole proverb, two readings.
 * The cold "word-for-word" chip (machine) slides in first; then the warm
 * "what it means" chip (human) resolves from blur to sharp. Shows, in a single
 * glance, the gap a literal pass leaves behind.
 */
export const LiteralVsMeaning: React.FC<{
  kreyol: string;
  literal: string;
  meaning: string;
  delay?: number;
}> = ({ kreyol, literal, meaning, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const head = spring({
    frame: frame - delay,
    fps,
    config: { damping: 200, mass: 0.8 },
    durationInFrames: 20,
  });
  const litE = spring({
    frame: frame - delay - 8,
    fps,
    config: { damping: 200, mass: 0.8 },
    durationInFrames: 22,
  });
  const meanE = spring({
    frame: frame - delay - 20,
    fps,
    config: { damping: 200, mass: 0.85 },
    durationInFrames: 26,
  });

  const litX = interpolate(litE, [0, 1], [-50, 0]);
  const meanBlur = interpolate(meanE, [0, 1], [8, 0]);
  const meanScale = interpolate(meanE, [0, 1], [0.92, 1]);

  const miniLabel: React.CSSProperties = {
    fontFamily: FONT_STACK,
    fontSize: 18,
    fontWeight: 700,
    letterSpacing: 2,
    textTransform: "uppercase",
  };
  const chipBase: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 14,
    padding: "14px 22px",
    borderRadius: 20,
    width: 760,
    boxSizing: "border-box",
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 12,
      }}
    >
      {/* Kreyòl proverb */}
      <div
        style={{
          opacity: head,
          transform: `translateY(${interpolate(head, [0, 1], [16, 0])}px)`,
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <span style={{ ...miniLabel, color: COLORS.tealSoft }}>Kreyòl</span>
        <span
          style={{
            fontFamily: FONT_STACK,
            fontSize: 42,
            fontWeight: 800,
            color: COLORS.white,
            textShadow: "0 2px 14px rgba(0,0,0,0.4)",
          }}
        >
          {kreyol}
        </span>
      </div>

      {/* literal (machine) */}
      <div
        style={{
          ...chipBase,
          opacity: litE,
          transform: `translateX(${litX}px)`,
          background: "rgba(20,44,72,0.55)",
          border: "1px dashed rgba(169,189,212,0.4)",
        }}
      >
        <RobotGlyph color={COLORS.slate} size={30} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ ...miniLabel, color: COLORS.slate600, fontSize: 16 }}>word-for-word</div>
          <div style={{ fontFamily: FONT_STACK, fontSize: 32, fontWeight: 600, color: COLORS.slate }}>
            {literal}
          </div>
        </div>
      </div>

      {/* meaning (human) */}
      <div
        style={{
          ...chipBase,
          opacity: meanE,
          transform: `scale(${meanScale})`,
          filter: `blur(${meanBlur}px)`,
          background: GRADIENTS.tealCyan,
          boxShadow: `0 14px 36px ${COLORS.cyan}44`,
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: "50%",
            background: "rgba(6,24,46,0.18)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <HumanGlyph color={COLORS.navy900} size={28} />
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ ...miniLabel, color: COLORS.navy800, fontSize: 16 }}>what it means</div>
          <div style={{ fontFamily: FONT_STACK, fontSize: 33, fontWeight: 800, color: COLORS.navy900 }}>
            {meaning}
          </div>
        </div>
      </div>
    </div>
  );
};
