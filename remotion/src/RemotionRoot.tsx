import React from "react";
import { Composition } from "remotion";
import { WeightLossExplainer } from "./Root";
import {
  COMP_WIDTH,
  COMP_HEIGHT,
  COMP_FPS,
  COMP_DURATION,
} from "./constants";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="WeightLossExplainer"
      component={WeightLossExplainer}
      durationInFrames={COMP_DURATION}
      fps={COMP_FPS}
      width={COMP_WIDTH}
      height={COMP_HEIGHT}
    />
  );
};
