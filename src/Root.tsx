import React from "react";
import { Composition } from "remotion";
import { script } from "./config";
import { TOTAL_FRAMES } from "./timeline";
import { Video, VideoProps } from "./Video";

export const RemotionRoot: React.FC = () => (
  <>
    {/* Durée calculée automatiquement depuis config/script.json */}
    <Composition
      id="TikTokVideo"
      component={Video as React.FC<VideoProps>}
      durationInFrames={TOTAL_FRAMES}
      fps={script.video.fps}
      width={script.video.width}
      height={script.video.height}
      defaultProps={{ showSafeZones: false } as VideoProps}
    />
  </>
);
