import React from "react";
import { interpolate } from "remotion";
import { C, FONT, rgba, WINDOW } from "../tokens";
import { Avatar, Pill } from "./ui";
import { IconBell, IconSearch } from "./icons";

/** Top bar inside the app window: search, notifications, profile, status. */
export const TopBar: React.FC<{ t?: number }> = ({ t = 1 }) => {
  const o = interpolate(t, [0.2, 0.55], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const y = interpolate(o, [0, 1], [-12, 0]);

  return (
    <div
      style={{
        position: "absolute",
        left: WINDOW.sidebarW,
        right: 0,
        top: 0,
        height: WINDOW.topbarH,
        opacity: o,
        transform: `translateY(${y}px)`,
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "0 26px",
        borderBottom: `1px solid ${rgba(C.white, 0.07)}`,
      }}
    >
      {/* search */}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          gap: 12,
          height: 52,
          padding: "0 18px",
          borderRadius: 14,
          background: rgba(C.white, 0.06),
          border: `1px solid ${rgba(C.white, 0.09)}`,
        }}
      >
        <IconSearch size={22} color={C.slate} stroke={2} />
        <span style={{ fontFamily: FONT, fontWeight: 500, fontSize: 20, color: C.slate }}>
          Search workflows…
        </span>
      </div>

      {/* live status */}
      <Pill tone="green" dot style={{ fontSize: 18, padding: "11px 16px" }}>
        Live Workspace
      </Pill>

      {/* notification */}
      <div
        style={{
          position: "relative",
          width: 52,
          height: 52,
          borderRadius: 14,
          background: rgba(C.white, 0.06),
          border: `1px solid ${rgba(C.white, 0.09)}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <IconBell size={24} color={C.gray} stroke={2} />
        <span
          style={{
            position: "absolute",
            top: 11,
            right: 12,
            width: 10,
            height: 10,
            borderRadius: 999,
            background: C.gold,
            boxShadow: `0 0 8px ${C.gold}`,
          }}
        />
      </div>

      {/* profile */}
      <Avatar size={52} initials="JB" />
    </div>
  );
};
