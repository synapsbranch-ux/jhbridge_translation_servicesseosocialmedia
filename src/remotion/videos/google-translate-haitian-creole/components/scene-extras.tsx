import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, FONT_STACK, GRADIENTS } from "../../../theme";

/* -------------------------------------------------------------------------- */
/* Small shared glyphs (machine vs human, warning, spark)                     */
/* -------------------------------------------------------------------------- */
const strokeCommon = (color: string) => ({
  fill: "none",
  stroke: color,
  strokeWidth: 4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

/** A small robot/CPU head — stands for machine / word-for-word translation. */
export const RobotGlyph: React.FC<{ color: string; size?: number }> = ({
  color,
  size = 34,
}) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <g {...strokeCommon(color)}>
      <rect x="12" y="16" width="24" height="20" rx="5" />
      <line x1="24" y1="9" x2="24" y2="16" />
      <circle cx="24" cy="7" r="2.4" fill={color} stroke="none" />
      <line x1="8" y1="24" x2="12" y2="24" />
      <line x1="36" y1="24" x2="40" y2="24" />
    </g>
    <circle cx="19" cy="26" r="2.6" fill={color} />
    <circle cx="29" cy="26" r="2.6" fill={color} />
    <line x1="19" y1="32" x2="29" y2="32" stroke={color} strokeWidth={3} strokeLinecap="round" />
  </svg>
);

/** A small person — stands for a human translator / meaning. */
export const HumanGlyph: React.FC<{ color: string; size?: number }> = ({
  color,
  size = 34,
}) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <circle cx="24" cy="16" r="8" fill={color} />
    <path d="M9 40 C9 28 17 24 24 24 C31 24 39 28 39 40 Z" fill={color} />
  </svg>
);

/** A warning triangle — "meaning lost". */
export const WarnGlyph: React.FC<{ color: string; size?: number }> = ({
  color,
  size = 30,
}) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <path d="M24 7 L43 39 H5 Z" {...strokeCommon(color)} />
    <line x1="24" y1="19" x2="24" y2="30" stroke={color} strokeWidth={4} strokeLinecap="round" />
    <circle cx="24" cy="35" r="2.2" fill={color} />
  </svg>
);

/* -------------------------------------------------------------------------- */
/* Feature icons (Scene 3: context / idioms / tone / proverbs)                */
/* -------------------------------------------------------------------------- */
export const FeatureIcon: React.FC<{ name: string; color: string; size?: number }> = ({
  name,
  color,
  size = 58,
}) => {
  const common = strokeCommon(color);
  return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      {name === "context" && (
        <g {...common}>
          {/* speech bubble with surrounding dots = words in their setting */}
          <path d="M11 12 h26 a3 3 0 0 1 3 3 v14 a3 3 0 0 1 -3 3 h-15 l-7 6 v-6 h-1 a3 3 0 0 1 -3 -3 v-14 a3 3 0 0 1 3 -3 Z" />
          <circle cx="18" cy="22" r="1.6" fill={color} stroke="none" />
          <circle cx="24" cy="22" r="1.6" fill={color} stroke="none" />
          <circle cx="30" cy="22" r="1.6" fill={color} stroke="none" />
        </g>
      )}
      {name === "idiom" && (
        <g {...common}>
          {/* big quotation marks = figurative phrases */}
          <path d="M14 16 q-6 2 -6 9 q0 6 6 6 q5 0 5 -5 q0 -5 -5 -5 q-1 0 -2 .3 q1 -4 5 -5 Z" fill={color} stroke="none" />
          <path d="M34 16 q-6 2 -6 9 q0 6 6 6 q5 0 5 -5 q0 -5 -5 -5 q-1 0 -2 .3 q1 -4 5 -5 Z" fill={color} stroke="none" />
        </g>
      )}
      {name === "tone" && (
        <g {...common}>
          {/* face = emotional register / tone of voice */}
          <circle cx="24" cy="24" r="15" />
          <circle cx="18.5" cy="21" r="1.8" fill={color} stroke="none" />
          <circle cx="29.5" cy="21" r="1.8" fill={color} stroke="none" />
          <path d="M17 29 q7 6 14 0" />
        </g>
      )}
      {name === "proverb" && (
        <g {...common}>
          {/* open book = proverbs / oral tradition */}
          <path d="M24 14 C20 11 13 11 9 12 v22 c4 -1 11 -1 15 2 c4 -3 11 -3 15 -2 V12 c-4 -1 -11 -1 -15 2 Z" />
          <line x1="24" y1="16" x2="24" y2="38" />
        </g>
      )}
    </svg>
  );
};

/* -------------------------------------------------------------------------- */
/* Sparkle burst (Scenes 6 & 8)                                               */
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
        const sc = interpolate(e, [0, 0.5, 1], [0, 1.1, 0.7]);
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
            <Star s={sc} color={color} r={st.r} />
          </div>
        );
      })}
    </>
  );
};

/* -------------------------------------------------------------------------- */
/* Meaning merge (Scene 6) — scattered literal words flow into "Meaning."     */
/* -------------------------------------------------------------------------- */
const WordChip: React.FC<{
  word: string;
  startX: number;
  startY: number;
  cx: number;
  cy: number;
  color: string;
  delay: number;
  travel: number;
}> = ({ word, startX, startY, cx, cy, color, delay, travel }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [delay, delay + travel], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ease = t * t * (3 - 2 * t);
  const x = interpolate(ease, [0, 1], [startX, cx]);
  const y = interpolate(ease, [0, 1], [startY, cy]);
  const o = interpolate(t, [0, 0.15, 0.75, 1], [0, 1, 1, 0]);
  const sc = interpolate(t, [0, 1], [1, 0.35]);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) scale(${sc})`,
        opacity: o,
        padding: "8px 18px",
        borderRadius: 16,
        background: "rgba(11, 32, 58, 0.82)",
        border: `1.5px solid ${color}`,
        boxShadow: `0 0 14px ${color}55`,
        fontFamily: FONT_STACK,
        fontWeight: 700,
        fontSize: 30,
        color: COLORS.white,
        whiteSpace: "nowrap",
      }}
    >
      {word}
    </div>
  );
};

export const MeaningMerge: React.FC<{
  width?: number;
  height?: number;
}> = ({ width = 1080, height = 760 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cx = width / 2;
  const cy = height / 2 - 10;

  // short Kreyòl words drift inward — the literal pieces becoming whole meaning
  const chips = [
    { w: "mòn", x: cx - 300, y: cy - 150, c: COLORS.cyan, d: 6 },
    { w: "men", x: cx + 290, y: cy - 168, c: COLORS.teal, d: 12 },
    { w: "chay", x: cx - 330, y: cy + 120, c: COLORS.gold, d: 18 },
    { w: "nich", x: cx + 320, y: cy + 132, c: COLORS.blue, d: 10 },
    { w: "kè", x: cx - 150, y: cy - 208, c: COLORS.tealSoft, d: 22 },
    { w: "lang", x: cx + 160, y: cy + 196, c: COLORS.cyan, d: 16 },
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
      {chips.map((b, i) => (
        <WordChip
          key={i}
          word={b.w}
          startX={b.x}
          startY={b.y}
          cx={cx}
          cy={cy}
          color={b.c}
          delay={b.d}
          travel={48}
        />
      ))}

      {/* central glowing meaning orb */}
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
            padding: "32px 56px",
            borderRadius: 40,
            background: GRADIENTS.navyBlue,
            border: "2px solid rgba(255,255,255,0.25)",
            boxShadow: `0 0 ${50 + glow * 36}px ${COLORS.cyan}77, 0 18px 46px rgba(2,10,22,0.5)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              fontFamily: FONT_STACK,
              fontWeight: 800,
              fontSize: 60,
              color: COLORS.white,
              opacity: textIn,
              textShadow: "0 3px 16px rgba(0,0,0,0.4)",
            }}
          >
            Meaning.
          </div>
          <div
            style={{
              fontFamily: FONT_STACK,
              fontWeight: 500,
              fontSize: 26,
              color: COLORS.tealSoft,
              opacity: textIn,
              marginTop: 2,
            }}
          >
            not just words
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
/* People row + keywords (Scene 7)                                            */
/* -------------------------------------------------------------------------- */
const Person: React.FC<{ x: number; y: number; color: string; delay: number; scale?: number }> = ({
  x,
  y,
  color,
  delay,
  scale = 1,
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
        transform: `translate(-50%,-50%) scale(${interpolate(e, [0, 1], [0.4, 1]) * scale})`,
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

export const PeopleRow: React.FC<{
  width?: number;
  height?: number;
  keywords?: { t: string; c: string; d: number }[];
}> = ({
  width = 1080,
  height = 760,
  keywords = [
    { t: "Nuance", c: COLORS.cyan, d: 40 },
    { t: "Tone", c: COLORS.teal, d: 52 },
    { t: "Trust", c: COLORS.gold, d: 64 },
  ],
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

  return (
    <div style={{ position: "absolute", width, height, left: 0 }}>
      {/* connecting understanding arcs */}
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

      {/* keyword pills rising */}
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
/* Light sweep (warm sweep)                                                   */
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
