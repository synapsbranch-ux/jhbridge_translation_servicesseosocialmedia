import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, FONT_STACK, GRADIENTS, SHADOW } from "../../../theme";

/* -------------------------------------------------------------------------- */
/* Feature icons (Scene 3: grammar / rules / rhythm / history)                */
/* -------------------------------------------------------------------------- */
export const FeatureIcon: React.FC<{ name: string; color: string; size?: number }> = ({
  name,
  color,
  size = 58,
}) => {
  const stroke = color;
  const common = {
    fill: "none",
    stroke,
    strokeWidth: 4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      {name === "grammar" && (
        <g {...common}>
          <line x1="10" y1="15" x2="38" y2="15" />
          <line x1="10" y1="24" x2="32" y2="24" />
          <line x1="10" y1="33" x2="38" y2="33" />
          <circle cx="40" cy="33" r="1.5" fill={stroke} stroke="none" />
        </g>
      )}
      {name === "rules" && (
        <g {...common}>
          <rect x="11" y="9" width="26" height="30" rx="4" />
          <path d="M17 22 l4 4 l8 -9" />
          <line x1="17" y1="33" x2="31" y2="33" />
        </g>
      )}
      {name === "rhythm" && (
        <g {...common}>
          <line x1="14" y1="30" x2="14" y2="34" />
          <line x1="20" y1="20" x2="20" y2="34" />
          <line x1="26" y1="14" x2="26" y2="34" />
          <line x1="32" y1="24" x2="32" y2="34" />
          <line x1="38" y1="18" x2="38" y2="34" />
        </g>
      )}
      {name === "history" && (
        <g {...common}>
          <circle cx="24" cy="24" r="15" />
          <path d="M24 15 v9 l7 4" />
        </g>
      )}
    </svg>
  );
};

/* -------------------------------------------------------------------------- */
/* Sparkle burst (Scenes 2 & 8)                                               */
/* -------------------------------------------------------------------------- */
const Star: React.FC<{ s: number; color: string; r: number }> = ({ s, color, r }) => (
  <svg width={r * 2} height={r * 2} viewBox="0 0 20 20" style={{ transform: `scale(${s})` }}>
    <path
      d="M10 0 C11 6 14 9 20 10 C14 11 11 14 10 20 C9 14 6 11 0 10 C6 9 9 6 10 0 Z"
      fill={color}
    />
  </svg>
);

export const SparkleBurst: React.FC<{
  delay?: number;
  cx: number;
  cy: number;
  color?: string;
}> = ({ delay = 0, cx, cy, color = COLORS.gold }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stars = [
    { dx: -120, dy: -36, r: 13, d: 0 },
    { dx: 132, dy: -10, r: 16, d: 4 },
    { dx: -70, dy: 50, r: 11, d: 8 },
    { dx: 96, dy: 56, r: 12, d: 6 },
    { dx: 10, dy: -78, r: 14, d: 10 },
  ];
  return (
    <>
      {stars.map((st, i) => {
        const e = spring({
          frame: frame - delay - st.d,
          fps,
          config: { damping: 140, mass: 0.6 },
          durationInFrames: 26,
        });
        const s = interpolate(e, [0, 0.5, 1], [0, 1.1, 0.7]);
        const o = interpolate(e, [0, 0.4, 1], [0, 1, 0]);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: cx + st.dx,
              top: cy + st.dy,
              opacity: o,
              transform: "translate(-50%,-50%)",
            }}
          >
            <Star s={s} color={color} r={st.r} />
          </div>
        );
      })}
    </>
  );
};

/* -------------------------------------------------------------------------- */
/* Myth-corrected badge (Scene 2)                                            */
/* -------------------------------------------------------------------------- */
export const MythBadge: React.FC<{ delay?: number }> = ({ delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = spring({
    frame: frame - delay,
    fps,
    config: { damping: 200, mass: 0.9 },
    durationInFrames: 22,
  });
  const scale = interpolate(e, [0, 1], [0.85, 1]);
  const opacity = interpolate(e, [0, 1], [0, 1]);
  const check = spring({
    frame: frame - delay - 8,
    fps,
    config: { damping: 200 },
    durationInFrames: 18,
  });

  return (
    <div
      style={{
        transform: `scale(${scale})`,
        opacity,
        display: "flex",
        alignItems: "center",
        gap: 22,
        padding: "26px 40px",
        borderRadius: 28,
        background: GRADIENTS.cream,
        boxShadow: SHADOW.card,
      }}
    >
      <div
        style={{
          width: 70,
          height: 70,
          borderRadius: "50%",
          background: GRADIENTS.tealCyan,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          boxShadow: `0 0 22px ${COLORS.cyan}66`,
        }}
      >
        <svg width={40} height={40} viewBox="0 0 24 24">
          <path
            d="M5 13 l4 4 l10 -11"
            fill="none"
            stroke="#fff"
            strokeWidth={3.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={30}
            strokeDashoffset={interpolate(check, [0, 1], [30, 0])}
          />
        </svg>
      </div>
      <div style={{ textAlign: "left" }}>
        <div
          style={{
            fontFamily: FONT_STACK,
            fontWeight: 800,
            fontSize: 44,
            color: COLORS.ink,
            lineHeight: 1.05,
          }}
        >
          A real language
        </div>
        <div
          style={{
            fontFamily: FONT_STACK,
            fontWeight: 500,
            fontSize: 26,
            color: COLORS.slate600,
            marginTop: 2,
          }}
        >
          complete & rule-governed
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Speech-bubble merge (Scene 6)                                             */
/* -------------------------------------------------------------------------- */
const SmallBubble: React.FC<{
  startX: number;
  startY: number;
  cx: number;
  cy: number;
  color: string;
  delay: number;
  travel: number;
}> = ({ startX, startY, cx, cy, color, delay, travel }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [delay, delay + travel], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ease = t * t * (3 - 2 * t);
  const x = interpolate(ease, [0, 1], [startX, cx]);
  const y = interpolate(ease, [0, 1], [startY, cy]);
  const o = interpolate(t, [0, 0.15, 0.8, 1], [0, 1, 1, 0]);
  const sc = interpolate(t, [0, 1], [1, 0.4]);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) scale(${sc})`,
        width: 56,
        height: 40,
        borderRadius: 16,
        background: color,
        opacity: o * 0.85,
        boxShadow: `0 0 16px ${color}66`,
      }}
    />
  );
};

export const SpeechMerge: React.FC<{
  width?: number;
  height?: number;
}> = ({ width = 1080, height = 760 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cx = width / 2;
  const cy = height / 2 - 10;

  const small = [
    { x: cx - 300, y: cy - 150, c: COLORS.cyan, d: 6 },
    { x: cx + 280, y: cy - 170, c: COLORS.teal, d: 12 },
    { x: cx - 330, y: cy + 120, c: COLORS.gold, d: 18 },
    { x: cx + 320, y: cy + 130, c: COLORS.blue, d: 10 },
    { x: cx - 150, y: cy - 210, c: COLORS.tealSoft, d: 22 },
    { x: cx + 160, y: cy + 200, c: COLORS.cyan, d: 16 },
  ];

  const centerEnter = spring({
    frame: frame - 52,
    fps,
    config: { damping: 200, mass: 0.9 },
    durationInFrames: 26,
  });
  const centerScale = interpolate(centerEnter, [0, 1], [0.3, 1]);
  const glow = 0.5 + 0.5 * Math.sin(frame / 14);
  const textIn = interpolate(frame, [66, 86], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ position: "absolute", width, height, left: 0 }}>
      {small.map((b, i) => (
        <SmallBubble
          key={i}
          startX={b.x}
          startY={b.y}
          cx={cx}
          cy={cy}
          color={b.c}
          delay={b.d}
          travel={48}
        />
      ))}

      {/* central glowing speech bubble */}
      <div
        style={{
          position: "absolute",
          left: cx,
          top: cy,
          transform: `translate(-50%,-50%) scale(${centerScale})`,
          opacity: Math.min(1, centerEnter * 1.2),
        }}
      >
        <div
          style={{
            position: "relative",
            padding: "34px 54px",
            borderRadius: 40,
            background: GRADIENTS.navyBlue,
            border: "2px solid rgba(255,255,255,0.25)",
            boxShadow: `0 0 ${50 + glow * 36}px ${COLORS.cyan}77, 0 18px 46px rgba(2,10,22,0.5)`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_STACK,
              fontWeight: 800,
              fontSize: 58,
              color: COLORS.white,
              opacity: textIn,
              whiteSpace: "nowrap",
              textShadow: "0 3px 16px rgba(0,0,0,0.4)",
            }}
          >
            Language evolves.
          </div>
          {/* tail */}
          <div
            style={{
              position: "absolute",
              bottom: -16,
              left: 60,
              width: 36,
              height: 36,
              background: COLORS.blue,
              borderRadius: 8,
              transform: "rotate(45deg)",
            }}
          />
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* People + keywords (Scene 7)                                               */
/* -------------------------------------------------------------------------- */
const Person: React.FC<{ x: number; y: number; color: string; delay: number }> = ({
  x,
  y,
  color,
  delay,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = spring({
    frame: frame - delay,
    fps,
    config: { damping: 200, mass: 0.7 },
    durationInFrames: 20,
  });
  const float = Math.sin(frame / 26 + x) * 4;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + float,
        transform: `translate(-50%,-50%) scale(${interpolate(e, [0, 1], [0.4, 1])})`,
        opacity: interpolate(e, [0, 1], [0, 1]),
      }}
    >
      <svg width={92} height={112} viewBox="0 0 92 112">
        <circle cx="46" cy="30" r="24" fill={color} />
        <path d="M10 112 C10 74 32 60 46 60 C60 60 82 74 82 112 Z" fill={color} />
      </svg>
    </div>
  );
};

export const PeopleNetwork: React.FC<{ width?: number; height?: number }> = ({
  width = 1080,
  height = 760,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cy = 250;
  const people = [
    { x: width * 0.18, y: cy + 36, c: COLORS.blue, d: 4 },
    { x: width * 0.36, y: cy - 6, c: COLORS.cyan, d: 10 },
    { x: width * 0.5, y: cy + 14, c: COLORS.teal, d: 16 },
    { x: width * 0.64, y: cy - 6, c: COLORS.tealSoft, d: 22 },
    { x: width * 0.82, y: cy + 36, c: COLORS.gold, d: 28 },
  ];

  const keywords = [
    { t: "Identity", c: COLORS.cyan, d: 40 },
    { t: "Memory", c: COLORS.teal, d: 52 },
    { t: "Culture", c: COLORS.gold, d: 64 },
  ];

  return (
    <div style={{ position: "absolute", width, height, left: 0 }}>
      {/* connecting speech arcs */}
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0 }}>
        {people.slice(0, -1).map((p, i) => {
          const n = people[i + 1];
          const e = spring({ frame: frame - (p.d + 8), fps, config: { damping: 200 }, durationInFrames: 20 });
          const midX = (p.x + n.x) / 2;
          const len = 260;
          return (
            <path
              key={i}
              d={`M ${p.x} ${p.y - 60} Q ${midX} ${cy - 120} ${n.x} ${n.y - 60}`}
              fill="none"
              stroke={COLORS.cyan}
              strokeWidth={2.5}
              strokeLinecap="round"
              opacity={0.5 * e}
              strokeDasharray={len}
              strokeDashoffset={len * (1 - e)}
            />
          );
        })}
      </svg>

      {people.map((p, i) => (
        <Person key={i} x={p.x} y={p.y} color={p.c} delay={p.d} />
      ))}

      {/* keywords rising */}
      <div
        style={{
          position: "absolute",
          top: 470,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: 24,
        }}
      >
        {keywords.map((k, i) => {
          const e = spring({
            frame: frame - k.d,
            fps,
            config: { damping: 200, mass: 0.7 },
            durationInFrames: 22,
          });
          return (
            <div
              key={i}
              style={{
                transform: `translateY(${interpolate(e, [0, 1], [26, 0])}px)`,
                opacity: interpolate(e, [0, 1], [0, 1]),
                padding: "16px 34px",
                borderRadius: 999,
                background: "rgba(11, 32, 58, 0.7)",
                border: `2px solid ${k.c}`,
                boxShadow: `0 0 24px ${k.c}40`,
                fontFamily: FONT_STACK,
                fontWeight: 700,
                fontSize: 38,
                color: COLORS.white,
              }}
            >
              {k.t}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Light sweep (Scene 7 warm sweep)                                          */
/* -------------------------------------------------------------------------- */
export const LightSweep: React.FC<{ delay?: number; duration?: number; color?: string }> = ({
  delay = 0,
  duration = 50,
  color = "rgba(255, 220, 150, 0.16)",
}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [delay, delay + duration], [-0.4, 1.4], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "-20%",
          left: `${t * 100}%`,
          width: "45%",
          height: "140%",
          transform: "rotate(14deg)",
          background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
          filter: "blur(6px)",
        }}
      />
    </div>
  );
};
