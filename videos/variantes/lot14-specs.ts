/**
 * Lot 14 (04/12, Noël) — 20 vidéos, moteur STUDIO + brochure TikTok Shop (accroches 2–3 s, « à offrir à … », CTA prix du moment).
 * Lashilé Good Hair ×5, autobronzant Vitavea ×5, créatine OstroVit citron ×5, Maybelline Grippy ×3, L-Glutamine Cuure ×2.
 * Lashilé : allégation UE biotine / zinc (« maintien de cheveux normaux ») ; pas de promesse de pousse. Vitavea : mentions de la
 * boîte / fiche mot pour mot. Glutamine : AUCUNE allégation (pas d'allégation UE) → faits uniquement. Grippy : cosmétique,
 * mentions de l'emballage (« jusqu'à 24 h »). Prix à l'écran seulement (ils varient selon l'utilisateur).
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

/* ------------------------------------------------------------------ PRIX (écran seulement — derniers prix des fiches) */
type Px = {old: number; now: number; pct: string; unit: string; n: number; per: string; div: string};
export const PRIX: Record<'lh' | 'vit' | 'cre' | 'gr' | 'gl', Px> = {
  lh: {old: 24.9, now: 24.9, pct: '', unit: '24,90 €', n: 60, per: 'LE GUMMY', div: 'GUMMIES'},
  vit: {old: 13.89, now: 6.4, pct: '-54 %', unit: '0,11 €', n: 60, per: 'PAR JOUR', div: 'GÉLULES'},
  cre: {old: 5.41, now: 4.99, pct: '-8 %', unit: '0,05 €', n: 100, per: 'LA DOSE', div: 'DOSES'},
  gr: {old: 10.93, now: 10.93, pct: '', unit: '10,93 €', n: 1, per: '', div: ''},
  gl: {old: 12.9, now: 12.26, pct: '-5 %', unit: '0,41 €', n: 30, per: 'LA DOSE', div: 'DOSES'},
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
  lh: {accent: '#F95259', productImage: 'videos/lashile-fleurs/produit.png',
    priceTag: {text: '24,90 € · 60 GUMMIES', sub: 'BIOTINE · B6 · PRÊLE'}},
  vit: {accent: '#F0B45A', productImage: 'videos/vitavea-autobronzant/produit.png',
    priceTag: {text: tag(PRIX.vit), sub: '60 GÉLULES · 2 MOIS DE CURE'}},
  cre: {accent: '#F7D417', productImage: 'videos/creatine-ostrovit-citron/produit.png',
    priceTag: {text: tag(PRIX.cre), sub: '100 DOSES · CRÉATINE 300 G'}},
  gr: {accent: '#F0359A', productImage: 'videos/maybelline-grippy/produit.png', productScale: 1.05,
    priceTag: {text: '10,93 € · 30 ML', sub: 'BASE DE MAQUILLAGE'}},
  gl: {accent: '#16897C', productImage: 'videos/cuure-glutamine/produit.png', productScale: 0.9,
    priceTag: {text: tag(PRIX.gl), sub: `30 DOSES · ${PRIX.gl.unit} LA DOSE`}},
} as const;
export type ProductKey = keyof typeof PRODUCTS;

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

/* ------------------------------------------------------------------ autobronzant Vitavea (mentions mot pour mot) */
const HALE = (wSans = 'sans'): SceneFn => (a, t0) => ({kind: 'benefit', keywords: [
  ST('HÂLE NATUREL\n& UNIFORME', t0, 300, {size: 130, color: 'accent'}), ST('SANS SOLEIL ☀️', a(wSans), 520, {size: 120})]});
const GEL = (w1 = 'une', w2 = 'soixante', w3 = 'deux') => cut([['1 GÉLULE', 'par jour', w1], ['60 GÉLULES', undefined, w2], ['2 MOIS DE CURE', undefined, w3]], 'lid');
const VISIBLE = big('EFFETS VISIBLES\nDÈS LE 1ER MOIS', 130, {}, SELON('selon', 620, 'selon la marque · mention de la fiche'));

/* ------------------------------------------------------------------ OstroVit */
const G = 'videos/creatine-ostrovit-citron/';
const GOUTS = [G + 'gout-naturel.png', G + 'gout-pomme-verte.png', G + 'gout-mangue.png', G + 'gout-melon.png'];
const FLAV = (w: string): SceneFn => (a) => ({kind: 'flavors', images: GOUTS, spreadAt: a(w), keywords: [
  kw('5 GOÛTS', a(w), {y: 280, size: 170, color: 'accent', stack: true})]});

/* ------------------------------------------------------------------ Grippy (cosmétique) */
const GR_CUT = cut([['BASE DE MAQUILLAGE', undefined, 'base'], ['TENUE JUSQU\'À 24 H', 'selon la marque', 'vingt-quatre'], ['+ 2 % NIACINAMIDE', undefined, 'niacinamide']], 'zoom');
const GR_AVIS = (wR = 'quatre', wS = 'sept') => avis(4.8, 1000, 7742, wR, wS);

/* ------------------------------------------------------------------ L-Glutamine Cuure (aucune allégation) */
const GL_CUT = cut([['100 % PURE', undefined, 'pure'], ['ORIGINE VÉGÉTALE', undefined, 'végétale'], ['SANS SUCRE · SANS ÉDULCORANT', undefined, 'sucre']], 'lid');
const GL_AVIS = (wR = 'quatre', wS = 'quarante-quatre') => avis(4.3, 2900, 44100, wR, wS);

export const SPECS: Record<string, {p: ProductKey; jacket: number; blocks: Block[]}> = {
  /* ============================== LASHILÉ GOOD HAIR ×5 */
  'lh-meuf': {p: 'lh', jacket: 0, blocks: [
    B("[shouting] Nan mais allô, t'as toujours pas de cadeau pour ta meuf qui parle de ses cheveux H24 ?!", hook('LE CADEAU\nDE TA MEUF ?! 🎁', 180)),
    B('[excited] Les gummies Good Hair de Lashilé, pousse accélérée et fortification des cheveux, selon la marque,', LH_FICHE),
    B('[enthusiastic] avec biotine, vitamine B6, prêle et zinc,', LH_CUT),
    B("[amazed] dans leur étude sur quatre-vingt-quatre jours, quatre-vingt-dix-sept pour cent constatent une amélioration de la longueur, et quatre-vingt-dix pour cent de la fortification,", LH_ETUDE('quatre-vingt-dix-sept', 'quatre-vingt-dix')),
    B('[excited] quatre virgule six étoiles, plus de deux mille cinq cents vendues,', LH_AVIS()),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'lh-bonbon': {p: 'lh', jacket: 1, blocks: [
    B("[shouting] Ouatte-de-fuck, des bonbons pour tes cheveux, c'est quoi ce délire ?!", hook('DES BONBONS POUR\nTES CHEVEUX ?! 🍬', 150)),
    B("[laughs] Ouais frérot, Good Hair de Lashilé, des gummies véganes,", two('GOOD HAIR', 'GUMMIES VÉGANES', 'véganes', 190, 130)),
    B('[enthusiastic] biotine, vitamine B6, prêle et zinc dans chaque bonbon,', LH_CUT),
    B('[serious] la prêle, pour favoriser la croissance des cheveux et leur renforcement, selon la marque,', LH_PRELE),
    B("[excited] et toujours selon la marque, c'est numéro un des ventes en France,", LH_N1),
    B("[shouting] touche le panier orange, et garde cette vidéo pour tes cadeaux !", cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_COMP)),
  ]},
  'lh-soeur': {p: 'lh', jacket: 2, blocks: [
    B("[sarcastic] POV, ta sœur a déjà tous les masques capillaires de la terre,", hook('POV : TA SŒUR\nA DÉJÀ TOUT 🙄', 170)),
    B("[mischievously] offre-lui un truc qu'elle a pas, les gummies Good Hair de Lashilé,", two("UN TRUC QU'ELLE", "N'A PAS 😏", 'Good', 150, 180)),
    B("[amazed] dans l'étude de la marque, moins trente-sept pour cent de fourches, constaté chez quatre-vingt-dix pour cent des utilisatrices,", LH_FOURCHES('moins')),
    B('[enthusiastic] biotine, vitamine B6, prêle et zinc,', LH_CUT),
    B('[serious] la biotine et le zinc contribuent au maintien de cheveux normaux,', LH_CLAIM),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'lh-budget': {p: 'lh', jacket: 0, blocks: [
    B("[shouting] Une idée cadeau de Noël à moins de vingt-cinq balles qui a l'air bien plus chère ?!", hook('UN CADEAU À\nMOINS DE 25 € ?! 🎁', 160)),
    B('[excited] Les gummies Good Hair de Lashilé, pousse accélérée et fortification des cheveux, selon la marque,', LH_FICHE),
    B("[enthusiastic] des bonbons véganes, avec biotine, vitamine B6, prêle et zinc,", LH_CUT),
    B('[amazed] plus de deux mille cinq cents vendues, quatre virgule six étoiles,', LH_AVIS('quatre', 'deux')),
    B("[excited] et selon la marque, c'est numéro un des ventes en France,", LH_N1),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'lh-mere': {p: 'lh', jacket: 1, blocks: [
    B('[shouting] Tu cherches encore le cadeau de Noël de ta mère ?!', hook('LE CADEAU\nDE TA MÈRE ?! 🎄', 190)),
    B("[mischievously] Cette année, oublie le parfum, offre-lui Good Hair de Lashilé,", two('OUBLIE LE PARFUM', 'GOOD HAIR 💗', 'Good', 140, 190)),
    B("[amazed] étude de la marque sur quatre-vingt-quatre jours, quatre-vingt-dix-sept pour cent d'amélioration constatée sur la longueur, quatre-vingt-dix sur la fortification,", LH_ETUDE('quatre-vingt-dix-sept', 'quatre-vingt-dix')),
    B('[enthusiastic] soixante gummies véganes, biotine, vitamine B6, prêle et zinc,', LH_CUT),
    B('[excited] quatre virgule six étoiles, boutique officielle,', LH_AVIS('quatre', 'boutique')),
    B("[shouting] touche le panier orange, et garde cette vidéo pour tes cadeaux !", cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_COMP)),
  ]},

  /* ============================== AUTOBRONZANT VITAVEA ×5 */
  'va-ouatte': {p: 'vit', jacket: 2, blocks: [
    B("[shouting] Ouatte-de-fuck, deux mois d'autobronzant dans un seul pot, et ça s'avale ?!", hook2("2 MOIS D'AUTOBRONZANT\nQUI S'AVALE ?! 💊", 130, "DANS UN SEUL POT\nET ÇA S'AVALE 💊", 'seul', 130)),
    B('[excited] Vitavea, soixante gélules, une par jour,', GEL('une', 'soixante', 'jour')),
    B("[enthusiastic] hâle naturel et uniforme, sans soleil, c'est écrit sur la boîte,", HALE()),
    B('[serious] effets visibles dès le premier mois de cure, selon la marque,', VISIBLE),
    B('[amazed] et regarde ce que ça te coûte par jour,', price(PRIX.vit, 'regarde', 'jour')),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'va-ski': {p: 'vit', jacket: 0, blocks: [
    B('[sarcastic] POV, ta meuf revient du ski toute dorée, et toi t\'es resté couleur radiateur,', hook2('POV : ELLE REVIENT\nDU SKI TOUTE DORÉE ⛷️', 155, 'ET TOI,\nCOULEUR RADIATEUR 🥶', 'toi', 150)),
    B("[mischievously] Prends de l'avance, autobronzant Vitavea, en gélules,", two('AUTOBRONZANT', 'EN GÉLULES 💊', 'gélules', 170, 140)),
    B('[enthusiastic] hâle naturel et uniforme, sans soleil,', HALE()),
    B('[excited] une gélule par jour, soixante gélules, deux mois de cure,', GEL()),
    B('[serious] effets visibles dès le premier mois de cure, selon la marque,', VISIBLE),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'va-secret': {p: 'vit', jacket: 1, blocks: [
    B("[mischievously] Le bon plan bronzage de l'hiver que je m'attendais pas du tout à trouver sur TikTok Shop,", hook2("LE BON PLAN\nBRONZAGE D'HIVER 🤫", 160, 'TROUVÉ SUR\nTIKTOK SHOP 😳', 'trouver', 160)),
    B("[excited] l'autobronzant Vitavea, c'est en gélules, zéro crème, zéro traces,", big('0 CRÈME\n0 TRACES ✋', 190)),
    B('[enthusiastic] hâle naturel et uniforme, sans soleil, tous types de peau,', HALE()),
    B('[amazed] et le prix est barré, regarde-moi ça,', deal(PRIX.vit)),
    B('[excited] soixante gélules, deux mois de cure, produit en France,', two('60 GÉLULES · 2 MOIS', 'PRODUIT EN FRANCE 🇫🇷', 'produit', 120, 120)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'va-meuf': {p: 'vit', jacket: 2, blocks: [
    B("[shouting] Ta meuf râle parce qu'elle a perdu son bronzage de l'été ?!", hook("ELLE A PERDU SON\nBRONZAGE D'ÉTÉ ?! 😩", 140)),
    B('[mischievously] Son cadeau de Noël est tout trouvé, autobronzant Vitavea,', two('CADEAU TROUVÉ ✅', 'AUTOBRONZANT', 'autobronzant', 160, 150)),
    B('[enthusiastic] hâle naturel et uniforme, sans soleil,', HALE()),
    B('[serious] effets visibles dès le premier mois de cure, selon la marque,', VISIBLE),
    B("[excited] soixante gélules, deux mois de cure, et le prix est barré,", deal(PRIX.vit, (a) => [ST('60 GÉLULES · 2 MOIS', a('soixante'), 840, {size: 80})])),
    B("[shouting] touche le panier orange, et garde cette vidéo pour tes cadeaux !", cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_COMP)),
  ]},
  'va-teint': {p: 'vit', jacket: 0, blocks: [
    B("[shouting] Wesh, t'as vu ton teint sur la caméra frontale ce matin ?!", hook('TON TEINT EN\nCAMÉRA FRONTALE ?! 📱', 150)),
    B('[laughs] Frérot, on va régler ça, autobronzant Vitavea,', two('ON RÈGLE ÇA 😎', 'AUTOBRONZANT', 'autobronzant', 160, 150)),
    B('[enthusiastic] une gélule par jour, hâle naturel et uniforme, sans soleil,', HALE()),
    B('[excited] tous types de peau, produit en France,', two('TOUS TYPES DE PEAU', 'PRODUIT EN FRANCE 🇫🇷', 'produit', 130, 120)),
    B('[amazed] soixante gélules, divise le prix par soixante, et voilà ton jour,', price(PRIX.vit, 'divise', 'voilà')),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},

  /* ============================== CRÉATINE OSTROVIT ×5 */
  'ox-ouatte': {p: 'cre', jacket: 1, blocks: [
    B('[shouting] Ouatte-de-fuck, cinq centimes la dose de créatine, qui a validé ce prix ?!', priceHook(PRIX.cre, 'LA DOSE ?!')),
    B('[excited] OstroVit, créatine monohydrate, trois cents grammes, cent doses,', two('OSTROVIT', '100 DOSES', 'cent', 190, 200)),
    B('[amazed] tu divises le prix par cent, et voilà,', price(PRIX.cre, 'divises', 'voilà')),
    B(ALLEG_SAY, late(ALLEG, 'trois')),
    B('[enthusiastic] ultra micronisée, et cinq goûts au choix,', FLAV('cinq')),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_CRE)),
  ]},
  'ox-cadeau': {p: 'cre', jacket: 2, blocks: [
    B("[shouting] Un cadeau de Noël à moins de cinq balles pour ton pote de salle, c'est possible ?!", hook('UN CADEAU À\nMOINS DE 5 € ?! 🎁', 170)),
    B('[excited] La créatine OstroVit, cent doses dans un seul sachet,', two('CRÉATINE OSTROVIT', '100 DOSES', 'cent', 140, 200)),
    B(ALLEG_SAY, ALLEG),
    B("[mischievously] il a l'air plus cher qu'il ne l'est, boutique officielle, vérifiée par TikTok,", big('BOUTIQUE OFFICIELLE\nVÉRIFIÉE ✅', 130)),
    B('[amazed] et y a un prix barré dessus,', deal(PRIX.cre)),
    B("[shouting] touche le panier orange, et garde cette vidéo pour tes cadeaux !", cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_CRE)),
  ]},
  'ox-gouts': {p: 'cre', jacket: 0, blocks: [
    B("[shouting] Attends attends, citron, mangue, melon, pomme verte, naturel, tu prends lequel ?!", hook2('TU PRENDS\nQUEL GOÛT ?! 🤔', 190, 'CITRON · MANGUE · MELON\nPOMME VERTE · NATUREL', 'mangue', 100)),
    B('[excited] La créatine OstroVit, cinq goûts au choix,', FLAV('cinq')),
    B('[enthusiastic] ultra micronisée, deux cents mesh, trois grammes par dose,', three([['ULTRA MICRONISÉE', 'micronisée', 120], ['200 MESH', 'mesh', 150], ['3 G PAR DOSE', 'trois', 140]])),
    B(ALLEG_SAY, ALLEG),
    B('[amazed] cent doses, et regarde le prix de la dose,', price(PRIX.cre, 'doses', 'dose')),
    B("[shouting] dis-moi ton goût en commentaire, et touche le panier orange !", cta([['TON GOÛT EN COMMENTAIRE 👇', 'goût']], WARN_CRE)),
  ]},
  'ox-pov': {p: 'cre', jacket: 1, blocks: [
    B('[sarcastic] POV, t\'as claqué tout ton budget cadeaux, et il reste ton pote de salle,', hook('POV : PLUS DE\nBUDGET CADEAUX 💸', 160)),
    B('[mischievously] pas de panique, la créatine OstroVit,', two('PAS DE PANIQUE', 'CRÉATINE OSTROVIT', 'OstroVit', 170, 130)),
    B('[amazed] cent doses, à cinq centimes la dose,', price(PRIX.cre, 'doses', 'cinq')),
    B(ALLEG_SAY, late(ALLEG, 'trois')),
    B('[excited] goût citron, ou naturel, pomme verte, mangue, melon,', FLAV('citron')),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_CRE)),
  ]},
  'ox-secret': {p: 'cre', jacket: 2, blocks: [
    B('[mischievously] Le bon plan créatine que personne te montre sur TikTok,', hook2('LE BON PLAN\nCRÉATINE 🤫', 170, 'QUE PERSONNE\nTE MONTRE 🤐', 'personne', 150)),
    B('[excited] OstroVit, créatine monohydrate ultra micronisée, sans additifs sucrants, selon la marque,', two('OSTROVIT', 'SANS ADDITIFS\nSUCRANTS', 'additifs', 190, 130, SELON('selon', 700))),
    B('[amazed] et la dose coûte même pas cinq centimes,', big('MÊME PAS\n5 CENTIMES 😳', 180)),
    B(ALLEG_SAY, ALLEG),
    B('[excited] cent doses, et le prix est barré,', deal(PRIX.cre)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_CRE)),
  ]},

  /* ============================== MAYBELLINE GRIPPY ×3 (cosmétique) */
  'gr-meuf': {p: 'gr', jacket: 0, blocks: [
    B("[shouting] Ta meuf se plaint que son maquillage a disparu avant le dessert ?!", hook('SON MAQUILLAGE\nA DISPARU ?! 💄', 170)),
    B('[excited] Offre-lui le Grippy Serum de Maybelline, base de maquillage,', two('GRIPPY SERUM', 'MAYBELLINE', 'Maybelline', 180, 140)),
    B("[enthusiastic] base de maquillage, tenue jusqu'à vingt-quatre heures selon la marque, et deux pour cent de niacinamide,", GR_CUT),
    B('[amazed] quatre virgule huit étoiles, plus de sept mille vendus,', GR_AVIS()),
    B("[excited] le cadeau à moins de onze balles qui a l'air bien plus cher,", big('LE CADEAU À\nMOINS DE 11 € 🎁', 160)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']])),
  ]},
  'gr-reveillon': {p: 'gr', jacket: 1, blocks: [
    B("[shouting] Réveillon jusqu'au bout de la nuit, et ton teint tient pas jusqu'au dessert ?!", hook('TON TEINT TIENT\nPAS LE RÉVEILLON ?!', 150)),
    B('[excited] Grippy Serum de Maybelline, la base qui accroche le maquillage,', two('GRIPPY SERUM', 'MAYBELLINE ✨', 'Maybelline', 180, 140)),
    B("[enthusiastic] tenue jusqu'à vingt-quatre heures selon la marque, base de maquillage, deux pour cent de niacinamide,", GR_CUT),
    B('[amazed] quatre virgule huit étoiles, et plus de sept mille vendus,', GR_AVIS()),
    B("[excited] et avec deux produits, t'as moins vingt pour cent au-delà de vingt-cinq euros,", big('-20 % AU-DELÀ\nDE 25 €', 170)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']])),
  ]},
  'gr-soeur': {p: 'gr', jacket: 2, blocks: [
    B("[mischievously] L'idée cadeau pour ta sœur qui passe une heure devant le miroir,", hook("L'IDÉE CADEAU\nPOUR TA SŒUR 💗", 170)),
    B('[excited] le Grippy Serum Maybelline, boutique officielle,', two('GRIPPY SERUM', 'BOUTIQUE OFFICIELLE', 'boutique', 180, 110)),
    B("[enthusiastic] une base de maquillage, tenue jusqu'à vingt-quatre heures selon la marque, avec de la niacinamide,", GR_CUT),
    B('[amazed] quatre virgule huit étoiles, sixième au classement des meilleurs avis,', big('4,8 ★\n6E MEILLEURS AVIS', 170)),
    B("[excited] livré entre le sept et le dix décembre, bien avant Noël,", big('LIVRÉ AVANT\nNOËL 🎄', 190)),
    B("[shouting] touche le panier orange, et garde cette vidéo pour tes cadeaux !", cta([['GARDE CETTE VIDÉO 📌', 'garde']])),
  ]},

  /* ============================== L-GLUTAMINE CUURE ×2 (aucune allégation) */
  'gl-prix': {p: 'gl', jacket: 0, blocks: [
    B('[shouting] Wesh, quarante et un centimes la dose de glutamine cent pour cent pure ?!', priceHook(PRIX.gl, 'LA DOSE ?!')),
    B("[excited] L-Glutamine de chez Cuure, soixante grammes, trente doses,", two('L-GLUTAMINE', '30 DOSES', 'trente', 180, 190)),
    B("[enthusiastic] cent pour cent pure, d'origine végétale, sans sucre, sans édulcorant,", GL_CUT),
    B('[amazed] fabriqué en France, et plus de quarante-quatre mille vendus,', late(GL_AVIS('fabriqué', 'quarante-quatre'), 'fabriqué')),
    B('[excited] et le prix est barré en ce moment,', deal(PRIX.gl)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'gl-shaker': {p: 'gl', jacket: 1, blocks: [
    B("[shouting] Ouatte-de-fuck, plus de quarante-quatre mille sachets de glutamine vendus ?!", hook2('44 100 VENDUS\n?! 😳', 200, 'SACHETS DE\nGLUTAMINE 🤯', 'sachets', 170)),
    B("[excited] L-Glutamine Cuure, cent pour cent pure, sans arôme,", two('L-GLUTAMINE', '100 % PURE', 'pure', 180, 170)),
    B('[enthusiastic] deux grammes dans cent millilitres de boisson froide, et tu remues,', ill(two('2 G', 'DANS 100 ML', 'millilitres', 200, 150), 'glass')),
    B("[amazed] végétale, vegan, sans sucre, fabriquée en France,", three([['VÉGÉTALE · VEGAN', 'végétale', 130], ['SANS SUCRE', 'sucre', 150], ['FABRIQUÉE EN FRANCE 🇫🇷', 'fabriquée', 110]])),
    B('[excited] trente doses, regarde le prix de la dose,', price(PRIX.gl, 'doses', 'dose')),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
};
