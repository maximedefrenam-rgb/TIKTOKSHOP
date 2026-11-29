/**
 * Lot 9 (29/11) — 20 vidéos par blocs (src/lib/blocks.ts), 5 par produit, accroches choc dès l'image 0.
 * Topdon CarPal (dongle OBD2), Frisia Tétines bleues (bonbons), Philips OneBlade 360, montre connectée Toobur.
 * Faits : produits/<nom>/infos.md. Urgence réelle : Black Friday du 11 au 30 novembre (les 4 fiches).
 * Classement : OK dans la vidéo (réel, fiche), JAMAIS dans la légende.
 */
import {kw} from '../../src/lib/variant';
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

/* ------------------------------------------------------------------ scènes génériques (mêmes que le lot 8) */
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
const avis = (rating: number, reviews: number, sold: number, wR: string, wS: string, rank?: [string, string]): SceneFn => (a) => ({
  kind: 'reviews', rating, reviews, sold, ratingAt: a(wR), soldAt: a(wS), ...(rank ? {rank: rank[0], rankAt: a(rank[1])} : {})});
const photo = (image: string, t1: string, w1: string, t2?: string, w2?: string, extra: (a: Anchor) => K[] = () => []): SceneFn => (a) => ({kind: 'photo', image, keywords: [
  kw(t1, a(w1), {y: 250, size: 110, color: 'accent', stack: true}), ...(t2 && w2 ? [kw(t2, a(w2), {y: 365, size: 85, stack: true})] : []), ...extra(a)]});
const cta = (lines: [string, string][], warn?: string): SceneFn => (a, t0) => ({kind: 'cta', arrowAt: a('panier'), keywords: [
  ...lines.map(([t, w], i) => kw(t, a(w), {y: 480 + i * 100, size: 90, stack: true, color: i ? 'white' : 'accent'})),
  ...(warn ? [kw(warn, t0 + 0.05, {y: 500 + lines.length * 100, size: 30, small: true, stack: true})] : [])]});
const SELON = (w: string, y = 640, who = 'selon la marque') => (a: Anchor) => [SM(who, a(w), y)];

/* ------------------------------------------------------------------ produits */
export const PRODUCTS = {
  carpal: {accent: '#2E8BFF', productImage: 'videos/carpal-ouatte/produit.png', productScale: 0.9,
    priceTag: {text: '29,99 € AVEC COUPONS', sub: "BLACK FRIDAY JUSQU'AU 30/11"}},
  frisia: {accent: '#3FA9F5', productImage: 'videos/frisia-ouatte/produit.png', productScale: 0.8,
    priceTag: {text: '6,99 € · 200 G', sub: 'LIVRAISON GRATUITE DÈS 20 €'}},
  ob: {accent: '#C8E000', productImage: 'videos/ob-ouatte/produit.png', productScale: 0.85,
    priceTag: {text: '29,99 € AVEC COUPONS', sub: 'LE PLUS BAS SUR 30 JOURS'}},
  tb: {accent: '#3FD0E8', productImage: 'videos/tb-ouatte/produit.png', productScale: 0.9,
    priceTag: {text: '23,99 € AVEC COUPONS', sub: "BLACK FRIDAY JUSQU'AU 30/11"}},
} as const;
export type ProductKey = keyof typeof PRODUCTS;

/* ------------------------------------------------------------------ Topdon CarPal */
const CAR = 'videos/photos/carpal-voiture.jpg';
const MOTEUR = 'videos/photos/carpal-moteur.jpg';
const CSYS = cut([['MOTEUR · BOÎTE', undefined, 'moteur'], ['ABS · AIRBAG', undefined, 'ABS'], ['CLIM · ESP', undefined, 'clim']]);
const COUPONS = (w = 'coupons') => big('29,99 €\nAVEC COUPONS', 190, {}, (a) => [SM('prix affiché 37,49 €', a(w), 625)]);

/* ------------------------------------------------------------------ Frisia */
const FAVIS = (wR: string, wS: string, wRank?: string) => avis(4.5, 939, 22000, wR, wS, wRank ? ['1ER AU CLASSEMENT DES VENTES', wRank] : undefined);

/* ------------------------------------------------------------------ Philips OneBlade */
const KIT = (a: string, b: string, c: string) => cut([['LAME DE RECHANGE', undefined, a], ['PEIGNE CORPS', undefined, b], ['SABOT RÉGLABLE', undefined, c]]);
const OBPRIX = (w: string) => two('50,99 €', '29,99 €\nAVEC COUPONS', w, 150, 170);

/* ------------------------------------------------------------------ Toobur */
const TBPRIX = (w: string) => two('29,99 €', '23,99 €\nAVEC COUPONS', w, 150, 170);
const SOMMEIL = 'videos/photos/toobur-sommeil.jpg';

export const SPECS: Record<string, {p: ProductKey; jacket: number; blocks: Block[]}> = {
  /* ============================== TOPDON CARPAL ×5 */
  'carpal-ouatte': {p: 'carpal', jacket: 0, blocks: [
    B('[shouting] Ouatte-de-fuck, trente balles pour scanner TOUTE ta voiture ?!', hook('30 € POUR SCANNER\nTOUTE TA CAISSE ?!', 165, 'avec les coupons')),
    B('[excited] Le Topdon CarPal, tu le branches sur la prise OBD, et ton téléphone devient un scanner,', photo(CAR, 'TON TÉLÉPHONE', 'téléphone', 'DEVIENT UN SCANNER', 'scanner')),
    B('[enthusiastic] moteur, boîte, ABS, airbag, clim,', CSYS),
    B('[amazed] plus de quatre-vingt-dix marques, et plus de dix mille modèles, selon la marque,', two('90+ MARQUES', '10 000+ MODÈLES', 'dix', 170, 150, SELON('dix', 620))),
    B('[amazed] trente-sept quarante-neuf, et vingt-neuf quatre-vingt-dix-neuf avec les coupons,', COUPONS()),
    B("[shouting] livraison gratuite, Black Friday jusqu'au trente, panier orange, FONCE !", cta([['LIVRAISON GRATUITE', 'livraison'], ["BLACK FRIDAY · JUSQU'AU 30/11", 'Black']])),
  ]},
  'carpal-voyant': {p: 'carpal', jacket: 1, blocks: [
    B("[shouting] Ton voyant moteur s'allume et tu paniques comme un con ?!", hook('VOYANT MOTEUR\nALLUMÉ ?! 😱', 180)),
    B("[sarcastic] Avant de foncer au garage, regarde déjà ce qu'elle a, ta caisse,", big("REGARDE D'ABORD\nCE QU'ELLE A 🔍", 160)),
    B('[excited] Branche le CarPal, il lit le code défaut direct sur ton téléphone,', photo(MOTEUR, 'LIT LE CODE DÉFAUT', 'lit', 'SUR TON TÉLÉPHONE', 'téléphone')),
    B("[enthusiastic] il t'affiche la gravité, et le guide de réparation,", three([['GRAVITÉ ⚠️', 'gravité', 150], ['GUIDE DE RÉPARATION', 'guide', 110]])),
    B('[serious] et il peut effacer le code,', big('LIT + EFFACE\nLES CODES', 190)),
    B("[enthusiastic] plus six fonctions d'entretien, vidange, batterie, frein de parking,", cut([["6 FONCTIONS D'ENTRETIEN", undefined, 'six'], ['RAZ VIDANGE · BATTERIE', undefined, 'vidange'], ['FREIN DE PARKING', undefined, 'frein']])),
    B("[shouting] vingt-neuf quatre-vingt-dix-neuf avec les coupons, livraison gratuite, Black Friday jusqu'au trente, panier orange, FONCE !", cta([['29,99 € AVEC COUPONS', 'vingt-neuf'], ['LIVRAISON GRATUITE', 'livraison'], ["BLACK FRIDAY · JUSQU'AU 30/11", 'Black']])),
  ]},
  'carpal-valide': {p: 'carpal', jacket: 2, blocks: [
    B('[shouting] Wesh, un scanner auto à vingt-neuf balles, mais qui a validé ce prix ?!', hook('SCANNER AUTO\n29,99 € ?!', 200, 'avec les coupons')),
    B('[excited] quatre virgule quatre étoiles, vingt-cinq mille vendus, troisième au classement des ventes,', avis(4.4, 2000, 25300, 'quatre', 'vingt-cinq', ['3E AU CLASSEMENT DES VENTES', 'troisième'])),
    B("[enthusiastic] six fonctions d'entretien, vidange, batterie, frein de parking,", cut([["6 FONCTIONS D'ENTRETIEN", undefined, 'six'], ['RAZ VIDANGE · BATTERIE', undefined, 'vidange'], ['FREIN DE PARKING', undefined, 'frein']])),
    B('[excited] il lit ET efface les codes défaut,', big('LIT + EFFACE\nLES CODES', 190)),
    B('[enthusiastic] Bluetooth, sur Android et iPhone,', two('BLUETOOTH', 'ANDROID · iOS', 'Android', 170, 140)),
    B('[amazed] et ça tient dans la paume de ta main,', big('TIENT DANS\nTA MAIN ✋', 190)),
    B("[shouting] livraison gratuite, Black Friday jusqu'au trente, panier orange, FONCE !", cta([['LIVRAISON GRATUITE', 'livraison'], ["BLACK FRIDAY · JUSQU'AU 30/11", 'Black']])),
  ]},
  'carpal-garage': {p: 'carpal', jacket: 0, blocks: [
    B('[sarcastic] Tu vas encore filer ton fric au garage juste pour lire un code ?!', hook('LE GARAGE JUSTE POUR\nLIRE UN CODE ?!', 150)),
    B('[excited] Le CarPal, en Bluetooth, sur Android et iPhone,', two('TOPDON CARPAL', 'BLUETOOTH · ANDROID · iOS', 'Bluetooth', 160, 100)),
    B('[amazed] il fait le bilan de santé de toute ta voiture,', photo(CAR, 'BILAN DE SANTÉ', 'bilan', 'DE TOUTE TA VOITURE', 'toute')),
    B('[enthusiastic] moteur, boîte, ABS, airbag, clim,', CSYS),
    B('[serious] il lit les codes défaut, il les efface, et il te donne le guide de réparation,', three([['LIT LES CODES', 'lit', 130], ['LES EFFACE', 'efface', 130], ['GUIDE DE RÉPARATION', 'guide', 110]])),
    B("[shouting] vingt-neuf quatre-vingt-dix-neuf avec les coupons, livraison gratuite, Black Friday jusqu'au trente, panier orange, FONCE !", cta([['29,99 € AVEC COUPONS', 'vingt-neuf'], ['LIVRAISON GRATUITE', 'livraison'], ["BLACK FRIDAY · JUSQU'AU 30/11", 'Black']])),
  ]},
  'carpal-occasion': {p: 'carpal', jacket: 1, blocks: [
    B("[shouting] Tu achètes une voiture d'occasion sans la scanner ?! T'es malade ?!", hook("UNE OCCASION\nSANS LA SCANNER ?!", 180)),
    B('[excited] Branche le CarPal sur la prise OBD, scan complet sur ton téléphone,', photo(CAR, 'SCAN COMPLET', 'scan', 'SUR TON TÉLÉPHONE', 'téléphone')),
    B('[amazed] plus de quatre-vingt-dix marques, plus de dix mille modèles,', two('90+ MARQUES', '10 000+ MODÈLES', 'dix', 170, 150, SELON('dix', 620))),
    B('[enthusiastic] codes défaut, gravité, guide de réparation,', cut([['CODES DÉFAUT', undefined, 'codes'], ['GRAVITÉ', undefined, 'gravité'], ['GUIDE DE RÉPARATION', undefined, 'guide']])),
    B("[excited] et six fonctions d'entretien en plus, vidange, batterie, frein de parking,", three([["6 FONCTIONS D'ENTRETIEN", 'six', 110], ['VIDANGE · BATTERIE', 'vidange', 120], ['FREIN DE PARKING', 'frein', 120]])),
    B('[shouting] vingt-neuf quatre-vingt-dix-neuf avec les coupons, livraison gratuite, panier orange, FONCE !', cta([['29,99 € AVEC COUPONS', 'vingt-neuf'], ['LIVRAISON GRATUITE', 'livraison']])),
  ]},

  /* ============================== FRISIA TÉTINES BLEUES ×5 */
  'frisia-ouatte': {p: 'frisia', jacket: 2, blocks: [
    B('[shouting] Ouatte-de-fuck, deux cents grammes de bonbons acides à six quatre-vingt-dix-neuf ?!', hook('200 G DE BONBONS\nÀ 6,99 € ?! 🍬', 180)),
    B('[excited] Les Tétines Bleues de Frisia, framboise, et bien acides, ça pique,', two('TÉTINES BLEUES', 'FRAMBOISE · ACIDE 🤤', 'framboise', 170, 110)),
    B('[amazed] quatre virgule cinq étoiles, vingt-deux mille vendus, premier au classement des ventes,', FAVIS('quatre', 'vingt-deux', 'premier')),
    B('[enthusiastic] expédié depuis la France,', big('EXPÉDIÉ DEPUIS\nLA FRANCE 🇫🇷', 170)),
    B("[shouting] livraison gratuite dès vingt euros, Black Friday jusqu'au trente, panier orange, FONCE !", cta([['LIVRAISON GRATUITE DÈS 20 €', 'livraison'], ["BLACK FRIDAY · JUSQU'AU 30/11", 'Black']])),
  ]},
  'frisia-acide': {p: 'frisia', jacket: 0, blocks: [
    B("[shouting] Wesh, t'as déjà mangé un bonbon qui te fait plisser les yeux ?!", hook('LE BONBON QUI TE FAIT\nPLISSER LES YEUX 😵', 150)),
    B('[excited] Les Tétines Bleues Frisia, goût framboise, enrobées de sucre acide,', two('TÉTINES BLEUES', 'FRAMBOISE ACIDE', 'enrobées', 170, 130)),
    B("[mischievously] t'en prends une, et tu peux plus t'arrêter,", big("IMPOSSIBLE DE\nS'ARRÊTER 😂", 180)),
    B('[amazed] six quatre-vingt-dix-neuf les deux cents grammes,', big('6,99 €\nLES 200 G', 210)),
    B('[amazed] et moins vingt pour cent au-delà de vingt-cinq euros,', big('-20 % AU-DELÀ\nDE 25 €', 170)),
    B('[excited] quatre virgule cinq étoiles, vingt-deux mille vendus,', FAVIS('quatre', 'vingt-deux')),
    B('[enthusiastic] expédié depuis la France,', big('EXPÉDIÉ DEPUIS\nLA FRANCE 🇫🇷', 170)),
    B("[shouting] livraison gratuite dès vingt euros, Black Friday jusqu'au trente, panier orange, FONCE !", cta([['LIVRAISON GRATUITE DÈS 20 €', 'livraison'], ["BLACK FRIDAY · JUSQU'AU 30/11", 'Black']])),
  ]},
  'frisia-film': {p: 'frisia', jacket: 1, blocks: [
    B('[shouting] Ta soirée film sans bonbons ?! Nan mais allô ?!', hook('SOIRÉE FILM\nSANS BONBONS ?! 🍿', 165)),
    B('[excited] Les Tétines Bleues de Frisia, framboise acide,', two('TÉTINES BLEUES', 'FRAMBOISE ACIDE', 'framboise', 170, 130)),
    B("[mischievously] t'en prends une, et tu peux plus t'arrêter,", big("IMPOSSIBLE DE\nS'ARRÊTER 😂", 180)),
    B("[enthusiastic] en deux cents grammes, ou jusqu'à deux kilos et demi pour les vrais,", two('200 G', "JUSQU'À 2,5 KG 😳", 'kilos', 210, 140)),
    B('[amazed] et moins vingt pour cent au-delà de vingt-cinq euros,', big('-20 % AU-DELÀ\nDE 25 €', 170)),
    B('[excited] quatre virgule cinq étoiles, vingt-deux mille vendus, premier au classement des ventes,', FAVIS('quatre', 'vingt-deux', 'premier')),
    B('[enthusiastic] expédié depuis la France, livraison gratuite dès vingt euros,', two('EXPÉDIÉ DE FRANCE 🇫🇷', 'LIVRAISON GRATUITE\nDÈS 20 €', 'livraison', 120, 130)),
    B("[shouting] Black Friday jusqu'au trente, panier orange, FONCE !", cta([["BLACK FRIDAY · JUSQU'AU 30/11", 'Black']])),
  ]},
  'frisia-valide': {p: 'frisia', jacket: 2, blocks: [
    B('[shouting] Six quatre-vingt-dix-neuf les bonbons numéro un des ventes, qui a validé ?!', hook('6,99 €\nQUI A VALIDÉ ?!', 200)),
    B('[excited] premier au classement, vingt-deux mille vendus, quatre virgule cinq étoiles,', FAVIS('quatre', 'vingt-deux', 'premier')),
    B('[enthusiastic] framboise, bleu, et ACIDE,', three([['FRAMBOISE', 'framboise', 140], ['BLEU 💙', 'bleu', 140], ['ACIDE 🤤', 'ACIDE', 160]])),
    B("[mischievously] t'en prends une, et tu peux plus t'arrêter,", big("IMPOSSIBLE DE\nS'ARRÊTER 😂", 180)),
    B('[amazed] et moins vingt pour cent au-delà de vingt-cinq euros,', big('-20 % AU-DELÀ\nDE 25 €', 170)),
    B('[amazed] expédié depuis la France,', big('EXPÉDIÉ DEPUIS\nLA FRANCE 🇫🇷', 170)),
    B('[shouting] livraison gratuite dès vingt euros, panier orange, FONCE !', cta([['LIVRAISON GRATUITE DÈS 20 €', 'livraison']])),
  ]},
  'frisia-astuce': {p: 'frisia', jacket: 0, blocks: [
    B('[mischievously] Petite astuce pour pas payer la livraison de tes bonbons !', hook('ASTUCE 💡\nLIVRAISON OFFERTE', 170)),
    B('[excited] livraison gratuite dès vingt euros de commande,', big('GRATUITE\nDÈS 20 €', 210)),
    B('[amazed] et au-delà de vingt-cinq euros, moins vingt pour cent,', big('-20 % AU-DELÀ\nDE 25 €', 170)),
    B('[enthusiastic] donc tu fais ton stock de Tétines Bleues framboise acide,', two('TON STOCK', 'TÉTINES BLEUES 🍬', 'Tétines', 200, 130)),
    B("[amazed] y'a même le format deux kilos et demi pour les vrais,", two('200 G', "JUSQU'À 2,5 KG 😳", 'kilos', 210, 140)),
    B('[excited] quatre virgule cinq étoiles, vingt-deux mille vendus,', FAVIS('quatre', 'vingt-deux')),
    B('[enthusiastic] expédié depuis la France,', big('EXPÉDIÉ DEPUIS\nLA FRANCE 🇫🇷', 170)),
    B("[shouting] Black Friday jusqu'au trente, panier orange, FONCE !", cta([["BLACK FRIDAY · JUSQU'AU 30/11", 'Black']])),
  ]},

  /* ============================== PHILIPS ONEBLADE 360 ×5 */
  'ob-ouatte': {p: 'ob', jacket: 1, blocks: [
    B('[shouting] Ouatte-de-fuck, le OneBlade de Philips à vingt-neuf quatre-vingt-dix-neuf ?!', hook('ONEBLADE PHILIPS\n29,99 € ?!', 180, 'avec les coupons')),
    B('[excited] normalement cinquante quatre-vingt-dix-neuf, le plus bas sur trente jours,', two('50,99 €', 'LE PLUS BAS\nSUR 30 JOURS', 'plus', 150, 140)),
    B('[enthusiastic] visage et corps, lame de rechange, peigne corps, sabot réglable,', KIT('lame', 'peigne', 'sabot')),
    B('[excited] quatre virgule cinq étoiles, vingt-deux mille sept cents vendus,', avis(4.5, 1200, 22700, 'quatre', 'vingt-deux')),
    B("[amazed] et il se connecte en Bluetooth à l'appli,", big('CONNECTÉ\nEN BLUETOOTH 📱', 180)),
    B("[shouting] livraison gratuite, Black Friday jusqu'au trente, panier orange, FONCE !", cta([['LIVRAISON GRATUITE', 'livraison'], ["BLACK FRIDAY · JUSQU'AU 30/11", 'Black']])),
  ]},
  'ob-barbe': {p: 'ob', jacket: 2, blocks: [
    B('[sarcastic] Ta barbe ressemble à une pelouse pas tondue, frérot ?!', hook('TA BARBE = UNE\nPELOUSE PAS TONDUE ?!', 150)),
    B("[excited] Le Philips OneBlade trois cent soixante, avec l'appli,", two('ONEBLADE 360', '+ APPLI 📱', 'appli', 180, 150)),
    B('[amazed] tu testes des styles de barbe en direct, et elle te guide pas à pas,', two('TESTE TON STYLE\nEN DIRECT', 'GUIDÉ PAS À PAS', 'guide', 130, 120, SELON('guide', 660, 'selon Philips'))),
    B('[enthusiastic] lame de rechange, peigne corps, sabot réglable,', KIT('lame', 'peigne', 'sabot')),
    B("[amazed] et l'appli te prévient quand ta lame fatigue,", big('ALERTE\nLAME 🔔', 210, {}, SELON('lame', 640, 'selon Philips'))),
    B('[excited] boutique officielle Philips, le plus bas sur trente jours,', two('BOUTIQUE OFFICIELLE ✅', 'LE PLUS BAS\nSUR 30 JOURS', 'plus', 120, 140)),
    B('[shouting] vingt-neuf quatre-vingt-dix-neuf avec les coupons, livraison gratuite, panier orange, FONCE !', cta([['29,99 € AVEC COUPONS', 'vingt-neuf'], ['LIVRAISON GRATUITE', 'livraison']])),
  ]},
  'ob-classement': {p: 'ob', jacket: 0, blocks: [
    B('[shouting] Wesh, le deuxième au classement des ventes à trente balles ?!', hook('2E DES VENTES\nÀ 29,99 € ?!', 180, 'avec les coupons')),
    B('[excited] vingt-deux mille sept cents vendus, quatre virgule cinq étoiles,', avis(4.5, 1200, 22700, 'quatre', 'vingt-deux', ['2E AU CLASSEMENT DES VENTES', 'vingt-deux'])),
    B('[enthusiastic] visage et corps, avec peigne corps et protection peau,', cut([['VISAGE + CORPS', undefined, 'visage'], ['PEIGNE CORPS', undefined, 'peigne'], ['PROTECTION PEAU', undefined, 'protection']])),
    B("[amazed] et sur l'appli, tu testes des styles de barbe en direct,", big('TESTE TON STYLE\nEN DIRECT 📱', 150, {}, SELON('direct', 640, 'selon Philips'))),
    B('[excited] cinquante quatre-vingt-dix-neuf, et vingt-neuf quatre-vingt-dix-neuf avec les coupons,', OBPRIX('vingt-neuf')),
    B('[amazed] boutique officielle Philips,', big('BOUTIQUE\nOFFICIELLE ✅', 190)),
    B('[shouting] le plus bas sur trente jours, livraison gratuite, panier orange, FONCE !', cta([['LE PLUS BAS SUR 30 JOURS', 'plus'], ['LIVRAISON GRATUITE', 'livraison']])),
  ]},
  'ob-batterie': {p: 'ob', jacket: 1, blocks: [
    B('[sarcastic] Ton rasoir te lâche en plein milieu de la joue, putain ?!', hook('TON RASOIR LÂCHE\nEN PLEINE JOUE ?!', 165)),
    B("[excited] Le OneBlade trois cent soixante t'affiche les minutes qui te restent sur l'appli,", big('MINUTES\nRESTANTES 🔋', 190, {}, SELON('minutes', 640, 'selon Philips'))),
    B("[amazed] et il te prévient quand ta lame fatigue,", big('ALERTE\nLAME 🔔', 210)),
    B('[enthusiastic] lame de rechange déjà dans la boîte,', big('+ LAME DE RECHANGE\nDANS LA BOÎTE', 140)),
    B('[excited] visage et corps, avec peigne corps et protection peau,', cut([['VISAGE + CORPS', undefined, 'visage'], ['PEIGNE CORPS', undefined, 'peigne'], ['PROTECTION PEAU', undefined, 'protection']])),
    B('[amazed] quatre virgule cinq étoiles, vingt-deux mille sept cents vendus,', avis(4.5, 1200, 22700, 'quatre', 'vingt-deux')),
    B('[shouting] vingt-neuf quatre-vingt-dix-neuf au lieu de cinquante quatre-vingt-dix-neuf, livraison gratuite, panier orange, FONCE !', cta([['29,99 € AVEC COUPONS', 'vingt-neuf'], ['PRIX AFFICHÉ 50,99 €', 'cinquante'], ['LIVRAISON GRATUITE', 'livraison']])),
  ]},
  'ob-noel': {p: 'ob', jacket: 2, blocks: [
    B('[excited] Tu sais pas quoi offrir à ton mec pour Noël ?! Arrête de chercher !', hook('CADEAU DE NOËL\nPOUR TON MEC ? 🎁', 180)),
    B('[enthusiastic] le Philips OneBlade trois cent soixante, visage et corps,', two('ONEBLADE 360', 'VISAGE + CORPS', 'visage', 180, 140)),
    B('[amazed] dans la boîte, lame de rechange, peigne corps, sabot réglable,', KIT('lame', 'peigne', 'sabot')),
    B("[excited] et avec l'appli, il le guide pas à pas pour sa barbe,", big("GUIDÉ PAS À PAS\nSUR L'APPLI 📱", 150, {}, SELON('guide', 640, 'selon Philips'))),
    B('[shouting] vingt-neuf quatre-vingt-dix-neuf avec les coupons, au lieu de cinquante quatre-vingt-dix-neuf,', OBPRIX('vingt-neuf')),
    B('[shouting] livré avant Noël, panier orange, FONCE !', cta([['LIVRÉ DU 11 AU 17 DÉC.', 'livré']])),
  ]},

  /* ============================== MONTRE TOOBUR ×5 (pas de « livraison gratuite » : seuil 30 €) */
  'tb-ouatte': {p: 'tb', jacket: 0, blocks: [
    B('[shouting] Ouatte-de-fuck, une montre connectée à vingt-trois quatre-vingt-dix-neuf ?!', hook('MONTRE CONNECTÉE\n23,99 € ?!', 180, 'avec les coupons')),
    B('[excited] tu décroches tes appels direct au poignet,', big('TES APPELS\nAU POIGNET 📞', 190)),
    B("[enthusiastic] tes notifs et ta musique aussi, sur un grand écran d'un virgule quatre-vingt-trois pouces,", two('NOTIFS · MUSIQUE', 'ÉCRAN 1,83 POUCE', 'écran', 140, 150)),
    B('[enthusiastic] plus de cent modes sport, le sommeil, le cardio,', cut([['100+ MODES SPORT', undefined, 'cent'], ['SOMMEIL', undefined, 'sommeil'], ['FRÉQUENCE CARDIAQUE', undefined, 'cardio']])),
    B("[mischievously] et si tu paumes ton téléphone, elle t'aide à le retrouver,", big('TROUVE TON\nTÉLÉPHONE 🔎', 190)),
    B('[amazed] deuxième au classement des ventes,', big('2E AU CLASSEMENT\nDES VENTES 🏆', 160)),
    B("[shouting] Black Friday jusqu'au trente, panier orange, FONCE !", cta([["BLACK FRIDAY · JUSQU'AU 30/11", 'Black']])),
  ]},
  'tb-salle': {p: 'tb', jacket: 1, blocks: [
    B('[shouting] Wesh, tu vas encore à la salle avec ton téléphone dans la main ?!', hook('À LA SALLE AVEC TON\nTÉLÉPHONE EN MAIN ?!', 150)),
    B('[excited] la montre Toobur, tu gères ta musique depuis ton poignet,', two('MONTRE TOOBUR', 'TA MUSIQUE AU POIGNET 🎵', 'musique', 170, 100)),
    B('[enthusiastic] pas, calories, distance, plus de cent modes sport,', three([['PAS · CALORIES', 'pas', 120], ['DISTANCE', 'distance', 130], ['100+ MODES SPORT', 'cent', 120]])),
    B('[amazed] et ta fréquence cardiaque en direct,', big('CARDIO\nEN DIRECT ❤️', 200)),
    B('[enthusiastic] chrono, minuteur, et rappel quand tu restes trop assis,', three([['CHRONO · MINUTEUR', 'chrono', 120], ['RAPPEL SÉDENTARITÉ', 'rappel', 110]])),
    B("[shouting] vingt-trois quatre-vingt-dix-neuf avec les coupons, Black Friday jusqu'au trente, panier orange, FONCE !", cta([['23,99 € AVEC COUPONS', 'vingt-trois'], ["BLACK FRIDAY · JUSQU'AU 30/11", 'Black']])),
  ]},
  'tb-valide': {p: 'tb', jacket: 2, blocks: [
    B('[shouting] Vingt-trois balles la montre connectée, mais qui a validé ce prix ?!', hook('23,99 €\nQUI A VALIDÉ ?!', 200, 'avec les coupons')),
    B('[excited] grand écran un virgule quatre-vingt-trois pouces,', big('ÉCRAN\n1,83 POUCE', 200)),
    B('[enthusiastic] appels, notifications, assistant vocal,', cut([['APPELS 📞', undefined, 'appels'], ['NOTIFICATIONS', undefined, 'notifications'], ['ASSISTANT VOCAL', undefined, 'assistant']])),
    B('[enthusiastic] plus de cent modes sport, le sommeil, le cardio, et la météo,', three([['100+ MODES SPORT', 'cent', 120], ['SOMMEIL · CARDIO', 'sommeil', 120], ['MÉTÉO ☀️', 'météo', 140]])),
    B('[amazed] vingt-neuf quatre-vingt-dix-neuf, et vingt-trois quatre-vingt-dix-neuf avec les coupons,', TBPRIX('vingt-trois')),
    B("[shouting] Black Friday jusqu'au trente, panier orange, FONCE !", cta([["BLACK FRIDAY · JUSQU'AU 30/11", 'Black']])),
  ]},
  'tb-sommeil': {p: 'tb', jacket: 0, blocks: [
    B("[shouting] T'as VRAIMENT dormi combien cette nuit, toi ?!", hook("T'AS VRAIMENT DORMI\nCOMBIEN ?! 😴", 170)),
    B('[excited] La montre Toobur analyse ton sommeil en quatre phases,', photo(SOMMEIL, 'SOMMEIL EN 4 PHASES', 'quatre')),
    B('[enthusiastic] léger, profond, paradoxal, éveillé,', cut([['LÉGER', undefined, 'léger'], ['PROFOND', undefined, 'profond'], ['PARADOXAL (REM)', undefined, 'paradoxal'], ['ÉVEILLÉ', undefined, 'éveillé']])),
    B("[amazed] plus le réveil, et le rappel pour boire de l'eau,", two('RÉVEIL ⏰', "RAPPEL : BOIS DE L'EAU 💧", 'rappel', 180, 100)),
    B('[excited] et en journée, cardio, pas, et plus de cent modes sport,', three([['CARDIO ❤️', 'cardio', 140], ['PAS 👟', 'pas', 140], ['100+ MODES SPORT', 'cent', 120]])),
    B("[shouting] vingt-trois quatre-vingt-dix-neuf avec les coupons, Black Friday jusqu'au trente, panier orange, FONCE !", cta([['23,99 € AVEC COUPONS', 'vingt-trois'], ["BLACK FRIDAY · JUSQU'AU 30/11", 'Black']])),
  ]},
  'tb-telephone': {p: 'tb', jacket: 1, blocks: [
    B('[shouting] Arrête de sortir ton téléphone toutes les deux minutes, putain !', hook('ARRÊTE DE SORTIR\nTON TÉLÉPHONE ! 📵', 165)),
    B('[excited] tes notifs arrivent direct sur ta montre,', big('TES NOTIFS\nAU POIGNET', 200)),
    B("[enthusiastic] tu décroches tes appels, tu règles ton alarme à la voix,", two('DÉCROCHE TES APPELS', 'ALARME À LA VOIX 🎙️', 'alarme', 130, 120)),
    B("[mischievously] et si tu paumes ton téléphone, elle t'aide à le retrouver,", big('TROUVE TON\nTÉLÉPHONE 🔎', 190)),
    B("[amazed] la musique, l'appareil photo, tu contrôles tout depuis ton poignet,", two('MUSIQUE 🎵', 'APPAREIL PHOTO 📸', 'appareil', 160, 140)),
    B("[excited] écran d'un virgule quatre-vingt-trois pouces, deuxième au classement des ventes,", two('ÉCRAN 1,83 POUCE', '2E AU CLASSEMENT\nDES VENTES 🏆', 'deuxième', 150, 130)),
    B('[shouting] vingt-trois quatre-vingt-dix-neuf avec les coupons, panier orange, FONCE !', cta([['23,99 € AVEC COUPONS', 'vingt-trois']])),
  ]},
};
