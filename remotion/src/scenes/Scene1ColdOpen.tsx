/**
 * Scene 1 – COLD OPEN (frames 0–90)
 *
 * Fast montage of failed-diet imagery with cuts every ~10 frames.
 * Hard cut to black at frame 90, then tagline snaps in.
 *
 * ASSET PLACEHOLDER: Drop image files into remotion/public/scene1/
 *   diet_fail_1.png, diet_fail_2.png, calendar_x.png, scale.png
 * If those files are absent the scene shows animated placeholder cards.
 */
import React from "react";
import { useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import {
  S1_END,
  S1_CUT_INTERVAL,
  S1_TAGLINE_START,
  SPRING_CONFIG,
} from "../constants";
import {
  COLOR_BG,
  COLOR_ACCENT,
  COLOR_WHITE,
  FONT_FAMILY,
  FULL_FRAME,
  TEXT_HERO,
} from "../styles";

// Montage cards – replace src with real asset paths once you have them
const MONTAGE_CARDS = [
  { label: "DIET #17", emoji: "🥗", color: "#1A1A2E" },
  { label: "DAY 3... QUIT", emoji: "❌", color: "#16213E" },
  { label: "CALENDAR X", emoji: "📅", color: "#0F3460" },
  { label: "SCALE: +2kg", emoji: "⚖️", color: "#1A1A2E" },
  { label: 'GYM "NEVER AGAIN"', emoji: "🏋️", color: "#16213E" },
  { label: "PIZZA 3AM", emoji: "🍕", color: "#0F3460" },
  { label: "CHEAT DAY WEEK", emoji: "😩", color: "#1A1A2E" },
  { label: "RESTART MONDAY", emoji: "🔄", color: "#16213E" },
  { label: "SCALE AGAIN", emoji: "📉", color: "#0F3460" },
];

export const Scene1ColdOpen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Which montage card is currently visible
  const cardIndex = Math.floor(frame / S1_CUT_INTERVAL) % MONTAGE_CARDS.length;
  const card = MONTAGE_CARDS[cardIndex];

  // Flash white on each cut (frames 0, 10, 20, …)
  const frameSinceCut = frame % S1_CUT_INTERVAL;
  const flashOpacity = interpolate(frameSinceCut, [0, 3], [0.6, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // After hard cut: black bg
  const isAfterCut = frame >= S1_END;

  // Tagline spring
  const taglineProgress = spring({
    frame: frame - S1_TAGLINE_START,
    fps,
    config: SPRING_CONFIG,
  });
  const taglineScale = interpolate(taglineProgress, [0, 1], [0.5, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const taglineOpacity = interpolate(taglineProgress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (isAfterCut) {
    return (
      <div style={{ ...FULL_FRAME, background: COLOR_BG }}>
        <div
          style={{
            transform: `scale(${taglineScale})`,
            opacity: taglineOpacity,
            padding: "0 80px",
            textAlign: "center",
          }}
        >
          <p
            style={{
              ...TEXT_HERO,
              fontSize: 68,
              color: COLOR_WHITE,
              margin: 0,
            }}
          >
            Losing 55kg wasn't about{" "}
            <span style={{ color: COLOR_ACCENT }}>food.</span>
          </p>
          <p
            style={{
              ...TEXT_HERO,
              fontSize: 68,
              color: COLOR_WHITE,
              marginTop: 24,
            }}
          >
            It was about your{" "}
            <span style={{ color: COLOR_ACCENT }}>brain.</span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        ...FULL_FRAME,
        background: card.color,
        overflow: "hidden",
      }}
    >
      {/* Card content */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
        }}
      >
        <div style={{ fontSize: 200, lineHeight: 1 }}>{card.emoji}</div>
        <p
          style={{
            fontFamily: FONT_FAMILY,
            fontWeight: 900,
            fontSize: 72,
            color: COLOR_WHITE,
            textTransform: "uppercase",
            letterSpacing: "-1px",
            margin: 0,
            textAlign: "center",
            padding: "0 60px",
          }}
        >
          {card.label}
        </p>
      </div>

      {/* Cut flash overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: COLOR_WHITE,
          opacity: flashOpacity,
          pointerEvents: "none",
        }}
      />

      {/* Red accent bar at bottom */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 12,
          background: COLOR_ACCENT,
        }}
      />
    </div>
  );
};
