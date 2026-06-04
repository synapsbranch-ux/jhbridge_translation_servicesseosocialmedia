import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, FONT_STACK, GRADIENTS } from "../../../theme";
import { InfluenceBubble } from "./InfluenceBubble";

export type NetworkBubble = {
  label: string;
  sub?: string;
  color: string;
};

/**
 * LanguageNetwork — a soft globe/network: a glowing "Haitian Creole" centre node
 * with influence bubbles orbiting on an ellipse, connected by animated lines.
 * Map/globe-inspired (concentric arcs) rather than a literal political map.
 */
export const LanguageNetwork: React.FC<{
  width?: number;
  height?: number;
  centerTop?: string;
  centerBottom?: string;
  bubbles: NetworkBubble[];
  rx?: number;
  ry?: number;
  baseDelay?: number;
  bubbleStagger?: number;
}> = ({
  width = 1080,
  height = 760,
  centerTop = "Haitian",
  centerBottom = "Creole",
  bubbles,
  rx = 312,
  ry = 222,
  baseDelay = 0,
  bubbleStagger = 14,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cx = width / 2;
  const cy = height / 2;

  // gentle global orbit
  const orbit = (frame * 0.14 * Math.PI) / 180;
  // four diagonal slots (NW, NE, SE, SW) so wide pills never clip the edges
  const baseAngles = [-135, -45, 45, 135].map((d) => (d * Math.PI) / 180);

  const positions = bubbles.map((b, i) => {
    const a = baseAngles[i % 4] + orbit;
    return {
      ...b,
      i,
      x: cx + rx * Math.cos(a),
      y: cy + ry * Math.sin(a),
      delay: baseDelay + i * bubbleStagger,
    };
  });

  const centerEnter = spring({
    frame: frame - baseDelay,
    fps,
    config: { damping: 200, mass: 0.9 },
    durationInFrames: 22,
  });
  const centerScale = interpolate(centerEnter, [0, 1], [0.6, 1]);
  const glowPulse = 0.5 + 0.5 * Math.sin(frame / 18);

  return (
    <div style={{ position: "absolute", width, height, left: 0 }}>
      {/* globe + connector lines */}
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: "absolute", inset: 0 }}
      >
        {/* soft globe arcs */}
        <g
          opacity={0.22 * interpolate(centerEnter, [0, 1], [0, 1])}
          stroke={COLORS.cyan}
          fill="none"
          strokeWidth={2}
        >
          <circle cx={cx} cy={cy} r={ry + 8} />
          <ellipse cx={cx} cy={cy} rx={rx + 12} ry={ry + 8} />
          <ellipse cx={cx} cy={cy} rx={(rx + 12) * 0.55} ry={ry + 8} />
          <line x1={cx - rx - 12} y1={cy} x2={cx + rx + 12} y2={cy} opacity={0.6} />
          <ellipse cx={cx} cy={cy} rx={rx + 12} ry={(ry + 8) * 0.5} opacity={0.7} />
        </g>

        {/* connector lines (draw as each bubble appears) */}
        {positions.map((p) => {
          const lineEnter = spring({
            frame: frame - p.delay,
            fps,
            config: { damping: 200 },
            durationInFrames: 18,
          });
          const len = Math.hypot(p.x - cx, p.y - cy);
          return (
            <line
              key={p.i}
              x1={cx}
              y1={cy}
              x2={p.x}
              y2={p.y}
              stroke={p.color}
              strokeWidth={3}
              strokeLinecap="round"
              opacity={0.55 * lineEnter}
              strokeDasharray={len}
              strokeDashoffset={len * (1 - lineEnter)}
            />
          );
        })}
      </svg>

      {/* centre node */}
      <div
        style={{
          position: "absolute",
          left: cx,
          top: cy,
          transform: `translate(-50%, -50%) scale(${centerScale})`,
          width: 232,
          height: 232,
          borderRadius: "50%",
          background: GRADIENTS.navyBlue,
          border: "3px solid rgba(255,255,255,0.22)",
          boxShadow: `0 0 ${44 + glowPulse * 26}px ${COLORS.cyan}66, 0 18px 46px rgba(2,10,22,0.5)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: FONT_STACK,
            fontWeight: 800,
            fontSize: 42,
            color: COLORS.white,
            lineHeight: 1.04,
            textShadow: "0 3px 14px rgba(0,0,0,0.4)",
          }}
        >
          {centerTop}
          <br />
          {centerBottom}
        </div>
      </div>

      {/* orbiting bubbles */}
      {positions.map((p) => (
        <InfluenceBubble
          key={p.i}
          x={p.x}
          y={p.y}
          label={p.label}
          sub={p.sub}
          color={p.color}
          delay={p.delay}
          floatPhase={p.i * 1.3}
        />
      ))}
    </div>
  );
};
