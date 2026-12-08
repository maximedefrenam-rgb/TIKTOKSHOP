/**
 * Lot 17 (08/12, Noël) — 40 vidéos moteur STUDIO + brochure TikTok Shop : créatine OstroVit citron ×7, shilajit WindBoss ×6,
 * FitGum ×6, crème de riz Nutrimea ×6, Lashilé Good Hair ×5, autobronzant Vitavea ×5, Philips OneBlade 360 ×5.
 * 14 au format « problème d'abord » (vignettes, dont 3 nouvelles : rep / gum / goo). Prix : derniers prix des fiches.
 * Shilajit : AUCUNE allégation (que des faits de la fiche, « 3000 mg » attribué à la marque). FitGum : aucune promesse sur la
 * mâchoire / le physique. Crème de riz = aliment. OneBlade : aucun prix à l'écran, « zones sensibles » = mot de la fiche.
 */
import {kw} from '../../src/lib/variant';
import type {Anchor, Block, SceneFn} from '../../src/lib/blocks';
import type {VignetteKind} from '../../src/studio/Vignettes';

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
const avis = (rating: number, reviews: number, sold: number, wR: string, wS: string, rank?: [string, string]): SceneFn => (a) => ({
  kind: 'reviews', rating, reviews, sold, ratingAt: a(wR), soldAt: a(wS), ...(rank ? {rank: rank[0], rankAt: a(rank[1])} : {})});
const cta = (lines: [string, string][], warn?: string): SceneFn => (a, t0) => ({kind: 'cta', arrowAt: a('panier'), keywords: [
  ...lines.map(([t, w], i) => kw(t, a(w), {y: 480 + i * 100, size: 90, stack: true, color: i ? 'white' : 'accent'})),
  ...(warn ? [kw(warn, t0 + 0.05, {y: 500 + lines.length * 100, size: 30, small: true, stack: true})] : [])]});
const cmp = (title: string, rows: [string, number, string, boolean, string][]): SceneFn => (a) => ({kind: 'compare', title, at: a(rows[0][4]),
  rows: rows.map(([label, value, display, highlight, w]) => ({label, value, display, highlight, at: a(w)}))});
const SELON = (w: string, y = 640, who = 'selon la marque') => (a: Anchor) => [SM(who, a(w), y)];

/* ------------------------------------------------------------------ PRIX (écran seulement — derniers prix des fiches, lots 12-14) */
type Px = {old: number; now: number; pct: string; unit: string; n: number; per: string; div: string};
export const PRIX: Record<'cre' | 'sj' | 'fit' | 'riz' | 'vit', Px> = {
  cre: {old: 5.41, now: 4.99, pct: '-8 %', unit: '0,05 €', n: 100, per: 'LA DOSE', div: 'DOSES'},
  sj: {old: 18.98, now: 18.98, pct: '', unit: '0,63 €', n: 30, per: 'PAR JOUR', div: 'JOURS'},
  fit: {old: 29.9, now: 29.9, pct: '', unit: '0,75 €', n: 40, per: 'LA PIÈCE', div: 'PIÈCES'},
  riz: {old: 35.06, now: 30.9, pct: '-12 %', unit: '0,47 €', n: 66, per: 'LA DOSE', div: 'DOSES'},
  vit: {old: 13.89, now: 6.4, pct: '-54 %', unit: '0,11 €', n: 60, per: 'PAR JOUR', div: 'GÉLULES'},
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


const ill = (scene: SceneFn, kind: 'shaker' | 'bowl' | 'capsules' | 'glass'): SceneFn => (a, t0) => ({...scene(a, t0), illustration: kind});

/* ------------------------------------------------------------------ Lashilé Good Hair */
const LH_CUT = cut([['BIOTINE', undefined, 'biotine'], ['VITAMINE B6', undefined, 'B6'], ['PRÊLE · ZINC', undefined, 'prêle']], 'lid');
const LH_CLAIM = big('LA BIOTINE ET LE ZINC CONTRIBUENT\nAU MAINTIEN DE CHEVEUX NORMAUX', 90);
const LH_AVIS = (wR = 'quatre', wS = 'deux') => avis(4.6, 229, 2684, wR, wS);
const LH_N1 = big('N°1 DES VENTES\nEN FRANCE', 170, {}, SELON('selon', 620, 'selon la marque · visuel de la fiche'));
const LH_FICHE = big('POUSSE ACCÉLÉRÉE\n& FORTIFICATION\nDES CHEVEUX', 150, {}, SELON('selon', 580, 'selon la marque · fiche produit'));
const LH_PRELE = big('PRÊLE : CROISSANCE\n& RENFORCEMENT\nDES CHEVEUX', 150, {}, SELON('selon', 580, 'selon la marque · fiche produit'));
const LH_ETUDE = (w1: string, w2: string) => cmp('ÉTUDE DE LA MARQUE · 84 JOURS', [
  ['Longueur : amélioration constatée', 97, '97 %', true, w1], ['Fortification : amélioration constatée', 90, '90 %', true, w2]]);
const LH_FOURCHES = (w1: string) => cmp('ÉTUDE DE LA MARQUE · 84 JOURS', [['Fourches (constaté chez 90 % des utilisatrices)', 37, '-37 %', true, w1]]);

/* ------------------------------------------------------------------ produits */
export const PRODUCTS = {
  cre: {accent: '#F7D417', productImage: 'videos/creatine-ostrovit-citron/produit.png',
    priceTag: {text: tag(PRIX.cre), sub: '100 DOSES · CRÉATINE 300 G'}},
  sj: {accent: '#D4AF6A', productImage: 'videos/windboss-resine/produit.png', productScale: 0.8,
    priceTag: {text: '18,98 € · 60 BONBONS', sub: `${PRIX.sj.unit} PAR JOUR · 30 JOURS`}},
  fit: {accent: '#3FC8E0', productImage: 'videos/fitgum-jawline/produit.png', productScale: 0.9,
    priceTag: {text: '29,90 € · 40 PIÈCES', sub: 'MENTHE OU FRAISE'}},
  riz: {accent: '#A65CE8', productImage: 'videos/riz-masse/produit.png', productScale: 0.9,
    priceTag: {text: tag(PRIX.riz), sub: `66 DOSES · ${PRIX.riz.unit} LA DOSE`}},
  lh: {accent: '#F95259', productImage: 'videos/lashile-fleurs/produit.png',
    priceTag: {text: '24,90 € · 60 GUMMIES', sub: 'BIOTINE · B6 · PRÊLE'}},
  vit: {accent: '#F0B45A', productImage: 'videos/vitavea-autobronzant/produit.png',
    priceTag: {text: tag(PRIX.vit), sub: '60 GÉLULES · 2 MOIS DE CURE'}},
  ob: {accent: '#C8E000', productImage: 'videos/ob-ouatte/produit.png', productScale: 0.85,
    priceTag: {text: 'VISAGE + CORPS', sub: 'PHILIPS ONEBLADE 360 · APPLI'}},
} as const;
export type ProductKey = keyof typeof PRODUCTS;

const CTA_SAY = '[shouting] touche le panier orange pour voir le prix du moment !';
const CTA_GARDE = '[shouting] touche le panier orange, et garde cette vidéo pour tes cadeaux !';
const WARN_COMP = "Complément alimentaire. Ne remplace pas une alimentation variée et équilibrée.\nVoir précautions d'emploi sur l'emballage.";

/* ------------------------------------------------------------------ format « problème d'abord » */
/** accroche-problème : titres successifs (le 1er = miniature) + vignettes illustrées du problème calées sur la voix */
const prob = (titles: [string, number, string?][], vigs: [VignetteKind, string?][]): SceneFn => (a) => ({kind: 'hook', from: 0,
  keywords: titles.map(([t, size, w], i) => T1(t, i && w ? a(w) : 0, {size})),
  vignettes: vigs.map(([kind, w], i) => ({kind, at: i && w ? a(w) : 0}))});
/** vignette du problème posée sur un plan en cours de vidéo */
const vig = (scene: SceneFn, kind: VignetteKind): SceneFn => (a, t0) => ({...scene(a, t0), vignettes: [{kind, at: t0 + 0.05}]});


/* ------------------------------------------------------------------ crème de riz (aliment : pas de promesse de muscle) */
const RAVIS = (wR = 'quatre', wS = 'neuf') => avis(4.5, 746, 8959, wR, wS);
const RGLU = (w1 = 'vingt-trois', w2 = 'zéro') => cut([['23 G DE GLUCIDES', 'par dose', w1], ['0 G DE SUCRES', undefined, w2]], 'lid');
const RRECETTE = cut([['50 G DE CRÈME DE RIZ', undefined, 'cinquante'], ['+ 30 G DE WHEY', undefined, 'trente'], ['+ 200 ML DE LAIT', undefined, 'deux']], 'lid');

/* ------------------------------------------------------------------ autobronzant Vitavea (mentions mot pour mot) */
const HALE = (wSans = 'sans'): SceneFn => (a, t0) => ({kind: 'benefit', keywords: [
  ST('HÂLE NATUREL\n& UNIFORME', t0, 300, {size: 130, color: 'accent'}), ST('SANS SOLEIL ☀️', a(wSans), 520, {size: 120})]});
const GEL = (w1 = 'une', w2 = 'soixante', w3 = 'deux') => cut([['1 GÉLULE', 'par jour', w1], ['60 GÉLULES', undefined, w2], ['2 MOIS DE CURE', undefined, w3]], 'lid');
const VISIBLE = big('EFFETS VISIBLES\nDÈS LE 1ER MOIS', 130, {}, SELON('selon', 620, 'selon la marque · mention de la fiche'));

/* ------------------------------------------------------------------ Philips OneBlade 360 (fiche : boîte, appli, protection peau) */
const KIT = (a: string, b: string, c: string) => cut([['LAME DE RECHANGE', undefined, a], ['PEIGNE CORPS', undefined, b], ['SABOT RÉGLABLE', undefined, c]]);
const OBAVIS = (wR = 'quatre', wS = 'vingt-deux', wRank?: string) => avis(4.5, 1200, 22700, wR, wS, wRank ? ['2E AU CLASSEMENT DES VENTES', wRank] : undefined);
const PEAU = (w = 'zones') => two('PROTECTION PEAU', 'ZONES SENSIBLES', w, 170, 150, SELON('selon', 640, 'selon la marque · fiche produit'));
const APPLI = big('APPLI BLUETOOTH 📱\nGUIDE PAS À PAS', 130, {}, SELON('selon', 620, 'selon la marque · fiche produit'));

/* ------------------------------------------------------------------ créatine OstroVit citron (allégation UE au mot près) */
const WARN_CRE = WARN_COMP;
const ALLEG: SceneFn = (a, t0) => ({kind: 'power', fillFrom: t0 + 0.1, fillTo: a('répétés'), dumbbells: [a('courts'), a('intenses'), a('répétés')], keywords: [
  kw('3 G DE CRÉATINE PAR JOUR', t0 + 0.05, {y: 240, size: 100, stack: true}),
  kw('AUGMENTENT LA\nPERFORMANCE PHYSIQUE', a('performance'), {y: 410, size: 100, color: 'accent', stack: true}),
  kw("LORS D'EXERCICES COURTS,\nINTENSES ET RÉPÉTÉS", a('courts'), {y: 590, size: 80, stack: true})]});
const ALLEG_SAY = "[serious] trois grammes de créatine par jour augmentent la performance physique lors d'exercices courts, intenses et répétés,";
const G = 'videos/creatine-ostrovit-citron/';
const GOUTS = [G + 'gout-naturel.png', G + 'gout-pomme-verte.png', G + 'gout-mangue.png', G + 'gout-melon.png'];
const FLAV = (w: string): SceneFn => (a) => ({kind: 'flavors', images: GOUTS, spreadAt: a(w), keywords: [
  kw('5 GOÛTS', a(w), {y: 280, size: 170, color: 'accent', stack: true})]});
/** comparatif prix de la dose : moyenne de 6 créatines 300 g relevées le 24/11 (aucune marque nommée) */
const CMPAVG = (w1: string, w2: string) => cmp('PRIX DE LA DOSE DE 3 G', [['OstroVit', 5, '0,05 €', true, w1], ['Moyenne de 6 marques (relevé du 24/11)', 23, '0,23 €', false, w2]]);

/* ------------------------------------------------------------------ shilajit WindBoss (AUCUNE allégation : que des faits de la fiche) */
const SJ_CUT = cut([['SHILAJIT 3000 MG', 'selon la marque', 'trois'], ['+ ASHWAGANDHA', undefined, 'ashwagandha'], ['+ GINSENG', undefined, 'ginseng']], 'lid');
const SJ_FREE = three([['VEGAN 🌱', 'vegan', 160], ['SANS SUCRE AJOUTÉ', 'sucre', 130], ['SANS GÉLATINE', 'gélatine', 140]]);
const SJ_AVIS = (wR = 'quatre', wS = 'dix') => avis(4.1, 829, 10300, wR, wS);
const SJ_BONBON = (w = 'emballés') => two('EN BONBONS 🍬', 'EMBALLÉS\nUN PAR UN', w, 170, 130);

/* ------------------------------------------------------------------ FitGum (aucune promesse sur la mâchoire / le physique) */
const FAVIS = (wR = 'quatre', wS = 'mille') => avis(4.4, 59, 1484, wR, wS);
const FCUT = cut([['SANS SUCRE', undefined, 'sucre'], ['SANS ASPARTAME', undefined, 'aspartame'], ['VEGAN · VITAMINES B', undefined, 'vegan']], 'lid');
const F15 = big('15× PLUS DUR', 200, {}, SELON('selon', 560));
const FGOUTS = three([['MENTHE 🌿', 'menthe', 160], ['OU', 'ou', 120], ['FRAISE 🍓', 'fraise', 160]]);

export const SPECS: Record<string, {p: ProductKey; jacket: number; blocks: Block[]}> = {
  /* ============================== CRÉATINE OSTROVIT CITRON ×7 (2 « problème d'abord ») */
  'cj-rep': {p: 'cre', jacket: 0, blocks: [
    B("[shouting] Putain frérot, t'arrives à la huitième rep et tu lâches TOUT, à chaque série ?!",
      prob([['TU LÂCHES\nÀ LA 8E REP ?! 😩', 160], ['À CHAQUE\nSÉRIE 🏋️', 180, 'série']], [['rep']])),
    B('[mischievously] prends ça, la créatine OstroVit, cent doses,', two('CRÉATINE OSTROVIT', '100 DOSES', 'cent', 140, 200)),
    B(ALLEG_SAY, ALLEG),
    B('[amazed] et la dose coûte même pas cinq centimes,', big('MÊME PAS\n5 CENTIMES 😳', 180)),
    B('[excited] goût citron, ou naturel, pomme verte, mangue, melon,', FLAV('citron')),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_CRE)),
  ]},
  'cj-cher': {p: 'cre', jacket: 1, blocks: [
    B("[shouting] Wesh, tu payes encore ta créatine plus de vingt centimes la dose ?! Ton porte-monnaie pleure,",
      prob([['TA CRÉATINE À\n+ DE 20 CTS ?! 💸', 150], ['TON PORTE-MONNAIE\nPLEURE 😭', 140, 'porte-monnaie']], [['wallet']])),
    B("[mischievously] OstroVit, cinq centimes la dose, et la moyenne est à vingt-trois,", CMPAVG('cinq', 'moyenne')),
    B(ALLEG_SAY, ALLEG),
    B('[excited] trois cents grammes, cent doses, ultra micronisée,', three([['300 G', 'trois', 170], ['100 DOSES', 'cent', 160], ['ULTRA MICRONISÉE', 'micronisée', 120]])),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_CRE)),
  ]},
  'cj-ouatte': {p: 'cre', jacket: 2, blocks: [
    B('[shouting] Ouatte-de-fuck, même pas cinq centimes la dose de créatine ?!', priceHook(PRIX.cre, 'LA DOSE ?!')),
    B('[excited] OstroVit, créatine monohydrate, cent doses dans le sachet,', two('OSTROVIT', '100 DOSES', 'cent', 190, 200)),
    B('[amazed] tu divises le prix par cent, et voilà,', price(PRIX.cre, 'divises', 'voilà')),
    B(ALLEG_SAY, late(ALLEG, 'trois')),
    B('[enthusiastic] et y a cinq goûts au choix,', FLAV('cinq')),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_CRE)),
  ]},
  'cj-cadeau': {p: 'cre', jacket: 0, blocks: [
    B("[shouting] Un cadeau de Noël à moins de cinq balles pour ton pote de salle ?! Attends,",
      hook2('UN CADEAU\nÀ MOINS DE 5 € ?! 🎁', 160, 'POUR TON POTE\nDE SALLE 🏋️', 'pote', 150)),
    B('[excited] la créatine OstroVit, cent doses, boutique officielle,', two('CRÉATINE OSTROVIT', 'BOUTIQUE OFFICIELLE ✅', 'boutique', 140, 120)),
    B(ALLEG_SAY, ALLEG),
    B('[amazed] et le prix est barré,', deal(PRIX.cre)),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_CRE)),
  ]},
  'cj-gouts': {p: 'cre', jacket: 1, blocks: [
    B("[shouting] Citron, mangue, melon, pomme verte ou naturel, tu prends lequel ?!",
      hook2('TU PRENDS\nQUEL GOÛT ?! 🤔', 190, 'CITRON · MANGUE · MELON\nPOMME VERTE · NATUREL', 'mangue', 100)),
    B('[excited] la créatine OstroVit, cinq goûts au choix,', FLAV('cinq')),
    B(ALLEG_SAY, ALLEG),
    B('[amazed] cent doses, et regarde le prix de la dose,', price(PRIX.cre, 'doses', 'dose')),
    B("[shouting] dis-moi ton goût en commentaire, et touche le panier orange !", cta([['TON GOÛT EN COMMENTAIRE 👇', 'goût']], WARN_CRE)),
  ]},
  'cj-moyenne': {p: 'cre', jacket: 2, blocks: [
    B("[sarcastic] Ta créatine, tu la payes combien la dose ? La moyenne, c'est vingt-trois centimes,",
      hook2('TA DOSE DE CRÉATINE\nCOÛTE COMBIEN ? 🤔', 130, 'MOYENNE :\n0,23 € 💸', 'moyenne', 180)),
    B("[amazed] OstroVit, c'est cinq centimes, quatre fois et demie moins cher,", CMPAVG('cinq', 'quatre')),
    B('[excited] trois cents grammes, ultra micronisée, deux cents mesh,', three([['300 G', 'trois', 170], ['ULTRA MICRONISÉE', 'micronisée', 120], ['200 MESH', 'mesh', 150]])),
    B(ALLEG_SAY, ALLEG),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_CRE)),
  ]},
  'cj-frere': {p: 'cre', jacket: 0, blocks: [
    B("[shouting] Ton frère vit à la salle et t'as toujours pas son cadeau ?! Je l'ai trouvé,",
      hook2('LE CADEAU\nDE TON FRÈRE 🎁', 180, 'TROUVÉ ✅', 'trouvé', 200)),
    B('[excited] la créatine OstroVit, trois cents grammes, goût citron,', two('CRÉATINE OSTROVIT', 'GOÛT CITRON 🍋', 'citron', 140, 160)),
    B(ALLEG_SAY, ALLEG),
    B('[amazed] cent doses, à même pas cinq centimes la dose,', price(PRIX.cre, 'doses', 'cinq')),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_CRE)),
  ]},

  /* ============================== SHILAJIT WINDBOSS ×6 (2 « problème d'abord ») — aucun effet promis */
  'sj-resine': {p: 'sj', jacket: 1, blocks: [
    B("[shouting] Putain frérot, ta résine de shilajit à la cuillère, ça colle de partout, c'est dégueu !",
      prob([['TA RÉSINE À\nLA CUILLÈRE ?! 🥄', 150], ['ÇA COLLE\nDE PARTOUT 🤢', 170, 'colle']], [['goo']])),
    B('[mischievously] prends ça, le shilajit WindBoss, en bonbons emballés un par un,', SJ_BONBON()),
    B("[excited] trois mille milligrammes de shilajit selon la marque, avec de l'ashwagandha et du ginseng,", SJ_CUT),
    B('[amazed] soixante bonbons, trente jours, ça fait soixante-trois centimes par jour,', big('0,63 €\nPAR JOUR 😳', 200)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'sj-sac': {p: 'sj', jacket: 2, blocks: [
    B("[shouting] Wesh, ton pot de résine dans le sac de sport, ça finit TOUJOURS en catastrophe ?!",
      prob([['TON POT DE RÉSINE\nDANS LE SAC ?! 🎒', 140], ['CATASTROPHE 🤢', 180, 'catastrophe']], [['goo']])),
    B('[mischievously] passe aux bonbons WindBoss, emballés un par un, tu les glisses dans ta poche,', SJ_BONBON()),
    B('[excited] vegan, sans sucre ajouté, sans gélatine,', SJ_FREE),
    B('[enthusiastic] quatre virgule un étoiles, plus de dix mille vendus,', SJ_AVIS()),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'sj-ouatte': {p: 'sj', jacket: 0, blocks: [
    B('[shouting] Ouatte-de-fuck, soixante-trois centimes par jour le shilajit en bonbons ?!', priceHook(PRIX.sj, 'PAR JOUR ?!')),
    B('[amazed] soixante bonbons, deux par jour, tu divises par trente, et voilà,', price(PRIX.sj, 'divises', 'voilà')),
    B("[excited] trois mille milligrammes de shilajit selon la marque, plus ashwagandha et ginseng,", late(SJ_CUT, 'trois')),
    B('[enthusiastic] et plus de dix mille vendus,', SJ_AVIS('plus', 'dix')),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'sj-pote': {p: 'sj', jacket: 1, blocks: [
    B("[shouting] Ton pote de salle parle QUE de shilajit ? Son cadeau de Noël est trouvé,",
      hook2('TON POTE PARLE\nQUE DE SHILAJIT ? 🤔', 140, 'SON CADEAU 🎁', 'cadeau', 200)),
    B('[excited] le shilajit WindBoss en bonbons, soixante bonbons, un mois,', two('SHILAJIT WINDBOSS', '60 BONBONS · 30 JOURS', 'mois', 140, 110)),
    B('[enthusiastic] vegan, sans sucre ajouté, sans gélatine,', SJ_FREE),
    B('[excited] quatre virgule un étoiles, plus de dix mille vendus,', SJ_AVIS()),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_COMP)),
  ]},
  'sj-frere': {p: 'sj', jacket: 2, blocks: [
    B("[mischievously] Le cadeau insolite pour ton frère qui a déjà tout, il va rien comprendre,",
      hook2('LE CADEAU\nINSOLITE 🎁', 190, 'POUR TON FRÈRE\nQUI A TOUT', 'frère', 150)),
    B('[excited] du shilajit, mais en bonbons, emballés un par un,', SJ_BONBON()),
    B("[enthusiastic] trois mille milligrammes de shilajit selon la marque, avec de l'ashwagandha et du ginseng,", SJ_CUT),
    B('[amazed] et ça fait soixante-trois centimes par jour,', big('0,63 €\nPAR JOUR 😳', 200)),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_COMP)),
  ]},
  'sj-secret': {p: 'sj', jacket: 0, blocks: [
    B("[mischievously] Le bon plan shilajit que personne te montre sur TikTok,",
      hook2('LE BON PLAN\nSHILAJIT 🤫', 180, 'QUE PERSONNE\nTE MONTRE 🤐', 'personne', 150)),
    B('[excited] WindBoss, des bonbons au shilajit, plus de dix mille vendus,', SJ_AVIS('bonbons', 'dix')),
    B('[enthusiastic] vegan, sans sucre ajouté, et sans gélatine,', SJ_FREE),
    B('[amazed] soixante bonbons, trente jours, tu divises, et voilà,', price(PRIX.sj, 'divises', 'voilà')),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},

  /* ============================== FITGUM ×6 (2 « problème d'abord ») */
  'fm-mou': {p: 'fit', jacket: 1, blocks: [
    B("[shouting] Putain frérot, ton chewing-gum il est tout mou au bout de deux minutes, tu mâches du vent !",
      prob([['TON CHEWING-GUM\nTOUT MOU ?! 😩', 140], ['AU BOUT DE\n2 MINUTES ⏱️', 170, 'deux']], [['gum']])),
    B('[mischievously] prends ça, FitGum, le chewing-gum ultra hard,', two('FITGUM', 'ULTRA HARD 🗿', 'ultra', 200, 170)),
    B("[amazed] quinze fois plus dur qu'un chewing-gum normal, selon la marque,", F15),
    B('[excited] sans sucre, sans aspartame, vegan, avec des vitamines B,', FCUT),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']])),
  ]},
  'fm-paquets': {p: 'fit', jacket: 2, blocks: [
    B("[shouting] Wesh, tu claques tes thunes dans des chewing-gums qui tiennent même pas cinq minutes ?!",
      prob([['DES CHEWING-GUMS\nQUI TIENNENT PAS ?! 😩', 130], ['TES THUNES\nQUI PARTENT 💸', 160, 'tiennent']], [['gum'], ['wallet', 'tiennent']])),
    B('[mischievously] FitGum, ultra hard, quarante pièces dans le sachet,', two('FITGUM ULTRA HARD', '40 PIÈCES', 'quarante', 140, 200)),
    B("[amazed] quinze fois plus dur qu'un chewing-gum normal, selon la marque,", F15),
    B('[excited] menthe ou fraise, sans sucre,', FGOUTS),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']])),
  ]},
  'fm-defi': {p: 'fit', jacket: 0, blocks: [
    B("[shouting] Je te mets au défi de mâcher ce chewing-gum dix minutes sans lâcher !",
      hook2('10 MIN SANS\nLÂCHER ?! ⏱️', 190, 'DÉFI ACCEPTÉ ? 😤', 'sans', 150)),
    B("[laughs] FitGum, quinze fois plus dur qu'un normal, selon la marque,", F15),
    B('[excited] sans sucre, sans aspartame, vegan, et des vitamines B,', FCUT),
    B('[enthusiastic] quatre virgule quatre étoiles, presque mille cinq cents vendus,', FAVIS()),
    B("[shouting] touche le panier orange, et défie ton pote en commentaire !", cta([['DÉFIE TON POTE 👇', 'défie']])),
  ]},
  'fm-pote': {p: 'fit', jacket: 1, blocks: [
    B("[shouting] Le cadeau de Noël insolite pour ton pote de salle, à moins de trente balles ?!",
      hook2('LE CADEAU\nINSOLITE 🎁', 200, 'À MOINS\nDE 30 € 😏', 'trente', 180)),
    B('[mischievously] un chewing-gum de gigachad, FitGum, ultra hard,', two('FITGUM', 'ULTRA HARD 🗿', 'ultra', 200, 170)),
    B("[amazed] quinze fois plus dur qu'un normal, selon la marque,", F15),
    B('[excited] menthe ou fraise, quarante pièces,', FGOUTS),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']])),
  ]},
  'fm-ouatte': {p: 'fit', jacket: 2, blocks: [
    B('[shouting] Ouatte-de-fuck, soixante-quinze centimes le chewing-gum de gigachad ?!', priceHook(PRIX.fit, 'LA PIÈCE ?!')),
    B('[excited] FitGum, quarante pièces, tu divises, et voilà,', price(PRIX.fit, 'divises', 'voilà')),
    B("[amazed] quinze fois plus dur qu'un chewing-gum normal, selon la marque,", late(F15, 'quinze')),
    B('[enthusiastic] sans sucre, sans aspartame, vegan,', FCUT),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']])),
  ]},
  'fm-mec': {p: 'fit', jacket: 0, blocks: [
    B("[shouting] Ton mec mâche des chewing-gums toute la journée ? Son cadeau de Noël est trouvé,",
      hook2('TON MEC MÂCHE\nTOUTE LA JOURNÉE ? 😅', 130, 'SON CADEAU 🎁', 'cadeau', 200)),
    B('[excited] FitGum, le chewing-gum ultra hard, menthe ou fraise,', FGOUTS),
    B("[amazed] quinze fois plus dur qu'un normal, selon la marque,", F15),
    B('[enthusiastic] quatre virgule quatre étoiles, presque mille cinq cents vendus,', FAVIS()),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']])),
  ]},

  /* ============================== CRÈME DE RIZ NUTRIMEA ×6 (2 « problème d'abord ») — aliment, aucune promesse de muscle */
  'rc-ciment': {p: 'riz', jacket: 1, blocks: [
    B("[shouting] Putain frérot, ton porridge du matin, on dirait du ciment, et t'arrives même pas à le finir !",
      prob([['TON PORRIDGE\nDU MATIN ?! 🤢', 160], ['ON DIRAIT\nDU CIMENT 🧱', 170, 'ciment']], [['oats']])),
    B('[mischievously] prends ça, la crème de riz Nutrimea, saveur biscuit,', ill(two('CRÈME DE RIZ', 'SAVEUR BISCUIT 🍪', 'biscuit', 170, 140), 'bowl')),
    B('[excited] zéro gramme de sucres, vingt-trois grammes de glucides par dose,', RGLU('vingt-trois', 'zéro')),
    B('[amazed] et ça fait quarante-sept centimes la dose,', big('0,47 €\nLA DOSE 😳', 200)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']])),
  ]},
  'rc-viennoiserie': {p: 'riz', jacket: 2, blocks: [
    B("[shouting] Wesh, tu claques quatre balles de viennoiseries tous les matins avant la salle ?!",
      prob([['4 € DE VIENNOISERIES\nCHAQUE MATIN ?! 🥐', 120], ['TON PORTE-MONNAIE\nPLEURE 😭', 140, 'salle']], [['wallet']])),
    B('[mischievously] la crème de riz Nutrimea, quarante-sept centimes la dose,', big('0,47 €\nLA DOSE 😳', 200)),
    B('[excited] cinquante grammes de crème de riz, trente de whey, deux cents millilitres de lait,', RRECETTE),
    B('[enthusiastic] saveur biscuit, zéro sucres, vegan,', three([['SAVEUR BISCUIT 🍪', 'biscuit', 130], ['0 G DE SUCRES', 'zéro', 140], ['VEGAN', 'vegan', 160]])),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']])),
  ]},
  'rc-ouatte': {p: 'riz', jacket: 0, blocks: [
    B("[shouting] Ouatte-de-fuck, quarante-sept centimes la dose de crème de riz ?!", priceHook(PRIX.riz, 'LA DOSE ?!')),
    B('[amazed] deux kilos, tu divises par soixante-six doses, et voilà,', price(PRIX.riz, 'divises', 'voilà')),
    B('[excited] saveur biscuit, zéro gramme de sucres,', two('SAVEUR BISCUIT 🍪', '0 G DE SUCRES', 'zéro', 150, 160)),
    B('[amazed] et le prix est barré, moins douze pour cent,', deal(PRIX.riz)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']])),
  ]},
  'rc-recette': {p: 'riz', jacket: 1, blocks: [
    B("[excited] Ma recette de petit-déj de prise de masse, regarde bien,",
      hook2('MON PETIT-DÉJ\nPRISE DE MASSE 🍽️', 150, 'REGARDE BIEN 👀', 'regarde', 170)),
    B('[mischievously] cinquante grammes de crème de riz, trente de whey, deux cents millilitres de lait,', RRECETTE),
    B('[enthusiastic] tu mélanges dans ton bol, saveur biscuit,', ill(big('DANS TON BOL\nSAVEUR BISCUIT 🍪', 150), 'bowl')),
    B('[amazed] et la dose de crème de riz coûte quarante-sept centimes,', big('0,47 €\nLA DOSE 😳', 200)),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']])),
  ]},
  'rc-frere': {p: 'riz', jacket: 2, blocks: [
    B("[shouting] Ton frère est en prise de masse et tu sais pas quoi lui offrir ?!",
      hook2('TON FRÈRE EN\nPRISE DE MASSE ? 🏋️', 140, 'SON CADEAU 🎁', 'offrir', 200)),
    B('[excited] deux kilos de crème de riz Nutrimea, soixante-six doses,', two('2 KG', '66 DOSES', 'soixante-six', 200, 170)),
    B('[enthusiastic] saveur biscuit, zéro sucres, vegan, sans gluten,', three([['SAVEUR BISCUIT 🍪', 'biscuit', 130], ['0 G DE SUCRES', 'zéro', 140], ['SANS GLUTEN', 'gluten', 140]])),
    B('[excited] quatre virgule cinq étoiles, près de neuf mille vendus,', RAVIS('quatre', 'neuf')),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']])),
  ]},
  'rc-secret': {p: 'riz', jacket: 0, blocks: [
    B("[mischievously] Le secret des petits-déj de la salle que personne te montre,",
      hook2('LE SECRET\nDU PETIT-DÉJ 🤫', 180, 'QUE PERSONNE\nTE MONTRE 🤐', 'personne', 150)),
    B('[excited] la crème de riz Nutrimea, saveur biscuit, en crème dans ton bol,', ill(two('CRÈME DE RIZ', 'SAVEUR BISCUIT 🍪', 'biscuit', 170, 140,
      (a) => [ST('DANS TON BOL 🥣', a('bol'), 640, {size: 120, color: 'accent'})]), 'bowl')),
    B('[enthusiastic] quatre virgule cinq étoiles, près de neuf mille vendus,', RAVIS('quatre', 'neuf')),
    B('[amazed] deux kilos, soixante-six doses, et le prix est barré,', deal(PRIX.riz)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']])),
  ]},

  /* ============================== LASHILÉ GOOD HAIR ×5 (2 « problème d'abord ») */
  'ls-fourches': {p: 'lh', jacket: 1, blocks: [
    B("[shouting] Tes pointes fourchent de partout, et ta brosse est pleine de cheveux cassés ?!",
      prob([['TES POINTES\nFOURCHUES ?! 😩', 170], ['TA BROSSE\nPLEINE 😭', 180, 'brosse']], [['hairbrush']])),
    B('[mischievously] les gummies Good Hair de Lashilé,', two('GOOD HAIR', 'LASHILÉ', 'Lashilé', 190, 160)),
    B('[amazed] dans leur étude sur quatre-vingt-quatre jours, moins trente-sept pour cent de fourches,', LH_FOURCHES('trente-sept')),
    B('[serious] la biotine et le zinc contribuent au maintien de cheveux normaux,', LH_CLAIM),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'ls-shampoing': {p: 'lh', jacket: 2, blocks: [
    B("[sarcastic] Tu changes de shampoing tous les mois, et tes cheveux cassent toujours autant ?!",
      prob([['UN SHAMPOING\nPAR MOIS ?! 🧴', 170], ['ET ÇA CASSE\nTOUJOURS 😩', 170, 'cassent']], [['hairbrush']])),
    B("[mischievously] essaie plutôt par l'intérieur, les gummies Good Hair de Lashilé,", two('PAR L\'INTÉRIEUR', 'GOOD HAIR LASHILÉ', 'Good', 160, 130)),
    B('[enthusiastic] biotine, vitamine B6, prêle et zinc,', LH_CUT),
    B('[serious] pousse accélérée et fortification des cheveux, selon la marque,', LH_FICHE),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'ls-meuf': {p: 'lh', jacket: 0, blocks: [
    B("[shouting] T'as toujours pas le cadeau de Noël de ta meuf ?! Elle va adorer ça,",
      hook2('LE CADEAU\nDE TA MEUF ?! 🎁', 180, 'ELLE VA ADORER 😍', 'adorer', 140)),
    B('[excited] les gummies Good Hair de Lashilé, le pot rose, soixante gummies véganes,', two('GOOD HAIR', '60 GUMMIES VÉGANES', 'soixante', 190, 120)),
    B('[serious] la prêle pour favoriser la croissance des cheveux et leur renforcement, selon la marque,', LH_PRELE),
    B('[excited] quatre virgule six étoiles, plus de deux mille six cents vendues,', LH_AVIS()),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_COMP)),
  ]},
  'ls-soeur': {p: 'lh', jacket: 1, blocks: [
    B("[shouting] Le cadeau de ta sœur à moins de vingt-cinq balles, je l'ai trouvé !",
      hook2('LE CADEAU\nDE TA SŒUR 🎁', 180, 'À MOINS DE 25 € ✅', 'vingt-cinq', 140)),
    B('[excited] des bonbons pour les cheveux, Good Hair de Lashilé,', two('DES BONBONS', 'POUR LES CHEVEUX 🍬', 'cheveux', 190, 130)),
    B('[enthusiastic] biotine, vitamine B6, prêle et zinc,', LH_CUT),
    B("[amazed] et selon la marque, c'est numéro un des ventes en France,", LH_N1),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_COMP)),
  ]},
  'ls-etude': {p: 'lh', jacket: 2, blocks: [
    B("[amazed] Quatre-vingt-dix-sept pour cent d'amélioration de la longueur, dans l'étude de la marque ?!",
      hook('97 % ?! 😳', 220, "étude de la marque · 84 jours · longueur constatée")),
    B("[excited] les gummies Good Hair de Lashilé, quatre-vingt-quatre jours, quatre-vingt-dix-sept pour cent pour la longueur, quatre-vingt-dix pour cent pour la fortification,", LH_ETUDE('quatre-vingt-dix-sept', 'quatre-vingt-dix')),
    B('[serious] la biotine et le zinc contribuent au maintien de cheveux normaux,', LH_CLAIM),
    B('[excited] quatre virgule six étoiles, plus de deux mille six cents vendues,', LH_AVIS()),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},

  /* ============================== AUTOBRONZANT VITAVEA ×5 (2 « problème d'abord ») */
  'bz-fantome': {p: 'vit', jacket: 0, blocks: [
    B("[shouting] Putain frérot, t'es tellement blanc qu'on te confond avec la neige sur les photos du réveillon !",
      prob([['BLANC COMME\nLA NEIGE ?! ❄️', 170], ['SUR LES PHOTOS\nDU RÉVEILLON 📸', 140, 'photos']], [['pale']])),
    B("[mischievously] prends ça, l'autobronzant Vitavea, une gélule par jour,", two('AUTOBRONZANT', '1 GÉLULE PAR JOUR 💊', 'gélule', 170, 120)),
    B('[enthusiastic] hâle naturel et uniforme, sans soleil,', HALE()),
    B('[serious] effets visibles dès le premier mois de cure, selon la marque,', VISIBLE),
    B('[amazed] et le prix est barré, moins cinquante-quatre pour cent,', deal(PRIX.vit)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'bz-cabine': {p: 'vit', jacket: 1, blocks: [
    B("[shouting] Wesh, tu claques tes thunes en cabine d'UV pour avoir un peu de couleur en hiver ?!",
      prob([["TES THUNES EN\nCABINE D'UV ?! 💸", 150], ['POUR UN PEU\nDE COULEUR 🥶', 160, 'couleur']], [['wallet'], ['pale', 'couleur']])),
    B("[mischievously] l'autobronzant Vitavea, en gélules, zéro crème, zéro traces,", big('0 CRÈME\n0 TRACES ✋', 190)),
    B('[amazed] tu divises le prix par soixante, et voilà ton jour,', price(PRIX.vit, 'divises', 'voilà')),
    B('[enthusiastic] hâle naturel et uniforme, sans soleil,', HALE()),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'bz-soeur': {p: 'vit', jacket: 2, blocks: [
    B("[excited] Une idée cadeau de Noël à moins de sept balles pour ta sœur toute pâle ?!",
      hook2('UN CADEAU\nÀ MOINS DE 7 € ?! 🎁', 160, 'POUR TA SŒUR\nTOUTE PÂLE 🥶', 'sœur', 150)),
    B("[mischievously] l'autobronzant Vitavea, soixante gélules, deux mois de cure,", GEL('autobronzant', 'soixante', 'deux')),
    B('[enthusiastic] hâle naturel et uniforme, sans soleil,', HALE()),
    B('[amazed] treize quatre-vingt-neuf barré, six euros quarante,', deal(PRIX.vit)),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_COMP)),
  ]},
  'bz-ouatte': {p: 'vit', jacket: 0, blocks: [
    B("[shouting] Ouatte-de-fuck, onze centimes par jour pour avoir bonne mine en plein hiver ?!", priceHook(PRIX.vit, 'PAR JOUR ?!')),
    B('[excited] autobronzant Vitavea, une gélule par jour, soixante gélules,', GEL('une', 'soixante', 'gélules')),
    B('[amazed] tu divises le prix par soixante, et voilà,', price(PRIX.vit, 'divises', 'voilà')),
    B('[serious] effets visibles dès le premier mois de cure, selon la marque,', VISIBLE),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'bz-nouvelan': {p: 'vit', jacket: 1, blocks: [
    B("[sarcastic] POV, le nouvel an arrive, et t'as la couleur d'un yaourt nature,",
      hook2('POV : LE NOUVEL AN\nARRIVE 🎆', 140, "ET T'AS LA COULEUR\nD'UN YAOURT 🥛", 'couleur', 130)),
    B("[mischievously] prends de l'avance, autobronzant Vitavea en gélules,", two('AUTOBRONZANT', 'EN GÉLULES 💊', 'gélules', 170, 150)),
    B('[enthusiastic] hâle naturel et uniforme, sans soleil,', HALE()),
    B('[excited] produit en France, tous types de peau,', two('PRODUIT EN FRANCE 🇫🇷', 'TOUS TYPES DE PEAU', 'types', 130, 120)),
    B('[amazed] et le prix est barré, moins cinquante-quatre pour cent,', deal(PRIX.vit, (a) => [ST('60 GÉLULES · 2 MOIS', a('cent'), 850, {size: 100, color: 'accent'})])),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_COMP)),
  ]},

  /* ============================== PHILIPS ONEBLADE 360 ×5 (2 « problème d'abord » + vignettes en cours de vidéo) */
  'rs-feu': {p: 'ob', jacket: 2, blocks: [
    B("[shouting] Putain frérot, après chaque rasage ça brûle, et t'as des boutons rouges partout ?!",
      prob([['APRÈS LE RASAGE\nÇA BRÛLE ?! 🔥', 150], ['DES BOUTONS\nPARTOUT 😖', 170, 'boutons']], [['razor'], ['irritation', 'boutons']])),
    B('[mischievously] prends ça, le Philips OneBlade, protection de la peau pour les zones sensibles, selon la marque,', PEAU()),
    B('[excited] dans la boîte, lame de rechange, peigne corps, et sabot réglable,', KIT('lame', 'peigne', 'sabot')),
    B('[enthusiastic] quatre virgule cinq étoiles, vingt-deux mille sept cents vendus,', (a, t0) => ({...OBAVIS()(a, t0), keywords: [ST('VISAGE + CORPS', a('vendus'), 900, {size: 110, color: 'accent'})]})),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']])),
  ]},
  'rs-caverne': {p: 'ob', jacket: 0, blocks: [
    B("[shouting] Wesh, ta barbe pousse dans tous les sens, t'as une tête d'homme des cavernes ?!",
      prob([['TA BARBE DANS\nTOUS LES SENS ?! 🦣', 150], ["TÊTE D'HOMME\nDES CAVERNES 🪨", 160, 'cavernes']], [['stubble']])),
    B('[mischievously] le OneBlade trois cent soixante de Philips, sabot réglable,', two('ONEBLADE 360', 'SABOT RÉGLABLE', 'sabot', 180, 150)),
    B("[excited] et l'appli en Bluetooth te guide pas à pas, selon la marque,", APPLI),
    B('[enthusiastic] quatre virgule cinq étoiles, deuxième au classement des ventes,', OBAVIS('quatre', 'cinq', 'deuxième')),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']])),
  ]},
  'rs-frere': {p: 'ob', jacket: 1, blocks: [
    B("[shouting] Le cadeau de Noël de ton frère, je l'ai trouvé, et il va kiffer !",
      hook2('LE CADEAU\nDE TON FRÈRE 🎁', 180, 'IL VA KIFFER 😎', 'kiffer', 170)),
    B("[sarcastic] fini les coupures du rasoir jetable,", vig(big('FINI LES\nCOUPURES 🩹', 180), 'razor')),
    B('[excited] le Philips OneBlade trois cent soixante, visage et corps, lame de rechange, peigne corps, sabot,', KIT('lame', 'peigne', 'sabot')),
    B('[enthusiastic] vingt-deux mille sept cents vendus,', OBAVIS('vendus', 'vingt-deux')),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']])),
  ]},
  'rs-appli': {p: 'ob', jacket: 2, blocks: [
    B("[amazed] Une tondeuse qui se connecte à ton téléphone ?! Attends, regarde,",
      hook2('UNE TONDEUSE\nCONNECTÉE ?! 📱', 170, 'REGARDE 👀', 'regarde', 200)),
    B('[excited] le Philips OneBlade trois cent soixante, en Bluetooth avec son appli, guide pas à pas, selon la marque,', APPLI),
    B("[mischievously] fini la barbe de naufragé,", vig(big('FINI LA BARBE\nDE NAUFRAGÉ 🏝️', 150), 'stubble')),
    B("[amazed] et l'appli te prévient quand la lame perd en efficacité, selon la marque,", big('ALERTE\nLAME USÉE 📱', 180, {}, SELON('selon', 600, 'selon la marque · fiche produit'))),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']])),
  ]},
  'rs-mec': {p: 'ob', jacket: 0, blocks: [
    B("[shouting] Ton mec se rase avec un vieux rasoir qui lui arrache la peau ?! Son cadeau est trouvé,",
      hook2('SON VIEUX RASOIR\nLUI ARRACHE LA PEAU ? 😖', 120, 'SON CADEAU 🎁', 'cadeau', 200)),
    B('[sarcastic] fini les boutons rouges après le rasage,', vig(big('FINI LES\nBOUTONS ROUGES', 160), 'irritation')),
    B('[excited] le Philips OneBlade, protection de la peau, selon la marque,', PEAU('protection')),
    B('[enthusiastic] quatre virgule cinq étoiles, deuxième au classement des ventes,', OBAVIS('quatre', 'cinq', 'deuxième')),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']])),
  ]},
};
