/**
 * Lot 15 (04/12, Noël) — 5 vidéos collagène marin Novoma, moteur STUDIO + brochure TikTok Shop.
 * Prix donné par l'utilisateur le 04/12 : 8,98 € (-24 %, prix barré 11,77 €). 60 gélules, 2/jour = 1 mois → 0,30 €/jour, 0,15 €/gélule.
 * Mentions de la fiche attribuées (« hydratation de la peau et confort articulaire », selon la marque). Pas d'allégation vitamine C
 * (dose au verso non vérifiée). Pas de « livré avant Noël » (délais non vérifiés).
 */
import {kw, WARN_CAFEINE, WARN_COMPLEMENT} from '../../src/lib/variant';
import type {Anchor, Block, SceneFn} from '../../src/lib/blocks';

type K = ReturnType<typeof kw>;
type O = Record<string, unknown>;
const T1 = (text: string, at: number, o: O = {}) => {
  const size = (o.size as number | undefined) ?? 140;
  const y = text.includes('\n') ? (size >= 190 ? 395 : size >= 170 ? 365 : 340) : 300;
  return kw(text, at, {y, size: 140, color: 'accent', ...o});
};
const ST = (text: string, at: number, y: number, o: O = {}) => kw(text, at, {y, size: 110, stack: true, ...o});
const SM = (text: string, at: number, y: number) => kw(text, at, {y, size: 34, small: true, stack: true});
const B = (say: string, scene?: SceneFn): Block => ({say, scene});
const hookY = (text: string, size: number) => (text.includes('\n') ? (size >= 190 ? 395 : size >= 170 ? 365 : 340) : 300);

/* ------------------------------------------------------------------ scènes génériques (mêmes que les lots 8-10) */
const hook = (text: string, size = 160, sub?: string): SceneFn => () => ({kind: 'hook', from: 0, keywords: [
  T1(text, 0, {size, stack: !!sub}), ...(sub ? [SM(sub, 0.1, hookY(text, size) + size + 25)] : [])]});
/** accroche en deux titres (le 1er est la miniature, le 2e le remplace sur un mot de la voix) : jamais 4 s sur le même titre */
/** accroche en plusieurs titres : le 1er est la miniature (image 0), chacun des suivants le remplace sur un mot de la voix */
const hookN = (titles: [string, number, string?][]): SceneFn => (a) => ({kind: 'hook', from: 0, keywords:
  titles.map(([t, size, w], i) => T1(t, i && w ? a(w) : 0, {size}))});
const hook2 = (t1: string, s1: number, t2: string, w2: string, s2: number): SceneFn => (a) => ({kind: 'hook', from: 0, keywords: [
  T1(t1, 0, {size: s1}), T1(t2, a(w2), {size: s2})]});
const big = (text: string, size = 170, o: O = {}, extra: (a: Anchor) => K[] = () => []): SceneFn => (a, t0) => ({kind: 'benefit', keywords: [
  T1(text, t0, {size, impact: true, stack: true, ...o}), ...extra(a)]});
const two = (t1: string, t2: string, w2: string, s1 = 150, s2 = 130, extra: (a: Anchor) => K[] = () => []): SceneFn => (a, t0) => ({kind: 'benefit', keywords: [
  ST(t1, t0, 290, {size: s1, color: 'accent'}), ST(t2, a(w2), t2.includes('\n') ? 500 : 470, {size: s2}), ...extra(a)]});
const three = (items: [string, string, number?][], extra: (a: Anchor) => K[] = () => []): SceneFn => (a) => ({kind: 'benefit', keywords: [
  ...items.map(([t, w, s], i) => ST(t, a(w), 260 + i * 150, {size: s ?? 120, color: i % 2 ? 'white' : 'accent'})), ...extra(a)]});
const cut = (items: [string, string | undefined, string][], style: 'lid' | 'zoom' = 'zoom', extra: (a: Anchor) => K[] = () => []): SceneFn => (a, t0) => ({
  kind: 'cutaway', openAt: t0 + 0.1, style, items: items.map(([label, sub, w]) => ({label, sub, at: a(w)})), keywords: extra(a)});
const avis = (rating: number, reviews: number, sold: number, wR: string, wS: string): SceneFn => (a) => ({
  kind: 'reviews', rating, reviews, sold, ratingAt: a(wR), soldAt: a(wS)});
const cta = (lines: [string, string][], warn?: string): SceneFn => (a, t0) => ({kind: 'cta', arrowAt: a('panier'), keywords: [
  ...lines.map(([t, w], i) => kw(t, a(w), {y: 480 + i * 100, size: 90, stack: true, color: i ? 'white' : 'accent'})),
  ...(warn ? [kw(warn, t0 + 0.05, {y: 500 + lines.length * 100, size: 30, small: true, stack: true})] : [])]});
const cmp = (title: string, rows: [string, number, string, boolean, string][]): SceneFn => (a) => ({kind: 'compare', title, at: a(rows[0][4]),
  rows: rows.map(([label, value, display, highlight, w]) => ({label, value, display, highlight, at: a(w)}))});
const SELON = (w: string, y = 640, who = 'selon la marque') => (a: Anchor) => [SM(who, a(w), y)];

/* ------------------------------------------------------------------ PRIX (écran seulement — prix donné par l'utilisateur le 04/12) */
type Px = {old: number; now: number; pct: string; unit: string; n: number; per: string; div: string};
export const PRIX: Record<'col', Px> = {
  col: {old: 11.77, now: 8.98, pct: '-24 %', unit: '0,30 €', n: 30, per: 'PAR JOUR', div: 'JOURS'},
};
const eur = (x: number) => x.toFixed(2).replace('.', ',') + ' €';
const tag = (p: Px) => `${eur(p.now)} · ${p.pct}`;
/** promo : badge PROMO, ancien prix barré + tampon, nouveau prix */
const deal = (p: Px, extra: (a: Anchor) => K[] = () => []): SceneFn => (a, t0) => ({
  kind: 'deal', badge: 'PROMO', oldPrice: p.old, newPrice: p.now, discount: p.pct, badgeAt: t0, strikeAt: t0 + 0.3, newAt: t0 + 0.6, keywords: extra(a)});
/** calcul prix ÷ nombre de doses = prix unitaire */
const price = (p: Px, wDiv: string, wRes: string): SceneFn => (a, t0) => ({
  kind: 'price', price: p.now, doses: p.n, divLabel: p.div, unitLabel: p.per, priceAt: t0, dividerAt: a(wDiv), resultAt: a(wRes)});
/** accroche « prix choc » : le prix unitaire est à l'écran dès l'image 0 */
/** retarde le début d'une scène (laisse le calcul de prix affiché plus longtemps) */
const late = (scene: SceneFn, w: string): SceneFn => (a, t0) => {
  const s = scene(a, t0) as Record<string, unknown> & {keywords?: {at: number}[]; rows?: {at?: number}[]; at?: number};
  const from = a(w) - 0.08, min = (x: number) => Math.max(x, from + 0.05);
  return {...s, from, ...(s.at !== undefined ? {at: min(s.at)} : {}),
    ...(s.keywords ? {keywords: s.keywords.map((k) => ({...k, at: min(k.at)}))} : {}),
    ...(s.rows ? {rows: s.rows.map((r) => ({...r, ...(r.at !== undefined ? {at: min(r.at)} : {})}))} : {})};
};
const priceHook = (p: Px, line2: string, size = 190): SceneFn => hook(`${p.unit}\n${line2}`, size);

/* ------------------------------------------------------------------ produits */
export const PRODUCTS = {
  col: {accent: '#7FE0CF', productImage: 'videos/novoma-donne/produit.png',
    priceTag: {text: tag(PRIX.col), sub: '60 GÉLULES · 1 MOIS · 0,30 €/JOUR'}},
} as const;
export type ProductKey = keyof typeof PRODUCTS;

const ill = (scene: SceneFn, kind: 'shaker' | 'bowl' | 'capsules' | 'glass'): SceneFn => (a, t0) => ({...scene(a, t0), illustration: kind});
const CTA_SAY = '[shouting] touche le panier orange pour voir le prix du moment !';
const CTA_GARDE = "[shouting] touche le panier orange, et garde cette vidéo pour tes cadeaux !";
const WARN_COMP = "Complément alimentaire. Ne remplace pas une alimentation variée et équilibrée.\nVoir précautions d'emploi sur l'emballage.";

/* ------------------------------------------------------------------ collagène Novoma (mentions de la fiche, attribuées) */
const NCUT = (w1 = 'collagène', w2 = 'acide', w3 = 'vitamine') => cut([['COLLAGÈNE NATICOL®', 'hydrolysé', w1], ['ACIDE HYALURONIQUE', undefined, w2], ['VITAMINE C', undefined, w3]], 'lid');
const NGEL = (w1 = 'deux', w2 = 'soixante', w3 = 'mois') => cut([['2 GÉLULES', 'par jour', w1], ['60 GÉLULES', undefined, w2], ['1 MOIS', undefined, w3]], 'lid');
const NAVIS = (wR = 'quatre', wS = 'vingt-huit') => avis(4.7, 86, 28400, wR, wS);
const NFICHE = big('HYDRATATION DE LA PEAU\n& CONFORT ARTICULAIRE', 110, {}, SELON('selon', 640, 'selon la marque · mentions de la fiche'));
const DUO = (w = 'acide') => two('COLLAGÈNE MARIN', '+ ACIDE HYALURONIQUE', w, 150, 110);

export const SPECS: Record<string, {p: ProductKey; jacket: number; blocks: Block[]}> = {
  'co-mere': {p: 'col', jacket: 0, blocks: [
    B("[shouting] Nan mais allô, t'as encore rien acheté pour ta mère ?! Attends, j'ai trouvé son cadeau de Noël,", hook2('LE CADEAU\nDE TA MÈRE ?! 🎄', 180, "J'AI TROUVÉ ✅", 'attends', 190)),
    B("[excited] le collagène marin Novoma, avec de l'acide hyaluronique,", DUO()),
    B('[serious] hydratation de la peau et confort articulaire, selon la marque,', NFICHE),
    B('[amazed] et en ce moment le prix est barré, moins vingt-quatre pour cent,', deal(PRIX.col)),
    B('[excited] quatre virgule sept étoiles, plus de vingt-huit mille vendus,', NAVIS()),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_COMP)),
  ]},
  'co-ouatte': {p: 'col', jacket: 1, blocks: [
    B("[shouting] Ouatte-de-fuck, trente centimes par jour pour du collagène marin ?! Qui a validé ce prix ?!", hookN([['0,30 €\nPAR JOUR ?!', 200], ['POUR DU\nCOLLAGÈNE MARIN', 150, 'collagène'], ['QUI A VALIDÉ\nCE PRIX ?! 😳', 160, 'validé']])),
    B('[excited] Novoma, soixante gélules, deux par jour, ça fait un mois,', NGEL('deux', 'soixante', 'mois')),
    B('[amazed] tu prends le prix, tu divises par trente jours, et voilà,', price(PRIX.col, 'divises', 'voilà')),
    B("[enthusiastic] dedans, collagène hydrolysé Naticol, acide hyaluronique et vitamine C,", NCUT()),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'co-salle': {p: 'col', jacket: 2, blocks: [
    B("[shouting] Ton pote soulève lourd quatre fois par semaine, et ses articulations, il y pense jamais ?!", hook2('4 SÉANCES\nPAR SEMAINE 🏋️', 170, 'ET SES\nARTICULATIONS ?! 🦵', 'articulations', 170)),
    B("[mischievously] son cadeau de Noël, c'est le collagène marin Novoma,", two('SON CADEAU 🎁', 'COLLAGÈNE MARIN', 'collagène', 170, 150)),
    B('[serious] confort articulaire et hydratation de la peau, selon la marque,', NFICHE),
    B('[enthusiastic] collagène Naticol, acide hyaluronique et vitamine C,', NCUT()),
    B('[amazed] et le prix est barré, moins vingt-quatre pour cent,', deal(PRIX.col)),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_COMP)),
  ]},
  'co-pov': {p: 'col', jacket: 0, blocks: [
    B("[sarcastic] POV, t'as dix crèmes dans ta salle de bain, et zéro truc pour l'intérieur,", hook2('POV : 10 CRÈMES\nDANS TA SALLE DE BAIN 🧴', 130, "ET 0 POUR\nL'INTÉRIEUR ?!", 'zéro', 170)),
    B('[excited] collagène marin et acide hyaluronique Novoma, en gélules,', DUO()),
    B('[serious] hydratation de la peau et confort articulaire, selon la marque,', NFICHE),
    B('[enthusiastic] deux gélules par jour, soixante gélules, un mois,', NGEL()),
    B('[amazed] moins vingt-quatre pour cent en ce moment, regarde-moi ça,', deal(PRIX.col)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'co-secret': {p: 'col', jacket: 1, blocks: [
    B("[mischievously] Le bon plan beauté que je m'attendais pas du tout à trouver sur TikTok Shop,", hook2('LE BON PLAN\nBEAUTÉ 🤫', 190, 'TROUVÉ SUR\nTIKTOK SHOP 😳', 'trouver', 160)),
    B('[excited] le collagène marin Novoma,', two('COLLAGÈNE MARIN', 'NOVOMA', 'Novoma', 160, 170)),
    B('plus de vingt-huit mille vendus, quatre virgule sept étoiles,', NAVIS('quatre', 'vingt-huit')),
    B("[enthusiastic] collagène hydrolysé Naticol, acide hyaluronique et vitamine C,", NCUT()),
    B('[amazed] et ça fait même pas quinze centimes la gélule, sérieux,', big('0,15 €\nLA GÉLULE 😳', 200)),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_COMP)),
  ]},
};
