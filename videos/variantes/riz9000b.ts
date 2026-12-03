/**
 * riz-9000b (03/12) : reprise de riz-9000 (lot 5) pour le moteur studio, après le Black Friday.
 * Même prise de voix Simon, dont on a seulement coupé les mots « Black Friday » (0 crédit) ; à l'écran « PROMO ».
 */
import {variant, kw, JACKETS} from '../../src/lib/variant';
import r5 from '../../public/videos/riz-9000b/timings.json';

type R = (w: string, n?: number) => number;
type K = ReturnType<typeof kw>;
type It = {label: string; sub?: string; at: number};
const B = (from: number, keywords: K[]) => ({kind: 'benefit' as const, from, keywords});
const T1 = (text: string, at: number, o: Record<string, unknown> = {}) => kw(text, at, {y: text.includes('\n') ? 340 : 300, size: 140, color: 'accent', ...o});
const ST = (text: string, at: number, y: number, o = {}) => kw(text, at, {y, size: 110, stack: true, ...o});

const RIZ = {accent: '#A65CE8', productImage: 'videos/riz-masse/produit.png', productScale: 0.9,
  priceTag: {text: '30,90 € · 66 DOSES', sub: '0,47 € LA DOSE · -12 %'}};
const NUTRI = (from: number, items: It[]) => ({kind: 'cutaway' as const, from, openAt: from + 0.1, style: 'lid' as const, items});
const RAVIS = (from: number, ratingAt: number, soldAt: number) => ({kind: 'reviews' as const, from, rating: 4.5, reviews: 746, sold: 8959, ratingAt, soldAt});
const RDEAL = (from: number, badgeAt: number, strikeAt: number, newAt: number) =>
  ({kind: 'deal' as const, from, badge: 'PROMO', oldPrice: 35.06, newPrice: 30.9, discount: '-12 %', badgeAt, strikeAt, newAt});

export const riz9000b = variant({
  id: 'riz-9000b', timings: r5, ...RIZ, jacket: JACKETS[0],
  build: (r: R) => [
    {kind: 'hook', from: 0, keywords: [T1('PRESQUE 9 000\nVENDUS', 0, {size: 200})]},
    RAVIS(r('quatre') - 0.08, r('quatre') + 0.1, r('quatre') - 0.05),
    B(r('La') - 0.08, [T1('CRÈME DE RIZ\nSAVEUR BISCUIT', r('crème'), {size: 170})]),
    NUTRI(r('vingt-trois') - 0.08, [{label: '23 G DE GLUCIDES', sub: 'par dose', at: r('vingt-trois')}, {label: '0 SUCRE', at: r('zéro')},
      {label: 'FAIBLE EN MATIÈRES GRASSES', at: r('faible')}]),
    {...B(r('parfaite') - 0.08, [T1('DANS TON SHAKER\nDE WHEY', r('shaker'), {size: 170})]), illustration: 'shaker' as const},
    RDEAL(r('trente') - 0.08, r('trente'), r('trente') + 0.25, r('trente') + 0.55),
    {kind: 'cta' as const, from: r('livraison') - 0.08, arrowAt: r('panier'),
      keywords: [ST('LIVRAISON GRATUITE', r('livraison'), 500, {size: 110, color: 'accent'})]},
  ],
});
