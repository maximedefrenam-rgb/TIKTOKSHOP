import React from 'react';
import {noise2D} from '@remotion/noise';
import {BRAND} from '../brand';
import {rand} from '../lib/anim';
import {EASE, mix, rgba} from './theme';
import {bounce} from './Fx';

/**
 * Illustrations d'usage réutilisables (bibliothèque) : plan « produit en situation » dessiné quand la fiche n'a pas
 * de photo d'usage. Style dessiné du présentateur (contours épais), clairement une illustration, couleurs dérivées
 * de l'accent de la marque. Activées par `illustration: 'shaker' | 'bowl' | 'capsules' | 'glass'` sur une scène.
 */
export type PropKind = 'shaker' | 'bowl' | 'capsules' | 'glass';

const OUT = BRAND.colors.bg;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const CREAM = '#F3ECE2';

type P = {f: number; at: number; x: number; y: number; accent: string; from: [number, number]};

/** Filet de poudre / gouttes entre le produit et l'objet (arc). */
const Stream: React.FC<{f: number; a: number; b: number; from: [number, number]; to: [number, number]; color: string}> = ({f, a, b, from, to, color}) => {
  if (f < a || f > b + 12) return null;
  return (
    <>
      {Array.from({length: 22}).map((_, i) => {
        const q = ((f - a) / 14 - i / 22);
        if (q < 0 || q > 1 || f > b + 12 && q < 0.6) return null;
        const x = from[0] + (to[0] - from[0]) * q + 14 * (rand(i) - 0.5);
        const y = from[1] + (to[1] - from[1]) * q - Math.sin(q * Math.PI) * 140;
        const r = 9 + rand(i + 3) * 9;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: r, height: r, borderRadius: '50%', background: color,
          transform: 'translate(-50%, -50%)', boxShadow: `0 0 10px ${rgba(color, 0.6)}`}} />;
      })}
    </>
  );
};

const Shaker: React.FC<P> = ({f, at, x, y, accent, from}) => {
  const s = bounce(f, at);
  const fill = EASE.inOut(clamp01((f - at - 4) / 14));
  // secousse : trois allers-retours qui s'amortissent (pas de boucle)
  const sk = f - at - 18;
  const shake = sk > 0 && sk < 20 ? Math.sin(sk * 0.95) * 16 * (1 - sk / 20) : 0;
  const liquid = mix(CREAM, accent, 0.22);
  return (
    <>
      <Stream f={f} a={at + 2} b={at + 14} from={from} to={[x, y - 170]} color={mix(CREAM, accent, 0.12)} />
      <svg width={260} height={420} viewBox="0 0 260 420" style={{position: 'absolute', left: x - 130, top: y - 230,
        transform: `scale(${s}) rotate(${shake}deg)`, transformOrigin: '50% 90%', overflow: 'visible'}}>
        {/* bouchon */}
        <rect x={52} y={14} width={156} height={70} rx={18} fill={accent} stroke={OUT} strokeWidth={9} />
        <rect x={108} y={0} width={44} height={26} rx={8} fill={mix(accent, OUT, 0.3)} stroke={OUT} strokeWidth={8} />
        {/* gobelet translucide */}
        <path d="M 44 84 L 216 84 L 200 400 L 60 400 Z" fill={rgba('#FFFFFF', 0.18)} stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
        <clipPath id="shk"><path d="M 48 88 L 212 88 L 196 396 L 64 396 Z" /></clipPath>
        <g clipPath="url(#shk)">
          <rect x={40} y={400 - 300 * fill - (shake ? Math.abs(shake) * 0.6 : 0)} width={200} height={320} fill={liquid} />
          <path d={`M 40 ${400 - 300 * fill} q 45 ${-14 + shake} 90 0 t 90 0`} fill={mix(liquid, '#FFFFFF', 0.4)} />
        </g>
        {[150, 230, 310].map((yy) => <path key={yy} d={`M 196 ${yy} L 210 ${yy}`} stroke={OUT} strokeWidth={6} />)}
        <path d="M 70 110 L 66 380" stroke={rgba('#FFFFFF', 0.55)} strokeWidth={10} strokeLinecap="round" />
      </svg>
      {/* éclaboussures au moment de la secousse */}
      {sk > 2 && sk < 22 && Array.from({length: 8}).map((_, i) => {
        const ang = -Math.PI / 2 + (rand(i + 9) - 0.5) * 1.6;
        const d = (sk - 2) * (6 + rand(i) * 6);
        return <div key={i} style={{position: 'absolute', left: x + Math.cos(ang) * d, top: y - 240 + Math.sin(ang) * d + 0.6 * (sk - 2) ** 2,
          width: 16, height: 16, borderRadius: '50%', background: liquid, border: `3px solid ${OUT}`, opacity: 1 - (sk - 2) / 20}} />;
      })}
    </>
  );
};

const Bowl: React.FC<P> = ({f, at, x, y, accent, from}) => {
  const s = bounce(f, at);
  const spoon = EASE.inOut(clamp01((f - at - 14) / 14));
  const t = f / 30;
  return (
    <>
      <Stream f={f} a={at + 4} b={at + 16} from={from} to={[x, y - 60]} color={mix(CREAM, accent, 0.12)} />
      {/* vapeur */}
      {[0, 1, 2].map((i) => {
        const o = clamp01((f - at - 10 - i * 4) / 12) * 0.7;
        const yy = y - 120 - ((f - at) * 2.2 + i * 40) % 160;
        return <svg key={i} width={60} height={120} style={{position: 'absolute', left: x - 70 + i * 50, top: yy, opacity: o * (1 - ((f - at) * 2.2 + i * 40) % 160 / 160)}}>
          <path d={`M 30 115 C ${10 + 20 * noise2D('st' + i, t, 0)} 80 50 60 30 30 S 40 5 30 0`} stroke={rgba('#FFFFFF', 0.8)} strokeWidth={8} fill="none" strokeLinecap="round" />
        </svg>;
      })}
      <svg width={340} height={240} viewBox="0 0 340 240" style={{position: 'absolute', left: x - 170, top: y - 110, transform: `scale(${s})`, transformOrigin: '50% 100%', overflow: 'visible'}}>
        {/* cuillère qui plonge */}
        <g transform={`translate(${220 - 40 * spoon} ${-40 + 70 * spoon}) rotate(${-35 + 15 * spoon})`}>
          <rect x={-10} y={-150} width={20} height={150} rx={10} fill="#D9DCE3" stroke={OUT} strokeWidth={7} />
          <ellipse cx={0} cy={10} rx={34} ry={22} fill="#D9DCE3" stroke={OUT} strokeWidth={7} />
        </g>
        <ellipse cx={170} cy={70} rx={160} ry={46} fill={mix(CREAM, accent, 0.1)} stroke={OUT} strokeWidth={8} />
        <path d="M 60 70 q 50 -24 110 -6 t 100 4" stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.7} />
        <path d="M 10 70 Q 20 230 170 232 Q 320 230 330 70 Q 250 118 170 116 Q 90 118 10 70 Z" fill={accent} stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
        <path d="M 40 110 Q 80 200 160 210" stroke={rgba('#FFFFFF', 0.4)} strokeWidth={12} fill="none" strokeLinecap="round" />
      </svg>
    </>
  );
};

const Capsules: React.FC<P> = ({f, at, x, y, accent}) => (
  <>
    {Array.from({length: 4}).map((_, i) => {
      const a = at + i * 4;
      if (f < a) return null;
      const d = f - a;
      // chute puis rebond amorti
      const fall = Math.min(1, d / 9);
      const yy = d < 9 ? -500 * (1 - fall * fall) : -Math.abs(Math.sin((d - 9) * 0.45)) * 60 * Math.exp(-(d - 9) / 8);
      const px = x - 120 + i * 80, py = y + yy + (i % 2) * 14;
      const rot = -30 + i * 25 + (d < 9 ? (1 - fall) * 120 : 0);
      return (
        <svg key={i} width={150} height={70} viewBox="0 0 150 70" style={{position: 'absolute', left: px - 75, top: py - 35, transform: `rotate(${rot}deg)`, overflow: 'visible'}}>
          <path d="M 35 5 L 75 5 L 75 65 L 35 65 A 30 30 0 0 1 35 5 Z" fill={accent} stroke={OUT} strokeWidth={7} />
          <path d="M 75 5 L 115 5 A 30 30 0 0 1 115 65 L 75 65 Z" fill="#FFFFFF" stroke={OUT} strokeWidth={7} />
          <path d="M 28 18 L 60 18" stroke={rgba('#FFFFFF', 0.6)} strokeWidth={7} strokeLinecap="round" />
        </svg>
      );
    })}
  </>
);

const Glass: React.FC<P> = ({f, at, x, y, accent, from}) => {
  const s = bounce(f, at);
  const fill = EASE.inOut(clamp01((f - at - 6) / 24));
  const liquid = rgba(accent, 0.75);
  return (
    <>
      <Stream f={f} a={at + 4} b={at + 24} from={from} to={[x, y - 170]} color={liquid} />
      <svg width={220} height={360} viewBox="0 0 220 360" style={{position: 'absolute', left: x - 110, top: y - 200, transform: `scale(${s})`, transformOrigin: '50% 100%', overflow: 'visible'}}>
        <clipPath id="gls"><path d="M 24 24 L 196 24 L 176 340 L 44 340 Z" /></clipPath>
        <g clipPath="url(#gls)">
          <rect x={10} y={340 - 300 * fill} width={200} height={320} fill={liquid} />
          {Array.from({length: 7}).map((_, i) => {
            const by = 330 - ((f - at) * (3 + rand(i) * 3) + i * 40) % (300 * fill + 1);
            return <circle key={i} cx={50 + rand(i + 2) * 120} cy={by} r={5 + rand(i + 5) * 6} fill={rgba('#FFFFFF', 0.6)} />;
          })}
        </g>
        <path d="M 20 20 L 200 20 L 180 344 L 40 344 Z" fill={rgba('#FFFFFF', 0.12)} stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
        <path d="M 46 50 L 58 320" stroke={rgba('#FFFFFF', 0.55)} strokeWidth={10} strokeLinecap="round" />
      </svg>
    </>
  );
};

export const UsageProp: React.FC<P & {kind: PropKind}> = ({kind, ...p}) => {
  switch (kind) {
    case 'shaker': return <Shaker {...p} />;
    case 'bowl': return <Bowl {...p} />;
    case 'capsules': return <Capsules {...p} />;
    case 'glass': return <Glass {...p} />;
  }
};
