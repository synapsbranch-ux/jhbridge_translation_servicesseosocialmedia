import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SFX } from "../timing";

const A = (name: string) => staticFile(`audio/showcase/${name}`);

/** One SFX hit at an absolute frame. */
const Sfx: React.FC<{ file: string; at: number; dur?: number; volume?: number }> = ({
  file,
  at,
  dur = 24,
  volume = 0.45,
}) => (
  <Sequence from={at} durationInFrames={dur}>
    <Audio src={A(file)} volume={volume} />
  </Sequence>
);

type Cue = { frames: readonly number[]; file: string; dur: number; volume: number };

/**
 * SoundLayer — procedural premium music bed + subtle SFX, each cued to a major
 * motion beat. Rendered at composition root so frames here are global.
 */
export const SoundLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const musicVol =
    interpolate(frame, [0, 18], [0, 0.82], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) *
    interpolate(frame, [durationInFrames - 60, durationInFrames - 6], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  const cues: Cue[] = [
    { frames: SFX.digitalPulse, file: "sfx-pulse.wav", dur: 26, volume: 0.5 },
    { frames: SFX.shimmer, file: "sfx-shimmer.wav", dur: 40, volume: 0.4 },
    { frames: SFX.whoosh, file: "sfx-whoosh.wav", dur: 22, volume: 0.34 },
    { frames: SFX.dragWhoosh, file: "sfx-whoosh.wav", dur: 18, volume: 0.3 },
    { frames: SFX.magneticSnap, file: "sfx-snap.wav", dur: 22, volume: 0.55 },
    { frames: SFX.softImpact, file: "sfx-impact.wav", dur: 26, volume: 0.5 },
    { frames: SFX.clicks, file: "sfx-pop.wav", dur: 10, volume: 0.28 },
    { frames: SFX.uploadTick, file: "sfx-uploadtick.wav", dur: 16, volume: 0.5 },
    { frames: SFX.glassClick, file: "sfx-click.wav", dur: 14, volume: 0.45 },
    { frames: SFX.calendarPop, file: "sfx-pop.wav", dur: 12, volume: 0.5 },
    { frames: SFX.successChime, file: "sfx-success.wav", dur: 34, volume: 0.45 },
    { frames: SFX.ticks, file: "sfx-tick.wav", dur: 10, volume: 0.42 },
    { frames: SFX.lockChime, file: "sfx-lock.wav", dur: 30, volume: 0.5 },
    { frames: SFX.networkPulse, file: "sfx-pulse.wav", dur: 18, volume: 0.3 },
    { frames: SFX.finalHit, file: "sfx-finalhit.wav", dur: 46, volume: 0.6 },
  ];

  return (
    <>
      <Audio src={A("music.wav")} volume={musicVol} />
      {cues.map((c, ci) =>
        c.frames.map((at, i) => (
          <Sfx key={`${ci}-${i}`} file={c.file} at={at} dur={c.dur} volume={c.volume} />
        )),
      )}
    </>
  );
};
