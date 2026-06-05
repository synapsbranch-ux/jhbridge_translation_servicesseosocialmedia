import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

import { InterFontLoader } from "../../fonts";
import { C } from "./tokens";
import { DURATION_IN_FRAMES, SCENE_OVERLAP, SCENES } from "./timing";

import { BrandBackground } from "./components/BrandBackground";
import { LightBridgeLine } from "./components/LightBridgeLine";
import { Caption, type CaptionSeg } from "./components/Caption";
import { FloatingChaosCards, FloatingWords, type FloatItem } from "./components/FloatingChaosCards";
import { DashboardShell } from "./components/DashboardShell";
import { TranslationRequestCard } from "./components/TranslationRequestCard";
import { InterpreterCalendar } from "./components/InterpreterCalendar";
import { WorkflowBoard } from "./components/WorkflowBoard";
import { SecureChecklist } from "./components/SecureChecklist";
import { GlobalNetwork } from "./components/GlobalNetwork";
import { LogoLockup } from "./components/LogoLockup";
import { SoundLayer } from "./components/SoundLayer";

// ── helpers ──────────────────────────────────────────────────────────────────
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const fadeIn = (f: number, s: number, d = 12) => interpolate(f, [s, s + d], [0, 1], clamp);
const fadeOut = (f: number, s: number, d = 12) => interpolate(f, [s, s + d], [1, 0], clamp);

const SceneShell: React.FC<{
  len: number;
  accent?: string;
  secondary?: string;
  mode?: "dark" | "light";
  holdEnd?: boolean;
  children: React.ReactNode;
}> = ({ len, accent = C.cyan, secondary = C.teal, mode = "dark", holdEnd = false, children }) => {
  const frame = useCurrentFrame();
  const opacity = fadeIn(frame, 0, 12) * (holdEnd ? 1 : fadeOut(frame, len - 12, 12));
  return (
    <AbsoluteFill style={{ opacity }}>
      <BrandBackground accent={accent} secondary={secondary} mode={mode} />
      {children}
    </AbsoluteFill>
  );
};

/** Centered focus wrapper for the "zoomed-in" UI scenes. */
const Focus: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
    <div style={style}>{children}</div>
  </AbsoluteFill>
);

/** A dimmed, blurred dashboard sitting behind the focused UI for continuity. */
const DashboardBackdrop: React.FC = () => (
  <AbsoluteFill style={{ opacity: 0.32, filter: "blur(9px)", transform: "scale(1.07)" }}>
    <DashboardShell reveal={1} />
  </AbsoluteFill>
);

const seg = (text: string, em = false): CaptionSeg => ({ text, em });

// ── Scene 1 — complexity ──────────────────────────────────────────────────────
const WORDS_S1: FloatItem[] = [
  { text: "Documents", x: 300, y: 770, size: 46, accent: C.cyan, strong: true, delay: 8 },
  { text: "Meetings", x: 800, y: 820, size: 42, accent: C.teal, strong: true, delay: 16 },
  { text: "Clients", x: 250, y: 1150, size: 40, accent: C.gold, strong: true, delay: 24 },
  { text: "Deadlines", x: 820, y: 1180, size: 40, strong: true, delay: 32 },
  { text: "Languages", x: 540, y: 1320, size: 44, accent: C.cyan, strong: true, delay: 40 },
];

const Scene1: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const bridge = interpolate(frame, [8, 64], [0, 1], clamp);
  return (
    <SceneShell len={len} accent={C.blue} secondary={C.cyan}>
      <LightBridgeLine progress={bridge} y={980} color={C.cyan} arc={64} showTowers opacity={0.9} />
      <FloatingWords items={WORDS_S1} />
      <Caption
        startAt={4}
        segments={[seg("Language work gets"), seg("complex.", true)]}
        emphasis={C.cyan}
      />
    </SceneShell>
  );
};

// ── Scene 2 — chaos ───────────────────────────────────────────────────────────
const WORDS_S2: FloatItem[] = [
  { text: "Birth Certificate", x: 270, y: 640, size: 26 },
  { text: "Acte de naissance", x: 800, y: 600, size: 26, accent: C.cyan },
  { text: "Medical Record", x: 250, y: 1330, size: 26 },
  { text: "Contrato", x: 840, y: 1320, size: 28, accent: C.teal },
  { text: "USCIS", x: 540, y: 560, size: 28, accent: C.gold },
  { text: "Zoom Meeting", x: 160, y: 980, size: 24 },
  { text: "Patient Intake", x: 910, y: 980, size: 24 },
  { text: "Invoice", x: 540, y: 1430, size: 26 },
  { text: "Certified", x: 380, y: 540, size: 24, accent: C.cyan },
  { text: "Translation", x: 700, y: 1410, size: 24 },
];

const Scene2: React.FC<{ len: number }> = ({ len }) => {
  return (
    <SceneShell len={len} accent={C.cyan} secondary={C.blue}>
      <FloatingWords items={WORDS_S2} drift={1.4} />
      <FloatingChaosCards convergence={0} />
      <Caption
        startAt={2}
        segments={[seg("Documents."), seg("Interpreters."), seg("Tools."), seg("Deadlines.", true)]}
        emphasis={C.gold}
        fontSize={52}
      />
    </SceneShell>
  );
};

// ── Scene 3 — dashboard reveal ────────────────────────────────────────────────
const Scene3: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const convergence = interpolate(frame, [0, 24], [0, 1], clamp);
  const reveal = spring({ frame: frame - 12, fps, config: { damping: 200, mass: 0.9 }, durationInFrames: 70 });
  const sweep = interpolate(frame, [30, 72], [0, 1], clamp);
  const sweepO = interpolate(frame, [30, 50, 78], [0, 0.9, 0], clamp);
  return (
    <SceneShell len={len} accent={C.cyan} secondary={C.teal}>
      {convergence < 1 && <FloatingChaosCards convergence={convergence} intro={false} />}
      <DashboardShell reveal={reveal} />
      <LightBridgeLine progress={sweep} y={1010} color={C.cyan} arc={40} opacity={sweepO} />
      <Caption
        startAt={6}
        segments={[seg("JHBRIDGE brings it into"), seg("one workflow.", true)]}
        emphasis={C.cyan}
      />
    </SceneShell>
  );
};

// ── Scene 4 — upload ──────────────────────────────────────────────────────────
const Scene4: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = spring({ frame, fps, config: { damping: 200, mass: 0.8 }, durationInFrames: 18 });
  return (
    <SceneShell len={len} accent={C.blue} secondary={C.cyan}>
      <DashboardBackdrop />
      <Focus style={{ transform: `translateY(60px) scale(${interpolate(zoom, [0, 1], [0.9, 1])})`, opacity: zoom }}>
        <TranslationRequestCard />
      </Focus>
      <Caption
        startAt={2}
        segments={[seg("Upload", true), seg("a document. Choose the"), seg("service.", true)]}
        emphasis={C.cyan}
      />
    </SceneShell>
  );
};

// ── Scene 5 — interpreter calendar ────────────────────────────────────────────
const Scene5: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slide = spring({ frame, fps, config: { damping: 200, mass: 0.8 }, durationInFrames: 20 });
  return (
    <SceneShell len={len} accent={C.teal} secondary={C.cyan}>
      <DashboardBackdrop />
      <Focus style={{ transform: `translate(${interpolate(slide, [0, 1], [140, 0])}px, 40px)`, opacity: slide }}>
        <InterpreterCalendar />
      </Focus>
      <Caption
        startAt={2}
        segments={[seg("Book interpretation in"), seg("seconds.", true)]}
        emphasis={C.cyan}
      />
    </SceneShell>
  );
};

// ── Scene 6 — secure workflow ─────────────────────────────────────────────────
const Scene6: React.FC<{ len: number }> = ({ len }) => {
  return (
    <SceneShell len={len} accent={C.cyan} secondary={C.blue}>
      <DashboardBackdrop />
      <div style={{ position: "absolute", left: 70, top: 600 }}>
        <WorkflowBoard />
      </div>
      <div style={{ position: "absolute", left: 70, top: 1060 }}>
        <SecureChecklist />
      </div>
      <Caption
        startAt={2}
        segments={[seg("Track every step"), seg("securely.", true)]}
        emphasis={C.cyan}
      />
    </SceneShell>
  );
};

// ── Scene 7 — global network ──────────────────────────────────────────────────
const Scene7: React.FC<{ len: number }> = ({ len }) => {
  return (
    <SceneShell len={len} accent={C.cyan} secondary={C.teal}>
      <GlobalNetwork />
      <Caption
        startAt={2}
        segments={[seg("Built for real"), seg("multilingual", true), seg("moments.")]}
        emphasis={C.gold}
      />
    </SceneShell>
  );
};

// ── Scene 8 — logo lockup ─────────────────────────────────────────────────────
const Scene8: React.FC<{ len: number }> = ({ len }) => {
  return (
    <SceneShell len={len} accent={C.blue} secondary={C.cyan} mode="light" holdEnd>
      <LogoLockup />
    </SceneShell>
  );
};

const SCENE_COMPONENTS = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7, Scene8];

// ── Root composition ──────────────────────────────────────────────────────────
export const JHBridgeShowcaseAd: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: C.navy, overflow: "hidden" }}>
      <InterFontLoader />
      <SoundLayer />

      {SCENES.map((scene, i) => {
        const Comp = SCENE_COMPONENTS[i];
        const len = Math.min(scene.duration + SCENE_OVERLAP, DURATION_IN_FRAMES - scene.from);
        return (
          <Sequence key={scene.id} from={scene.from} durationInFrames={len} name={`Scene ${scene.id}`}>
            <Comp len={len} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
