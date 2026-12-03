import {noise2D} from '@remotion/noise';
import {BRAND} from '../brand';
import {s2f} from '../lib/anim';
import type {Scene, VideoConfig} from '../types';
import type {Cam} from './context';
import {EASE, STUDIO, type ShotName, type StudioTransition} from './theme';
import {framingsOf} from './framing';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: readonly number[], p: number) => a[0] + (a[1] - a[0]) * p;
export const W = BRAND.video.width, H = BRAND.video.height;

/* -------------------------------------------------------------- plans */
export const shotOf = (scenes: Scene[], i: number): ShotName => {
  const k = scenes[i].kind;
  if (i === 0 || k === 'hook') return STUDIO.camera.hookShot;
  if (k === 'cta') return STUDIO.camera.ctaShot;
  // le cadrage du plan impose son mouvement (gros plan = poussée, plan large = recul, typo = travelling)
  const fr = STUDIO.framing.kinds[framingsOf(scenes)[i]].shot as ShotName | '';
  if (fr) return fr;
  const n = scenes.slice(0, i).filter((s) => s.kind !== 'hook' && s.kind !== 'cta').length;
  const cyc = STUDIO.camera.cycle;
  return cyc[n % cyc.length];
};

/** Temps forts d'une scène (secondes) : mots-clés et révélations calées sur la voix. */
export const beatsOf = (s: Scene): number[] => {
  const b: number[] = [];
  for (const k of s.keywords ?? []) if (!k.small && !k.instant) b.push(k.at);
  if (s.kind === 'cutaway') s.items.forEach((it) => b.push(it.at));
  if (s.kind === 'price') b.push(s.resultAt);
  if (s.kind === 'deal') b.push(s.newAt);
  if (s.kind === 'reviews') b.push(s.ratingAt, s.soldAt);
  if (s.kind === 'compare') s.rows.forEach((r) => r.at !== undefined && b.push(r.at));
  b.sort((x, y) => x - y);
  return b.filter((x, i) => i === 0 || x - b[i - 1] > 0.3);
};

/** Relance de caméra : petit recul (anticipation) puis poussée amortie. d = images depuis le temps fort. */
export const kickCurve = (d: number) => {
  const K = STUDIO.camera.kick;
  if (d < -3 || d > 45) return 0;
  if (d < 0) return -K.anticipation * Math.pow((d + 3) / 3, 2);
  return K.scale * (1 - Math.exp(-d / 1.8)) * Math.exp(-d / K.decay) - K.anticipation * Math.exp(-d / 1.5);
};

/** Caméra d'un plan à l'image `frame` (absolue). */
export const camAt = (cfg: VideoConfig, i: number, frame: number): Cam => {
  const sc = cfg.scenes[i];
  const f0 = s2f(sc.from), f1 = s2f(sc.to);
  const p = EASE.inOut(clamp01((frame - f0) / Math.max(1, f1 - f0)));
  const sh = STUDIO.camera.shots[shotOf(cfg.scenes, i)];
  const M = STUDIO.motion.camera * Math.min(1.5, cfg.motion ?? 1);
  let s = 1 + (lerp(sh.s, p) - 1) * M;
  let x = lerp(sh.x, p) * M;
  let y = lerp(sh.y, p) * M;
  let r = lerp(sh.r, p) * M;
  const hh = STUDIO.camera.handheld;
  const t = frame / 30;
  x += hh.xy * M * noise2D('hx' + i, t * hh.speed, 0);
  y += hh.xy * M * noise2D('hy' + i, t * hh.speed, 3);
  r += hh.r * M * noise2D('hr' + i, t * hh.speed, 6);
  const K = STUDIO.camera.kick;
  for (const b of beatsOf(sc)) {
    const k = kickCurve(frame - s2f(b));
    if (!k) continue;
    s += k * M;
    y -= (k / K.scale) * K.lift * M;
  }
  return {s, x, y, r};
};

const mixCam = (a: Cam, b: Cam, p: number): Cam => ({
  s: a.s + (b.s - a.s) * p, x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, r: a.r + (b.r - a.r) * p,
});

/** Caméra globale (pour la parallaxe du décor) : fondu d'un plan à l'autre pendant la transition. */
export const globalCam = (cfg: VideoConfig, frame: number): Cam => {
  const sc = cfg.scenes;
  let i = 0;
  for (let k = 0; k < sc.length; k++) if (s2f(sc[k].from) <= frame) i = k;
  const T = STUDIO.transition.frames, half = T / 2;
  const cur = camAt(cfg, i, frame);
  if (i + 1 < sc.length) {
    const b = s2f(sc[i + 1].from);
    if (frame >= b - half) return mixCam(cur, camAt(cfg, i + 1, frame), EASE.inOut(clamp01((frame - (b - half)) / T)));
  }
  if (i > 0) {
    const b = s2f(sc[i].from);
    if (frame < b + half) return mixCam(camAt(cfg, i - 1, frame), cur, EASE.inOut(clamp01((frame - (b - half)) / T)));
  }
  return cur;
};

/* -------------------------------------------------------------- transitions */
/** Transition d'entrée de chaque scène (index 0 : aucune). */
export const transitionsOf = (scenes: Scene[]): StudioTransition[] => {
  const out: StudioTransition[] = [];
  const cyc = STUDIO.transition.cycle;
  let n = 0;
  scenes.forEach((s, i) => {
    if (i === 0 || s.transition === 'none') return out.push('none');
    let k: StudioTransition = STUDIO.transition.into[s.kind] ?? cyc[n++ % cyc.length];
    if (k === out[i - 1]) k = cyc[n++ % cyc.length];
    out.push(k);
  });
  return out;
};

export type FX = {tx: number; ty: number; sc: number; rot: number; skew: number; op: number; blur: number; clip?: string; dim: number};
const NONE: FX = {tx: 0, ty: 0, sc: 1, rot: 0, skew: 0, op: 1, blur: 0, dim: 0};

/** Effet d'entrée (p : 0 → 1 sur la durée de la transition). dir = sens du balayage. */
export const enterFX = (k: StudioTransition, p: number, dir: number, focus: [number, number]): FX => {
  const B = STUDIO.transition.blur, e = EASE.out(p);
  switch (k) {
    case 'whip': return {...NONE, tx: dir * (1 - e) * W * STUDIO.transition.whipDistance, blur: (1 - e) * B, skew: -dir * (1 - e) * 9};
    // le plan entrant n'apparaît qu'une fois le sortant éteint (pas de double exposition)
    case 'push': {
      const q = clamp01((p - 0.35) / 0.65), eq = EASE.out(q);
      return {...NONE, sc: 0.78 + 0.22 * EASE.outBack(q), op: clamp01(q * 2.5), blur: (1 - eq) * B * 0.6, rot: (1 - eq) * -2.5};
    }
    case 'slide': return {...NONE, ty: (1 - e) * H * 0.9, blur: (1 - e) * B * 0.4, op: clamp01(p * 3)};
    case 'iris': return {...NONE, clip: `circle(${(EASE.inOut(p) * 135).toFixed(1)}% at ${focus[0]}px ${focus[1]}px)`, sc: 1.06 - 0.06 * e};
    case 'shutter': return {...NONE, op: p >= 0.5 ? 1 : 0, sc: 1.05 - 0.05 * e};
    default: return NONE;
  }
};

/** Effet de sortie. */
export const exitFX = (k: StudioTransition, p: number, dir: number): FX => {
  const B = STUDIO.transition.blur, e = EASE.in(p);
  switch (k) {
    case 'whip': return {...NONE, tx: -dir * e * W * STUDIO.transition.whipDistance, blur: e * B, skew: dir * e * 9, op: 1 - clamp01((p - 0.5) * 2)};
    case 'push': { const q = EASE.in(clamp01(p / 0.45)); return {...NONE, sc: 1 + q * 0.45, op: 1 - q, blur: q * B * 0.8}; }
    case 'slide': { const q = clamp01(p / 0.55); return {...NONE, ty: -e * H * 0.32, sc: 1 - e * 0.06, op: 1 - EASE.in(q), blur: q * B * 0.4}; }
    case 'iris': return {...NONE, sc: 1 + e * 0.05, dim: e * 0.55, op: 1 - clamp01((p - 0.35) / 0.5)};
    case 'shutter': return {...NONE, op: p < 0.5 ? 1 : 0};
    default: return NONE;
  }
};
