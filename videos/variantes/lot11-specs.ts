/**
 * Lot 11 (30/11, pour décembre) — 25 vidéos par blocs (src/lib/blocks.ts).
 * Crème de riz Nutrimea ×5, ZAP cerise noire ×5, ZAP menthe verte ×5, créatine OstroVit citron ×5, autobronzant Vitavea ×5.
 * Consigne utilisateur du 30/11 : accroches choc, JAMAIS « Black Friday », mais on garde les réductions (il y en a aussi
 * hors Black Friday). → Aucun montant dans la voix (« prix barré », « réduction », « regarde ce prix ») ; les montants ne sont
 * qu'à l'écran, dans PRIX ci-dessous (derniers prix relevés sur les fiches) → si un prix change, on modifie PRIX et on
 * refait le rendu (0 crédit voix). Badge des scènes promo : « PROMO ».
 * Faits : produits/<nom>/infos.md. ZAP menthe : ne pas afficher la note (3,0★, 2 avis). Créatine : allégation UE au mot près.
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
export const PRIX: Record<'riz' | 'zapc' | 'zapm' | 'cre' | 'vit', Px> = {
  riz: {old: 35.06, now: 30.9, pct: '-12 %', unit: '0,47 €', n: 66, per: 'LA DOSE', div: 'DOSES'},
  zapc: {old: 14.9, now: 10.16, pct: '-32 %', unit: '0,28 €', n: 36, per: 'LE SACHET', div: 'SACHETS'},
  zapm: {old: 15.13, now: 14.37, pct: '-5 %', unit: '0,40 €', n: 36, per: 'LE SACHET', div: 'SACHETS'},
  cre: {old: 5.41, now: 4.99, pct: '-8 %', unit: '0,05 €', n: 100, per: 'LA DOSE', div: 'DOSES'},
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

/* ------------------------------------------------------------------ produits */
export const PRODUCTS = {
  riz: {accent: '#A65CE8', productImage: 'videos/riz-masse/produit.png', productScale: 0.9,
    priceTag: {text: tag(PRIX.riz), sub: `66 DOSES · ${PRIX.riz.unit} LA DOSE`}},
  zapc: {accent: '#F0465A', productImage: 'videos/zap-cerise-noire-duo/produit.png', productScale: 0.84,
    priceTag: {text: tag(PRIX.zapc), sub: `36 SACHETS · ${PRIX.zapc.unit} LE SACHET`}},
  zapm: {accent: '#5CC46A', productImage: 'videos/zapm-150/produit.png', productScale: 0.44,
    priceTag: {text: tag(PRIX.zapm), sub: `36 SACHETS · ${PRIX.zapm.unit} LE SACHET`}},
  cre: {accent: '#F7D417', productImage: 'videos/creatine-ostrovit-citron/produit.png',
    priceTag: {text: tag(PRIX.cre), sub: '100 DOSES · CRÉATINE 300 G'}},
  vit: {accent: '#F0B45A', productImage: 'videos/vitavea-autobronzant/produit.png',
    priceTag: {text: tag(PRIX.vit), sub: '60 GÉLULES · 2 MOIS DE CURE'}},
} as const;
export type ProductKey = keyof typeof PRODUCTS;

/* ------------------------------------------------------------------ crème de riz (aliment) */
const RAVIS = (wR = 'quatre', wS = 'neuf') => avis(4.5, 746, 8959, wR, wS);
const RGLU = (w1 = 'vingt-trois', w2 = 'zéro', w3?: [string, string]) => cut([['23 G DE GLUCIDES', undefined, w1], ['0 G DE SUCRES', undefined, w2],
  ...(w3 ? [[w3[0], undefined, w3[1]] as [string, string | undefined, string]] : [])], 'lid');
const RRECETTE = cut([['50 G DE CRÈME DE RIZ', undefined, 'cinquante'], ['+ 30 G DE WHEY', undefined, 'trente'], ['+ 200 ML DE LAIT', undefined, 'deux']], 'lid');

/* ------------------------------------------------------------------ ZAP */
const WARN150 = 'Contient de la caféine (150 mg/sachet).\nDéconseillé aux enfants et aux femmes\nenceintes ou allaitantes.';
const ZCCMP = (w1: string, w2: string) => cmp('CAFÉINE PAR DOSE', [['ZAP cerise (1 sachet)', 100, '100 MG', true, w1], ['Expresso (repère EFSA)', 80, '≈ 80 MG', false, w2]]);
const ZMCMP = (w1: string, w2: string) => cmp('CAFÉINE', [['ZAP menthe (1 sachet)', 150, '150 MG', true, w1], ['2 expressos (repère EFSA)', 160, '≈ 160 MG', false, w2]]);
const ZING = (w3?: string) => cut([['L-THÉANINE', undefined, 'elle-théanine'], ['VITAMINES B', undefined, 'vitamines'],
  ...(w3 ? [['FABRIQUÉ EN SUÈDE', undefined, w3] as [string, string | undefined, string]] : [])]);

/* ------------------------------------------------------------------ créatine */
const G = 'videos/creatine-ostrovit-citron/';
const GOUTS = [G + 'gout-naturel.png', G + 'gout-pomme-verte.png', G + 'gout-mangue.png', G + 'gout-melon.png'];
const FLAV = (w: string): SceneFn => (a) => ({kind: 'flavors', images: GOUTS, spreadAt: a(w), keywords: [
  kw('5 GOÛTS', a(w), {y: 280, size: 170, color: 'accent', stack: true})]});
const WARN_CRE = "Complément alimentaire. Ne remplace pas une alimentation variée et équilibrée.\nVoir précautions d'emploi sur l'emballage.";
const ALLEG: SceneFn = (a, t0) => ({kind: 'power', fillFrom: t0 + 0.1, fillTo: a('répétés'), dumbbells: [a('courts'), a('intenses'), a('répétés')], keywords: [
  kw('3 G DE CRÉATINE PAR JOUR', t0 + 0.05, {y: 240, size: 100, stack: true}),
  kw('AUGMENTENT LA\nPERFORMANCE PHYSIQUE', a('performance'), {y: 410, size: 100, color: 'accent', stack: true}),
  kw("LORS D'EXERCICES COURTS,\nINTENSES ET RÉPÉTÉS", a('courts'), {y: 590, size: 80, stack: true})]});
const ALLEG_SAY = "[serious] trois grammes de créatine par jour augmentent la performance physique lors d'exercices courts, intenses et répétés,";

/* ------------------------------------------------------------------ autobronzant (mentions de l'emballage / fiche, mot pour mot) */
const HALE = (wSans = 'sans'): SceneFn => (a, t0) => ({kind: 'benefit', keywords: [
  ST('HÂLE NATUREL\n& UNIFORME', t0, 300, {size: 130, color: 'accent'}), ST('SANS SOLEIL ☀️', a(wSans), 520, {size: 120})]});
const GEL = (w1 = 'une', w2 = 'soixante', w3 = 'deux') => cut([['1 GÉLULE', 'par jour', w1], ['60 GÉLULES', undefined, w2], ['2 MOIS DE CURE', undefined, w3]], 'lid');
const VISIBLE = big('EFFETS VISIBLES\nDÈS LE 1ER MOIS', 130, {}, SELON('selon', 620, 'selon la marque · mention de la fiche'));

export const SPECS: Record<string, {p: ProductKey; jacket: number; blocks: Block[]}> = {
  /* ============================== CRÈME DE RIZ NUTRIMEA ×5 */
  'rz-ouatte': {p: 'riz', jacket: 0, blocks: [
    B("[shouting] Ouatte-de-fuck, t'as vu le prix de la dose de crème de riz ?!", priceHook(PRIX.riz, 'LA DOSE ?!')),
    B('[excited] Nutrimea, saveur biscuit, deux kilos, soixante-six doses,', two('CRÈME DE RIZ', '2 KG · 66 DOSES', 'deux', 170, 130)),
    B('[amazed] et en plus, le prix est barré, regarde-moi ça,', deal(PRIX.riz)),
    B('[enthusiastic] vingt-trois grammes de glucides par dose, zéro sucre, vegan,', RGLU('vingt-trois', 'zéro', ['VEGAN 🌱', 'vegan'])),
    B('[excited] quatre virgule cinq étoiles, presque neuf mille vendus,', RAVIS()),
    B('[shouting] boutique officielle, panier orange, FONCE !', cta([['BOUTIQUE OFFICIELLE', 'boutique']])),
  ]},
  'rz-pates': {p: 'riz', jacket: 1, blocks: [
    B("[shouting] Arrête de bouffer des pâtes nature à sept heures du mat' pour ta prise de masse, putain !", hook("DES PÂTES NATURE\nÀ 7 H DU MAT ?! 🍝", 150)),
    B('[excited] La crème de riz Nutrimea, saveur biscuit,', two('CRÈME DE RIZ', 'SAVEUR BISCUIT 🍪', 'biscuit', 170, 130)),
    B('[enthusiastic] cinquante grammes, trente grammes de whey, deux cents millilitres de lait, à feu doux,', RRECETTE),
    B('[amazed] vingt-trois grammes de glucides par dose, et zéro sucre,', RGLU()),
    B('[excited] deux kilos, soixante-six doses, avec une réduction dessus,', deal(PRIX.riz, (a) => [ST('2 KG · 66 DOSES', a('deux'), 840, {size: 90})])),
    B('[shouting] panier orange, et range tes pâtes !', cta([['RANGE TES PÂTES 🍝', 'range']])),
  ]},
  'rz-kilos': {p: 'riz', jacket: 2, blocks: [
    B('[shouting] Nan mais attends, deux KILOS de crème de riz dans un seul sachet ?!', hook('2 KILOS\nDANS UN SACHET ?!', 170)),
    B("[excited] À trente grammes la dose, ça fait soixante-six doses,", two('30 G LA DOSE', '= 66 DOSES', 'soixante-six', 150, 190)),
    B('[amazed] et regarde ce que te coûte une dose,', price(PRIX.riz, 'regarde', 'coûte')),
    B('[enthusiastic] saveur biscuit, vegan, sans gluten, sans lactose,', late(three([['SAVEUR BISCUIT 🍪', 'biscuit', 120], ['VEGAN', 'vegan', 150], ['SANS GLUTEN · SANS LACTOSE', 'gluten', 90]]), 'vegan')),
    B('[excited] quatre virgule cinq étoiles, presque neuf mille vendus,', RAVIS()),
    B('[shouting] expédié de France, panier orange, FONCE !', cta([['EXPÉDIÉ DE FRANCE 🇫🇷', 'expédié']])),
  ]},
  'rz-tupperware': {p: 'riz', jacket: 0, blocks: [
    B("[shouting] Wesh, ton petit-déj de prise de masse, c'est du riz froid dans un Tupperware ?!", hook('DU RIZ FROID\nAU PETIT-DÉJ ?! 🤢', 160)),
    B('[laughs] Frérot, la crème de riz, ça existe,', big('LA CRÈME DE RIZ\nÇA EXISTE 🙏', 150)),
    B('[excited] Nutrimea, saveur biscuit, avec ta whey et ton lait,', cut([['CRÈME DE RIZ BISCUIT', undefined, 'Nutrimea'], ['+ WHEY', undefined, 'whey'], ['+ LAIT', undefined, 'lait']], 'lid')),
    B('[enthusiastic] cent six calories et vingt-trois grammes de glucides par dose,', two('106 KCAL', '23 G DE GLUCIDES', 'vingt-trois', 180, 130)),
    B('[amazed] et le prix est barré en ce moment,', deal(PRIX.riz)),
    B('[shouting] panier orange, et jette ton Tupperware !', cta([['CRÈME DE RIZ · 2 KG', 'panier']])),
  ]},
  'rz-emballage': {p: 'riz', jacket: 1, blocks: [
    B("[shouting] J'hallucine, tu fais une prise de masse et tu sautes le petit-déj ?!", hook('PRISE DE MASSE\nSANS PETIT-DÉJ ?! 😤', 150)),
    B("[serious] Regarde ce qui est écrit sur l'emballage : prise de poids, sans sucres, faible en matières grasses,", cut([['PRISE DE POIDS', undefined, 'poids'], ['SANS SUCRES', undefined, 'sucres'], ['FAIBLE EN MATIÈRES GRASSES', undefined, 'faible']], 'lid',
      (a) => [SM("mentions de l'emballage", a('écrit'), 700)])),
    B('[excited] la crème de riz Nutrimea, saveur biscuit, deux kilos,', two('NUTRIMEA', 'CRÈME DE RIZ\nSAVEUR BISCUIT', 'riz', 170, 120)),
    B('[amazed] soixante-six doses, et une réduction dessus,', deal(PRIX.riz)),
    B('[excited] presque neuf mille vendus, boutique officielle,', big('8 959 VENDUS 🔥', 170)),
    B('[shouting] panier orange, et va manger !', cta([['VA MANGER ! 🥣', 'manger']])),
  ]},

  /* ============================== ZAP CERISE NOIRE ×5 (100 mg) */
  'zc-moule': {p: 'zapc', jacket: 2, blocks: [
    B("[shouting] Ouatte-de-fuck, lundi matin, et t'as l'énergie d'une moule ?!", hook("LUNDI MATIN,\nÉNERGIE D'UNE MOULE ?! 🦪", 130)),
    B('[excited] Un sachet ZAP cerise noire, sous la lèvre,', two('ZAP CERISE NOIRE', 'SOUS LA LÈVRE', 'lèvre', 140, 140)),
    B("[amazed] cent milligrammes de caféine, plus qu'un expresso,", ZCCMP('cent', 'expresso')),
    B("[mischievously] pas de tasse, pas de shaker, ça tient dans ta poche de jogging,", big('0 TASSE · 0 SHAKER\nDANS TA POCHE 🏃', 130)),
    B('[enthusiastic] avec de la elle-théanine et des vitamines B,', ZING()),
    B('[excited] trente-six sachets, et regarde ce prix barré,', deal(PRIX.zapc, (a) => [ST('36 SACHETS', a('trente-six'), 840, {size: 90})])),
    B('[shouting] panier orange, FONCE !', cta([['ZAP CERISE · 36 SACHETS', 'panier']], WARN_CAFEINE)),
  ]},
  'zc-prix': {p: 'zapc', jacket: 0, blocks: [
    B('[shouting] Wesh, qui a validé ce prix pour un sachet de caféine ?!', priceHook(PRIX.zapc, 'LE SACHET ?!')),
    B('[excited] ZAP cerise noire, deux boîtes de dix-huit,', two('ZAP CERISE NOIRE', '2 × 18 SACHETS', 'dix-huit', 140, 150)),
    B('[amazed] tu prends le prix, tu divises par trente-six, et voilà,', price(PRIX.zapc, 'divises', 'trente-six')),
    B('[enthusiastic] cent milligrammes de caféine par sachet, fabriqué en Suède,', late(two('100 MG PAR SACHET', 'FABRIQUÉ EN SUÈDE 🇸🇪', 'fabriqué', 130, 110), 'caféine')),
    B("[excited] l'énergie qui monte, goût cerise noire,", big("L'ÉNERGIE\nQUI MONTE ⚡", 180)),
    B('[enthusiastic] sous la lèvre, discret, avec de la elle-théanine et des vitamines B,', ZING()),
    B('[shouting] panier orange, FONCE !', cta([['QUI A VALIDÉ CE PRIX ?!', 'panier']], WARN_CAFEINE)),
  ]},
  'zc-voiture': {p: 'zapc', jacket: 1, blocks: [
    B("[shouting] Attends attends, tu bois ton café en conduisant et t'en mets partout dans ta caisse ?!", hook('DU CAFÉ PARTOUT\nDANS TA CAISSE ?! ☕', 150)),
    B('[excited] ZAP cerise noire, un sachet, zéro gobelet, zéro tache,', big('0 GOBELET\n0 TACHE', 200)),
    B("[amazed] cent milligrammes de caféine, et un expresso, c'est environ quatre-vingts,", ZCCMP('cent', 'expresso')),
    B('[enthusiastic] goût cerise noire, discret, dans ta poche,', two('GOÛT CERISE NOIRE 🍒', 'DISCRET, DANS TA POCHE', 'poche', 130, 100)),
    B('[excited] trente-six sachets, et le prix est barré en ce moment,', deal(PRIX.zapc)),
    B('[shouting] panier orange, FONCE !', cta([['ZAP CERISE · 36 SACHETS', 'panier']], WARN_CAFEINE)),
  ]},
  'zc-froid': {p: 'zapc', jacket: 2, blocks: [
    B("[shouting] Nan mais allô, il fait moins deux dehors et faut aller à la salle ?!", hook('-2 °C DEHORS,\nSALLE CE SOIR ?! 🥶', 160)),
    B('[excited] Un ZAP cerise noire avant de sortir,', two('ZAP CERISE NOIRE', 'AVANT DE SORTIR 🚪', 'sortir', 140, 130)),
    B("[amazed] cent milligrammes de caféine, l'énergie qui monte,", big('100 MG\nDE CAFÉINE ⚡', 190)),
    B('[enthusiastic] elle-théanine, vitamines B, fabriqué en Suède,', ZING('fabriqué')),
    B("[mischievously] pas de thermos, pas de shaker, il tient dans la poche de ton manteau,", big('DANS LA POCHE\nDE TON MANTEAU 🧥', 150)),
    B('[excited] trente-six sachets, avec le prix barré,', deal(PRIX.zapc)),
    B('[shouting] panier orange, et file à la salle !', cta([['FILE À LA SALLE 🏋️', 'file']], WARN_CAFEINE)),
  ]},
  'zc-queue': {p: 'zapc', jacket: 0, blocks: [
    B("[shouting] Frérot, vingt minutes de queue au café de la fac, sérieux ?!", hook('20 MIN DE QUEUE\nPOUR UN CAFÉ ?! ⏳', 150)),
    B("[mischievously] Moi j'ai un ZAP cerise noire dans la poche,", two('ZAP CERISE NOIRE', 'DANS LA POCHE', 'poche', 140, 140)),
    B('[amazed] cent milligrammes de caféine, sous la lèvre, zéro tasse,', three([['100 MG', 'cent', 170], ['SOUS LA LÈVRE', 'lèvre', 120], ['0 TASSE', 'tasse', 150]])),
    B('[enthusiastic] elle-théanine et vitamines B, goût cerise noire, fabriqué en Suède,', ZING('fabriqué')),
    B('[excited] deux boîtes de dix-huit, et une vraie réduction dessus,', deal(PRIX.zapc, (a) => [ST('2 × 18 SACHETS', a('dix-huit'), 840, {size: 90})])),
    B('[shouting] panier orange, et sors de la queue !', cta([['SORS DE LA QUEUE 🏃', 'sors']], WARN_CAFEINE)),
  ]},

  /* ============================== ZAP MENTHE VERTE ×5 (150 mg) */
  'zm-ouatte': {p: 'zapm', jacket: 1, blocks: [
    B("[shouting] Ouatte-de-fuck, cent cinquante milligrammes de caféine dans un sachet aussi petit ?!", hook('150 MG\nDANS ÇA ?! 😳', 200)),
    B("[excited] ZAP menthe verte, c'est presque deux expressos,", ZMCMP('menthe', 'expressos')),
    B('[enthusiastic] tu le mets sous la lèvre, goût menthe verte,', two('SOUS LA LÈVRE', 'GOÛT MENTHE VERTE 🌿', 'menthe', 150, 120)),
    B('[amazed] avec de la elle-théanine et des vitamines B,', ZING()),
    B("[mischievously] pas de tasse, pas de shaker, ça tient dans ta poche de jogging,", big('0 TASSE · 0 SHAKER\nDANS TA POCHE 🏃', 130)),
    B('[excited] trente-six sachets, et le prix est barré,', deal(PRIX.zapm, (a) => [ST('36 SACHETS', a('trente-six'), 840, {size: 90})])),
    B('[shouting] panier orange, FONCE !', cta([['ZAP MENTHE · 150 MG', 'panier']], WARN150)),
  ]},
  'zm-haleine': {p: 'zapm', jacket: 2, blocks: [
    B("[shouting] Nan mais allô, t'arrives à ton date avec une haleine de café ?!", hook('HALEINE DE CAFÉ\nAU DATE ?! ☕🤢', 160)),
    B('[mischievously] Passe au ZAP menthe verte,', big('ZAP\nMENTHE VERTE 🌿', 190)),
    B('[excited] cent cinquante milligrammes de caféine, goût menthe, sous la lèvre,', three([['150 MG DE CAFÉINE', 'cent', 120], ['GOÛT MENTHE', 'goût', 130], ['SOUS LA LÈVRE', 'lèvre', 120]])),
    B('[amazed] presque deux expressos dans un seul sachet,', ZMCMP('presque', 'expressos')),
    B('[enthusiastic] avec de la elle-théanine et des vitamines B, fabriqué en Suède,', ZING('fabriqué')),
    B('[excited] deux boîtes de dix-huit, avec une réduction,', deal(PRIX.zapm)),
    B('[shouting] panier orange, et bon date !', cta([['BON DATE 😏', 'date']], WARN150)),
  ]},
  'zm-machine': {p: 'zapm', jacket: 0, blocks: [
    B("[shouting] Attends, tu claques combien par jour à la machine à café du taf ?!", hook('LA MACHINE À CAFÉ\nDU TAF ?! 💸', 150)),
    B('[amazed] Un sachet ZAP menthe verte, regarde ce que ça coûte,', price(PRIX.zapm, 'sachet', 'regarde')),
    B('[excited] et dedans, cent cinquante milligrammes de caféine,', late(ZMCMP('cent', 'caféine'), 'cent')),
    B('[enthusiastic] menthe verte, fabriqué en Suède, ça tient dans ta poche,', three([['MENTHE VERTE 🌿', 'menthe', 130], ['FABRIQUÉ EN SUÈDE', 'fabriqué', 110], ['DANS TA POCHE', 'poche', 130]])),
    B('[amazed] avec de la elle-théanine et des vitamines B,', ZING()),
    B('[excited] et en plus le prix est barré,', deal(PRIX.zapm)),
    B('[shouting] panier orange, et oublie la machine !', cta([['OUBLIE LA MACHINE ☕', 'oublie']], WARN150)),
  ]},
  'zm-ski': {p: 'zapm', jacket: 1, blocks: [
    B("[shouting] J'hallucine, première descente à neuf heures, et t'es encore dans le gaz ?!", hook('SKI À 9 H,\nENCORE DANS LE GAZ ?! ⛷️', 140)),
    B('[excited] Un ZAP menthe verte dans la poche de ta veste,', two('ZAP MENTHE VERTE', 'DANS TA POCHE', 'poche', 140, 140)),
    B('[amazed] cent cinquante milligrammes, zéro thermos,', big('150 MG\n0 THERMOS', 200)),
    B("[mischievously] tu le glisses sous la lèvre direct sur le télésiège, goût menthe verte,", big('SOUS LA LÈVRE\nSUR LE TÉLÉSIÈGE 🚡', 140)),
    B('[enthusiastic] elle-théanine, vitamines B, fabriqué en Suède,', ZING('fabriqué')),
    B('[excited] trente-six sachets, avec une réduction,', deal(PRIX.zapm)),
    B('[shouting] panier orange, et go sur les pistes !', cta([['GO SUR LES PISTES 🏔️', 'pistes']], WARN150)),
  ]},
  'zm-deuxcafes': {p: 'zapm', jacket: 2, blocks: [
    B("[shouting] Arrête tout, tu te tapes deux cafés avant chaque séance ?!", hook('2 CAFÉS AVANT\nLA SÉANCE ?! ☕☕', 160)),
    B('[excited] Un seul ZAP menthe verte, cent cinquante milligrammes,', ZMCMP('seul', 'cent')),
    B('[enthusiastic] sous la lèvre, zéro tasse, direct dans ton sac de salle,', big('0 TASSE\nDANS TON SAC 🎒', 170)),
    B('[amazed] goût menthe verte, avec de la elle-théanine et des vitamines B,', ZING()),
    B('[excited] deux boîtes de dix-huit, et le prix est barré,', deal(PRIX.zapm, (a) => [ST('2 × 18 SACHETS', a('dix-huit'), 840, {size: 90})])),
    B('[shouting] panier orange, FONCE !', cta([['ZAP MENTHE · 36 SACHETS', 'panier']], WARN150)),
  ]},

  /* ============================== CRÉATINE OSTROVIT ×5 */
  'cx-ouatte': {p: 'cre', jacket: 0, blocks: [
    B("[shouting] Ouatte-de-fuck, qui a mis ce prix sur cent doses de créatine ?!", hook(`${eur(PRIX.cre.now)}\nLES 100 DOSES ?!`, 180)),
    B('[excited] OstroVit, créatine monohydrate, trois cents grammes,', two('OSTROVIT', 'CRÉATINE\nMONOHYDRATE', 'créatine', 190, 120)),
    B('[amazed] et en plus y a un prix barré,', deal(PRIX.cre)),
    B(ALLEG_SAY, ALLEG),
    B('[enthusiastic] et y a cinq goûts, citron, naturel, pomme verte, mangue, melon,', FLAV('cinq')),
    B('[shouting] boutique officielle, panier orange, FONCE !', cta([['BOUTIQUE OFFICIELLE', 'boutique']], WARN_CRE)),
  ]},
  'cx-pere-noel': {p: 'cre', jacket: 1, blocks: [
    B("[shouting] Nan mais allô, t'as mis quoi sur ta liste au Père Noël, des chaussettes ?!", hook('TA LISTE AU\nPÈRE NOËL ?! 🎅', 170)),
    B('[mischievously] Mets de la créatine, frérot, OstroVit, cent doses,', two('CRÉATINE OSTROVIT', '100 DOSES', 'cent', 140, 200)),
    B('[excited] ultra micronisée, goût citron,', two('ULTRA MICRONISÉE', 'GOÛT CITRON 🍋', 'citron', 140, 140)),
    B(ALLEG_SAY, ALLEG),
    B('[amazed] et le prix est barré, regarde,', deal(PRIX.cre)),
    B("[shouting] panier orange, et tu te l'offres toi-même !", cta([['OFFRE-LA-TOI 🎁', 'panier']], WARN_CRE)),
  ]},
  'cx-division': {p: 'cre', jacket: 2, blocks: [
    B('[shouting] Attends attends, on divise le prix de ce sachet par cent ?!', priceHook(PRIX.cre, 'LA DOSE ?!')),
    B('[excited] Le sachet OstroVit, trois cents grammes, divisé par cent doses,', price(PRIX.cre, 'divisé', 'cent')),
    B('[amazed] voilà ce que te coûte ta dose de créatine,'),
    B(ALLEG_SAY, ALLEG),
    B('[enthusiastic] ultra micronisée, deux cents mesh, trois grammes par dose,', three([['ULTRA MICRONISÉE', 'micronisée', 120], ['200 MESH', 'mesh', 150], ['3 G PAR DOSE', 'trois', 140]])),
    B('[shouting] boutique officielle, panier orange, FONCE !', cta([['BOUTIQUE OFFICIELLE', 'boutique']], WARN_CRE)),
  ]},
  'cx-troisans': {p: 'cre', jacket: 0, blocks: [
    B("[shouting] J'hallucine, trois ans de salle et t'as jamais pris de créatine ?!", hook('3 ANS DE SALLE,\nZÉRO CRÉATINE ?! 😳', 150)),
    B(ALLEG_SAY, ALLEG),
    B('[excited] OstroVit, cent doses dans un seul sachet,', two('OSTROVIT', '100 DOSES', 'cent', 190, 200)),
    B('[enthusiastic] ultra micronisée, et cinq goûts au choix,', FLAV('cinq')),
    B('[amazed] et y a une réduction dessus en ce moment,', deal(PRIX.cre)),
    B("[shouting] panier orange, t'as plus d'excuse !", cta([["T'AS PLUS D'EXCUSE", 'panier']], WARN_CRE)),
  ]},
  'cx-citron': {p: 'cre', jacket: 1, blocks: [
    B("[shouting] C'est une blague ?! De la créatine goût CITRON ?!", hook('CRÉATINE\nGOÛT CITRON ?! 🍋', 180)),
    B("[excited] OstroVit citron, et si t'aimes pas, y a naturel, pomme verte, mangue, melon,", FLAV('naturel')),
    B('[enthusiastic] trois grammes par dose, cent doses dans le sachet,', two('3 G PAR DOSE', '100 DOSES', 'cent', 160, 190)),
    B(ALLEG_SAY, ALLEG),
    B('[amazed] et en ce moment, le prix est barré,', deal(PRIX.cre)),
    B('[shouting] boutique officielle, panier orange, FONCE !', cta([['BOUTIQUE OFFICIELLE', 'boutique']], WARN_CRE)),
  ]},

  /* ============================== AUTOBRONZANT VITAVEA ×5 */
  'vt-neons': {p: 'vit', jacket: 2, blocks: [
    B("[shouting] Ouatte-de-fuck, t'as vu ta tête sous les néons de la salle ?!", hook('TA TÊTE SOUS\nLES NÉONS ?! 💡', 170)),
    B('[excited] Autobronzant Vitavea, en gélules,', two('AUTOBRONZANT', 'EN GÉLULES 💊', 'gélules', 170, 140)),
    B("[enthusiastic] hâle naturel et uniforme, sans soleil, c'est écrit sur la boîte,", HALE()),
    B('[amazed] une gélule par jour, soixante gélules, deux mois de cure,', GEL()),
    B('[enthusiastic] tous types de peau, même la tienne,', big('TOUS TYPES\nDE PEAU', 180)),
    B('[excited] et le prix est barré, regarde-moi ça,', deal(PRIX.vit)),
    B('[shouting] produit en France, panier orange, FONCE !', cta([['PRODUIT EN FRANCE 🇫🇷', 'produit']], WARN_COMPLEMENT)),
  ]},
  'vt-navet': {p: 'vit', jacket: 0, blocks: [
    B("[shouting] Nan mais allô, les photos de famille à Noël avec ton teint de navet ?!", hook('PHOTOS DE NOËL,\nTEINT DE NAVET ?! 📸', 150)),
    B('[mischievously] Cette année, tu prends les devants,', big('PRENDS LES\nDEVANTS 😏', 180)),
    B('[excited] autobronzant Vitavea, une gélule par jour,', two('AUTOBRONZANT', '1 GÉLULE PAR JOUR', 'gélule', 170, 120)),
    B('[serious] effets visibles dès le premier mois de cure, selon la marque,', VISIBLE),
    B('[enthusiastic] hâle naturel et uniforme, sans soleil,', HALE()),
    B('[excited] soixante gélules, deux mois de cure, produit en France,', two('60 GÉLULES · 2 MOIS', 'PRODUIT EN FRANCE 🇫🇷', 'produit', 120, 120)),
    B('[shouting] et le prix est barré, panier orange !', cta([['PRIX BARRÉ 🔥', 'barré']], WARN_COMPLEMENT)),
  ]},
  'vt-prix': {p: 'vit', jacket: 1, blocks: [
    B("[shouting] Wesh, c'est quoi ce prix pour deux mois d'autobronzant ?!", priceHook(PRIX.vit, 'PAR JOUR ?!')),
    B('[excited] Autobronzant Vitavea, soixante gélules, une par jour,', GEL('une', 'soixante', 'jour')),
    B('[amazed] tu divises le prix par soixante, et voilà ton jour,', price(PRIX.vit, 'divises', 'soixante')),
    B('[enthusiastic] hâle naturel et uniforme, sans soleil,', late(HALE(), 'naturel')),
    B('[excited] tous types de peau, produit en France,', two('TOUS TYPES DE PEAU', 'PRODUIT EN FRANCE 🇫🇷', 'produit', 130, 120)),
    B('[serious] effets visibles dès le premier mois de cure, selon la marque,', VISIBLE),
    B('[shouting] panier orange, FONCE !', cta([['2 MOIS DE CURE', 'panier']], WARN_COMPLEMENT)),
  ]},
  'vt-pull': {p: 'vit', jacket: 2, blocks: [
    B("[shouting] J'hallucine, t'as la même couleur que ton pull blanc ?!", hook('MÊME COULEUR\nQUE TON PULL ?! 🤍', 160)),
    B("[excited] L'autobronzant Vitavea, c'est en gélules,", two('AUTOBRONZANT', 'EN GÉLULES 💊', 'gélules', 170, 140)),
    B('[enthusiastic] hâle naturel et uniforme, sans soleil,', HALE()),
    B('[amazed] une gélule par jour, et ça fait deux mois de cure,', GEL('une', 'gélule', 'deux')),
    B('[excited] et y a une grosse réduction dessus,', deal(PRIX.vit)),
    B('[serious] effets visibles dès le premier mois de cure, selon la marque,', VISIBLE),
    B('[shouting] panier orange, et garde ton pull !', cta([['GARDE TON PULL 😂', 'garde']], WARN_COMPLEMENT)),
  ]},
  'vt-routine': {p: 'vit', jacket: 0, blocks: [
    B("[shouting] C'est une blague ?! Crème, sérum, masque, et toujours le teint gris ?!", hook('TEINT GRIS\nMALGRÉ TA ROUTINE ?!', 150)),
    B('[excited] Ajoute UNE gélule par jour,', big('+ 1 GÉLULE\nPAR JOUR 💊', 180)),
    B('[enthusiastic] autobronzant Vitavea, hâle naturel et uniforme, sans soleil,', HALE()),
    B('[amazed] tous types de peau, produit en France,', two('TOUS TYPES DE PEAU', 'PRODUIT EN FRANCE 🇫🇷', 'produit', 130, 120)),
    B('[excited] soixante gélules, et le prix est barré,', deal(PRIX.vit, (a) => [ST('60 GÉLULES · 2 MOIS', a('soixante'), 840, {size: 90})])),
    B('[serious] effets visibles dès le premier mois de cure, selon la marque,', VISIBLE),
    B('[shouting] panier orange, FONCE !', cta([['AUTOBRONZANT · 60 GÉLULES', 'panier']], WARN_COMPLEMENT)),
  ]},
};
