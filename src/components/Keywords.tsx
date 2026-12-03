import React from 'react';
import {useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {BRAND, SAFE_CX, SAFE_W} from '../brand';
import {sp, SNAP, s2f, resolveColor} from '../lib/anim';
import type {Keyword} from '../types';
import {StudioEngine} from '../studio/context';
import {StudioText, StudioKeywords} from '../studio/Type';

/** Taille qui tient dans la zone de sécurité (Anton est condensée : ~0,48 em par caractère). */
export const fitSize = (text: string, size: number, small = false) => {
  const longest = Math.max(...text.split('\n').map((l) => l.length), 1);
  const factor = small ? 0.62 : 0.5;
  return Math.min(size, SAFE_W / (longest * factor));
};

export const BigText: React.FC<{
  text: string; size: number; color: string; y: number; progress: number; small?: boolean; rotate?: number; live?: number;
}> = (props) => {
  // moteur studio : titres animés mot par mot (le rendu d'origine reste inchangé)
  if (React.useContext(StudioEngine)) return <StudioText {...props} />;
  const {text, size, color, y, progress, small, rotate = 0, live} = props;
  // live = images depuis l'apparition : le texte continue de bouger légèrement (pas de texte statique)
  const lf = live ?? 0;
  const ly = live === undefined || small ? 0 : 7 * noise2D('kw' + text.length, lf / 40, y);
  const ls = live === undefined || small ? 1 : 1 + Math.min(0.05, lf * 0.0009);
  const lr = live === undefined || small ? 0 : 0.9 * noise2D('kr' + text.length, lf / 55, y);
  const fs = fitSize(text, size, small);
  return (
    <div
      style={{
        position: 'absolute', left: SAFE_CX, top: y, width: SAFE_W,
        transform: `translate(-50%, calc(-50% + ${ly}px)) scale(${progress * ls}) rotate(${(1 - progress) * -6 + rotate + lr}deg)`,
        opacity: Math.min(1, progress * 3),
        textAlign: 'center',
        fontFamily: small ? BRAND.fonts.body : BRAND.fonts.title,
        fontWeight: small ? 700 : 400,
        fontSize: fs, lineHeight: 0.98, color,
        textTransform: small ? 'none' : 'uppercase',
        letterSpacing: small ? 0 : 1,
        whiteSpace: 'pre-line',
        WebkitTextStroke: small ? undefined : '4px #0B0B0F', paintOrder: 'stroke fill',
        textShadow: `0 10px 40px rgba(0,0,0,0.7)${color !== BRAND.colors.text ? `, 0 0 40px ${color}55` : ''}`,
      }}
    >
      {text}
    </div>
  );
};

/** Mots-clés calés sur la voix. Les temps sont absolus ; `offset` = image de début de la séquence. */
export const Keywords: React.FC<{keywords: Keyword[]; sceneTo: number; offset: number; accent: string; defaultY: number}> = (props) => {
  if (React.useContext(StudioEngine)) return <StudioKeywords {...props} />;
  return <ClassicKeywords {...props} />;
};

const ClassicKeywords: React.FC<{keywords: Keyword[]; sceneTo: number; offset: number; accent: string; defaultY: number}> = ({
  keywords, sceneTo, offset, accent, defaultY,
}) => {
  const frame = useCurrentFrame() + offset;
  let stackIdx = 0;
  return (
    <>
      {keywords.map((k, i) => {
        const size = k.size ?? (k.small ? 54 : 150);
        const next = keywords.slice(i + 1).find((o) => !o.stack || !k.stack);
        const until = k.until ?? (k.stack ? sceneTo : next ? next.at : sceneTo);
        let y = k.y ?? defaultY;
        if (k.stack && k.y === undefined) {
          y = defaultY + stackIdx * fitSize(k.text, size, k.small) * 1.05;
          stackIdx++;
        }
        const a = s2f(k.at);
        const u = s2f(until);
        if (frame < a || frame > u + 6) return null;
        const pin = k.instant ? 1 : sp(frame, a);
        const pout = frame > u ? 1 - sp(frame, u, SNAP) : 1;
        return (
          <BigText
            key={i} text={k.text} size={size} small={k.small} y={y}
            color={resolveColor(k.color ?? (k.small ? 'white' : 'white'), accent)}
            progress={Math.max(0, pin * pout)}
            live={frame - a}
          />
        );
      })}
    </>
  );
};
