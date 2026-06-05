import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { C, GRAD, rgba } from "../tokens";

/**
 * BrandBackground — the persistent product canvas.
 * Deep-navy gradient, a faint drifting tech grid, two slow glow blobs and a
 * scatter of fine particles. `mode="light"` switches to the airy finale wash.
 */
export const BrandBackground: React.FC<{
  accent?: string;
  secondary?: string;
  mode?: "dark" | "light";
}> = ({ accent = C.cyan, secondary = C.teal, mode = "dark" }) => {
  const frame = useCurrentFrame();
  const light = mode === "light";

  const particles = React.useMemo(
    () =>
      new Array(30).fill(0).map((_, i) => {
        const s = `bp${i}`;
        return {
          x: random(`x${s}`) * 1080,
          y: random(`y${s}`) * 1920,
          size: 2 + random(`s${s}`) * 5,
          amp: 8 + random(`a${s}`) * 24,
          phase: random(`ph${s}`) * Math.PI * 2,
          speed: 0.5 + random(`v${s}`) * 0.9,
          opacity: 0.06 + random(`o${s}`) * 0.18,
          accent: random(`c${s}`) > 0.55,
        };
      }),
    [],
  );

  const blobA = { x: 200 + Math.sin(frame / 95) * 70, y: 460 + Math.cos(frame / 115) * 60 };
  const blobB = { x: 880 + Math.cos(frame / 125) * 80, y: 1380 + Math.sin(frame / 105) * 70 };

  const gridColor = light ? rgba(C.blue, 0.06) : rgba(C.cyan, 0.05);
  const gridOffset = (frame * 0.25) % 64;

  return (
    <AbsoluteFill style={{ background: light ? GRAD.bgLight : GRAD.bg, overflow: "hidden" }}>
      {/* drifting tech grid */}
      <div
        style={{
          position: "absolute",
          inset: -80,
          backgroundImage: `linear-gradient(${gridColor} 1px, transparent 1px), linear-gradient(90deg, ${gridColor} 1px, transparent 1px)`,
          backgroundSize: "64px 64px",
          backgroundPosition: `${gridOffset}px ${gridOffset}px`,
          maskImage: "radial-gradient(120% 90% at 50% 36%, black 30%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(120% 90% at 50% 36%, black 30%, transparent 78%)",
        }}
      />

      {/* glow blobs */}
      <div
        style={{
          position: "absolute",
          left: blobA.x - 360,
          top: blobA.y - 360,
          width: 720,
          height: 720,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${rgba(accent, light ? 0.18 : 0.26)} 0%, ${rgba(accent, 0)} 64%)`,
          filter: "blur(10px)",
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
          background: `radial-gradient(circle, ${rgba(secondary, light ? 0.16 : 0.22)} 0%, ${rgba(secondary, 0)} 64%)`,
          filter: "blur(10px)",
        }}
      />

      {/* fine particles */}
      {particles.map((p, i) => {
        const dx = Math.sin(frame / 30 / p.speed + p.phase) * p.amp;
        const dy = Math.cos(frame / 34 / p.speed + p.phase) * p.amp;
        const col = p.accent ? accent : light ? C.blue : C.white;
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
              background: col,
              opacity: light ? p.opacity * 0.6 : p.opacity,
              boxShadow: p.accent ? `0 0 10px ${col}` : "none",
            }}
          />
        );
      })}

      {/* vignette for contrast (dark only) */}
      {!light && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(125% 85% at 50% 32%, rgba(0,0,0,0) 42%, rgba(2,9,20,0.5) 100%)",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
