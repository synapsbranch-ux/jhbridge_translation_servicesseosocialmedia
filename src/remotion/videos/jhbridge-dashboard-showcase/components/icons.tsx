import React from "react";

/**
 * Clean line-icon set for the JHBRIDGE dashboard UI. Stroke-based, premium,
 * inherits size/color so they read at any scale.
 */
export type IconProps = { size?: number; color?: string; stroke?: number };

const S: React.FC<IconProps & { children: React.ReactNode }> = ({
  size = 24,
  color = "currentColor",
  stroke = 2,
  children,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={stroke}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </svg>
);

export const IconOverview: React.FC<IconProps> = (p) => (
  <S {...p}>
    <rect x="3" y="3" width="7" height="9" rx="1.5" />
    <rect x="14" y="3" width="7" height="5" rx="1.5" />
    <rect x="14" y="12" width="7" height="9" rx="1.5" />
    <rect x="3" y="16" width="7" height="5" rx="1.5" />
  </S>
);

export const IconDocuments: React.FC<IconProps> = (p) => (
  <S {...p}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5" />
    <path d="M9 13h6M9 17h4" />
  </S>
);

export const IconTranslation: React.FC<IconProps> = (p) => (
  <S {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.5 2.6 2.5 15.4 0 18M12 3c-2.5 2.6-2.5 15.4 0 18" />
  </S>
);

export const IconInterpretation: React.FC<IconProps> = (p) => (
  <S {...p}>
    <rect x="9" y="2.5" width="6" height="11" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
  </S>
);

export const IconQuotes: React.FC<IconProps> = (p) => (
  <S {...p}>
    <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0l-7-7A2 2 0 0 1 3 12.2V5a2 2 0 0 1 2-2h7.2a2 2 0 0 1 1.4.6l7 7a2 2 0 0 1 0 2.8z" />
    <circle cx="7.5" cy="7.5" r="1.4" />
  </S>
);

export const IconClients: React.FC<IconProps> = (p) => (
  <S {...p}>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3.5 20a5.5 5.5 0 0 1 11 0" />
    <path d="M16 5.5a3.2 3.2 0 0 1 0 6M17 14.5a5.5 5.5 0 0 1 3.5 5.5" />
  </S>
);

export const IconTools: React.FC<IconProps> = (p) => (
  <S {...p}>
    <path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4" />
    <circle cx="16" cy="6" r="2" />
    <circle cx="8" cy="12" r="2" />
    <circle cx="14" cy="18" r="2" />
  </S>
);

export const IconBilling: React.FC<IconProps> = (p) => (
  <S {...p}>
    <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
    <path d="M2.5 9.5h19M6 14.5h4" />
  </S>
);

export const IconSearch: React.FC<IconProps> = (p) => (
  <S {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.2-3.2" />
  </S>
);

export const IconBell: React.FC<IconProps> = (p) => (
  <S {...p}>
    <path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6" />
    <path d="M10.5 20a2 2 0 0 0 3 0" />
  </S>
);

export const IconLock: React.FC<IconProps> = (p) => (
  <S {...p}>
    <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
    <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    <circle cx="12" cy="15.5" r="1.4" />
  </S>
);

export const IconCheck: React.FC<IconProps> = (p) => (
  <S {...p}>
    <path d="m4 12.5 5 5L20 6.5" />
  </S>
);

export const IconCalendar: React.FC<IconProps> = (p) => (
  <S {...p}>
    <rect x="3.5" y="5" width="17" height="16" rx="2.5" />
    <path d="M3.5 9.5h17M8 3v4M16 3v4" />
  </S>
);

export const IconVideo: React.FC<IconProps> = (p) => (
  <S {...p}>
    <rect x="3" y="6" width="13" height="12" rx="2.5" />
    <path d="m16 10 5-3v10l-5-3z" />
  </S>
);

export const IconUpload: React.FC<IconProps> = (p) => (
  <S {...p}>
    <path d="M6 18a4 4 0 0 1-.7-7.94 5.5 5.5 0 0 1 10.66-1.9A4.5 4.5 0 0 1 17.5 18" />
    <path d="M12 12v7M9 14.5 12 12l3 2.5" />
  </S>
);

export const IconFile: React.FC<IconProps> = (p) => (
  <S {...p}>
    <path d="M13 2.5H7a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5z" />
    <path d="M13 2.5v6h6" />
  </S>
);

export const IconArrow: React.FC<IconProps> = (p) => (
  <S {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </S>
);

export const IconSparkle: React.FC<IconProps> = (p) => (
  <S {...p}>
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.5 6.5l2.5 2.5M15 15l2.5 2.5M17.5 6.5 15 9M9 15l-2.5 2.5" />
  </S>
);

export const IconGlobe = IconTranslation;
