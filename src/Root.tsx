import React from "react";
import { Composition } from "remotion";
import { HaitianCreoleVideo } from "./remotion/videos/haitian-creole-not-broken-french/HaitianCreoleVideo";
import { DURATION_IN_FRAMES, FPS, VIDEO_HEIGHT, VIDEO_WIDTH } from "./remotion/videos/haitian-creole-not-broken-french/timing";
import { JHBridgeShowcaseAd } from "./remotion/videos/jhbridge-dashboard-showcase/JHBridgeShowcaseAd";
import {
  DURATION_IN_FRAMES as SHOWCASE_DURATION,
  FPS as SHOWCASE_FPS,
  VIDEO_HEIGHT as SHOWCASE_HEIGHT,
  VIDEO_WIDTH as SHOWCASE_WIDTH,
} from "./remotion/videos/jhbridge-dashboard-showcase/timing";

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
        id="JHBridgeDashboardShowcaseAd"
        component={JHBridgeShowcaseAd}
        durationInFrames={SHOWCASE_DURATION}
        fps={SHOWCASE_FPS}
        width={SHOWCASE_WIDTH}
        height={SHOWCASE_HEIGHT}
        defaultProps={{}}
      />
    </>
  );
};
