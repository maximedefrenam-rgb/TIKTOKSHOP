import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {SAFE_CX} from '../brand';
import {s2f, sp} from '../lib/anim';
import {Product, ProductLift} from '../components/Product';
import {productCx} from '../components/Scenes';
import type {Scene, VideoConfig} from '../types';
import {beatsOf, kickCurve, transitionsOf, W, H} from './rig';
import {EASE} from './theme';
import {framingsOf} from './framing';
import {CartBack, CartFront, bounce} from './Fx';
import {useKit, type Kit} from './brandkit';
import {STUDIO} from './theme';
import {TURBO, TurboCtx} from './turbo';

/**
 * Produit « héros » : UN seul produit pour toute la vidéo, posé au-dessus des plans.
 * Il voyage d'une pose à l'autre à chaque coupe (ressort avec léger dépassement) pendant que le décor et les textes
 * changent autour de lui, et réagit à chaque temps fort de la voix (élan qui reste acquis + petite poussée).
 * C'est ce fil continu qui casse l'effet « diaporama ». Les poses reprennent la géométrie de chaque type de scène.
 */

/** Scènes qui gardent leur propre produit animé (le héros s'éclipse). */
export const OWN_PRODUCT: Scene['kind'][] = ['doses'];

type Pose = {cx: number; cy: number; h: number; s: number; r: number; open: number};
const H0 = 900; // hauteur de référence : la taille passe par l'échelle (interpolable)

const OPEN_SPRING = {damping: 12, stiffness: 120, mass: 0.8};

/** Pose de base d'une scène (mêmes positions que les scènes d'origine). */
const basePose = (cfg: VideoConfig, i: number, f: number, lift: number): Pose => {
  const sc = cfg.scenes[i];
  const ps = cfg.productScale ?? 1;
  const cx = productCx(cfg, sc);
  const pose = (h: number, cy: number, x = cx, mul = 1): Pose => ({cx: x, cy, h, s: (h / H0) * ps * mul, r: 0, open: 0});
  switch (sc.kind) {
    case 'hook': return pose(900, 1140);
    case 'price': return pose(640, 1320 + lift + Math.max(0, ps - 1) * 700);
    case 'myth': return pose(720, 1250);
    case 'compare': return pose(500, 1360);
    case 'benefit': return pose(860, 1170);
    case 'cta': return pose(720, 1110 + lift);
    case 'muscle': return pose(300, 1500, SAFE_CX);
    case 'power': return pose(600, 1300);
    case 'flavors': return pose(560, 1180, SAFE_CX);
    case 'deal': return pose(560, 1320);
    case 'usage': case 'beforeAfter': return pose(560, 1330);
    case 'reviews': return pose(560, 1360);
    case 'photo': return {...pose(700, 1420, 800), s: (700 / H0) * ps * 0.55};
    case 'doses': return pose(620, 1300);
    case 'cutaway': {
      const h = 700, cutScale = Math.min(ps, 0.95);
      const oA = s2f(sc.openAt);
      const openS = f >= oA ? sp(f, oA, OPEN_SPRING) : 0;
      if (sc.style === 'zoom') return {cx, cy: 1150 + lift - (1 - cutScale) * 120, h, s: (h / H0) * cutScale * (1 + 0.22 * openS), r: 0, open: 0};
      return {cx, cy: 1260 + lift + (1 - cutScale) * h * 0.5, h, s: (h / H0) * cutScale, r: 0, open: openS};
    }
  }
};

/** Pose animée d'une scène : base + élans sur les temps forts (alternés gauche / droite, ils restent acquis). */
const livePose = (cfg: VideoConfig, i: number, f: number, lift: number, cart = true): Pose => {
  const p = basePose(cfg, i, f, lift);
  const sc = cfg.scenes[i];
  // chaque plan a sa propre inclinaison de départ (composition moins frontale)
  const free = sc.kind !== 'hook' && sc.kind !== 'cta';
  const tilt = free ? (i % 2 ? -4 : 4) : 0;
  // chaque plan déplace le produit (composition qui change d'un plan à l'autre)
  // avec le présentateur en bas à gauche, le produit ne part que vers la droite (il ne doit jamais être masqué)
  const host = !!cfg.character && !(cfg.character.hiddenInScenes ?? []).includes(i);
  const xOff = free ? (host ? [55, 15, 45, 5, 35] : [55, -25, 45, -15, 35])[i % 5] : 0;
  let r = tilt, dx = xOff, pulse = 0;
  let prevX = 0, prevR = 0;
  beatsOf(sc).forEach((b, j) => {
    const bf = s2f(b);
    const tx = host ? (j % 2 ? 0 : 40) : (j % 2 ? -1 : 1) * 40, tr = (j % 2 ? -1 : 1) * 4.5;
    const q = f >= bf ? spring({frame: f - bf, fps: 30, config: {damping: 11, stiffness: 140, mass: 0.7}}) : 0;
    dx += (tx - prevX) * q; r += (tr - prevR) * q;
    prevX = tx; prevR = tr;
    pulse += kickCurve(f - bf) / STUDIO.camera.kick.scale;
  });
  // cadrage du plan : gros plan / plan large / plan typographique
  const fr = STUDIO.framing.kinds[framingsOf(cfg.scenes)[i]];
  p.s *= fr.hero; dx += fr.dx; p.cy += fr.dy;
  // plan avec illustration d'usage : le produit se range à droite pour lui laisser la place
  if (sc.illustration) { dx += 90; p.s *= 0.84; p.cy -= 40; }
  // format « problème d'abord » : pendant les vignettes, le produit se range en bas à droite (toujours visible)
  if (sc.vignettes?.length) { p.s = 0.42 * (cfg.productScale ?? 1); dx = (dx - fr.dx) * 0.4 + 290 - (p.cx - 540); p.cy = 1400; r *= 0.6; }
  // moment prix : le produit saute de joie quand le prix tombe
  const money = sc.kind === 'deal' ? s2f(sc.newAt) + 14 : sc.kind === 'price' ? s2f(sc.resultAt) + 12 : -1;
  let dy = 0;
  if (money > 0 && f >= money && f < money + 16) {
    const q = (f - money) / 16;
    dy = -90 * Math.sin(q * Math.PI);
    r += 10 * Math.sin(q * Math.PI * 2) * (1 - q);
  }
  let pose: Pose = {...p, cx: p.cx + dx, cy: p.cy + dy, r, s: p.s * (1 + 0.035 * pulse)};
  // appel à l'action : le produit plonge dans le panier TikTok Shop
  if (sc.kind === 'cta' && cart) {
    const c = cartOf(cfg, i, lift);
    const q = f >= c.drop ? spring({frame: f - c.drop, fps: 30, config: {damping: 12, stiffness: 120, mass: 0.8}}) : 0;
    const k = Math.min(q, 1.05);
    pose = {...pose, cx: pose.cx + (c.x - pose.cx) * k, cy: pose.cy + (c.y - 135 + lift - pose.cy) * k, s: pose.s * (1 - 0.32 * k), r: pose.r + 9 * k};
  }
  return pose;
};

/** Panier de l'appel à l'action : position, apparition, chute du produit. */
const cartOf = (cfg: VideoConfig, i: number, lift: number) => {
  const sc = cfg.scenes[i];
  const arrow = sc.kind === 'cta' ? s2f(sc.arrowAt ?? sc.from + 0.3) : s2f(sc.from);
  return {x: 745, y: 1290, show: Math.max(s2f(sc.from) + 2, arrow - 8), drop: Math.max(s2f(sc.from) + 6, arrow - 2), land: Math.max(s2f(sc.from) + 6, arrow - 2) + 9};
};

/** Centre du produit au début d'un plan (pour placer le décor du plan derrière lui). */
export const heroCenter = (cfg: VideoConfig, i: number, lift: number): [number, number] => {
  const p = livePose(cfg, i, s2f(cfg.scenes[i].from) + 1, lift);
  return [p.cx, p.cy - lift];
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Le produit JOUE la transition : balayage → il est éjecté hors champ et revient de l'autre côté ;
 * poussée → il fonce vers la caméra puis se repose ; montée → il plonge puis remonte ; iris → petit rebond.
 * Renvoie un décalage + un flou de vitesse.
 */
const transitFX = (cfg: VideoConfig, f: number) => {
  const sc = cfg.scenes;
  const trans = transitionsOf(sc);
  let x = 0, y = 0, k = 1, blur = 0;
  sc.forEach((s, i) => {
    const t = trans[i];
    if (t === 'none' || t === 'shutter') return;
    const b = s2f(s.from);
    const before = clamp01((f - (b - 8)) / 8), after = clamp01((f - b) / 11);
    if (f < b - 8 || f > b + 11) return;
    const out = f < b ? EASE.in(before) : 0;            // 0 → 1 en sortant
    const back = f >= b ? 1 - EASE.out(after) : 0;       // 1 → 0 en revenant
    const dir = i % 2 ? 1 : -1;
    if (t === 'whip') {
      x += -dir * W * 0.85 * out + dir * W * 0.85 * back;
      blur += 18 * Math.max(out * (1 - out) * 4, back * (1 - back) * 4);
    } else if (t === 'push') {
      k *= 1 + 0.45 * out + 0.25 * back;
      blur += 6 * (out + back);
    } else if (t === 'slide') {
      y += H * 0.55 * out + H * 0.55 * back;
      blur += 10 * Math.max(out * (1 - out) * 4, back * (1 - back) * 4);
    } else if (t === 'iris') {
      k *= 1 - 0.18 * back + 0.05 * Math.sin(after * Math.PI);
    }
  });
  return {x, y, k, blur};
};

const mixPose = (a: Pose, b: Pose, q: number): Pose => ({
  cx: a.cx + (b.cx - a.cx) * q, cy: a.cy + (b.cy - a.cy) * q, h: b.h,
  s: a.s + (b.s - a.s) * q, r: a.r + (b.r - a.r) * q, open: Math.max(0, a.open + (b.open - a.open) * Math.min(1, q)),
});

export const Hero: React.FC<{cfg: VideoConfig}> = ({cfg}) => {
  const f = useCurrentFrame();
  const lift = React.useContext(ProductLift);
  const turbo = React.useContext(TurboCtx);
  const kit = useKit();
  const useCart = kit.cta.style === 'cart';
  const sc = cfg.scenes;
  let i = 0;
  sc.forEach((s, k) => { if (s2f(s.from) <= f) i = k; });

  // passage d'une pose à l'autre : démarre juste avant la coupe, ressort souple avec léger dépassement
  let pose = livePose(cfg, i, f, lift, useCart);
  if (i > 0) {
    const b = s2f(sc[i].from) - 4;
    const q = spring({frame: f - b, fps: 30, config: {damping: 13, stiffness: 120, mass: 0.85}});
    pose = mixPose(livePose(cfg, i - 1, f, lift, useCart), pose, q);
  }
  // le produit qui arrive au bord d'une scène « à produit propre » s'efface en douceur
  const own = (k: number) => OWN_PRODUCT.includes(sc[k].kind);
  let vis = 1;
  sc.forEach((s, k) => {
    if (!own(k)) return;
    const f0 = s2f(s.from), f1 = s2f(s.to);
    if (f >= f0 - 6 && f <= f1 + 6) vis = Math.min(vis, Math.max(Math.min(1, (f0 - f) / 6), Math.min(1, (f - f1) / 6)));
  });
  vis = Math.max(0, vis);
  if (vis <= 0.01) return null;

  const sweeps = sc.map((s) => s2f(s.from) + 6);
  const tf = transitFX(cfg, f);
  // mouvement de fond permanent (bruit, jamais en boucle) : même entre deux temps forts, le produit vit
  const I = STUDIO.idle, tt = f / 30;
  // fin de vidéo (après le dernier mot) : le mouvement monte au lieu de retomber (jamais d'image figée à la fin)
  const lastEnd = s2f(cfg.timings.words[cfg.timings.words.length - 1]?.end ?? cfg.timings.durationSec);
  const outro = Math.min(1, Math.max(0, (f - lastEnd + 6) / 10));
  const amp = (1 + 1.6 * outro) * (turbo ? TURBO.heroAmp : 1), spd = I.speed * (1 + 1.4 * outro) * (turbo ? 1.35 : 1);
  tf.x += I.sway * amp * noise2D('isx', tt * spd, 0);
  tf.y += I.bob * amp * noise2D('isy', tt * spd * 1.2, 3);
  tf.k *= 1 + I.breathe * amp * noise2D('isk', tt * spd * 0.8, 6) + 0.05 * outro * EASE.inOut(Math.min(1, (f - lastEnd) / 20));
  const idleRot = I.tilt * amp * noise2D('isr', tt * spd * 0.9, 9);
  // turbo : vrai pivot 3D (perspective) + coup de pivot sur chaque temps fort (alterné, amorti)
  let yaw = 0;
  if (turbo) {
    yaw = TURBO.heroYaw * noise2D('yaw', tt * 0.55, 1);
    sc.forEach((s) => beatsOf(s).forEach((b, j) => {
      const d = f - s2f(b);
      if (d >= 0 && d < 40) yaw += (j % 2 ? -1 : 1) * 26 * Math.sin(Math.min(1, d / 5) * Math.PI / 2) * Math.exp(-d / 10);
    }));
    yaw = Math.max(-38, Math.min(38, yaw));
  }
  // panier TikTok Shop (appel à l'action) : il monte, le produit tombe dedans, il rebondit
  const ci = sc.findIndex((s) => s.kind === 'cta');
  const cartNode = (layer: 'back' | 'front') => {
    if (ci < 0 || i !== ci || !useCart) return null;
    const c = cartOf(cfg, ci, lift);
    const up = bounce(f, c.show);
    const squash = f >= c.land ? 1 - 0.12 * Math.sin(Math.min(1, (f - c.land) / 10) * Math.PI) * Math.exp(-(f - c.land) / 14) : 1;
    const y = c.y + (1 - Math.min(1, up)) * 700;
    const sc_ = 1.2 * Math.min(1.1, up) * squash;
    return layer === 'back' ? <CartBack x={c.x} y={y} s={sc_} color={kit.cta.color} /> : <CartFront x={c.x} y={y} s={sc_} color={kit.cta.color} />;
  };
  return (
    <>
      {cartNode('back')}
      <AbsoluteFill style={{opacity: vis,
        transform: `${turbo ? `perspective(1800px) rotateY(${yaw.toFixed(2)}deg) ` : ''}translate(${tf.x}px, ${tf.y}px) rotate(${pose.r + idleRot + tf.x * 0.012}deg) scale(${(0.9 + 0.1 * vis) * tf.k})`,
        transformOrigin: `${pose.cx}px ${pose.cy - lift}px`, filter: tf.blur > 0.5 ? `blur(${tf.blur.toFixed(1)}px)` : undefined}}>
        <Product hero src={cfg.productImage} height={H0} scale={pose.s} cx={pose.cx} cy={pose.cy} enterAt={0} enter="none" open={pose.open} seed="hero" sweeps={sweeps} />
      </AbsoluteFill>
      {cartNode('front')}
    </>
  );
};
