/**
 * Lot 16 (06/12, Noël) — 25 vidéos moteur STUDIO + brochure TikTok Shop : ZAP cerise noire ×5, crème de riz Nutrimea ×5,
 * Lashilé Good Hair ×5, autobronzant Vitavea ×5, Philips OneBlade 360 ×5.
 * ~1 sur 3 au format « problème d'abord » (accroche = le problème + vignettes illustrées, `vignettes`), la tondeuse a des vignettes
 * dans toutes ses vidéos. Prix : derniers prix des fiches (lots 12-14) ; OneBlade : aucun prix à l'écran (coupon périmé).
 * ZAP : destinataires adultes uniquement, mention caféine. Crème de riz = aliment (aucune promesse de muscle).
 * OneBlade : « zones sensibles » = mot de la fiche, rien d'intime à l'écran.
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

/* ------------------------------------------------------------------ PRIX (écran seulement — derniers prix des fiches, lots 12-14) */
type Px = {old: number; now: number; pct: string; unit: string; n: number; per: string; div: string};
export const PRIX: Record<'zapc' | 'riz' | 'vit', Px> = {
  zapc: {old: 14.9, now: 10.16, pct: '-32 %', unit: '0,28 €', n: 36, per: 'LE SACHET', div: 'SACHETS'},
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
  zapc: {accent: '#F0465A', productImage: 'videos/zap-cerise-noire-duo/produit.png', productScale: 0.84,
    priceTag: {text: tag(PRIX.zapc), sub: `36 SACHETS · ${PRIX.zapc.unit} LE SACHET`}},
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
const WARN_CAF = WARN_CAFEINE;

/* ------------------------------------------------------------------ format « problème d'abord » */
/** accroche-problème : titres successifs (le 1er = miniature) + vignettes illustrées du problème calées sur la voix */
const prob = (titles: [string, number, string?][], vigs: [VignetteKind, string?][]): SceneFn => (a) => ({kind: 'hook', from: 0,
  keywords: titles.map(([t, size, w], i) => T1(t, i && w ? a(w) : 0, {size})),
  vignettes: vigs.map(([kind, w], i) => ({kind, at: i && w ? a(w) : 0}))});
/** vignette du problème posée sur un plan en cours de vidéo */
const vig = (scene: SceneFn, kind: VignetteKind): SceneFn => (a, t0) => ({...scene(a, t0), vignettes: [{kind, at: t0 + 0.05}]});

/* ------------------------------------------------------------------ ZAP cerise */
const ZCCMP = (w1: string, w2: string) => cmp('CAFÉINE PAR DOSE', [['ZAP cerise (1 sachet)', 100, '100 MG', true, w1], ['Expresso (repère EFSA)', 80, '≈ 80 MG', false, w2]]);
const ZING = (w3?: string) => cut([['L-THÉANINE', undefined, 'elle-théanine'], ['VITAMINES B', undefined, 'vitamines'],
  ...(w3 ? [['FABRIQUÉ EN SUÈDE', undefined, w3] as [string, string | undefined, string]] : [])]);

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

export const SPECS: Record<string, {p: ProductKey; jacket: number; blocks: Block[]}> = {
  /* ============================== ZAP CERISE NOIRE ×5 (2 « problème d'abord ») */
  'zn-barre': {p: 'zapc', jacket: 0, blocks: [
    B("[shouting] Putain frérot, quinze heures, t'es K.O. devant ton écran, et t'en es à ton quatrième café ?!",
      prob([["15 H ET T'ES\nDÉJÀ K.O. ?! 😵", 170], ['4E CAFÉ\nDE LA JOURNÉE ☕', 160, 'quatrième']], [['tired'], ['coffee', 'quatrième']])),
    B('[mischievously] prends plutôt un ZAP cerise noire, sous la lèvre,', two('ZAP CERISE NOIRE', 'SOUS LA LÈVRE', 'lèvre', 150, 150)),
    B("[enthusiastic] cent milligrammes de caféine, plus qu'un expresso,", late(ZCCMP('cent', 'expresso'), 'cent')),
    B('[amazed] et ça te coûte vingt-huit centimes le sachet,', big('0,28 €\nLE SACHET 😳', 200)),
    B('[excited] avec de la elle-théanine et des vitamines B,', ZING()),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_CAF)),
  ]},
  'zn-portemonnaie': {p: 'zapc', jacket: 1, blocks: [
    B("[shouting] Wesh, tu claques tout ton fric en café, et ton porte-monnaie il pleure ?!",
      prob([['TOUT TON FRIC\nEN CAFÉ ?! ☕', 170], ['TON PORTE-MONNAIE\nPLEURE 😭', 140, 'porte-monnaie']], [['coffee'], ['wallet', 'porte-monnaie']])),
    B('[mischievously] ZAP cerise noire, deux boîtes de dix-huit sachets,', two('ZAP CERISE NOIRE', '2 × 18 SACHETS', 'dix-huit', 150, 150)),
    B('[amazed] tu prends le prix, tu divises par trente-six, et voilà,', price(PRIX.zapc, 'divises', 'voilà')),
    B("[enthusiastic] et dans chaque sachet, cent milligrammes de caféine, plus qu'un expresso,", late(ZCCMP('cent', 'expresso'), 'cent')),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_CAF)),
  ]},
  'zn-mec': {p: 'zapc', jacket: 2, blocks: [
    B("[shouting] T'as toujours pas de cadeau pour ton mec qui vit à la salle ?! Attends, j'ai trouvé,",
      hook2('LE CADEAU\nDE TON MEC ?! 🎁', 180, "J'AI TROUVÉ ✅", 'attends', 190)),
    B('[excited] trente-six sachets ZAP cerise noire, cent milligrammes de caféine chacun,', two('36 SACHETS ZAP', '100 MG DE CAFÉINE', 'cent', 150, 140)),
    B("[mischievously] sous la lèvre avant sa séance, et il est dans sa zone,", big('AVANT LA SÉANCE\nDANS SA ZONE ⚡', 150)),
    B('[amazed] et le prix est barré, moins trente-deux pour cent,', deal(PRIX.zapc)),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_CAF)),
  ]},
  'zn-budget': {p: 'zapc', jacket: 0, blocks: [
    B("[excited] Une idée cadeau de Noël à moins de onze balles pour ton pote de salle ?!",
      hook2('UN CADEAU\nÀ MOINS DE 11 € ?! 🎁', 160, 'POUR TON POTE\nDE SALLE 🏋️', 'pote', 150)),
    B("[mischievously] deux boîtes de ZAP cerise noire, ça a l'air bien plus cher que ça,", two('2 BOÎTES ZAP', "L'AIR BIEN PLUS CHER 😏", 'cher', 160, 110)),
    B('[amazed] dix euros seize au lieu de quatorze quatre-vingt-dix,', deal(PRIX.zapc)),
    B('[enthusiastic] elle-théanine, vitamines B, fabriqué en Suède,', ZING('fabriqué')),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_CAF)),
  ]},
  'zn-expresso': {p: 'zapc', jacket: 1, blocks: [
    B("[shouting] Ouatte-de-fuck, plus de caféine qu'un expresso, pour vingt-huit centimes ?!",
      hook2("PLUS QU'UN\nEXPRESSO ?! ☕", 180, '0,28 €\nLE SACHET 😳', 'vingt-huit', 190)),
    B('[excited] ZAP cerise noire, cent milligrammes par sachet,', late(ZCCMP('cent', 'sachet'), 'cent')),
    B('[enthusiastic] tu le mets sous la lèvre, zéro gobelet, zéro file au distributeur,', big('0 GOBELET\n0 FILE 🙌', 190)),
    B('[amazed] trente-six sachets, et le prix est barré,', deal(PRIX.zapc)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_CAF)),
  ]},

  /* ============================== CRÈME DE RIZ NUTRIMEA ×5 (1 « problème d'abord ») */
  'cr-carton': {p: 'riz', jacket: 2, blocks: [
    B("[shouting] Putain frérot, tes flocons d'avoine secs le matin, on dirait que tu bouffes du carton !",
      prob([["TES FLOCONS\nD'AVOINE SECS ?! 🤢", 150], ['ON DIRAIT\nDU CARTON 📦', 170, 'carton']], [['oats']])),
    B('[mischievously] passe à la crème de riz Nutrimea, saveur biscuit,', two('CRÈME DE RIZ', 'SAVEUR BISCUIT 🍪', 'biscuit', 170, 140)),
    B('[excited] tu la fais en crème dans ton bol, avec ta whey,', ill(big('EN CRÈME\nDANS TON BOL 🥣', 170), 'bowl')),
    B('[enthusiastic] zéro gramme de sucres, vingt-trois grammes de glucides par dose,', RGLU('vingt-trois', 'zéro')),
    B('[amazed] et ça fait quarante-sept centimes la dose,', big('0,47 €\nLA DOSE 😳', 200)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']])),
  ]},
  'cr-winter': {p: 'riz', jacket: 0, blocks: [
    B("[shouting] Ton pote est en plein winter arc et tu sais pas quoi lui offrir ?!",
      hook2('TON POTE EN\nWINTER ARC ? ❄️', 160, 'SON CADEAU 🎁', 'offrir', 200)),
    B('[excited] la crème de riz Nutrimea, deux kilos, saveur biscuit,', two('CRÈME DE RIZ', '2 KG · BISCUIT 🍪', 'kilos', 170, 140)),
    B('[amazed] et le prix est barré, moins douze pour cent,', deal(PRIX.riz)),
    B('[enthusiastic] quatre virgule cinq étoiles, près de neuf mille vendus,', RAVIS('quatre', 'neuf')),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']])),
  ]},
  'cr-ouatte': {p: 'riz', jacket: 1, blocks: [
    B("[shouting] Ouatte-de-fuck, quarante-sept centimes ton petit-déj de prise de masse ?!", priceHook(PRIX.riz, 'TON PETIT-DÉJ ?!')),
    B('[amazed] deux kilos, tu divises par soixante-six doses, et voilà,', price(PRIX.riz, 'divises', 'voilà')),
    B('[excited] cinquante grammes de crème de riz, trente de whey, deux cents millilitres de lait,', RRECETTE),
    B('[enthusiastic] saveur biscuit, et zéro gramme de sucres,', two('SAVEUR BISCUIT 🍪', '0 G DE SUCRES', 'zéro', 150, 160)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']])),
  ]},
  'cr-froid': {p: 'riz', jacket: 2, blocks: [
    B("[shouting] Il fait moins deux dehors, et toi tu manges des tartines froides avant la salle ?!",
      hook2('-2° DEHORS ?! 🥶', 190, 'ET TARTINES\nFROIDES 🍞', 'tartines', 160)),
    B('[mischievously] fais-toi une crème de riz bien chaude, saveur biscuit,', ill(two('CRÈME DE RIZ', 'BIEN CHAUDE 🔥', 'chaude', 170, 150), 'bowl')),
    B('[excited] cinquante grammes, trente de whey, deux cents millilitres de lait, et à feu doux,', RRECETTE),
    B('[enthusiastic] zéro sucres, vegan, sans gluten,', three([['0 G DE SUCRES', 'zéro', 140], ['VEGAN', 'vegan', 160], ['SANS GLUTEN', 'gluten', 140]])),
    B('[amazed] deux kilos, soixante-six doses, prix barré,', deal(PRIX.riz)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']])),
  ]},
  'cr-mec': {p: 'riz', jacket: 1, blocks: [
    B("[shouting] Le cadeau de Noël de ton mec qui vit à la salle, je l'ai trouvé !",
      hook2('LE CADEAU\nDE TON MEC 🎁', 180, 'TROUVÉ ✅', 'trouvé', 200)),
    B('[excited] deux kilos de crème de riz Nutrimea, soixante-six doses,', two('2 KG', '66 DOSES', 'soixante-six', 200, 170)),
    B('[enthusiastic] saveur biscuit, zéro sucres, vegan,', three([['SAVEUR BISCUIT 🍪', 'biscuit', 130], ['0 G DE SUCRES', 'zéro', 140], ['VEGAN', 'vegan', 160]])),
    B('[excited] quatre virgule cinq étoiles, près de neuf mille vendus,', RAVIS('quatre', 'neuf')),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']])),
  ]},

  /* ============================== LASHILÉ GOOD HAIR ×5 (1 « problème d'abord ») */
  'gh-brosse': {p: 'lh', jacket: 0, blocks: [
    B("[shouting] Ta brosse est pleine de cheveux cassés, et tes pointes fourchent de partout ?!",
      prob([['TA BROSSE PLEINE\nDE CHEVEUX ?! 😩', 140], ['ET TES POINTES\nFOURCHUES 😭', 150, 'pointes']], [['hairbrush']])),
    B('[mischievously] les gummies Good Hair de Lashilé,', two('GOOD HAIR', 'LASHILÉ', 'Lashilé', 190, 160)),
    B('[amazed] dans leur étude sur quatre-vingt-quatre jours, moins trente-sept pour cent de fourches,', LH_FOURCHES('trente-sept')),
    B('[enthusiastic] biotine, vitamine B6, prêle et zinc,', LH_CUT),
    B('[serious] la biotine et le zinc contribuent au maintien de cheveux normaux,', LH_CLAIM),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'gh-pote': {p: 'lh', jacket: 1, blocks: [
    B("[shouting] Ta pote passe sa vie chez le coiffeur ? Son cadeau de Noël coûte moins de vingt-cinq balles,",
      hook2('TA POTE ACCRO\nAU COIFFEUR ? 💇', 150, 'CADEAU\nÀ MOINS DE 25 € 🎁', 'cadeau', 150)),
    B('[excited] Good Hair de Lashilé, soixante gummies véganes,', two('GOOD HAIR', '60 GUMMIES VÉGANES', 'gummies', 190, 120)),
    B('[serious] pousse accélérée et fortification des cheveux, selon la marque,', LH_FICHE),
    B('[excited] quatre virgule six étoiles, plus de deux mille six cents vendues,', LH_AVIS()),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_COMP)),
  ]},
  'gh-n1': {p: 'lh', jacket: 2, blocks: [
    B("[shouting] Des bonbons pour les cheveux, numéro un des ventes en France, selon la marque ?!", hook('N°1 DES VENTES\nEN FRANCE ?! 🏆', 170, 'selon la marque')),
    B('[excited] les gummies Good Hair de Lashilé, avec biotine, vitamine B6, prêle et zinc,', LH_CUT),
    B("[amazed] dans leur étude sur quatre-vingt-quatre jours, quatre-vingt-dix-sept pour cent constatent une amélioration de la longueur, et quatre-vingt-dix pour cent de la fortification,", LH_ETUDE('quatre-vingt-dix-sept', 'quatre-vingt-dix')),
    B('[serious] la biotine et le zinc contribuent au maintien de cheveux normaux,', LH_CLAIM),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'gh-premium': {p: 'lh', jacket: 0, blocks: [
    B("[mischievously] L'idée cadeau de Noël qui a l'air chère, mais qui l'est pas du tout,",
      hook2("L'IDÉE CADEAU\nQUI A L'AIR CHÈRE 💎", 140, 'SANS LE PRIX 😏', 'pas', 180)),
    B('[excited] Good Hair de Lashilé, le pot rose, soixante gummies,', two('GOOD HAIR', '60 GUMMIES', 'soixante', 190, 150)),
    B('[serious] la prêle pour favoriser la croissance des cheveux et leur renforcement, selon la marque,', LH_PRELE),
    B('[excited] quatre virgule six étoiles, plus de deux mille six cents vendues,', LH_AVIS()),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_COMP)),
  ]},
  'gh-secret': {p: 'lh', jacket: 1, blocks: [
    B("[mischievously] J'ai trouvé le secret cheveux le mieux gardé de TikTok Shop,",
      hook2('LE SECRET\nCHEVEUX 🤫', 190, 'LE MIEUX GARDÉ\nDE TIKTOK SHOP', 'gardé', 140)),
    B('[excited] les gummies Good Hair de Lashilé, pousse accélérée et fortification, selon la marque,', LH_FICHE),
    B('[enthusiastic] biotine, vitamine B6, prêle et zinc, dans chaque bonbon,', LH_CUT),
    B("[amazed] et toujours selon la marque, c'est numéro un des ventes en France,", LH_N1),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},

  /* ============================== AUTOBRONZANT VITAVEA ×5 (2 « problème d'abord ») */
  'ab-cul': {p: 'vit', jacket: 2, blocks: [
    B("[shouting] Putain frérot, t'es blanc comme un cul en plein mois de décembre !",
      prob([['BLANC COMME\nUN CUL ?! 🥶', 190], ['EN PLEIN\nDÉCEMBRE ❄️', 170, 'décembre']], [['pale']])),
    B("[mischievously] avale plutôt une gélule d'autobronzant Vitavea par jour,", two('AUTOBRONZANT', '1 GÉLULE PAR JOUR 💊', 'gélule', 170, 120)),
    B('[enthusiastic] hâle naturel et uniforme, sans soleil,', HALE()),
    B('[serious] effets visibles dès le premier mois de cure, selon la marque,', VISIBLE),
    B('[amazed] et le prix est barré, moins cinquante-quatre pour cent,', deal(PRIX.vit)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'ab-uv': {p: 'vit', jacket: 0, blocks: [
    B("[sarcastic] Toi devant le miroir de la salle, couleur radiateur, et les séances d'UV qui te ruinent ?!",
      prob([['COULEUR\nRADIATEUR ?! 🥶', 180], ["ET LES UV\nQUI TE RUINENT 💸", 160, 'UV']], [['pale'], ['wallet', 'UV']])),
    B("[excited] l'autobronzant Vitavea, en gélules, zéro crème, zéro traces,", big('0 CRÈME\n0 TRACES ✋', 190)),
    B('[amazed] six euros quarante, divise par soixante, et voilà ton jour,', price(PRIX.vit, 'divise', 'voilà')),
    B('[enthusiastic] hâle naturel et uniforme, sans soleil,', HALE()),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'ab-budget': {p: 'vit', jacket: 1, blocks: [
    B("[excited] Une idée cadeau de Noël à moins de sept balles pour ta pote toute pâle ?!",
      hook2('UN CADEAU\nÀ MOINS DE 7 € ?! 🎁', 160, 'POUR TA POTE\nTOUTE PÂLE 🥶', 'pote', 150)),
    B("[mischievously] l'autobronzant Vitavea, soixante gélules, deux mois de cure,", GEL('autobronzant', 'soixante', 'deux')),
    B('[enthusiastic] hâle naturel et uniforme, sans soleil, tous types de peau,', HALE()),
    B('[amazed] treize quatre-vingt-neuf barré, six euros quarante,', deal(PRIX.vit)),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_COMP)),
  ]},
  'ab-ouatte': {p: 'vit', jacket: 2, blocks: [
    B("[shouting] Ouatte-de-fuck, onze centimes par jour pour un hâle sans soleil ?!", priceHook(PRIX.vit, 'PAR JOUR ?!')),
    B('[excited] autobronzant Vitavea, une gélule par jour, soixante gélules,', GEL('une', 'soixante', 'gélules')),
    B('[amazed] tu prends le prix, tu divises par soixante jours, et voilà,', price(PRIX.vit, 'divises', 'voilà')),
    B('[serious] effets visibles dès le premier mois de cure, selon la marque,', VISIBLE),
    B('[excited] produit en France, tous types de peau,', two('PRODUIT EN FRANCE 🇫🇷', 'TOUS TYPES DE PEAU', 'types', 130, 120)),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']], WARN_COMP)),
  ]},
  'ab-photos': {p: 'vit', jacket: 0, blocks: [
    B("[sarcastic] POV, t'es le seul tout blanc sur les photos du réveillon,",
      hook2('POV : LE SEUL\nTOUT BLANC 📸', 160, 'SUR LES PHOTOS\nDU RÉVEILLON 🎄', 'photos', 140)),
    B("[mischievously] prends de l'avance, autobronzant Vitavea en gélules,", two('AUTOBRONZANT', 'EN GÉLULES 💊', 'gélules', 170, 150)),
    B('[enthusiastic] hâle naturel et uniforme, sans soleil,', HALE()),
    B('[serious] effets visibles dès le premier mois de cure, selon la marque,', VISIBLE),
    B('[amazed] et le prix est barré, moins cinquante-quatre pour cent,', deal(PRIX.vit)),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']], WARN_COMP)),
  ]},

  /* ============================== PHILIPS ONEBLADE 360 ×5 (3 « problème d'abord » + vignettes partout) */
  'tn-irrite': {p: 'ob', jacket: 1, blocks: [
    B("[shouting] Putain frérot, à chaque fois que tu te rases les zones sensibles, t'es irrité à MORT ?!",
      prob([['RASÉ = IRRITÉ\nÀ MORT ?! 🔥', 180], ['ÇA BRÛLE,\nÇA GRATTE 😖', 180, 'irrité']], [['razor'], ['irritation', 'irrité']])),
    B("[mischievously] le Philips OneBlade a une protection de la peau pour les zones sensibles, selon la marque,", PEAU()),
    B('[excited] et dans la boîte, lame de rechange, peigne corps, sabot réglable,', KIT('lame', 'peigne', 'sabot')),
    B('[enthusiastic] quatre virgule cinq étoiles, vingt-deux mille sept cents vendus,', OBAVIS()),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']])),
  ]},
  'tn-naufrage': {p: 'ob', jacket: 2, blocks: [
    B("[shouting] Wesh, t'as une barbe de naufragé, et le réveillon c'est dans moins de trois semaines ?!",
      prob([['BARBE DE\nNAUFRAGÉ ?! 🏝️', 190], ['ET LE RÉVEILLON\nARRIVE 🎄', 150, 'réveillon']], [['stubble']])),
    B('[mischievously] le OneBlade trois cent soixante de Philips, sabot réglable pour ta barbe de trois jours,', two('ONEBLADE 360', 'SABOT RÉGLABLE', 'sabot', 180, 150)),
    B("[excited] et l'appli en Bluetooth te guide pas à pas, selon la marque,", APPLI),
    B('[enthusiastic] quatre virgule cinq étoiles, deuxième au classement des ventes,', OBAVIS('quatre', 'cinq', 'deuxième')),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']])),
  ]},
  'tn-rasoir': {p: 'ob', jacket: 0, blocks: [
    B("[shouting] T'en as pas marre de ton rasoir jetable qui te laisse des coupures partout ?!",
      prob([['TON RASOIR\nJETABLE ?! 🪒', 190], ['DES COUPURES\nPARTOUT 😖', 160, 'coupures']], [['razor'], ['irritation', 'coupures']])),
    B("[mischievously] passe au Philips OneBlade, protection de la peau pour les zones sensibles, selon la marque,", PEAU()),
    B("[excited] visage et corps, avec le peigne corps et le sabot réglable,", vig(two('VISAGE + CORPS', 'PEIGNE · SABOT', 'peigne', 170, 150), 'stubble')),
    B("[amazed] et l'appli te prévient quand la lame perd en efficacité, selon la marque,", big('ALERTE\nLAME USÉE 📱', 180, {}, SELON('selon', 600, 'selon la marque · fiche produit'))),
    B('[excited] vingt-deux mille sept cents vendus,', OBAVIS('vendus', 'vingt-deux')),
    B(CTA_SAY, cta([['PRIX DU MOMENT 👉', 'panier']])),
  ]},
  'tn-daron': {p: 'ob', jacket: 1, blocks: [
    B("[shouting] Le rasoir de ton daron, il date de l'an deux mille ?! Son cadeau de Noël est trouvé,",
      prob([['LE RASOIR\nDE TON DARON ?! 👴', 160], ['CADEAU TROUVÉ ✅', 180, 'cadeau']], [['stubble'], ['razor', 'mille']])),
    B('[excited] le Philips OneBlade trois cent soixante, visage et corps,', two('ONEBLADE 360', 'VISAGE + CORPS', 'visage', 180, 150)),
    B('[enthusiastic] lame de rechange, peigne corps, et sabot réglable dans la boîte,', KIT('lame', 'peigne', 'sabot')),
    B("[amazed] et même une appli qui lui montre sa barbe avant de couper, selon la marque,", big('STYLE MIRROR 📱\nSA BARBE AVANT DE COUPER', 110, {}, SELON('selon', 620, 'selon la marque · fiche produit'))),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']])),
  ]},
  'tn-mec': {p: 'ob', jacket: 2, blocks: [
    B("[shouting] T'as toujours pas de cadeau pour ton mec ?! Attends, regarde ça,",
      hook2('LE CADEAU\nDE TON MEC ?! 🎁', 180, 'REGARDE ÇA 👀', 'regarde', 190)),
    B('[sarcastic] fini la barbe de naufragé et les poils qui grattent,', vig(big('FINI LA BARBE\nDE NAUFRAGÉ 🏝️', 150), 'stubble')),
    B('[excited] le Philips OneBlade trois cent soixante, visage et corps, avec protection de la peau, selon la marque,', PEAU('protection')),
    B("[enthusiastic] il se connecte en Bluetooth à l'appli, qui le guide pas à pas, selon la marque,", APPLI),
    B('[excited] quatre virgule cinq étoiles, deuxième au classement des ventes,', OBAVIS('quatre', 'cinq', 'deuxième')),
    B(CTA_GARDE, cta([['GARDE CETTE VIDÉO 📌', 'garde']])),
  ]},
};
