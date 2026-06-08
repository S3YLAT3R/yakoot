/**
 * Scene 4 – KILL THE WILLPOWER MYTH (frames 900–1350)
 *
 * WILLPOWER fuel tank drains → shatters → three replacement icons appear.
 */
import React from "react";
import {
  useCurrentFrame,
  spring,
  interpolate,
  useVideoConfig,
} from "remotion";
import {
  S4_START,
  S4_TANK_IN,
  S4_TANK_DRAIN_END,
  S4_SHATTER,
  S4_ICON1,
  S4_ICON2,
  S4_ICON3,
  S4_SUBTITLE,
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

// ─── Fuel tank component ──────────────────────────────────────────────────────
const FuelTank: React.FC<{ fillLevel: number; opacity: number; shatter: number }> = ({
  fillLevel,
  opacity,
  shatter,
}) => {
  const shatterX = interpolate(shatter, [0, 1], [0, 80], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shatterRot = interpolate(shatter, [0, 1], [0, 25], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const fillColor =
    fillLevel > 0.6 ? "#44BB44" : fillLevel > 0.3 ? "#FFAA00" : COLOR_ACCENT;

  return (
    <div
      style={{
        opacity,
        transform: `translateX(${shatterX}px) rotate(${shatterRot}deg)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 12,
      }}
    >
      {/* Label above tank */}
      <p
        style={{
          fontFamily: FONT_FAMILY,
          fontWeight: 900,
          fontSize: 48,
          color: COLOR_ACCENT,
          margin: 0,
          textTransform: "uppercase",
          letterSpacing: 4,
        }}
      >
        WILLPOWER
      </p>

      {/* Tank shell */}
      <div
        style={{
          width: 180,
          height: 340,
          border: `6px solid ${fillColor}`,
          borderRadius: 24,
          position: "relative",
          overflow: "hidden",
          background: "#111",
          boxShadow: `0 0 30px ${fillColor}40`,
        }}
      >
        {/* Fill */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: `${fillLevel * 100}%`,
            background: `linear-gradient(to top, ${fillColor}CC, ${fillColor}44)`,
            transition: "none",
          }}
        />
        {/* Bubbles */}
        {[0.2, 0.5, 0.75].map((x, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              bottom: `${(fillLevel * 100 * x) % 100}%`,
              left: `${x * 60 + 20}%`,
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: `${fillColor}88`,
            }}
          />
        ))}
        {/* Percentage text */}
        <p
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            fontFamily: FONT_FAMILY,
            fontWeight: 900,
            fontSize: 52,
            color: COLOR_WHITE,
            margin: 0,
            zIndex: 1,
          }}
        >
          {Math.round(fillLevel * 100)}%
        </p>
      </div>

      {/* Nozzle */}
      <div
        style={{
          width: 60,
          height: 24,
          background: fillColor,
          borderRadius: 6,
          opacity: 0.8,
        }}
      />
    </div>
  );
};

// ─── Shatter particles ────────────────────────────────────────────────────────
const ShatterParticles: React.FC<{ progress: number }> = ({ progress }) => {
  const particles = Array.from({ length: 12 }, (_, i) => ({
    angle: (i / 12) * 360,
    dist: interpolate(progress, [0, 1], [0, 280 + i * 15], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    size: 8 + (i % 4) * 6,
    opacity: interpolate(progress, [0, 0.6, 1], [0, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  }));

  return (
    <div style={{ position: "absolute", top: "35%", left: "50%" }}>
      {particles.map((p, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: p.size,
            height: p.size,
            background: COLOR_ACCENT,
            borderRadius: 3,
            opacity: p.opacity,
            transform: `rotate(${p.angle}deg) translateY(-${p.dist}px)`,
            boxShadow: `0 0 8px ${COLOR_ACCENT}`,
          }}
        />
      ))}
    </div>
  );
};

// ─── Replacement icon card ────────────────────────────────────────────────────
interface IconCardProps {
  emoji: string;
  title: string;
  desc: string;
  progress: number;
  delay: number;
}

const IconCard: React.FC<IconCardProps> = ({ emoji, title, desc, progress }) => {
  const scale = interpolate(progress, [0, 1], [0.3, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(progress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        transform: `scale(${scale})`,
        opacity,
        background: "#111",
        border: `2px solid ${COLOR_ACCENT}`,
        borderRadius: 20,
        padding: "24px 32px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 12,
        flex: 1,
        boxShadow: `0 0 20px ${COLOR_ACCENT}30`,
      }}
    >
      <div style={{ fontSize: 64 }}>{emoji}</div>
      <p
        style={{
          fontFamily: FONT_FAMILY,
          fontWeight: 900,
          fontSize: 26,
          color: COLOR_ACCENT,
          margin: 0,
          textAlign: "center",
          textTransform: "uppercase",
        }}
      >
        {title}
      </p>
      <p
        style={{
          fontFamily: FONT_FAMILY,
          fontSize: 22,
          color: COLOR_WHITE,
          margin: 0,
          textAlign: "center",
          opacity: 0.8,
        }}
      >
        {desc}
      </p>
    </div>
  );
};

// ─── Main component ───────────────────────────────────────────────────────────
export const Scene4KillWillpower: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Tank entrance
  const tankIn = spring({ frame: frame - S4_TANK_IN, fps, config: SPRING_SOFT });
  const tankOpacity = interpolate(tankIn, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Drain level
  const fillLevel = interpolate(
    frame,
    [S4_TANK_IN, S4_TANK_DRAIN_END],
    [1.0, 0.04],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Shatter
  const shatterProgress = spring({
    frame: frame - S4_SHATTER,
    fps,
    config: { damping: 6, stiffness: 600, mass: 0.3 },
  });
  const tankVisible = interpolate(shatterProgress, [0, 0.4, 1], [1, 0.8, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Icons
  const icon1 = spring({ frame: frame - S4_ICON1, fps, config: SPRING_CONFIG });
  const icon2 = spring({ frame: frame - S4_ICON2, fps, config: SPRING_CONFIG });
  const icon3 = spring({ frame: frame - S4_ICON3, fps, config: SPRING_CONFIG });

  // Subtitle
  const subProgress = spring({ frame: frame - S4_SUBTITLE, fps, config: SPRING_SOFT });
  const subY = interpolate(subProgress, [0, 1], [60, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subOpacity = interpolate(subProgress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const showIcons = frame >= S4_ICON1;

  return (
    <div style={{ ...FULL_FRAME, padding: "60px 60px", gap: 0 }}>
      {/* Tank + shatter phase */}
      {frame < S4_ICON1 && (
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            flex: 1,
            justifyContent: "center",
          }}
        >
          <FuelTank
            fillLevel={fillLevel}
            opacity={tankOpacity * tankVisible}
            shatter={shatterProgress}
          />
          {shatterProgress > 0.1 && (
            <ShatterParticles progress={shatterProgress} />
          )}
        </div>
      )}

      {/* Replacement icons */}
      {showIcons && (
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: 24,
            width: "100%",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              gap: 20,
              width: "100%",
              justifyContent: "center",
            }}
          >
            <IconCard
              emoji="🪜"
              title="Make it tiny"
              desc="Shrink the step until resistance disappears"
              progress={icon1}
              delay={0}
            />
            <IconCard
              emoji="🏠"
              title="Design the env"
              desc="Remove friction, add cues"
              progress={icon2}
              delay={0}
            />
          </div>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <IconCard
              emoji="🪞"
              title="Become the identity"
              desc='"I am someone who trains"'
              progress={icon3}
              delay={0}
            />
          </div>
        </div>
      )}

      {/* Subtitle */}
      <div
        style={{
          transform: `translateY(${subY}px)`,
          opacity: subOpacity,
          padding: "24px 48px",
          textAlign: "center",
          background: "rgba(0,0,0,0.6)",
          borderRadius: 20,
          marginTop: 24,
        }}
      >
        <p style={{ ...TEXT_SUBTITLE, margin: 0, fontSize: 36 }}>
          Willpower isn't a tank you run dry.{" "}
          <span style={{ color: COLOR_ACCENT }}>
            You make the next step so small your brain barely notices it's
            working.
          </span>
        </p>
      </div>
    </div>
  );
};
