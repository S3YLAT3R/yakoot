/**
 * Scene 3 – THE REAL MECHANISM (frames 360–900)
 *
 * Animated brain diagram:
 *  - Prefrontal cortex (front) → "EFFORT — runs new actions, gets tired"
 *  - Basal ganglia (center) → "AUTOPILOT — runs habits, never tires"
 *  - Glowing pathway transfers control front→center.
 *  - Small repeat-action icon loops to show habit formation.
 */
import React from "react";
import {
  useCurrentFrame,
  spring,
  interpolate,
  useVideoConfig,
} from "remotion";
import {
  S3_START,
  S3_BRAIN_IN,
  S3_PREFRONTAL_LABEL,
  S3_BASAL_LABEL,
  S3_PATHWAY_ANIM,
  S3_SUBTITLE,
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

// ─── SVG Brain silhouette (simplified CSS-drawn version) ──────────────────────
const BrainSVG: React.FC<{
  prefrontalGlow: number;
  basalGlow: number;
  pathwayProgress: number;
}> = ({ prefrontalGlow, basalGlow, pathwayProgress }) => {
  const pathwayLen = interpolate(pathwayProgress, [0, 1], [0, 280], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <svg
      width="700"
      height="560"
      viewBox="0 0 700 560"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Glow filter */}
      <defs>
        <filter id="glow-red">
          <feGaussianBlur stdDeviation="12" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="glow-blue">
          <feGaussianBlur stdDeviation="12" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        {/* Pathway gradient */}
        <linearGradient id="pathGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#4D79FF" stopOpacity="1" />
          <stop offset="100%" stopColor={COLOR_ACCENT} stopOpacity="1" />
        </linearGradient>
      </defs>

      {/* Brain outline – two lobes */}
      {/* Left lobe */}
      <ellipse
        cx="310"
        cy="260"
        rx="230"
        ry="200"
        fill="#1E1E2E"
        stroke="#333"
        strokeWidth="3"
      />
      {/* Right lobe */}
      <ellipse
        cx="420"
        cy="275"
        rx="200"
        ry="185"
        fill="#1E1E2E"
        stroke="#333"
        strokeWidth="3"
      />
      {/* Brain stem */}
      <rect
        x="315"
        y="420"
        width="80"
        height="90"
        rx="16"
        fill="#1A1A2E"
        stroke="#333"
        strokeWidth="2"
      />
      {/* Corpus callosum divider */}
      <path
        d="M 330 280 Q 360 230 400 280"
        stroke="#333"
        strokeWidth="3"
        fill="none"
      />

      {/* ── Prefrontal cortex highlight (front-left) ── */}
      <ellipse
        cx="185"
        cy="235"
        rx="110"
        ry="90"
        fill={`rgba(255,77,46,${0.15 + prefrontalGlow * 0.55})`}
        stroke={COLOR_ACCENT}
        strokeWidth={2 + prefrontalGlow * 4}
        filter={prefrontalGlow > 0.1 ? "url(#glow-red)" : undefined}
      />
      <text
        x="185"
        y="232"
        textAnchor="middle"
        fill={COLOR_ACCENT}
        fontFamily={FONT_FAMILY}
        fontWeight="900"
        fontSize="22"
        opacity={prefrontalGlow}
      >
        PFC
      </text>

      {/* ── Basal ganglia highlight (deep center) ── */}
      <ellipse
        cx="365"
        cy="295"
        rx="75"
        ry="65"
        fill={`rgba(77,121,255,${0.15 + basalGlow * 0.55})`}
        stroke="#4D79FF"
        strokeWidth={2 + basalGlow * 4}
        filter={basalGlow > 0.1 ? "url(#glow-blue)" : undefined}
      />
      <text
        x="365"
        y="292"
        textAnchor="middle"
        fill="#4D79FF"
        fontFamily={FONT_FAMILY}
        fontWeight="900"
        fontSize="20"
        opacity={basalGlow}
      >
        BG
      </text>

      {/* ── Control-transfer pathway ── */}
      <line
        x1="185"
        y1="240"
        x2={185 + pathwayLen}
        y2={240 + pathwayLen * 0.18}
        stroke="url(#pathGrad)"
        strokeWidth="8"
        strokeLinecap="round"
        opacity={pathwayProgress}
      />
      {/* Animated arrow head at end of pathway */}
      {pathwayProgress > 0.5 && (
        <polygon
          points={`${185 + pathwayLen},${240 + pathwayLen * 0.18} ${185 + pathwayLen - 24},${240 + pathwayLen * 0.18 - 16} ${185 + pathwayLen - 24},${240 + pathwayLen * 0.18 + 16}`}
          fill={COLOR_ACCENT}
          opacity={interpolate(pathwayProgress, [0.5, 1], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
        />
      )}
    </svg>
  );
};

// ─── Label cards ──────────────────────────────────────────────────────────────
interface LabelCardProps {
  title: string;
  subtitle: string;
  color: string;
  progress: number;
  side: "left" | "right";
}

const LabelCard: React.FC<LabelCardProps> = ({
  title,
  subtitle,
  color,
  progress,
  side,
}) => {
  const x = interpolate(progress, [0, 1], [side === "left" ? -120 : 120, 0], {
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
        transform: `translateX(${x}px)`,
        opacity,
        background: "#111",
        border: `2px solid ${color}`,
        borderRadius: 16,
        padding: "20px 28px",
        maxWidth: 420,
        boxShadow: `0 0 24px ${color}40`,
      }}
    >
      <p
        style={{
          fontFamily: FONT_FAMILY,
          fontWeight: 900,
          fontSize: 32,
          color,
          margin: "0 0 8px 0",
          textTransform: "uppercase",
          letterSpacing: 1,
        }}
      >
        {title}
      </p>
      <p
        style={{
          fontFamily: FONT_FAMILY,
          fontSize: 26,
          color: COLOR_WHITE,
          margin: 0,
          opacity: 0.85,
        }}
      >
        {subtitle}
      </p>
    </div>
  );
};

// ─── Habit icon loop ──────────────────────────────────────────────────────────
const HabitLoop: React.FC<{ opacity: number; frame: number }> = ({
  opacity,
  frame,
}) => {
  const spin = (frame * 4) % 360;
  return (
    <div
      style={{
        opacity,
        width: 90,
        height: 90,
        borderRadius: "50%",
        border: `5px solid ${COLOR_ACCENT}`,
        borderTopColor: "transparent",
        transform: `rotate(${spin}deg)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 36,
        position: "relative",
      }}
    >
      <span style={{ transform: `rotate(${-spin}deg)` }}>🔁</span>
    </div>
  );
};

// ─── Main component ───────────────────────────────────────────────────────────
export const Scene3RealMechanism: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Brain entrance
  const brainIn = spring({ frame: frame - S3_BRAIN_IN, fps, config: SPRING_SOFT });
  const brainScale = interpolate(brainIn, [0, 1], [0.4, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const brainOpacity = interpolate(brainIn, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Prefrontal glow
  const pfcProgress = spring({
    frame: frame - S3_PREFRONTAL_LABEL,
    fps,
    config: SPRING_CONFIG,
  });

  // Basal glow
  const bgProgress = spring({
    frame: frame - S3_BASAL_LABEL,
    fps,
    config: SPRING_CONFIG,
  });

  // Pathway animation
  const pathProgress = spring({
    frame: frame - S3_PATHWAY_ANIM,
    fps,
    config: { damping: 20, stiffness: 80, mass: 1 },
  });

  // Habit loop visible after pathway starts
  const habitOpacity = interpolate(
    frame,
    [S3_PATHWAY_ANIM + 30, S3_PATHWAY_ANIM + 60],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Subtitle
  const subtitleProgress = spring({
    frame: frame - S3_SUBTITLE,
    fps,
    config: SPRING_SOFT,
  });
  const subtitleY = interpolate(subtitleProgress, [0, 1], [60, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subtitleOpacity = interpolate(subtitleProgress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ ...FULL_FRAME, gap: 0, padding: "80px 60px" }}>
      {/* Brain diagram */}
      <div
        style={{
          transform: `scale(${brainScale})`,
          opacity: brainOpacity,
          marginBottom: 24,
        }}
      >
        <BrainSVG
          prefrontalGlow={pfcProgress}
          basalGlow={bgProgress}
          pathwayProgress={pathProgress}
        />
      </div>

      {/* Label cards row */}
      <div
        style={{
          display: "flex",
          gap: 28,
          marginBottom: 36,
          flexWrap: "wrap",
          justifyContent: "center",
          padding: "0 20px",
        }}
      >
        <LabelCard
          title="EFFORT"
          subtitle="Runs new actions, gets tired"
          color={COLOR_ACCENT}
          progress={pfcProgress}
          side="left"
        />
        <LabelCard
          title="AUTOPILOT"
          subtitle="Runs habits, never tires"
          color="#4D79FF"
          progress={bgProgress}
          side="right"
        />
      </div>

      {/* Habit loop icon */}
      <div style={{ marginBottom: 32 }}>
        <HabitLoop opacity={habitOpacity} frame={frame - S3_PATHWAY_ANIM} />
      </div>

      {/* Subtitle */}
      <div
        style={{
          transform: `translateY(${subtitleY}px)`,
          opacity: subtitleOpacity,
          padding: "28px 48px",
          textAlign: "center",
          background: "rgba(0,0,0,0.6)",
          borderRadius: 20,
        }}
      >
        <p style={{ ...TEXT_SUBTITLE, margin: 0, fontSize: 36 }}>
          Every time you repeat something small, your brain hands the wheel from
          the part that{" "}
          <span style={{ color: COLOR_ACCENT }}>fights</span> to the part that
          just <span style={{ color: "#4D79FF" }}>does</span>.<br />
          <br />
          That's not motivation. That's{" "}
          <span style={{ color: COLOR_ACCENT }}>wiring.</span>
        </p>
      </div>
    </div>
  );
};
