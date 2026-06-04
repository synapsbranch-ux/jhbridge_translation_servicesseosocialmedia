import React from "react";
import { Composition } from "remotion";
import { HaitianCreoleVideo } from "./remotion/videos/haitian-creole-not-broken-french/HaitianCreoleVideo";
import { DURATION_IN_FRAMES, FPS, VIDEO_HEIGHT, VIDEO_WIDTH } from "./remotion/videos/haitian-creole-not-broken-french/timing";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="HaitianCreoleNotBrokenFrench"
        component={HaitianCreoleVideo}
        durationInFrames={DURATION_IN_FRAMES}
        fps={FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
        defaultProps={{}}
      />
    </>
  );
};
