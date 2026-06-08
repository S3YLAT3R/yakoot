import type { CSSProperties } from "react";

// ─── PALETTE ─────────────────────────────────────────────────────────────────
export const COLOR_BG = "#0A0A0A";
export const COLOR_ACCENT = "#FF4D2E";
export const COLOR_WHITE = "#FFFFFF";
export const COLOR_GRAY = "#888888";
export const COLOR_DARK_GRAY = "#1A1A1A";

// ─── TYPOGRAPHY ──────────────────────────────────────────────────────────────
// Inter is loaded via @remotion/google-fonts or via CSS font-face below.
// Fallback chain covers the system stack.
export const FONT_FAMILY =
  '"Archivo Black", "Inter", system-ui, -apple-system, sans-serif';

export const TEXT_HERO: CSSProperties = {
  fontFamily: FONT_FAMILY,
  fontWeight: 900,
  fontSize: 80,
  lineHeight: 1.1,
  color: COLOR_WHITE,
  textAlign: "center",
  letterSpacing: "-1px",
  textTransform: "uppercase",
};

export const TEXT_SUBTITLE: CSSProperties = {
  fontFamily: FONT_FAMILY,
  fontWeight: 700,
  fontSize: 44,
  lineHeight: 1.3,
  color: COLOR_WHITE,
  textAlign: "center",
  letterSpacing: "-0.5px",
};

export const TEXT_LABEL: CSSProperties = {
  fontFamily: FONT_FAMILY,
  fontWeight: 700,
  fontSize: 34,
  lineHeight: 1.3,
  color: COLOR_WHITE,
  textAlign: "center",
};

export const TEXT_ACCENT: CSSProperties = {
  ...TEXT_HERO,
  color: COLOR_ACCENT,
};

// ─── LAYOUT ──────────────────────────────────────────────────────────────────
export const FULL_FRAME: CSSProperties = {
  position: "absolute",
  inset: 0,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  background: COLOR_BG,
};

export const CENTER_COLUMN: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: 32,
  padding: "0 80px",
};
