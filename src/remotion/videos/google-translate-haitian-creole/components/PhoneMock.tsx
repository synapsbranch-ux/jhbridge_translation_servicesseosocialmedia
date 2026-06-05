import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, FONT_STACK, GRADIENTS, SHADOW } from "../../../theme";

/** A tiny globe glyph for the translate-app header. */
const Globe: React.FC<{ color: string; size?: number }> = ({ color, size = 30 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}>
    <circle cx="12" cy="12" r="9" />
    <ellipse cx="12" cy="12" rx="4" ry="9" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="4.5" y1="7" x2="19.5" y2="7" />
    <line x1="4.5" y1="17" x2="19.5" y2="17" />
  </svg>
);

/**
 * PhoneMock — Scene 1 hook. A clean, generic "Translate" app card (no real
 * brand marks) that confidently turns an English sentence into Haitian Creole.
 * A simple line really does translate fine — which is exactly why people trust
 * the shortcut. The catch (idioms, proverbs, context) lands in later scenes.
 */
export const PhoneMock: React.FC<{
  delay?: number;
  source?: string;
  target?: string;
}> = ({
  delay = 0,
  source = "Good morning, how are you?",
  target = "Bonjou, kijan ou ye?",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: frame - delay,
    fps,
    config: { damping: 200, mass: 0.9 },
    durationInFrames: 24,
  });
  const cardY = interpolate(enter, [0, 1], [40, 0]);
  const cardScale = interpolate(enter, [0, 1], [0.9, 1]);

  // target "types" in after the card settles
  const typeStart = delay + 26;
  const typed = interpolate(frame, [typeStart, typeStart + 34], [0, target.length], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shown = target.slice(0, Math.floor(typed));
  const typing = frame < typeStart + 34;
  const caret = Math.floor(frame / 8) % 2 === 0;

  const btnPulse = 1 + 0.03 * Math.sin(frame / 9);

  const langLabel: React.CSSProperties = {
    fontFamily: FONT_STACK,
    fontSize: 22,
    fontWeight: 700,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: COLORS.slate600,
  };
  const bodyText: React.CSSProperties = {
    fontFamily: FONT_STACK,
    fontSize: 40,
    fontWeight: 600,
    lineHeight: 1.2,
  };

  return (
    <div
      style={{
        opacity: enter,
        transform: `translateY(${cardY}px) scale(${cardScale})`,
        width: 760,
        borderRadius: 38,
        background: GRADIENTS.cream,
        boxShadow: SHADOW.card,
        overflow: "hidden",
      }}
    >
      {/* header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "22px 30px",
          background: GRADIENTS.navyBlue,
        }}
      >
        <Globe color={COLORS.white} size={32} />
        <div
          style={{
            fontFamily: FONT_STACK,
            fontSize: 30,
            fontWeight: 800,
            color: COLORS.white,
            letterSpacing: 0.3,
          }}
        >
          Translate
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 7 }}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{ width: 8, height: 8, borderRadius: "50%", background: "rgba(255,255,255,0.6)" }}
            />
          ))}
        </div>
      </div>

      {/* source */}
      <div style={{ padding: "26px 34px 16px" }}>
        <div style={langLabel}>English</div>
        <div style={{ ...bodyText, color: COLORS.ink, marginTop: 8 }}>{source}</div>
      </div>

      {/* swap divider */}
      <div style={{ display: "flex", alignItems: "center", padding: "0 34px" }}>
        <div style={{ flex: 1, height: 1, background: "rgba(11,27,43,0.12)" }} />
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: "50%",
            background: GRADIENTS.tealCyan,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 16px",
            boxShadow: `0 6px 18px ${COLORS.cyan}55`,
          }}
        >
          <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke={COLORS.navy900} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 4 V20 M7 20 L3 16 M7 4 L11 8" />
            <path d="M17 20 V4 M17 4 L21 8 M17 20 L13 16" />
          </svg>
        </div>
        <div style={{ flex: 1, height: 1, background: "rgba(11,27,43,0.12)" }} />
      </div>

      {/* target */}
      <div style={{ padding: "16px 34px 8px", minHeight: 96 }}>
        <div style={{ ...langLabel, color: COLORS.blueDeep }}>Kreyòl Ayisyen</div>
        <div style={{ ...bodyText, color: COLORS.blueDeep, marginTop: 8 }}>
          {shown}
          {typing && (
            <span
              style={{
                display: "inline-block",
                width: 3,
                height: 38,
                marginLeft: 4,
                verticalAlign: "-6px",
                background: COLORS.blueDeep,
                opacity: caret ? 1 : 0,
              }}
            />
          )}
        </div>
      </div>

      {/* button */}
      <div style={{ padding: "10px 34px 30px" }}>
        <div
          style={{
            transform: `scale(${btnPulse})`,
            transformOrigin: "left center",
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            padding: "16px 34px",
            borderRadius: 999,
            background: GRADIENTS.navyBlue,
            boxShadow: `0 10px 26px ${COLORS.blueDeep}55`,
          }}
        >
          <Globe color={COLORS.white} size={24} />
          <span style={{ fontFamily: FONT_STACK, fontSize: 28, fontWeight: 700, color: COLORS.white }}>
            Translate
          </span>
        </div>
      </div>
    </div>
  );
};
