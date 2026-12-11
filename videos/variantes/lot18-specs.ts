/**
 * Lot 18 (11/12, Noël) — 40 vidéos moteur STUDIO + brochure TikTok Shop : biotine Aldous ×6, magnésium Biovigo ×6,
 * ZAP cerise noire DUO ×6, créatine OstroVit citron ×6, crème de riz Nutrimea ×6, Lashilé Good Hair ×5, huile d'origan VivoNu ×5.
 * 13 au format « problème d'abord ». Accroches : urgence / POV / budget / curiosité + « à offrir à … ».
 * Allégations UE au mot près (biotine/zinc : cheveux normaux ; zinc : cheveux, ongles, peau ; magnésium : fatigue, système
 * musculaire ; créatine : ALLEG). Origan : AUCUNE allégation (faits de la fiche seulement). « Avant Noël » seulement pour
 * les 3 nouvelles fiches (livraison 15–21 déc. relevée le 11/12).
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
const ORG_CUT = (w1 = 'origan', w2 = 'nigelle', w3?: string) => cut([["EXTRAIT D'ORIGAN 20:1", '« équivalent 6 000 mg » selon la marque', w1],
  ['+ HUILE DE NIGELLE', 'graine noire', w2], ...(w3 ? [['300 CAPSULES MOLLES', undefined, w3] as [string, string | undefined, string]] : [])], 'lid');
/** + rappel « 300 capsules » sur « ventes » : sans lui, 0,27 s quasi figé avant le CTA (og-ouatte, audit LIMITE) */
const ORG_AVIS = (wR = 'virgule', wS = 'quatorze', wRank = 'quatrième'): SceneFn => (a, t0) => ({
  ...avis(4.2, 1300, 14300, wR, wS, ['4E AU CLASSEMENT DES VENTES', wRank])(a, t0),
  keywords: [ST('300 CAPSULES · 5 MOIS 📅', a('ventes'), 900, {size: 80, color: 'accent'})]});
const ORG_FREE = three([['SANS GLUTEN', 'gluten', 150], ['SANS PRODUITS LAITIERS', 'laitiers', 105], ['SANS OGM', 'OGM', 160]]);

export const SPECS: Record<string, {p: ProductKey; jacket: number; blocks: Block[]}> = {
  /* ============================== BIOTINE ALDOUS ×6 (2 « problème d'abord ») */
  'bt-paille': {p: 'bio', jacket: 0, blocks: [
    B("[shouting] Putain, tes cheveux c'est de la paille, et tu claques trente balles par mois en sérums ?!",
      prob([['TES CHEVEUX\nEN PAILLE ?! 😩', 170], ['30 € PAR MOIS\nEN SÉRUMS 💸', 150, 'trente']], [['hairbrush'], ['wallet', 'trente']])),
    B('[mischievously] prends ça, la biotine Aldous, en gummies goût cerise,', two('BIOTINE ALDOUS', 'GOÛT CERISE 🍒', 'cerise', 160, 150)),
    B(BIO_CLAIM_SAY, BIO_CLAIM),
    B('[amazed] cent vingt gummies, une par jour, tu divises, et voilà,', price(PRIX.bio, 'divises', 'voilà')),
    B(CTA_NOEL, C_NOEL(WARN_COMP)),
  ]},
  'bt-meuf': {p: 'bio', jacket: 1, blocks: [
    B('[shouting] Ta meuf passe sa vie à râler sur ses cheveux, lisseur, décoloration, et sa brosse fait la gueule ?!',
      prob([['ELLE RÂLE SUR\nSES CHEVEUX ?! 😤', 160], ['LISSEUR,\nDÉCOLORATION 😩', 150, 'lisseur'], ['SA BROSSE\nFAIT LA GUEULE 😭', 160, 'brosse']], [['hairbrush']])),
    B("[mischievously] offre-lui la biotine Aldous, cent vingt gummies goût cerise,", two('OFFRE-LUI ÇA 🎁', 'BIOTINE ALDOUS\n120 GUMMIES 🍒', 'biotine', 170, 120)),
    B(BIO_CLAIM_SAY, BIO_CLAIM),
    B('[excited] quatre virgule sept étoiles, plus de vingt mille vendus,', BIO_AVIS()),
    B(CTA_GARDE, C_GARDE(WARN_COMP)),
  ]},
  'bt-luxe': {p: 'bio', jacket: 2, blocks: [
    B("[excited] Un cadeau qui a l'air de luxe, et qui coûte même pas vingt-deux balles ?!",
      hook2("ÇA A L'AIR\nDE LUXE 💎", 190, 'MOINS DE 22 € ?! 😳', 'vingt-deux', 170)),
    B('[mischievously] la boîte en métal de biotine Aldous, cent vingt gummies goût cerise,', two('BOÎTE EN MÉTAL ✨', '120 GUMMIES CERISE 🍒', 'cent', 160, 120)),
    B('[enthusiastic] biotine, zinc, sélénium, douze vitamines et minéraux en tout,', BIO_CUT()),
    B(BIO_TRIO_SAY, BIO_TRIO),
    B(CTA_GARDE, C_GARDE(WARN_COMP)),
  ]},
  'bt-pov': {p: 'bio', jacket: 0, blocks: [
    B("[sarcastic] POV, t'as toujours rien pour ta pote, et elle t'a déjà offert le sien,",
      hook2("POV : T'AS RIEN\nPOUR TA POTE 😬", 150, "ELLE T'A DÉJÀ\nOFFERT LE SIEN 💀", 'offert', 150)),
    B('[excited] la biotine Aldous, une gomme par jour, goût cerise,', photo(BIO_MAIN, 'UNE GOMME PAR JOUR', 'gomme', 'GOÛT CERISE 🍒', 'cerise')),
    B('[amazed] cent vingt gommes, tu divises par cent vingt jours, et voilà,', price(PRIX.bio, 'divises', 'voilà')),
    B(BIO_CLAIM_SAY, BIO_CLAIM),
    B(CTA_NOEL, C_NOEL(WARN_COMP)),
  ]},
  'bt-ouatte': {p: 'bio', jacket: 1, blocks: [
    B('[shouting] Ouatte-de-fuck, dix-huit centimes par jour la biotine ?!', priceHook(PRIX.bio, 'PAR JOUR ?!')),
    B('[amazed] cent vingt gummies Aldous, tu divises, et voilà, quatre mois,', price(PRIX.bio, 'divises', 'voilà')),
    B('[excited] quatre virgule sept étoiles, plus de vingt mille vendus,', BIO_AVIS()),
    B(BIO_CLAIM_SAY, BIO_CLAIM),
    B(CTA_SAY, C_PRIX(WARN_COMP)),
  ]},
  'bt-bonplan': {p: 'bio', jacket: 2, blocks: [
    B("[mischievously] Le bon plan beauté de Noël que je m'attendais pas à trouver sur TikTok Shop,",
      hook2('LE BON PLAN\nDE NOËL 🤫', 190, "QUE J'ATTENDAIS\nPAS 😳", 'attendais', 150)),
    B('[excited] la biotine Aldous, en bonbons goût cerise,', photo(BIO_GUM, 'BIOTINE ALDOUS', 'biotine', 'EN BONBONS 🍒', 'bonbons')),
    B('[enthusiastic] vegan, sans gluten, arômes et colorants naturels,', three([['VEGAN 🌱', 'vegan', 160], ['SANS GLUTEN', 'gluten', 150], ['ARÔMES NATURELS', 'arômes', 120]])),
    B(BIO_TRIO_SAY, BIO_TRIO),
    B('[amazed] et ça fait dix-huit centimes par jour,', big('0,18 €\nPAR JOUR 😳', 200)),
    B(CTA_SAY, C_PRIX(WARN_COMP)),
  ]},

  /* ============================== MAGNÉSIUM BIOVIGO ×6 (2 « problème d'abord ») */
  'mz-barre': {p: 'mg', jacket: 1, blocks: [
    B('[shouting] Putain frérot, quinze heures, coup de barre de malade, et tu piques du nez au bureau ?!',
      prob([['COUP DE BARRE\nDE 15 H ?! 😵', 160], ['TU PIQUES\nDU NEZ 😴', 190, 'piques']], [['tired']])),
    B('[mischievously] prends ça, le magnésium Biovigo,', two('MAGNÉSIUM', 'BIOVIGO', 'Biovigo', 190, 170)),
    B(MG_CLAIM_SAY, MG_CLAIM),
    B('[amazed] et la gélule coûte treize centimes,', big('0,13 €\nLA GÉLULE 😳', 200)),
    B(CTA_NOEL, C_NOEL(WARN_COMP)),
  ]},
  'mz-cafe': {p: 'mg', jacket: 2, blocks: [
    B("[sarcastic] Ton cinquième café de la journée, et t'es toujours aussi crevé ?!",
      prob([['5E CAFÉ DE\nLA JOURNÉE ?! ☕', 160], ['ET TOUJOURS\nCREVÉ 😩', 180, 'crevé']], [['coffee'], ['tired', 'crevé']])),
    B('[mischievously] le magnésium Biovigo, quatre-vingt-dix gélules,', two('MAGNÉSIUM BIOVIGO', '90 GÉLULES', 'quatre-vingt-dix', 140, 190)),
    B(MG_CLAIM_SAY, MG_CLAIM),
    B('[amazed] tu divises le prix par quatre-vingt-dix, et voilà,', price(PRIX.mg, 'divises', 'voilà')),
    B(CTA_SAY, C_PRIX(WARN_COMP)),
  ]},
  'mz-ouatte': {p: 'mg', jacket: 0, blocks: [
    B('[shouting] Ouatte-de-fuck, treize centimes la gélule de magnésium ?!', priceHook(PRIX.mg, 'LA GÉLULE ?!')),
    B('[amazed] douze euros dix, et le prix est barré,', deal(PRIX.mg)),
    B('[excited] mille milligrammes, huit en un, vegan,', MG_CUT()),
    B(MG_CLAIM_SAY, MG_CLAIM),
    B(CTA_SAY, C_PRIX(WARN_COMP)),
  ]},
  'mz-pote': {p: 'mg', jacket: 1, blocks: [
    B("[shouting] Le cadeau de Noël pour ton pote de salle qui est toujours cramé après sa séance ?!",
      hook2('LE CADEAU DE\nTON POTE DE SALLE 🎁', 140, 'TOUJOURS CRAMÉ ?! 😵', 'toujours', 160)),
    B('[excited] le magnésium Biovigo, mille milligrammes, huit en un, vegan,', MG_CUT()),
    B(MG_CLAIM_SAY, MG_CLAIM),
    B('[excited] quatre virgule six étoiles, plus de quatre mille six cents vendus,', MG_AVIS()),
    B(CTA_GARDE, C_GARDE(WARN_COMP)),
  ]},
  'mz-daron': {p: 'mg', jacket: 2, blocks: [
    B('[excited] Une idée cadeau de Noël à moins de quinze balles, pour ton daron qui pique du nez devant la télé ?!',
      hook2('UN CADEAU\nÀ MOINS DE 15 € 🎁', 160, 'POUR TON DARON 📺', 'daron', 160)),
    B('[mischievously] le magnésium Biovigo, quatre-vingt-dix gélules,', two('MAGNÉSIUM BIOVIGO', '90 GÉLULES', 'quatre-vingt-dix', 140, 190)),
    B(MG_CLAIM_SAY, MG_CLAIM),
    B('[amazed] treize centimes la gélule,', big('0,13 €\nLA GÉLULE 😳', 200)),
    B(CTA_NOEL, C_NOEL(WARN_COMP)),
  ]},
  'mz-pov': {p: 'mg', jacket: 0, blocks: [
    B("[sarcastic] POV, ta mère te dit encore qu'elle est crevée, et t'as toujours pas son cadeau,",
      hook2('POV : TA MÈRE\nTOUJOURS CREVÉE 😴', 140, "ET T'AS PAS\nSON CADEAU 🎁", 'cadeau', 160)),
    B('[excited] offre-lui le magnésium Biovigo, vegan, huit en un,', two('MAGNÉSIUM BIOVIGO', 'VEGAN · 8 EN 1 🌱', 'vegan', 140, 140)),
    B(MG_CLAIM_SAY, MG_CLAIM),
    B('[excited] quatre virgule six étoiles, plus de quatre mille six cents vendus,', MG_AVIS()),
    B(CTA_GARDE, C_GARDE(WARN_COMP)),
  ]},

  /* ============================== ZAP CERISE NOIRE ×6 (2 « problème d'abord ») — destinataires adultes uniquement */
  'zq-7h': {p: 'zapc', jacket: 2, blocks: [
    B("[shouting] Putain, ta séance de sept heures du mat, t'as les yeux collés et t'es une larve ?!",
      prob([['SÉANCE DE 7 H\nLES YEUX COLLÉS ?! 😴', 130], ["T'ES UNE\nLARVE 🐛", 190, 'larve']], [['tired']])),
    B('[mischievously] un ZAP cerise noire sous la lèvre,', two('ZAP CERISE NOIRE', 'SOUS LA LÈVRE', 'lèvre', 150, 150)),
    B("[enthusiastic] cent milligrammes de caféine, plus qu'un expresso, et t'es dans ta zone,", late(ZCCMP('cent', 'expresso'), 'cent')),
    B('[amazed] et ça coûte vingt-huit centimes le sachet,', big('0,28 €\nLE SACHET 😳', 200)),
    B(CTA_SAY, C_PRIX(WARN_CAF)),
  ]},
  'zq-machine': {p: 'zapc', jacket: 0, blocks: [
    B('[sarcastic] Le café de la machine du taf, deux balles, et il a un goût de chaussette ?!',
      prob([['LE CAFÉ DU TAF\nÀ 2 € ?! ☕', 160], ['GOÛT\nCHAUSSETTE 🧦', 190, 'chaussette']], [['coffee'], ['wallet', 'chaussette']])),
    B('[mischievously] passe au ZAP cerise noire, vingt-huit centimes le sachet,', big('0,28 €\nLE SACHET 😳', 200)),
    B('[excited] cent milligrammes de caféine, contre quatre-vingts pour un expresso,', late(ZCCMP('cent', 'expresso'), 'cent')),
    B('[enthusiastic] avec de la elle-théanine, des vitamines B, fabriqué en Suède,', ZING('fabriqué')),
    B(CTA_SAY, C_PRIX(WARN_CAF)),
  ]},
  'zq-collegue': {p: 'zapc', jacket: 1, blocks: [
    B('[shouting] Tu cherches encore le cadeau parfait pour ton collègue qui vit à la machine à café ?!',
      hook2('LE CADEAU DE\nTON COLLÈGUE ?! 🎁', 150, 'ACCRO AU CAFÉ ☕', 'machine', 170)),
    B('[excited] trente-six sachets de ZAP cerise noire,', two('36 SACHETS', 'ZAP CERISE NOIRE', 'cerise', 200, 140)),
    B("[enthusiastic] cent milligrammes de caféine chacun, plus qu'un expresso,", late(ZCCMP('cent', 'expresso'), 'cent')),
    B('[amazed] et le prix est barré, moins trente-deux pour cent,', deal(PRIX.zapc)),
    B(CTA_GARDE, C_GARDE(WARN_CAF)),
  ]},
  'zq-secret': {p: 'zapc', jacket: 2, blocks: [
    B("[mischievously] J'ai trouvé le secret de Noël le mieux gardé de TikTok Shop, et il tient sous la lèvre,",
      hook2('LE SECRET\nLE MIEUX GARDÉ 🤫', 170, 'IL TIENT SOUS\nLA LÈVRE 😏', 'lèvre', 150)),
    B('[excited] ZAP cerise noire, caféine, elle-théanine, vitamines B,', ZING()),
    B('[amazed] trente-six sachets, tu divises le prix, et voilà,', price(PRIX.zapc, 'divises', 'voilà')),
    B("[enthusiastic] avant la séance, avant le taf, et t'es dans ta zone,", big('AVANT LA SÉANCE ⚡\nAVANT LE TAF 💼', 140)),
    B(CTA_SAY, C_PRIX(WARN_CAF)),
  ]},
  'zq-pov': {p: 'zapc', jacket: 0, blocks: [
    B('[sarcastic] POV, ton pote de salle a déjà tout, sauf ça,',
      hook2('POV : TON POTE\nA DÉJÀ TOUT 🙄', 150, 'SAUF ÇA 😏', 'sauf', 200)),
    B('[excited] deux boîtes de ZAP cerise noire, trente-six sachets,', two('2 BOÎTES ZAP', '36 SACHETS', 'trente-six', 160, 190)),
    B('[amazed] dix euros seize au lieu de quatorze quatre-vingt-dix,', deal(PRIX.zapc)),
    B("[enthusiastic] cent milligrammes de caféine, plus qu'un expresso, avant sa séance,", late(ZCCMP('cent', 'expresso'), 'cent')),
    B(CTA_GARDE, C_GARDE(WARN_CAF)),
  ]},
  'zq-dix': {p: 'zapc', jacket: 1, blocks: [
    B("[shouting] Ouatte-de-fuck, un cadeau de Noël à dix euros seize, qui a l'air bien plus cher ?!",
      hook2('UN CADEAU\nÀ 10,16 € ?! 🎁', 180, "L'AIR BIEN\nPLUS CHER 😏", 'cher', 170)),
    B('[excited] le duo ZAP cerise noire, deux boîtes, fabriqué en Suède,', two('DUO ZAP CERISE', 'FABRIQUÉ EN SUÈDE', 'Suède', 160, 130)),
    B('[amazed] vingt-huit centimes le sachet, cent milligrammes de caféine,', big('0,28 € LE SACHET\n100 MG DE CAFÉINE', 140)),
    B('[enthusiastic] avec de la elle-théanine et des vitamines B,', ZING()),
    B(CTA_VITE, C_VITE(WARN_CAF)),
  ]},

  /* ============================== CRÉATINE OSTROVIT CITRON ×6 (2 « problème d'abord ») */
  'ck-squat': {p: 'cre', jacket: 2, blocks: [
    B("[shouting] Putain frérot, ta dernière série de squats, tu la finis jamais, t'es cramé à mi-chemin ?!",
      prob([['TA DERNIÈRE\nSÉRIE ?! 😩', 180], ['CRAMÉ À\nMI-CHEMIN 🔥', 180, 'cramé']], [['rep']])),
    B('[mischievously] prends ça, la créatine OstroVit, goût citron,', two('CRÉATINE OSTROVIT', 'GOÛT CITRON 🍋', 'citron', 140, 160)),
    B(ALLEG_SAY, ALLEG),
    B('[amazed] cent doses, tu divises, même pas cinq centimes,', price(PRIX.cre, 'divises', 'cinq')),
    B(CTA_SAY, C_PRIX(WARN_CRE)),
  ]},
  'ck-sprint': {p: 'cre', jacket: 0, blocks: [
    B("[sarcastic] Tes sprints au fractionné, au troisième t'es déjà mort ?!",
      prob([['TES SPRINTS\nAU FRACTIONNÉ 🏃', 160], ["AU 3E T'ES\nDÉJÀ MORT 💀", 180, 'mort']], [['tired'], ['rep', 'mort']])),
    B('[mischievously] la créatine OstroVit, cent doses,', two('CRÉATINE OSTROVIT', '100 DOSES', 'cent', 140, 200)),
    B(ALLEG_SAY, ALLEG),
    B('[excited] goût citron, ou naturel, pomme verte, mangue, melon,', FLAV('citron')),
    B('[amazed] et le prix est barré,', deal(PRIX.cre)),
    B(CTA_SAY, C_PRIX(WARN_CRE)),
  ]},
  'ck-pov': {p: 'cre', jacket: 1, blocks: [
    B("[mischievously] POV, cette année t'offres enfin un vrai cadeau à ton frère, et ça coûte moins de cinq balles,",
      hook2('POV : UN VRAI\nCADEAU POUR TON FRÈRE 🎁', 130, 'À MOINS DE 5 € 😳', 'cinq', 170)),
    B('[excited] la créatine OstroVit, trois cents grammes, cent doses,', two('CRÉATINE OSTROVIT', '300 G · 100 DOSES', 'trois', 140, 150)),
    B(ALLEG_SAY, ALLEG),
    B('[amazed] et le prix est barré, moins huit pour cent,', deal(PRIX.cre)),
    B(CTA_GARDE, C_GARDE(WARN_CRE)),
  ]},
  'ck-pro': {p: 'cre', jacket: 2, blocks: [
    B("[excited] Un cadeau qui a l'air d'un truc de pro, pour moins de cinq balles ?!",
      hook2("L'AIR D'UN\nTRUC DE PRO 💪", 170, 'MOINS DE 5 € ?! 😳', 'cinq', 170)),
    B('[mischievously] la créatine OstroVit, ultra micronisée, deux cents mesh,', three([['CRÉATINE OSTROVIT', 'créatine', 120], ['ULTRA MICRONISÉE', 'micronisée', 120], ['200 MESH', 'mesh', 160]])),
    B(ALLEG_SAY, ALLEG),
    B('[amazed] cinq centimes la dose, quand la moyenne est à vingt-trois,', CMPAVG('cinq', 'moyenne')),
    B(CTA_SAY, C_PRIX(WARN_CRE)),
  ]},
  'ck-bonplan': {p: 'cre', jacket: 0, blocks: [
    B("[mischievously] Le bon plan de Noël que je m'attendais pas à trouver, de la créatine à cinq centimes la dose,",
      hook2('LE BON PLAN\nDE NOËL 🤫', 190, '0,05 €\nLA DOSE 😳', 'cinq', 200)),
    B('[excited] OstroVit, cent doses, boutique officielle,', two('OSTROVIT', 'BOUTIQUE OFFICIELLE ✅', 'boutique', 190, 120)),
    B(ALLEG_SAY, ALLEG),
    B('[enthusiastic] et y a cinq goûts au choix,', FLAV('cinq')),
    B(CTA_SAY, C_PRIX(WARN_CRE)),
  ]},
  'ck-mec': {p: 'cre', jacket: 1, blocks: [
    B('[shouting] Tu cherches encore le cadeau de Noël parfait pour ton mec qui vit à la salle ?!',
      hook2('LE CADEAU\nDE TON MEC ?! 🎁', 180, 'QUI VIT À LA SALLE 🏋️', 'salle', 130)),
    B('[excited] la créatine OstroVit, goût citron, cent doses,', two('CRÉATINE OSTROVIT', 'GOÛT CITRON 🍋', 'citron', 140, 160)),
    B(ALLEG_SAY, ALLEG),
    B('[amazed] tu divises le prix par cent, et voilà,', price(PRIX.cre, 'divises', 'voilà')),
    B(CTA_VITE, C_VITE(WARN_CRE)),
  ]},

  /* ============================== CRÈME DE RIZ NUTRIMEA ×6 (2 « problème d'abord ») */
  'rk-papier': {p: 'riz', jacket: 2, blocks: [
    B("[shouting] Putain frérot, tes flocons d'avoine du matin, t'as l'impression de mâcher du papier peint !",
      prob([["TES FLOCONS\nD'AVOINE ?! 🤢", 170], ['DU PAPIER\nPEINT 🧻', 190, 'papier']], [['oats']])),
    B('[mischievously] passe à la crème de riz Nutrimea, saveur biscuit, en crème dans ton bol,', ill(two('CRÈME DE RIZ', 'SAVEUR BISCUIT 🍪', 'biscuit', 170, 140,
      (a) => [ST('DANS TON BOL 🥣', a('bol'), 640, {size: 120, color: 'accent'})]), 'bowl')),
    B('[excited] vingt-trois grammes de glucides par dose, zéro gramme de sucres,', RGLU()),
    B('[amazed] et le prix est barré, moins douze pour cent,', deal(PRIX.riz)),
    B(CTA_SAY, C_PRIX()),
  ]},
  'rk-boulangerie': {p: 'riz', jacket: 0, blocks: [
    B('[sarcastic] Cinq balles par jour à la boulangerie avant la salle, et ton compte en banque il pleure ?!',
      prob([['5 € PAR JOUR\nEN BOULANGERIE ?! 🥐', 140], ['TON COMPTE\nPLEURE 😭', 180, 'compte']], [['wallet']])),
    B('[mischievously] la crème de riz Nutrimea, quarante-sept centimes la dose,', big('0,47 €\nLA DOSE 😳', 200)),
    B('[amazed] deux kilos, soixante-six doses,', two('2 KG', '66 DOSES', 'soixante-six', 200, 170)),
    B('[enthusiastic] saveur biscuit, vegan, sans gluten,', three([['SAVEUR BISCUIT 🍪', 'biscuit', 130], ['VEGAN 🌱', 'vegan', 160], ['SANS GLUTEN', 'gluten', 150]])),
    B(CTA_SAY, C_PRIX()),
  ]},
  'rk-pov': {p: 'riz', jacket: 1, blocks: [
    B('[mischievously] POV, ton coloc en prise de masse mange que du riz blanc, offre-lui ça,',
      hook2('POV : TON COLOC EN\nPRISE DE MASSE 🍚', 130, 'OFFRE-LUI ÇA 🎁', 'offre-lui', 180)),
    B('[excited] deux kilos de crème de riz Nutrimea, saveur biscuit,', two('2 KG', 'SAVEUR BISCUIT 🍪', 'biscuit', 200, 150)),
    B('[mischievously] cinquante grammes de crème de riz, trente de whey, deux cents millilitres de lait,', RRECETTE),
    B('[excited] quatre virgule cinq étoiles, près de neuf mille vendus,', RAVIS()),
    B(CTA_GARDE, C_GARDE()),
  ]},
  'rk-kilos': {p: 'riz', jacket: 2, blocks: [
    B("[excited] Un cadeau de Noël à moins de trente et un balles, et ça fait deux kilos ?!",
      hook2('UN CADEAU\nÀ MOINS DE 31 € 🎁', 160, 'ET ÇA FAIT\n2 KILOS ?! 😳', 'kilos', 170)),
    B('[mischievously] la crème de riz Nutrimea, soixante-six doses, tu divises, et voilà,', price(PRIX.riz, 'divises', 'voilà')),
    B('[enthusiastic] zéro sucres, vegan, sans gluten,', three([['0 G DE SUCRES', 'zéro', 140], ['VEGAN 🌱', 'vegan', 160], ['SANS GLUTEN', 'gluten', 150]])),
    B('[excited] quatre virgule cinq étoiles, près de neuf mille vendus,', RAVIS()),
    B(CTA_GARDE, C_GARDE()),
  ]},
  'rk-secret': {p: 'riz', jacket: 0, blocks: [
    B('[mischievously] Le petit-déj de la salle le mieux gardé de TikTok Shop, il a un goût de biscuit,',
      hook2('LE PETIT-DÉJ\nLE MIEUX GARDÉ 🤫', 160, 'GOÛT BISCUIT 🍪', 'biscuit', 180)),
    B('[excited] la crème de riz Nutrimea, tu la fais en crème dans ton bol,', ill(big('EN CRÈME\nDANS TON BOL 🥣', 170), 'bowl')),
    B('[enthusiastic] vingt-trois grammes de glucides par dose, zéro gramme de sucres,', RGLU()),
    B('[amazed] et le prix est barré, moins douze pour cent,', deal(PRIX.riz)),
    B(CTA_SAY, C_PRIX()),
  ]},
  'rk-wesh': {p: 'riz', jacket: 1, blocks: [
    B('[shouting] Wesh, quarante-sept centimes la dose de crème de riz ?!', priceHook(PRIX.riz, 'LA DOSE ?!')),
    B('[excited] cinquante grammes de crème de riz, trente de whey, deux cents millilitres de lait,', RRECETTE),
    B('[enthusiastic] quatre virgule cinq étoiles, près de neuf mille vendus,', RAVIS()),
    B('[amazed] deux kilos, et le prix est barré,', deal(PRIX.riz)),
    B(CTA_VITE, C_VITE()),
  ]},

  /* ============================== LASHILÉ GOOD HAIR ×5 (2 « problème d'abord ») */
  'lk-noeuds': {p: 'lh', jacket: 2, blocks: [
    B('[shouting] Tes cheveux, c\'est des nœuds, des fourches, et ta brosse est un champ de bataille ?!',
      prob([['DES NŒUDS,\nDES FOURCHES ?! 😩', 150], ['UN CHAMP\nDE BATAILLE 💥', 170, 'champ']], [['hairbrush']])),
    B('[mischievously] les gummies Good Hair de Lashilé,', two('GOOD HAIR', 'LASHILÉ', 'Lashilé', 190, 160)),
    B("[amazed] dans l'étude de la marque, moins trente-sept pour cent de fourches en quatre-vingt-quatre jours,", LH_FOURCHES('trente-sept')),
    B(BIO_CLAIM_SAY, LH_CLAIM),
    B(CTA_SAY, C_PRIX(WARN_COMP)),
  ]},
  'lk-serums': {p: 'lh', jacket: 0, blocks: [
    B("[sarcastic] Quarante balles de masques et de sérums par mois, et tes cheveux s'en foutent ?!",
      prob([['40 € DE SÉRUMS\nPAR MOIS ?! 💸', 150], ["TES CHEVEUX\nS'EN FOUTENT 🙄", 160, 'foutent']], [['wallet'], ['hairbrush', 'foutent']])),
    B("[mischievously] essaie par l'intérieur, Good Hair de Lashilé, soixante gummies véganes,", two("PAR L'INTÉRIEUR", '60 GUMMIES VÉGANES', 'soixante', 160, 120)),
    B('[enthusiastic] biotine, vitamine B6, prêle et zinc,', LH_CUT()),
    B(BIO_CLAIM_SAY, LH_CLAIM),
    B(CTA_SAY, C_PRIX(WARN_COMP)),
  ]},
  'lk-mere': {p: 'lh', jacket: 1, blocks: [
    B('[shouting] Le cadeau pour ta mère qui passe sa vie chez le coiffeur ?! Trouvé,',
      hook2('LE CADEAU\nDE TA MÈRE 🎁', 180, 'TROUVÉ ✅', 'trouvé', 200)),
    B('[excited] les gummies Good Hair de Lashilé, boutique officielle,', two('GOOD HAIR LASHILÉ', 'BOUTIQUE OFFICIELLE ✅', 'boutique', 140, 120)),
    B("[amazed] dans l'étude de la marque, quatre-vingt-dix-sept pour cent pour la longueur, quatre-vingt-dix pour cent pour la fortification,", LH_ETUDE('quatre-vingt-dix-sept', 'quatre-vingt-dix')),
    B('[excited] quatre virgule six étoiles, plus de deux mille six cents vendues,', LH_AVIS()),
    B(CTA_GARDE, C_GARDE(WARN_COMP)),
  ]},
  'lk-pov': {p: 'lh', jacket: 2, blocks: [
    B("[sarcastic] POV, ta sœur t'envoie que des vidéos de cheveux longs, c'est un message,",
      hook2("POV : TA SŒUR\nT'ENVOIE DES INDICES 👀", 130, "C'EST UN MESSAGE 🎁", 'message', 150)),
    B('[excited] offre-lui les gummies Good Hair de Lashilé, biotine, vitamine B6, prêle et zinc,', LH_CUT()),
    B(BIO_CLAIM_SAY, LH_CLAIM),
    B("[amazed] et selon la marque, c'est numéro un des ventes en France,", LH_N1),
    B(CTA_GARDE, C_GARDE(WARN_COMP)),
  ]},
  'lk-bonbons': {p: 'lh', jacket: 0, blocks: [
    B("[mischievously] Des bonbons pour tes cheveux ?! C'est le bon plan beauté que personne connaît,",
      hook2('DES BONBONS\nPOUR TES CHEVEUX ?! 🍬', 150, 'LE BON PLAN\nBEAUTÉ 🤫', 'plan', 180)),
    B('[excited] Good Hair de Lashilé, soixante gummies véganes,', two('GOOD HAIR', '60 GUMMIES VÉGANES', 'soixante', 190, 120)),
    B('[serious] la prêle pour favoriser la croissance des cheveux et leur renforcement, selon la marque,', LH_PRELE),
    B('[excited] quatre virgule six étoiles, plus de deux mille six cents vendues,', LH_AVIS()),
    B(CTA_SAY, C_PRIX(WARN_COMP)),
  ]},

  /* ============================== HUILE D'ORIGAN VIVONU ×5 (1 « problème d'abord » : prix, aucun effet annoncé) */
  'og-ouatte': {p: 'org', jacket: 1, blocks: [
    B('[shouting] Ouatte-de-fuck, neuf centimes par jour, pendant cinq mois ?!',
      hook2('0,09 €\nPAR JOUR ?! 😳', 190, 'PENDANT\n5 MOIS 📅', 'cinq', 190)),
    B("[excited] l'huile d'origan VivoNu, trois cents capsules, deux par jour,", two("HUILE D'ORIGAN", '300 CAPSULES', 'trois', 160, 180)),
    B('[amazed] ça fait cent cinquante jours, tu divises, et voilà,', price(PRIX.org, 'divises', 'voilà')),
    B('[enthusiastic] quatre virgule deux étoiles, plus de quatorze mille vendus, quatrième au classement des ventes,', ORG_AVIS()),
    B(CTA_NOEL, C_NOEL(WARN_COMP)),
  ]},
  'og-bras': {p: 'org', jacket: 2, blocks: [
    B('[sarcastic] Tes compléments te coûtent un bras chaque mois, et ton porte-monnaie fait la gueule ?!',
      prob([['TES COMPLÉMENTS\nCOÛTENT UN BRAS ?! 💸', 140], ['TON PORTE-MONNAIE\nFAIT LA GUEULE 😭', 140, 'porte-monnaie']], [['wallet']])),
    B("[mischievously] l'huile d'origan VivoNu, c'est neuf centimes par jour,", big('0,09 €\nPAR JOUR 😳', 200)),
    B("[excited] extrait d'origan, plus huile de nigelle, trois cents capsules molles,", ORG_CUT('origan', 'nigelle', 'capsules')),
    B('[enthusiastic] sans gluten, sans produits laitiers, sans OGM,', ORG_FREE),
    B(CTA_SAY, C_PRIX(WARN_COMP)),
  ]},
  'og-mere': {p: 'org', jacket: 0, blocks: [
    B('[excited] Un cadeau à moins de quinze balles pour ta mère qui ne jure que par les plantes ?!',
      hook2('UN CADEAU\nÀ MOINS DE 15 € 🎁', 160, 'POUR TA MÈRE 🌿', 'mère', 180)),
    B("[mischievously] l'huile d'origan VivoNu, avec de l'huile de nigelle, trois cents capsules,", ORG_CUT('origan', 'nigelle', 'capsules')),
    B('[amazed] deux par jour, tu divises, et voilà,', price(PRIX.org, 'divises', 'voilà')),
    B('[enthusiastic] quatre virgule deux étoiles, plus de quatorze mille vendus, quatrième au classement des ventes,', ORG_AVIS()),
    B(CTA_NOEL, C_NOEL(WARN_COMP)),
  ]},
  'og-pov': {p: 'org', jacket: 1, blocks: [
    B('[sarcastic] POV, ta tante a déjà toutes les tisanes du monde, offre-lui ça,',
      hook2('POV : TA TANTE\nA DÉJÀ TOUT 🙄', 150, 'OFFRE-LUI ÇA 🎁', 'offre-lui', 180)),
    B("[excited] l'huile d'origan VivoNu, extrait d'origan et huile de nigelle,", ORG_CUT('VivoNu', 'nigelle')),
    B('[enthusiastic] sans gluten, sans produits laitiers, sans OGM,', ORG_FREE),
    B('[amazed] et ça fait neuf centimes par jour, pendant cinq mois,', big('0,09 € PAR JOUR\nPENDANT 5 MOIS 📅', 140)),
    B(CTA_GARDE, C_GARDE(WARN_COMP)),
  ]},
  'og-vendus': {p: 'org', jacket: 2, blocks: [
    B('[amazed] Plus de quatorze mille vendus sur TikTok Shop, attends, regarde le prix,',
      hook2('14 000 VENDUS ?! 😳', 170, 'REGARDE LE PRIX 👀', 'regarde', 160)),
    B("[excited] l'huile d'origan VivoNu, trois cents capsules, cent cinquante jours, tu divises, et voilà,", price(PRIX.org, 'divises', 'voilà')),
    B("[enthusiastic] extrait d'origan vingt pour un, plus huile de nigelle,", ORG_CUT('origan', 'nigelle')),
    B('[excited] quatre virgule deux étoiles, quatrième au classement des ventes,', ORG_AVIS('virgule', 'étoiles')),
    B(CTA_SAY, C_PRIX(WARN_COMP)),
  ]},
};
