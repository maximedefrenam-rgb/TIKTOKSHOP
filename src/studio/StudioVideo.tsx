import React from 'react';
import {AbsoluteFill, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {noise2D} from '@remotion/noise';
import {BRAND} from '../brand';
import {MotionBoost} from '../components/Camera';
import {ProductLift} from '../components/Product';
import {Character} from '../components/Character';
import {AudioLayer} from '../components/AudioLayer';
import {
  HookScene, PriceScene, MythScene, CutawayScene, CompareScene, BenefitScene, CtaScene, productCx,
} from '../components/Scenes';
import {DosesScene, MuscleScene, PowerScene, FlavorsScene, DealScene, UsageScene, BeforeAfterScene, ReviewsScene, PhotoScene} from '../components/Scenes2';
import {s2f} from '../lib/anim';
import type {Scene, VideoConfig} from '../types';
import {AccentCtx, CameraCtx, HeroSrcCtx, SceneStyleCtx, StudioEngine, type SceneStyle} from './context';
import {Hero, OWN_PRODUCT, heroCenter} from './Hero';
import {Backdrop, backdropsOf, type BackdropKind} from './Backdrop';
import {UsageProp} from './Props';
import {Vignettes} from './Vignettes';
import {KitCtx, resolveKit, useKit} from './brandkit';
import {Shockwave, Flash} from './Fx';
import {StageBack, StageFront, Depth} from './Stage';
import {EASE, SPRINGS, STUDIO, mix, onAccent, rgba, type StudioTransition} from './theme';
import {beatsOf, camAt, enterFX, exitFX, globalCam, kickCurve, transitionsOf, W, H} from './rig';
import {buildStudioSfx} from './sfx';
import {ProductRain, TurboCam, TurboCtx, TurboFront, TurboStage} from './turbo';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const renderScene = (scene: Scene, cfg: VideoConfig, offset: number) => {
  switch (scene.kind) {
    case 'hook': return <HookScene scene={scene} cfg={cfg} offset={offset} />;
    case 'price': return <PriceScene scene={scene} cfg={cfg} offset={offset} />;
    case 'myth': return <MythScene scene={scene} cfg={cfg} offset={offset} />;
    case 'cutaway': return <CutawayScene scene={scene} cfg={cfg} offset={offset} />;
    case 'compare': return <CompareScene scene={scene} cfg={cfg} offset={offset} />;
    case 'benefit': return <BenefitScene scene={scene} cfg={cfg} offset={offset} />;
    case 'cta': return <CtaScene scene={scene} cfg={cfg} offset={offset} />;
    case 'doses': return <DosesScene scene={scene} cfg={cfg} offset={offset} />;
    case 'muscle': return <MuscleScene scene={scene} cfg={cfg} offset={offset} />;
    case 'power': return <PowerScene scene={scene} cfg={cfg} offset={offset} />;
    case 'flavors': return <FlavorsScene scene={scene} cfg={cfg} offset={offset} />;
    case 'deal': return <DealScene scene={scene} cfg={cfg} offset={offset} />;
    case 'usage': return <UsageScene scene={scene} cfg={cfg} offset={offset} />;
    case 'beforeAfter': return <BeforeAfterScene scene={scene} cfg={cfg} offset={offset} />;
    case 'reviews': return <ReviewsScene scene={scene} cfg={cfg} offset={offset} />;
    case 'photo': return <PhotoScene scene={scene} cfg={cfg} offset={offset} />;
  }
};

/** Mise en page par plan : les plans « argument » alternent titre centré et titre en drapeau à gauche. */
const styleOf = (scenes: Scene[], i: number): SceneStyle => {
  const s = scenes[i];
  const heroManaged = !OWN_PRODUCT.includes(s.kind);
  if (s.kind !== 'benefit') return {align: 'center', index: i, heroManaged};
  const n = scenes.slice(0, i).filter((x) => x.kind === 'benefit').length;
  return {align: n % 2 === 0 ? 'left' : 'center', index: i, heroManaged};
};

/** Point focal (produit) d'une scène, pour l'ouverture en iris et la lumière du décor. */
const focusOf = (cfg: VideoConfig, s: Scene): [number, number] => [productCx(cfg, s), 1150];

/**
 * Modèle « studio » : mêmes configs que ShopVideo, réalisation plus travaillée
 * (caméra virtuelle, décor en profondeur, transitions variées, typographie animée, sound design).
 */
export const StudioVideo: React.FC<{config: VideoConfig; turbo?: boolean}> = ({config: raw, turbo = false}) => {
  // kit de marque : couleur principale, mascotte, etc. (sans kit = rendu par défaut)
  const kit = React.useMemo(() => resolveKit(raw.brandKit, raw.accent), [raw]);
  const cfg = React.useMemo<VideoConfig>(() => ({...raw, accent: kit.primary, character: kit.mascot ? raw.character : undefined}), [raw, kit]);
  const {durationInFrames} = useVideoConfig();
  const frame = useCurrentFrame();
  const T = STUDIO.transition.frames;
  const half = Math.floor(T / 2);
  const trans = React.useMemo(() => transitionsOf(cfg.scenes), [cfg]);
  const backs = React.useMemo(() => backdropsOf(cfg.scenes, kit.backdrops), [cfg, kit]);
  const cam = globalCam(cfg, frame);
  // le décor suit le produit de la scène en cours
  let cur = 0;
  cfg.scenes.forEach((s, k) => { if (s2f(s.from) <= frame) cur = k; });
  const focusX = focusOf(cfg, cfg.scenes[cur])[0];
  const sfx = React.useMemo(() => buildStudioSfx(cfg, trans), [cfg, trans]);

  return (
    <TurboCtx.Provider value={turbo}>
    <KitCtx.Provider value={kit}>
    <StudioEngine.Provider value>
    <AccentCtx.Provider value={cfg.accent}>
    <HeroSrcCtx.Provider value={cfg.productImage}>
    <MotionBoost.Provider value={cfg.motion ?? 1}>
    <ProductLift.Provider value={cfg.priceTag ? 75 : 0}>
    <CameraCtx.Provider value={cam}>
    <AbsoluteFill style={{backgroundColor: kit.colors.background, overflow: 'hidden'}}>
      {turbo ? <TurboStage cfg={cfg} focusX={focusX} /> : <StageBack accent={cfg.accent} focusX={focusX} />}
      <TurboWrap on={turbo} cfg={cfg}>
      <Shake cfg={cfg}>
        {turbo && <ProductRain cfg={cfg} />}
        {cfg.scenes.map((scene, i) => {
          const last = i === cfg.scenes.length - 1;
          const enter = trans[i];
          const exit = last ? 'none' : trans[i + 1];
          const start = Math.max(0, s2f(scene.from) - (enter !== 'none' ? half : 0));
          const stop = last ? durationInFrames : s2f(scene.to) + (exit !== 'none' ? T - half : 0);
          const dur = Math.max(1, stop - start);
          return (
            <Sequence key={i} from={start} durationInFrames={dur} name={`${i + 1}. ${scene.kind} (${enter})`}>
              <SceneStyleCtx.Provider value={styleOf(cfg.scenes, i)}>
                <Shot cfg={cfg} i={i} start={start} dur={dur} enter={enter} exit={exit} back={backs[i]} />
              </SceneStyleCtx.Provider>
            </Sequence>
          );
        })}
        {/* le produit continu passe au-dessus des plans : il traverse les coupes */}
        <Depth factor={1}><Hero cfg={cfg} /></Depth>
        <TransitionOverlays cfg={cfg} trans={trans} />
        {/* accroche : onde de choc + éclair au démarrage (l'image 0 reste la miniature) */}
        {cfg.scenes[0]?.kind === 'hook' && <HookBurst cfg={cfg} />}
        {cfg.priceTag && <Depth factor={1}><StudioPriceTag cfg={cfg} /></Depth>}
        {cfg.character && <Depth factor={1.12}><StudioHost cfg={cfg} /></Depth>}
      </Shake>
      </TurboWrap>
      {turbo && <TurboFront cfg={cfg} focus={focusOf(cfg, cfg.scenes[cur])} />}
      <StageFront accent={cfg.accent} />
      <AudioLayer cfg={cfg} durationInFrames={durationInFrames} cues={sfx} />
    </AbsoluteFill>
    </CameraCtx.Provider>
    </ProductLift.Provider>
    </MotionBoost.Provider>
    </HeroSrcCtx.Provider>
    </AccentCtx.Provider>
    </StudioEngine.Provider>
    </KitCtx.Provider>
    </TurboCtx.Provider>
  );
};

/** Un plan : caméra propre au plan + effets d'entrée / sortie. */
const Shot: React.FC<{cfg: VideoConfig; i: number; start: number; dur: number; enter: StudioTransition; exit: StudioTransition; back: BackdropKind}> = ({
  cfg, i, start, dur, enter, exit, back,
}) => {
  const lift = React.useContext(ProductLift);
  const local = useCurrentFrame();
  const f = local + start;
  const T = STUDIO.transition.frames;
  const scene = cfg.scenes[i];
  const c = camAt(cfg, i, f);
  const dirIn = i % 2 ? 1 : -1;
  const dirOut = (i + 1) % 2 ? 1 : -1;
  const fx = [
    enter !== 'none' && local < T ? enterFX(enter, local / T, dirIn, focusOf(cfg, scene)) : null,
    exit !== 'none' && local > dur - T ? exitFX(exit, (local - (dur - T)) / T, dirOut) : null,
  ].filter(Boolean) as ReturnType<typeof enterFX>[];
  let tx = 0, ty = 0, sc = 1, rot = 0, skew = 0, op = 1, blur = 0, dim = 0;
  let clip: string | undefined;
  for (const e of fx) {
    tx += e.tx; ty += e.ty; sc *= e.sc; rot += e.rot; skew += e.skew; op *= e.op; blur += e.blur; dim = Math.max(dim, e.dim);
    clip = e.clip ?? clip;
  }
  if (op <= 0.001) return null;
  return (
    <AbsoluteFill style={{
      transform: `translate(${tx + c.x}px, ${ty + c.y}px) scale(${sc * c.s}) rotate(${rot + c.r}deg) skewX(${skew}deg)`,
      opacity: op, clipPath: clip,
      filter: [blur > 0.5 ? `blur(${blur.toFixed(1)}px)` : '', dim > 0.01 ? `brightness(${1 - dim})` : ''].filter(Boolean).join(' ') || undefined,
    }}>
      <Backdrop kind={back} scene={scene} f={f} accent={cfg.accent} focus={heroCenter(cfg, i, lift)} seed={i} />
      {scene.illustration && <UsageProp kind={scene.illustration} f={f} at={s2f(scene.from) + 4} x={300} y={1060} accent={cfg.accent} from={heroCenter(cfg, i, lift)} />}
      {scene.vignettes?.length ? <Vignettes items={scene.vignettes} f={f} accent={cfg.accent} /> : null}
      {renderScene(scene, cfg, start)}
    </AbsoluteFill>
  );
};

const TurboWrap: React.FC<{on: boolean; cfg: VideoConfig; children: React.ReactNode}> = ({on, cfg, children}) =>
  on ? <TurboCam cfg={cfg}>{children}</TurboCam> : <>{children}</>;

/** Secousse sur les impacts : amortie, avec rotation (pas de tremblement mécanique). */
const Shake: React.FC<{cfg: VideoConfig; children: React.ReactNode}> = ({cfg, children}) => {
  const frame = useCurrentFrame();
  const S = STUDIO.camera.shake;
  const impacts = React.useMemo(() => buildStudioSfx(cfg, transitionsOf(cfg.scenes)).filter((c) => c.name === 'impact').map((c) => c.at), [cfg]);
  let x = 0, y = 0, r = 0;
  impacts.forEach((t, i) => {
    const d = frame - s2f(t);
    if (d < 0 || d > S.frames) return;
    const a = Math.pow(1 - d / S.frames, 2.2) * STUDIO.motion.camera;
    x += S.xy * a * noise2D('kx' + i, frame * 0.7, 0);
    y += S.xy * a * noise2D('ky' + i, frame * 0.7, 4);
    r += S.r * a * noise2D('kr' + i, frame * 0.7, 8);
  });
  return <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) rotate(${r}deg)`}}>{children}</AbsoluteFill>;
};

/** Éléments graphiques propres aux transitions (au-dessus des plans). */
const TransitionOverlays: React.FC<{cfg: VideoConfig; trans: StudioTransition[]}> = ({cfg, trans}) => {
  const frame = useCurrentFrame();
  const T = STUDIO.transition.frames, half = Math.floor(T / 2);
  const out: React.ReactNode[] = [];
  cfg.scenes.forEach((s, i) => {
    const k = trans[i];
    if (k === 'none') return;
    const b = s2f(s.from);
    const p = (frame - (b - half)) / T;
    if (p < 0 || p > 1) return;
    const accent = cfg.accent;
    if (k === 'shutter') {
      // deux lames (accent + encre) traversent l'écran en biais, la scène change derrière elles
      const a = EASE.inOut(p);
      [0, 1].forEach((j) => {
        const lag = j * 0.12;
        const q = clamp01((a - lag) / (1 - lag));
        const x = -W * 1.6 + q * W * 3.2;
        out.push(<div key={`sh${i}${j}`} style={{position: 'absolute', top: -200, left: x, width: W * 1.15, height: H + 400,
          transform: 'skewX(-14deg)', background: j ? STUDIO.ink : `linear-gradient(90deg, ${mix(accent, '#FFFFFF', 0.25)}, ${accent})`,
          boxShadow: j ? undefined : `0 0 80px ${rgba(accent, 0.5)}`}} />);
      });
    }
    if (k === 'slide') {
      // filet de lumière sur le bord de la scène qui monte
      const y = (1 - EASE.out(p)) * H * 0.9;
      out.push(<div key={`sl${i}`} style={{position: 'absolute', left: 0, top: y - 3, width: W, height: 6, opacity: 1 - p,
        background: `linear-gradient(90deg, transparent, ${accent}, #FFFFFF, ${accent}, transparent)`, boxShadow: `0 0 40px ${accent}`}} />);
    }
    if (k === 'iris') {
      const [fx, fy] = focusOf(cfg, s);
      const r = EASE.inOut(p) * Math.hypot(W, H) * 1.35;
      out.push(<div key={`ir${i}`} style={{position: 'absolute', left: fx - r, top: fy - r, width: r * 2, height: r * 2, borderRadius: '50%',
        border: `${10 * (1 - p) + 2}px solid ${accent}`, boxShadow: `0 0 60px ${rgba(accent, 0.6)}, inset 0 0 60px ${rgba(accent, 0.4)}`, opacity: 1 - p * 0.8}} />);
    }
    if (k === 'push') {
      // éclair de lumière au moment du passage
      out.push(<AbsoluteFill key={`pu${i}`} style={{opacity: Math.sin(clamp01(p) * Math.PI) * 0.28,
        background: `radial-gradient(circle at 50% 50%, ${mix(accent, '#FFFFFF', 0.5)} 0%, rgba(0,0,0,0) 60%)`}} />);
    }
    if (k === 'whip') {
      // traînée lumineuse dans le sens du balayage
      const dir = i % 2 ? 1 : -1;
      const x = dir > 0 ? W * (1.2 - 2.4 * EASE.inOut(p)) : W * (-1.2 + 2.4 * EASE.inOut(p));
      out.push(<div key={`wh${i}`} style={{position: 'absolute', left: x - 600, top: 0, width: 1200, height: H, opacity: Math.sin(p * Math.PI) * 0.35,
        background: `linear-gradient(90deg, transparent, ${rgba('#FFFFFF', 0.6)}, transparent)`, transform: 'skewX(-12deg)'}} />);
    }
  });
  return <>{out}</>;
};

/** Pastille de prix : carte en relief, entrée avec rebond, reflet qui passe sur les temps forts. */
const StudioPriceTag: React.FC<{cfg: VideoConfig}> = ({cfg}) => {
  const frame = useCurrentFrame();
  const kit = useKit();
  const tag = cfg.priceTag!;
  const hideIn = tag.hideIn ?? ['price', 'deal', 'cta', 'reviews', 'cutaway', 'photo', 'doses', 'compare'];
  let vis = 1;
  cfg.scenes.forEach((s) => {
    if (!hideIn.includes(s.kind)) return;
    const f0 = s2f(s.from), f1 = s2f(s.to);
    if (frame >= f0 - 6 && frame <= f1 + 6) vis = Math.min(vis, Math.max(clamp01((f0 - frame) / 6), clamp01((frame - f1) / 6)));
  });
  vis = EASE.inOut(clamp01(vis));
  if (vis <= 0.01) return null;
  const enter = spring({frame: frame - 6, fps: 30, config: SPRINGS.bouncy});
  const p = Math.min(enter, 1.2) * vis;
  // reflet : au début, puis à mi-vidéo (jamais en boucle)
  const shineAt = [14, Math.round(cfg.timings.durationSec * 15)];
  const sh = shineAt.map((a) => (frame - a) / 16).find((q) => q >= 0 && q <= 1);
  const ink = onAccent(cfg.accent);
  return (
    <div style={{position: 'absolute', left: 690, top: 1622, transform: `translate(-50%, -50%) translateY(${(1 - enter) * 40}px) rotate(-3deg) scale(${p})`,
      opacity: clamp01(p * 3), borderRadius: 20, padding: '6px 28px 8px', overflow: 'hidden', textAlign: 'center', whiteSpace: 'nowrap', maxWidth: 480,
      background: `linear-gradient(180deg, ${mix(cfg.accent, '#FFFFFF', 0.22)} 0%, ${cfg.accent} 55%, ${mix(cfg.accent, STUDIO.ink, 0.12)} 100%)`,
      boxShadow: `inset 0 2px 0 ${rgba('#FFFFFF', 0.45)}, 0 6px 0 ${mix(cfg.accent, STUDIO.ink, 0.55)}, 0 22px 50px rgba(0,0,0,0.6), 0 0 40px ${rgba(cfg.accent, 0.35)}`}}>
      <div style={{fontFamily: kit.font.display, fontSize: Math.min(56, 410 / (tag.text.length * kit.width.display)), lineHeight: 1.04, color: ink, letterSpacing: 0.5}}>{tag.text}</div>
      {tag.sub && <div style={{fontFamily: kit.font.body, fontWeight: 800, fontSize: Math.min(26, 410 / (tag.sub.length * 0.6)), lineHeight: 1.15, color: ink, opacity: 0.82, letterSpacing: 0.3}}>{tag.sub}</div>}
      {sh !== undefined && (
        <div style={{position: 'absolute', top: -20, bottom: -20, width: 90, left: `${-30 + EASE.inOut(sh) * 160}%`, transform: 'skewX(-20deg)',
          background: `linear-gradient(90deg, transparent, ${rgba('#FFFFFF', 0.6)}, transparent)`}} />
      )}
    </div>
  );
};

/** Présentateur : posé au sol (ombre de contact), léger élan vers le produit sur les temps forts. */
const StudioHost: React.FC<{cfg: VideoConfig}> = ({cfg}) => {
  const frame = useCurrentFrame();
  const ch = cfg.character!;
  const hidden = ch.hiddenInScenes ?? [];
  let vis = 1;
  cfg.scenes.forEach((s, i) => {
    const f0 = s2f(s.from), f1 = s2f(s.to);
    if (hidden.includes(i) && frame >= f0 - 4 && frame <= f1 + 4) {
      vis = Math.min(vis, Math.max(Math.min(1, (f0 + 4 - frame) / 8), Math.min(1, (frame - f1 + 4) / 8)));
    }
  });
  const beats = React.useMemo(() => cfg.scenes.flatMap(beatsOf), [cfg]);
  if (vis <= 0.01) return null;
  const lean = beats.reduce((acc, b) => acc + kickCurve(frame - s2f(b)), 0) / STUDIO.camera.kick.scale;
  const fx = 215, fy = 1905;
  return (
    <AbsoluteFill style={{transform: `translateX(${(1 - EASE.inOut(vis)) * -520}px)`}}>
      <div style={{position: 'absolute', left: fx - 150, top: fy - 34, width: 300, height: 60, borderRadius: '50%',
        background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 70%)'}} />
      <AbsoluteFill style={{transform: `rotate(${lean * 1.4}deg)`, transformOrigin: `${fx}px ${fy}px`}}>
        <Character cues={ch.cues} words={cfg.timings.words} x={fx} y={fy} scale={0.68} jacket={ch.jacket} enterAt={2} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Démarrage de l'accroche : onde de choc depuis le produit et bref éclair (à partir de l'image 2). */
const HookBurst: React.FC<{cfg: VideoConfig}> = ({cfg}) => {
  const f = useCurrentFrame();
  const lift = React.useContext(ProductLift);
  if (f > 30) return null;
  const [x, y] = heroCenter(cfg, 0, lift);
  return (
    <>
      <Shockwave f={f} at={2} x={x} y={y} color={cfg.accent} size={1000} />
      <Flash f={f} at={2} color={cfg.accent} power={0.3} />
    </>
  );
};
