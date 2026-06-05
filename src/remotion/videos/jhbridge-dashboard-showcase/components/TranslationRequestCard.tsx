import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, GRAD, rgba, SHADOW } from "../tokens";
import { IconChip, Pill } from "./ui";
import { IconArrow, IconUpload } from "./icons";
import { UploadProgress } from "./UploadProgress";

const Row: React.FC<{ label: string; appearAt: number; children: React.ReactNode }> = ({
  label,
  appearAt,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - appearAt, fps, config: { damping: 200, mass: 0.7 }, durationInFrames: 16 });
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        opacity: s,
        transform: `translateY(${interpolate(s, [0, 1], [16, 0])}px)`,
      }}
    >
      <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 22, color: C.slate2 }}>{label}</span>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>{children}</div>
    </div>
  );
};

/** The "New Translation Request" card — upload + service selection. */
export const TranslationRequestCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const btn = spring({ frame: frame - 84, fps, config: { damping: 200, mass: 0.7 }, durationInFrames: 16 });
  const btnGlow = 0.5 + 0.5 * Math.sin((frame - 90) / 6);
  const btnReady = frame > 88;

  return (
    <div
      style={{
        width: 800,
        background: GRAD.surface,
        borderRadius: 32,
        border: `1px solid ${rgba(C.white, 0.8)}`,
        boxShadow: "0 40px 90px rgba(2,10,24,0.5)",
        padding: 36,
        display: "flex",
        flexDirection: "column",
        gap: 22,
      }}
    >
      {/* header */}
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <IconChip size={58} radius={16} gradient={GRAD.blueCyan}>
          <IconUpload size={30} color={C.white} stroke={2.2} />
        </IconChip>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32, color: C.ink, letterSpacing: -0.6 }}>
            New Translation Request
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 20, color: C.slate2, marginTop: 2 }}>
            Drag & drop your document
          </div>
        </div>
        <Pill tone="slate">Step 1 of 2</Pill>
      </div>

      <UploadProgress startAt={10} fillStart={28} fillEnd={58} />

      <Row label="Language" appearAt={64}>
        <Pill tone="blue">French</Pill>
        <IconArrow size={22} color={C.slate2} stroke={2.4} />
        <Pill tone="cyan">English</Pill>
      </Row>

      <Row label="Service" appearAt={76}>
        <Pill tone="gold" dot>
          Certified Translation
        </Pill>
      </Row>

      {/* continue button */}
      <div
        style={{
          marginTop: 4,
          opacity: btn,
          transform: `translateY(${interpolate(btn, [0, 1], [16, 0])}px)`,
          height: 66,
          borderRadius: 18,
          background: GRAD.blueCyan,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 26,
          color: C.white,
          boxShadow: btnReady
            ? `0 14px 30px ${rgba(C.blue, 0.5)}, ${SHADOW.glow(rgba(C.cyan, 0.5 + btnGlow * 0.4), 26)}`
            : `0 14px 30px ${rgba(C.blue, 0.4)}`,
        }}
      >
        Continue
        <IconArrow size={24} color={C.white} stroke={2.6} />
      </div>
    </div>
  );
};
