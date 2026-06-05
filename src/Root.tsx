import React from "react";
import { Composition } from "remotion";
import { HaitianCreoleVideo } from "./remotion/videos/haitian-creole-not-broken-french/HaitianCreoleVideo";
import {
  DURATION_IN_FRAMES,
  FPS,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
} from "./remotion/videos/haitian-creole-not-broken-french/timing";
import { GoogleTranslateVideo } from "./remotion/videos/google-translate-haitian-creole/GoogleTranslateVideo";
import {
  DURATION_IN_FRAMES as GT_DURATION_IN_FRAMES,
  FPS as GT_FPS,
  VIDEO_HEIGHT as GT_VIDEO_HEIGHT,
  VIDEO_WIDTH as GT_VIDEO_WIDTH,
} from "./remotion/videos/google-translate-haitian-creole/timing";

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
      <Composition
        id="GoogleTranslateHaitianCreole"
        component={GoogleTranslateVideo}
        durationInFrames={GT_DURATION_IN_FRAMES}
        fps={GT_FPS}
        width={GT_VIDEO_WIDTH}
        height={GT_VIDEO_HEIGHT}
        defaultProps={{}}
      />
    </>
  );
};
