import React from "react";
import { useCurrentFrame, spring, interpolate, useVideoConfig } from "remotion";
import type { CSSProperties } from "react";
import { SPRING_CONFIG } from "../constants";

interface AnimatedTextProps {
  children: React.ReactNode;
  startFrame: number;
  exitFrame?: number;
  style?: CSSProperties;
  delay?: number;
}

export const AnimatedText: React.FC<AnimatedTextProps> = ({
  children,
  startFrame,
  exitFrame,
  style,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = frame - startFrame - delay;

  const enterProgress = spring({
    frame: localFrame,
    fps,
    config: SPRING_CONFIG,
  });

  let exitProgress = 0;
  if (exitFrame !== undefined) {
    const exitLocal = frame - exitFrame;
    exitProgress = spring({
      frame: exitLocal,
      fps,
      config: SPRING_CONFIG,
    });
  }

  const scale = interpolate(enterProgress, [0, 1], [0.6, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const opacity = interpolate(enterProgress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }) * interpolate(exitProgress, [0, 1], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const translateY = interpolate(enterProgress, [0, 1], [40, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        transform: `scale(${scale}) translateY(${translateY}px)`,
        opacity,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// Snap-in (no spring – instant appear on a hard cut)
interface SnapTextProps {
  children: React.ReactNode;
  startFrame: number;
  style?: CSSProperties;
}

export const SnapText: React.FC<SnapTextProps> = ({ children, startFrame, style }) => {
  const frame = useCurrentFrame();
  if (frame < startFrame) return null;
  return <div style={style}>{children}</div>;
};
