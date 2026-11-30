/**
 * Lot 12 (30/11, pour décembre) — 25 vidéos par blocs, d'après les ventes du 23–29/11 (ventes.md).
 * ZAP cerise ×7 (meilleure vente), autobronzant Vitavea ×7 (« on ne l'exploite pas assez »), collagène Novoma ×4,
 * créatine OstroVit ×4, crème de riz ×3. Mêmes règles que le lot 11 : jamais « Black Friday », réductions à l'écran,
 * aucun montant dans la voix. Les prix varient selon l'utilisateur (consigne du 30/11) : PRIX = derniers prix des fiches.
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
export const PRIX: Record<'riz' | 'zapc' | 'zapm' | 'cre' | 'vit' | 'col', Px> = {
  riz: {old: 35.06, now: 30.9, pct: '-12 %', unit: '0,47 €', n: 66, per: 'LA DOSE', div: 'DOSES'},
  zapc: {old: 14.9, now: 10.16, pct: '-32 %', unit: '0,28 €', n: 36, per: 'LE SACHET', div: 'SACHETS'},
  zapm: {old: 15.13, now: 14.37, pct: '-5 %', unit: '0,40 €', n: 36, per: 'LE SACHET', div: 'SACHETS'},
  cre: {old: 5.41, now: 4.99, pct: '-8 %', unit: '0,05 €', n: 100, per: 'LA DOSE', div: 'DOSES'},
  vit: {old: 13.89, now: 6.4, pct: '-54 %', unit: '0,11 €', n: 60, per: 'PAR JOUR', div: 'GÉLULES'},
  col: {old: 11.77, now: 4.98, pct: '-58 %', unit: '0,17 €', n: 30, per: 'PAR JOUR', div: 'JOURS'},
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
  col: {accent: '#7FE0CF', productImage: 'videos/novoma-donne/produit.png',
    priceTag: {text: tag(PRIX.col), sub: '60 GÉLULES · 1 MOIS'}},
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


/* ------------------------------------------------------------------ collagène Novoma (mentions de la fiche, attribuées) */
const NCUT = (w1 = 'Naticol', w2 = 'acide', w3 = 'vitamine') => cut([['COLLAGÈNE NATICOL®', undefined, w1], ['ACIDE HYALURONIQUE', undefined, w2], ['VITAMINE C', undefined, w3]], 'lid');
const NGEL = (w1 = 'deux', w2 = 'soixante', w3 = 'mois') => cut([['2 GÉLULES', 'par jour', w1], ['60 GÉLULES', undefined, w2], ['1 MOIS', undefined, w3]], 'lid');
const NAVIS = (wR = 'quatre', wS = 'vingt-huit') => avis(4.7, 86, 28400, wR, wS);
const NFICHE = big('HYDRATATION DE LA PEAU\nCONFORT ARTICULAIRE', 100, {}, SELON('selon', 640, 'selon la marque · mentions de la fiche'));

export const SPECS: Record<string, {p: ProductKey; jacket: number; blocks: Block[]}> = {
  /* ============================== ZAP CERISE NOIRE ×7 */
  'zk-ouatte': {p: 'zapc', jacket: 0, blocks: [
    B("[shouting] Ouatte-de-fuck, c'est ça le prix d'un sachet de caféine en ce moment ?!", priceHook(PRIX.zapc, 'LE SACHET ?!')),
    B('[excited] ZAP cerise noire, deux boîtes de dix-huit, trente-six sachets,', two('ZAP CERISE NOIRE', '36 SACHETS', 'trente-six', 140, 190)),
    B('[amazed] et regarde-moi ce prix barré, la réduction est énorme, frérot,', deal(PRIX.zapc)),
    B("[enthusiastic] cent milligrammes de caféine par sachet, plus qu'un expresso,", ZCCMP('cent', 'expresso')),
    B('[excited] elle-théanine, vitamines B, goût cerise noire, fabriqué en Suède, discret sous la lèvre,', ZING('fabriqué')),
    B('[shouting] panier orange, FONCE !', cta([['ZAP CERISE · 36 SACHETS', 'panier']], WARN_CAFEINE)),
  ]},
  'zk-rer': {p: 'zapc', jacket: 1, blocks: [
    B('[shouting] Nan mais allô, quarante minutes de RER bondé avant ta séance ?!', hook('40 MIN DE RER\nAVANT LA SÉANCE ?! 🚆', 160)),
    B('[excited] Un ZAP cerise noire sous la lèvre pendant le trajet,', two('ZAP CERISE NOIRE', 'PENDANT LE TRAJET 🚆', 'trajet', 140, 120)),
    B("[amazed] cent milligrammes de caféine, l'énergie qui monte,", big('100 MG\nDE CAFÉINE ⚡', 190)),
    B('[enthusiastic] zéro gobelet, zéro canette, ça tient dans ta poche de jogging,', big('0 GOBELET\n0 CANETTE', 190)),
    B('[excited] trente-six sachets, et le prix est barré en ce moment,', deal(PRIX.zapc)),
    B('[shouting] panier orange, et descends à ta station !', cta([['DESCENDS À TA STATION 🚉', 'descends']], WARN_CAFEINE)),
  ]},
  'zk-revisions': {p: 'zapc', jacket: 2, blocks: [
    B("[shouting] Arrête tout, ça fait trois heures que tu révises et ton cerveau a quitté le chat ?!", hook('TON CERVEAU A\nQUITTÉ LE CHAT ?! 🧠', 160)),
    B('[mischievously] Petite pause, un ZAP cerise noire sous la lèvre,', two('PETITE PAUSE', 'ZAP CERISE NOIRE', 'ZAP', 170, 130)),
    B("[amazed] cent milligrammes de caféine, c'est plus qu'un expresso,", ZCCMP('cent', 'expresso')),
    B('[enthusiastic] avec de la elle-théanine et des vitamines B, fabriqué en Suède,', ZING('fabriqué')),
    B('[excited] deux boîtes de dix-huit, avec une vraie réduction dessus,', deal(PRIX.zapc, (a) => [ST('2 × 18 SACHETS', a('dix-huit'), 840, {size: 90})])),
    B('[shouting] panier orange, et retourne réviser !', cta([['RETOURNE RÉVISER 📚', 'retourne']], WARN_CAFEINE)),
  ]},
  'zk-pote': {p: 'zapc', jacket: 0, blocks: [
    B("[shouting] Frérot, ton pote te pique encore un sachet à chaque séance ?!", hook('TON POTE TE PIQUE\nTES SACHETS ?! 😤', 150)),
    B("[laughs] Offre-lui sa boîte, y en a deux dans le duo,", two('LE DUO', '2 BOÎTES DE 18', 'deux', 190, 140)),
    B('[excited] ZAP cerise noire, cent milligrammes de caféine par sachet,', two('ZAP CERISE NOIRE', '100 MG PAR SACHET', 'cent', 140, 140)),
    B('[enthusiastic] elle-théanine, vitamines B, fabriqué en Suède, discret sous la lèvre,', ZING('fabriqué')),
    B('[amazed] et le prix est barré, même pour deux boîtes,', deal(PRIX.zapc)),
    B('[shouting] panier orange, une boîte pour toi, une pour lui !', cta([['1 POUR TOI, 1 POUR LUI 🤝', 'boîte']], WARN_CAFEINE)),
  ]},
  'zk-foot': {p: 'zapc', jacket: 1, blocks: [
    B('[shouting] Attends attends, match de foot à dix heures dimanche et t\'as encore la tête dans le cul ?!', hook('FOOT À 10 H\nLE DIMANCHE ?! ⚽', 180)),
    B("[excited] Un ZAP cerise noire avant le coup d'envoi,", two('ZAP CERISE NOIRE', "AVANT LE COUP D'ENVOI", 'envoi', 140, 110)),
    B("[amazed] cent milligrammes de caféine, plus qu'un expresso,", ZCCMP('cent', 'expresso')),
    B('[enthusiastic] goût cerise noire, sous la lèvre, rien à boire, rien à porter,', three([['GOÛT CERISE NOIRE 🍒', 'goût', 120], ['SOUS LA LÈVRE', 'lèvre', 130], ['RIEN À BOIRE', 'boire', 130]])),
    B('[excited] trente-six sachets, avec une réduction dessus,', deal(PRIX.zapc)),
    B('[shouting] panier orange, et mets-leur trois buts !', cta([['METS-LEUR 3 BUTS ⚽', 'panier']], WARN_CAFEINE)),
  ]},
  'zk-5h': {p: 'zapc', jacket: 2, blocks: [
    B("[shouting] C'est une blague ?! Réveil à cinq heures pour le taf, et la salle après ?!", hook('RÉVEIL 5 H,\nSALLE APRÈS ?! ⏰', 180)),
    B('[excited] Un ZAP cerise noire dans la poche de ton bleu de travail,', two('ZAP CERISE NOIRE', 'DANS TA POCHE', 'poche', 140, 140)),
    B("[amazed] cent milligrammes de caféine, l'énergie qui monte,", big('100 MG\nDE CAFÉINE ⚡', 190)),
    B('[enthusiastic] elle-théanine et vitamines B, fabriqué en Suède,', ZING('fabriqué')),
    B('[excited] deux boîtes de dix-huit, et le prix est barré,', deal(PRIX.zapc, (a) => [ST('2 × 18 SACHETS', a('dix-huit'), 840, {size: 90})])),
    B("[shouting] panier orange, t'as plus d'excuse pour sauter ta séance !", cta([["PLUS D'EXCUSE 💪", 'panier']], WARN_CAFEINE)),
  ]},
  'zk-avent': {p: 'zapc', jacket: 0, blocks: [
    B("[shouting] Nan mais allô, ton calendrier de l'Avent, c'est encore du chocolat dégueu ?!", hook("TON CALENDRIER\nDE L'AVENT ?! 🎄", 170)),
    B('[mischievously] Moi c\'est trente-six sachets ZAP cerise noire, ça couvre tout décembre,', two('36 SACHETS', 'TOUT DÉCEMBRE 🎄', 'décembre', 190, 130)),
    B("[amazed] cent milligrammes de caféine par sachet, plus qu'un expresso,", ZCCMP('cent', 'expresso')),
    B('[enthusiastic] elle-théanine, vitamines B, goût cerise noire,', ZING()),
    B('[excited] et en ce moment, le prix est barré,', deal(PRIX.zapc)),
    B('[shouting] panier orange, et ouvre ta première case !', cta([['OUVRE TA 1RE CASE 🎁', 'ouvre']], WARN_CAFEINE)),
  ]},

  /* ============================== AUTOBRONZANT VITAVEA ×7 */
  'vb-ouatte': {p: 'vit', jacket: 1, blocks: [
    B("[shouting] Ouatte-de-fuck, c'est ça le prix de deux mois d'autobronzant ?!", hook(`${eur(PRIX.vit.now)}\nLES 2 MOIS ?!`, 190)),
    B('[excited] Vitavea, soixante gélules, une par jour, deux mois de cure,', GEL('une', 'soixante', 'deux')),
    B('[amazed] et le prix est barré, regarde-moi cette réduction,', deal(PRIX.vit)),
    B("[enthusiastic] hâle naturel et uniforme, sans soleil, c'est écrit sur la boîte,", HALE()),
    B('[serious] effets visibles dès le premier mois de cure, selon la marque,', VISIBLE),
    B('[shouting] produit en France, panier orange, FONCE !', cta([['PRODUIT EN FRANCE 🇫🇷', 'produit']], WARN_COMPLEMENT)),
  ]},
  'vb-date': {p: 'vit', jacket: 2, blocks: [
    B("[shouting] Nan mais allô, un date en janvier et t'as la couleur d'un cachet d'aspirine ?!", hook("TEINT DE CACHET\nD'ASPIRINE ?! 💊", 160)),
    B('[mischievously] Prends les devants dès maintenant,', big('PRENDS LES\nDEVANTS 😏', 180)),
    B('[excited] autobronzant Vitavea, une gélule par jour,', two('AUTOBRONZANT', '1 GÉLULE PAR JOUR', 'gélule', 170, 120)),
    B('[enthusiastic] hâle naturel et uniforme, sans soleil,', HALE()),
    B('[serious] effets visibles dès le premier mois de cure, selon la marque,', VISIBLE),
    B('[shouting] et le prix est barré, panier orange, et bon date !', cta([['BON DATE 😏', 'date']], WARN_COMPLEMENT)),
  ]},
  'vb-pecs': {p: 'vit', jacket: 0, blocks: [
    B("[shouting] Wesh, trois mois à taffer tes pecs, et sous les spots t'as un teint de malade ?!", hook('3 MOIS DE PECS,\nTEINT DE MALADE ?! 💪', 150)),
    B("[excited] Ajoute l'autobronzant Vitavea à ta routine, une gélule par jour,", two('AUTOBRONZANT', '1 GÉLULE PAR JOUR', 'gélule', 170, 120)),
    B('[enthusiastic] hâle naturel et uniforme, sans soleil,', HALE()),
    B('[amazed] tous types de peau, produit en France,', two('TOUS TYPES DE PEAU', 'PRODUIT EN FRANCE 🇫🇷', 'produit', 130, 120)),
    B('[excited] soixante gélules, deux mois de cure, et une réduction dessus,', deal(PRIX.vit, (a) => [ST('60 GÉLULES · 2 MOIS', a('soixante'), 840, {size: 90})])),
    B('[shouting] panier orange, et montre tes pecs !', cta([['MONTRE TES PECS 💪', 'montre']], WARN_COMPLEMENT)),
  ]},
  'vb-ete': {p: 'vit', jacket: 1, blocks: [
    B("[shouting] J'hallucine, ton bronzage de l'été est parti avec tes vacances ?!", hook("TON BRONZAGE\nDE L'ÉTÉ ?! 🏖️", 180)),
    B('[sarcastic] Et le soleil, tu le reverras en avril, au mieux,', big('LE SOLEIL ?\nEN AVRIL ☁️', 180)),
    B('[excited] autobronzant Vitavea, hâle naturel et uniforme, sans soleil,', HALE()),
    B('[enthusiastic] une gélule par jour, soixante gélules, deux mois de cure,', GEL()),
    B('[amazed] et le prix est barré, regarde,', deal(PRIX.vit)),
    B("[shouting] produit en France, panier orange, et garde l'été toute l'année !", cta([["L'ÉTÉ TOUTE L'ANNÉE ☀️", 'garde']], WARN_COMPLEMENT)),
  ]},
  'vb-avale': {p: 'vit', jacket: 2, blocks: [
    B("[shouting] Attends attends, un autobronzant qui s'avale ?!", hook("UN AUTOBRONZANT\nQUI S'AVALE ?! 💊", 170)),
    B("[excited] Vitavea, c'est en gélules, zéro crème, zéro mains orange,", big('0 CRÈME\n0 MAINS ORANGE ✋', 160)),
    B('[enthusiastic] une gélule par jour, soixante gélules, deux mois de cure,', GEL()),
    B("[amazed] hâle naturel et uniforme, sans soleil, c'est ce qui est écrit sur la boîte,", HALE()),
    B('[excited] tous types de peau, et le prix est barré,', deal(PRIX.vit, (a) => [ST('TOUS TYPES DE PEAU', a('tous'), 840, {size: 90})])),
    B('[shouting] produit en France, panier orange, FONCE !', cta([['PRODUIT EN FRANCE 🇫🇷', 'produit']], WARN_COMPLEMENT)),
  ]},
  'vb-mamie': {p: 'vit', jacket: 0, blocks: [
    B("[shouting] Frérot, ta mamie te demande si t'es malade à chaque repas de famille ?!", hook('MAMIE TE CROIT\nMALADE ?! 👵', 180)),
    B('[laughs] Rassure-la, frérot, y a une solution,', big('RASSURE\nMAMIE 😂', 200)),
    B('[excited] autobronzant Vitavea, une gélule par jour, deux mois de cure,', GEL('une', 'gélule', 'deux')),
    B('[enthusiastic] hâle naturel et uniforme, sans soleil,', HALE()),
    B('[serious] effets visibles dès le premier mois de cure, selon la marque,', VISIBLE),
    B('[shouting] et le prix est barré, panier orange, et rassure mamie !', cta([['PRIX BARRÉ 🔥', 'barré']], WARN_COMPLEMENT)),
  ]},
  'vb-pot': {p: 'vit', jacket: 1, blocks: [
    B("[shouting] C'est une blague ?! Deux mois d'autobronzant dans un seul petit pot ?!", hook('2 MOIS\nDANS UN POT ?!', 200)),
    B('[excited] Soixante gélules Vitavea, une par jour, deux mois de cure,', GEL('une', 'soixante', 'deux')),
    B('[amazed] et regarde ce que te coûte un jour,', price(PRIX.vit, 'regarde', 'coûte')),
    B('[enthusiastic] hâle naturel et uniforme, sans soleil,', late(HALE(), 'naturel')),
    B('[excited] tous types de peau, produit en France,', two('TOUS TYPES DE PEAU', 'PRODUIT EN FRANCE 🇫🇷', 'produit', 130, 120)),
    B('[serious] effets visibles dès le premier mois de cure, selon la marque,', VISIBLE),
    B('[shouting] panier orange, FONCE !', cta([['AUTOBRONZANT · 60 GÉLULES', 'panier']], WARN_COMPLEMENT)),
  ]},

  /* ============================== COLLAGÈNE NOVOMA ×4 */
  'nc-valide': {p: 'col', jacket: 2, blocks: [
    B('[shouting] Wesh, qui a validé ce prix pour un mois de collagène marin ?!', hook(`${eur(PRIX.col.now)}\nLE MOIS ?!`, 200)),
    B('[excited] Novoma, collagène marin et acide hyaluronique, soixante gélules,', two('COLLAGÈNE MARIN', '+ ACIDE HYALURONIQUE', 'acide', 150, 110)),
    B('[amazed] et le prix est barré, regarde-moi ça,', deal(PRIX.col)),
    B('[enthusiastic] dedans, du collagène hydrolysé Naticol, de l\'acide hyaluronique et de la vitamine C,', NCUT()),
    B('[excited] quatre virgule sept étoiles, plus de vingt-huit mille vendus,', NAVIS()),
    B('[shouting] boutique officielle, panier orange, FONCE !', cta([['BOUTIQUE OFFICIELLE', 'boutique']], WARN_COMPLEMENT)),
  ]},
  'nc-routine': {p: 'col', jacket: 0, blocks: [
    B("[shouting] J'hallucine, dix produits de skincare dans ta salle de bain, et rien pour l'intérieur ?!", hook('TA ROUTINE,\nQUE DEHORS ?! 🧴', 180)),
    B('[excited] Novoma, collagène marin et acide hyaluronique, en gélules,', two('COLLAGÈNE MARIN', '+ ACIDE HYALURONIQUE', 'acide', 150, 110)),
    B('[serious] hydratation de la peau et confort articulaire, selon la marque,', NFICHE),
    B('[enthusiastic] deux gélules par jour, soixante gélules, un mois,', NGEL()),
    B('[amazed] et en ce moment, le prix est barré,', deal(PRIX.col)),
    B('[shouting] boutique officielle, panier orange, FONCE !', cta([['BOUTIQUE OFFICIELLE', 'boutique']], WARN_COMPLEMENT)),
  ]},
  'nc-seances': {p: 'col', jacket: 1, blocks: [
    B('[shouting] Arrête tout, quatre séances par semaine, et tu penses jamais à tes articulations ?!', hook('ET TES\nARTICULATIONS ?! 🦵', 180)),
    B('[excited] Collagène marin Novoma, Naticol, avec acide hyaluronique et vitamine C,', NCUT()),
    B("[serious] confort articulaire et hydratation de la peau, c'est ce que met en avant la marque, selon la fiche,", NFICHE),
    B('[enthusiastic] deux gélules par jour, un mois dans le sachet,', NGEL('deux', 'gélules', 'mois')),
    B('[excited] quatre virgule sept étoiles, vingt-huit mille vendus,', NAVIS()),
    B('[shouting] et le prix est barré, panier orange !', cta([['PRIX BARRÉ 🔥', 'barré']], WARN_COMPLEMENT)),
  ]},
  'nc-jour': {p: 'col', jacket: 2, blocks: [
    B("[shouting] C'est une blague ?! Le collagène marin à ce prix par jour, sérieux ?!", priceHook(PRIX.col, 'PAR JOUR ?!')),
    B('[excited] Soixante gélules Novoma, deux par jour, ça fait un mois de cure,', NGEL('deux', 'soixante', 'mois')),
    B('[amazed] tu prends le prix, tu divises par trente jours, et voilà,', price(PRIX.col, 'divises', 'trente')),
    B("[enthusiastic] collagène marin, acide hyaluronique et vitamine C,", late(three([['COLLAGÈNE MARIN', 'collagène', 130], ['ACIDE HYALURONIQUE', 'acide', 110], ['VITAMINE C', 'vitamine', 150]]), 'acide')),
    B('[excited] quatre virgule sept étoiles, vingt-huit mille vendus,', NAVIS()),
    B('[shouting] boutique officielle, panier orange, FONCE !', cta([['BOUTIQUE OFFICIELLE', 'boutique']], WARN_COMPLEMENT)),
  ]},

  /* ============================== CRÉATINE OSTROVIT ×4 */
  'cy-whey': {p: 'cre', jacket: 0, blocks: [
    B('[shouting] Ouatte-de-fuck, tu prends de la whey depuis deux ans, mais pas de créatine ?!', hook('DE LA WHEY,\nMAIS PAS DE CRÉA ?! 😳', 160)),
    B(ALLEG_SAY, ALLEG),
    B('[excited] OstroVit, créatine monohydrate, cent doses dans un sachet,', two('OSTROVIT', '100 DOSES', 'cent', 190, 200)),
    B('[enthusiastic] ultra micronisée, deux cents mesh, goût citron,', three([['ULTRA MICRONISÉE', 'micronisée', 120], ['200 MESH', 'mesh', 150], ['GOÛT CITRON 🍋', 'citron', 130]])),
    B('[amazed] et le prix est barré en ce moment,', deal(PRIX.cre)),
    B('[shouting] boutique officielle, panier orange, FONCE !', cta([['BOUTIQUE OFFICIELLE', 'boutique']], WARN_CRE)),
  ]},
  'cy-findemois': {p: 'cre', jacket: 1, blocks: [
    B('[shouting] Wesh, fin de mois difficile, mais tu veux quand même ta créatine ?!', hook('FIN DE MOIS\nDIFFICILE ?! 💸', 190)),
    B('[excited] Le sachet OstroVit, divisé par cent doses, regarde,', price(PRIX.cre, 'OstroVit', 'cent')),
    B(ALLEG_SAY, late(ALLEG, 'créatine')),
    B('[enthusiastic] et y a cinq goûts, citron, naturel, pomme verte, mangue, melon,', FLAV('cinq')),
    B("[mischievously] même avec un compte en banque dans le rouge, t'as aucune excuse,", big("AUCUNE\nEXCUSE 😏", 200)),
    B('[shouting] boutique officielle, panier orange, FONCE !', cta([['BOUTIQUE OFFICIELLE', 'boutique']], WARN_CRE)),
  ]},
  'cy-oubli': {p: 'cre', jacket: 2, blocks: [
    B("[shouting] Nan mais allô, t'oublies ta créatine un jour sur deux ?!", hook('TU OUBLIES TA\nCRÉATINE ?! 🤦', 170)),
    B('[mischievously] Mets le sachet à côté de ta brosse à dents, tous les matins,', big('À CÔTÉ DE TA\nBROSSE À DENTS 🪥', 140)),
    B('[excited] OstroVit, trois grammes par dose, cent doses dans le sachet,', two('3 G PAR DOSE', '100 DOSES', 'cent', 160, 200)),
    B(ALLEG_SAY, ALLEG),
    B('[amazed] et y a une réduction dessus,', deal(PRIX.cre)),
    B("[shouting] panier orange, et oublie plus rien !", cta([['OUBLIE PLUS RIEN 🧠', 'oublie']], WARN_CRE)),
  ]},
  'cy-debutant': {p: 'cre', jacket: 0, blocks: [
    B("[shouting] J'hallucine, tu commences la muscu et personne t'a parlé de créatine ?!", hook("PERSONNE T'A PARLÉ\nDE CRÉATINE ?! 🤐", 150)),
    B(ALLEG_SAY, ALLEG),
    B('[excited] la plus simple, la monohydrate, OstroVit, cent doses,', two('CRÉATINE MONOHYDRATE', '100 DOSES', 'cent', 120, 200)),
    B('[enthusiastic] et cinq goûts, citron, naturel, pomme verte, mangue, melon,', FLAV('cinq')),
    B('[amazed] et en ce moment, le prix est barré,', deal(PRIX.cre)),
    B('[shouting] boutique officielle, panier orange, FONCE !', cta([['BOUTIQUE OFFICIELLE', 'boutique']], WARN_CRE)),
  ]},

  /* ============================== CRÈME DE RIZ ×3 */
  'ry-cereales': {p: 'riz', jacket: 1, blocks: [
    B('[shouting] Wesh, ton bol de céréales du matin, c\'est une vraie piscine de sucre ou quoi ?!', hook('TES CÉRÉALES\nPLEINES DE SUCRE ?! 🥣', 160)),
    B('[excited] Crème de riz Nutrimea, saveur biscuit, zéro gramme de sucres,', two('CRÈME DE RIZ', '0 G DE SUCRES', 'zéro', 170, 160)),
    B('[enthusiastic] vingt-trois grammes de glucides par dose, cent six calories,', two('23 G DE GLUCIDES', '106 KCAL', 'cent', 140, 190)),
    B('[amazed] deux kilos, soixante-six doses, et le prix est barré,', deal(PRIX.riz, (a) => [ST('2 KG · 66 DOSES', a('deux'), 840, {size: 90})])),
    B('[excited] vegan, sans gluten, sans lactose,', three([['VEGAN 🌱', 'vegan', 160], ['SANS GLUTEN', 'gluten', 140], ['SANS LACTOSE', 'lactose', 140]])),
    B('[shouting] panier orange, et range tes céréales !', cta([['RANGE TES CÉRÉALES 🥣', 'range']])),
  ]},
  'ry-ventrevide': {p: 'riz', jacket: 2, blocks: [
    B('[shouting] Nan mais allô, tu vas à la salle le ventre vide ?!', hook('À LA SALLE\nLE VENTRE VIDE ?! 😵', 180)),
    B('[excited] Une dose de crème de riz Nutrimea, saveur biscuit,', two('CRÈME DE RIZ', 'SAVEUR BISCUIT 🍪', 'biscuit', 170, 130)),
    B('[enthusiastic] vingt-trois grammes de glucides, cent six calories,', two('23 G DE GLUCIDES', '106 KCAL', 'cent', 140, 190)),
    B('[amazed] la recette de la fiche : cinquante grammes, trente grammes de whey, deux cents millilitres de lait,', RRECETTE),
    B('[excited] soixante-six doses, avec une réduction dessus,', deal(PRIX.riz)),
    B('[shouting] panier orange, et mange avant ta séance !', cta([['MANGE AVANT TA SÉANCE 🥣', 'mange']])),
  ]},
  'ry-petitdej': {p: 'riz', jacket: 0, blocks: [
    B('[shouting] Ouatte-de-fuck, soixante-six petits-déj de prise de masse dans un seul sachet ?!', hook('66 PETITS-DÉJ\nDANS UN SACHET ?!', 160)),
    B('[excited] Crème de riz Nutrimea, deux kilos, trente grammes la dose,', two('2 KG', '30 G LA DOSE', 'trente', 200, 150)),
    B('[amazed] et regarde ce que te coûte un petit-déj,', price(PRIX.riz, 'regarde', 'coûte')),
    B('[enthusiastic] saveur biscuit, zéro sucre, vegan,', late(three([['SAVEUR BISCUIT 🍪', 'biscuit', 120], ['0 SUCRE', 'zéro', 160], ['VEGAN 🌱', 'vegan', 150]]), 'zéro')),
    B('[enthusiastic] vingt-trois grammes de glucides par dose, cent six calories,', two('23 G DE GLUCIDES', '106 KCAL', 'cent', 140, 190)),
    B('[excited] quatre virgule cinq étoiles, presque neuf mille vendus,', RAVIS()),
    B('[shouting] boutique officielle, panier orange, FONCE !', cta([['BOUTIQUE OFFICIELLE', 'boutique']])),
  ]},
};
