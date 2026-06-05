import React from "react";
import {
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import logoWhite from "../assets/logo-white.png";
import { LAYOUT } from "../../../theme";

/** Native aspect ratio of the JHBRIDGE horizontal logo (1080 x 638). */
const LOGO_RATIO = 638 / 1080;

type Position = "top" | "bottomCenter" | "center";

/**
 * LogoWatermark — subtle JHBRIDGE brand signature.
 * Uses the clean white, transparent logo variant (logoinwhite.png) so it reads
 * gently over the navy background without ever competing with the content.
 */
export const LogoWatermark: React.FC<{
  width?: number;
  opacity?: number;
  position?: Position;
  appearAt?: number;
}> = ({ width = 250, opacity = 0.34, position = "top", appearAt = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: frame - appearAt,
    fps,
    config: { damping: 200, mass: 0.8 },
    durationInFrames: 22,
  });
  const o = interpolate(enter, [0, 1], [0, opacity]);
  const translateY = interpolate(enter, [0, 1], [-10, 0]);
  const height = width * LOGO_RATIO;

  const place: React.CSSProperties =
    position === "top"
      ? { top: LAYOUT.watermarkTop, left: "50%", transform: `translateX(-50%) translateY(${translateY}px)` }
      : position === "bottomCenter"
        ? { bottom: 150, left: "50%", transform: `translateX(-50%) translateY(${translateY}px)` }
        : {
            top: "50%",
            left: "50%",
            transform: `translate(-50%, -50%) translateY(${translateY}px)`,
          };

  return (
    <div style={{ position: "absolute", ...place, opacity: o, width, height }}>
      <Img
        src={logoWhite}
        style={{ width: "100%", height: "100%", objectFit: "contain" }}
      />
    </div>
  );
};
