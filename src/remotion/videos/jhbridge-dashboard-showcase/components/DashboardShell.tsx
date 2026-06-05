import React from "react";
import { interpolate } from "remotion";
import { C, FONT, GRAD, rgba, SHADOW, WINDOW } from "../tokens";
import { Avatar, IconChip, Pill, ProgressBar, Surface } from "./ui";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import {
  IconArrow,
  IconCalendar,
  IconLock,
  IconOverview,
  IconSparkle,
  IconTools,
  IconUpload,
  type IconProps,
} from "./icons";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
/** staggered 0..1 progress for item i. */
const stagger = (reveal: number, start: number, per: number, i: number, span = 0.28) =>
  clamp01((reveal - (start + i * per)) / span);

// ── small stat tile ───────────────────────────────────────────────────────────
const StatTile: React.FC<{
  value: number;
  suffix?: string;
  label: string;
  tone: string;
  t: number;
}> = ({ value, suffix = "", label, tone, t }) => {
  const shown = Math.round(value * t);
  return (
    <Surface pad={16} radius={18} style={{ opacity: t, transform: `translateY(${(1 - t) * 14}px)` }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
        <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, color: C.ink, letterSpacing: -1 }}>
          {shown}
          {suffix}
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 4 }}>
        <span style={{ width: 8, height: 8, borderRadius: 999, background: tone }} />
        <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 17, color: C.slate2 }}>{label}</span>
      </div>
    </Surface>
  );
};

// ── feature card ──────────────────────────────────────────────────────────────
type Feature = {
  Icon: React.FC<IconProps>;
  grad: string;
  title: string;
  sub: string;
  render: (t: number) => React.ReactNode;
};

const FEATURES: Feature[] = [
  {
    Icon: IconUpload,
    grad: GRAD.blueCyan,
    title: "New Translation",
    sub: "Certified · FR → EN",
    render: () => (
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <Pill tone="blue">Certified</Pill>
        <Pill tone="cyan">FR → EN</Pill>
      </div>
    ),
  },
  {
    Icon: IconCalendar,
    grad: GRAD.cyanTeal,
    title: "Interpreter Booking",
    sub: "Today · 2:00 PM",
    render: () => (
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Avatar size={36} initials="ML" gradient={GRAD.gold} />
        <Pill tone="green" dot>
          Confirmed
        </Pill>
      </div>
    ),
  },
  {
    Icon: IconLock,
    grad: GRAD.blueCyan,
    title: "Secure Delivery",
    sub: "Encrypted · SSL",
    render: () => (
      <Pill tone="green" dot>
        Completed
      </Pill>
    ),
  },
  {
    Icon: IconTools,
    grad: GRAD.cyanTeal,
    title: "Language Tools",
    sub: "Glossary · Memory",
    render: () => (
      <div style={{ display: "flex", gap: 8 }}>
        <Pill tone="teal">12 langs</Pill>
        <Pill tone="slate">Glossary</Pill>
      </div>
    ),
  },
  {
    Icon: IconOverview,
    grad: GRAD.blueCyan,
    title: "Workflow Status",
    sub: "4 active requests",
    render: (t) => <ProgressBar value={0.72 * t} height={10} />,
  },
  {
    Icon: IconSparkle,
    grad: GRAD.gold,
    title: "Today’s Activity",
    sub: "8 updates",
    render: (t) => (
      <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 30 }}>
        {[0.4, 0.7, 0.5, 0.9, 0.6, 1, 0.75].map((h, i) => (
          <div
            key={i}
            style={{
              width: 9,
              height: `${h * 30 * t}px`,
              borderRadius: 4,
              background: i === 5 ? C.cyan : rgba(C.blue, 0.35),
            }}
          />
        ))}
      </div>
    ),
  },
];

const FeatureCard: React.FC<{ f: Feature; t: number }> = ({ f, t }) => (
  <Surface
    pad={18}
    radius={22}
    style={{
      opacity: t,
      transform: `translateY(${(1 - t) * 22}px) scale(${interpolate(t, [0, 1], [0.94, 1])})`,
      display: "flex",
      flexDirection: "column",
      gap: 12,
      justifyContent: "space-between",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <IconChip size={48} gradient={f.grad}>
        <f.Icon size={25} color={C.white} stroke={2.2} />
      </IconChip>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 23, color: C.ink, letterSpacing: -0.4 }}>
          {f.title}
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 17, color: C.slate2, marginTop: 2 }}>
          {f.sub}
        </div>
      </div>
    </div>
    {f.render(t)}
  </Surface>
);

/**
 * DashboardShell — the floating JHBRIDGE app window. `reveal` (0..1) drives the
 * premium reveal: scale 0.92→1, blur 12→0, opacity in, slight 3D tilt, then
 * sidebar → topbar → cards in stagger.
 */
export const DashboardShell: React.FC<{ reveal?: number }> = ({ reveal = 1 }) => {
  const opacity = interpolate(reveal, [0, 0.22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = interpolate(reveal, [0, 1], [0.92, 1]);
  const blur = interpolate(reveal, [0, 0.5], [12, 0], { extrapolateRight: "clamp" });
  const rotateX = interpolate(reveal, [0, 0.6], [9, 0], { extrapolateRight: "clamp" });

  const statTones = [C.blue, C.cyan, C.teal, C.green];
  const stats = [
    { value: 24, label: "Documents" },
    { value: 8, label: "Interpreters" },
    { value: 12, label: "Languages" },
    { value: 96, suffix: "%", label: "On-time" },
  ];

  return (
    <div style={{ position: "absolute", inset: 0, perspective: 1600 }}>
      <div
        style={{
          position: "absolute",
          left: WINDOW.x,
          top: WINDOW.y,
          width: WINDOW.w,
          height: WINDOW.h,
          opacity,
          transform: `scale(${scale}) rotateX(${rotateX}deg)`,
          transformOrigin: "50% 30%",
          filter: blur > 0.2 ? `blur(${blur}px)` : undefined,
          background: GRAD.bg,
          borderRadius: WINDOW.radius,
          border: `1px solid ${rgba(C.white, 0.12)}`,
          boxShadow: `${SHADOW.window}, inset 0 1px 0 ${rgba(C.white, 0.14)}`,
          overflow: "hidden",
        }}
      >
        {/* soft top sheen */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 60% at 50% -8%, ${rgba(C.cyan, 0.1)} 0%, transparent 60%)`,
            pointerEvents: "none",
          }}
        />

        <Sidebar t={interpolate(reveal, [0.08, 0.55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
        <TopBar t={reveal} />

        {/* content */}
        <div
          style={{
            position: "absolute",
            left: WINDOW.sidebarW,
            right: 0,
            top: WINDOW.topbarH,
            bottom: 0,
            padding: WINDOW.pad,
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          {/* header row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              opacity: stagger(reveal, 0.4, 0, 0, 0.3),
            }}
          >
            <div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: C.white, letterSpacing: -0.5 }}>
                Overview
              </div>
              <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 18, color: C.slate, marginTop: 2 }}>
                One language workflow
              </div>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 9,
                padding: "12px 18px",
                borderRadius: 13,
                background: GRAD.blueCyan,
                boxShadow: `0 10px 26px ${rgba(C.blue, 0.5)}`,
                fontFamily: FONT,
                fontWeight: 700,
                fontSize: 19,
                color: C.white,
              }}
            >
              New request
              <IconArrow size={20} color={C.white} stroke={2.4} />
            </div>
          </div>

          {/* stat row */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
            {stats.map((s, i) => (
              <StatTile
                key={s.label}
                value={s.value}
                suffix={s.suffix}
                label={s.label}
                tone={statTones[i]}
                t={stagger(reveal, 0.45, 0.05, i)}
              />
            ))}
          </div>

          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 20, color: C.slate, opacity: stagger(reveal, 0.5, 0, 0, 0.3), letterSpacing: 0.2 }}>
            Workflows
          </div>

          {/* feature grid */}
          <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gridAutoRows: "1fr", gap: 16 }}>
            {FEATURES.map((f, i) => (
              <FeatureCard key={f.title} f={f} t={stagger(reveal, 0.55, 0.04, i)} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
