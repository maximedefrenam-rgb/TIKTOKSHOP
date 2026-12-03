import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {BRAND} from '../brand';
import {rand} from '../lib/anim';
import {CameraCtx} from './context';
import {STUDIO, mix, rgba} from './theme';
import {useKit} from './brandkit';

const W = BRAND.video.width, H = BRAND.video.height;

/** Calque qui suit la caméra avec un facteur de profondeur (0 = infini, 1 = plan de la scène, > 1 = premier plan). */
export const Depth: React.FC<{factor: number; children: React.ReactNode; style?: React.CSSProperties}> = ({factor, children, style}) => {
  const cam = React.useContext(CameraCtx);
  const k = factor * STUDIO.motion.parallax;
  return (
    <AbsoluteFill style={{
      transform: `translate(${cam.x * k}px, ${cam.y * k}px) scale(${1 + (cam.s - 1) * k}) rotate(${cam.r * k}deg)`,
      ...style,
    }}>{children}</AbsoluteFill>
  );
};

/** Disque flou (dégradé radial : pas de filtre, rendu rapide). */
const Bokeh: React.FC<{x: number; y: number; r: number; color: string; o: number}> = ({x, y, r, color, o}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', opacity: o,
    background: `radial-gradient(circle, ${color} 0%, ${rgba('#000000', 0)} 70%)`}} />
);

/** Décor de fond : dégradé, lumière de scène, sol, bokeh lointain et particules, chacun à sa profondeur. */
export const StageBack: React.FC<{accent: string; focusX: number}> = ({accent, focusX}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const L = STUDIO.light;
  const kit = useKit();
  const bg = kit.colors.background;
  const hx = focusX + 40 * noise2D('hx', t * 0.1, 0);
  const hy = 860 + 50 * noise2D('hy', t * 0.08, 2);
  // fond réglable par le kit de marque : aplat, dégradé de marque, ou scène en profondeur (défaut)
  if (kit.background.style === 'flat') return <AbsoluteFill style={{backgroundColor: bg}} />;
  if (kit.background.style === 'gradient') return (
    <AbsoluteFill style={{backgroundColor: bg, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 70% at ${hx / W * 100}% ${hy / H * 100}%, ${mix(bg, accent, 0.35)} 0%, ${mix(bg, accent, 0.12)} 45%, ${bg} 85%)`}} />
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{backgroundColor: bg, overflow: 'hidden'}}>
      {/* base : léger dégradé vertical teinté par l'accent */}
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${mix(bg, accent, 0.05)} 0%, ${bg} 42%, ${mix(bg, accent, 0.09)} 100%)`}} />

      {/* lointain : grand halo + bokeh */}
      <Depth factor={0.25}>
        <div style={{position: 'absolute', left: hx - 900, top: hy - 900, width: 1800, height: 1800, borderRadius: '50%',
          background: `radial-gradient(circle, ${rgba(accent, 0.2)} 0%, ${rgba(accent, 0.07)} 38%, ${rgba(accent, 0)} 68%)`}} />
        {Array.from({length: L.farBokeh}).map((_, i) => {
          const x = rand(i + 5) * W + 90 * noise2D('fbx' + i, t * 0.05, i);
          const y = rand(i + 17) * H * 0.85 + 70 * noise2D('fby' + i, t * 0.04, i);
          return <Bokeh key={i} x={x} y={y} r={60 + rand(i + 31) * 110} color={i % 3 ? rgba(accent, 0.5) : rgba('#FFFFFF', 0.35)} o={0.1 + rand(i + 43) * 0.12} />;
        })}
      </Depth>

      {/* faisceau de lumière venant du haut */}
      <Depth factor={0.35}>
        <div style={{position: 'absolute', left: focusX - 420, top: -200, width: 840, height: 1500,
          clipPath: 'polygon(38% 0%, 62% 0%, 100% 100%, 0% 100%)',
          background: `linear-gradient(180deg, ${rgba('#FFFFFF', L.spot * (1 + 0.25 * noise2D('sp', t * 0.3, 1)))} 0%, ${rgba(accent, L.spot * 0.5)} 45%, rgba(0,0,0,0) 85%)`}} />
      </Depth>

      {/* sol : horizon discret + flaque de lumière sous le produit */}
      <Depth factor={0.55}>
        <div style={{position: 'absolute', left: 0, top: 1440, width: W, height: 2, background: `linear-gradient(90deg, transparent, ${rgba(accent, 0.22)}, transparent)`}} />
        <div style={{position: 'absolute', left: focusX - 520, top: 1380, width: 1040, height: 360, borderRadius: '50%',
          background: `radial-gradient(ellipse at center, ${rgba(accent, L.floor)} 0%, ${rgba(accent, L.floor * 0.3)} 35%, rgba(0,0,0,0) 70%)`}} />
      </Depth>

      {/* particules fines qui montent (vitesses pseudo-aléatoires : pas de boucle visible) */}
      <Depth factor={0.75}>
        {Array.from({length: L.midParticles}).map((_, i) => {
          const speed = 30 + rand(i + 3) * 70;
          const x0 = rand(i + 11) * W;
          const y = (H + 120) - ((rand(i + 29) * 2400 + t * speed) % (H + 240));
          const x = x0 + 50 * noise2D('mp' + i, t * 0.2, i);
          const r = 2 + rand(i + 47) * 5;
          return <div key={i} style={{position: 'absolute', left: x, top: y, width: r, height: r, borderRadius: '50%',
            background: i % 4 ? accent : '#FFFFFF', opacity: 0.15 + rand(i + 61) * 0.3}} />;
        })}
      </Depth>
    </AbsoluteFill>
  );
};

/** Premier plan : bokeh flou qui passe devant la scène, vignettage, grain. */
export const StageFront: React.FC<{accent: string}> = ({accent}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const L = STUDIO.light;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <Depth factor={1.6}>
        {Array.from({length: L.fgBokeh}).map((_, i) => {
          // traversent lentement l'écran, chacun à son rythme
          const sp = 18 + rand(i + 71) * 22;
          const x = ((rand(i + 73) * 1600 + t * sp) % 1700) - 300;
          const y = 200 + rand(i + 79) * 1400 + 120 * noise2D('fg' + i, t * 0.08, i);
          return <Bokeh key={i} x={x} y={y} r={140 + rand(i + 83) * 120} color={rgba(i % 2 ? accent : '#FFFFFF', 0.5)} o={0.07} />;
        })}
      </Depth>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 85% 70% at 50% 46%, rgba(0,0,0,0) 55%, rgba(0,0,0,${L.vignette}) 100%)`}} />
      <AbsoluteFill style={{opacity: L.grain, mixBlendMode: 'overlay'}}>
        <svg width="100%" height="100%">
          <filter id="studio-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={frame % 997} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#studio-grain)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
