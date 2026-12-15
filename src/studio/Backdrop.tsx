import React from 'react';
import {AbsoluteFill, spring} from 'remotion';
import {noise2D} from '@remotion/noise';
import {BRAND} from '../brand';
import {s2f} from '../lib/anim';
import type {Scene} from '../types';
import {EASE, STUDIO, mix, rgba} from './theme';
import {framingsOf} from './framing';
import {useKit} from './brandkit';

/**
 * Décor graphique propre à chaque plan : il entre avec le plan, vit pendant le plan et repart avec lui.
 * Deux plans qui se suivent n'ont jamais le même décor → la composition change vraiment à chaque coupe.
 * Toujours DERRIÈRE le produit (le produit héros est dessiné au-dessus) : il ne le teinte jamais.
 */
export type BackdropKind = 'disc' | 'bigword' | 'slab' | 'rays' | 'split';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const W = BRAND.video.width, H = BRAND.video.height;

/** Choix du décor de chaque plan (jamais deux fois le même à la suite). */
export const backdropsOf = (scenes: Scene[], allowed: readonly BackdropKind[] = STUDIO.backdrop.cycle): BackdropKind[] => {
  const cyc = allowed.length ? allowed : STUDIO.backdrop.cycle;
  const fr = framingsOf(scenes);
  const out: BackdropKind[] = [];
  let n = 0;
  scenes.forEach((s, i) => {
    const prev = out[i - 1];
    // 1) décor imposé par le type de scène, 2) décor préféré du cadrage, 3) rotation — toujours parmi les décors autorisés
    const forced = (STUDIO.backdrop.forKind as Record<string, BackdropKind>)[s.kind];
    const prefs = (STUDIO.framing.kinds[fr[i]].backdrops as readonly string[]) as BackdropKind[];
    const cands = [forced, ...prefs].filter((k): k is BackdropKind => !!k && cyc.includes(k) && k !== prev);
    let k = cands[0] ?? cyc[n++ % cyc.length];
    if (k === prev) k = cyc[n++ % cyc.length];
    out.push(k);
  });
  return out;
};

/** Mot géant du plan : premier titre du plan (sans emoji ni ponctuation), sinon un mot selon le type de scène. */
export const wordOf = (s: Scene): string => {
  const k = (s.keywords ?? []).find((x) => !x.small);
  let t = k?.text ?? (s.kind === 'deal' ? s.badge : s.kind === 'cutaway' ? s.items[0]?.label : s.kind === 'reviews' ? `${s.sold}`
    : s.kind === 'compare' ? s.title : s.kind === 'price' ? s.unitLabel : '');
  t = (t ?? '').split('\n')[0].replace(/[^\p{L}\p{N}\s,.%€°-]/gu, '').trim();
  // jamais de mot inventé en fond : sans texte du plan, pas de mot géant (le décor reste vide)
  return t;
};

export const Backdrop: React.FC<{kind: BackdropKind; scene: Scene; f: number; accent: string; focus: [number, number]; seed: number}> = ({
  kind, scene, f, accent, focus, seed,
}) => {
  const f0 = s2f(scene.from), f1 = s2f(scene.to);
  const d = f - f0;
  const p = clamp01((f - f0) / Math.max(1, f1 - f0));
  const inS = spring({frame: Math.max(0, d + 2), fps: 30, config: {damping: 14, stiffness: 110, mass: 0.9}});
  const inE = EASE.out(clamp01((d + 2) / 14));
  const [fx, fy] = focus;
  const t = f / 30;
  const kit = useKit();
  const deep = mix(kit.colors.background, accent, 0.28);

  switch (kind) {
    case 'disc': {
      const R = 440;
      return (
        <AbsoluteFill>
          <div style={{position: 'absolute', left: fx - R, top: fy - R, width: R * 2, height: R * 2, borderRadius: '50%',
            transform: `scale(${inS * (1 + 0.04 * p)})`,
            background: `radial-gradient(circle at 40% 35%, ${rgba(accent, 0.75)} 0%, ${rgba(accent, 0.35)} 45%, ${rgba(accent, 0.08)} 72%, rgba(0,0,0,0) 73%)`,
            boxShadow: `0 0 120px ${rgba(accent, 0.35)}`}} />
          {[1.16, 1.34].map((k, j) => (
            <div key={j} style={{position: 'absolute', left: fx - R * k, top: fy - R * k, width: R * 2 * k, height: R * 2 * k, borderRadius: '50%',
              border: `${j ? 3 : 6}px solid ${rgba(accent, j ? 0.3 : 0.55)}`,
              transform: `scale(${clamp01(inS * 1.05 - j * 0.08)}) rotate(${(j ? -1 : 1) * d * 0.4}deg)`,
              borderTopColor: j ? 'transparent' : undefined, borderBottomColor: j ? undefined : 'transparent'}} />
          ))}
        </AbsoluteFill>
      );
    }
    case 'bigword': {
      const word = wordOf(scene).toUpperCase();
      if (!word) return null;
      const size = Math.min(420, 1900 / Math.max(3, word.length * 0.55));
      // traverse lentement l'écran, avec un à-coup sur l'entrée
      const x = (1 - inE) * 700 + (0.5 - EASE.inOut(p)) * 260 + 30 * noise2D('bw' + seed, t * 0.2, 0);
      return (
        <AbsoluteFill style={{overflow: 'hidden'}}>
          {[0, 1].map((row) => (
            <div key={row} style={{position: 'absolute', left: W / 2 + x * (row ? -0.7 : 1), top: fy - 120 + row * size * 0.92,
              transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', fontFamily: kit.font.display, fontSize: size, lineHeight: 1,
              textTransform: 'uppercase', letterSpacing: 4, color: row ? rgba(accent, 0.1) : 'transparent',
              WebkitTextStroke: row ? undefined : `4px ${rgba(accent, 0.55)}`, opacity: inE}}>
              {word}
            </div>
          ))}
        </AbsoluteFill>
      );
    }
    case 'slab': {
      // grande plaque de couleur en biais qui traverse derrière le produit
      const x = (1 - inE) * 1400 - 180 * EASE.inOut(p) + 40 * noise2D('sl' + seed, t * 0.5, 0);
      return (
        <AbsoluteFill>
          <div style={{position: 'absolute', left: -300 + x, top: fy - 330, width: W + 600, height: 640, transform: 'rotate(-11deg)',
            background: `linear-gradient(100deg, ${rgba(accent, 0.0)} 0%, ${rgba(accent, 0.55)} 18%, ${rgba(accent, 0.85)} 55%, ${deep} 100%)`,
            boxShadow: `0 30px 80px rgba(0,0,0,0.5)`}} />
          <div style={{position: 'absolute', left: -300 + x * 1.25, top: fy + 330, width: W + 600, height: 14, transform: 'rotate(-11deg)',
            background: `linear-gradient(90deg, transparent, ${mix(accent, '#FFFFFF', 0.4)}, transparent)`}} />
        </AbsoluteFill>
      );
    }
    case 'rays': {
      const rot = d * 0.35;
      return (
        <AbsoluteFill>
          <div style={{position: 'absolute', left: fx - 1100, top: fy - 1100, width: 2200, height: 2200, opacity: 0.32 * inE,
            transform: `scale(${0.6 + 0.4 * inS}) rotate(${rot}deg)`,
            background: `repeating-conic-gradient(${rgba(accent, 0.9)} 0deg 6deg, transparent 6deg 18deg)`,
            WebkitMaskImage: 'radial-gradient(circle, black 8%, transparent 58%)', maskImage: 'radial-gradient(circle, black 8%, transparent 58%)'}} />
          <div style={{position: 'absolute', left: fx - 380, top: fy - 380, width: 760, height: 760, borderRadius: '50%',
            background: `radial-gradient(circle, ${rgba(accent, 0.45)} 0%, rgba(0,0,0,0) 65%)`, transform: `scale(${inS})`}} />
        </AbsoluteFill>
      );
    }
    case 'split': {
      // l'écran se coupe en diagonale : la moitié basse passe dans la couleur de la marque (assombrie), arrivée par la droite
      const q = EASE.out(clamp01((d + 2) / 12));
      const yL = (fy + 300) / H * 100, yR = (fy - 260) / H * 100;
      return (
        <AbsoluteFill style={{transform: `translateX(${(1 - q) * W}px)`}}>
          <AbsoluteFill style={{clipPath: `polygon(0% ${yL}%, 100% ${yR}%, 100% 100%, 0% 100%)`,
            background: `linear-gradient(170deg, ${rgba(accent, 0.6)} 0%, ${deep} 55%, ${kit.colors.background} 100%)`}} />
          <div style={{position: 'absolute', left: -100, top: fy + 20, width: W + 200, height: 10, transform: `rotate(${-Math.atan2(560, W) * 180 / Math.PI}deg)`,
            background: `linear-gradient(90deg, transparent, ${mix(accent, '#FFFFFF', 0.5)}, transparent)`, boxShadow: `0 0 30px ${accent}`}} />
        </AbsoluteFill>
      );
    }
  }
};
