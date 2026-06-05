import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, GRAD, rgba } from "../tokens";
import { IconChip, Pill } from "./ui";
import { IconCheck, IconLock } from "./icons";

const ITEMS = ["File received", "Human review", "Secure delivery", "Completed"];

/** SecureChecklist — items tick on one-by-one; lock glows; Completed badge. */
export const SecureChecklist: React.FC<{ tickFrames?: number[]; lockAt?: number }> = ({
  tickFrames = [30, 48, 66, 84],
  lockAt = 90,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const allDone = frame >= tickFrames[tickFrames.length - 1] + 6;
  const lockGlow = interpolate(frame, [lockAt, lockAt + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sweep = interpolate(frame, [lockAt, lockAt + 24], [-1.2, 1.4], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        width: 940,
        background: GRAD.surface,
        borderRadius: 28,
        border: `1px solid ${rgba(C.white, 0.8)}`,
        boxShadow: "0 30px 70px rgba(2,10,24,0.4)",
        padding: 30,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* completion light sweep */}
      {allDone && (
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${sweep * 100}%`,
            width: "45%",
            background: `linear-gradient(100deg, transparent, ${rgba(C.green, 0.16)}, transparent)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <IconChip size={50} radius={14} gradient={allDone ? `linear-gradient(135deg, ${C.green} 0%, ${C.teal} 100%)` : GRAD.blueCyan} glow={lockGlow > 0 ? C.green : undefined}>
            <IconLock size={26} color={C.white} stroke={2.2} />
          </IconChip>
          <div>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: C.ink, letterSpacing: -0.4 }}>
              Translation Request #2048
            </div>
            <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 18, color: C.slate2, marginTop: 2 }}>
              Encrypted end-to-end
            </div>
          </div>
        </div>
        <div style={{ opacity: interpolate(frame, [lockAt - 4, lockAt + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          <Pill tone="green" dot>
            Completed
          </Pill>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 40px" }}>
        {ITEMS.map((label, i) => {
          const tf = tickFrames[i];
          const done = frame >= tf;
          const pop = spring({ frame: frame - tf, fps, config: { damping: 140, mass: 0.6 }, durationInFrames: 12 });
          return (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 999,
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: done ? `linear-gradient(135deg, ${C.green} 0%, ${C.teal} 100%)` : rgba(C.ink, 0.06),
                  border: done ? "none" : `2px solid ${rgba(C.ink, 0.14)}`,
                  transform: `scale(${done ? interpolate(pop, [0, 1], [0.6, 1]) : 1})`,
                  boxShadow: done ? `0 0 16px ${rgba(C.green, 0.5)}` : "none",
                }}
              >
                {done && <IconCheck size={22} color={C.white} stroke={3} />}
              </div>
              <span
                style={{
                  fontFamily: FONT,
                  fontWeight: done ? 700 : 600,
                  fontSize: 23,
                  color: done ? C.ink : C.slate,
                }}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
