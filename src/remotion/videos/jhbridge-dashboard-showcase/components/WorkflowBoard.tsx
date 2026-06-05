import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, GRAD, rgba } from "../tokens";
import { Avatar, Pill } from "./ui";

const COLS = ["Requested", "In Review", "Assigned", "Delivered"];
const BOARD_W = 940;
const GAP = 14;
const COL_W = (BOARD_W - GAP * (COLS.length - 1)) / COLS.length;

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** WorkflowBoard — 4-column Kanban; the live request card slides column→column. */
export const WorkflowBoard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const intro = spring({ frame, fps, config: { damping: 200, mass: 0.7 }, durationInFrames: 22 });

  // continuous 0..3 column position
  const col =
    smoothstep(20, 34, frame) + smoothstep(44, 58, frame) + smoothstep(68, 82, frame);
  const activeCol = Math.round(col);
  const frac = col - Math.floor(col);
  const lift = -16 * Math.sin(Math.PI * frac);

  const colLeft = (c: number) => c * (COL_W + GAP);
  const cardLeft = colLeft(col) + 7;

  const HEADER_H = 60;
  const CARD_TOP = HEADER_H + 14;

  return (
    <div
      style={{
        width: BOARD_W,
        opacity: intro,
        transform: `translateY(${interpolate(intro, [0, 1], [24, 0])}px)`,
      }}
    >
      <div style={{ position: "relative", height: 360 }}>
        {/* columns */}
        <div style={{ display: "flex", gap: GAP }}>
          {COLS.map((label, i) => {
            const active = i === activeCol;
            return (
              <div
                key={label}
                style={{
                  width: COL_W,
                  borderRadius: 20,
                  background: rgba(C.white, active ? 0.08 : 0.04),
                  border: `1px solid ${rgba(active ? C.cyan : C.white, active ? 0.4 : 0.08)}`,
                  minHeight: 340,
                  padding: 12,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "4px 6px 14px" }}>
                  <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 19, color: active ? C.white : C.slate }}>
                    {label}
                  </span>
                  <span
                    style={{
                      fontFamily: FONT,
                      fontWeight: 700,
                      fontSize: 15,
                      color: active ? C.cyan : C.slate2,
                      background: rgba(active ? C.cyan : C.white, active ? 0.16 : 0.06),
                      borderRadius: 999,
                      padding: "3px 9px",
                    }}
                  >
                    {i === COLS.length - 1 && col > 2.5 ? 1 : i === activeCol ? 1 : 0}
                  </span>
                </div>

                {/* faint placeholder slot */}
                <div
                  style={{
                    height: 70,
                    borderRadius: 14,
                    border: `1.5px dashed ${rgba(C.white, 0.08)}`,
                    margin: "4px 0",
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* live request card */}
        <div
          style={{
            position: "absolute",
            top: CARD_TOP + lift,
            left: cardLeft,
            width: COL_W - 14,
            background: GRAD.surface,
            borderRadius: 16,
            border: `1px solid ${rgba(C.white, 0.8)}`,
            boxShadow: `0 18px 40px rgba(2,10,24,0.45)${frac > 0.05 ? `, 0 0 26px ${rgba(C.cyan, 0.4 * Math.sin(Math.PI * frac))}` : ""}`,
            padding: 14,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 21, color: C.ink }}>#2048</span>
            <Pill tone="cyan" style={{ fontSize: 14, padding: "5px 10px" }}>
              FR → EN
            </Pill>
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 16, color: C.slate2, marginTop: 8 }}>
            Certified translation
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
            <Avatar size={30} initials="ML" gradient={GRAD.gold} />
            <div style={{ flex: 1, height: 6, borderRadius: 999, background: C.graySoft, overflow: "hidden" }}>
              <div style={{ width: `${(col / 3) * 100}%`, height: "100%", background: GRAD.blueCyan }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
