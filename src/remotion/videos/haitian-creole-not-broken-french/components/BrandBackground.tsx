import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { BG_GRADIENT, COLORS } from "../../../theme";

/**
 * BrandBackground — the persistent navy brand canvas.
 * Soft gradient + slowly drifting glow blobs, faint floating particles and a
 * couple of abstract "language" curves. Designed to sit calmly behind captions.
 */
export const BrandBackground: React.FC<{
  accent?: string;
  secondaryAccent?: string;
}> = ({ accent = COLORS.cyan, secondaryAccent = COLORS.teal }) => {
  const frame = useCurrentFrame();

  const particles = React.useMemo(
    () =>
      new Array(28).fill(0).map((_, i) => {
        const seed = `p${i}`;
        return {
          x: random(`x${seed}`) * 1080,
          y: random(`y${seed}`) * 1920,
          size: 2 + random(`s${seed}`) * 6,
          amp: 8 + random(`a${seed}`) * 26,
          phase: random(`ph${seed}`) * Math.PI * 2,
          speed: 0.4 + random(`v${seed}`) * 0.9,
          opacity: 0.08 + random(`o${seed}`) * 0.2,
          isAccent: random(`c${seed}`) > 0.6,
        };
      }),
    [],
  );

  const blobA = {
    x: 180 + Math.sin(frame / 90) * 60,
    y: 360 + Math.cos(frame / 110) * 50,
  };
  const blobB = {
    x: 900 + Math.cos(frame / 120) * 70,
    y: 1380 + Math.sin(frame / 100) * 60,
  };

  return (
    <AbsoluteFill style={{ background: BG_GRADIENT, overflow: "hidden" }}>
      {/* drifting glow blobs */}
      <div
        style={{
          position: "absolute",
          left: blobA.x - 360,
          top: blobA.y - 360,
          width: 720,
          height: 720,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accent}38 0%, ${accent}00 65%)`,
          filter: "blur(8px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: blobB.x - 320,
          top: blobB.y - 320,
          width: 640,
          height: 640,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${secondaryAccent}30 0%, ${secondaryAccent}00 65%)`,
          filter: "blur(8px)",
        }}
      />

      {/* abstract language curves */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, opacity: 0.16 }}
      >
        <path
          d={`M -100 ${520 + Math.sin(frame / 60) * 20} C 300 ${
            360 + Math.cos(frame / 50) * 30
          }, 760 ${680 + Math.sin(frame / 70) * 28}, 1200 ${480}`}
          stroke={accent}
          strokeWidth={2}
          fill="none"
          strokeDasharray="2 14"
          strokeLinecap="round"
        />
        <path
          d={`M -100 ${1320 + Math.cos(frame / 65) * 24} C 320 ${
            1180 + Math.sin(frame / 55) * 30
          }, 720 ${1500 + Math.cos(frame / 75) * 26}, 1200 ${1280}`}
          stroke={secondaryAccent}
          strokeWidth={2}
          fill="none"
          strokeDasharray="2 14"
          strokeLinecap="round"
        />
      </svg>

      {/* floating particles */}
      {particles.map((p, i) => {
        const dx = Math.sin(frame / 30 / p.speed + p.phase) * p.amp;
        const dy = Math.cos(frame / 34 / p.speed + p.phase) * p.amp;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: p.x + dx,
              top: p.y + dy,
              width: p.size,
              height: p.size,
              borderRadius: "50%",
              background: p.isAccent ? accent : COLORS.white,
              opacity: p.opacity,
              boxShadow: p.isAccent ? `0 0 10px ${accent}` : "none",
            }}
          />
        );
      })}

      {/* gentle vignette for caption contrast */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(120% 80% at 50% 38%, rgba(0,0,0,0) 40%, rgba(2,10,22,0.45) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
