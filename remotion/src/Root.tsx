/**
 * Root composition — sequences all 6 scenes + audio.
 *
 * AUDIO SETUP:
 *   1. Drop music.mp3  → remotion/public/music.mp3
 *   2. Drop vo.mp3     → remotion/public/vo.mp3
 *   Both files are Git-ignored placeholders; add real assets before rendering.
 *
 * AUDIO BEHAVIOUR:
 *   Music: full volume frames 0–90, abruptly muted at 90, swells back at 1800.
 *   VO:    full volume the entire composition (sync to script in vo.mp3).
 */
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import {
  COMP_WIDTH,
  COMP_HEIGHT,
  COMP_FPS,
  COMP_DURATION,
  S1_START,
  S1_END,
  S2_START,
  S2_END,
  S3_START,
  S3_END,
  S4_START,
  S4_END,
  S5_START,
  S5_END,
  S6_START,
  S6_END,
  MUSIC_FULL_END,
  MUSIC_SWELL_START,
} from "./constants";
import { COLOR_BG } from "./styles";

import { Scene1ColdOpen } from "./scenes/Scene1ColdOpen";
import { Scene2FakeOut } from "./scenes/Scene2FakeOut";
import { Scene3RealMechanism } from "./scenes/Scene3RealMechanism";
import { Scene4KillWillpower } from "./scenes/Scene4KillWillpower";
import { Scene5WorkWithBiology } from "./scenes/Scene5WorkWithBiology";
import { Scene6IdentityPunchline } from "./scenes/Scene6IdentityPunchline";
import { SceneTransition } from "./components/SceneTransition";

// ─── Music volume envelope ────────────────────────────────────────────────────
const MusicAudio: React.FC = () => {
  const frame = useCurrentFrame();

  // TODO: Replace "music.mp3" with your actual music file path under /public
  // Full volume until MUSIC_FULL_END, silent until MUSIC_SWELL_START, swell back.
  const volume = (f: number) => {
    if (f < MUSIC_FULL_END) return 1;
    if (f < MUSIC_SWELL_START) return 0;
    // Swell from 0 → 1 over 60 frames (2 seconds)
    return interpolate(f, [MUSIC_SWELL_START, MUSIC_SWELL_START + 60], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  };

  return (
    // TODO: Drop music.mp3 into remotion/public/ and it will be picked up here.
    <Audio src={`${process.env.PUBLIC_DIR ?? ""}/music.mp3`} volume={volume} />
  );
};

// ─── VO audio (full volume throughout) ───────────────────────────────────────
const VOAudio: React.FC = () => {
  // TODO: Drop vo.mp3 into remotion/public/ — VO runs at full 1.0 volume.
  return <Audio src={`${process.env.PUBLIC_DIR ?? ""}/vo.mp3`} volume={1} />;
};

// ─── Main video composition ───────────────────────────────────────────────────
export const WeightLossExplainer: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: COLOR_BG }}>
      {/* ── Audio tracks ── */}
      {/* Uncomment these lines once you've added real audio files to remotion/public/ */}
      {/* <MusicAudio /> */}
      {/* <VOAudio /> */}

      {/* ── Scene 1: Cold Open ── */}
      <Sequence from={S1_START} durationInFrames={S1_END - S1_START + 15}>
        <Scene1ColdOpen />
      </Sequence>

      {/* ── Scene 2: Fake-Out ── */}
      <Sequence from={S2_START} durationInFrames={S2_END - S2_START}>
        <Scene2FakeOut />
      </Sequence>

      {/* ── Scene 3: Real Mechanism ── */}
      <Sequence from={S3_START} durationInFrames={S3_END - S3_START}>
        <Scene3RealMechanism />
      </Sequence>

      {/* ── Scene 4: Kill Willpower ── */}
      <Sequence from={S4_START} durationInFrames={S4_END - S4_START}>
        <Scene4KillWillpower />
      </Sequence>

      {/* ── Scene 5: Work With Biology ── */}
      <Sequence from={S5_START} durationInFrames={S5_END - S5_START}>
        <Scene5WorkWithBiology />
      </Sequence>

      {/* ── Scene 6: Identity Punchline ── */}
      <Sequence from={S6_START} durationInFrames={S6_END - S6_START}>
        <Scene6IdentityPunchline />
      </Sequence>

      {/* ── Punchy transitions at each scene boundary ── */}
      {/* Scene 1 → 2: Flash (matches the hard cut) */}
      <SceneTransition startFrame={S1_END - 2} durationFrames={6} type="flash" />

      {/* Scene 2 → 3: Wipe */}
      <SceneTransition startFrame={S2_END - 4} durationFrames={10} type="wipe" />

      {/* Scene 3 → 4: Slam */}
      <SceneTransition startFrame={S3_END - 4} durationFrames={10} type="slam" />

      {/* Scene 4 → 5: Flash */}
      <SceneTransition startFrame={S4_END - 4} durationFrames={8} type="flash" />

      {/* Scene 5 → 6: Wipe */}
      <SceneTransition startFrame={S5_END - 4} durationFrames={10} type="wipe" />
    </AbsoluteFill>
  );
};
