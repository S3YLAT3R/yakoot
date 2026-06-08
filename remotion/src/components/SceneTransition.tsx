/**
 * Punchy scene transition overlay.
 * Render at scene boundaries for a quick flash/wipe effect.
 */
import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { COLOR_ACCENT, COLOR_BG } from "../styles";

interface SceneTransitionProps {
  startFrame: number;
  durationFrames?: number;
  type?: "flash" | "wipe" | "slam";
}

export const SceneTransition: React.FC<SceneTransitionProps> = ({
  startFrame,
  durationFrames = 8,
  type = "flash",
}) => {
  const frame = useCurrentFrame();
  const local = frame - startFrame;

  if (local < 0 || local >= durationFrames) return null;

  const progress = local / durationFrames;

  if (type === "flash") {
    const opacity = interpolate(progress, [0, 0.3, 1], [1, 0.6, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: COLOR_ACCENT,
          opacity,
          pointerEvents: "none",
          zIndex: 100,
        }}
      />
    );
  }

  if (type === "wipe") {
    const width = interpolate(progress, [0, 0.5, 1], [0, 1080, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width,
          height: "100%",
          background: COLOR_ACCENT,
          pointerEvents: "none",
          zIndex: 100,
        }}
      />
    );
  }

  if (type === "slam") {
    const scaleY = interpolate(progress, [0, 0.4, 1], [0, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: COLOR_BG,
          transform: `scaleY(${scaleY})`,
          pointerEvents: "none",
          zIndex: 100,
        }}
      />
    );
  }

  return null;
};
