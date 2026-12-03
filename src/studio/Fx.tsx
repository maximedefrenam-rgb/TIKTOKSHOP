import React from 'react';
import {AbsoluteFill, spring} from 'remotion';
import {BRAND} from '../brand';
import {rand} from '../lib/anim';
import {EASE, mix, rgba} from './theme';

/**
 * Effets génériques du moteur studio (aucun lien avec un produit) : éclats, onde de choc, éclair, panier TikTok Shop.
 * Tous pilotés par une image de départ `at` (absolue) et l'image courante `f`.
 */
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const OUT = BRAND.colors.bg;

/** Gerbe d'éclats (prix qui tombe, révélation) : étincelles qui partent en étoile puis retombent. */
export const Sparks: React.FC<{f: number; at: number; x: number; y: number; color: string; count?: number; spread?: number}> = ({
  f, at, x, y, color, count = 34, spread = 1,
}) => {
  const d = f - at;
  if (d < 0 || d > 34) return null;
  return (
    <>
      {Array.from({length: count}).map((_, i) => {
        const ang = rand(i * 3.1 + at) * Math.PI * 2;
        const v = (16 + rand(i + 51 + at) * 26) * spread;
        const e = EASE.out(clamp01(d / 30));
        const px = x + Math.cos(ang) * v * 14 * e;
        const py = y + Math.sin(ang) * v * 9 * e + 0.35 * d * d;
        const star = i % 3 === 0;
        const r = (star ? 16 : 7) + rand(i + 7) * 8;
        return (
          <div key={i} style={{position: 'absolute', left: px, top: py, width: r, height: r, transform: `translate(-50%, -50%) rotate(${d * 12 + i * 20}deg)`,
            opacity: 1 - clamp01((d - 14) / 20),
            background: star ? '#FFFFFF' : i % 2 ? color : mix(color, '#FFFFFF', 0.45),
            clipPath: star ? 'polygon(50% 0%, 61% 39%, 100% 50%, 61% 61%, 50% 100%, 39% 61%, 0% 50%, 39% 39%)' : undefined,
            borderRadius: star ? undefined : '50%', boxShadow: star ? undefined : `0 0 12px ${color}`}} />
        );
      })}
    </>
  );
};

/** Onde de choc : anneau qui s'élargit depuis un point (impact). */
export const Shockwave: React.FC<{f: number; at: number; x: number; y: number; color: string; size?: number}> = ({f, at, x, y, color, size = 900}) => {
  const d = f - at;
  if (d < 0 || d > 22) return null;
  const p = EASE.out(clamp01(d / 22));
  const r = size * p;
  return (
    <>
      {[0, 0.18].map((lag, j) => {
        const q = clamp01(p - lag);
        const rr = size * q;
        return <div key={j} style={{position: 'absolute', left: x - rr, top: y - rr, width: rr * 2, height: rr * 2, borderRadius: '50%',
          border: `${(j ? 4 : 10) * (1 - q) + 1}px solid ${j ? '#FFFFFF' : color}`, opacity: (1 - q) * (j ? 0.5 : 0.9),
          boxShadow: `0 0 50px ${rgba(color, 0.6)}`}} />;
      })}
      <div style={{position: 'absolute', left: x - r * 0.6, top: y - r * 0.6, width: r * 1.2, height: r * 1.2, borderRadius: '50%',
        background: `radial-gradient(circle, ${rgba('#FFFFFF', 0.35 * (1 - p))} 0%, rgba(0,0,0,0) 65%)`}} />
    </>
  );
};

/** Éclair plein écran (bref, discret). */
export const Flash: React.FC<{f: number; at: number; color: string; power?: number}> = ({f, at, color, power = 0.35}) => {
  const d = f - at;
  if (d < 0 || d > 8) return null;
  return <AbsoluteFill style={{background: mix(color, '#FFFFFF', 0.6), opacity: power * Math.pow(1 - d / 8, 2), mixBlendMode: 'screen'}} />;
};

/** Panier TikTok Shop (orange de la plateforme, identique pour toutes les marques) — arrière (dossier) et avant (panier). */
export const CART = {w: 440, h: 300};
export const CartBack: React.FC<{x: number; y: number; s: number; color?: string}> = ({x, y, s, color = BRAND.colors.cart}) => (
  <svg width={CART.w} height={CART.h + 120} viewBox={`0 0 ${CART.w} ${CART.h + 120}`}
    style={{position: 'absolute', left: x - CART.w / 2, top: y - 120, transform: `scale(${s})`, transformOrigin: '50% 100%', overflow: 'visible'}}>
    <path d="M 20 40 L 70 40 L 95 120" stroke={OUT} strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 20 40 L 70 40 L 95 120" stroke={color} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 95 120 L 420 120 L 380 300 L 140 300 Z" fill={mix(color, OUT, 0.55)} stroke={OUT} strokeWidth={8} />
  </svg>
);
export const CartFront: React.FC<{x: number; y: number; s: number; color?: string}> = ({x, y, s, color = BRAND.colors.cart}) => (
  <svg width={CART.w} height={CART.h + 200} viewBox={`0 0 ${CART.w} ${CART.h + 200}`}
    style={{position: 'absolute', left: x - CART.w / 2, top: y - 120, transform: `scale(${s})`, transformOrigin: `50% ${(CART.h + 120) / (CART.h + 200) * 100}%`, overflow: 'visible'}}>
    <defs>
      <linearGradient id="cartg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={mix(color, '#FFFFFF', 0.25)} />
        <stop offset="1" stopColor={color} />
      </linearGradient>
    </defs>
    <path d="M 95 170 L 420 170 L 380 300 L 140 300 Z" fill="url(#cartg)" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
    {[0.25, 0.5, 0.75].map((k) => <path key={k} d={`M ${95 + 325 * k} 170 L ${140 + 240 * k} 300`} stroke={OUT} strokeWidth={6} opacity={0.5} />)}
    <path d="M 120 236 L 400 236" stroke={OUT} strokeWidth={6} opacity={0.5} />
    <circle cx={170} cy={350} r={30} fill="#FFFFFF" stroke={OUT} strokeWidth={8} />
    <circle cx={350} cy={350} r={30} fill="#FFFFFF" stroke={OUT} strokeWidth={8} />
    <path d="M 140 300 L 150 318 L 380 318" stroke={OUT} strokeWidth={8} fill="none" />
  </svg>
);

/** Ressort générique « rebond » (0 → 1 avec dépassement). */
export const bounce = (f: number, at: number) => (f < at ? 0 : spring({frame: f - at, fps: 30, config: {damping: 9, stiffness: 170, mass: 0.7}}));
