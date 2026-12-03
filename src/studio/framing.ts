import type {Scene} from '../types';
import {STUDIO} from './theme';

/**
 * Cadrage de chaque plan : gros plan produit, plan large, plan typographique (les chiffres priment, le produit
 * s'efface sur le côté) ou plan moyen. Deux plans qui se suivent n'ont jamais le même cadrage.
 * Le cadrage pilote la taille / place du produit (Hero), le mouvement de caméra (rig) et le décor (Backdrop).
 */
export type Framing = keyof typeof STUDIO.framing.kinds;

const base = (s: Scene, benefitIndex: number): Framing => {
  if (s.illustration) return 'wide';
  switch (s.kind) {
    case 'hook': case 'cta': case 'cutaway': case 'photo': case 'usage': case 'beforeAfter': return 'medium';
    case 'deal': case 'price': case 'reviews': case 'compare': case 'power': case 'muscle': case 'doses': case 'myth': return 'type';
    case 'flavors': return 'wide';
    case 'benefit': return benefitIndex % 2 === 0 ? 'close' : 'wide';
  }
};

export const framingsOf = (scenes: Scene[]): Framing[] => {
  const out: Framing[] = [];
  let b = 0;
  scenes.forEach((s, i) => {
    let f = base(s, s.kind === 'benefit' ? b++ : 0);
    if (i > 0 && f === out[i - 1]) f = f === 'close' ? 'wide' : f === 'wide' ? 'close' : f === 'type' ? 'medium' : 'close';
    out.push(f);
  });
  return out;
};
