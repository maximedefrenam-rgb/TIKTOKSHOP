/**
 * Lot 13 (03/12, pour décembre) — 25 vidéos, moteur STUDIO uniquement (restriction « slideshow » du 03/12) + brochure
 * TikTok Shop de Noël (accroches 2–3 s : urgence / POV / budget / bon plan, angle « à offrir à … », CTA « touche le panier
 * orange pour voir le prix du moment », « garde cette vidéo », livraison avant Noël seulement si la fiche le dit).
 * Créatine Creapure Nutrimea ×8, ZAP cerise ×6, FitGum ×5, Pack Beauté Novoma ×3, Magnésium Novoma ×3.
 * FitGum : AUCUNE promesse sur la mâchoire (ni écrite ni dite) ; nom « FitGum Jawline » et « mâche comme un gigachad » seulement.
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

/* ------------------------------------------------------------------ PRIX (écran seulement — derniers prix des fiches) */
type Px = {old: number; now: number; pct: string; unit: string; n: number; per: string; div: string};
export const PRIX: Record<'crea' | 'zapc' | 'fit' | 'pb' | 'mg', Px> = {
  crea: {old: 40.9, now: 35.91, pct: '-12 %', unit: '0,22 €', n: 166, per: 'LA DOSE', div: 'DOSES'},
  zapc: {old: 14.9, now: 10.16, pct: '-32 %', unit: '0,28 €', n: 36, per: 'LE SACHET', div: 'SACHETS'},
  fit: {old: 29.9, now: 29.9, pct: '', unit: '0,75 €', n: 40, per: 'LA PIÈCE', div: 'PIÈCES'},
  pb: {old: 25.49, now: 22.49, pct: '-12 %', unit: '22,49 €', n: 3, per: 'LE PRODUIT', div: 'PRODUITS'},
  mg: {old: 20.9, now: 20.9, pct: '', unit: '0,52 €', n: 40, per: 'PAR JOUR', div: 'JOURS'},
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
  crea: {accent: '#E8323C', productImage: 'videos/creapure-nutrimea/produit.png', productScale: 0.9,
    priceTag: {text: tag(PRIX.crea), sub: '500 G · LIVRAISON GRATUITE'}},
  zapc: {accent: '#F0465A', productImage: 'videos/zap-cerise-noire-duo/produit.png', productScale: 0.84,
    priceTag: {text: tag(PRIX.zapc), sub: `36 SACHETS · ${PRIX.zapc.unit} LE SACHET`}},
  fit: {accent: '#3FC8E0', productImage: 'videos/fitgum-jawline/produit.png', productScale: 0.9,
    priceTag: {text: '29,90 € · 40 PIÈCES', sub: 'MENTHE OU FRAISE'}},
  pb: {accent: '#B79CE6', productImage: 'videos/novoma-pack-beaute/produit.png', productScale: 0.42,
    priceTag: {text: tag(PRIX.pb), sub: '3 PRODUITS · PACK BEAUTÉ'}},
  mg: {accent: '#2F7DE1', productImage: 'videos/novoma-magnesium/produit.png', productScale: 0.8,
    priceTag: {text: '20,90 € · 120 GÉLULES', sub: 'CURE DE 40 JOURS'}},
} as const;
export type ProductKey = keyof typeof PRODUCTS;

/* ------------------------------------------------------------------ ZAP */
const WARN150 = 'Contient de la caféine (150 mg/sachet).\nDéconseillé aux enfants et aux femmes\nenceintes ou allaitantes.';
const ZCCMP = (w1: string, w2: string) => cmp('CAFÉINE PAR DOSE', [['ZAP cerise (1 sachet)', 100, '100 MG', true, w1], ['Expresso (repère EFSA)', 80, '≈ 80 MG', false, w2]]);
const ZMCMP = (w1: string, w2: string) => cmp('CAFÉINE', [['ZAP menthe (1 sachet)', 150, '150 MG', true, w1], ['2 expressos (repère EFSA)', 160, '≈ 160 MG', false, w2]]);
const ZING = (w3?: string) => cut([['L-THÉANINE', undefined, 'elle-théanine'], ['VITAMINES B', undefined, 'vitamines'],
  ...(w3 ? [['FABRIQUÉ EN SUÈDE', undefined, w3] as [string, string | undefined, string]] : [])]);

/* ------------------------------------------------------------------ créatine */
const WARN_CRE = "Complément alimentaire. Ne remplace pas une alimentation variée et équilibrée.\nVoir précautions d'emploi sur l'emballage.";
const ALLEG: SceneFn = (a, t0) => ({kind: 'power', fillFrom: t0 + 0.1, fillTo: a('répétés'), dumbbells: [a('courts'), a('intenses'), a('répétés')], keywords: [
  kw('3 G DE CRÉATINE PAR JOUR', t0 + 0.05, {y: 240, size: 100, stack: true}),
  kw('AUGMENTENT LA\nPERFORMANCE PHYSIQUE', a('performance'), {y: 410, size: 100, color: 'accent', stack: true}),
  kw("LORS D'EXERCICES COURTS,\nINTENSES ET RÉPÉTÉS", a('courts'), {y: 590, size: 80, stack: true})]});
const ALLEG_SAY = "[serious] trois grammes de créatine par jour augmentent la performance physique lors d'exercices courts, intenses et répétés,";

/** ajoute une illustration d'usage dessinée au plan (bibliothèque src/studio/Props.tsx) */
const ill = (scene: SceneFn, kind: 'shaker' | 'bowl' | 'capsules' | 'glass'): SceneFn => (a, t0) => ({...scene(a, t0), illustration: kind});
const CTA_SAY = '[shouting] touche le panier orange pour voir le prix du moment !';
const WARN_COMP = "Complément alimentaire. Ne remplace pas une alimentation variée et équilibrée.\nVoir précautions d'emploi sur l'emballage.";

/* ------------------------------------------------------------------ créatine Creapure Nutrimea */
const CREA_CUT = (w1 = 'Creapure', w2 = 'vegan', w3 = 'gluten') => cut([['CREAPURE® 100 % PURE', undefined, w1], ['VEGAN', undefined, w2], ['SANS GLUTEN · SANS LACTOSE', undefined, w3]], 'lid');
const NOEL = (w: string) => (a: Anchor) => [ST('LIVRÉE AVANT NOËL 🎄', a(w), 840, {size: 80})];

/* ------------------------------------------------------------------ FitGum (aucune promesse sur la mâchoire) */
const FAVIS = (wR = 'quatre', wS = 'mille') => avis(4.4, 59, 1484, wR, wS);
const FCUT = cut([['SANS SUCRE', undefined, 'sucre'], ['SANS ASPARTAME', undefined, 'aspartame'], ['VEGAN · VITAMINES B', undefined, 'vegan']], 'lid');
const F15 = big('15× PLUS DUR', 200, {}, SELON('selon', 560));

/* ------------------------------------------------------------------ Pack Beauté Novoma */
const PCUT = cut([['COLLAGÈNE MARIN', '1 mois', 'collagène'], ['ACIDE HYALURONIQUE', '1 mois', 'acide'], ['BIOTINE', '2 mois', 'biotine']], 'zoom');
const PAVIS = (wR = 'quatre', wS = 'mille') => avis(4.7, 234, 1836, wR, wS);
const VITC = big('LA VITAMINE C CONTRIBUE À LA\nFORMATION NORMALE DE COLLAGÈNE', 90);
const BIOT = big('LA BIOTINE CONTRIBUE AU MAINTIEN\nDE CHEVEUX NORMAUX', 90);

/* ------------------------------------------------------------------ Magnésium Novoma */
const MCUT = cut([['MAGNÉSIUM BISGLYCINATE', undefined, 'bisglycinate'], ['TAURINE', undefined, 'taurine'], ['VITAMINE B6', undefined, 'B6']], 'lid');
const MCLAIM = big('LE MAGNÉSIUM CONTRIBUE\nÀ RÉDUIRE LA FATIGUE', 110, {}, (a) => [ST('ET AU FONCTIONNEMENT NORMAL DES MUSCLES', a('muscles'), 640, {size: 60})]);
const MAVIS = (wR = 'quatre', wS = 'six') => avis(4.7, 535, 6158, wR, wS);

export const SPECS: Record<string, {p: ProductKey; jacket: number; blocks: Block[]}> = {
  /* ============================== CRÉATINE CREAPURE NUTRIMEA ×8 */
  'ce-ouatte': {p: 'crea', jacket: 0, blocks: [
    B("[shouting] Ouatte-de-fuck, de la Creapure à vingt-deux centimes la dose, qui a validé ?!", priceHook(PRIX.crea, 'LA DOSE ?!')),
    B('[excited] La créatine Nutrimea, Creapure cent pour cent pure, vegan, sans gluten,', CREA_CUT('Creapure', 'vegan', 'gluten')),
    B('[amazed] cinq cents grammes, tu divises en trois grammes, ça fait cent soixante-six doses,', price(PRIX.crea, 'divises', 'soixante-six')),
    B(ALLEG_SAY, ALLEG),
    B('[excited] prix barré, et la livraison est gratuite,', deal(PRIX.crea, (a) => [ST('LIVRAISON GRATUITE', a('livraison'), 840, {size: 80})])),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'ce-pote': {p: 'crea', jacket: 1, blocks: [
    B("[shouting] Nan mais allô, t'as toujours pas de cadeau pour ton pote qui vit à la salle ?!", hook('TON POTE VIT\nÀ LA SALLE ?! 🎁', 170)),
    B('[mischievously] Offre-lui de la Creapure, la créatine Nutrimea, cent pour cent pure,', two('CREAPURE®', '100 % PURE', 'pure', 190, 150)),
    B('[excited] cinq cents grammes, cent soixante-six doses, de quoi tenir des mois,', two('500 G', '166 DOSES', 'soixante-six', 200, 170)),
    B(ALLEG_SAY, ALLEG),
    B("[amazed] prix barré, livraison gratuite, il l'a bien avant Noël,", deal(PRIX.crea, NOEL('Noël'))),
    B("[shouting] touche le panier orange, et garde cette vidéo pour tes cadeaux !", cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_COMP)),
  ]},
  'ce-premium': {p: 'crea', jacket: 2, blocks: [
    B("[shouting] Attends attends, de la créatine premium, à ce prix-là ?!", hook('DE LA CRÉATINE\nPREMIUM À CE PRIX ?!', 150)),
    B("[excited] Creapure, cent pour cent pure, c'est écrit sur le sachet, vegan, sans gluten, sans lactose,", CREA_CUT('Creapure', 'vegan', 'lactose')),
    B('[amazed] et regarde ce que te coûte une dose,', price(PRIX.crea, 'regarde', 'coûte')),
    B(ALLEG_SAY, late(ALLEG, 'trois')),
    B('[excited] cinq cents grammes, avec une réduction dessus,', deal(PRIX.crea)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'ce-mec': {p: 'crea', jacket: 0, blocks: [
    B('[shouting] Tu cherches encore le cadeau de Noël de ton mec qui fait de la muscu ?!', hook('LE CADEAU\nDE TON MEC ?! 🎄', 180)),
    B('[excited] La créatine Creapure Nutrimea, cinq cents grammes,', two('CREAPURE®', '500 G', 'grammes', 190, 200)),
    B('[amazed] livrée entre le sept et le onze décembre, bien avant Noël,', big('LIVRÉE AVANT\nNOËL 🎁', 190)),
    B(ALLEG_SAY, ALLEG),
    B('[excited] et le prix est barré en ce moment,', deal(PRIX.crea)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'ce-secret': {p: 'crea', jacket: 1, blocks: [
    B("[mischievously] J'ai trouvé le bon plan créatine le mieux gardé de TikTok Shop,", hook('LE BON PLAN\nLE MIEUX GARDÉ 🤫', 180)),
    B("[excited] de la Creapure, cent pour cent pure, c'est la référence,", big('CREAPURE®\n100 % PURE', 190)),
    B('[amazed] cent soixante-six doses dans un seul sachet,', big('166 DOSES\nDANS UN SACHET', 170)),
    B(ALLEG_SAY, ALLEG),
    B('[excited] prix barré, livraison gratuite,', deal(PRIX.crea, (a) => [ST('LIVRAISON GRATUITE', a('livraison'), 840, {size: 80})])),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'ce-wesh': {p: 'crea', jacket: 2, blocks: [
    B('[shouting] Wesh, vingt-deux centimes la dose de créatine premium ?!', priceHook(PRIX.crea, 'LA DOSE ?!')),
    B('[excited] Nutrimea, Creapure, cinq cents grammes, trois grammes par dose,', two('500 G', '3 G PAR DOSE', 'trois', 200, 150)),
    B('[amazed] tu divises le prix par cent soixante-six, et voilà,', price(PRIX.crea, 'divises', 'voilà')),
    B('[enthusiastic] vegan, sans gluten, sans lactose,', late(three([['VEGAN 🌱', 'vegan', 160], ['SANS GLUTEN', 'gluten', 140], ['SANS LACTOSE', 'lactose', 140]]), 'vegan')),
    B(ALLEG_SAY, ALLEG),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'ce-shaker': {p: 'crea', jacket: 0, blocks: [
    B("[shouting] Arrête tout, ton shaker du matin, il lui manque un truc ?!", hook('TON SHAKER,\nIL MANQUE UN TRUC ?!', 160)),
    B('[excited] trois grammes de Creapure Nutrimea, direct dedans, ça se mélange tout seul,', ill(two('3 G DE CREAPURE®', 'DANS TON SHAKER', 'direct', 130, 120), 'shaker')),
    B(ALLEG_SAY, ALLEG),
    B('[amazed] cinq cents grammes, ça fait cent soixante-six shakers,', big('166 SHAKERS 🥤', 190)),
    B('[excited] et en ce moment, le prix est barré,', deal(PRIX.crea)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'ce-janvier': {p: 'crea', jacket: 1, blocks: [
    B("[shouting] Frérot, t'attends janvier pour te remettre à la salle ?!", hook("T'ATTENDS\nJANVIER ?! ⏳", 200)),
    B('[mischievously] Commence maintenant, avec la Creapure Nutrimea,', two('COMMENCE', 'MAINTENANT 💪', 'maintenant', 190, 160)),
    B(ALLEG_SAY, ALLEG),
    B("[excited] cent soixante-six doses, une par jour, ça t'emmène jusqu'au printemps,", big('166 DOSES\n≈ 5 MOIS', 190)),
    B('[amazed] prix barré, livraison gratuite,', deal(PRIX.crea, (a) => [ST('LIVRAISON GRATUITE', a('livraison'), 840, {size: 80})])),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},

  /* ============================== ZAP CERISE ×6 */
  'zz-ouatte': {p: 'zapc', jacket: 2, blocks: [
    B('[shouting] Ouatte-de-fuck, vingt-huit centimes le sachet de caféine, qui a validé ?!', priceHook(PRIX.zapc, 'LE SACHET ?!')),
    B('[excited] ZAP cerise noire, deux boîtes de dix-huit,', two('ZAP CERISE NOIRE', '2 × 18 SACHETS', 'dix-huit', 140, 150)),
    B('[amazed] tu prends le prix, tu divises par trente-six, et voilà,', price(PRIX.zapc, 'divises', 'trente-six')),
    B("[enthusiastic] cent milligrammes de caféine, plus qu'un expresso,", late(ZCCMP('cent', 'expresso'), 'cent')),
    B('[excited] avec de la elle-théanine et des vitamines B, fabriqué en Suède,', ZING('fabriqué')),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_CAFEINE)),
  ]},
  'zz-pote': {p: 'zapc', jacket: 0, blocks: [
    B('[shouting] Nan mais allô, ton pote de salle est H24 à plat ?!', hook('TON POTE EST\nH24 À PLAT ?! 😵', 170)),
    B("[mischievously] Son cadeau de Noël est réglé, trente-six sachets ZAP cerise noire,", two('CADEAU RÉGLÉ ✅', '36 SACHETS ZAP', 'trente-six', 160, 140)),
    B("[amazed] cent milligrammes de caféine par sachet, plus qu'un expresso,", ZCCMP('cent', 'expresso')),
    B('[enthusiastic] sous la lèvre, goût cerise noire, ça rentre dans une chaussette de Noël,', big('ÇA RENTRE DANS\nUNE CHAUSSETTE 🧦', 150)),
    B('[excited] et le prix est barré en ce moment,', deal(PRIX.zapc)),
    B("[shouting] touche le panier orange, et garde cette vidéo pour tes cadeaux !", cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_CAFEINE)),
  ]},
  'zz-budget': {p: 'zapc', jacket: 1, blocks: [
    B('[shouting] Un cadeau de Noël à moins de quinze balles pour ton frère qui fait de la muscu ?!', hook('UN CADEAU À\nMOINS DE 15 € ?! 🎁', 160)),
    B('[excited] ZAP cerise noire, trente-six sachets énergétiques,', two('ZAP CERISE NOIRE', '36 SACHETS', 'trente-six', 140, 190)),
    B('[amazed] et regarde-moi ce prix barré,', deal(PRIX.zapc)),
    B("[enthusiastic] cent milligrammes de caféine, plus qu'un expresso,", ZCCMP('cent', 'expresso')),
    B("[excited] il a l'air bien plus cher qu'il ne l'est, elle-théanine, vitamines B, fabriqué en Suède,", ZING('fabriqué')),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_CAFEINE)),
  ]},
  'zz-pov': {p: 'zapc', jacket: 2, blocks: [
    B("[sarcastic] POV, on est en décembre, et t'as toujours pas acheté un seul cadeau,", hook('POV : ZÉRO\nCADEAU ACHETÉ 😬', 170)),
    B('[mischievously] Pour ton mec qui vit à la salle, ZAP cerise noire,', two('POUR TON MEC 💪', 'ZAP CERISE NOIRE', 'ZAP', 150, 140)),
    B("[excited] cent milligrammes de caféine, l'énergie qui monte, sous la lèvre,", big('100 MG\nDE CAFÉINE ⚡', 190)),
    B('[amazed] deux boîtes de dix-huit, vingt-huit centimes le sachet,', price(PRIX.zapc, 'dix-huit', 'vingt-huit')),
    B('[enthusiastic] elle-théanine et vitamines B,', late(ZING(), 'elle-théanine')),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_CAFEINE)),
  ]},
  'zz-secret': {p: 'zapc', jacket: 0, blocks: [
    B("[mischievously] Le bon plan caféine que je m'attendais pas du tout à trouver sur TikTok Shop,", hook('LE BON PLAN\nCAFÉINE 🤫', 190)),
    B('[excited] ZAP cerise noire, un sachet sous la lèvre, et zéro gobelet,', two('ZAP CERISE NOIRE', '0 GOBELET', 'zéro', 140, 190)),
    B("[amazed] cent milligrammes de caféine, plus qu'un expresso,", ZCCMP('cent', 'expresso')),
    B('[enthusiastic] trente-six sachets, et le prix est barré,', deal(PRIX.zapc, (a) => [ST('36 SACHETS', a('trente-six'), 840, {size: 90})])),
    B('[excited] goût cerise noire, elle-théanine, vitamines B, fabriqué en Suède,', ZING('fabriqué')),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_CAFEINE)),
  ]},
  'zz-matin': {p: 'zapc', jacket: 1, blocks: [
    B("[shouting] Attends attends, six heures du mat', il fait nuit, il fait froid, et t'as séance ?!", hook('6 H DU MAT,\nSÉANCE ?! 🥶', 190)),
    B('[excited] Un ZAP cerise noire sous la lèvre en sortant,', two('ZAP CERISE NOIRE', 'EN SORTANT 🚪', 'sortant', 140, 150)),
    B("[amazed] cent milligrammes de caféine, plus qu'un expresso, et zéro tasse à laver,", ZCCMP('cent', 'expresso')),
    B('[enthusiastic] elle-théanine, vitamines B, fabriqué en Suède,', ZING('fabriqué')),
    B('[excited] trente-six sachets, vingt-huit centimes le sachet,', price(PRIX.zapc, 'sachets', 'vingt-huit')),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_CAFEINE)),
  ]},

  /* ============================== FITGUM ×5 (jamais de promesse sur la mâchoire) */
  'fg-ouatte': {p: 'fit', jacket: 2, blocks: [
    B("[shouting] Ouatte-de-fuck, un chewing-gum quinze fois plus dur qu'un normal, selon la marque ?!", hook('15× PLUS DUR\nQU\'UN NORMAL ?! 😳', 170, 'selon la marque')),
    B('[mischievously] FitGum Jawline, ultra hard, tu mâches comme un gigachad,', big('MÂCHE COMME\nUN GIGACHAD 🗿', 170)),
    B('[excited] sans sucre, sans aspartame, vegan, avec des vitamines B,', FCUT),
    B('[amazed] menthe ou fraise, et la mangue est déjà en rupture,', three([['MENTHE 🌿', 'menthe', 150], ['FRAISE 🍓', 'fraise', 150], ['MANGUE : EN RUPTURE', 'mangue', 110]])),
    B('[excited] quatre virgule quatre étoiles, presque mille cinq cents vendus,', FAVIS()),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']])),
  ]},
  'fg-defi': {p: 'fit', jacket: 0, blocks: [
    B("[shouting] T'arrives à mâcher ce chewing-gum plus de dix minutes sans lâcher ?!", hook('10 MIN SANS\nLÂCHER ?! ⏱️', 190)),
    B("[laughs] Moi j'ai lâché avant, FitGum Jawline, ultra hard,", two('FITGUM JAWLINE', 'ULTRA HARD 🗿', 'ultra', 150, 170)),
    B("[amazed] quinze fois plus dur qu'un chewing-gum normal, selon la marque,", F15),
    B('[excited] quarante pièces dans le sachet, regarde ce que coûte une pièce,', price(PRIX.fit, 'regarde', 'coûte')),
    B('[enthusiastic] sans sucre, sans aspartame, vegan,', late(three([['SANS SUCRE', 'sucre', 150], ['SANS ASPARTAME', 'aspartame', 130], ['VEGAN 🌱', 'vegan', 160]]), 'sucre')),
    B("[shouting] touche le panier orange, et défie ton pote en commentaire !", cta([['DÉFIE TON POTE 👇', 'défie']])),
  ]},
  'fg-pote': {p: 'fit', jacket: 1, blocks: [
    B("[shouting] Le cadeau de Noël insolite pour ton pote de salle, il va rien comprendre ?!", hook('LE CADEAU\nINSOLITE 🎁', 200)),
    B("[mischievously] Un chewing-gum de gigachad, FitGum Jawline, ultra hard,", two('FITGUM JAWLINE', 'ULTRA HARD 🗿', 'ultra', 150, 170)),
    B("[amazed] quinze fois plus dur qu'un normal, selon la marque,", F15),
    B('[excited] sans sucre, sans aspartame, vegan, avec des vitamines B,', FCUT),
    B('[enthusiastic] livré entre le quatre et le neuf décembre, bien avant Noël,', big('LIVRÉ AVANT\nNOËL 🎄', 190)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']])),
  ]},
  'fg-prix': {p: 'fit', jacket: 2, blocks: [
    B('[shouting] Wesh, soixante-quinze centimes le chewing-gum de gigachad ?!', priceHook(PRIX.fit, 'LA PIÈCE ?!')),
    B('[excited] FitGum Jawline, quarante pièces, tu divises, et voilà,', price(PRIX.fit, 'divises', 'voilà')),
    B("[amazed] quinze fois plus dur qu'un chewing-gum normal, selon la marque,", late(F15, 'quinze')),
    B('[enthusiastic] menthe ou fraise, sans sucre, sans aspartame,', three([['MENTHE · FRAISE', 'menthe', 140], ['SANS SUCRE', 'sucre', 150], ['SANS ASPARTAME', 'aspartame', 130]])),
    B('[excited] quatre virgule quatre étoiles, presque mille cinq cents vendus,', FAVIS()),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']])),
  ]},
  'fg-mangue': {p: 'fit', jacket: 0, blocks: [
    B('[shouting] Attends attends, la mangue est déjà en rupture ?!', hook('LA MANGUE EST\nEN RUPTURE ?! 🥭', 170)),
    B('[excited] Il reste menthe et fraise, FitGum Jawline, ultra hard,', three([['MENTHE 🌿', 'menthe', 160], ['FRAISE 🍓', 'fraise', 160], ['ULTRA HARD 🗿', 'ultra', 140]])),
    B("[amazed] quinze fois plus dur qu'un chewing-gum normal, selon la marque,", F15),
    B('[enthusiastic] sans sucre, sans aspartame, vegan, avec des vitamines B,', FCUT),
    B("[excited] commande maintenant, livré avant le neuf décembre, bien avant Noël,", big('LIVRÉ AVANT\nNOËL 🎄', 190)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']])),
  ]},

  /* ============================== PACK BEAUTÉ NOVOMA ×3 */
  'pb-meuf': {p: 'pb', jacket: 1, blocks: [
    B("[shouting] Nan mais allô, t'as toujours pas de cadeau pour ta meuf ?!", hook('LE CADEAU\nDE TA MEUF ?! 🎁', 190)),
    B('[excited] Le Pack Beauté Novoma, trois produits dans un seul colis,', two('PACK BEAUTÉ', '3 PRODUITS', 'trois', 170, 190)),
    B('[enthusiastic] collagène marin, acide hyaluronique, et biotine,', PCUT),
    B('[serious] la vitamine C contribue à la formation normale de collagène,', VITC),
    B('[excited] quatre virgule sept étoiles, presque deux mille vendus, et le prix est barré,', late(deal(PRIX.pb, (a) => [ST('4,7 ★ · 1 836 VENDUS', a('quatre'), 840, {size: 80})]), 'quatre')),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'pb-soeur': {p: 'pb', jacket: 2, blocks: [
    B("[sarcastic] POV, ta sœur a déjà toutes les crèmes de la terre,", hook('POV : TA SŒUR\nA DÉJÀ TOUT 🙄', 170)),
    B("[mischievously] offre-lui un truc qu'elle a pas, le Pack Beauté Novoma,", two("UN TRUC QU'ELLE", "N'A PAS 😏", 'Pack', 150, 180)),
    B('[enthusiastic] collagène marin, acide hyaluronique, et biotine, en gélules,', ill(PCUT, 'capsules')),
    B('[serious] la biotine contribue au maintien de cheveux normaux,', BIOT),
    B("[excited] il a l'air bien plus cher que son prix, regarde,", deal(PRIX.pb)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'pb-mere': {p: 'pb', jacket: 0, blocks: [
    B('[shouting] Tu cherches encore le cadeau de Noël de ta mère ?!', hook('LE CADEAU\nDE TA MÈRE ?! 🎄', 190)),
    B('[excited] Le Pack Beauté Novoma, collagène marin, acide hyaluronique, et biotine,', PCUT),
    B('[serious] la vitamine C contribue à la formation normale de collagène,', VITC),
    B('[amazed] livré entre le cinq et le huit décembre, bien avant Noël,', big('LIVRÉ AVANT\nNOËL 🎁', 190)),
    B('[excited] quatre virgule sept étoiles, presque deux mille vendus,', PAVIS()),
    B("[shouting] touche le panier orange, et garde cette vidéo pour tes cadeaux !", cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_COMP)),
  ]},

  /* ============================== MAGNÉSIUM NOVOMA ×3 */
  'mg-creve': {p: 'mg', jacket: 1, blocks: [
    B('[shouting] Ton pote est complètement crevé après chaque séance ?!', hook('TON POTE EST\nCREVÉ ?! 😵', 190)),
    B('[serious] le magnésium contribue à réduire la fatigue, et au fonctionnement normal des muscles,', MCLAIM),
    B('[excited] Novoma, magnésium bisglycinate, avec taurine et vitamine B6,', MCUT),
    B('[amazed] cent vingt gélules, une cure de quarante jours, regarde le prix par jour,', ill(price(PRIX.mg, 'quarante', 'jour'), 'capsules')),
    B('[excited] quatre virgule sept étoiles, plus de six mille vendus,', MAVIS()),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'mg-budget': {p: 'mg', jacket: 2, blocks: [
    B('[shouting] Un cadeau de Noël utile à moins de vingt et un balles ?!', hook('UN CADEAU UTILE\nÀ MOINS DE 21 € ?!', 150)),
    B('[excited] Le magnésium Novoma, bisglycinate, avec taurine et vitamine B6,', MCUT),
    B('[serious] le magnésium contribue à réduire la fatigue, et au fonctionnement normal des muscles,', MCLAIM),
    B("[amazed] cent vingt gélules, ça fait cinquante-deux centimes par jour,", price(PRIX.mg, 'gélules', 'cinquante-deux')),
    B("[enthusiastic] badge produit le plus apprécié, quatre virgule sept étoiles,", late(MAVIS('quatre', 'quatre'), 'quatre')),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'mg-6000': {p: 'mg', jacket: 0, blocks: [
    B('[shouting] Wesh, plus de six mille vendus et quatre virgule sept étoiles ?!', hook('6 158 VENDUS\n4,7 ★ ?!', 200)),
    B("[excited] C'est le magnésium bisglycinate Novoma, avec taurine et vitamine B6,", MCUT),
    B('[serious] le magnésium contribue à réduire la fatigue, et au fonctionnement normal des muscles,', MCLAIM),
    B('[mischievously] le cadeau parfait pour ton daron qui court partout,', big('POUR TON DARON 👨', 170)),
    B('[amazed] cent vingt gélules, cure de quarante jours,', ill(two('120 GÉLULES', 'CURE DE 40 JOURS', 'quarante', 180, 130), 'capsules')),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
};
