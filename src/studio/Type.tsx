import React from 'react';
import {TurboCtx} from './turbo';
import {spring, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {BRAND, SAFE_CX, SAFE_W} from '../brand';
import {s2f, resolveColor} from '../lib/anim';
import type {Keyword} from '../types';
import {EASE, SPRINGS, STUDIO, mix, onAccent, rgba} from './theme';
import {AccentCtx, SceneStyleCtx} from './context';
import {useKit} from './brandkit';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const fps = BRAND.video.fps;

/** Taille d'une ligne pour qu'elle tienne dans la zone de sécurité (chaque ligne est calée séparément : « texte empilé »). */
export const lineSize = (line: string, size: number, small = false, extra = 0, widths?: {display: number; body: number}) => {
  // largeur par caractère de la police du kit (Anton par défaut : 0,5) ; petits textes en police de texte
  const w = small ? (widths ? Math.max(0.6, widths.body) : 0.6) : widths?.display ?? STUDIO.type.charWidth;
  return Math.min(size, SAFE_W / ((Math.max(1, small ? line.length : glyphUnits(line)) + extra) * w));
};

/** Largeur relative des capitales (1 = largeur moyenne ; ×1,04 et emoji = 3,1 d’après les miniatures du lot 17) : les lettres rondes / larges (M, W, O…) débordaient
 *  (« BLANC COMME » mesuré à 0,58 em par lettre en Anton, contre 0,5 supposé), les étroites (I, 1, ponctuation) moins. */
const glyphUnits = (line: string) => [...line.toUpperCase()].reduce((s, c) =>
  s + (/[MW]/.test(c) ? 1.6 : /[ABCDGHKNOQUVX02-9À-ÖØ-Þ]/.test(c) ? 1.2 : /[EFLPRSTYZ]/.test(c) ? 0.95
    : /[IJ1!.,:;'’|-]/.test(c) ? 0.55 : c === ' ' ? 0.5 : /\p{Extended_Pictographic}/u.test(c) ? 3.1 : 1), 0) * 1.04;

/** Index du mot à mettre en évidence (premier mot qui contient un chiffre), -1 sinon. */
const highlightIndex = (words: string[]) => words.findIndex((w) => /\d/.test(w));

type TextProps = {
  text: string; size: number; color: string; y: number;
  /** entrée 0 → 1 (ressort, peut dépasser 1) — utilisé quand `live` est absent */
  progress: number;
  small?: boolean; rotate?: number;
  /** images écoulées depuis l'apparition : active l'apparition mot par mot */
  live?: number;
  /** sortie 0 → 1 */
  exit?: number;
  /** autorise le bandeau de mise en évidence (titres calés sur la voix) */
  highlight?: boolean;
};

/**
 * Titre « studio » : chaque mot monte depuis un masque avec un léger dépassement, en cascade ;
 * le premier chiffre / prix d'un grand titre est posé sur un bandeau de la couleur d'accent ;
 * à la sortie, les mots repartent vers le haut. Profondeur : contour fin + ombre portée pleine + ombre douce.
 */
export const StudioText: React.FC<TextProps> = ({text, size, color, y, progress, small, rotate = 0, live, exit = 0, highlight}) => {
  const {align} = React.useContext(SceneStyleCtx);
  // turbo : les jump cuts zooment / décalent l'image → titres en drapeau rentrés de 40 px (jamais collés au bord)
  const turbo = React.useContext(TurboCtx);
  const accent = React.useContext(AccentCtx);
  const kit = useKit();
  const T = STUDIO.type;
  const speed = STUDIO.motion.speed;
  // un chiffre et son unité restent ensemble (« 0,28 € », « 100 MG », « -32 % ») : espace insécable
  const lines = text.replace(/(\d)\s(\d{3})\b/g, '$1\u00a0$2').replace(/(\d)\s+(€|%|MG|G|KG|ML|H|MIN|°C|ANS|MOIS|DOSES?|SACHETS?|GÉLULES?)(?=\s|$|[?!,.])/giu, '$1\u00a0$2').split('\n');
  const flat = lines.flatMap((l) => l.split(' ').filter(Boolean));
  const hiAt = highlight && T.highlight.enabled && !small ? highlightIndex(flat) : -1;
  const left = align === 'left' && !small;

  // mouvement de vie une fois posé (aucune boucle : bruit + dérive lente)
  const lf = live ?? 0;
  const ly = small || live === undefined ? 0 : 4 * noise2D('st' + text.length, lf / 45, y);
  const ls = small || live === undefined ? 1 : 1 + Math.min(0.03, lf * 0.0006);

  // progression d'un mot (cascade quand `live` est connu)
  const wordP = (i: number) => {
    if (live === undefined) return progress;
    // petites mentions (légales, sources) : affichées d'un bloc, jamais mot par mot
    const f = live * speed - (small ? 0 : i * T.stagger);
    return f <= 0 ? 0 : spring({frame: f, fps, config: SPRINGS.snappy});
  };
  const bandP = (i: number) => {
    if (live === undefined) return clamp01(progress * 1.6);
    const f = live * speed - i * T.stagger + 1;
    return EASE.out(clamp01(f / 8));
  };

  let wi = 0;
  return (
    <div style={{
      position: 'absolute', top: y, width: SAFE_W,
      left: left ? BRAND.safe.left + (turbo ? 46 : 6) : SAFE_CX,
      transform: `translate(${left ? '0' : '-50%'}, -50%) translateY(${ly}px) scale(${ls}) rotate(${rotate}deg)`,
      transformOrigin: left ? '0% 50%' : '50% 50%',
      textAlign: left ? 'left' : 'center',
    }}>
      {left && live !== undefined && (
        // filet d'accent au-dessus d'un titre en drapeau (mise en page éditoriale)
        <div style={{width: 150, height: 10, borderRadius: 5, marginBottom: 18, background: accent,
          transform: `scaleX(${EASE.out(clamp01(live * speed / 10)) * (1 - exit)})`, transformOrigin: '0% 50%',
          boxShadow: `0 0 24px ${rgba(accent, 0.5)}`}} />
      )}
      {lines.map((line, li) => {
        const words = line.split(' ').filter(Boolean);
        const hasHi = words.some((_, k) => wi + k === hiAt);
        const heroAbove = li > 0 && hiAt >= 0 && hiAt < wi;
        const fs = lineSize(line, heroAbove ? size * 0.62 : size, small, hasHi ? 1.2 : 0, kit.width);
        // deux tons : la première ligne garde la couleur, la suite passe en blanc
        const lineColor = !small && li > 0 && color !== kit.colors.text ? kit.colors.secondary : color;
        return (
          <div key={li} style={{lineHeight: small ? 1.15 : T.display.leading, fontSize: fs, whiteSpace: 'nowrap'}}>
            {words.map((w, k) => {
              const i = wi++;
              const p = wordP(i);
              const settled = p > 0.999 && exit <= 0;
              const isHi = i === hiAt;
              const ty = (1 - p) * 108 - exit * 112;
              const clip = settled ? undefined : exit > 0 ? 'inset(-6% -30% -40% -30%)' : 'inset(-40% -30% -6% -30%)';
              const word = small ? (
                <span style={{
                  display: 'inline-block', transform: `translateY(${(1 - Math.min(1, p)) * 40 - exit * 40}%)`, opacity: clamp01(p * 2) * (1 - exit),
                  fontFamily: kit.font.body, fontWeight: T.caption.weight, letterSpacing: `${T.caption.tracking}px`,
                  color: rgba('#FFFFFF', 0.92), textShadow: '0 2px 12px rgba(0,0,0,0.85)',
                }}>{w}</span>
              ) : (
                <span style={{
                  display: 'inline-block', position: 'relative',
                  transform: `perspective(700px) translateY(${ty}%) rotateX(${(1 - Math.min(1, p)) * -70 + exit * 50}deg)`, transformOrigin: '50% 100%', opacity: clamp01(p * 2.2) * (1 - exit * 0.6),
                  fontFamily: kit.font.display, textTransform: 'uppercase', letterSpacing: `${T.display.tracking}px`,
                  color: isHi ? onAccent(accent) : lineColor,
                  padding: isHi ? T.highlight.pad : undefined,
                  WebkitTextStroke: isHi ? undefined : `${T.display.stroke}px ${STUDIO.ink}`, paintOrder: 'stroke fill',
                  textShadow: isHi ? 'none' : [
                    `0 ${(fs * T.display.extrude).toFixed(1)}px 0 ${mix(lineColor, STUDIO.ink, 0.72)}`,
                    '0 18px 38px rgba(0,0,0,0.55)',
                    lineColor !== BRAND.colors.text ? `0 0 46px ${rgba(lineColor, 0.32)}` : '',
                  ].filter(Boolean).join(', '),
                }}>
                  {isHi && (
                    <span style={{
                      position: 'absolute', inset: 0, zIndex: -1, borderRadius: T.highlight.radius, background: accent,
                      transform: `scaleX(${bandP(i)}) skewX(-6deg)`, transformOrigin: '0% 50%',
                      boxShadow: `0 ${fs * 0.06}px 0 ${mix(accent, STUDIO.ink, 0.55)}, 0 20px 50px ${rgba(accent, 0.35)}`,
                    }} />
                  )}
                  <span style={{position: 'relative'}}>{w}</span>
                </span>
              );
              return (
                <React.Fragment key={k}>
                  <span style={{display: 'inline-block', clipPath: clip}}>{word}</span>
                  {k < words.length - 1 && <span style={{display: 'inline-block', width: small ? '0.28em' : '0.22em'}} />}
                </React.Fragment>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

/** Mots-clés calés sur la voix, version studio (mêmes données que la version d'origine). */
export const StudioKeywords: React.FC<{keywords: Keyword[]; sceneTo: number; offset: number; accent: string; defaultY: number}> = ({
  keywords, sceneTo, offset, accent, defaultY,
}) => {
  const frame = useCurrentFrame() + offset;
  const kit = useKit();
  // calendrier : un titre qui en remplace un autre n'entre qu'une fois le précédent complètement sorti
  // (le précédent reste au moins 12 images, sa sortie dure 7 images) → jamais deux titres superposés
  const outF = 7, minShow = 12;
  const sched = React.useMemo(() => {
    const st = keywords.map((k) => ({a: s2f(k.at), u: 0}));
    keywords.forEach((k, i) => {
      const j = keywords.findIndex((o, n) => n > i && (!o.stack || !k.stack));
      if (k.stack && (j < 0 || keywords[j].stack)) { st[i].u = s2f(k.until ?? sceneTo); return; }
      if (j < 0) { st[i].u = s2f(k.until ?? sceneTo); return; }
      st[i].u = k.until !== undefined ? s2f(k.until) : Math.max(st[i].a + minShow, s2f(keywords[j].at) - outF);
      st[j].a = Math.max(st[j].a, st[i].u + outF);
    });
    return st;
  }, [keywords, sceneTo]);
  let stackIdx = 0;
  return (
    <>
      {keywords.map((k, i) => {
        const size = k.size ?? (k.small ? 54 : 150);
        let y = k.y ?? defaultY;
        if (k.stack && k.y === undefined) {
          const first = k.text.split('\n')[0];
          y = defaultY + stackIdx * lineSize(first, size, k.small, 0, kit.width) * 1.05;
          stackIdx++;
        }
        const {a, u} = sched[i];
        if (frame < a || frame > u + outF) return null;
        const exit = frame > u ? EASE.in(clamp01((frame - u) / outF)) : 0;
        return (
          <StudioText
            key={i} text={k.text} size={size} small={k.small} y={y}
            color={!k.color || k.color === 'white' ? kit.colors.text : resolveColor(k.color, accent)}
            progress={1}
            live={k.instant ? 10_000 : frame - a}
            exit={exit}
            highlight={(k.size ?? 150) >= STUDIO.type.highlight.minSize}
          />
        );
      })}
    </>
  );
};
