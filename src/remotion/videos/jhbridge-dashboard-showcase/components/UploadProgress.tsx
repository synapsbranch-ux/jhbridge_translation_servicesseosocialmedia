import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, GRAD, rgba } from "../tokens";
import { IconChip, ProgressBar } from "./ui";
import { IconCheck, IconFile } from "./icons";

/**
 * UploadProgress — dashed drop zone with a PDF file sliding in, an animated
 * fill, then a "Ready for review" completion state. All timings are local
 * frames relative to the enclosing scene.
 */
export const UploadProgress: React.FC<{
  fileName?: string;
  startAt?: number;
  fillStart?: number;
  fillEnd?: number;
}> = ({ fileName = "birth-certificate.pdf", startAt = 12, fillStart = 30, fillEnd = 60 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const drop = spring({ frame: frame - startAt, fps, config: { damping: 160, mass: 0.8 }, durationInFrames: 20 });
  const fileY = interpolate(drop, [0, 1], [150, 0]);
  const fileO = interpolate(drop, [0, 1], [0, 1]);

  const landed = frame >= fillStart - 2;
  const glow = interpolate(frame, [fillStart - 6, fillStart + 6, fillStart + 26], [0, 1, 0.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const fill = interpolate(frame, [fillStart, fillEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const done = fill >= 1;
  const doneSpring = spring({ frame: frame - fillEnd, fps, config: { damping: 200, mass: 0.6 }, durationInFrames: 14 });

  return (
    <div
      style={{
        position: "relative",
        borderRadius: 22,
        border: `2px dashed ${rgba(landed ? C.cyan : C.gray, landed ? 0.9 : 0.7)}`,
        background: `linear-gradient(180deg, ${rgba(C.cyan, 0.05 + glow * 0.08)} 0%, ${rgba(C.blue, 0.03)} 100%)`,
        boxShadow: glow > 0 ? `0 0 ${28 * glow}px ${rgba(C.cyan, 0.5 * glow)}, inset 0 0 ${30 * glow}px ${rgba(C.cyan, 0.12 * glow)}` : "none",
        padding: 22,
        overflow: "hidden",
      }}
    >
      {/* file chip */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          transform: `translateY(${fileY}px)`,
          opacity: fileO,
        }}
      >
        <IconChip size={56} radius={14} gradient={GRAD.blueCyan} glow={done ? C.cyan : undefined}>
          <IconFile size={28} color={C.white} stroke={2.2} />
        </IconChip>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 26, color: C.ink, whiteSpace: "nowrap" }}>
              {fileName}
            </span>
            <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 22, color: done ? C.green : C.blue }}>
              {done ? (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <IconCheck size={22} color={C.green} stroke={3} /> Done
                </span>
              ) : (
                `${Math.round(fill * 100)}%`
              )}
            </span>
          </div>
          <div style={{ marginTop: 12 }}>
            <ProgressBar value={fill} height={12} fill={done ? `linear-gradient(135deg, ${C.green} 0%, ${C.teal} 100%)` : GRAD.blueCyan} glow={done ? C.green : C.cyan} />
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 18, color: C.slate2, marginTop: 9 }}>
            {done ? (
              <span style={{ color: C.green, fontWeight: 700, opacity: doneSpring }}>Ready for review</span>
            ) : (
              "Uploading securely…"
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
