import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {sp, lin, easeOut} from '../lib/anim';
import {MotionBoost} from './Camera';
import {StudioEngine, AccentCtx, SceneStyleCtx, HeroSrcCtx} from '../studio/context';
import {STUDIO, SPRINGS, rgba} from '../studio/theme';

type Props = {
  src: string;
  /** hauteur affichée en px (l'image garde ses proportions : jamais déformée) */
  height: number;
  cx: number;
  cy: number;
  /** image (absolue) d'apparition */
  enterAt: number;
  enter?: 'slam' | 'rise' | 'none';
  /** images (absolues) des passages du reflet lumineux */
  sweeps?: number[];
  /** ouverture « en coupe » 0 → 1 */
  open?: number;
  /** position de la découpe (0–1 depuis le haut) */
  splitAt?: number;
  seed?: string;
  scale?: number;
  /** image de début de la séquence parente (les temps sont absolus) */
  offset?: number;
  /** produit « héros » du moteur studio (toujours dessiné) */
  hero?: boolean;
};

/** Remontée du produit (px) quand une pastille de prix occupe le bas de l'écran. */
export const ProductLift = React.createContext(0);

/**
 * Le produit n'est JAMAIS immobile : flottement non périodique (bruit), rotateY ±12°,
 * reflet de lumière qui le balaie, ombre douce. L'emballage n'est jamais recoloré ni déformé :
 * seules des transformations rigides (translation, rotation, échelle uniforme) sont appliquées.
 */
export const Product: React.FC<Props> = ({
  src, height, cx, cy, enterAt, enter = 'rise', sweeps = [], open = 0, splitAt = 0.46, seed = 'p', scale = 1, offset = 0, hero,
}) => {
  const frame = useCurrentFrame() + offset;
  const lift = React.useContext(ProductLift);
  const m = React.useContext(MotionBoost);
  const studio = React.useContext(StudioEngine);
  const accent = React.useContext(AccentCtx);
  const sceneStyle = React.useContext(SceneStyleCtx);
  const heroSrc = React.useContext(HeroSrcCtx);
  // moteur studio : le produit principal est dessiné une seule fois, en continu, par le héros du modèle
  if (studio && !hero && sceneStyle.heroManaged && src === heroSrc) return null;
  const t = frame / 30;
  const n1 = noise2D(seed + 'ry', t * 0.35, 0);
  const n2 = noise2D(seed + 'y', t * 0.45, 3);
  const n3 = noise2D(seed + 'rz', t * 0.3, 7);
  const rotY = Math.max(-12, Math.min(12, n1 * 13));
  const floatY = n2 * 22 * m;
  const floatX = 16 * m * noise2D(seed + 'x', t * 0.32 * m, 11);
  const breathe = 1 + 0.025 * m * noise2D(seed + 'b', t * 0.4 * m, 13);
  const rotZ = n3 * 2.2 * m;

  // studio : ressort plus souple (petit rebond), entrée moins brutale
  const e = enter === 'none' ? 1 : sp(frame, enterAt, studio ? SPRINGS.bouncy : undefined);
  const enterScale = studio
    ? (enter === 'slam' ? 1.32 - 0.32 * e : 0.84 + 0.16 * e)
    : (enter === 'slam' ? 1.9 - 0.9 * e : 0.55 + 0.45 * e);
  const enterY = enter === 'rise' ? (1 - e) * (studio ? 190 : 260) : 0;
  const opacity = enter === 'none' ? 1 : lin(frame, enterAt, enterAt + 4);

  const src_ = src.startsWith('http') ? src : staticFile(src);
  const shadowLift = 1 - (floatY + 16) / 64;

  // reflet : bande lumineuse qui traverse l'emballage (masquée par la forme du produit)
  let sweepX = -200;
  for (const s of sweeps) {
    if (frame >= s && frame < s + 22) sweepX = easeOut(frame, s, s + 22, -60, 160);
  }

  const imgLayer = (clip?: string, extra?: React.CSSProperties) => (
    <div style={{position: 'absolute', inset: 0, clipPath: clip, ...extra}}>
      <Img src={src_} style={{height, width: 'auto', display: 'block'}} />
      {sweepX > -100 && (
        // reflet : bande diagonale d'une copie éclaircie de l'image (pas de masque CSS : rendu stable)
        <Img src={src_} style={{
          position: 'absolute', left: 0, top: 0, height, width: 'auto', display: 'block',
          filter: 'brightness(1.9)', opacity: 0.5,
          clipPath: `polygon(${sweepX - 14}% 0%, ${sweepX + 4}% 0%, ${sweepX - 6}% 100%, ${sweepX - 24}% 100%)`,
        }} />
      )}
    </div>
  );

  const pct = splitAt * 100;
  return (
    <div
      style={{
        position: 'absolute', left: cx, top: cy - lift,
        transform: `translate(-50%, -50%) translate(${floatX}px, ${floatY + enterY}px) scale(${enterScale * scale * breathe})`,
        opacity,
      }}
    >
      {studio && (
        // contre-jour : halo de la couleur d'accent derrière l'emballage (intègre le produit à la lumière de la scène)
        <div style={{
          position: 'absolute', left: '50%', top: '46%', width: height * 1.25, height: height * 1.25,
          transform: `translate(-50%, -50%) scale(${1 + 0.05 * noise2D(seed + 'bl', t * 0.4, 2)})`,
          background: `radial-gradient(circle, ${rgba(accent, STUDIO.light.backlight)} 0%, ${rgba(accent, STUDIO.light.backlight * 0.35)} 32%, rgba(0,0,0,0) 64%)`,
        }} />
      )}
      {studio && (
        // ombre de contact : courte et dense au pied du produit
        <div style={{
          position: 'absolute', left: '50%', top: height * 0.985, width: height * 0.42, height: height * 0.045,
          transform: `translate(-50%, -50%) scale(${0.9 + shadowLift * 0.15})`,
          background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 70%)',
          opacity: 0.55 + shadowLift * 0.35,
        }} />
      )}
      {/* ombre douce */}
      <div
        style={{
          position: 'absolute', left: '50%', top: height * 0.97,
          width: height * 0.62, height: height * 0.09,
          transform: `translate(-50%, -50%) scale(${0.85 + shadowLift * 0.2})`,
          background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 70%)',
          filter: 'blur(10px)', opacity: 0.5 + shadowLift * 0.4,
        }}
      />
      <div>
        <div style={{position: 'relative', transform: `perspective(1400px) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`,
          filter: studio ? `drop-shadow(0 0 26px ${rgba(accent, 0.28)}) drop-shadow(0 24px 34px rgba(0,0,0,0.45))` : undefined}}>
          {/* gabarit invisible qui donne la taille */}
          <Img src={src_} style={{height, width: 'auto', display: 'block', visibility: 'hidden'}} />
          {studio && open <= 0.001 && STUDIO.light.reflection > 0 && (
            // reflet au sol : copie retournée, fondue vers le bas
            <div style={{position: 'absolute', left: 0, top: '100%', width: '100%', height: height * 0.4, overflow: 'hidden',
              opacity: STUDIO.light.reflection,
              WebkitMaskImage: 'linear-gradient(to bottom, black 0%, transparent 85%)', maskImage: 'linear-gradient(to bottom, black 0%, transparent 85%)'}}>
              <Img src={src_} style={{height, width: 'auto', display: 'block', transform: 'scaleY(-1)', transformOrigin: '50% 50%', marginTop: 2}} />
            </div>
          )}
          {open <= 0.001 ? (
            imgLayer()
          ) : (
            <>
              {imgLayer(`inset(${pct}% 0 0 0)`, {transform: `translateY(${open * 40}px)`})}
              {imgLayer(`inset(0 0 ${100 - pct}% 0)`, {
                transform: `translate(${-open * height * 0.17}px, ${-open * height * 0.36}px) rotate(${-open * 18}deg)`,
                transformOrigin: '20% 100%',
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
