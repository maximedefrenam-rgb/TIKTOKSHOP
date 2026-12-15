/**
 * Lot 19 (15/12) — 25 vidéos STYLE TURBO (fond plein écran animé, jump cuts, produit en 3D) : demande utilisateur
 * « TikTok trouve que ça fait encore un peu trop diaporama ». Biotine Aldous ×5, magnésium Biovigo ×5, huile d'origan VivoNu ×5,
 * créatine OstroVit citron ×5, crème de riz Nutrimea ×5. 7 au format « problème d'abord », le reste brochure Noël.
 * Allégations UE au mot près (mêmes que le lot 18). Origan : AUCUNE allégation. Plus de « avant Noël » (délais non revérifiés
 * le 15/12) : urgence = « n'attends pas la dernière minute », « prix du moment », « garde cette vidéo ».
 */
import {kw, WARN_CAFEINE} from '../../src/lib/variant';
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
const photo = (image: string, t1: string, w1: string, t2?: string, w2?: string, extra: (a: Anchor) => K[] = () => []): SceneFn => (a) => ({kind: 'photo', image, keywords: [
  kw(t1, a(w1), {y: 250, size: 110, color: 'accent', stack: true}), ...(t2 && w2 ? [kw(t2, a(w2), {y: 365, size: 85, stack: true})] : []), ...extra(a)]});

/* ------------------------------------------------------------------ PRIX (écran seulement — derniers prix des fiches) */
type Px = {old: number; now: number; pct: string; unit: string; n: number; per: string; div: string};
export const PRIX: Record<'bio' | 'mg' | 'org' | 'zapc' | 'cre' | 'riz', Px> = {
  bio: {old: 21.97, now: 21.97, pct: '', unit: '0,18 €', n: 120, per: 'PAR JOUR', div: 'JOURS'},
  mg: {old: 12.56, now: 12.1, pct: '-4 %', unit: '0,13 €', n: 90, per: 'LA GÉLULE', div: 'GÉLULES'},
  org: {old: 14.16, now: 14.16, pct: '', unit: '0,09 €', n: 150, per: 'PAR JOUR', div: 'JOURS'},
  zapc: {old: 14.9, now: 10.16, pct: '-32 %', unit: '0,28 €', n: 36, per: 'LE SACHET', div: 'SACHETS'},
  cre: {old: 5.41, now: 4.99, pct: '-8 %', unit: '0,05 €', n: 100, per: 'LA DOSE', div: 'DOSES'},
  riz: {old: 35.06, now: 30.9, pct: '-12 %', unit: '0,47 €', n: 66, per: 'LA DOSE', div: 'DOSES'},
};
const eur = (x: number) => x.toFixed(2).replace('.', ',') + ' €';
const tag = (p: Px) => `${eur(p.now)} · ${p.pct}`;
/** promo : badge PROMO, ancien prix barré + tampon, nouveau prix */
const deal = (p: Px, extra: (a: Anchor) => K[] = () => []): SceneFn => (a, t0) => ({
  kind: 'deal', badge: 'PROMO', oldPrice: p.old, newPrice: p.now, discount: p.pct, badgeAt: t0, strikeAt: t0 + 0.3, newAt: t0 + 0.6, keywords: extra(a)});
/** calcul prix ÷ nombre de doses = prix unitaire */
const price = (p: Px, wDiv: string, wRes: string): SceneFn => (a, t0) => ({
  kind: 'price', price: p.now, doses: p.n, divLabel: p.div, unitLabel: p.per, priceAt: t0, dividerAt: a(wDiv), resultAt: a(wRes)});
/** retarde le début d'une scène (laisse le plan précédent affiché plus longtemps) */
const late = (scene: SceneFn, w: string): SceneFn => (a, t0) => {
  const s = scene(a, t0) as Record<string, unknown> & {keywords?: {at: number}[]; rows?: {at?: number}[]; at?: number};
  const from = a(w) - 0.08, min = (x: number) => Math.max(x, from + 0.05);
  return {...s, from, ...(s.at !== undefined ? {at: min(s.at)} : {}),
    ...(s.keywords ? {keywords: s.keywords.map((k) => ({...k, at: min(k.at)}))} : {}),
    ...(s.rows ? {rows: s.rows.map((r) => ({...r, ...(r.at !== undefined ? {at: min(r.at)} : {})}))} : {})};
};
/** accroche « prix choc » : le prix unitaire est à l'écran dès l'image 0 */
const priceHook = (p: Px, line2: string, size = 190): SceneFn => hook(`${p.unit}\n${line2}`, size);
const ill = (scene: SceneFn, kind: 'shaker' | 'bowl' | 'capsules' | 'glass'): SceneFn => (a, t0) => ({...scene(a, t0), illustration: kind});

/* ------------------------------------------------------------------ produits */
export const PRODUCTS = {
  bio: {accent: '#E6157F', productImage: 'videos/biotine-aldous/produit.png', productScale: 0.82,
    priceTag: {text: '21,97 € · 120 GUMMIES', sub: `${PRIX.bio.unit} PAR JOUR · 4 MOIS`}},
  mg: {accent: '#3F7DF0', productImage: 'videos/magnesium-biovigo/produit.png', productScale: 0.86,
    priceTag: {text: tag(PRIX.mg), sub: `90 GÉLULES · ${PRIX.mg.unit} LA GÉLULE`}},
  org: {accent: '#7BC043', productImage: 'videos/origan-vivonu/produit.png', productScale: 0.86,
    priceTag: {text: '14,16 € · 300 CAPSULES', sub: `${PRIX.org.unit} PAR JOUR · 5 MOIS`}},
  zapc: {accent: '#F0465A', productImage: 'videos/zap-cerise-noire-duo/produit.png', productScale: 0.84,
    priceTag: {text: tag(PRIX.zapc), sub: `36 SACHETS · ${PRIX.zapc.unit} LE SACHET`}},
  cre: {accent: '#F7D417', productImage: 'videos/creatine-ostrovit-citron/produit.png',
    priceTag: {text: tag(PRIX.cre), sub: '100 DOSES · CRÉATINE 300 G'}},
  riz: {accent: '#A65CE8', productImage: 'videos/riz-masse/produit.png', productScale: 0.9,
    priceTag: {text: tag(PRIX.riz), sub: `66 DOSES · ${PRIX.riz.unit} LA DOSE`}},
  lh: {accent: '#F95259', productImage: 'videos/lashile-fleurs/produit.png',
    priceTag: {text: '24,90 € · 60 GUMMIES', sub: 'BIOTINE · B6 · PRÊLE'}},
} as const;
export type ProductKey = keyof typeof PRODUCTS;

const CTA_SAY = '[shouting] touche le panier orange pour voir le prix du moment !';
const CTA_GARDE = '[shouting] touche le panier orange, et garde cette vidéo pour tes cadeaux !';
/** fiches relevées le 11/12 : livraison estimée 15–21 déc. (biotine, magnésium, origan uniquement) */
const CTA_NOEL = "[shouting] commande maintenant pour l'avoir avant Noël, touche le panier orange !";
const CTA_VITE = "[shouting] n'attends pas la dernière minute, touche le panier orange pour voir le prix du moment !";
const WARN_COMP = "Complément alimentaire. Ne remplace pas une alimentation variée et équilibrée.\nVoir précautions d'emploi sur l'emballage.";
const WARN_CAF = WARN_CAFEINE;
const C_PRIX = (warn?: string) => cta([['PRIX DU MOMENT 👉', 'panier']], warn);
const C_GARDE = (warn?: string) => cta([['GARDE CETTE VIDÉO 📌', 'garde']], warn);
const C_NOEL = (warn?: string) => cta([['COMMANDE AVANT NOËL 🎄', 'commande']], warn);
const C_VITE = (warn?: string) => cta([["N'ATTENDS PAS ⏰", 'attends'], ['PRIX DU MOMENT 👉', 'panier']], warn);

/* ------------------------------------------------------------------ format « problème d'abord » */
const prob = (titles: [string, number, string?][], vigs: [VignetteKind, string?][]): SceneFn => (a) => ({kind: 'hook', from: 0,
  keywords: titles.map(([t, size, w], i) => T1(t, i && w ? a(w) : 0, {size})),
  vignettes: vigs.map(([kind, w], i) => ({kind, at: i && w ? a(w) : 0}))});

/* ------------------------------------------------------------------ biotine Aldous (allégations UE au mot près) */
const BIO_CLAIM = big('LA BIOTINE ET LE ZINC CONTRIBUENT\nAU MAINTIEN DE CHEVEUX NORMAUX', 90);
const BIO_CLAIM_SAY = '[serious] la biotine et le zinc contribuent au maintien de cheveux normaux,';
const BIO_TRIO = big("LE ZINC CONTRIBUE AU MAINTIEN\nDE CHEVEUX, D'ONGLES\nET D'UNE PEAU NORMAUX", 90);
const BIO_TRIO_SAY = "[serious] et le zinc contribue au maintien de cheveux, d'ongles et d'une peau normaux,";
const BIO_CUT = (w1 = 'biotine', w2 = 'zinc', w3 = 'douze') => cut([['BIOTINE 10 000 µG', 'par gomme', w1], ['+ ZINC · SÉLÉNIUM', undefined, w2],
  ['12 VITAMINES & MINÉRAUX', undefined, w3]], 'lid');
const BIO_AVIS = (wR = 'virgule', wS = 'vingt') => avis(4.7, 1800, 20700, wR, wS);
const BIO_MAIN = 'videos/photos/aldous-main.jpg';
const BIO_GUM = 'videos/photos/aldous-gummies.jpg';

/* ------------------------------------------------------------------ magnésium Biovigo (pas de sommeil / crampes / immunité) */
const MG_CLAIM: SceneFn = (a, t0) => ({kind: 'benefit', keywords: [
  ST('LE MAGNÉSIUM CONTRIBUE', t0, 250, {size: 95}),
  ST('À RÉDUIRE LA FATIGUE ⚡', a('fatigue'), 380, {size: 115, color: 'accent'}),
  ST('ET AU FONCTIONNEMENT NORMAL\nDU SYSTÈME MUSCULAIRE', a('fonctionnement'), 540, {size: 85})]});
const MG_CLAIM_SAY = '[serious] le magnésium contribue à réduire la fatigue, et au fonctionnement normal du système musculaire,';
const MG_CUT = (w1 = 'mille', w2 = 'huit', w3 = 'vegan') => cut([['1000 MG', "mention de l'étiquette", w1], ['8 EN 1', 'absorption premium · selon la marque', w2],
  ['VEGAN 🌱', undefined, w3]], 'lid');
const MG_AVIS = (wR = 'virgule', wS = 'mille') => avis(4.6, 250, 4682, wR, wS);

/* ------------------------------------------------------------------ ZAP cerise noire */
const ZCCMP = (w1: string, w2: string) => cmp('CAFÉINE PAR DOSE', [['ZAP cerise (1 sachet)', 100, '100 MG', true, w1], ['Expresso (repère EFSA)', 80, '≈ 80 MG', false, w2]]);
const ZING = (w3?: string) => cut([['L-THÉANINE', undefined, 'elle-théanine'], ['VITAMINES B', undefined, 'vitamines'],
  ...(w3 ? [['FABRIQUÉ EN SUÈDE', undefined, w3] as [string, string | undefined, string]] : [])]);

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

/* ------------------------------------------------------------------ crème de riz (aliment : pas de promesse de muscle) */
const RAVIS = (wR = 'virgule', wS = 'neuf') => avis(4.5, 746, 8959, wR, wS);
const RGLU = (w1 = 'vingt-trois', w2 = 'zéro') => cut([['23 G DE GLUCIDES', 'par dose', w1], ['0 G DE SUCRES', undefined, w2]], 'lid');
const RRECETTE = cut([['50 G DE CRÈME DE RIZ', undefined, 'cinquante'], ['+ 30 G DE WHEY', undefined, 'trente'], ['+ 200 ML DE LAIT', undefined, 'deux']], 'lid');

/* ------------------------------------------------------------------ Lashilé Good Hair */
const LH_CUT = (w1 = 'biotine') => cut([['BIOTINE', undefined, w1], ['VITAMINE B6', undefined, 'B6'], ['PRÊLE · ZINC', undefined, 'prêle']], 'lid');
const LH_CLAIM = big('LA BIOTINE ET LE ZINC CONTRIBUENT\nAU MAINTIEN DE CHEVEUX NORMAUX', 90);
const LH_AVIS = (wR = 'virgule', wS = 'deux') => avis(4.6, 229, 2684, wR, wS);
const LH_N1 = big('N°1 DES VENTES\nEN FRANCE', 170, {}, SELON('selon', 620, 'selon la marque · visuel de la fiche'));
const LH_PRELE = big('PRÊLE : CROISSANCE\n& RENFORCEMENT\nDES CHEVEUX', 150, {}, SELON('selon', 580, 'selon la marque · fiche produit'));
const LH_ETUDE = (w1: string, w2: string) => cmp('ÉTUDE DE LA MARQUE · 84 JOURS', [
  ['Longueur : amélioration constatée', 97, '97 %', true, w1], ['Fortification : amélioration constatée', 90, '90 %', true, w2]]);
const LH_FOURCHES = (w1: string) => cmp('ÉTUDE DE LA MARQUE · 84 JOURS', [['Fourches (constaté chez 90 % des utilisatrices)', 37, '-37 %', true, w1]]);

/* ------------------------------------------------------------------ huile d'origan VivoNu (AUCUNE allégation : faits seulement) */
const ORG_CUT = (w1 = 'origan', w2 = 'nigelle', w3?: string) => cut([["EXTRAIT D'ORIGAN", '20:1', w1],
  ['+ HUILE DE NIGELLE', 'graine noire', w2], ...(w3 ? [['300 CAPSULES MOLLES', undefined, w3] as [string, string | undefined, string]] : [])], 'lid');
const ORG_AVIS = (wR = 'virgule', wS = 'quatorze', wRank = 'quatrième') => avis(4.2, 1300, 14300, wR, wS, ['4E AU CLASSEMENT DES VENTES', wRank]);
/** CTA lancé 0,45 s avant son 1er mot : après « ventes », 0,27 s quasi figé (og-ouatte, audit LIMITE) */
const early = (sc: SceneFn, d = 0.45): SceneFn => (a, t0) => ({...sc(a, t0), from: t0 - d});
const ORG_FREE = three([['SANS GLUTEN', 'gluten', 150], ['SANS PRODUITS LAITIERS', 'laitiers', 105], ['SANS OGM', 'OGM', 160]]);

const RIZ3 = three([['SAVEUR BISCUIT 🍪', 'biscuit', 130], ['VEGAN 🌱', 'vegan', 160], ['SANS GLUTEN', 'gluten', 150]]);
const ORG_AV = (wR = 'virgule', wS = 'quatorze') => avis(4.2, 1300, 14300, wR, wS);

export const SPECS: Record<string, {p: ProductKey; jacket: number; blocks: Block[]}> = {
  /* ============================== BIOTINE ALDOUS ×5 */
  'ub-pharma': {p: 'bio', jacket: 0, blocks: [
    B('[shouting] Tu claques trente balles par mois en sérums, masques, huiles, et ta salle de bain ressemble à une pharmacie ?!',
      prob([['30 € PAR MOIS\nEN SÉRUMS ?! 💸', 160], ['TA SALLE DE BAIN\n= PHARMACIE 😵', 140, 'pharmacie']], [['wallet'], ['hairbrush', 'pharmacie']])),
    B('[mischievously] prends ça, la biotine Aldous, en gummies goût cerise,', two('BIOTINE ALDOUS', 'GOÛT CERISE 🍒', 'cerise', 160, 150)),
    B('[amazed] cent vingt gummies, une par jour, tu divises, et voilà,', price(PRIX.bio, 'divises', 'voilà')),
    B(BIO_CLAIM_SAY, BIO_CLAIM),
    B('[excited] quatre virgule sept étoiles, plus de vingt mille vendus,', BIO_AVIS()),
    B(CTA_VITE, early(C_VITE(WARN_COMP))),
  ]},
  'ub-soeur': {p: 'bio', jacket: 1, blocks: [
    B('[excited] Tu sais pas quoi offrir à ta sœur ? Moi je sais, et ça coûte moins de vingt-deux balles,',
      hook2('QUOI OFFRIR\nÀ TA SŒUR ? 🎁', 160, 'MOINS DE 22 € 😳', 'vingt-deux', 170)),
    B('[mischievously] la boîte en métal de biotine Aldous, cent vingt gummies goût cerise,', two('BOÎTE EN MÉTAL ✨', '120 GUMMIES 🍒', 'cent', 160, 150)),
    B('[enthusiastic] biotine, zinc, sélénium, douze vitamines et minéraux en tout,', BIO_CUT()),
    B(BIO_TRIO_SAY, BIO_TRIO),
    B('[amazed] et ça fait dix-huit centimes par jour, pendant quatre mois,', big('0,18 € PAR JOUR\nPENDANT 4 MOIS ⏳', 140)),
    B(CTA_GARDE, C_GARDE(WARN_COMP)),
  ]},
  'ub-wtf': {p: 'bio', jacket: 2, blocks: [
    B('[shouting] Ouatte-de-fuck, dix-huit centimes par jour pour tes cheveux ?! Qui a validé ce prix ?!',
      hook2('0,18 €\nPAR JOUR ?! 😳', 190, 'QUI A VALIDÉ\nCE PRIX ?! 🤯', 'validé', 160)),
    B('[excited] la biotine Aldous, une gomme cerise par jour,', photo(BIO_MAIN, 'UNE GOMME PAR JOUR', 'gomme', 'GOÛT CERISE 🍒', 'cerise')),
    B('[amazed] cent vingt gommes, cent vingt jours, tu divises, et voilà,', price(PRIX.bio, 'divises', 'voilà')),
    B(BIO_CLAIM_SAY, BIO_CLAIM),
    B('[excited] plus de vingt mille vendues, quatre virgule sept étoiles,', BIO_AVIS('virgule', 'vingt')),
    B(CTA_SAY, early(C_PRIX(WARN_COMP))),
  ]},
  'ub-pov': {p: 'bio', jacket: 0, blocks: [
    B('[sarcastic] POV, ta meuf a déjà tout, sauf un cadeau qui lui sert vraiment,',
      hook2('POV : TA MEUF\nA DÉJÀ TOUT 🙄', 160, 'SAUF ÇA 👀', 'sauf', 190)),
    B('[mischievously] la biotine Aldous en gummies, goût cerise, vegan,', three([['BIOTINE ALDOUS', 'biotine', 140], ['GOÛT CERISE 🍒', 'cerise', 150], ['VEGAN 🌱', 'vegan', 170]])),
    B(BIO_CLAIM_SAY, BIO_CLAIM),
    B('[amazed] cent vingt gummies, ça fait quatre mois,', big('120 GUMMIES\n= 4 MOIS ⏳', 170)),
    B('[excited] et plus de vingt mille vendus sur TikTok Shop,', big('+ DE 20 000\nVENDUS 🔥', 170)),
    B(CTA_GARDE, C_GARDE(WARN_COMP)),
  ]},
  'ub-cadeau': {p: 'bio', jacket: 1, blocks: [
    B("[excited] Idée cadeau de Noël à moins de vingt-deux balles, et elle va vraiment s'en servir,",
      hook2('IDÉE CADEAU\nÀ MOINS DE 22 € 🎁', 150, "ELLE VA S'EN\nSERVIR 👀", 'servir', 160)),
    B('[mischievously] la biotine Aldous, en gummies goût cerise,', photo(BIO_GUM, 'BIOTINE ALDOUS', 'biotine', 'GOÛT CERISE 🍒', 'cerise')),
    B('[enthusiastic] biotine, zinc, sélénium, douze vitamines et minéraux,', BIO_CUT()),
    B(BIO_CLAIM_SAY, BIO_CLAIM),
    B('[amazed] cent vingt gummies, tu divises, et voilà,', price(PRIX.bio, 'divises', 'voilà')),
    B(CTA_VITE, C_VITE(WARN_COMP)),
  ]},

  /* ============================== MAGNÉSIUM BIOVIGO ×5 */
  'um-barre': {p: 'mg', jacket: 2, blocks: [
    B('[shouting] Putain, seize heures, coup de barre de malade, et tu bâilles devant ton écran ?!',
      prob([['COUP DE BARRE\nDE 16 H ?! 😵', 160], ['TU BÂILLES\nDEVANT TON ÉCRAN 😴', 140, 'bâilles']], [['tired']])),
    B('[mischievously] prends ça, le magnésium Biovigo,', two('MAGNÉSIUM', 'BIOVIGO', 'Biovigo', 190, 170)),
    B(MG_CLAIM_SAY, MG_CLAIM),
    B('[enthusiastic] mille milligrammes, huit en un, vegan,', MG_CUT()),
    B('[amazed] et la gélule coûte treize centimes,', big('0,13 €\nLA GÉLULE 😳', 200)),
    B(CTA_VITE, C_VITE(WARN_COMP)),
  ]},
  'um-daron': {p: 'mg', jacket: 0, blocks: [
    B('[excited] Ton daron est toujours crevé après le taf ? Le cadeau à moins de quinze balles, c\'est ça,',
      hook2('TON DARON\nTOUJOURS CREVÉ ? 😩', 160, 'MOINS DE 15 € 🎁', 'quinze', 170)),
    B('[mischievously] le magnésium Biovigo, quatre-vingt-dix gélules vegan,', two('MAGNÉSIUM BIOVIGO', '90 GÉLULES 🌱', 'quatre-vingt-dix', 140, 160)),
    B(MG_CLAIM_SAY, MG_CLAIM),
    B('[excited] et en ce moment il est en promo, regarde,', deal(PRIX.mg)),
    B('[enthusiastic] quatre virgule six étoiles, plus de quatre mille vendus,', MG_AVIS()),
    B(CTA_GARDE, early(C_GARDE(WARN_COMP))),
  ]},
  'um-wtf': {p: 'mg', jacket: 1, blocks: [
    B('[shouting] Ouatte-de-fuck, treize centimes la gélule de magnésium ?! Attends, regarde ça,',
      hook2('0,13 €\nLA GÉLULE ?! 😳', 190, 'ATTENDS,\nREGARDE 👀', 'regarde', 180)),
    B('[excited] le magnésium Biovigo, mille milligrammes, huit en un, vegan,', MG_CUT()),
    B('[amazed] et en plus il est en promo,', deal(PRIX.mg)),
    B(MG_CLAIM_SAY, MG_CLAIM),
    B('[enthusiastic] quatre virgule six étoiles, plus de quatre mille vendus,', MG_AVIS()),
    B(CTA_SAY, early(C_PRIX(WARN_COMP))),
  ]},
  'um-pote': {p: 'mg', jacket: 2, blocks: [
    B('[sarcastic] Ton pote de salle arrive déjà cramé à chaque séance ? Le cadeau parfait, c\'est ça,',
      hook2('TON POTE\nDÉJÀ CRAMÉ ? 🥱', 170, 'LE CADEAU\nPARFAIT 🎁', 'cadeau', 180)),
    B('[mischievously] le magnésium Biovigo, quatre-vingt-dix gélules,', two('MAGNÉSIUM BIOVIGO', '90 GÉLULES', 'quatre-vingt-dix', 140, 170)),
    B(MG_CLAIM_SAY, MG_CLAIM),
    B('[enthusiastic] mille milligrammes, huit en un, vegan,', MG_CUT()),
    B('[amazed] et en promo en ce moment,', deal(PRIX.mg)),
    B(CTA_VITE, C_VITE(WARN_COMP)),
  ]},
  'um-cafe': {p: 'mg', jacket: 0, blocks: [
    B("[sarcastic] Ton quatrième café avant midi, et t'es toujours une larve ?!",
      prob([['4E CAFÉ\nAVANT MIDI ?! ☕', 170], ["T'ES TOUJOURS\nUNE LARVE 🐛", 160, 'larve']], [['coffee'], ['tired', 'larve']])),
    B('[mischievously] prends ça, le magnésium Biovigo,', two('MAGNÉSIUM', 'BIOVIGO', 'Biovigo', 190, 170)),
    B(MG_CLAIM_SAY, MG_CLAIM),
    B('[amazed] quatre-vingt-dix gélules, treize centimes la gélule,', big('0,13 €\nLA GÉLULE 😳', 200)),
    B('[enthusiastic] quatre virgule six étoiles, plus de quatre mille vendus,', MG_AVIS()),
    B(CTA_GARDE, early(C_GARDE(WARN_COMP))),
  ]},

  /* ============================== HUILE D'ORIGAN VIVONU ×5 (faits seulement) */
  'uo-wtf': {p: 'org', jacket: 1, blocks: [
    B('[shouting] Ouatte-de-fuck, neuf centimes par jour, pendant cinq mois ?!',
      hook2('9 CENTIMES\nPAR JOUR ?! 😳', 170, 'PENDANT\n5 MOIS ⏳', 'cinq', 190)),
    B("[excited] l'huile d'origan VivoNu, trois cents capsules, deux par jour,", two("HUILE D'ORIGAN", '300 CAPSULES', 'trois', 160, 180)),
    B('[amazed] ça fait cent cinquante jours, tu divises, et voilà,', price(PRIX.org, 'divises', 'voilà')),
    B("[enthusiastic] extrait d'origan vingt pour un, plus huile de nigelle,", ORG_CUT('origan', 'nigelle')),
    B('[excited] quatre virgule deux étoiles, plus de quatorze mille vendus,', ORG_AV()),
    B(CTA_VITE, early(C_VITE(WARN_COMP))),
  ]},
  'uo-mere': {p: 'org', jacket: 2, blocks: [
    B("[excited] Ta mère met de l'origan partout dans sa cuisine ? Le cadeau à moins de quinze balles, c'est ça,",
      hook2("TA MÈRE MET DE\nL'ORIGAN PARTOUT ? 🌿", 130, 'MOINS DE 15 € 🎁', 'quinze', 170)),
    B("[mischievously] l'huile d'origan VivoNu, en capsules, avec de l'huile de nigelle,", ORG_CUT('VivoNu', 'nigelle')),
    B('[enthusiastic] sans gluten, sans produits laitiers, sans OGM,', ORG_FREE),
    B('[amazed] trois cents capsules, neuf centimes par jour,', big('0,09 €\nPAR JOUR 😳', 200)),
    B(CTA_GARDE, C_GARDE(WARN_COMP)),
  ]},
  'uo-pov': {p: 'org', jacket: 0, blocks: [
    B('[sarcastic] POV, ton oncle a déjà toutes les tisanes du monde, et tu sais plus quoi lui offrir,',
      hook2('POV : TON ONCLE\nA DÉJÀ TOUT 🙄', 150, 'OFFRE-LUI ÇA 🎁', 'offrir', 180)),
    B("[excited] l'huile d'origan VivoNu, extrait d'origan, huile de nigelle, trois cents capsules molles,", ORG_CUT('extrait', 'nigelle', 'trois')),
    B('[amazed] cent cinquante jours, tu divises, et voilà,', price(PRIX.org, 'divises', 'voilà')),
    B('[enthusiastic] quatre virgule deux étoiles, plus de quatorze mille vendus,', ORG_AV()),
    B(CTA_SAY, early(C_PRIX(WARN_COMP))),
  ]},
  'uo-bras': {p: 'org', jacket: 1, blocks: [
    B('[sarcastic] Tes compléments te coûtent trente balles par mois, et ton compte en banque pleure ?!',
      prob([['30 € PAR MOIS\nEN COMPLÉMENTS ?! 💸', 140], ['TON COMPTE\nPLEURE 😭', 180, 'compte']], [['wallet']])),
    B("[mischievously] regarde, l'huile d'origan VivoNu,", big("HUILE D'ORIGAN\nVIVONU 🌿", 160)),
    B('[amazed] trois cents capsules, cent cinquante jours, tu divises, et voilà,', price(PRIX.org, 'divises', 'voilà')),
    B("[enthusiastic] extrait d'origan, et huile de nigelle,", ORG_CUT('extrait', 'nigelle')),
    B('[excited] plus de quatorze mille vendus,', big('+ DE 14 000\nVENDUS 🔥', 170)),
    B(CTA_VITE, C_VITE(WARN_COMP)),
  ]},
  'uo-secret': {p: 'org', jacket: 2, blocks: [
    B("[whispers] Le bon plan de Noël que je m'attendais pas à trouver sur TikTok Shop,",
      hook2('LE BON PLAN\nDE NOËL 🤫', 180, "JE M'Y ATTENDAIS\nPAS 😳", 'attendais', 150)),
    B("[excited] l'huile d'origan VivoNu, avec de l'huile de nigelle,", two("HUILE D'ORIGAN", '+ NIGELLE 🌿', 'nigelle', 160, 170)),
    B('[amazed] quatorze balles, trois cents capsules, neuf centimes par jour,', big('14,16 € =\n300 CAPSULES 😳', 160)),
    B('[enthusiastic] sans gluten, sans produits laitiers, sans OGM,', ORG_FREE),
    B('[excited] quatre virgule deux étoiles, plus de quatorze mille vendus,', ORG_AV()),
    B(CTA_GARDE, early(C_GARDE(WARN_COMP))),
  ]},

  /* ============================== CRÉATINE OSTROVIT CITRON ×5 */
  'uc-rep': {p: 'cre', jacket: 0, blocks: [
    B('[shouting] Putain frérot, à la huitième rep tu lâches tout, et la barre te retombe dessus ?!',
      prob([['À LA 8E REP\nTU LÂCHES ?! 😩', 170], ['LA BARRE\nRETOMBE 💀', 190, 'barre']], [['rep']])),
    B('[mischievously] prends ça, la créatine OstroVit, goût citron,', two('CRÉATINE OSTROVIT', 'GOÛT CITRON 🍋', 'citron', 140, 160)),
    B(ALLEG_SAY, ALLEG),
    B('[excited] en promo en ce moment,', deal(PRIX.cre)),
    B('[amazed] cent doses, tu divises, même pas cinq centimes,', price(PRIX.cre, 'divises', 'cinq')),
    B(CTA_VITE, C_VITE(WARN_CRE)),
  ]},
  'uc-frere': {p: 'cre', jacket: 1, blocks: [
    B('[excited] Le cadeau de Noël de ton frère qui vit à la salle, à moins de cinq balles ?!',
      hook2('LE CADEAU DE\nTON FRÈRE 🎁', 170, 'MOINS DE 5 € ?! 😳', 'cinq', 170)),
    B('[mischievously] la créatine OstroVit, cent doses, cinq goûts au choix,', FLAV('goûts')),
    B(ALLEG_SAY, ALLEG),
    B('[amazed] cinq centimes la dose, contre vingt-trois centimes en moyenne,', CMPAVG('cinq', 'vingt-trois')),
    B(CTA_GARDE, C_GARDE(WARN_CRE)),
  ]},
  'uc-wtf': {p: 'cre', jacket: 2, blocks: [
    B('[shouting] Ouatte-de-fuck, cinq centimes la dose de créatine ?! Qui a validé ce prix ?!',
      hook2('0,05 €\nLA DOSE ?! 😳', 190, 'QUI A VALIDÉ\nCE PRIX ?! 🤯', 'validé', 160)),
    B('[excited] OstroVit, trois cents grammes, cent doses,', two('OSTROVIT 300 G', '100 DOSES', 'cent', 160, 190)),
    B('[amazed] cinq centimes ici, vingt-trois centimes en moyenne ailleurs,', CMPAVG('cinq', 'vingt-trois')),
    B(ALLEG_SAY, ALLEG),
    B('[enthusiastic] et cinq goûts au choix,', FLAV('goûts')),
    B(CTA_SAY, C_PRIX(WARN_CRE)),
  ]},
  'uc-pov': {p: 'cre', jacket: 0, blocks: [
    B("[sarcastic] POV, ton mec passe plus de temps à la salle qu'avec toi, offre-lui ça,",
      hook2('POV : TON MEC\nVIT À LA SALLE 🏋️', 150, 'OFFRE-LUI ÇA 🎁', 'offre-lui', 180)),
    B('[mischievously] la créatine OstroVit, goût citron, cent doses,', three([['CRÉATINE OSTROVIT', 'créatine', 130], ['GOÛT CITRON 🍋', 'citron', 160], ['100 DOSES', 'doses', 180]])),
    B(ALLEG_SAY, ALLEG),
    B('[amazed] tu divises, même pas cinq centimes la dose,', price(PRIX.cre, 'divises', 'cinq')),
    B(CTA_GARDE, C_GARDE(WARN_CRE)),
  ]},
  'uc-sprint': {p: 'cre', jacket: 1, blocks: [
    B("[sarcastic] Au troisième sprint du fractionné, t'as déjà les jambes en coton ?!",
      prob([['3E SPRINT ET\nDÉJÀ MORT ?! 💀', 170], ['JAMBES\nEN COTON 🥴', 190, 'jambes']], [['tired'], ['rep', 'jambes']])),
    B('[mischievously] prends ça, la créatine OstroVit,', big('CRÉATINE\nOSTROVIT 🍋', 190)),
    B(ALLEG_SAY, ALLEG),
    B('[excited] cent doses, cinq goûts au choix,', FLAV('goûts')),
    B('[amazed] et en promo en ce moment,', deal(PRIX.cre)),
    B(CTA_VITE, C_VITE(WARN_CRE)),
  ]},

  /* ============================== CRÈME DE RIZ NUTRIMEA ×5 (aliment : pas de promesse de muscle) */
  'ur-avoine': {p: 'riz', jacket: 2, blocks: [
    B("[shouting] Frérot, tes flocons d'avoine ont un goût de carton mouillé, et tu les avales en pleurant ?!",
      prob([['TON AVOINE\nGOÛT CARTON ?! 🤢', 160], ['TU PLEURES\nEN MANGEANT 😭', 170, 'pleurant']], [['oats']])),
    B('[mischievously] prends ça, la crème de riz Nutrimea, saveur biscuit,', two('CRÈME DE RIZ', 'SAVEUR BISCUIT 🍪', 'biscuit', 170, 150)),
    B('[enthusiastic] vingt-trois grammes de glucides par dose, zéro gramme de sucres,', RGLU()),
    B('[amazed] deux kilos, soixante-six doses, quarante-sept centimes la dose,', big('0,47 €\nLA DOSE 😳', 200)),
    B('[excited] et en promo en ce moment,', deal(PRIX.riz)),
    B(CTA_VITE, C_VITE()),
  ]},
  'ur-coloc': {p: 'riz', jacket: 0, blocks: [
    B("[mischievously] Ton coloc en prise de masse mange du riz blanc à chaque repas ? Le cadeau, c'est ça,",
      hook2('TON COLOC EN\nPRISE DE MASSE 🍚', 140, "LE CADEAU,\nC'EST ÇA 🎁", 'cadeau', 170)),
    B('[excited] deux kilos de crème de riz Nutrimea, saveur biscuit,', two('2 KG 😳', 'SAVEUR BISCUIT 🍪', 'biscuit', 200, 150)),
    B('[enthusiastic] cinquante grammes, trente grammes de whey, deux cents millilitres de lait,', RRECETTE),
    B('[amazed] soixante-six doses, quarante-sept centimes la dose,', big('0,47 €\nLA DOSE 😳', 200)),
    B(CTA_GARDE, C_GARDE()),
  ]},
  'ur-wtf': {p: 'riz', jacket: 1, blocks: [
    B('[shouting] Ouatte-de-fuck, deux kilos de crème de riz à moins de trente et un balles ?!',
      hook2('2 KILOS ?! 😳', 200, 'MOINS DE 31 € 🤯', 'trente', 170)),
    B('[excited] la crème de riz Nutrimea, en promo,', deal(PRIX.riz)),
    B('[amazed] soixante-six doses, tu divises, quarante-sept centimes,', price(PRIX.riz, 'divises', 'quarante-sept')),
    B('[enthusiastic] saveur biscuit, vegan, sans gluten,', RIZ3),
    B('[excited] quatre virgule cinq étoiles, presque neuf mille vendus,', RAVIS()),
    B(CTA_SAY, early(C_PRIX())),
  ]},
  'ur-pov': {p: 'riz', jacket: 2, blocks: [
    B('[sarcastic] POV, t\'en as marre de ton bol de riz blanc avant la séance,',
      hook2('POV : MARRE DE\nTON RIZ BLANC 🍚', 150, 'AVANT LA SÉANCE 🏋️', 'séance', 160)),
    B('[mischievously] passe à la crème de riz Nutrimea, saveur biscuit,', ill(two('CRÈME DE RIZ', 'SAVEUR BISCUIT 🍪', 'biscuit', 170, 150), 'bowl')),
    B('[enthusiastic] vingt-trois grammes de glucides par dose, zéro gramme de sucres,', RGLU()),
    B('[amazed] deux kilos, soixante-six doses,', two('2 KG', '66 DOSES', 'soixante-six', 200, 170)),
    B('[excited] quatre virgule cinq étoiles, presque neuf mille vendus,', RAVIS()),
    B(CTA_GARDE, early(C_GARDE())),
  ]},
  'ur-secret': {p: 'riz', jacket: 0, blocks: [
    B('[whispers] Le secret le mieux gardé des mecs de la salle, je te le donne,',
      hook2('LE SECRET\nLE MIEUX GARDÉ 🤫', 170, 'DE LA SALLE 🏋️', 'salle', 190)),
    B('[mischievously] la crème de riz Nutrimea, saveur biscuit,', ill(two('CRÈME DE RIZ', 'SAVEUR BISCUIT 🍪', 'biscuit', 170, 150), 'bowl')),
    B('[enthusiastic] zéro gramme de sucres, vegan, sans gluten,', three([['0 G DE SUCRES', 'zéro', 150], ['VEGAN 🌱', 'vegan', 170], ['SANS GLUTEN', 'gluten', 160]])),
    B('[amazed] soixante-six doses, tu divises, quarante-sept centimes,', price(PRIX.riz, 'divises', 'quarante-sept')),
    B(CTA_VITE, C_VITE()),
  ]},
};
