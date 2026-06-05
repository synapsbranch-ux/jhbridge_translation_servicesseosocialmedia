import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

import { InterFontLoader } from "../../fonts";
import { COLORS, FONT_STACK } from "../../theme";

import { BrandBackground } from "./components/BrandBackground";
import { LogoWatermark } from "./components/LogoWatermark";
import { AnimatedCaption } from "./components/AnimatedCaption";
import { FloatingCard } from "./components/FloatingCard";
import { PhoneMock } from "./components/PhoneMock";
import { MachineCard } from "./components/MachineCard";
import { LiteralVsMeaning } from "./components/LiteralVsMeaning";
import { LanguageNetwork } from "./components/LanguageNetwork";
import { FinalCTA } from "./components/FinalCTA";
import {
  FeatureIcon,
  SparkleBurst,
  MeaningMerge,
  PeopleRow,
  LightSweep,
} from "./components/scene-extras";

// ─── helpers ──────────────────────────────────────────────────────────────────
const s = (sec: number) => Math.round(sec * 30);

const fadeIn = (frame: number, start: number, dur = 10) =>
  interpolate(frame, [start, start + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

const fadeOut = (frame: number, start: number, dur = 12) =>
  interpolate(frame, [start, start + dur], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

// ─── Scene wrapper ──────────────────────────────────────────────────────────
/** Wraps each scene in a soft cross-fade in/out over the brand background. */
const SceneShell: React.FC<{
  duration: number;
  accentColor?: string;
  secondaryAccent?: string;
  children: React.ReactNode;
}> = ({
  duration,
  accentColor = COLORS.cyan,
  secondaryAccent = COLORS.teal,
  children,
}) => {
  const frame = useCurrentFrame(); // inside <Sequence> frame is already local
  const opacity = fadeIn(frame, 0, 10) * fadeOut(frame, duration - 12, 12);

  return (
    <AbsoluteFill style={{ opacity }}>
      <BrandBackground accent={accentColor} secondaryAccent={secondaryAccent} />
      {children}
    </AbsoluteFill>
  );
};

// ─── Scene 1 — 0:00–0:04  "Just Google Translate it?" ────────────────────────
const Scene1: React.FC = () => {
  return (
    <SceneShell duration={s(4)} accentColor={COLORS.blue} secondaryAccent={COLORS.cyan}>
      <div
        style={{
          position: "absolute",
          top: 320,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <PhoneMock delay={4} />
      </div>

      <AnimatedCaption
        startAt={2}
        segments={[
          { text: "Need Haitian Creole?" },
          { text: "Just Google Translate it?", emphasis: true },
        ]}
        fontSize={52}
        emphasisColor={COLORS.gold}
      />
    </SceneShell>
  );
};

// ─── Scene 2 — 0:04–0:08  "The words translate. The meaning doesn't." ────────
const Scene2: React.FC = () => {
  return (
    <SceneShell duration={s(4)} accentColor={COLORS.amber} secondaryAccent={COLORS.cyan}>
      <div
        style={{
          position: "absolute",
          top: 340,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <MachineCard delay={4} glitchAt={18} />
      </div>

      <AnimatedCaption
        startAt={2}
        segments={[
          { text: "The words translate." },
          { text: "The meaning doesn't.", emphasis: true },
        ]}
        fontSize={52}
        emphasisColor={COLORS.gold}
      />
    </SceneShell>
  );
};

// ─── Scene 3 — 0:08–0:14  "It can miss context, idioms, tone, proverbs" ──────
const FEATURE_CARDS = [
  { label: "Context", icon: "context", color: COLORS.cyan, delay: 4 },
  { label: "Idioms", icon: "idiom", color: COLORS.teal, delay: 18 },
  { label: "Tone", icon: "tone", color: COLORS.gold, delay: 32 },
  { label: "Proverbs", icon: "proverb", color: COLORS.blue, delay: 46 },
];

const Scene3: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <SceneShell duration={s(6)} accentColor={COLORS.blue} secondaryAccent={COLORS.teal}>
      <div
        style={{
          position: "absolute",
          top: 280,
          left: 70,
          right: 70,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 24,
        }}
      >
        {FEATURE_CARDS.map((card) => (
          <FloatingCard key={card.label} delay={card.delay} variant="glass" fromScale={0.8}>
            <FeatureIcon name={card.icon} color={card.color} size={64} />
            <div
              style={{
                fontFamily: FONT_STACK,
                fontWeight: 700,
                fontSize: 38,
                color: card.color,
                marginTop: 12,
                textAlign: "center",
              }}
            >
              {card.label}
            </div>
          </FloatingCard>
        ))}
      </div>

      {/* connecting lines */}
      <svg
        width={1080}
        height={760}
        viewBox="0 0 1080 760"
        style={{ position: "absolute", top: 280, left: 0, opacity: 0.25 }}
      >
        <line
          x1={270}
          y1={210}
          x2={810}
          y2={210}
          stroke={COLORS.cyan}
          strokeWidth={2}
          strokeDasharray="4 12"
          strokeDashoffset={interpolate(frame, [50, 90], [200, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        />
        <line
          x1={540}
          y1={10}
          x2={540}
          y2={410}
          stroke={COLORS.teal}
          strokeWidth={2}
          strokeDasharray="4 12"
          strokeDashoffset={interpolate(frame, [50, 90], [400, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        />
      </svg>

      <AnimatedCaption
        startAt={2}
        segments={[
          { text: "It can miss" },
          { text: "context,", emphasis: true },
          { text: "idioms,", emphasis: true },
          { text: "tone," },
          { text: "and" },
          { text: "proverbs.", emphasis: true },
        ]}
        fontSize={52}
        emphasisColor={COLORS.teal}
      />
    </SceneShell>
  );
};

// ─── Scene 4 — 0:14–0:20  literal vs meaning (proverbs) ──────────────────────
const Scene4: React.FC = () => {
  return (
    <SceneShell duration={s(6)} accentColor={COLORS.cyan} secondaryAccent={COLORS.blue}>
      <div
        style={{
          position: "absolute",
          top: 300,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 44,
        }}
      >
        <LiteralVsMeaning
          delay={4}
          kreyol="Dèyè mòn, gen mòn."
          literal="Behind mountains, mountains."
          meaning="Every challenge reveals another."
        />
        <LiteralVsMeaning
          delay={42}
          kreyol="Men anpil, chay pa lou."
          literal="Hands many, load not heavy."
          meaning="Together, no load is too heavy."
        />
      </div>

      <AnimatedCaption
        startAt={2}
        segments={[
          { text: "A proverb isn't" },
          { text: "word-for-word.", emphasis: true },
        ]}
        fontSize={54}
        emphasisColor={COLORS.gold}
      />
    </SceneShell>
  );
};

// ─── Scene 5 — 0:20–0:27  where accuracy matters ─────────────────────────────
const STAKE_BUBBLES = [
  { label: "Healthcare", sub: "patients", color: COLORS.cyan },
  { label: "Legal", sub: "contracts", color: COLORS.teal },
  { label: "Immigration", sub: "your case", color: COLORS.gold },
  { label: "Business", sub: "your brand", color: COLORS.blue },
];

const Scene5: React.FC = () => {
  return (
    <SceneShell duration={s(7)} accentColor={COLORS.gold} secondaryAccent={COLORS.teal}>
      <div style={{ position: "absolute", top: 250, left: 0, width: 1080, height: 760 }}>
        <LanguageNetwork
          width={1080}
          height={760}
          centerTop="When it"
          centerBottom="matters"
          bubbles={STAKE_BUBBLES}
          rx={312}
          ry={220}
          baseDelay={8}
          bubbleStagger={16}
        />
      </div>

      <AnimatedCaption
        startAt={2}
        segments={[
          { text: "And sometimes" },
          { text: "accuracy", emphasis: true },
          { text: "really matters." },
        ]}
        fontSize={52}
        emphasisColor={COLORS.gold}
      />
    </SceneShell>
  );
};

// ─── Scene 6 — 0:27–0:33  meaning, not just words ────────────────────────────
const Scene6: React.FC = () => {
  return (
    <SceneShell duration={s(6)} accentColor={COLORS.cyan} secondaryAccent={COLORS.blue}>
      <div style={{ position: "absolute", top: 260, left: 0, width: 1080, height: 760 }}>
        <MeaningMerge width={1080} height={760} />
      </div>
      {/* sparkle synced to the meaning-orb bloom + sparkle SFX */}
      <div style={{ position: "absolute", top: 630, left: 540 }}>
        <SparkleBurst delay={58} cx={0} cy={0} color={COLORS.cyan} />
      </div>

      <AnimatedCaption
        startAt={2}
        segments={[
          { text: "Real translation carries" },
          { text: "the meaning,", emphasis: true },
          { text: "not just words." },
        ]}
        fontSize={52}
        emphasisColor={COLORS.cyan}
      />
    </SceneShell>
  );
};

// ─── Scene 7 — 0:33–0:39  nuance, tone, trust ────────────────────────────────
const Scene7: React.FC = () => {
  return (
    <SceneShell duration={s(6)} accentColor={COLORS.teal} secondaryAccent={COLORS.gold}>
      <div style={{ position: "absolute", top: 230, left: 0, width: 1080, height: 760 }}>
        <PeopleRow
          width={1080}
          height={760}
          keywords={[
            { t: "Nuance", c: COLORS.cyan, d: 40 },
            { t: "Tone", c: COLORS.teal, d: 52 },
            { t: "Trust", c: COLORS.gold, d: 64 },
          ]}
        />
        <LightSweep delay={40} duration={56} color="rgba(255, 220, 140, 0.14)" />
      </div>

      <AnimatedCaption
        startAt={2}
        segments={[
          { text: "A human keeps the" },
          { text: "nuance,", emphasis: true },
          { text: "tone,", emphasis: true },
          { text: "and" },
          { text: "trust.", emphasis: true },
        ]}
        fontSize={54}
        emphasisColor={COLORS.gold}
      />
    </SceneShell>
  );
};

// ─── Scene 8 — 0:39–0:45  resolve + CTA ──────────────────────────────────────
const Scene8: React.FC = () => {
  const frame = useCurrentFrame();
  const bg = fadeIn(frame, 0, 14);

  return (
    <AbsoluteFill style={{ opacity: bg }}>
      <BrandBackground accent={COLORS.teal} secondaryAccent={COLORS.cyan} />
      <FinalCTA />
      <div style={{ position: "absolute", top: 600, left: 460 }}>
        <SparkleBurst delay={80} cx={0} cy={0} color={COLORS.cyan} />
      </div>
    </AbsoluteFill>
  );
};

// ─── Root composition ─────────────────────────────────────────────────────────
export const GoogleTranslateVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Master music fades
  const musicVolume =
    interpolate(frame, [0, 14], [0, 0.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) *
    interpolate(frame, [durationInFrames - 36, durationInFrames - 4], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: COLORS.navy900, overflow: "hidden" }}>
      {/* Inject Inter font faces synchronously (base64 data URIs, no fetch) */}
      <InterFontLoader />

      {/* ── background music ── */}
      <Audio src={staticFile("audio/gt-background-music.wav")} volume={musicVolume} startFrom={0} />

      {/* ── SFX pop: Scene 1 phone appears ── */}
      <Sequence from={s(0) + 4} durationInFrames={6}>
        <Audio src={staticFile("audio/sfx-pop.wav")} volume={0.5} />
      </Sequence>

      {/* ── SFX soft-impact: Scene 2 machine card lands ── */}
      <Sequence from={s(4)} durationInFrames={20}>
        <Audio src={staticFile("audio/sfx-soft-impact.wav")} volume={0.5} />
      </Sequence>

      {/* ── SFX glitch: Scene 2 mistranslation, Scene 4 entrance ── */}
      <Sequence from={s(4) + 18} durationInFrames={14}>
        <Audio src={staticFile("audio/sfx-glitch.wav")} volume={0.42} />
      </Sequence>
      <Sequence from={s(14) + 6} durationInFrames={14}>
        <Audio src={staticFile("audio/sfx-glitch.wav")} volume={0.3} />
      </Sequence>

      {/* ── SFX whoosh: Scene 3 transition ── */}
      <Sequence from={s(8)} durationInFrames={20}>
        <Audio src={staticFile("audio/sfx-whoosh.wav")} volume={0.38} />
      </Sequence>

      {/* ── SFX card pops: 4 feature cards ── */}
      {[s(8) + 14, s(8) + 38, s(8) + 62, s(8) + 86].map((startFrame, i) => (
        <Sequence key={`cp${i}`} from={startFrame} durationInFrames={6}>
          <Audio src={staticFile("audio/sfx-pop.wav")} volume={0.35} />
        </Sequence>
      ))}

      {/* ── SFX whoosh: Scene 4 transition ── */}
      <Sequence from={s(14)} durationInFrames={20}>
        <Audio src={staticFile("audio/sfx-whoosh.wav")} volume={0.32} />
      </Sequence>

      {/* ── SFX whoosh + bubble pops: Scene 5 ── */}
      <Sequence from={s(20)} durationInFrames={20}>
        <Audio src={staticFile("audio/sfx-whoosh.wav")} volume={0.36} />
      </Sequence>
      {[s(20) + 26, s(20) + 56, s(20) + 86, s(20) + 116].map((startFrame, i) => (
        <Sequence key={`bp${i}`} from={startFrame} durationInFrames={6}>
          <Audio src={staticFile("audio/sfx-pop.wav")} volume={0.32} />
        </Sequence>
      ))}

      {/* ── SFX soft-impact: Scene 6 transition ── */}
      <Sequence from={s(27)} durationInFrames={20}>
        <Audio src={staticFile("audio/sfx-soft-impact.wav")} volume={0.42} />
      </Sequence>

      {/* ── SFX sparkle: Scene 6 meaning orb blooms ── */}
      <Sequence from={s(27) + 40} durationInFrames={20}>
        <Audio src={staticFile("audio/sfx-sparkle.wav")} volume={0.34} />
      </Sequence>

      {/* ── SFX whoosh: Scene 7 transition ── */}
      <Sequence from={s(33)} durationInFrames={20}>
        <Audio src={staticFile("audio/sfx-whoosh.wav")} volume={0.32} />
      </Sequence>

      {/* ── SFX soft-impact + sparkle: Scene 8 resolve ── */}
      <Sequence from={s(39)} durationInFrames={20}>
        <Audio src={staticFile("audio/sfx-soft-impact.wav")} volume={0.44} />
      </Sequence>
      <Sequence from={s(39) + 14} durationInFrames={20}>
        <Audio src={staticFile("audio/sfx-sparkle.wav")} volume={0.38} />
      </Sequence>

      {/* ── Scenes ── */}
      <Sequence from={s(0)} durationInFrames={s(4) + 12}>
        <Scene1 />
      </Sequence>
      <Sequence from={s(4)} durationInFrames={s(4) + 12}>
        <Scene2 />
      </Sequence>
      <Sequence from={s(8)} durationInFrames={s(6) + 12}>
        <Scene3 />
      </Sequence>
      <Sequence from={s(14)} durationInFrames={s(6) + 12}>
        <Scene4 />
      </Sequence>
      <Sequence from={s(20)} durationInFrames={s(7) + 12}>
        <Scene5 />
      </Sequence>
      <Sequence from={s(27)} durationInFrames={s(6) + 12}>
        <Scene6 />
      </Sequence>
      <Sequence from={s(33)} durationInFrames={s(6) + 12}>
        <Scene7 />
      </Sequence>
      <Sequence from={s(39)} durationInFrames={s(6)}>
        <Scene8 />
      </Sequence>

      {/* ── JHBRIDGE logo watermark (persistent, subtle) ── */}
      <LogoWatermark width={220} opacity={0.28} position="top" appearAt={8} />
    </AbsoluteFill>
  );
};
