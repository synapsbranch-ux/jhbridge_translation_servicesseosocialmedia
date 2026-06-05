import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, rgba, STAGE } from "../tokens";

export type CaptionSeg = { text: string; em?: boolean };

/**
 * Caption — short, premium, mobile-first caption with a word-by-word spring
 * rise. Emphasised segments take the accent colour. No heavy box; just a soft
 * shadow (optional faint glass pill) so it floats over the product visuals.
 */
export const Caption: React.FC<{
  segments: CaptionSeg[];
  startAt?: number;
  outAt?: number;
  position?: "top" | "center" | "lower";
  fontSize?: number;
  emphasis?: string;
  weight?: number;
  maxWidth?: number;
  pill?: boolean;
  color?: string;
}> = ({
  segments,
  startAt = 0,
  outAt,
  position = "top",
  fontSize = 58,
  emphasis = C.cyan,
  weight = 800,
  maxWidth = 880,
  pill = false,
  color = C.white,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const words = React.useMemo(() => {
    const out: { w: string; em: boolean }[] = [];
    for (const seg of segments)
      for (const w of seg.text.split(/\s+/).filter(Boolean))
        out.push({ w, em: Boolean(seg.em) });
    return out;
  }, [segments]);

  const exit =
    outAt === undefined
      ? 1
      : interpolate(frame, [outAt, outAt + 12], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  const place: React.CSSProperties =
    position === "center"
      ? { top: "50%", transform: "translateY(-50%)" }
      : position === "lower"
        ? { top: 1280 }
        : { top: STAGE.captionTop };

  const dark = color === C.ink;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        opacity: exit,
        ...place,
      }}
    >
      <div
        style={{
          maxWidth,
          margin: `0 ${STAGE.safeX}px`,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "baseline",
          gap: `${fontSize * 0.14}px ${fontSize * 0.24}px`,
          textAlign: "center",
          padding: pill ? "20px 36px" : 0,
          borderRadius: 28,
          background: pill ? rgba(C.navy, 0.4) : "transparent",
          backdropFilter: pill ? "blur(10px)" : undefined,
          WebkitBackdropFilter: pill ? "blur(10px)" : undefined,
          border: pill ? `1px solid ${rgba(C.white, 0.08)}` : undefined,
        }}
      >
        {words.map((word, i) => {
          const enter = spring({
            frame: frame - startAt - i * 1.7,
            fps,
            config: { damping: 200, mass: 0.7 },
            durationInFrames: 18,
          });
          const y = interpolate(enter, [0, 1], [22, 0]);
          const o = interpolate(enter, [0, 1], [0, 1]);
          const sc = interpolate(enter, [0, 1], [0.92, 1]);
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                transform: `translateY(${y}px) scale(${sc})`,
                opacity: o,
                fontFamily: FONT,
                fontSize,
                lineHeight: 1.14,
                fontWeight: word.em ? 800 : weight,
                color: word.em ? emphasis : color,
                letterSpacing: -0.6,
                textShadow: word.em
                  ? `0 2px 22px ${rgba(emphasis, 0.4)}, 0 3px 16px ${rgba(C.navy, dark ? 0 : 0.55)}`
                  : dark
                    ? "0 1px 1px rgba(255,255,255,0.4)"
                    : `0 3px 16px ${rgba(C.navy, 0.55)}`,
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
