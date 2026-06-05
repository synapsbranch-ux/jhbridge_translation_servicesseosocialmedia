import React from "react";
import { interpolate } from "remotion";
import { C, FONT, GRAD, rgba, WINDOW } from "../tokens";
import {
  IconBilling,
  IconClients,
  IconDocuments,
  IconInterpretation,
  IconOverview,
  IconQuotes,
  IconTools,
  IconTranslation,
  type IconProps,
} from "./icons";

type NavItem = { label: string; Icon: React.FC<IconProps>; active?: boolean };

const NAV: NavItem[] = [
  { label: "Overview", Icon: IconOverview, active: true },
  { label: "Documents", Icon: IconDocuments },
  { label: "Translation", Icon: IconTranslation },
  { label: "Interpretation", Icon: IconInterpretation },
  { label: "Quotes", Icon: IconQuotes },
  { label: "Clients", Icon: IconClients },
  { label: "Tools", Icon: IconTools },
  { label: "Billing", Icon: IconBilling },
];

/** Dark sidebar inside the app window. `t` (0..1) drives the staggered reveal. */
export const Sidebar: React.FC<{ t?: number }> = ({ t = 1 }) => {
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        bottom: 0,
        width: WINDOW.sidebarW,
        background: rgba("#05101F", 0.55),
        borderRight: `1px solid ${rgba(C.white, 0.07)}`,
        borderTopLeftRadius: WINDOW.radius,
        borderBottomLeftRadius: WINDOW.radius,
        padding: "26px 14px",
        display: "flex",
        flexDirection: "column",
        gap: 6,
      }}
    >
      {/* brand mark */}
      <div style={{ display: "flex", alignItems: "center", gap: 11, padding: "2px 8px 22px", opacity: interpolate(t, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }) }}>
        <BridgeMark size={30} />
        <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 21, color: C.white, letterSpacing: 0.3 }}>
          JHBRIDGE
        </span>
      </div>

      {NAV.map((item, i) => {
        const o = interpolate(t, [0.12 + i * 0.07, 0.32 + i * 0.07], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const x = interpolate(o, [0, 1], [-14, 0]);
        const Icon = item.Icon;
        return (
          <div
            key={item.label}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 13px",
              borderRadius: 13,
              opacity: o,
              transform: `translateX(${x}px)`,
              background: item.active ? GRAD.blueCyan : "transparent",
              boxShadow: item.active ? `0 8px 22px ${rgba(C.blue, 0.45)}` : "none",
            }}
          >
            <Icon size={23} color={item.active ? C.white : C.slate} stroke={2} />
            <span
              style={{
                fontFamily: FONT,
                fontWeight: item.active ? 700 : 600,
                fontSize: 19,
                color: item.active ? C.white : C.slate,
                whiteSpace: "nowrap",
              }}
            >
              {item.label}
            </span>
          </div>
        );
      })}

      <div style={{ flex: 1 }} />

      {/* little upgrade chip */}
      <div
        style={{
          opacity: interpolate(t, [0.7, 0.95], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          borderRadius: 14,
          padding: "13px 14px",
          background: rgba(C.white, 0.05),
          border: `1px solid ${rgba(C.white, 0.08)}`,
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 16, color: C.white }}>Workspace</div>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 14, color: C.slate, marginTop: 3 }}>
          Pro · Secure
        </div>
      </div>
    </div>
  );
};

/** Minimal abstract bridge mark used in the sidebar header. */
export const BridgeMark: React.FC<{ size?: number }> = ({ size = 30 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    <path d="M2 21 C 9 12, 23 12, 30 21" stroke={C.cyan} strokeWidth={2.4} strokeLinecap="round" />
    <path d="M2 26 C 10 19, 22 19, 30 26" stroke={C.teal} strokeWidth={2.4} strokeLinecap="round" />
    <line x1="11" y1="9" x2="11" y2="18.5" stroke={C.gold} strokeWidth={2.4} strokeLinecap="round" />
    <line x1="21" y1="9" x2="21" y2="18.5" stroke={C.gold} strokeWidth={2.4} strokeLinecap="round" />
  </svg>
);
