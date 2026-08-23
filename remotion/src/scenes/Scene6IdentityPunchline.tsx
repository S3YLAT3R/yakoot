/**
 * Scene 6 – IDENTITY PUNCHLINE (frames 1800–2160)
 *
 * Calm, powerful. Music swells in at frame 1800.
 * Two lines with staggered spring entrances.
 * Final quote pulses with accent color.
 */
import React from "react";
import {
  useCurrentFrame,
  spring,
  interpolate,
  useVideoConfig,
} from "remotion";
import {
  S6_START,
  S6_LINE1,
  S6_LINE2,
  S6_FINAL,
  SPRING_CONFIG,
  SPRING_SOFT,
} from "../constants";
import {
  COLOR_BG,
  COLOR_ACCENT,
  COLOR_WHITE,
  FONT_FAMILY,
  FULL_FRAME,
  TEXT_HERO,
  TEXT_SUBTITLE,
} from "../styles";

// ─── Training imagery (CSS-illustrated) ──────────────────────────────────────
const TrainingVisual: React.FC<{ opacity: number; frame: number }> = ({
  opacity,
  frame,
}) => {
  // Animated barbell
  const barFloat = Math.sin(frame * 0.04) * 8;

  return (
    <div
      style={{
        opacity,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 20,
        marginBottom: 40,
      }}
    >
      {/* Barbell */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 0,
          transform: `translateY(${barFloat}px)`,
          filter: `drop-shadow(0 0 24px ${COLOR_ACCENT}60)`,
        }}
      >
        {/* Left plate */}
        <div
          style={{
            width: 32,
            height: 110,
            background: `linear-gradient(to right, #333, #555, #333)`,
            borderRadius: "6px 0 0 6px",
            border: `2px solid #666`,
          }}
        />
        {/* Bar left */}
        <div style={{ width: 80, height: 18, background: "#444", borderRadius: 2 }} />
        {/* Center */}
        <div
          style={{
            width: 240,
            height: 24,
            background: `linear-gradient(to right, #555, #333, #555)`,
            borderRadius: 4,
            border: `2px solid #666`,
          }}
        />
        {/* Bar right */}
        <div style={{ width: 80, height: 18, background: "#444", borderRadius: 2 }} />
        {/* Right plate */}
        <div
          style={{
            width: 32,
            height: 110,
            background: `linear-gradient(to left, #333, #555, #333)`,
            borderRadius: "0 6px 6px 0",
            border: `2px solid #666`,
          }}
        />
      </div>
    </div>
  );
};

// ─── Particle burst on final line ─────────────────────────────────────────────
const Sparks: React.FC<{ progress: number }> = ({ progress }) => {
  return (
    <>
      {Array.from({ length: 8 }, (_, i) => {
        const angle = (i / 8) * 360;
        const dist = interpolate(progress, [0, 1], [0, 120 + i * 20], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const opacity = interpolate(progress, [0, 0.4, 1], [0, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: COLOR_ACCENT,
              opacity,
              transform: `rotate(${angle}deg) translateY(-${dist}px)`,
              boxShadow: `0 0 8px ${COLOR_ACCENT}`,
            }}
          />
        );
      })}
    </>
  );
};

// ─── Main component ───────────────────────────────────────────────────────────
export const Scene6IdentityPunchline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - S6_START;

  // Visual fade in
  const visualProgress = spring({
    frame: localFrame,
    fps,
    config: SPRING_SOFT,
  });
  const visualOpacity = interpolate(visualProgress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Line 1
  const line1Progress = spring({
    frame: frame - S6_LINE1,
    fps,
    config: SPRING_CONFIG,
  });
  const line1Scale = interpolate(line1Progress, [0, 1], [0.5, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const line1Opacity = interpolate(line1Progress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Line 2
  const line2Progress = spring({
    frame: frame - S6_LINE2,
    fps,
    config: SPRING_CONFIG,
  });
  const line2Scale = interpolate(line2Progress, [0, 1], [0.5, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const line2Opacity = interpolate(line2Progress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Final quote
  const finalProgress = spring({
    frame: frame - S6_FINAL,
    fps,
    config: { damping: 10, stiffness: 300, mass: 0.5 },
  });
  const finalScale = interpolate(finalProgress, [0, 1], [0.3, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const finalOpacity = interpolate(finalProgress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Pulse glow on final line
  const pulse = 0.7 + 0.3 * Math.sin(localFrame * 0.1);

  return (
    <div
      style={{
        ...FULL_FRAME,
        padding: "80px 70px",
        gap: 0,
        background: `radial-gradient(ellipse at 50% 80%, rgba(255,77,46,0.08) 0%, ${COLOR_BG} 70%)`,
      }}
    >
      {/* Training visual */}
      <TrainingVisual opacity={visualOpacity} frame={localFrame} />

      {/* Line 1 */}
      <div
        style={{
          transform: `scale(${line1Scale})`,
          opacity: line1Opacity,
          marginBottom: 32,
          textAlign: "center",
          padding: "0 40px",
        }}
      >
        <p
          style={{
            ...TEXT_HERO,
            fontSize: 72,
            margin: 0,
          }}
        >
          I didn't{" "}
          <span style={{ color: COLOR_ACCENT, textDecoration: "line-through" }}>
            lose weight.
          </span>
        </p>
        <p
          style={{
            ...TEXT_HERO,
            fontSize: 72,
            margin: "16px 0 0 0",
          }}
        >
          I became someone who{" "}
          <span style={{ color: COLOR_ACCENT }}>trains.</span>
        </p>
      </div>

      {/* Line 2 */}
      <div
        style={{
          transform: `scale(${line2Scale})`,
          opacity: line2Opacity,
          marginBottom: 48,
          padding: "0 60px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 120,
            height: 4,
            background: COLOR_ACCENT,
            borderRadius: 2,
            margin: "0 auto 28px",
          }}
        />
      </div>

      {/* Final quote */}
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: `scale(${finalScale})`,
          opacity: finalOpacity,
        }}
      >
        {frame >= S6_FINAL && (
          <Sparks
            progress={spring({
              frame: frame - S6_FINAL,
              fps,
              config: { damping: 6, stiffness: 400, mass: 0.3 },
            })}
          />
        )}
        <p
          style={{
            ...TEXT_SUBTITLE,
            fontSize: 44,
            color: "#aaa",
            margin: "0 0 12px 0",
            textAlign: "center",
            padding: "0 60px",
          }}
        >
          The decision is the{" "}
          <span
            style={{
              color: COLOR_ACCENT,
              textShadow: `0 0 ${20 * pulse}px ${COLOR_ACCENT}`,
            }}
          >
            spark.
          </span>
        </p>
        <p
          style={{
            ...TEXT_HERO,
            fontSize: 68,
            color: COLOR_WHITE,
            margin: 0,
            textAlign: "center",
            padding: "0 60px",
            textShadow: `0 0 ${30 * finalProgress * pulse}px rgba(255,77,46,0.4)`,
          }}
        >
          The habit is the{" "}
          <span
            style={{
              color: COLOR_ACCENT,
              textShadow: `0 0 ${40 * pulse}px ${COLOR_ACCENT}`,
            }}
          >
            fire.
          </span>
        </p>
      </div>
    </div>
  );
};
