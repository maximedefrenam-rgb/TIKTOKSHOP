import React from 'react';
import {Composition} from 'remotion';
import {BRAND} from './brand';
import {ShopVideo, durationFrames} from './templates/ShopVideo';
import {StudioVideo} from './studio/StudioVideo';
import {VIDEOS} from '../videos';
import {VIDEOS3D} from '../videos3d';
import {Video3D, durationFrames3D} from './three/Video3D';
import {VideoMix, durationFramesMix} from './mix/VideoMix';
import {VIDEOSMIX} from '../videosmix';
import {ProfilePic} from './ProfilePic';

export const RemotionRoot: React.FC = () => (
  <>
    {VIDEOS.map((cfg) => (
      <Composition
        key={cfg.id}
        id={cfg.id}
        component={ShopVideo}
        durationInFrames={durationFrames(cfg)}
        fps={BRAND.video.fps}
        width={BRAND.video.width}
        height={BRAND.video.height}
        defaultProps={{config: cfg}}
      />
    ))}
    {/* moteur studio : même config, réalisation retravaillée (composition « <id>-studio ») */}
    {VIDEOS.map((cfg) => (
      <Composition
        key={cfg.id + '-studio'}
        id={cfg.id + '-studio'}
        component={StudioVideo}
        durationInFrames={durationFrames(cfg)}
        fps={BRAND.video.fps}
        width={BRAND.video.width}
        height={BRAND.video.height}
        defaultProps={{config: cfg}}
      />
    ))}
    {/* style « turbo » (15/12) : moteur studio + fond plein écran animé, jump cuts, produit en 3D (composition « <id>-turbo ») */}
    {VIDEOS.map((cfg) => (
      <Composition
        key={cfg.id + '-turbo'}
        id={cfg.id + '-turbo'}
        component={StudioVideo}
        durationInFrames={durationFrames(cfg)}
        fps={BRAND.video.fps}
        width={BRAND.video.width}
        height={BRAND.video.height}
        defaultProps={{config: cfg, turbo: true}}
      />
    ))}
    {VIDEOS3D.map((cfg) => (
      <Composition key={cfg.id} id={cfg.id} component={Video3D} durationInFrames={durationFrames3D(cfg)} fps={30}
        width={1080} height={1920} defaultProps={{config: cfg}} />
    ))}
    {VIDEOSMIX.map((cfg) => (
      <Composition key={cfg.id} id={cfg.id} component={VideoMix} durationInFrames={durationFramesMix(cfg)} fps={30}
        width={1080} height={1920} defaultProps={{config: cfg}} />
    ))}
    <Composition id="pdp" component={ProfilePic} durationInFrames={60} fps={30} width={1080} height={1080}
      defaultProps={{action: 'present' as const, bg: 'dark' as const}} />
  </>
);
