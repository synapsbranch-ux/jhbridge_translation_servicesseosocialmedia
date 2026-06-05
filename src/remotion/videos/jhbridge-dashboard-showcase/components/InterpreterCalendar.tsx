import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, GRAD, rgba } from "../tokens";
import { Avatar, IconChip, Pill } from "./ui";
import { IconCalendar, IconVideo } from "./icons";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const TIMES = ["12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM"];
const SLOT_INDEX = 2; // 2:00 PM

/** InterpreterCalendar — week strip + day schedule; appointment drops into the
 *  2:00 PM slot and its status flips Pending → Confirmed. */
export const InterpreterCalendar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const grid = spring({ frame, fps, config: { damping: 200, mass: 0.7 }, durationInFrames: 26 });
  const drop = spring({ frame: frame - 28, fps, config: { damping: 150, mass: 0.9 }, durationInFrames: 22 });
  const confirmed = frame >= 72;
  const confirmSpring = spring({ frame: frame - 72, fps, config: { damping: 160, mass: 0.7 }, durationInFrames: 16 });
  const avatar = spring({ frame: frame - 60, fps, config: { damping: 180, mass: 0.7 }, durationInFrames: 16 });

  const ROW_H = 116;

  return (
    <div
      style={{
        width: 820,
        background: GRAD.surface,
        borderRadius: 32,
        border: `1px solid ${rgba(C.white, 0.8)}`,
        boxShadow: "0 40px 90px rgba(2,10,24,0.5)",
        padding: 34,
        display: "flex",
        flexDirection: "column",
        gap: 22,
      }}
    >
      {/* header */}
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <IconChip size={56} radius={16} gradient={GRAD.cyanTeal}>
          <IconCalendar size={28} color={C.white} stroke={2.2} />
        </IconChip>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: C.ink, letterSpacing: -0.5 }}>
            Book Interpretation
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 19, color: C.slate2, marginTop: 2 }}>
            This week · June
          </div>
        </div>
      </div>

      {/* week strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 10 }}>
        {DAYS.map((d, i) => {
          const active = i === 2;
          const o = interpolate(grid, [0, 1], [0, 1]) * interpolate(frame, [i * 2, i * 2 + 8], [0.2, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div
              key={d}
              style={{
                opacity: o,
                textAlign: "center",
                padding: "12px 0",
                borderRadius: 14,
                background: active ? GRAD.cyanTeal : rgba(C.ink, 0.04),
                color: active ? C.white : C.slate2,
                fontFamily: FONT,
                fontWeight: 700,
                boxShadow: active ? `0 8px 20px ${rgba(C.teal, 0.4)}` : "none",
              }}
            >
              <div style={{ fontSize: 16, opacity: 0.85 }}>{d}</div>
              <div style={{ fontSize: 24, marginTop: 2 }}>{10 + i}</div>
            </div>
          );
        })}
      </div>

      {/* day schedule */}
      <div style={{ position: "relative", height: TIMES.length * ROW_H }}>
        {TIMES.map((t, i) => {
          const lineP = interpolate(frame, [6 + i * 4, 18 + i * 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div key={t} style={{ position: "absolute", top: i * ROW_H, left: 0, right: 0, height: ROW_H }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
                <span style={{ width: 96, fontFamily: FONT, fontWeight: 600, fontSize: 18, color: C.slate2, opacity: lineP, paddingTop: 2 }}>
                  {t}
                </span>
                <div style={{ flex: 1, height: 2, background: rgba(C.ink, 0.08), transform: `scaleX(${lineP})`, transformOrigin: "left" }} />
              </div>
            </div>
          );
        })}

        {/* appointment card in the 2:00 slot */}
        <div
          style={{
            position: "absolute",
            top: SLOT_INDEX * ROW_H + 10,
            left: 112,
            right: 0,
            opacity: drop,
            transform: `translateY(${interpolate(drop, [0, 1], [-70, 0])}px)`,
          }}
        >
          <div
            style={{
              borderRadius: 20,
              padding: 22,
              background: GRAD.surface,
              border: `2px solid ${confirmed ? rgba(C.green, 0.6) : rgba(C.teal, 0.4)}`,
              boxShadow: confirmed
                ? `0 16px 38px rgba(2,10,24,0.18), 0 0 ${26 * confirmSpring}px ${rgba(C.green, 0.45 * confirmSpring)}`
                : "0 16px 38px rgba(2,10,24,0.18)",
              display: "flex",
              alignItems: "center",
              gap: 18,
            }}
          >
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 26, color: C.ink }}>
                Medical Interpretation
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10, flexWrap: "wrap" }}>
                <Pill tone="teal">
                  <IconVideo size={18} color="#0F766E" stroke={2.2} /> Video
                </Pill>
                <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 20, color: C.slate2 }}>
                  English ↔ Haitian Creole
                </span>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 12 }}>
              <div style={{ position: "relative", height: 32 }}>
                <div style={{ position: "absolute", right: 0, opacity: 1 - confirmSpring }}>
                  <Pill tone="amber" dot>
                    Pending
                  </Pill>
                </div>
                <div style={{ position: "absolute", right: 0, opacity: confirmSpring }}>
                  <Pill tone="green" dot>
                    Confirmed
                  </Pill>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, opacity: avatar }}>
                <Avatar size={42} initials="ML" gradient={GRAD.gold} ring={confirmed ? rgba(C.green, 0.5) : undefined} />
                <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 18, color: C.slate2 }}>Marie L.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
