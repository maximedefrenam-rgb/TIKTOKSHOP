/**
 * Style « turbo » (15/12, retour utilisateur : « ça fait encore un peu trop diaporama ») — surcouche du moteur studio.
 *
 * Principe : TOUT l'écran bouge en permanence, pas seulement le produit et les textes.
 *  - Fond plein écran animé (motifs à arêtes franches qui défilent : bandeaux de texte en biais, rayures, tunnel,
 *    rayons, damier en perspective, trame de points) ; il change de motif sur chaque temps fort de la voix.
 *  - « Jump cuts » : la caméra saute d'un cadrage à l'autre (zoom / décalage / roulis) sur une grille de coupes
 *    calée sur la voix (une coupe au moins toutes les ~0,8 s), comme un montage fait à la main.
 *  - Pulsation sur chaque mot prononcé, éclairs et lignes de vitesse sur les coupes.
 *  - Produit qui pivote vraiment en 3D (perspective), pluie de produits sur l'accroche et l'appel à l'action.
 * Aucun nom de produit ni couleur en dur : tout part de config.accent et des textes de la config.
 */
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {rand, s2f} from '../lib/anim';
import type {VideoConfig} from '../types';
import {beatsOf, W, H} from './rig';
import {wordOf} from './Backdrop';
import {useKit} from './brandkit';
import {EASE, mix, rgba} from './theme';

export const TurboCtx = React.createContext(false);

export const TURBO = {
  /** écart mini / maxi entre deux coupes de la grille (images) */
  cutMin: 12, cutMax: 24,
  /** cadrages des jump cuts : [zoom, x, y, roulis] (zoom ≤ 1,06 : titres et pastille restent dans la zone sûre) */
  jumps: [[1, 0, 0, 0], [1.055, -16, -10, -1.1], [1.025, 18, 6, 0.9], [1.06, 10, -14, 1.3], [0.985, -12, 8, -0.6], [1.04, -20, -4, 0.5]] as const,
  snap: 3,
  /** pulsation sur chaque mot de la voix */
  pulse: 0.011,
  /** produit : pivot 3D (degrés) et amplitude du flottement */
  heroYaw: 24, heroAmp: 1.7,
  /** motifs du fond, dans l'ordre de rotation */
  patterns: ['marquee', 'stripes', 'tunnel', 'checker', 'burst', 'dots'] as const,
};
export type Pattern = (typeof TURBO.patterns)[number];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Coupes « fortes » (changement de motif) : début de chaque scène + temps forts. */
export const segmentsOf = (cfg: VideoConfig): number[] => {
  const pts = new Set<number>([0]);
  cfg.scenes.forEach((s) => { pts.add(s2f(s.from)); beatsOf(s).forEach((b) => pts.add(s2f(b))); });
  const a = [...pts].sort((x, y) => x - y);
  return a.filter((x, i) => i === 0 || x - a[i - 1] >= 9);
};

/** Grille de jump cuts : coupes fortes + coupes sur les mots pour ne jamais dépasser TURBO.cutMax images. */
export const cutGridOf = (cfg: VideoConfig): number[] => {
  const strong = segmentsOf(cfg);
  const words = cfg.timings.words.map((w) => s2f(w.start));
  const end = s2f(cfg.timings.durationSec) + 15;
  const out: number[] = [];
  let last = -999;
  const all = [...new Set([...strong, ...words])].sort((x, y) => x - y);
  for (let f = 0; f <= end;) {
    out.push(f); last = f;
    // prochaine coupe : coupe forte la plus proche dans la fenêtre, sinon un mot, sinon cutMax
    const win = all.filter((x) => x >= last + TURBO.cutMin && x <= last + TURBO.cutMax);
    const st = win.find((x) => strong.includes(x));
    f = st ?? win[Math.floor(win.length / 2)] ?? last + TURBO.cutMax;
  }
  return out;
};

const idxAt = (grid: number[], f: number) => { let k = 0; for (let i = 0; i < grid.length; i++) if (grid[i] <= f) k = i; return k; };

/** Caméra « jump cut » (s'ajoute à la caméra du moteur studio). */
export const useTurboCam = (cfg: VideoConfig) => {
  const f = useCurrentFrame();
  const grid = React.useMemo(() => cutGridOf(cfg), [cfg]);
  const onsets = React.useMemo(() => cfg.timings.words.map((w) => s2f(w.start)), [cfg]);
  const k = idxAt(grid, f);
  const J = TURBO.jumps;
  const a = J[(k + J.length - 1) % J.length], b = J[k % J.length];
  const q = k === 0 ? 1 : EASE.out(clamp01((f - grid[k]) / TURBO.snap));
  const lerp = (i: number) => a[i] + (b[i] - a[i]) * q;
  let pulse = 0;
  for (const o of onsets) { const d = f - o; if (d >= 0 && d < 12) pulse += Math.exp(-d / 3) * (1 - Math.exp(-(d + 1) / 0.8)); }
  const t = f / 30;
  return {
    s: lerp(0) * (1 + TURBO.pulse * Math.min(1.4, pulse)),
    x: lerp(1) + 10 * noise2D('tcx', t * 0.7, 0),
    y: lerp(2) + 8 * noise2D('tcy', t * 0.7, 2),
    r: lerp(3) + 0.6 * noise2D('tcr', t * 0.5, 4),
  };
};

export const TurboCam: React.FC<{cfg: VideoConfig; children: React.ReactNode}> = ({cfg, children}) => {
  const c = useTurboCam(cfg);
  return (
    <AbsoluteFill style={{transform: `translate(${c.x}px, ${c.y}px) scale(${c.s}) rotate(${c.r}deg)`, transformOrigin: '540px 860px'}}>
      {children}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ fond plein écran */
const sceneAt = (cfg: VideoConfig, f: number) => { let i = 0; cfg.scenes.forEach((s, k) => { if (s2f(s.from) <= f) i = k; }); return i; };

const PatternLayer: React.FC<{kind: Pattern; f: number; seg: number; word: string; accent: string; bg: string; fx: number; fy: number; font: string}> = ({
  kind, f, seg, word, accent, bg, fx, fy, font,
}) => {
  const t = f / 30;
  const dir = seg % 2 ? 1 : -1;
  const A = mix(bg, accent, 0.44), B = mix(bg, accent, 0.16), C = mix(bg, accent, 0.06);
  switch (kind) {
    case 'marquee': {
      const w = (word || '★').toUpperCase();
      const unit = `${w}  •  `;
      const size = 210;
      const rows = 9;
      const unitW = unit.length * size * 0.52;
      return (
        <AbsoluteFill style={{background: C, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: W / 2 - 1500, top: H / 2 - 1500, width: 3000, height: 3000, transform: `rotate(${-13 * dir}deg)`}}>
            {Array.from({length: rows}).map((_, r) => {
              const speed = (330 + 70 * (r % 3)) * (r % 2 ? 1 : -1) * dir;
              const x = (((t * speed) % unitW) + unitW) % unitW;
              const filled = r % 2 === 0;
              return (
                <div key={r} style={{position: 'absolute', left: -unitW * 2 + x, top: 380 + r * 270, height: 250, width: 3000 + unitW * 4,
                  background: filled ? B : 'transparent', whiteSpace: 'nowrap', overflow: 'hidden',
                  fontFamily: font, fontSize: size, lineHeight: '250px', letterSpacing: 2,
                  color: filled ? rgba(accent, 0.42) : 'transparent', WebkitTextStroke: filled ? undefined : `3px ${rgba(accent, 0.3)}`}}>
                  {unit.repeat(Math.ceil((3000 + unitW * 4) / unitW) + 1)}
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      );
    }
    case 'stripes': {
      const off = t * 420 * dir;
      return (
        <AbsoluteFill style={{background: `repeating-linear-gradient(${dir > 0 ? 60 : 120}deg, ${B} 0px, ${B} 90px, ${C} 90px, ${C} 180px)`,
          backgroundSize: '100% 100%'}}>
          <AbsoluteFill style={{transform: `translateX(${off % 208}px) scale(1.3)`,
            background: `repeating-linear-gradient(${dir > 0 ? 60 : 120}deg, ${rgba(accent, 0.22)} 0px, ${rgba(accent, 0.22)} 26px, transparent 26px, transparent 104px)`}} />
        </AbsoluteFill>
      );
    }
    case 'tunnel': {
      const N = 10;
      return (
        <AbsoluteFill style={{background: `radial-gradient(circle at ${fx}px ${fy}px, ${B} 0%, ${C} 60%)`, overflow: 'hidden'}}>
          {Array.from({length: N}).map((_, i) => {
            const ph = (t * 0.7 + i / N) % 1;
            const s = 0.06 * Math.pow(2, ph * 5.2);
            return (
              <div key={i} style={{position: 'absolute', left: fx - 500, top: fy - 500, width: 1000, height: 1000, borderRadius: 140,
                border: `${22}px solid ${i % 2 ? A : rgba(accent, 0.18)}`, opacity: clamp01(ph * 4) * 0.9,
                transform: `scale(${s}) rotate(${(i % 2 ? 1 : -1) * 8 + t * 14 * dir}deg)`}} />
            );
          })}
        </AbsoluteFill>
      );
    }
    case 'checker': {
      const off = (t * 420) % 240;
      return (
        <AbsoluteFill style={{background: `linear-gradient(180deg, ${C} 0%, ${B} 44%, ${C} 46%)`, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: W / 2 - 2200, top: 820, width: 4400, height: 2600, transformOrigin: '50% 0%',
            transform: `perspective(700px) rotateX(64deg) rotateZ(${4 * noise2D('chk', t * 0.3, seg)}deg)`,
            backgroundImage: `conic-gradient(${A} 0 25%, ${C} 0 50%, ${A} 0 75%, ${C} 0)`, backgroundSize: '240px 240px',
            backgroundPosition: `${dir * t * 60}px ${off}px`,
            WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, black 22%)', maskImage: 'linear-gradient(180deg, transparent 0%, black 22%)'}} />
          <div style={{position: 'absolute', left: 0, top: 790, width: W, height: 60, background: `linear-gradient(180deg, transparent, ${rgba(accent, 0.35)}, transparent)`}} />
        </AbsoluteFill>
      );
    }
    case 'burst': {
      return (
        <AbsoluteFill style={{background: C, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: fx - 1800, top: fy - 1800, width: 3600, height: 3600, transform: `rotate(${t * 40 * dir}deg)`,
            background: `repeating-conic-gradient(${A} 0deg 9deg, ${B} 9deg 22.5deg)`}} />
          <AbsoluteFill style={{background: `radial-gradient(circle at ${fx}px ${fy}px, ${rgba(accent, 0.25)} 0%, transparent 40%)`}} />
        </AbsoluteFill>
      );
    }
    case 'dots': {
      const gx = (t * 150 * dir) % 64, gy = (t * -200) % 64;
      return (
        <AbsoluteFill style={{background: C, overflow: 'hidden'}}>
          <AbsoluteFill style={{left: -128, top: -128, right: -128, bottom: -128, transform: `translate(${gx}px, ${gy}px) rotate(${8 * dir}deg) scale(1.15)`,
            backgroundImage: `radial-gradient(circle, ${A} 0 11px, transparent 12px)`, backgroundSize: '64px 64px'}} />
          <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 50% at ${fx}px ${fy}px, ${rgba(accent, 0.22)} 0%, transparent 70%)`}} />
        </AbsoluteFill>
      );
    }
  }
};

/** Fond plein écran : un motif par segment (coupe forte), qui défile sans arrêt. */
export const TurboStage: React.FC<{cfg: VideoConfig; focusX: number}> = ({cfg, focusX}) => {
  const f = useCurrentFrame();
  const kit = useKit();
  const segs = React.useMemo(() => segmentsOf(cfg), [cfg]);
  const k = idxAt(segs, f);
  const i = sceneAt(cfg, f);
  const P = TURBO.patterns;
  // motif : rotation, jamais deux fois le même à la suite (même d'une scène à l'autre)
  const kind = P[(k * 5 + Math.floor(rand(k + 3) * 2)) % P.length];
  const word = wordOf(cfg.scenes[i]);
  const bg = kit.colors.background;
  // petit zoom d'arrivée du nouveau motif (le changement se voit comme une coupe)
  const d = f - segs[k];
  const pop = k === 0 ? 1 : 1.08 - 0.08 * EASE.out(clamp01(d / 6));
  return (
    <AbsoluteFill style={{backgroundColor: bg, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${pop})`}}>
        <PatternLayer kind={kind} f={f} seg={k} word={word} accent={cfg.accent} bg={bg} fx={focusX} fy={1150} font={kit.font.display} />
      </AbsoluteFill>
      {/* voile en haut : les titres restent lisibles sur le motif */}
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${rgba(bg.startsWith('#') ? bg : '#0B0B0F', 0.55)} 0%, ${rgba(bg.startsWith('#') ? bg : '#0B0B0F', 0.15)} 32%, transparent 48%)`}} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ premier plan */
/** Éclair + lignes de vitesse sur chaque coupe forte, étincelles qui traversent. */
export const TurboFront: React.FC<{cfg: VideoConfig; focus: [number, number]}> = ({cfg, focus}) => {
  const f = useCurrentFrame();
  const segs = React.useMemo(() => segmentsOf(cfg), [cfg]);
  const k = idxAt(segs, f);
  const d = f - segs[k];
  const out: React.ReactNode[] = [];
  const [fx, fy] = focus;
  if (k > 0 && d < 3) out.push(<AbsoluteFill key="fl" style={{background: '#FFFFFF', opacity: 0.16 * (1 - d / 3)}} />);
  if (k > 0 && d < 10) {
    const q = d / 10;
    const n = 26;
    out.push(
      <AbsoluteFill key="sl" style={{opacity: (1 - q) * 0.55}}>
        {Array.from({length: n}).map((_, j) => {
          const ang = (j / n) * 360 + rand(j + k * 7) * 8;
          const r0 = 420 + q * 500 + rand(j + 11) * 120;
          const len = 260 + rand(j + 5) * 260;
          return <div key={j} style={{position: 'absolute', left: fx, top: fy, width: len, height: j % 3 ? 5 : 9, borderRadius: 6,
            background: j % 2 ? '#FFFFFF' : cfg.accent, transformOrigin: '0 50%', transform: `rotate(${ang}deg) translateX(${r0}px)`}} />;
        })}
      </AbsoluteFill>,
    );
  }
  // étincelles : traversent l'écran en diagonale, chacune à sa vitesse (pas de boucle)
  const t = f / 30;
  for (let j = 0; j < 14; j++) {
    const sp = 500 + rand(j + 21) * 700;
    const ph = (rand(j + 31) * 3000 + t * sp) % (H + 600);
    const x = rand(j + 41) * W + ph * 0.35 - 200;
    const y = H + 300 - ph;
    const sz = 6 + rand(j + 51) * 10;
    out.push(<div key={'sp' + j} style={{position: 'absolute', left: x, top: y, width: sz, height: sz * 5, borderRadius: sz,
      background: `linear-gradient(180deg, ${j % 3 ? cfg.accent : '#FFFFFF'}, transparent)`, opacity: 0.55, transform: 'rotate(20deg)'}} />);
  }
  return <AbsoluteFill style={{pointerEvents: 'none'}}>{out}</AbsoluteFill>;
};

/** Pluie de produits (copies exactes de l'emballage, plus petites) sur l'accroche, dans deux couloirs sur les bords. */
export const ProductRain: React.FC<{cfg: VideoConfig}> = ({cfg}) => {
  const f = useCurrentFrame();
  const src = cfg.productImage.startsWith('http') ? cfg.productImage : staticFile(cfg.productImage);
  const windows: [number, number][] = [];
  const hook = cfg.scenes[0];
  if (hook?.kind === 'hook') windows.push([2, Math.min(s2f(hook.to), 60)]);
  const out: React.ReactNode[] = [];
  windows.forEach(([a, b], w) => {
    if (f < a || f > b + 40) return;
    for (let j = 0; j < 8; j++) {
      const start = a + Math.floor(rand(j * 3 + w * 17) * 14);
      const d = f - start;
      if (d < 0) continue;
      const vy = 26 + rand(j + 7 + w) * 22;
      const y = -260 + d * vy;
      if (y > H + 300) continue;
      // deux couloirs sur les bords : jamais devant les titres ni le produit
      const x = (j % 2 ? W - 95 : 95) + (rand(j + 9) - 0.5) * 90 + 30 * noise2D('pr' + j + w, d * 0.03, 0);
      const s = 0.16 + rand(j + 13 + w) * 0.14;
      const blur = s < 0.22 ? 3 : 0;
      out.push(
        <div key={`${w}-${j}`} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${(rand(j + 3) - 0.5) * 60 + d * (j % 2 ? 4 : -4)}deg) scale(${s})`,
          filter: blur ? `blur(${blur}px)` : undefined, opacity: 0.85}}>
          <Img src={src} style={{height: 900, width: 'auto', display: 'block'}} />
        </div>,
      );
    }
  });
  return <AbsoluteFill style={{pointerEvents: 'none'}}>{out}</AbsoluteFill>;
};
