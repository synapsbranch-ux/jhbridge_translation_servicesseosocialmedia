import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, rgba } from "../tokens";
import { CAPTIONS } from "../timing";
import logoColor from "../assets/logo-color.png";

const LOGO_W = 760;
const LOGO_RATIO = 638 / 1080;

/** A short luminous bridge underline that draws beneath the logo. */
const BridgeUnderline: React.FC<{ progress: number; width: number }> = ({ progress, width }) => {
  const p = Math.max(0, Math.min(1, progress));
  const h = 70;
  const y = 40;
  const d = `M 10 ${y} C ${width * 0.3} ${y - 34}, ${width * 0.7} ${y - 34}, ${width - 10} ${y}`;
  const len = 1400;
  return (
    <svg width={width} height={h} style={{ display: "block" }}>
      <defs>
        <linearGradient id="ulg" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={rgba(C.blue, 0)} />
          <stop offset="20%" stopColor={C.blue} />
          <stop offset="50%" stopColor={C.cyan} />
          <stop offset="80%" stopColor={C.teal} />
          <stop offset="100%" stopColor={rgba(C.teal, 0)} />
        </linearGradient>
      </defs>
      <path d={d} stroke={rgba(C.cyan, 0.4)} strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={interpolate(p, [0, 1], [len, 0])} style={{ filter: "blur(6px)" }} />
      <path d={d} stroke="url(#ulg)" strokeWidth={4} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={interpolate(p, [0, 1], [len, 0])} />
      {[width * 0.34, width * 0.66].map((tx, i) => (
        <line key={i} x1={tx} y1={y - 22} x2={tx} y2={y - 1} stroke={rgba(C.blue, 0.6 * p)} strokeWidth={3} strokeLinecap="round" />
      ))}
    </svg>
  );
};

/** LogoLockup — calm finale: logo reveal, bridge underline, tagline, CTA. */
export const LogoLockup: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logo = spring({ frame, fps, config: { damping: 200, mass: 0.9 }, durationInFrames: 30 });
  const logoO = interpolate(logo, [0, 1], [0, 1]);
  const logoScale = interpolate(logo, [0, 1], [0.86, 1]);

  const underline = interpolate(frame, [22, 56], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const tagline = spring({ frame: frame - 40, fps, config: { damping: 200, mass: 0.8 }, durationInFrames: 20 });

  const cta = spring({ frame: frame - 62, fps, config: { damping: 200, mass: 0.8 }, durationInFrames: 18 });

  // soft horizontal final shine across the logo
  const shineX = interpolate(frame, [30, 72], [-0.4, 1.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shineOn = frame >= 30 && frame <= 78;

  const logoH = LOGO_W * LOGO_RATIO;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 18,
      }}
    >
      {/* logo */}
      <div
        style={{
          position: "relative",
          width: LOGO_W,
          height: logoH,
          opacity: logoO,
          transform: `scale(${logoScale})`,
        }}
      >
        <Img src={logoColor} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        {shineOn && (
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: `${shineX * 100}%`,
              width: "30%",
              background: "linear-gradient(100deg, transparent, rgba(255,255,255,0.55), transparent)",
              mixBlendMode: "overlay",
              pointerEvents: "none",
            }}
          />
        )}
      </div>

      {/* bridge underline */}
      <div style={{ marginTop: -10, opacity: logoO }}>
        <BridgeUnderline progress={underline} width={560} />
      </div>

      {/* tagline */}
      <div
        style={{
          marginTop: 6,
          maxWidth: 860,
          textAlign: "center",
          opacity: tagline,
          transform: `translateY(${interpolate(tagline, [0, 1], [16, 0])}px)`,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 44,
          letterSpacing: -0.6,
          lineHeight: 1.18,
          color: C.ink,
        }}
      >
        Translation and interpretation
        <br />
        <span style={{ color: C.blue }}>without friction.</span>
      </div>

      {/* CTA */}
      <div
        style={{
          marginTop: 14,
          opacity: cta,
          transform: `translateY(${interpolate(cta, [0, 1], [14, 0])}px)`,
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "14px 26px",
          borderRadius: 999,
          background: rgba(C.blue, 0.1),
          border: `1.5px solid ${rgba(C.blue, 0.3)}`,
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 30,
          color: C.blue,
        }}
      >
        <svg width={30} height={20} viewBox="0 0 30 20" fill="none">
          <path d="M2 15 C 9 6, 21 6, 28 15" stroke={C.cyan} strokeWidth={2.6} strokeLinecap="round" />
          <line x1="10" y1="5" x2="10" y2="12" stroke={C.gold} strokeWidth={2.6} strokeLinecap="round" />
          <line x1="20" y1="5" x2="20" y2="12" stroke={C.gold} strokeWidth={2.6} strokeLinecap="round" />
        </svg>
        {CAPTIONS.s8cta}
      </div>
    </div>
  );
};
