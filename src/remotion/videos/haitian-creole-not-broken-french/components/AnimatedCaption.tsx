import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, FONT_STACK, LAYOUT } from "../../../theme";
import type { CaptionSegment } from "../timing";

type Props = {
  segments: CaptionSegment[];
  /** local frame at which to start fading the caption out */
  outAt?: number;
  position?: "band" | "center";
  fontSize?: number;
  maxWidth?: number;
  baseWeight?: number;
  emphasisColor?: string;
  panel?: boolean;
  startAt?: number;
};

/**
 * AnimatedCaption — large, high-contrast mobile caption with gentle word-by-word
 * rise + fade. Emphasis words get brand colour and extra weight. Sits inside the
 * lower safe-zone band by default, or vertically centred for hero lines.
 */
export const AnimatedCaption: React.FC<Props> = ({
  segments,
  outAt,
  position = "band",
  fontSize = 60,
  maxWidth = 920,
  baseWeight = 700,
  emphasisColor = COLORS.cyan,
  panel = true,
  startAt = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const words = React.useMemo(() => {
    const out: { w: string; emphasis: boolean }[] = [];
    for (const seg of segments) {
      for (const w of seg.text.split(/\s+/).filter(Boolean)) {
        out.push({ w, emphasis: Boolean(seg.emphasis) });
      }
    }
    return out;
  }, [segments]);

  const stagger = 1.7;

  // Whole-caption exit fade.
  const exit =
    outAt === undefined
      ? 1
      : interpolate(frame, [outAt, outAt + 12], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  const exitY = outAt === undefined ? 0 : interpolate(exit, [1, 0], [0, 16]);

  const wrapperPlace: React.CSSProperties =
    position === "center"
      ? {
          top: "50%",
          left: 0,
          right: 0,
          transform: `translateY(calc(-50% + ${exitY}px))`,
        }
      : {
          top: LAYOUT.captionTop,
          height: LAYOUT.captionHeight,
          left: 0,
          right: 0,
          transform: `translateY(${exitY}px)`,
        };

  return (
    <div
      style={{
        position: "absolute",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: exit,
        ...wrapperPlace,
      }}
    >
      <div
        style={{
          maxWidth,
          margin: `0 ${LAYOUT.safeX}px`,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "baseline",
          gap: `${fontSize * 0.16}px ${fontSize * 0.26}px`,
          textAlign: "center",
          padding: panel ? "30px 44px" : 0,
          borderRadius: 34,
          background: panel ? "rgba(7, 23, 44, 0.46)" : "transparent",
          backdropFilter: panel ? "blur(8px)" : undefined,
          border: panel ? "1px solid rgba(255,255,255,0.08)" : undefined,
          boxShadow: panel ? "0 18px 50px rgba(2, 10, 22, 0.4)" : undefined,
        }}
      >
        {words.map((word, i) => {
          const local = frame - startAt - i * stagger;
          const enter = spring({
            frame: local,
            fps,
            config: { damping: 200, mass: 0.7 },
            durationInFrames: 18,
          });
          const y = interpolate(enter, [0, 1], [20, 0]);
          const o = interpolate(enter, [0, 1], [0, 1]);
          const scale = interpolate(enter, [0, 1], [0.9, 1]);
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                transform: `translateY(${y}px) scale(${scale})`,
                opacity: o,
                fontFamily: FONT_STACK,
                fontSize,
                lineHeight: 1.16,
                fontWeight: word.emphasis ? 800 : baseWeight,
                color: word.emphasis ? emphasisColor : COLORS.white,
                letterSpacing: -0.5,
                textShadow: word.emphasis
                  ? `0 2px 20px ${emphasisColor}55, 0 3px 16px rgba(0,0,0,0.5)`
                  : "0 3px 16px rgba(0,0,0,0.5)",
              }}
            >
              {word.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};
