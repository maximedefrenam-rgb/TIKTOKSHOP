import React from 'react';
import {noise2D} from '@remotion/noise';
import {BRAND} from '../brand';
import {rand, s2f} from '../lib/anim';
import {EASE, mix, rgba} from './theme';
import {bounce} from './Fx';

/**
 * Format « problème d'abord » : vignettes illustrées du PROBLÈME (style cartoon du présentateur, contours épais,
 * clairement une illustration, exagéré et drôle). Bibliothèque réutilisable, activée sur n'importe quelle scène par
 * `vignettes: [{kind, at}]` : chaque vignette remplace la précédente sur un mot de la voix. Pendant ces plans le produit
 * se range en bas à droite (il reste visible dès l'image 0), puis reprend l'écran au plan suivant (« prends ça »).
 * Tout bouge en permanence (bruit, progressions) mais rien ne boucle.
 */
export type VignetteKind = 'stubble' | 'irritation' | 'razor' | 'tired' | 'coffee' | 'pale' | 'hairbrush' | 'oats' | 'wallet' | 'rep' | 'gum' | 'goo';

const OUT = BRAND.colors.bg;
const RED = '#FF3B30';
const SKIN = '#F2C29B';
const HAIR = '#4A2F1E';
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
/** progression 0 → 1 entre deux images */
const prog = (f: number, a: number, d: number) => EASE.inOut(clamp01((f - a) / d));

export const VIG = {cx: 460, cy: 925, r: 285};

/* -------------------------------------------------------------------------------------------- tête générique */
type HeadOpts = {
  f: number; a: number;
  skin?: string; eyes?: 'normal' | 'annoyed' | 'tired' | 'shock'; mouth?: 'flat' | 'frown' | 'grimace' | 'yawn' | 'disgust';
  stubble?: number; bumps?: number; sweat?: number; bags?: boolean; shiver?: number;
};
/** Tête cartoon (mec de 20–30 ans) dans un repère 400 × 460, origine en haut à gauche. */
const Head: React.FC<HeadOpts> = ({f, a, skin = SKIN, eyes = 'normal', mouth = 'flat', stubble = 0, bumps = 0, sweat = 0, bags = false, shiver = 0}) => {
  const d = f - a;
  const blinkAt = 34;
  const blink = d > blinkAt && d < blinkAt + 5 ? 1 - Math.abs(d - blinkAt - 2.5) / 2.5 : 0;
  const lid = eyes === 'tired' ? 0.55 + 0.1 * noise2D('lid', d * 0.05, 0) : eyes === 'annoyed' ? 0.3 : 0;
  const eyeR = eyes === 'shock' ? 30 : 22;
  const look = 6 * noise2D('look', d * 0.04, 1);
  const shade = mix(skin, OUT, 0.18);
  // poils de barbe : points répartis sur la mâchoire, apparaissent progressivement
  const dots = Array.from({length: 90}).map((_, i) => {
    const t = rand(i * 3 + 1), u = rand(i * 7 + 2);
    const ang = Math.PI * (0.08 + 0.84 * t);
    const rr = 0.55 + 0.42 * u;
    return {x: 200 + Math.cos(ang) * 150 * rr, y: 250 + Math.sin(ang) * 150 * rr + 10, on: rand(i + 40) < stubble};
  });
  const sx = shiver * 6 * Math.sin(d * 2.1);
  return (
    <g transform={`translate(${sx} 0)`}>
      {/* cou + col */}
      <path d="M 150 360 L 150 430 L 250 430 L 250 360 Z" fill={shade} stroke={OUT} strokeWidth={9} />
      <path d="M 60 470 Q 70 420 150 410 L 200 450 L 250 410 Q 330 420 340 470 Z" fill="#2B2F3A" stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
      {/* boutons rouges (irritation) sur le cou */}
      {Array.from({length: 9}).map((_, i) => {
        const on = bounce(f, a + 6 + i * 4) * (i < bumps * 9 ? 1 : 0);
        if (on <= 0) return null;
        return <circle key={i} cx={160 + rand(i + 3) * 80} cy={368 + rand(i + 8) * 50} r={7 * on} fill={RED} stroke={mix(RED, OUT, 0.4)} strokeWidth={2} />;
      })}
      {/* oreilles */}
      <ellipse cx={58} cy={235} rx={26} ry={40} fill={skin} stroke={OUT} strokeWidth={9} />
      <ellipse cx={342} cy={235} rx={26} ry={40} fill={skin} stroke={OUT} strokeWidth={9} />
      {/* visage */}
      <path d="M 70 170 Q 70 60 200 55 Q 330 60 330 170 L 330 260 Q 320 380 200 392 Q 80 380 70 260 Z" fill={skin} stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
      {/* ombre de barbe */}
      {stubble > 0 && <path d="M 78 250 Q 90 375 200 388 Q 310 375 322 250 Q 300 300 200 305 Q 100 300 78 250 Z" fill={rgba(HAIR, 0.22 * stubble)} />}
      {dots.map((p, i) => p.on ? <circle key={i} cx={p.x} cy={p.y} r={3.4} fill={HAIR} /> : null)}
      {/* cheveux (banane) */}
      <path d="M 66 175 Q 50 70 150 40 Q 250 0 330 60 Q 360 110 334 175 Q 300 110 200 112 Q 110 115 66 175 Z" fill={HAIR} stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
      <path d="M 140 60 Q 200 30 270 55" stroke={rgba('#FFFFFF', 0.35)} strokeWidth={9} fill="none" strokeLinecap="round" />
      {/* sourcils */}
      <path d={eyes === 'annoyed' ? 'M 105 165 L 175 182' : eyes === 'shock' ? 'M 105 150 Q 140 132 175 148' : 'M 108 168 Q 140 158 172 168'} stroke={HAIR} strokeWidth={11} strokeLinecap="round" fill="none" />
      <path d={eyes === 'annoyed' ? 'M 295 165 L 225 182' : eyes === 'shock' ? 'M 225 148 Q 260 132 295 150' : 'M 228 168 Q 260 158 292 168'} stroke={HAIR} strokeWidth={11} strokeLinecap="round" fill="none" />
      {/* yeux */}
      {[140, 260].map((x, k) => (
        <g key={k}>
          <ellipse cx={x} cy={210} rx={eyeR + 6} ry={eyeR + 4} fill="#FFFFFF" stroke={OUT} strokeWidth={7} />
          <circle cx={x + look} cy={214} r={eyes === 'shock' ? 9 : 11} fill={OUT} />
          {/* paupière */}
          {(lid > 0 || blink > 0) && <rect x={x - eyeR - 8} y={210 - eyeR - 6} width={(eyeR + 8) * 2} height={(eyeR * 2 + 12) * Math.max(lid, blink)} fill={skin} stroke={OUT} strokeWidth={6} />}
          {bags && <path d={`M ${x - 24} ${242} Q ${x} ${258} ${x + 24} ${242}`} stroke={rgba('#6B4FA0', 0.75)} strokeWidth={7} fill="none" strokeLinecap="round" />}
        </g>
      ))}
      {/* nez */}
      <path d="M 200 225 Q 185 275 205 285" stroke={mix(skin, OUT, 0.45)} strokeWidth={7} fill="none" strokeLinecap="round" />
      {/* bouche */}
      {mouth === 'flat' && <path d="M 160 325 L 240 325" stroke={OUT} strokeWidth={9} strokeLinecap="round" />}
      {mouth === 'frown' && <path d="M 158 335 Q 200 305 242 335" stroke={OUT} strokeWidth={9} fill="none" strokeLinecap="round" />}
      {mouth === 'grimace' && <g><rect x={150} y={308} width={100} height={36} rx={12} fill="#FFFFFF" stroke={OUT} strokeWidth={8} />
        {[175, 200, 225].map((x) => <path key={x} d={`M ${x} 310 L ${x} 342`} stroke={OUT} strokeWidth={5} />)}</g>}
      {mouth === 'yawn' && <ellipse cx={200} cy={330} rx={30} ry={24 + 10 * prog(f, a + 8, 16)} fill="#5A1E22" stroke={OUT} strokeWidth={8} />}
      {mouth === 'disgust' && <path d="M 155 330 Q 175 315 195 332 T 245 322" stroke={OUT} strokeWidth={9} fill="none" strokeLinecap="round" />}
      {/* goutte de sueur */}
      {sweat > 0 && (() => {
        const q = prog(f, a + 10, 26);
        return <path d={`M 330 ${120 + 70 * q} q -18 26 0 34 q 18 -8 0 -34 Z`} fill="#7FD3FF" stroke={OUT} strokeWidth={5} opacity={sweat} />;
      })()}
    </g>
  );
};

/* -------------------------------------------------------------------------------------------- vignettes */
type V = {f: number; a: number; accent: string};

/** Mal rasé : la barbe pousse en accéléré, il se gratte (traits qui grattent), « ?! ». */
const Stubble: React.FC<V> = ({f, a}) => {
  const grow = 0.35 + 0.65 * prog(f, a + 2, 30);
  const scratch = f - a - 14;
  return (
    <g>
      <g transform="translate(100 70)"><Head f={f} a={a} eyes="annoyed" mouth="frown" stubble={grow} /></g>
      {/* main qui gratte la joue */}
      {scratch > 0 && (() => {
        const k = Math.sin(scratch * 0.9) * 14 * Math.exp(-scratch / 40);
        return (
          <g transform={`translate(${420 + k} ${330 - k * 0.5}) rotate(-20)`}>
            <rect x={-38} y={-20} width={84} height={70} rx={30} fill={SKIN} stroke={OUT} strokeWidth={8} />
            {[-22, -2, 18].map((x) => <rect key={x} x={x} y={-52} width={18} height={44} rx={9} fill={SKIN} stroke={OUT} strokeWidth={7} />)}
            <rect x={-30} y={46} width={70} height={90} fill="#2B2F3A" stroke={OUT} strokeWidth={8} />
          </g>
        );
      })()}
      {/* traits « ça gratte » */}
      {[0, 1, 2].map((i) => {
        const o = clamp01((f - a - 16 - i * 5) / 6);
        return <path key={i} d={`M ${370 + i * 18} ${250 + i * 24} l 30 -12`} stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={o} />;
      })}
      <Bubble f={f} a={a + 20} x={430} y={140} text="?!" />
    </g>
  );
};

/** Irrité : boutons rouges qui poppent sur le cou, vagues de chaleur, grimace, sueur. */
const Irritation: React.FC<V> = ({f, a}) => (
  <g>
    <g transform="translate(100 70)"><Head f={f} a={a} eyes="shock" mouth="grimace" stubble={0.08} bumps={prog(f, a, 30)} sweat={1} /></g>
    {/* chaleur qui monte du cou */}
    {[0, 1, 2, 3].map((i) => {
      const q = clamp01((f - a - 8 - i * 6) / 30);
      if (q <= 0) return null;
      const x = 210 + i * 50;
      return <path key={i} d={`M ${x} ${520 - q * 160} q 14 -20 0 -40 q -14 -20 0 -40`} stroke={rgba(RED, 0.8)} strokeWidth={9} fill="none" strokeLinecap="round" opacity={1 - q * 0.6} />;
    })}
    {/* éclairs « aïe » */}
    {[[90, 360], [470, 380]].map(([x, y], i) => {
      const s = bounce(f, a + 12 + i * 6);
      return <path key={i} d="M 0 -40 L 14 -6 L 40 -10 L 16 10 L 26 44 L 0 18 L -26 44 L -16 10 L -40 -10 L -14 -6 Z" fill="#FFD60A" stroke={OUT} strokeWidth={6}
        transform={`translate(${x} ${y}) scale(${s}) rotate(${i ? 12 : -12})`} />;
    })}
  </g>
);

/** Rasoir jetable qui glisse sur la peau et laisse des petites coupures rouges. */
const Razor: React.FC<V> = ({f, a}) => {
  const q = prog(f, a + 2, 26);
  const x = 90 + q * 420;
  return (
    <g>
      {/* bande de peau (gros plan) */}
      <path d="M 40 300 Q 300 250 560 300 L 560 460 Q 300 420 40 460 Z" fill={SKIN} stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
      {Array.from({length: 26}).map((_, i) => {
        const px = 70 + i * 18;
        if (px < x - 10) return null;
        return <path key={i} d={`M ${px} ${330 + (i % 3) * 30} l 4 -14`} stroke={HAIR} strokeWidth={5} strokeLinecap="round" />;
      })}
      {/* coupures laissées derrière le rasoir */}
      {[0.15, 0.35, 0.55, 0.78].map((k, i) => {
        const cx = 90 + k * 420;
        const s = x > cx + 30 ? bounce(f, a + 2 + k * 26 + 3) : 0;
        return <path key={i} d={`M ${cx - 22 * s} ${360 + (i % 2) * 40} l ${44 * s} ${-8 * s}`} stroke={RED} strokeWidth={9} strokeLinecap="round" />;
      })}
      {/* rasoir */}
      <g transform={`translate(${x} 300) rotate(${-8 + 6 * noise2D('rz', f * 0.08, 0)})`}>
        <rect x={-70} y={-40} width={140} height={46} rx={10} fill="#E9EDF5" stroke={OUT} strokeWidth={8} />
        <path d="M -60 0 L 60 0" stroke="#9AA3B5" strokeWidth={6} />
        <rect x={-14} y={-210} width={28} height={180} rx={12} fill="#3D7BFF" stroke={OUT} strokeWidth={8} />
        <path d="M -4 -190 L -4 -60" stroke={rgba('#FFFFFF', 0.5)} strokeWidth={6} strokeLinecap="round" />
      </g>
      <Bubble f={f} a={a + 16} x={400} y={150} text="AÏE" />
    </g>
  );
};

/** Coup de barre : yeux mi-clos, cernes, bâillement, « Z » qui montent, batterie qui se vide. */
const Tired: React.FC<V> = ({f, a}) => {
  const lvl = 0.32 - 0.26 * prog(f, a, 40);
  return (
    <g>
      <g transform={`translate(70 ${80 + 18 * prog(f, a, 50)}) rotate(${-6 * prog(f, a, 50)} 200 230)`}>
        <Head f={f} a={a} eyes="tired" mouth="yawn" bags />
      </g>
      {[0, 1, 2].map((i) => {
        const q = clamp01((f - a - 6 - i * 9) / 34);
        if (q <= 0) return null;
        return <text key={i} x={400 + i * 34 + 20 * Math.sin(q * 3)} y={260 - q * 200} fontFamily="Anton, Impact, sans-serif" fontSize={56 + i * 14}
          fill="#FFFFFF" stroke={OUT} strokeWidth={5} paintOrder="stroke" opacity={1 - q * 0.5}>Z</text>;
      })}
      {/* batterie */}
      <g transform="translate(440 380)">
        <rect x={0} y={0} width={130} height={64} rx={12} fill="#1C1F27" stroke="#FFFFFF" strokeWidth={7} />
        <rect x={130} y={20} width={12} height={24} rx={4} fill="#FFFFFF" />
        <rect x={9} y={9} width={112 * lvl} height={46} rx={6} fill={lvl < 0.15 ? RED : '#FFB020'} />
      </g>
    </g>
  );
};

/** Les cafés s'empilent (un gobelet après l'autre) et les pièces partent. */
const Coffee: React.FC<V> = ({f, a}) => (
  <g>
    {Array.from({length: 4}).map((_, i) => {
      const s = bounce(f, a + i * 7);
      if (s <= 0) return null;
      const x = 120 + (i % 2) * 190 + (i > 1 ? 95 : 0), y = i > 1 ? 210 : 390;
      return (
        <g key={i} transform={`translate(${x} ${y + (1 - Math.min(s, 1)) * -260}) rotate(${(i - 1.5) * 5})`}>
          <path d="M 0 0 L 150 0 L 132 170 L 18 170 Z" fill="#F4EDE4" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
          <rect x={-8} y={-26} width={166} height={30} rx={10} fill="#5B3A29" stroke={OUT} strokeWidth={8} />
          <rect x={14} y={60} width={122} height={50} fill="#C69C6D" stroke={OUT} strokeWidth={6} />
        </g>
      );
    })}
    {/* pièces qui s'envolent */}
    {Array.from({length: 5}).map((_, i) => {
      const d = f - a - 10 - i * 5;
      if (d < 0) return null;
      const x = 470 + i * 14 + d * (2 + rand(i) * 2), y = 520 - d * 9 + 0.12 * d * d;
      return <g key={i} transform={`translate(${x} ${y}) scale(${Math.min(1, d / 5)})`} opacity={clamp01(1 - d / 40)}>
        <circle r={26} fill="#FFD60A" stroke={OUT} strokeWidth={6} />
        <text x={0} y={12} textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize={34} fill={OUT}>€</text>
      </g>;
    })}
  </g>
);

/** Blanc comme un cul : tête toute pâle dans un miroir, flocons, frisson qui s'amortit. */
const Pale: React.FC<V> = ({f, a}) => {
  const pale = mix(SKIN, '#F6F4FA', 0.75 + 0.25 * prog(f, a, 24));
  const shiver = Math.exp(-(f - a) / 30);
  return (
    <g>
      <ellipse cx={300} cy={290} rx={250} ry={290} fill="#BFE3F2" stroke={OUT} strokeWidth={12} />
      <ellipse cx={300} cy={290} rx={228} ry={268} fill="#DDF1F9" />
      <path d="M 120 140 L 200 80" stroke={rgba('#FFFFFF', 0.9)} strokeWidth={16} strokeLinecap="round" />
      <g transform="translate(100 60) scale(1)"><Head f={f} a={a} skin={pale} eyes="shock" mouth="frown" shiver={shiver} /></g>
      {Array.from({length: 10}).map((_, i) => {
        const y = -40 + ((f - a) * (2 + rand(i) * 2) + rand(i + 5) * 600) % 640;
        const x = 40 + rand(i + 9) * 520 + 20 * noise2D('sn' + i, f * 0.03, 0);
        return <text key={i} x={x} y={y} fontSize={34 + rand(i) * 20} fill="#FFFFFF" stroke={OUT} strokeWidth={3} paintOrder="stroke">❄</text>;
      })}
    </g>
  );
};

/** Brosse pleine de cheveux cassés / fourchus qui s'accumulent. */
const Hairbrush: React.FC<V> = ({f, a, accent}) => (
  <g>
    <g transform={`rotate(${-18 + 4 * noise2D('br', f * 0.04, 0)} 300 300)`}>
      <rect x={270} y={300} width={60} height={250} rx={26} fill={mix(accent, OUT, 0.35)} stroke={OUT} strokeWidth={9} />
      <ellipse cx={300} cy={220} rx={150} ry={120} fill={accent} stroke={OUT} strokeWidth={10} />
      {Array.from({length: 24}).map((_, i) => {
        const x = 200 + (i % 6) * 40, y = 150 + Math.floor(i / 6) * 42;
        return <circle key={i} cx={x} cy={y} r={7} fill="#FFFFFF" stroke={OUT} strokeWidth={3} />;
      })}
      {/* cheveux pris dans la brosse */}
      {Array.from({length: 9}).map((_, i) => {
        const q = prog(f, a + i * 3, 12);
        if (q <= 0) return null;
        const y = 150 + rand(i) * 140, x0 = 170 + rand(i + 1) * 60;
        const len = 260 * q;
        return <g key={i}>
          <path d={`M ${x0} ${y} q ${len * 0.5} ${-30 + rand(i + 2) * 60} ${len} ${rand(i + 3) * 40 - 20}`} stroke="#3A2416" strokeWidth={5} fill="none" strokeLinecap="round" />
          {/* pointe fourchue */}
          {q > 0.95 && <path d={`M ${x0 + len} ${y + rand(i + 3) * 40 - 20} l 18 -10 M ${x0 + len} ${y + rand(i + 3) * 40 - 20} l 18 10`} stroke="#3A2416" strokeWidth={4} strokeLinecap="round" />}
        </g>;
      })}
    </g>
    {/* cheveux qui tombent */}
    {Array.from({length: 5}).map((_, i) => {
      const d = f - a - 14 - i * 6;
      if (d < 0) return null;
      const y = 380 + d * 6, x = 420 + rand(i) * 120 + 20 * Math.sin(d * 0.15 + i);
      return <path key={i} d={`M ${x} ${y} q 20 30 0 60`} stroke="#3A2416" strokeWidth={4} fill="none" opacity={clamp01(1 - d / 40)} />;
    })}
  </g>
);

/** Bol de flocons secs « carton » : nuage de poussière, cuillère plantée qui ne bouge pas. */
const Oats: React.FC<V> = ({f, a}) => (
  <g>
    <g transform="translate(60 220)">
      <path d="M 0 120 Q 10 330 240 334 Q 470 330 480 120 Z" fill="#8C9AB0" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
      <ellipse cx={240} cy={120} rx={240} ry={56} fill="#C9A66B" stroke={OUT} strokeWidth={10} />
      {Array.from({length: 26}).map((_, i) => (
        <ellipse key={i} cx={40 + rand(i) * 400} cy={100 + rand(i + 4) * 40} rx={18} ry={9} transform={`rotate(${rand(i + 7) * 180} ${40 + rand(i) * 400} ${100 + rand(i + 4) * 40})`}
          fill="#E2C48A" stroke={OUT} strokeWidth={3} />
      ))}
      {/* cuillère plantée, qui vibre à peine */}
      <g transform={`translate(300 60) rotate(${12 + 2 * Math.sin((f - a) * 0.6) * Math.exp(-(f - a) / 20)})`}>
        <rect x={-12} y={-230} width={24} height={230} rx={12} fill="#D9DCE3" stroke={OUT} strokeWidth={7} />
      </g>
    </g>
    {/* nuage de poussière sèche */}
    {Array.from({length: 7}).map((_, i) => {
      const q = prog(f, a + 6 + i * 2, 26);
      if (q <= 0) return null;
      return <circle key={i} cx={180 + i * 45 + 30 * q * (rand(i) - 0.5)} cy={290 - 120 * q - rand(i) * 40} r={20 + 30 * q} fill={rgba('#E2C48A', 0.5 * (1 - q))} />;
    })}
    <Bubble f={f} a={a + 18} x={165} y={200} text="BEURK" />
  </g>
);

/** Portefeuille vide : il s'ouvre, une mite s'envole, zéro pièce. */
const Wallet: React.FC<V> = ({f, a}) => {
  const open = prog(f, a + 2, 12);
  const d = f - a - 12;
  return (
    <g>
      <g transform="translate(110 260)">
        <rect x={0} y={60} width={380} height={230} rx={26} fill="#6B4A32" stroke={OUT} strokeWidth={10} />
        <path d={`M 0 ${80 - 70 * open} L 380 ${80 - 70 * open} L 380 ${150 - 40 * open} L 0 ${150 - 40 * open} Z`} fill="#83603F" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
        <rect x={30} y={150} width={320} height={110} rx={12} fill="#4E3523" />
      </g>
      {d > 0 && (() => {
        const x = 300 + d * 5 + 30 * Math.sin(d * 0.35), y = 360 - d * 7;
        const w = Math.sin(d * 1.3) * 16;
        return <g transform={`translate(${x} ${y})`} opacity={clamp01(1 - d / 50)}>
          <ellipse cx={-18} cy={0} rx={22} ry={14 + w} fill="#D8D0C0" stroke={OUT} strokeWidth={4} />
          <ellipse cx={18} cy={0} rx={22} ry={14 - w * 0.6} fill="#D8D0C0" stroke={OUT} strokeWidth={4} />
          <ellipse cx={0} cy={0} rx={6} ry={16} fill="#6B5E4E" />
        </g>;
      })()}
    </g>
  );
};

/** Tu lâches à la 8e rep : la barre monte de moins en moins haut puis retombe, jauge qui se vide, sueur, « 8E REP ». */
const Rep: React.FC<V> = ({f, a, accent}) => {
  const d = f - a;
  const drop = prog(f, a + 26, 8);
  const amp = 70 * Math.exp(-d / 22);
  const lift = drop > 0 ? -amp * (1 - drop) : -Math.abs(Math.sin(d * 0.32)) * amp;
  const barY = 120 + lift + drop * 150;
  const lvl = 0.9 - 0.82 * prog(f, a, 30);
  return (
    <g>
      <g transform="translate(110 150)"><Head f={f} a={a} eyes={drop > 0.3 ? 'shock' : 'annoyed'} mouth="grimace" sweat={1} /></g>
      {/* barre + disques */}
      <g transform={`translate(0 ${barY}) rotate(${drop * 9} 300 0)`}>
        <rect x={40} y={-9} width={520} height={18} rx={9} fill="#C9CED8" stroke={OUT} strokeWidth={6} />
        {[60, 100, 460, 500].map((x, i) => <rect key={i} x={x} y={i % 3 ? -50 : -70} width={40} height={i % 3 ? 100 : 140} rx={10} fill={i % 3 ? mix(accent, OUT, 0.2) : '#2B2F3A'} stroke={OUT} strokeWidth={7} />)}
      </g>
      {/* jauge */}
      <g transform="translate(500 210)">
        <rect x={0} y={0} width={60} height={250} rx={14} fill="#1C1F27" stroke="#FFFFFF" strokeWidth={7} />
        <rect x={9} y={9 + 232 * (1 - lvl)} width={42} height={232 * lvl} rx={8} fill={lvl < 0.25 ? RED : accent} />
      </g>
      <Bubble f={f} a={a + 22} x={205} y={170} text="8E REP" />
    </g>
  );
};

/** Chewing-gum mou : la boule rose s'affaisse et coule, le chrono file (« 2 MIN »), bulle « MOU ». */
const Gum: React.FC<V> = ({f, a}) => {
  const q = prog(f, a + 2, 34);
  const wob = 6 * noise2D('gum', (f - a) * 0.08, 0);
  const pink = '#FF8FC7';
  const hand = -90 + 300 * prog(f, a, 40);
  return (
    <g>
      {/* boule de chewing-gum qui s'affaisse */}
      <g transform={`translate(250 ${330 + 60 * q})`}>
        <ellipse cx={0} cy={0} rx={130 + 70 * q + wob} ry={110 - 60 * q} fill={pink} stroke={OUT} strokeWidth={10} />
        <path d="M -60 -50 Q -20 -80 30 -62" stroke={rgba('#FFFFFF', 0.6)} strokeWidth={12} fill="none" strokeLinecap="round" opacity={1 - q} />
        {/* coulures */}
        {[-80, 10, 90].map((x, i) => {
          const len = 120 * prog(f, a + 12 + i * 4, 24);
          return len > 2 ? <path key={i} d={`M ${x - 14} ${40 - 50 * q} L ${x - 14} ${40 - 50 * q + len} Q ${x} ${60 - 50 * q + len} ${x + 14} ${40 - 50 * q + len} L ${x + 14} ${40 - 50 * q} Z`}
            fill={pink} stroke={OUT} strokeWidth={7} strokeLinejoin="round" /> : null;
        })}
        {/* yeux tristes de la boule */}
        {[-40, 40].map((x) => <g key={x}><circle cx={x} cy={-10 + 20 * q} r={16} fill="#FFFFFF" stroke={OUT} strokeWidth={5} /><circle cx={x} cy={-4 + 20 * q} r={7} fill={OUT} /></g>)}
        <path d={`M -26 ${40 + 10 * q} Q 0 ${24 + 10 * q} 26 ${40 + 10 * q}`} stroke={OUT} strokeWidth={7} fill="none" strokeLinecap="round" />
      </g>
      {/* chrono */}
      <g transform="translate(470 210)">
        <circle r={78} fill="#FFFFFF" stroke={OUT} strokeWidth={9} />
        <rect x={-14} y={-104} width={28} height={24} rx={6} fill={OUT} />
        <path d={`M 0 0 L ${58 * Math.cos((hand * Math.PI) / 180)} ${58 * Math.sin((hand * Math.PI) / 180)}`} stroke={RED} strokeWidth={9} strokeLinecap="round" />
        <circle r={10} fill={OUT} />
        <text x={0} y={128} textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize={54} fill="#FFFFFF" stroke={OUT} strokeWidth={6} paintOrder="stroke">2 MIN</text>
      </g>
      <Bubble f={f} a={a + 20} x={130} y={120} text="MOU" />
    </g>
  );
};

/** Résine collante : pot de résine noire, la cuillère remonte un fil qui colle et s'étire, « BEURK ». */
const Goo: React.FC<V> = ({f, a}) => {
  const q = prog(f, a + 2, 30);
  const spoonY = 330 - 220 * q;
  const tar = '#1E1410';
  return (
    <g>
      {/* pot */}
      <path d="M 150 360 L 150 540 Q 150 570 180 570 L 420 570 Q 450 570 450 540 L 450 360 Z" fill={rgba('#DDEAF2', 0.85)} stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
      <path d="M 160 420 L 440 420 L 440 540 Q 440 560 420 560 L 180 560 Q 160 560 160 540 Z" fill={tar} />
      <rect x={136} y={330} width={328} height={40} rx={12} fill="#B9C4CE" stroke={OUT} strokeWidth={9} />
      {/* fil de résine qui s'étire entre le pot et la cuillère */}
      <path d={`M 290 420 Q ${300 + 14 * noise2D('goo', f * 0.05, 0)} ${(420 + spoonY) / 2} 300 ${spoonY + 30} L 316 ${spoonY + 30} Q ${314 + 10 * noise2D('goo2', f * 0.05, 0)} ${(420 + spoonY) / 2} 322 420 Z`} fill={tar} />
      {/* cuillère */}
      <g transform={`translate(310 ${spoonY}) rotate(${-10 + 4 * noise2D('sp', f * 0.05, 1)})`}>
        <ellipse cx={0} cy={20} rx={46} ry={30} fill="#D9DCE3" stroke={OUT} strokeWidth={8} />
        <ellipse cx={0} cy={22} rx={34} ry={20} fill={tar} />
        <rect x={-11} y={-230} width={22} height={226} rx={11} fill="#D9DCE3" stroke={OUT} strokeWidth={7} />
      </g>
      {/* gouttes qui retombent */}
      {[0, 1].map((i) => {
        const d = f - a - 20 - i * 9;
        if (d < 0) return null;
        return <ellipse key={i} cx={290 + i * 26} cy={spoonY + 60 + d * 6} rx={10} ry={16} fill={tar} opacity={clamp01(1 - d / 26)} />;
      })}
      <Bubble f={f} a={a + 18} x={165} y={200} text="BEURK" />
    </g>
  );
};

/** Petite bulle de BD avec un mot (« ?! », « AÏE »…), entrée en rebond. */
const Bubble: React.FC<{f: number; a: number; x: number; y: number; text: string}> = ({f, a, x, y, text}) => {
  const s = bounce(f, a);
  if (s <= 0) return null;
  const w = 60 + text.length * 34;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(8)`}>
      <path d={`M ${-w / 2} -50 L ${w / 2} -50 L ${w / 2} 40 L 10 40 L -16 72 L -10 40 L ${-w / 2} 40 Z`} fill="#FFFFFF" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
      <text x={0} y={18} textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize={58} fill={RED}>{text}</text>
    </g>
  );
};

const DRAW: Record<VignetteKind, React.FC<V>> = {
  stubble: Stubble, irritation: Irritation, razor: Razor, tired: Tired, coffee: Coffee, pale: Pale, hairbrush: Hairbrush, oats: Oats, wallet: Wallet, rep: Rep, gum: Gum, goo: Goo,
};

/**
 * Vignettes d'une scène : cadre « bulle » à la couleur de la marque + illustration en cours.
 * La 1re vignette de la vidéo (at ≈ 0) est déjà en place à l'image 0 (miniature) ; les suivantes remplacent la
 * précédente (sortie rapide puis entrée en rebond).
 */
export const Vignettes: React.FC<{items: {kind: VignetteKind; at: number}[]; f: number; accent: string}> = ({items, f, accent}) => {
  const {cx, cy, r} = VIG;
  const t = f / 30;
  const starts = items.map((v) => s2f(v.at));
  let cur = 0;
  starts.forEach((s, k) => { if (f >= s - 4) cur = k; });
  const a = starts[cur];
  const instant = a <= 2;
  const enter = instant ? 1 : bounce(f, a);
  // sortie de la vignette précédente pendant les 4 images avant la suivante
  const next = starts[cur + 1];
  const leave = next !== undefined ? clamp01((f - (next - 4)) / 4) : 0;
  const s = enter * (1 - leave);
  const Draw = DRAW[items[cur].kind];
  const sway = 3 * noise2D('vg', t * 0.4, 0);
  const drift = 10 * noise2D('vgy', t * 0.3, 1);
  const frameIn = instant ? 1 : bounce(f, starts[0]);
  return (
    <div style={{position: 'absolute', left: cx - r, top: cy - r + drift, width: r * 2, height: r * 2, transform: `scale(${frameIn}) rotate(${sway}deg)`}}>
      {/* cadre bulle */}
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: `radial-gradient(circle at 40% 35%, ${mix(accent, '#FFFFFF', 0.35)} 0%, ${accent} 60%, ${mix(accent, OUT, 0.35)} 100%)`,
        border: `12px solid ${OUT}`, boxShadow: `0 0 0 8px ${rgba('#FFFFFF', 0.9)}, 0 30px 80px rgba(0,0,0,0.55), 0 0 90px ${rgba(accent, 0.45)}`, overflow: 'hidden'}}>
        {/* lignes de vitesse derrière l'illustration */}
        <div style={{position: 'absolute', inset: -40, opacity: 0.18, transform: `rotate(${(f - a) * 0.3}deg)`,
          background: `repeating-conic-gradient(${OUT} 0deg 4deg, transparent 4deg 16deg)`}} />
        <svg viewBox="0 0 600 600" width={r * 2} height={r * 2} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible',
          transform: `scale(${s})`, transformOrigin: '50% 60%'}}>
          <Draw f={f} a={a} accent={accent} />
        </svg>
      </div>
    </div>
  );
};
