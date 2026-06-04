import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

import { InterFontLoader } from "../../fonts";
import { COLORS, FONT_STACK, GRADIENTS } from "../../theme";

import { BrandBackground } from "./components/BrandBackground";
import { LogoWatermark } from "./components/LogoWatermark";
import { AnimatedCaption } from "./components/AnimatedCaption";
import { FloatingCard } from "./components/FloatingCard";
import { WordMorph } from "./components/WordMorph";
import { LanguageNetwork } from "./components/LanguageNetwork";
import { FinalCTA } from "./components/FinalCTA";
import {
  FeatureIcon,
  MythBadge,
  SparkleBurst,
  SpeechMerge,
  PeopleNetwork,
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

// ─── Scene wrappers ───────────────────────────────────────────────────────────
/** Wraps each scene in a soft cross-fade in/out */
const SceneShell: React.FC<{
  from: number;
  duration: number;
  accentColor?: string;
  secondaryAccent?: string;
  children: React.ReactNode;
}> = ({
  from,
  duration,
  accentColor = COLORS.cyan,
  secondaryAccent = COLORS.teal,
  children,
}) => {
  const frame = useCurrentFrame();
  const globalFrame = frame; // inside <Sequence from={from}> frame is already local
  const opacity =
    fadeIn(globalFrame, 0, 10) * fadeOut(globalFrame, duration - 12, 12);

  return (
    <AbsoluteFill style={{ opacity }}>
      <BrandBackground accent={accentColor} secondaryAccent={secondaryAccent} />
      {children}
    </AbsoluteFill>
  );
};

// ─── Scene 1 — 0:00–0:04  "Is Haitian Creole just broken French?" ─────────────
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const qMark = spring({ frame, fps, config: { damping: 150, mass: 0.6 }, durationInFrames: 20 });

  return (
    <SceneShell from={s(0)} duration={s(4)} accentColor={COLORS.blue} secondaryAccent={COLORS.cyan}>
      {/* Two floating cards */}
      <div
        style={{
          position: "absolute",
          top: 320,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 28,
        }}
      >
        <FloatingCard delay={4} variant="glass">
          <div
            style={{
              fontFamily: FONT_STACK,
              fontSize: 56,
              fontWeight: 800,
              color: COLORS.cyan,
              textAlign: "center",
              lineHeight: 1.05,
              textShadow: `0 2px 20px ${COLORS.cyan}55`,
            }}
          >
            Haitian Creole
          </div>
        </FloatingCard>

        {/* VS label */}
        <div
          style={{
            opacity: fadeIn(frame, 12, 8),
            fontFamily: FONT_STACK,
            fontSize: 28,
            fontWeight: 600,
            color: COLORS.slate,
            letterSpacing: 6,
            textTransform: "uppercase" as const,
          }}
        >
          vs
        </div>

        <FloatingCard delay={14} variant="glass" shake>
          <div
            style={{
              fontFamily: FONT_STACK,
              fontSize: 46,
              fontWeight: 700,
              color: COLORS.slate,
              textAlign: "center",
              lineHeight: 1.05,
              textDecoration: "line-through",
              textDecorationColor: `${COLORS.gold}bb`,
            }}
          >
            "broken French"?
          </div>
        </FloatingCard>
      </div>

      {/* floating question marks */}
      {[
        { x: 110, y: 680, d: 6, size: 52 },
        { x: 940, y: 640, d: 10, size: 40 },
        { x: 200, y: 900, d: 14, size: 34 },
        { x: 870, y: 880, d: 18, size: 38 },
      ].map((q, i) => {
        const e = spring({ frame: frame - q.d, fps, config: { damping: 150, mass: 0.6 }, durationInFrames: 18 });
        const float = Math.sin(frame / 22 + i * 1.3) * 7;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: q.x,
              top: q.y + float,
              opacity: interpolate(e, [0, 1], [0, 0.3]),
              transform: `scale(${interpolate(e, [0, 1], [0.5, 1])})`,
              fontFamily: FONT_STACK,
              fontSize: q.size,
              fontWeight: 800,
              color: COLORS.gold,
            }}
          >
            ?
          </div>
        );
      })}

      <AnimatedCaption
        startAt={2}
        segments={[
          { text: "Is Haitian Creole just" },
          { text: "broken French?", emphasis: true },
        ]}
        emphasisColor={COLORS.gold}
      />
    </SceneShell>
  );
};

// ─── Scene 2 — 0:04–0:08  "Short answer: no." ──────────────────────────────
const Scene2: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <SceneShell from={s(4)} duration={s(4)} accentColor={COLORS.teal} secondaryAccent={COLORS.cyan}>
      <div
        style={{
          position: "absolute",
          top: 300,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 40,
        }}
      >
        {/* big "NO." */}
        <FloatingCard delay={2} variant="accent" accentGradient={GRADIENTS.tealCyan}>
          <div
            style={{
              fontFamily: FONT_STACK,
              fontSize: 120,
              fontWeight: 800,
              color: COLORS.navy900,
              letterSpacing: -3,
              lineHeight: 1,
            }}
          >
            No.
          </div>
        </FloatingCard>

        <MythBadge delay={18} />

        <SparkleBurst delay={12} cx={0} cy={0} color={COLORS.gold} />
      </div>

      {/* sparkle burst centred on badge */}
      <div style={{ position: "absolute", top: 530, left: 480 }}>
        <SparkleBurst delay={14} cx={0} cy={0} color={COLORS.gold} />
      </div>

      <AnimatedCaption
        startAt={4}
        segments={[
          { text: "Short answer:" },
          { text: "no.", emphasis: true },
        ]}
        emphasisColor={COLORS.teal}
      />
    </SceneShell>
  );
};

// ─── Scene 3 — 0:08–0:14  "Its own grammar, rules, rhythm, history" ──────────
const FEATURE_CARDS = [
  { label: "Grammar", icon: "grammar", color: COLORS.cyan, delay: 4 },
  { label: "Rules", icon: "rules", color: COLORS.teal, delay: 18 },
  { label: "Rhythm", icon: "rhythm", color: COLORS.gold, delay: 32 },
  { label: "History", icon: "history", color: COLORS.blue, delay: 46 },
];

const Scene3: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <SceneShell from={s(8)} duration={s(6)} accentColor={COLORS.blue} secondaryAccent={COLORS.teal}>
      <div
        style={{
          position: "absolute",
          top: 260,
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
        style={{ position: "absolute", top: 260, left: 0, opacity: 0.25 }}
      >
        <line
          x1={270}
          y1={200}
          x2={810}
          y2={200}
          stroke={COLORS.cyan}
          strokeWidth={2}
          strokeDasharray="4 12"
          strokeDashoffset={interpolate(frame, [50, 90], [200, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        />
        <line
          x1={540}
          y1={10}
          x2={540}
          y2={390}
          stroke={COLORS.teal}
          strokeWidth={2}
          strokeDasharray="4 12"
          strokeDashoffset={interpolate(frame, [50, 90], [400, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        />
      </svg>

      <AnimatedCaption
        startAt={2}
        segments={[
          { text: "Its own" },
          { text: "grammar,", emphasis: true },
          { text: "rules, " },
          { text: "rhythm,", emphasis: true },
          { text: "and " },
          { text: "history.", emphasis: true },
        ]}
        fontSize={54}
        emphasisColor={COLORS.teal}
      />
    </SceneShell>
  );
};

// ─── Scene 4 — 0:14–0:20  "Yes, many words come from French…" ────────────────
const WORD_PAIRS = [
  { french: "Bonjour", creole: "Bonjou", delay: 4 },
  { french: "Merci", creole: "Mèsi", delay: 24 },
  { french: "Comment ça va?", creole: "Kijan ou ye?", delay: 46 },
];

const Scene4: React.FC = () => {
  return (
    <SceneShell from={s(14)} duration={s(6)} accentColor={COLORS.cyan} secondaryAccent={COLORS.blue}>
      <div
        style={{
          position: "absolute",
          top: 270,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 36,
        }}
      >
        {WORD_PAIRS.map((p) => (
          <WordMorph key={p.french} french={p.french} creole={p.creole} delay={p.delay} fontSize={44} />
        ))}
      </div>

      <AnimatedCaption
        startAt={2}
        segments={[
          { text: "Yes, many words" },
          { text: "come from French…" },
        ]}
        fontSize={54}
      />
    </SceneShell>
  );
};

// ─── Scene 5 — 0:20–0:27  "…Creole also carries African, Taíno, Spanish, English" ──
const INFLUENCE_BUBBLES = [
  { label: "African", sub: "languages", color: COLORS.gold },
  { label: "Taíno", sub: "roots", color: COLORS.teal },
  { label: "Spanish", sub: "contact", color: COLORS.blue },
  { label: "English", sub: "contact", color: COLORS.cyan },
];

const Scene5: React.FC = () => {
  return (
    <SceneShell from={s(20)} duration={s(7)} accentColor={COLORS.gold} secondaryAccent={COLORS.teal}>
      <div style={{ position: "absolute", top: 250, left: 0, width: 1080, height: 760 }}>
        <LanguageNetwork
          width={1080}
          height={760}
          centerTop="Haitian"
          centerBottom="Creole"
          bubbles={INFLUENCE_BUBBLES}
          rx={310}
          ry={216}
          baseDelay={8}
          bubbleStagger={16}
        />
      </div>

      <AnimatedCaption
        startAt={2}
        segments={[
          { text: "…also carries" },
          { text: "African,", emphasis: true },
          { text: "Taíno,", emphasis: true },
          { text: "Spanish,", emphasis: true },
          { text: "and" },
          { text: "English", emphasis: true },
          { text: "influences." },
        ]}
        fontSize={50}
        emphasisColor={COLORS.gold}
      />
    </SceneShell>
  );
};

// ─── Scene 6 — 0:27–0:33  "A language is not 'broken' because it was born from contact" ─
const Scene6: React.FC = () => {
  return (
    <SceneShell from={s(27)} duration={s(6)} accentColor={COLORS.cyan} secondaryAccent={COLORS.blue}>
      <div style={{ position: "absolute", top: 260, left: 0, width: 1080, height: 760 }}>
        <SpeechMerge width={1080} height={760} />
      </div>

      <AnimatedCaption
        startAt={2}
        segments={[
          { text: "A language is" },
          { text: "not 'broken'", emphasis: true },
          { text: "because it was born from contact." },
        ]}
        fontSize={52}
        emphasisColor={COLORS.cyan}
      />
    </SceneShell>
  );
};

// ─── Scene 7 — 0:33–0:39  "…carries identity, memory, and culture." ──────────
const Scene7: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <SceneShell from={s(33)} duration={s(6)} accentColor={COLORS.teal} secondaryAccent={COLORS.gold}>
      <div style={{ position: "absolute", top: 230, left: 0, width: 1080, height: 760 }}>
        <PeopleNetwork width={1080} height={760} />
        <LightSweep delay={40} duration={56} color="rgba(255, 220, 140, 0.14)" />
      </div>

      <AnimatedCaption
        startAt={2}
        segments={[
          { text: "Haitian Creole carries" },
          { text: "identity,", emphasis: true },
          { text: "memory,", emphasis: true },
          { text: "and" },
          { text: "culture.", emphasis: true },
        ]}
        fontSize={54}
        emphasisColor={COLORS.gold}
      />
    </SceneShell>
  );
};

// ─── Scene 8 — 0:39–0:45  Final resolve ─────────────────────────────────────
const Scene8: React.FC = () => {
  const frame = useCurrentFrame();
  const bg = fadeIn(frame, 0, 14);

  return (
    <AbsoluteFill style={{ opacity: bg }}>
      <BrandBackground accent={COLORS.teal} secondaryAccent={COLORS.cyan} />

      {/* bridge-line + headline + CTA + logo */}
      <FinalCTA />

      {/* sparkle at the end */}
      <div style={{ position: "absolute", top: 600, left: 460 }}>
        <SparkleBurst delay={80} cx={0} cy={0} color={COLORS.cyan} />
      </div>
    </AbsoluteFill>
  );
};

// ─── Root composition ─────────────────────────────────────────────────────────
export const HaitianCreoleVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Master audio fades
  const musicVolume =
    interpolate(frame, [0, 14], [0, 0.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) *
    interpolate(frame, [durationInFrames - 36, durationInFrames - 4], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: COLORS.navy900, overflow: "hidden" }}>
      {/* Inject Inter font faces synchronously (base64 data URIs, no fetch) */}
      <InterFontLoader />

      {/* ── background music ── */}
      <Audio
        src={staticFile("audio/background-music.wav")}
        volume={musicVolume}
        startFrom={0}
      />

      {/* ── SFX pop: Scene 1 question appear ── */}
      <Sequence from={s(0) + 4} durationInFrames={6}>
        <Audio
          src={staticFile("audio/sfx-pop.wav")}
          volume={0.55}
        />
      </Sequence>

      {/* ── SFX soft-impact: Scene 2 myth busted ── */}
      <Sequence from={s(4)} durationInFrames={20}>
        <Audio
          src={staticFile("audio/sfx-soft-impact.wav")}
          volume={0.5}
        />
      </Sequence>

      {/* ── SFX sparkle: Scene 2 badge sparkle ── */}
      <Sequence from={s(4) + 10} durationInFrames={20}>
        <Audio
          src={staticFile("audio/sfx-sparkle.wav")}
          volume={0.4}
        />
      </Sequence>

      {/* ── SFX whoosh: Scene 3 transition ── */}
      <Sequence from={s(8)} durationInFrames={20}>
        <Audio
          src={staticFile("audio/sfx-whoosh.wav")}
          volume={0.38}
        />
      </Sequence>

      {/* ── SFX card pops: 4 feature cards ── */}
      {[s(8) + 14, s(8) + 38, s(8) + 62, s(8) + 86].map((startFrame, i) => (
        <Sequence key={`cp${i}`} from={startFrame} durationInFrames={6}>
          <Audio
            src={staticFile("audio/sfx-pop.wav")}
            volume={0.35}
          />
        </Sequence>
      ))}

      {/* ── SFX whoosh: Scene 4 transition ── */}
      <Sequence from={s(14)} durationInFrames={20}>
        <Audio
          src={staticFile("audio/sfx-whoosh.wav")}
          volume={0.32}
        />
      </Sequence>

      {/* ── SFX whoosh: Scene 5 transition, bubble pops ── */}
      <Sequence from={s(20)} durationInFrames={20}>
        <Audio
          src={staticFile("audio/sfx-whoosh.wav")}
          volume={0.36}
        />
      </Sequence>
      {[s(20) + 26, s(20) + 56, s(20) + 86, s(20) + 116].map((startFrame, i) => (
        <Sequence key={`bp${i}`} from={startFrame} durationInFrames={6}>
          <Audio
            src={staticFile("audio/sfx-pop.wav")}
            volume={0.32}
          />
        </Sequence>
      ))}

      {/* ── SFX soft-impact: Scene 6 transition ── */}
      <Sequence from={s(27)} durationInFrames={20}>
        <Audio
          src={staticFile("audio/sfx-soft-impact.wav")}
          volume={0.42}
        />
      </Sequence>

      {/* ── SFX whoosh: Scene 7 transition ── */}
      <Sequence from={s(33)} durationInFrames={20}>
        <Audio
          src={staticFile("audio/sfx-whoosh.wav")}
          volume={0.32}
        />
      </Sequence>

      {/* ── SFX soft-impact: Scene 8 resolve ── */}
      <Sequence from={s(39)} durationInFrames={20}>
        <Audio
          src={staticFile("audio/sfx-soft-impact.wav")}
          volume={0.44}
        />
      </Sequence>

      {/* ── SFX sparkle: final CTA ── */}
      <Sequence from={s(39) + 12} durationInFrames={20}>
        <Audio
          src={staticFile("audio/sfx-sparkle.wav")}
          volume={0.38}
        />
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
