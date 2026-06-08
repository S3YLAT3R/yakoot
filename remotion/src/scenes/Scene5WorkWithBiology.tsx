/**
 * Scene 5 – WORK WITH BIOLOGY (frames 1350–1800)
 *
 * Two hormone characters: ghrelin ↑, leptin ↓, tugging at a figure.
 * Subtitle about building a rhythm.
 */
import React from "react";
import {
  useCurrentFrame,
  spring,
  interpolate,
  useVideoConfig,
} from "remotion";
import {
  S5_START,
  S5_GHRELIN_IN,
  S5_LEPTIN_IN,
  S5_SUBTITLE,
  SPRING_CONFIG,
  SPRING_SOFT,
} from "../constants";
import {
  COLOR_BG,
  COLOR_ACCENT,
  COLOR_WHITE,
  FONT_FAMILY,
  FULL_FRAME,
  TEXT_SUBTITLE,
} from "../styles";

// ─── Human figure (stick figure in CSS) ──────────────────────────────────────
const StickFigure: React.FC<{ wobble: number }> = ({ wobble }) => {
  const tilt = interpolate(wobble, [0, 1], [0, 8], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const actualTilt = Math.sin(wobble * Math.PI * 2) * tilt;

  return (
    <div
      style={{
        transform: `rotate(${actualTilt}deg)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {/* Head */}
      <div
        style={{
          width: 80,
          height: 80,
          borderRadius: "50%",
          border: "5px solid #aaa",
          background: "#1A1A2E",
          marginBottom: 8,
        }}
      />
      {/* Body */}
      <div
        style={{
          width: 5,
          height: 100,
          background: "#aaa",
          marginBottom: 0,
        }}
      />
      {/* Arms */}
      <div
        style={{
          position: "absolute",
          top: 100,
          width: 160,
          height: 5,
          background: "#aaa",
        }}
      />
      {/* Legs */}
      <div style={{ display: "flex", gap: 20, marginTop: 0 }}>
        <div
          style={{
            width: 5,
            height: 90,
            background: "#aaa",
            transform: "rotate(15deg)",
          }}
        />
        <div
          style={{
            width: 5,
            height: 90,
            background: "#aaa",
            transform: "rotate(-15deg)",
          }}
        />
      </div>
    </div>
  );
};

// ─── Hormone character ────────────────────────────────────────────────────────
interface HormoneProps {
  name: string;
  direction: "up" | "down";
  color: string;
  progress: number;
  side: "left" | "right";
  frame: number;
}

const HormoneCharacter: React.FC<HormoneProps> = ({
  name,
  direction,
  color,
  progress,
  side,
  frame,
}) => {
  const x = interpolate(progress, [0, 1], [side === "left" ? -200 : 200, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(progress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Bobbing animation
  const bob = Math.sin(frame * 0.08) * 12;

  const arrowY = direction === "up" ? -20 + bob : 20 - bob;

  return (
    <div
      style={{
        transform: `translateX(${x}px)`,
        opacity,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 12,
      }}
    >
      {/* Arrow */}
      <div
        style={{
          fontSize: 80,
          transform: `translateY(${arrowY}px)`,
          filter: `drop-shadow(0 0 16px ${color})`,
        }}
      >
        {direction === "up" ? "⬆️" : "⬇️"}
      </div>

      {/* Molecule blob */}
      <div
        style={{
          width: 150,
          height: 150,
          borderRadius: "40% 60% 55% 45% / 50% 45% 55% 50%",
          background: `radial-gradient(circle at 40% 40%, ${color}44, ${color}11)`,
          border: `3px solid ${color}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 0 30px ${color}40`,
          transform: `translateY(${bob * 0.5}px)`,
        }}
      >
        <p
          style={{
            fontFamily: FONT_FAMILY,
            fontWeight: 900,
            fontSize: 32,
            color,
            margin: 0,
            textAlign: "center",
          }}
        >
          {name}
        </p>
      </div>

      {/* Pull rope */}
      <div
        style={{
          width: 6,
          height: 80,
          background: `linear-gradient(to bottom, ${color}, transparent)`,
          borderRadius: 3,
        }}
      />
    </div>
  );
};

// ─── Main component ───────────────────────────────────────────────────────────
export const Scene5WorkWithBiology: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - S5_START;

  // Ghrelin entrance
  const ghrelinProgress = spring({
    frame: frame - S5_GHRELIN_IN,
    fps,
    config: SPRING_CONFIG,
  });

  // Leptin entrance
  const leptinProgress = spring({
    frame: frame - S5_LEPTIN_IN,
    fps,
    config: SPRING_CONFIG,
  });

  // Figure wobble starts when both hormones are in
  const wobbleStart = S5_LEPTIN_IN + 30;
  const wobble = interpolate(
    frame,
    [wobbleStart, wobbleStart + 60],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Title
  const titleProgress = spring({
    frame: localFrame - 10,
    fps,
    config: SPRING_SOFT,
  });
  const titleY = interpolate(titleProgress, [0, 1], [-40, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleOpacity = interpolate(titleProgress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Subtitle
  const subProgress = spring({
    frame: frame - S5_SUBTITLE,
    fps,
    config: SPRING_SOFT,
  });
  const subY = interpolate(subProgress, [0, 1], [60, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subOpacity = interpolate(subProgress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ ...FULL_FRAME, padding: "60px 60px", gap: 0 }}>
      {/* Title */}
      <div
        style={{
          transform: `translateY(${titleY}px)`,
          opacity: titleOpacity,
          marginBottom: 40,
        }}
      >
        <p
          style={{
            fontFamily: FONT_FAMILY,
            fontWeight: 900,
            fontSize: 56,
            color: COLOR_WHITE,
            margin: 0,
            textAlign: "center",
            textTransform: "uppercase",
            letterSpacing: 2,
          }}
        >
          Your body will{" "}
          <span style={{ color: COLOR_ACCENT }}>fight you</span>
        </p>
      </div>

      {/* Hormone tug-of-war */}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 60,
          position: "relative",
        }}
      >
        <HormoneCharacter
          name="GHRELIN"
          direction="up"
          color={COLOR_ACCENT}
          progress={ghrelinProgress}
          side="left"
          frame={localFrame}
        />

        {/* Stick figure in the middle */}
        <div style={{ position: "relative" }}>
          <StickFigure wobble={wobble} />
          {/* Hunger label */}
          {ghrelinProgress > 0.5 && (
            <div
              style={{
                position: "absolute",
                top: -20,
                left: -80,
                fontFamily: FONT_FAMILY,
                fontSize: 24,
                color: COLOR_ACCENT,
                fontWeight: 700,
                opacity: interpolate(
                  frame,
                  [S5_GHRELIN_IN + 20, S5_GHRELIN_IN + 50],
                  [0, 1],
                  { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
                ),
              }}
            >
              😤 hungry
            </div>
          )}
        </div>

        <HormoneCharacter
          name="LEPTIN"
          direction="down"
          color="#4D79FF"
          progress={leptinProgress}
          side="right"
          frame={localFrame}
        />
      </div>

      {/* Subtitle */}
      <div
        style={{
          transform: `translateY(${subY}px)`,
          opacity: subOpacity,
          padding: "28px 48px",
          textAlign: "center",
          background: "rgba(0,0,0,0.6)",
          borderRadius: 20,
          marginTop: 24,
        }}
      >
        <p style={{ ...TEXT_SUBTITLE, margin: 0, fontSize: 38 }}>
          Your body will fight you — hunger hormones are real.
          <br />
          <br />
          You don't beat them by{" "}
          <span style={{ color: COLOR_ACCENT }}>suffering.</span>
          <br />
          You build a rhythm they can{" "}
          <span style={{ color: "#4D79FF" }}>live with.</span>
        </p>
      </div>
    </div>
  );
};
