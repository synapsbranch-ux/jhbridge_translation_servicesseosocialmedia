import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, GRAD, rgba } from "../tokens";
import { BridgeMark } from "./Sidebar";

const NODES = [
  { label: "Legal", color: C.blue },
  { label: "Medical", color: C.teal },
  { label: "Immigration", color: C.gold },
  { label: "Business", color: C.cyan },
  { label: "Education", color: C.blueSoft },
  { label: "Community", color: C.teal },
];

const CX = 540;
const CY = 1000;
const RX = 360;
const RY = 320;

/** GlobalNetwork — abstract category nodes connecting into a central
 *  "Language Access" core. No literal globe; pulses + drawn data lines. */
export const GlobalNetwork: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const core = spring({ frame, fps, config: { damping: 160, mass: 0.8 }, durationInFrames: 22 });
  const coreScale = interpolate(core, [0, 1], [0.4, 1]);
  const corePulse = 1 + 0.04 * Math.sin(frame / 7);

  const pts = NODES.map((n, i) => {
    const ang = (-90 + i * 60) * (Math.PI / 180);
    return { ...n, x: CX + RX * Math.cos(ang), y: CY + RY * Math.sin(ang), i };
  });

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {/* connecting data lines + energy dots */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {pts.map((p) => {
          const delay = 12 + p.i * 7;
          const draw = interpolate(frame, [delay, delay + 16], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const x2 = CX + (p.x - CX) * draw;
          const y2 = CY + (p.y - CY) * draw;
          // travelling energy dot
          const tt = ((frame - delay) % 36) / 36;
          const ex = CX + (p.x - CX) * tt;
          const ey = CY + (p.y - CY) * tt;
          return (
            <g key={p.label}>
              <line x1={CX} y1={CY} x2={x2} y2={y2} stroke={rgba(p.color, 0.5)} strokeWidth={2} strokeLinecap="round" />
              {draw > 0.98 && frame > delay && (
                <circle cx={ex} cy={ey} r={4} fill={p.color} style={{ filter: `drop-shadow(0 0 6px ${p.color})` }} />
              )}
            </g>
          );
        })}
      </svg>

      {/* satellite nodes */}
      {pts.map((p) => {
        const delay = 16 + p.i * 7;
        const s = spring({ frame: frame - delay, fps, config: { damping: 140, mass: 0.7 }, durationInFrames: 18 });
        const ring = interpolate((frame - delay) % 40, [0, 40], [0.9, 1.7]);
        const ringO = interpolate((frame - delay) % 40, [0, 40], [0.5, 0]);
        return (
          <div
            key={p.label}
            style={{
              position: "absolute",
              left: p.x,
              top: p.y,
              transform: `translate(-50%,-50%) scale(${s})`,
              opacity: s,
            }}
          >
            {s > 0.5 && (
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: 90,
                  height: 90,
                  borderRadius: 999,
                  border: `2px solid ${p.color}`,
                  transform: `translate(-50%,-50%) scale(${ring})`,
                  opacity: ringO,
                }}
              />
            )}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "13px 20px",
                borderRadius: 999,
                background: rgba(C.navy2, 0.7),
                border: `1px solid ${rgba(p.color, 0.6)}`,
                boxShadow: `0 0 24px ${rgba(p.color, 0.35)}`,
                backdropFilter: "blur(8px)",
                WebkitBackdropFilter: "blur(8px)",
              }}
            >
              <span style={{ width: 12, height: 12, borderRadius: 999, background: p.color, boxShadow: `0 0 10px ${p.color}` }} />
              <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 24, color: C.white, whiteSpace: "nowrap" }}>
                {p.label}
              </span>
            </div>
          </div>
        );
      })}

      {/* central core */}
      <div
        style={{
          position: "absolute",
          left: CX,
          top: CY,
          transform: `translate(-50%,-50%) scale(${coreScale * corePulse})`,
          opacity: core,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 280,
            height: 280,
            borderRadius: 999,
            transform: "translate(-50%,-50%)",
            background: `radial-gradient(circle, ${rgba(C.cyan, 0.3)} 0%, transparent 68%)`,
          }}
        />
        <div
          style={{
            width: 196,
            height: 196,
            borderRadius: 999,
            background: GRAD.blueCyan,
            border: `2px solid ${rgba(C.white, 0.5)}`,
            boxShadow: `0 0 50px ${rgba(C.cyan, 0.6)}, inset 0 2px 0 ${rgba(C.white, 0.4)}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
          }}
        >
          <BridgeMark size={46} />
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 24, color: C.white, textAlign: "center", lineHeight: 1.1, letterSpacing: -0.3 }}>
            Language
            <br />
            Access
          </div>
        </div>
      </div>
    </div>
  );
};
