import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, GRADIENTS, SHADOW } from "../../../theme";

type Variant = "light" | "glass" | "accent";

type Props = {
  delay?: number;
  variant?: Variant;
  accentGradient?: string;
  shake?: boolean;
  fromScale?: number;
  fadeOutAt?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
};

/**
 * FloatingCard — a reusable rounded SaaS-style card with a soft spring entrance.
 * `shake` adds a gentle damped wobble (used here for the machine-translation
 * card, which trembles as it "glitches"). `fadeOutAt` lets a card fade away.
 */
export const FloatingCard: React.FC<Props> = ({
  delay = 0,
  variant = "light",
  accentGradient = GRADIENTS.tealCyan,
  shake = false,
  fromScale = 0.85,
  fadeOutAt,
  style,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: frame - delay,
    fps,
    config: { damping: 200, mass: 0.9 },
    durationInFrames: 22,
  });
  const scale = interpolate(enter, [0, 1], [fromScale, 1]);
  const y = interpolate(enter, [0, 1], [26, 0]);
  let opacity = interpolate(enter, [0, 1], [0, 1]);

  // damped shake → freeze
  const sp = frame - (delay + 11);
  const decay = sp < 0 ? 0 : Math.max(0, 1 - sp / 42);
  const shakeAmp = shake ? decay * 2.6 : 0;
  const rot = shakeAmp * Math.sin(sp * 0.95);
  const tx = shakeAmp * 1.8 * Math.sin(sp * 0.95 + 0.7);

  if (fadeOutAt !== undefined) {
    opacity *= interpolate(frame, [fadeOutAt, fadeOutAt + 16], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }

  const surface: React.CSSProperties =
    variant === "light"
      ? { background: GRADIENTS.cream, color: COLORS.ink }
      : variant === "accent"
        ? { background: accentGradient, color: COLORS.white }
        : {
            background: "rgba(13, 38, 66, 0.55)",
            color: COLORS.white,
            border: "1px solid rgba(255,255,255,0.12)",
            backdropFilter: "blur(6px)",
          };

  return (
    <div
      style={{
        transform: `translateY(${y}px) translateX(${tx}px) rotate(${rot}deg) scale(${scale})`,
        opacity,
        borderRadius: 30,
        boxShadow: variant === "light" ? SHADOW.card : SHADOW.cardSoft,
        padding: "28px 36px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        ...surface,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
