import React from "react";
import { interpolate } from "remotion";
import { C, rgba } from "../tokens";

/**
 * LightBridgeLine — a thin luminous line that draws across the frame to
 * symbolise the JHBRIDGE "bridge". A gentle suspension arc with a glowing
 * leading dot. Driven by `progress` (0..1).
 */
export const LightBridgeLine: React.FC<{
  progress: number;
  y?: number;
  width?: number;
  color?: string;
  glow?: number;
  arc?: number;
  showTowers?: boolean;
  opacity?: number;
}> = ({
  progress,
  y = 960,
  width = 1080,
  color = C.cyan,
  glow = 1,
  arc = 60,
  showTowers = false,
  opacity = 1,
}) => {
  const p = Math.max(0, Math.min(1, progress));
  const x0 = -40;
  const x1 = width + 40;
  const midX = width / 2;
  // shallow upward arc (suspension dip handled by the two control points)
  const d = `M ${x0} ${y} C ${width * 0.28} ${y - arc}, ${width * 0.72} ${y - arc}, ${x1} ${y}`;
  const len = 1600; // generous over-estimate for dash draw
  const dashOffset = interpolate(p, [0, 1], [len, 0]);

  // leading dot position along the arc (approx via quadratic-ish sample)
  const t = p;
  const dotX = x0 + (x1 - x0) * t;
  const dotY = y - arc * Math.sin(Math.PI * t) * 0.86;

  return (
    <svg
      width={width}
      height={1920}
      viewBox={`0 0 ${width} 1920`}
      style={{ position: "absolute", left: 0, top: 0, opacity, pointerEvents: "none" }}
    >
      <defs>
        <linearGradient id="bridgeGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={rgba(color, 0)} />
          <stop offset="18%" stopColor={rgba(color, 0.9)} />
          <stop offset="50%" stopColor={C.white} />
          <stop offset="82%" stopColor={rgba(color, 0.9)} />
          <stop offset="100%" stopColor={rgba(color, 0)} />
        </linearGradient>
      </defs>

      {/* soft outer glow */}
      <path
        d={d}
        stroke={rgba(color, 0.5 * glow)}
        strokeWidth={10}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={dashOffset}
        style={{ filter: `blur(8px)` }}
      />
      {/* crisp core */}
      <path
        d={d}
        stroke="url(#bridgeGrad)"
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={dashOffset}
      />

      {showTowers &&
        [width * 0.34, width * 0.66].map((tx, i) => (
          <line
            key={i}
            x1={tx}
            y1={y - arc * 0.62}
            x2={tx}
            y2={y - arc - 46}
            stroke={rgba(color, 0.55 * p)}
            strokeWidth={3}
            strokeLinecap="round"
          />
        ))}

      {/* leading glow dot */}
      {p > 0.02 && p < 0.99 && (
        <>
          <circle cx={dotX} cy={dotY} r={14} fill={rgba(color, 0.35)} style={{ filter: "blur(6px)" }} />
          <circle cx={dotX} cy={dotY} r={5} fill={C.white} />
        </>
      )}
    </svg>
  );
};
