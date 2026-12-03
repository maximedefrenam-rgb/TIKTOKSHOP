import React from 'react';
import {spring} from 'remotion';
import {BRAND, SAFE_W} from '../brand';
import {s2f} from '../lib/anim';
import {EASE, SPRINGS, STUDIO, mix, onAccent, rgba} from './theme';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Produit en coupe, version studio : ce qui sort du produit devient une liste numérotée (01, 02, 03…)
 * alignée à gauche. Chaque ligne : pastille numérotée qui rebondit, libellé qui glisse hors d'un masque, filet d'accent.
 */
export const StudioCutList: React.FC<{items: {label: string; sub?: string; at: number}[]; frame: number; accent: string; top?: number}> = ({
  items, frame, accent, top = 300,
}) => {
  const gap = items.length > 3 ? 132 : 158;
  const x0 = BRAND.safe.left + 8;
  const chip = 92;
  // une seule taille pour toute la liste (la plus longue ligne décide) : rendu homogène
  const fitOf = (it: {label: string; sub?: string}) =>
    Math.min(122, (SAFE_W - chip - 40 - (it.sub ? it.sub.length * 21 + 18 : 0)) / (it.label.length * STUDIO.type.charWidth));
  const fs = Math.max(64, Math.min(...items.map(fitOf)));
  return (
    <>
      {items.map((it, i) => {
        const a = s2f(it.at);
        if (frame < a) return null;
        const pc = spring({frame: frame - a, fps: 30, config: SPRINGS.bouncy});
        const pl = EASE.out(clamp01((frame - a - 2) / 9));
        const line = EASE.out(clamp01((frame - a - 5) / 10));
        const y = top + i * gap;
        return (
          <div key={i} style={{position: 'absolute', left: x0, top: y, transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', gap: 22}}>
            <div style={{width: chip, height: chip, borderRadius: 18, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: `linear-gradient(180deg, ${mix(accent, '#FFFFFF', 0.2)}, ${accent})`, transform: `scale(${pc}) rotate(${(1 - Math.min(1, pc)) * -20}deg)`,
              boxShadow: `0 5px 0 ${mix(accent, STUDIO.ink, 0.55)}, 0 12px 30px ${rgba(accent, 0.4)}`,
              fontFamily: BRAND.fonts.body, fontWeight: 900, fontSize: 42, color: onAccent(accent)}}>
              {String(i + 1).padStart(2, '0')}
            </div>
            <div style={{position: 'relative', clipPath: pl < 1 ? 'inset(-30% -10% -30% 0%)' : undefined}}>
              <div style={{display: 'flex', alignItems: 'baseline', gap: 16, transform: `translateX(${(1 - pl) * -60}%)`, opacity: clamp01(pl * 1.5)}}>
                <span style={{fontFamily: BRAND.fonts.title, fontSize: fs, lineHeight: 1, color: '#FFFFFF', textTransform: 'uppercase', whiteSpace: 'nowrap',
                  letterSpacing: STUDIO.type.display.tracking, WebkitTextStroke: `3px ${STUDIO.ink}`, paintOrder: 'stroke fill',
                  textShadow: `0 ${fs * 0.05}px 0 ${mix('#FFFFFF', STUDIO.ink, 0.72)}, 0 14px 30px rgba(0,0,0,0.6)`}}>{it.label}</span>
                {it.sub && <span style={{fontFamily: BRAND.fonts.body, fontWeight: 800, fontSize: 40, color: rgba('#FFFFFF', 0.75), whiteSpace: 'nowrap'}}>{it.sub}</span>}
              </div>
              <div style={{height: 4, marginTop: 8, borderRadius: 2, width: '100%', background: `linear-gradient(90deg, ${accent}, ${rgba(accent, 0)})`,
                transform: `scaleX(${line})`, transformOrigin: '0% 50%'}} />
            </div>
          </div>
        );
      })}
    </>
  );
};
