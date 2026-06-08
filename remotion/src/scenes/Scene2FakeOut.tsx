/**
 * Scene 2 – THE FAKE-OUT (frames 90–360)
 *
 * Sincere tone → record scratch → truth snap.
 *
 * VO SUBTITLE: synced to vo.mp3 timing. Adjust S2_VO_START / S2_SCRATCH_FRAME.
 */
import React from "react";
import { useCurrentFrame, spring, interpolate, useVideoConfig } from "remotion";
import {
  S2_START,
  S2_VO_START,
  S2_SCRATCH_FRAME,
  S2_SNAP_TEXT_FRAME,
  SPRING_CONFIG,
  SPRING_SOFT,
} from "../constants";
import {
  COLOR_BG,
  COLOR_ACCENT,
  COLOR_WHITE,
  COLOR_DARK_GRAY,
  FONT_FAMILY,
  FULL_FRAME,
  TEXT_HERO,
  TEXT_SUBTITLE,
} from "../styles";

// Sketch-style sad face drawn purely in CSS
const SadFace: React.FC<{ opacity: number }> = ({ opacity }) => (
  <div
    style={{
      opacity,
      width: 320,
      height: 320,
      borderRadius: "50%",
      border: "6px solid #444",
      background: COLOR_DARK_GRAY,
      position: "relative",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    {/* eyes */}
    <div
      style={{
        position: "absolute",
        top: 90,
        left: 80,
        width: 28,
        height: 28,
        borderRadius: "50%",
        background: "#aaa",
      }}
    />
    <div
      style={{
        position: "absolute",
        top: 90,
        right: 80,
        width: 28,
        height: 28,
        borderRadius: "50%",
        background: "#aaa",
      }}
    />
    {/* sad mouth arc via border trick */}
    <div
      style={{
        position: "absolute",
        bottom: 80,
        width: 120,
        height: 60,
        borderTop: "6px solid #aaa",
        borderRadius: "50% 50% 0 0 / 30px 30px 0 0",
        transform: "scaleY(-1)",
      }}
    />
  </div>
);

// Record-scratch diagonal line
const ScratchLine: React.FC<{ progress: number }> = ({ progress }) => {
  const width = interpolate(progress, [0, 1], [0, 900], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        width,
        height: 8,
        background: COLOR_ACCENT,
        transform: "translateX(-50%) rotate(-12deg)",
        borderRadius: 4,
        boxShadow: `0 0 30px ${COLOR_ACCENT}`,
      }}
    />
  );
};

export const Scene2FakeOut: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = frame - S2_START;

  // Sincere section fade-in
  const sinCereProgress = spring({
    frame: localFrame - 5,
    fps,
    config: SPRING_SOFT,
  });
  const sincereOpacity = interpolate(sinCereProgress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // VO subtitle slide-up
  const voProgress = spring({
    frame: frame - S2_VO_START,
    fps,
    config: SPRING_CONFIG,
  });
  const voY = interpolate(voProgress, [0, 1], [60, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const voOpacity = interpolate(voProgress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Record scratch
  const scratchProgress = spring({
    frame: frame - S2_SCRATCH_FRAME,
    fps,
    config: { damping: 8, stiffness: 400, mass: 0.4 },
  });
  const scratchOpacity = interpolate(scratchProgress, [0, 0.3, 1], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Fade out sincere section at scratch
  const sincereFadeOut = interpolate(
    frame,
    [S2_SCRATCH_FRAME, S2_SCRATCH_FRAME + 15],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Snap text
  const snapProgress = spring({
    frame: frame - S2_SNAP_TEXT_FRAME,
    fps,
    config: { damping: 10, stiffness: 500, mass: 0.3 },
  });
  const snapScale = interpolate(snapProgress, [0, 1], [1.4, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const snapOpacity = interpolate(snapProgress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Scene bg tint – warms to red after scratch
  const bgTint = interpolate(
    frame,
    [S2_SCRATCH_FRAME, S2_SCRATCH_FRAME + 30],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div style={{ ...FULL_FRAME, overflow: "hidden" }}>
      {/* Sincere section */}
      <div
        style={{
          ...FULL_FRAME,
          opacity: sincereOpacity * sincereFadeOut,
          gap: 48,
        }}
      >
        <SadFace opacity={1} />
        {/* VO subtitle */}
        <div
          style={{
            transform: `translateY(${voY}px)`,
            opacity: voOpacity,
            padding: "0 80px",
            textAlign: "center",
          }}
        >
          <p
            style={{
              ...TEXT_SUBTITLE,
              fontStyle: "italic",
              color: "#cccccc",
              margin: 0,
            }}
          >
            "People ask what motivated me. The truth? Back in 2018, I got
            rejected, and—"
          </p>
        </div>
        {/* Violin vibe label */}
        <p
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: 32,
            color: "#555",
            margin: 0,
            letterSpacing: 4,
            textTransform: "uppercase",
          }}
        >
          🎻 sad violin plays
        </p>
      </div>

      {/* Record scratch overlay */}
      <ScratchLine progress={scratchProgress} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: COLOR_ACCENT,
          opacity: scratchOpacity * 0.12,
        }}
      />

      {/* Snap text – truth reveal */}
      {frame >= S2_SNAP_TEXT_FRAME && (
        <div
          style={{
            ...FULL_FRAME,
            transform: `scale(${snapScale})`,
            opacity: snapOpacity,
            padding: "0 80px",
            gap: 32,
            // subtle warm bg
            background: `rgba(255,77,46,${bgTint * 0.07})`,
          }}
        >
          <p
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: 900,
              fontSize: 96,
              color: "#555",
              margin: 0,
              textDecoration: "line-through",
              textAlign: "center",
            }}
          >
            sad story
          </p>
          <p
            style={{
              ...TEXT_HERO,
              fontSize: 80,
              color: COLOR_ACCENT,
              margin: 0,
            }}
          >
            ...cut the bullshit.
          </p>
          <p
            style={{
              ...TEXT_HERO,
              fontSize: 60,
              color: COLOR_WHITE,
              margin: 0,
            }}
          >
            That's not it.
          </p>
        </div>
      )}
    </div>
  );
};
