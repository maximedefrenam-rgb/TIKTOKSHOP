/**
 * Lot 20 (16/12) — 40 vidéos STYLE TURBO : crème de riz Nutrimea ×8, créatine Creapure Nutrimea (rouge) ×8,
 * Philips OneBlade 360 ×8, biotine Aldous ×8, magnésium Biovigo ×8. 13 au format « problème d'abord », le reste brochure Noël
 * (urgence / POV / budget / curiosité, angle « à offrir à … »). Allégations UE au mot près. OneBlade : aucun prix à l'écran,
 * aucune promesse sur la peau (« protection de la peau pour les zones sensibles » = mot de la fiche, attribué à la marque),
 * fonctions de l'appli « selon la marque ». Pas de « avant Noël » (délais non revérifiés) : « n'attends pas la dernière minute »,
 * « prix du moment », « garde cette vidéo ». « Retours prolongés jusqu'au 31/01 » = fiches Aldous et Biovigo du 11/12.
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

/* ------------------------------------------------------------------ scènes génériques */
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
const SELON = (w: string, y = 640, who = 'selon la marque') => (a: Anchor) => [SM(who, a(w), y)];
const photo = (image: string, t1: string, w1: string, t2?: string, w2?: string): SceneFn => (a) => ({kind: 'photo', image, keywords: [
  kw(t1, a(w1), {y: 250, size: 110, color: 'accent', stack: true}), ...(t2 && w2 ? [kw(t2, a(w2), {y: 365, size: 85, stack: true})] : [])]});
const ill = (scene: SceneFn, kind: 'shaker' | 'bowl' | 'capsules' | 'glass'): SceneFn => (a, t0) => ({...scene(a, t0), illustration: kind});
/** CTA lancé 0,45 s avant son 1er mot (évite un temps quasi figé après la dernière phrase) */
const early = (sc: SceneFn, d = 0.45): SceneFn => (a, t0) => ({...sc(a, t0), from: t0 - d});

/* ------------------------------------------------------------------ PRIX (écran seulement — derniers prix des fiches) */
type Px = {old: number; now: number; pct: string; unit: string; n: number; per: string; div: string};
export const PRIX: Record<'bio' | 'mg' | 'crea' | 'riz', Px> = {
  bio: {old: 21.97, now: 21.97, pct: '', unit: '0,18 €', n: 120, per: 'PAR JOUR', div: 'JOURS'},
  mg: {old: 12.56, now: 12.1, pct: '-4 %', unit: '0,13 €', n: 90, per: 'LA GÉLULE', div: 'GÉLULES'},
  crea: {old: 40.9, now: 35.91, pct: '-12 %', unit: '0,22 €', n: 166, per: 'LA DOSE', div: 'DOSES'},
  riz: {old: 35.06, now: 30.9, pct: '-12 %', unit: '0,47 €', n: 66, per: 'LA DOSE', div: 'DOSES'},
};
const eur = (x: number) => x.toFixed(2).replace('.', ',') + ' €';
const tag = (p: Px) => `${eur(p.now)} · ${p.pct}`;
const deal = (p: Px, extra: (a: Anchor) => K[] = () => []): SceneFn => (a, t0) => ({
  kind: 'deal', badge: 'PROMO', oldPrice: p.old, newPrice: p.now, discount: p.pct, badgeAt: t0, strikeAt: t0 + 0.3, newAt: t0 + 0.6, keywords: extra(a)});
const price = (p: Px, wDiv: string, wRes: string): SceneFn => (a, t0) => ({
  kind: 'price', price: p.now, doses: p.n, divLabel: p.div, unitLabel: p.per, priceAt: t0, dividerAt: a(wDiv), resultAt: a(wRes)});

/* ------------------------------------------------------------------ produits */
export const PRODUCTS = {
  bio: {accent: '#E6157F', productImage: 'videos/biotine-aldous/produit.png', productScale: 0.82,
    priceTag: {text: '21,97 € · 120 GUMMIES', sub: `${PRIX.bio.unit} PAR JOUR · 4 MOIS`}},
  mg: {accent: '#3F7DF0', productImage: 'videos/magnesium-biovigo/produit.png', productScale: 0.86,
    priceTag: {text: tag(PRIX.mg), sub: `90 GÉLULES · ${PRIX.mg.unit} LA GÉLULE`}},
  crea: {accent: '#E8323C', productImage: 'videos/creapure-nutrimea/produit.png', productScale: 0.9,
    priceTag: {text: tag(PRIX.crea), sub: '500 G · LIVRAISON GRATUITE'}},
  riz: {accent: '#A65CE8', productImage: 'videos/riz-masse/produit.png', productScale: 0.9,
    priceTag: {text: tag(PRIX.riz), sub: `66 DOSES · ${PRIX.riz.unit} LA DOSE`}},
  ob: {accent: '#C8E000', productImage: 'videos/ob-ouatte/produit.png', productScale: 0.85,
    priceTag: {text: 'VISAGE + CORPS', sub: 'PHILIPS ONEBLADE 360 · APPLI'}},
} as const;
export type ProductKey = keyof typeof PRODUCTS;

const CTA_SAY = '[shouting] touche le panier orange pour voir le prix du moment !';
const CTA_GARDE = '[shouting] touche le panier orange, et garde cette vidéo pour tes cadeaux !';
const CTA_VITE = "[shouting] n'attends pas la dernière minute, touche le panier orange pour voir le prix du moment !";
const WARN_COMP = "Complément alimentaire. Ne remplace pas une alimentation variée et équilibrée.\nVoir précautions d'emploi sur l'emballage.";
const C_PRIX = (warn?: string) => cta([['PRIX DU MOMENT 👉', 'panier']], warn);
const C_GARDE = (warn?: string) => cta([['GARDE CETTE VIDÉO 📌', 'garde']], warn);
const C_VITE = (warn?: string) => cta([["N'ATTENDS PAS ⏰", 'attends'], ['PRIX DU MOMENT 👉', 'panier']], warn);

/* ------------------------------------------------------------------ format « problème d'abord » */
const prob = (titles: [string, number, string?][], vigs: [VignetteKind, string?][]): SceneFn => (a) => ({kind: 'hook', from: 0,
  keywords: titles.map(([t, size, w], i) => T1(t, i && w ? a(w) : 0, {size})),
  vignettes: vigs.map(([kind, w], i) => ({kind, at: i && w ? a(w) : 0}))});

/** fiches Aldous et Biovigo du 11/12 : « Retours prolongés jusqu'au 31 janv. » */
const RETOURS = big("RETOURS PROLONGÉS\nJUSQU'AU 31/01 🎁", 140);

/* ------------------------------------------------------------------ crème de riz (aliment : pas de promesse de muscle) */
const RAVIS = (wR = 'virgule', wS = 'neuf') => avis(4.5, 746, 8959, wR, wS);
const RGLU = (w1 = 'vingt-trois', w2 = 'zéro') => cut([['23 G DE GLUCIDES', 'par dose', w1], ['0 G DE SUCRES', undefined, w2]], 'lid');
const RRECETTE = cut([['50 G DE CRÈME DE RIZ', undefined, 'cinquante'], ['+ 30 G DE WHEY', undefined, 'trente'], ['+ 200 ML DE LAIT', undefined, 'deux']], 'lid');
const RIZ3 = three([['SAVEUR BISCUIT 🍪', 'biscuit', 130], ['VEGAN 🌱', 'vegan', 160], ['SANS GLUTEN', 'gluten', 150]]);
const RBOWL = ill(two('CRÈME DE RIZ', 'SAVEUR BISCUIT 🍪', 'biscuit', 170, 150), 'bowl');

/* ------------------------------------------------------------------ créatine Creapure Nutrimea (allégation UE au mot près) */
const ALLEG: SceneFn = (a, t0) => ({kind: 'power', fillFrom: t0 + 0.1, fillTo: a('répétés'), dumbbells: [a('courts'), a('intenses'), a('répétés')], keywords: [
  kw('3 G DE CRÉATINE PAR JOUR', t0 + 0.05, {y: 240, size: 100, stack: true}),
  kw('AUGMENTENT LA\nPERFORMANCE PHYSIQUE', a('performance'), {y: 410, size: 100, color: 'accent', stack: true}),
  kw("LORS D'EXERCICES COURTS,\nINTENSES ET RÉPÉTÉS", a('courts'), {y: 590, size: 80, stack: true})]});
const ALLEG_SAY = "[serious] trois grammes de créatine par jour augmentent la performance physique lors d'exercices courts, intenses et répétés,";
const CREA_CUT = (w1 = 'Creapure', w2 = 'vegan', w3 = 'gluten') => cut([['CREAPURE® 100 % PURE', undefined, w1], ['VEGAN', undefined, w2], ['SANS GLUTEN · SANS LACTOSE', undefined, w3]], 'lid');
const CREA_FREE = three([['VEGAN 🌱', 'vegan', 170], ['SANS GLUTEN', 'gluten', 150], ['SANS LACTOSE', 'lactose', 150]]);
const LIVR = (a: Anchor) => [ST('LIVRAISON GRATUITE', a('livraison'), 840, {size: 80})];

/* ------------------------------------------------------------------ Philips OneBlade 360 (fiche : boîte, appli, protection peau) */
const KIT = (a: string, b: string, c: string) => cut([['LAME DE RECHANGE', undefined, a], ['PEIGNE CORPS', undefined, b], ['SABOT RÉGLABLE', undefined, c]]);
const OBAVIS = (wR = 'quatre', wS = 'vingt-deux', wRank?: string) => avis(4.5, 1200, 22700, wR, wS, wRank ? ['2E AU CLASSEMENT DES VENTES', wRank] : undefined);
const FICHE = 'selon la marque · fiche produit';
const PEAU = (w = 'zones') => two('PROTECTION PEAU', 'ZONES SENSIBLES', w, 170, 150, SELON('selon', 640, FICHE));
const APPLI = big('APPLI BLUETOOTH 📱\nGUIDE PAS À PAS', 130, {}, SELON('selon', 620, FICHE));
const ALERTE = big('ALERTE\nLAME USÉE 📱', 180, {}, SELON('selon', 600, FICHE));
const MIRROR = big('STYLE MIRROR 🪞\nTESTE TA BARBE', 140, {}, SELON('selon', 600, FICHE));
const BATT = big('MINUTES DE\nBATTERIE 🔋', 180, {}, SELON('selon', 600, FICHE));
const OB360 = two('ONEBLADE 360', 'VISAGE + CORPS', 'visage', 180, 150);

/* ------------------------------------------------------------------ biotine Aldous (allégations UE au mot près) */
const BIO_CLAIM = big('LA BIOTINE ET LE ZINC CONTRIBUENT\nAU MAINTIEN DE CHEVEUX NORMAUX', 90);
const BIO_CLAIM_SAY = '[serious] la biotine et le zinc contribuent au maintien de cheveux normaux,';
const BIO_TRIO = big("LE ZINC CONTRIBUE AU MAINTIEN\nDE CHEVEUX, D'ONGLES\nET D'UNE PEAU NORMAUX", 90);
const BIO_TRIO_SAY = "[serious] le zinc contribue au maintien de cheveux, d'ongles et d'une peau normaux,";
const BIO_ONGLES = big("LE ZINC ET LE SÉLÉNIUM CONTRIBUENT\nAU MAINTIEN D'ONGLES NORMAUX", 88);
const BIO_ONGLES_SAY = "[serious] le zinc et le sélénium contribuent au maintien d'ongles normaux,";
const BIO_PEAU = big("BIOTINE, VITAMINE A ET ZINC\nCONTRIBUENT AU MAINTIEN\nD'UNE PEAU NORMALE", 90);
const BIO_PEAU_SAY = "[serious] la biotine, la vitamine A et le zinc contribuent au maintien d'une peau normale,";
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
const MG_ELEC: SceneFn = (a, t0) => ({kind: 'benefit', keywords: [
  ST('LE MAGNÉSIUM CONTRIBUE', t0, 250, {size: 95}),
  ST("À L'ÉQUILIBRE\nÉLECTROLYTIQUE 💧", a('équilibre'), 380, {size: 115, color: 'accent'}),
  ST('ET À RÉDUIRE LA FATIGUE', a('réduire'), 620, {size: 90})]});
const MG_ELEC_SAY = "[serious] le magnésium contribue à l'équilibre électrolytique, et à réduire la fatigue,";
const MG_OS = big("LE MAGNÉSIUM CONTRIBUE\nAU MAINTIEN D'UNE\nOSSATURE NORMALE", 100);
const MG_OS_SAY = "[serious] et il contribue au maintien d'une ossature normale,";
const MG_CUT = (w1 = 'mille', w2 = 'huit', w3 = 'vegan') => cut([['1000 MG', "mention de l'étiquette", w1], ['8 EN 1', 'absorption premium · selon la marque', w2],
  ['VEGAN 🌱', undefined, w3]], 'lid');
const MG_AVIS = (wR = 'virgule', wS = 'mille') => avis(4.6, 250, 4682, wR, wS);
const MG90 = two('MAGNÉSIUM BIOVIGO', '90 GÉLULES 🌱', 'quatre-vingt-dix', 140, 160);
const MG013 = big('0,13 €\nLA GÉLULE 😳', 200);

export const SPECS: Record<string, {p: ProductKey; jacket: number; blocks: Block[]}> = {
  /* ============================== CRÈME DE RIZ NUTRIMEA ×8 (2 « problème d'abord ») */
  'xr-ciment': {p: 'riz', jacket: 0, blocks: [
    B('[shouting] Frérot, ton porridge du matin il a la texture du ciment, et tu le finis en te bouchant le nez ?!',
      prob([['TON PORRIDGE\n= DU CIMENT ?! 🧱', 160], ['TU TE BOUCHES\nLE NEZ 🤢', 160, 'bouchant']], [['oats']])),
    B('[mischievously] prends ça, la crème de riz Nutrimea, saveur biscuit,', RBOWL),
    B('[enthusiastic] vingt-trois grammes de glucides par dose, zéro gramme de sucres,', RGLU()),
    B('[amazed] soixante-six doses, tu divises, quarante-sept centimes,', price(PRIX.riz, 'divises', 'quarante-sept')),
    B('[excited] quatre virgule cinq étoiles, presque neuf mille vendus,', RAVIS()),
    B(CTA_VITE, early(C_VITE())),
  ]},
  'xr-barres': {p: 'riz', jacket: 1, blocks: [
    B('[sarcastic] Tu claques deux balles par barre de céréales, et ton compte en banque fait la gueule ?!',
      prob([['2 € LA BARRE\nDE CÉRÉALES ?! 💸', 150], ['TON COMPTE\nFAIT LA GUEULE 😭', 160, 'compte']], [['wallet']])),
    B('[mischievously] regarde plutôt ça, deux kilos de crème de riz Nutrimea,', two('2 KG 😳', 'CRÈME DE RIZ', 'crème', 200, 160)),
    B('[amazed] soixante-six doses, quarante-sept centimes la dose,', big('0,47 €\nLA DOSE 😳', 200)),
    B('[excited] et en promo en ce moment,', deal(PRIX.riz)),
    B('[enthusiastic] saveur biscuit, vegan, sans gluten,', RIZ3),
    B(CTA_SAY, early(C_PRIX())),
  ]},
  'xr-frere': {p: 'riz', jacket: 2, blocks: [
    B("[excited] Le cadeau de Noël de ton frère en prise de masse, à moins de trente et un balles, je l'ai trouvé,",
      hook2('LE CADEAU DE\nTON FRÈRE 🎁', 170, 'MOINS DE 31 € 😳', 'trente', 170)),
    B('[mischievously] deux kilos de crème de riz Nutrimea, saveur biscuit,', two('2 KG 😳', 'SAVEUR BISCUIT 🍪', 'biscuit', 200, 150)),
    B('[enthusiastic] la recette, cinquante grammes, trente grammes de whey, deux cents millilitres de lait,', RRECETTE),
    B('[amazed] soixante-six doses, quarante-sept centimes la dose,', big('66 DOSES\n0,47 € LA DOSE', 160)),
    B(CTA_GARDE, C_GARDE()),
  ]},
  'xr-wtf': {p: 'riz', jacket: 0, blocks: [
    B('[shouting] Ouatte-de-fuck, quarante-sept centimes la dose de crème de riz ?! Qui a validé ce prix ?!',
      hook2('0,47 €\nLA DOSE ?! 😳', 190, 'QUI A VALIDÉ\nCE PRIX ?! 🤯', 'validé', 160)),
    B('[excited] Nutrimea, deux kilos, saveur biscuit,', two('NUTRIMEA 2 KG', 'SAVEUR BISCUIT 🍪', 'biscuit', 170, 150)),
    B('[amazed] et le prix est barré en ce moment,', deal(PRIX.riz)),
    B('[enthusiastic] zéro gramme de sucres, vegan, sans gluten,', three([['0 G DE SUCRES', 'zéro', 150], ['VEGAN 🌱', 'vegan', 170], ['SANS GLUTEN', 'gluten', 160]])),
    B('[excited] presque neuf mille vendus, quatre virgule cinq étoiles,', RAVIS('virgule', 'neuf')),
    B(CTA_SAY, early(C_PRIX())),
  ]},
  'xr-pov': {p: 'riz', jacket: 1, blocks: [
    B('[sarcastic] POV, ton mec mange son riz blanc froid dans un Tupperware à six heures du mat,',
      hook2('POV : TON MEC\nET SON RIZ FROID 🍚', 150, 'À 6 H DU MAT 😵', 'six', 170)),
    B('[mischievously] offre-lui la crème de riz Nutrimea, saveur biscuit,', RBOWL),
    B('[enthusiastic] vingt-trois grammes de glucides par dose, zéro gramme de sucres,', RGLU()),
    B('[amazed] deux kilos, soixante-six doses,', two('2 KG', '66 DOSES', 'soixante-six', 200, 170)),
    B('[excited] et en promo en ce moment,', deal(PRIX.riz)),
    B(CTA_GARDE, early(C_GARDE())),
  ]},
  'xr-budget': {p: 'riz', jacket: 2, blocks: [
    B("[excited] Idée cadeau pour un mec de la salle, à moins de trente et un balles, et il va vraiment s'en servir,",
      hook2('IDÉE CADEAU\nÀ MOINS DE 31 € 🎁', 150, "IL VA S'EN\nSERVIR 💪", 'servir', 160)),
    B('[mischievously] deux kilos de crème de riz Nutrimea,', big('2 KG DE\nCRÈME DE RIZ 😳', 170)),
    B('[amazed] soixante-six doses, tu divises, quarante-sept centimes,', price(PRIX.riz, 'divises', 'quarante-sept')),
    B('[enthusiastic] saveur biscuit, vegan, sans gluten,', RIZ3),
    B('[excited] quatre virgule cinq étoiles, presque neuf mille vendus,', RAVIS()),
    B(CTA_VITE, C_VITE()),
  ]},
  'xr-secret': {p: 'riz', jacket: 0, blocks: [
    B("[whispers] Le bon plan de Noël que je m'attendais pas à trouver sur TikTok Shop,",
      hook2('LE BON PLAN\nDE NOËL 🤫', 180, "JE M'Y ATTENDAIS\nPAS 😳", 'attendais', 150)),
    B('[excited] la crème de riz Nutrimea, deux kilos, en promo,', deal(PRIX.riz)),
    B('[enthusiastic] la recette, cinquante grammes, trente grammes de whey, deux cents millilitres de lait,', RRECETTE),
    B('[amazed] soixante-six doses, quarante-sept centimes la dose,', big('0,47 €\nLA DOSE 😳', 200)),
    B(CTA_GARDE, C_GARDE()),
  ]},
  'xr-winter': {p: 'riz', jacket: 1, blocks: [
    B('[shouting] Ton winter arc, il commence maintenant, pas en janvier !',
      hook2("TON WINTER ARC\nC'EST MAINTENANT ❄️", 150, 'PAS EN\nJANVIER ⏳', 'janvier', 190)),
    B('[mischievously] et au petit-déj, la crème de riz Nutrimea, saveur biscuit,', RBOWL),
    B('[enthusiastic] vingt-trois grammes de glucides par dose, zéro gramme de sucres,', RGLU()),
    B('[amazed] soixante-six doses, tu divises, quarante-sept centimes,', price(PRIX.riz, 'divises', 'quarante-sept')),
    B('[excited] et presque neuf mille vendus,', big('+ DE 8 900\nVENDUS 🔥', 170)),
    B(CTA_VITE, C_VITE()),
  ]},

  /* ============================== CRÉATINE CREAPURE NUTRIMEA ×8 (3 « problème d'abord ») */
  'xc-rep': {p: 'crea', jacket: 2, blocks: [
    B('[shouting] Putain frérot, à la dixième rep tu craques, et ton partenaire finit la série à ta place ?!',
      prob([['À LA 10E REP\nTU CRAQUES ?! 😩', 170], ['IL FINIT\nTA SÉRIE 💀', 190, 'partenaire']], [['rep']])),
    B('[mischievously] prends ça, la créatine Nutrimea, Creapure cent pour cent pure,', two('CREAPURE®', '100 % PURE', 'pure', 190, 150)),
    B(ALLEG_SAY, ALLEG),
    B('[amazed] cinq cents grammes, tu divises, vingt-deux centimes la dose,', price(PRIX.crea, 'divises', 'vingt-deux')),
    B('[excited] prix barré, et livraison gratuite,', deal(PRIX.crea, LIVR)),
    B(CTA_VITE, C_VITE(WARN_COMP)),
  ]},
  'xc-sprint': {p: 'crea', jacket: 0, blocks: [
    B("[sarcastic] Au cinquième sprint de ta séance, t'es plié en deux et tu cherches ta mère ?!",
      prob([['5E SPRINT ET\nDÉJÀ PLIÉ ?! 🥵', 170], ['TU CHERCHES\nTA MÈRE 😵', 170, 'cherches']], [['tired'], ['rep', 'cherches']])),
    B('[mischievously] prends ça, la Creapure Nutrimea,', big('CREAPURE®\nNUTRIMEA 💪', 180)),
    B(ALLEG_SAY, ALLEG),
    B('[enthusiastic] vegan, sans gluten, sans lactose,', CREA_FREE),
    B('[amazed] et le prix est barré en ce moment,', deal(PRIX.crea)),
    B(CTA_SAY, early(C_PRIX(WARN_COMP))),
  ]},
  'xc-squat': {p: 'crea', jacket: 1, blocks: [
    B('[shouting] Ta dernière série de squat, les jambes tremblent, et tu reposes la barre à mi-chemin ?!',
      prob([['DERNIÈRE SÉRIE\nDE SQUAT ?! 🦵', 160], ['TU REPOSES\nLA BARRE 😩', 170, 'reposes']], [['rep'], ['tired', 'reposes']])),
    B('[mischievously] prends ça, trois grammes de Creapure, direct dans ton shaker,', ill(two('3 G DE CREAPURE®', 'DANS TON SHAKER', 'shaker', 130, 120), 'shaker')),
    B(ALLEG_SAY, ALLEG),
    B('[amazed] cinq cents grammes, cent soixante-six doses,', two('500 G', '166 DOSES', 'soixante-six', 200, 170)),
    B('[excited] prix barré, livraison gratuite,', deal(PRIX.crea, LIVR)),
    B(CTA_VITE, early(C_VITE(WARN_COMP))),
  ]},
  'xc-wtf': {p: 'crea', jacket: 2, blocks: [
    B('[shouting] Ouatte-de-fuck, de la Creapure à vingt-deux centimes la dose ?! Qui a validé ce prix ?!',
      hook2('0,22 €\nLA DOSE ?! 😳', 190, 'QUI A VALIDÉ\nCE PRIX ?! 🤯', 'validé', 160)),
    B('[excited] la créatine Nutrimea, Creapure cent pour cent pure, vegan, sans gluten,', CREA_CUT('Creapure', 'vegan', 'gluten')),
    B('[amazed] cinq cents grammes, tu divises, et voilà,', price(PRIX.crea, 'divises', 'voilà')),
    B(ALLEG_SAY, ALLEG),
    B('[excited] prix barré, livraison gratuite,', deal(PRIX.crea, LIVR)),
    B(CTA_SAY, early(C_PRIX(WARN_COMP))),
  ]},
  'xc-pote': {p: 'crea', jacket: 0, blocks: [
    B('[excited] Le cadeau de Noël de ton pote de salle, à moins de trente-six balles, il va le finir jusqu\'au dernier gramme,',
      hook2('LE CADEAU DE\nTON POTE DE SALLE 🎁', 140, 'MOINS DE 36 € 😳', 'trente-six', 170)),
    B('[mischievously] de la Creapure, la créatine Nutrimea, cinq cents grammes,', two('CREAPURE®', '500 G', 'grammes', 190, 200)),
    B(ALLEG_SAY, ALLEG),
    B('[amazed] cent soixante-six doses, ça fait plus de cinq mois,', big('166 DOSES\n≈ 5 MOIS ⏳', 190)),
    B('[excited] et la livraison est gratuite,', big('LIVRAISON\nGRATUITE 🚚', 190)),
    B(CTA_GARDE, C_GARDE(WARN_COMP)),
  ]},
  'xc-pov': {p: 'crea', jacket: 1, blocks: [
    B('[sarcastic] POV, ton mec te parle plus de sa muscu que de toi, alors offre-lui ça,',
      hook2('POV : TON MEC\nNE PARLE QUE MUSCU 🙄', 140, 'OFFRE-LUI ÇA 🎁', 'offre-lui', 180)),
    B('[excited] la créatine Nutrimea, Creapure cent pour cent pure, vegan, sans lactose,', CREA_CUT('pure', 'vegan', 'lactose')),
    B(ALLEG_SAY, ALLEG),
    B('[amazed] tu divises, vingt-deux centimes la dose,', price(PRIX.crea, 'divises', 'vingt-deux')),
    B(CTA_GARDE, early(C_GARDE(WARN_COMP))),
  ]},
  'xc-premium': {p: 'crea', jacket: 2, blocks: [
    B("[amazed] Le cadeau qui a l'air plus cher qu'il ne l'est vraiment, regarde ça,",
      hook2("LE CADEAU QUI\nA L'AIR CHER 💎", 160, "SANS L'ÊTRE 😏", 'regarde', 190)),
    B('[excited] la créatine Creapure Nutrimea, expertise française, emballage recyclable,',
      three([['CREAPURE®', 'Creapure', 190], ['EXPERTISE FRANÇAISE 🇫🇷', 'expertise', 110], ['EMBALLAGE RECYCLABLE ♻️', 'recyclable', 100]])),
    B(ALLEG_SAY, ALLEG),
    B('[amazed] et le prix est barré, livraison gratuite,', deal(PRIX.crea, LIVR)),
    B('[excited] vingt-deux centimes la dose,', big('0,22 €\nLA DOSE 😳', 200)),
    B(CTA_VITE, C_VITE(WARN_COMP)),
  ]},
  'xc-frere': {p: 'crea', jacket: 0, blocks: [
    B('[shouting] Tu cherches encore le cadeau de Noël de ton frère qui fait de la muscu ?!',
      hook2('LE CADEAU DE\nTON FRÈRE ?! 🎄', 170, 'IL FAIT\nDE LA MUSCU 💪', 'muscu', 180)),
    B('[mischievously] la Creapure Nutrimea, cent soixante-six doses dans un seul sachet,', big('166 DOSES\nDANS UN SACHET', 170)),
    B(ALLEG_SAY, ALLEG),
    B('[enthusiastic] vegan, sans gluten, sans lactose,', CREA_FREE),
    B('[amazed] prix barré, livraison gratuite,', deal(PRIX.crea, LIVR)),
    B(CTA_SAY, early(C_PRIX(WARN_COMP))),
  ]},

  /* ============================== PHILIPS ONEBLADE 360 ×8 (3 « problème d'abord », aucun prix à l'écran) */
  'xo-buisson': {p: 'ob', jacket: 1, blocks: [
    B('[shouting] Wesh, ta barbe pousse dans tous les sens, on dirait un buisson ?!',
      prob([['TA BARBE DANS\nTOUS LES SENS ?! 🌳', 150], ['ON DIRAIT\nUN BUISSON 🌿', 180, 'buisson']], [['stubble']])),
    B('[mischievously] prends ça, le Philips OneBlade trois cent soixante, visage et corps,', OB360),
    B('[excited] dans la boîte, lame de rechange, peigne corps, et sabot réglable,', KIT('lame', 'peigne', 'sabot')),
    B("[amazed] et l'appli te guide pas à pas en Bluetooth, selon la marque,", APPLI),
    B('[enthusiastic] quatre virgule cinq étoiles, vingt-deux mille sept cents vendus,', OBAVIS()),
    B(CTA_SAY, C_PRIX()),
  ]},
  'xo-style': {p: 'ob', jacket: 2, blocks: [
    B('[sarcastic] Tu sais jamais quel style de barbe te va, alors tu gardes la même depuis trois ans ?!',
      prob([['QUEL STYLE\nDE BARBE ?! 🤔', 170], ['LA MÊME\nDEPUIS 3 ANS 😴', 170, 'même']], [['stubble'], ['tired', 'même']])),
    B('[mischievously] prends ça, le OneBlade trois cent soixante de Philips, avec son appli,', two('ONEBLADE 360', '+ SON APPLI 📱', 'appli', 180, 150)),
    B('[amazed] Style Mirror, tu prévisualises différents styles de barbe en temps réel, selon la marque,', MIRROR),
    B('[excited] et un sabot réglable pour la longueur,', big('SABOT\nRÉGLABLE ✂️', 190)),
    B('[enthusiastic] quatre virgule cinq étoiles, deuxième au classement des ventes,', OBAVIS('quatre', 'cinq', 'deuxième')),
    B(CTA_SAY, early(C_PRIX())),
  ]},
  'xo-contour': {p: 'ob', jacket: 0, blocks: [
    B("[shouting] Frérot, ton contour de barbe, un côté plus court que l'autre, à chaque fois ?!",
      prob([['TON CONTOUR\nDE BARBE ?! 😬', 170], ['UN CÔTÉ\nPLUS COURT 🙃', 170, 'côté']], [['razor'], ['stubble', 'côté']])),
    B('[mischievously] prends ça, le Philips OneBlade, avec sa lame trois cent soixante,', two('PHILIPS ONEBLADE', 'LAME 360', 'lame', 150, 200)),
    B('[excited] et son appli en Bluetooth te guide pas à pas, selon la marque,', APPLI),
    B("[amazed] elle te prévient même quand la lame perd en efficacité, selon la marque,", ALERTE),
    B('[enthusiastic] vingt-deux mille sept cents vendus,', OBAVIS('vendus', 'vingt-deux')),
    B(CTA_VITE, C_VITE()),
  ]},
  'xo-frere': {p: 'ob', jacket: 1, blocks: [
    B('[excited] Tu sais pas quoi offrir à ton frère pour Noël ? Moi je sais,',
      hook2('QUOI OFFRIR\nÀ TON FRÈRE ? 🎁', 160, 'MOI JE SAIS 😎', 'Moi', 190)),
    B('[excited] le Philips OneBlade trois cent soixante, visage et corps,', OB360),
    B('[enthusiastic] lame de rechange, peigne corps, sabot réglable, tout est dans la boîte,', KIT('lame', 'peigne', 'sabot')),
    B('[mischievously] et même un étui, pour le ranger dans son sac de sport,', big('+ SON ÉTUI 🎒', 190)),
    B('[amazed] quatre virgule cinq étoiles, plus de vingt-deux mille vendus,', OBAVIS()),
    B(CTA_GARDE, C_GARDE()),
  ]},
  'xo-pov': {p: 'ob', jacket: 2, blocks: [
    B('[sarcastic] POV, ton mec se rase encore avec le rasoir rose de sa sœur, offre-lui ça,',
      hook2('POV : TON MEC ET\nLE RASOIR DE SA SŒUR 💀', 120, 'OFFRE-LUI ÇA 🎁', 'offre-lui', 180)),
    B('[excited] le Philips OneBlade trois cent soixante, en Bluetooth avec son appli,', two('ONEBLADE 360', 'APPLI BLUETOOTH 📱', 'Bluetooth', 180, 140)),
    B('[mischievously] protection de la peau pour les zones sensibles, selon la marque,', PEAU()),
    B('[enthusiastic] et dans la boîte, lame de rechange, peigne corps, sabot,', KIT('lame', 'peigne', 'sabot')),
    B(CTA_GARDE, early(C_GARDE())),
  ]},
  'xo-connecte': {p: 'ob', jacket: 0, blocks: [
    B("[amazed] J'ai trouvé une tondeuse qui parle à ton téléphone, attends, regarde,",
      hook2('UNE TONDEUSE\nCONNECTÉE ?! 📱', 170, 'REGARDE 👀', 'regarde', 200)),
    B('[excited] le OneBlade trois cent soixante de Philips, il te dit combien de minutes de batterie il reste, selon la marque,', BATT),
    B("[amazed] et quand la lame perd en efficacité, l'appli te prévient, selon la marque,", ALERTE),
    B('[enthusiastic] quatre virgule cinq étoiles, deuxième au classement des ventes,', OBAVIS('quatre', 'cinq', 'deuxième')),
    B(CTA_SAY, C_PRIX()),
  ]},
  'xo-daron': {p: 'ob', jacket: 1, blocks: [
    B('[excited] Ton daron a la même tondeuse depuis vingt ans ? Son cadeau de Noël est trouvé,',
      hook2('TON DARON ET\nSA VIEILLE TONDEUSE 🦖', 130, 'CADEAU TROUVÉ 🎁', 'cadeau', 180)),
    B('[mischievously] le Philips OneBlade trois cent soixante, visage et corps,', OB360),
    B('[excited] avec un peigne pour les poils du corps, et un sabot réglable,', two('PEIGNE CORPS', 'SABOT RÉGLABLE', 'sabot', 170, 150)),
    B("[amazed] et une appli qui le guide pas à pas, selon la marque,", APPLI),
    B('[enthusiastic] plus de vingt-deux mille vendus,', big('+ DE 22 000\nVENDUS 🔥', 170)),
    B(CTA_VITE, C_VITE()),
  ]},
  'xo-arrete': {p: 'ob', jacket: 2, blocks: [
    B('[shouting] Tu cherches encore le cadeau de Noël de ton mec ? Arrête de chercher,',
      hook2('TU CHERCHES ENCORE\nSON CADEAU ? 🎄', 140, 'ARRÊTE 🛑', 'arrête', 200)),
    B('[excited] le Philips OneBlade trois cent soixante, lame de rechange, peigne corps, sabot réglable,', KIT('lame', 'peigne', 'sabot')),
    B('[mischievously] protection de la peau pour les zones sensibles, selon la marque,', PEAU()),
    B('[amazed] quatre virgule cinq étoiles, vingt-deux mille sept cents vendus,', OBAVIS()),
    B(CTA_VITE, early(C_VITE())),
  ]},

  /* ============================== BIOTINE ALDOUS ×8 (2 « problème d'abord ») */
  'xb-shampoing': {p: 'bio', jacket: 0, blocks: [
    B("[shouting] T'as claqué quarante balles en shampoings miracles ce mois-ci, et ton portefeuille pleure ?!",
      prob([['40 € EN\nSHAMPOINGS ?! 💸', 170], ['TON PORTEFEUILLE\nPLEURE 😭', 150, 'portefeuille']], [['wallet']])),
    B('[mischievously] prends ça, la biotine Aldous, en gummies goût cerise,', two('BIOTINE ALDOUS', 'GOÛT CERISE 🍒', 'cerise', 160, 150)),
    B('[amazed] cent vingt gummies, une par jour, tu divises, et voilà,', price(PRIX.bio, 'divises', 'voilà')),
    B(BIO_CLAIM_SAY, BIO_CLAIM),
    B('[excited] quatre virgule sept étoiles, plus de vingt mille vendus,', BIO_AVIS()),
    B(CTA_VITE, early(C_VITE(WARN_COMP))),
  ]},
  'xb-meuf': {p: 'bio', jacket: 1, blocks: [
    B('[excited] Le cadeau pour ta meuf qui a déjà tout, à moins de vingt-deux balles,',
      hook2('LE CADEAU\nDE TA MEUF 🎁', 180, 'MOINS DE 22 € 😳', 'vingt-deux', 170)),
    B('[mischievously] la biotine Aldous, dans sa boîte en métal, cent vingt gummies goût cerise,', two('BOÎTE EN MÉTAL ✨', '120 GUMMIES 🍒', 'cent', 160, 150)),
    B(BIO_CLAIM_SAY, BIO_CLAIM),
    B("[excited] et si ça lui plaît pas, retours prolongés jusqu'au trente et un janvier,", RETOURS),
    B(CTA_GARDE, C_GARDE(WARN_COMP)),
  ]},
  'xb-wesh': {p: 'bio', jacket: 2, blocks: [
    B('[shouting] Wesh, dix-huit centimes par jour pour ta routine cheveux ?! Attends, regarde,',
      hook2('0,18 €\nPAR JOUR ?! 😳', 190, 'ATTENDS,\nREGARDE 👀', 'regarde', 180)),
    B('[excited] la biotine Aldous, cent vingt gummies, une par jour,', photo(BIO_GUM, '120 GUMMIES', 'gummies', 'UNE PAR JOUR 🍒', 'jour')),
    B('[amazed] cent vingt jours, tu divises, et voilà,', price(PRIX.bio, 'divises', 'voilà')),
    B(BIO_CLAIM_SAY, BIO_CLAIM),
    B('[excited] quatre virgule sept étoiles, plus de vingt mille vendues,', BIO_AVIS()),
    B(CTA_SAY, early(C_PRIX(WARN_COMP))),
  ]},
  'xb-mere': {p: 'bio', jacket: 0, blocks: [
    B('[excited] Un cadeau pour ta mère, qui lui sert tous les jours pendant quatre mois ?',
      hook2('UN CADEAU\nPOUR TA MÈRE 🎁', 170, '4 MOIS DE\nGUMMIES 🍒', 'quatre', 170)),
    B('[mischievously] la biotine Aldous, goût cerise, vegan, sans gluten,', three([['BIOTINE ALDOUS', 'biotine', 140], ['GOÛT CERISE 🍒', 'cerise', 150], ['VEGAN · SANS GLUTEN', 'vegan', 120]])),
    B(BIO_TRIO_SAY, BIO_TRIO),
    B('[amazed] et ça fait dix-huit centimes par jour,', big('0,18 €\nPAR JOUR 😳', 200)),
    B("[excited] retours prolongés jusqu'au trente et un janvier,", RETOURS),
    B(CTA_VITE, C_VITE(WARN_COMP)),
  ]},
  'xb-pov': {p: 'bio', jacket: 1, blocks: [
    B('[sarcastic] POV, ta sœur oublie toujours ses gélules, mais les bonbons, elle les oublie jamais,',
      hook2('POV : TA SŒUR\nOUBLIE SES GÉLULES 🙄', 140, 'PAS LES BONBONS 🍬', 'bonbons', 170)),
    B('[mischievously] alors offre-lui la biotine Aldous, en gummies goût cerise,', photo(BIO_MAIN, 'EN GUMMIES 🍬', 'gummies', 'GOÛT CERISE 🍒', 'cerise')),
    B(BIO_CLAIM_SAY, BIO_CLAIM),
    B('[amazed] cent vingt gummies, ça fait quatre mois,', big('120 GUMMIES\n= 4 MOIS ⏳', 170)),
    B('[excited] et plus de vingt mille vendus sur TikTok Shop,', big('+ DE 20 000\nVENDUS 🔥', 170)),
    B(CTA_GARDE, early(C_GARDE(WARN_COMP))),
  ]},
  'xb-premium': {p: 'bio', jacket: 2, blocks: [
    B("[amazed] Le cadeau qui a l'air premium sans coûter une blinde, regarde cette boîte,",
      hook2("LE CADEAU QUI\nA L'AIR PREMIUM 💎", 150, 'SANS LA BLINDE 😏', 'blinde', 170)),
    B('[excited] la boîte en métal de biotine Aldous, biotine, zinc, sélénium, douze vitamines et minéraux,', BIO_CUT('biotine', 'zinc', 'douze')),
    B(BIO_ONGLES_SAY, BIO_ONGLES),
    B('[amazed] cent vingt gummies, tu divises, et voilà,', price(PRIX.bio, 'divises', 'voilà')),
    B(CTA_VITE, early(C_VITE(WARN_COMP))),
  ]},
  'xb-pote': {p: 'bio', jacket: 0, blocks: [
    B("[excited] Idée cadeau de Noël à moins de vingt-deux balles, pour ta pote qui prend soin d'elle,",
      hook2('IDÉE CADEAU\nÀ MOINS DE 22 € 🎁', 150, 'POUR TA POTE 💅', 'pote', 180)),
    B('[mischievously] la biotine Aldous, goût cerise,', photo(BIO_GUM, 'BIOTINE ALDOUS', 'biotine', 'GOÛT CERISE 🍒', 'cerise')),
    B(BIO_PEAU_SAY, BIO_PEAU),
    B('[excited] quatre virgule sept étoiles, plus de vingt mille vendus,', BIO_AVIS()),
    B("[amazed] et retours prolongés jusqu'au trente et un janvier,", RETOURS),
    B(CTA_GARDE, C_GARDE(WARN_COMP)),
  ]},
  'xb-coiffeur': {p: 'bio', jacket: 1, blocks: [
    B('[sarcastic] Tu laisses soixante balles chez le coiffeur, et entre deux rendez-vous tu fais strictement rien ?!',
      prob([['60 € CHEZ\nLE COIFFEUR ?! 💸', 160], ['ET APRÈS,\nRIEN ?! 🤷', 180, 'strictement']], [['wallet']])),
    B('[mischievously] prends ça, la biotine Aldous, en gummies goût cerise,', two('EN GUMMIES 🍬', 'GOÛT CERISE 🍒', 'cerise', 170, 150)),
    B(BIO_CLAIM_SAY, BIO_CLAIM),
    B('[amazed] une par jour, cent vingt jours, tu divises, et voilà,', price(PRIX.bio, 'divises', 'voilà')),
    B('[excited] quatre virgule sept étoiles, plus de vingt mille vendus,', BIO_AVIS()),
    B(CTA_VITE, early(C_VITE(WARN_COMP))),
  ]},

  /* ============================== MAGNÉSIUM BIOVIGO ×8 (3 « problème d'abord ») */
  'xm-reunion': {p: 'mg', jacket: 2, blocks: [
    B('[shouting] Quinze heures, réunion, et tu piques du nez devant tout le monde ?!',
      prob([['15 H, RÉUNION\nET TU PIQUES ?! 😴', 150], ['DEVANT TOUT\nLE MONDE 😵', 170, 'devant']], [['tired']])),
    B('[mischievously] prends ça, le magnésium Biovigo,', two('MAGNÉSIUM', 'BIOVIGO', 'Biovigo', 190, 170)),
    B(MG_CLAIM_SAY, MG_CLAIM),
    B('[amazed] quatre-vingt-dix gélules, treize centimes la gélule,', MG013),
    B('[enthusiastic] quatre virgule six étoiles, plus de quatre mille vendus,', MG_AVIS()),
    B(CTA_VITE, C_VITE(WARN_COMP)),
  ]},
  'xm-seance': {p: 'mg', jacket: 0, blocks: [
    B("[sarcastic] T'arrives à la salle déjà vidé, et tu fais semblant sur ton téléphone entre les séries ?!",
      prob([['DÉJÀ VIDÉ\nAVANT LA SÉANCE ?! 🥱', 140], ['TU SCROLLES\nENTRE LES SÉRIES 📱', 140, 'semblant']], [['tired'], ['rep', 'semblant']])),
    B('[mischievously] prends ça, le magnésium Biovigo, mille milligrammes, huit en un, vegan,', MG_CUT()),
    B(MG_CLAIM_SAY, MG_CLAIM),
    B('[excited] et en promo en ce moment,', deal(PRIX.mg)),
    B(CTA_SAY, early(C_PRIX(WARN_COMP))),
  ]},
  'xm-cafe': {p: 'mg', jacket: 1, blocks: [
    B("[shouting] Trois cafés avant dix heures, et t'as toujours la tête dans le cul ?!",
      prob([['3 CAFÉS\nAVANT 10 H ?! ☕', 180], ['TOUJOURS LA TÊTE\nDANS LE CUL 🫠', 140, 'tête']], [['coffee'], ['tired', 'tête']])),
    B('[mischievously] prends ça, le magnésium Biovigo, quatre-vingt-dix gélules vegan,', MG90),
    B(MG_CLAIM_SAY, MG_CLAIM),
    B('[amazed] et en promo en ce moment,', deal(PRIX.mg)),
    B('[enthusiastic] quatre virgule six étoiles, plus de quatre mille vendus,', MG_AVIS()),
    B(CTA_GARDE, early(C_GARDE(WARN_COMP))),
  ]},
  'xm-wtf': {p: 'mg', jacket: 2, blocks: [
    B('[shouting] Wesh, treize centimes la gélule de magnésium ?! Qui a validé ce prix ?!',
      hook2('0,13 €\nLA GÉLULE ?! 😳', 190, 'QUI A VALIDÉ\nCE PRIX ?! 🤯', 'validé', 160)),
    B('[excited] le magnésium Biovigo, quatre-vingt-dix gélules, tu divises, et voilà,', price(PRIX.mg, 'divises', 'voilà')),
    B(MG_CLAIM_SAY, MG_CLAIM),
    B('[enthusiastic] mille milligrammes, huit en un, vegan,', MG_CUT()),
    B('[amazed] et en promo en ce moment,', deal(PRIX.mg)),
    B(CTA_SAY, early(C_PRIX(WARN_COMP))),
  ]},
  'xm-mere': {p: 'mg', jacket: 0, blocks: [
    B("[excited] Ta mère court partout et elle est crevée tout le temps ? Le cadeau à moins de quinze balles, c'est ça,",
      hook2('TA MÈRE\nTOUJOURS CREVÉE ? 😩', 160, 'MOINS DE 15 € 🎁', 'quinze', 170)),
    B('[mischievously] le magnésium Biovigo, quatre-vingt-dix gélules vegan,', MG90),
    B(MG_CLAIM_SAY, MG_CLAIM),
    B("[excited] et retours prolongés jusqu'au trente et un janvier,", RETOURS),
    B(CTA_GARDE, C_GARDE(WARN_COMP)),
  ]},
  'xm-pov': {p: 'mg', jacket: 1, blocks: [
    B("[sarcastic] POV, ton coloc s'écroule sur le canapé dès qu'il rentre du taf, offre-lui ça,",
      hook2('POV : TON COLOC\nKO SUR LE CANAPÉ 😴', 140, 'OFFRE-LUI ÇA 🎁', 'offre-lui', 180)),
    B('[mischievously] le magnésium Biovigo, mille milligrammes, huit en un, vegan,', MG_CUT()),
    B(MG_CLAIM_SAY, MG_CLAIM),
    B('[amazed] et treize centimes la gélule,', MG013),
    B(CTA_VITE, C_VITE(WARN_COMP)),
  ]},
  'xm-plan': {p: 'mg', jacket: 2, blocks: [
    B('[whispers] Le bon plan à moins de quinze balles que personne te montre sur TikTok Shop,',
      hook2('LE BON PLAN\nÀ MOINS DE 15 € 🤫', 150, 'PERSONNE TE\nLE MONTRE 👀', 'personne', 160)),
    B('[excited] le magnésium Biovigo, en promo,', deal(PRIX.mg)),
    B(MG_CLAIM_SAY, MG_CLAIM),
    B(MG_OS_SAY, MG_OS),
    B('[enthusiastic] quatre virgule six étoiles, plus de quatre mille vendus,', MG_AVIS()),
    B(CTA_SAY, early(C_PRIX(WARN_COMP))),
  ]},
  'xm-fontaine': {p: 'mg', jacket: 0, blocks: [
    B("[excited] Ton pote de salle transpire comme une fontaine à chaque séance ? Le cadeau, c'est ça,",
      hook2('TON POTE TRANSPIRE\nCOMME UNE FONTAINE ? 💦', 120, "LE CADEAU,\nC'EST ÇA 🎁", 'cadeau', 170)),
    B('[mischievously] le magnésium Biovigo, quatre-vingt-dix gélules,', two('MAGNÉSIUM BIOVIGO', '90 GÉLULES', 'quatre-vingt-dix', 140, 170)),
    B(MG_ELEC_SAY, MG_ELEC),
    B('[amazed] treize centimes la gélule, et en promo,', deal(PRIX.mg)),
    B(CTA_VITE, C_VITE(WARN_COMP)),
  ]},
};
