/**
 * Lot 10 (29/11, pour décembre) — 25 vidéos par blocs (src/lib/blocks.ts).
 * Topdon CarPal ×4, Philips OneBlade 360 ×5, montre Toobur ×5, ZAP cerise ×4, Pack Force Nutrimea ×4, créatine OstroVit ×3.
 * Publiées APRÈS le Black Friday : aucun prix ni « Black Friday » dans la voix ; les prix ne sont qu'à l'écran,
 * dans PRIX ci-dessous → si le prix change au 1er décembre, on modifie PRIX et on refait le rendu (0 crédit voix).
 * Accroches : ~1/3 « ouatte-de-fuck / wesh », le reste varié (nan mais allô, attends, arrête tout, j'hallucine…).
 * Faits : produits/<nom>/infos.md. Classement : OK dans la vidéo, JAMAIS dans la légende.
 */
import {kw, WARN_CAFEINE} from '../../src/lib/variant';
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

/* ------------------------------------------------------------------ scènes génériques (mêmes que les lots 8-9) */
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
const cmp = (title: string, rows: [string, number, string, boolean, string][]): SceneFn => (a) => ({kind: 'compare', title, at: a(rows[0][4]),
  rows: rows.map(([label, value, display, highlight, w]) => ({label, value, display, highlight, at: a(w)}))});
const SELON = (w: string, y = 640, who = 'selon la marque') => (a: Anchor) => [SM(who, a(w), y)];

/* ------------------------------------------------------------------ PRIX (écran seulement — à vérifier au 1er décembre) */
export const PRIX = {
  carpal: '29,99 € AVEC COUPONS',
  ob: '29,99 € AVEC COUPONS',
  tb: '23,99 € AVEC COUPONS',
  cre: '4,99 € · 100 DOSES',
};

/* ------------------------------------------------------------------ produits */
export const PRODUCTS = {
  carpal: {accent: '#2E8BFF', productImage: 'videos/carpal-ouatte/produit.png', productScale: 0.9,
    priceTag: {text: PRIX.carpal, sub: 'BLUETOOTH · ANDROID · iOS'}},
  ob: {accent: '#C8E000', productImage: 'videos/ob-ouatte/produit.png', productScale: 0.85,
    priceTag: {text: PRIX.ob, sub: 'BOUTIQUE OFFICIELLE PHILIPS'}},
  tb: {accent: '#3FD0E8', productImage: 'videos/tb-ouatte/produit.png', productScale: 0.9,
    priceTag: {text: PRIX.tb, sub: 'ÉCRAN 1,83 POUCE'}},
  zapc: {accent: '#F0465A', productImage: 'videos/zap-cerise-noire-duo/produit.png', productScale: 0.84,
    priceTag: {text: '36 SACHETS · 100 MG', sub: 'GOÛT CERISE NOIRE'}},
  pack: {accent: '#E8323C', productImage: 'videos/pack-duo/produit.png', productScale: 0.85,
    priceTag: {text: '144 DOSES + 90 GÉLULES', sub: 'CRÉATINE CREAPURE® + COLLAGÈNE'}},
  cre: {accent: '#F7D417', productImage: 'videos/creatine-ostrovit-citron/produit.png',
    priceTag: {text: PRIX.cre, sub: 'CRÉATINE MONOHYDRATE 300 G'}},
} as const;
export type ProductKey = keyof typeof PRODUCTS;

/* ------------------------------------------------------------------ CarPal */
const CAR = 'videos/photos/carpal-voiture.jpg';
const MOTEUR = 'videos/photos/carpal-moteur.jpg';
const CPCODES = three([['LIT LES CODES', 'lit', 130], ['LES EFFACE', 'efface', 130], ['GUIDE DE RÉPARATION', 'guide', 110]]);
const CPAVIS = (wR = 'quatre', wS = 'vingt-cinq') => avis(4.4, 2000, 25300, wR, wS);

/* ------------------------------------------------------------------ OneBlade */
const KIT = (a: string, b: string, c: string) => cut([['LAME DE RECHANGE', undefined, a], ['PEIGNE CORPS', undefined, b], ['SABOT RÉGLABLE', undefined, c]]);
const OBAVIS = (wR = 'quatre', wS = 'vingt-deux') => avis(4.5, 1200, 22700, wR, wS);

/* ------------------------------------------------------------------ ZAP cerise */
const ZCCMP = (w1: string, w2: string) => cmp('CAFÉINE PAR DOSE', [['ZAP cerise (1 sachet)', 100, '100 MG', true, w1], ['Expresso (repère EFSA)', 80, '≈ 80 MG', false, w2]]);
const ZCING = cut([['L-THÉANINE', undefined, 'elle-théanine'], ['VITAMINES B', undefined, 'vitamines'], ['FABRIQUÉ EN SUÈDE', undefined, 'fabriqué']]);

/* ------------------------------------------------------------------ Pack Force + créatine */
const CREA = 'videos/photos/nutrimea-creatine.jpg';
const COLL = 'videos/photos/nutrimea-collagene.jpg';
const WARN_PACK = 'Compléments alimentaires. Déconseillés aux femmes enceintes ou allaitantes et aux enfants.\nNe pas dépasser la dose journalière indiquée.';
const WARN_CRE = "Complément alimentaire. Ne remplace pas une alimentation variée et équilibrée.\nVoir précautions d'emploi sur l'emballage.";
const ALLEG: SceneFn = (a, t0) => ({kind: 'power', fillFrom: t0 + 0.1, fillTo: a('répétés'), dumbbells: [a('courts'), a('intenses'), a('répétés')], keywords: [
  kw('3 G DE CRÉATINE PAR JOUR', t0 + 0.05, {y: 240, size: 100, stack: true}),
  kw('AUGMENTENT LA\nPERFORMANCE PHYSIQUE', a('performance'), {y: 410, size: 100, color: 'accent', stack: true}),
  kw("LORS D'EXERCICES COURTS,\nINTENSES ET RÉPÉTÉS", a('courts'), {y: 590, size: 80, stack: true})]});
const ALLEG_SAY = "[serious] trois grammes de créatine par jour augmentent la performance physique lors d'exercices courts, intenses et répétés,";

export const SPECS: Record<string, {p: ProductKey; jacket: number; blocks: Block[]}> = {
  /* ============================== TOPDON CARPAL ×4 */
  'cp-noel': {p: 'carpal', jacket: 0, blocks: [
    B("[shouting] Nan mais allô, ton père passe ses dimanches sous le capot et t'as pas d'idée de cadeau ?!", hook('LE CADEAU DE NOËL\nDE TON PÈRE 🎁', 160)),
    B('[excited] le Topdon CarPal, il le branche sur la prise OBD,', two('TOPDON CARPAL', 'SUR LA PRISE OBD', 'prise', 170, 120)),
    B('[amazed] et son téléphone devient un scanner,', photo(CAR, 'SON TÉLÉPHONE', 'téléphone', 'DEVIENT UN SCANNER', 'scanner')),
    B('[enthusiastic] il lit les codes défaut, il les efface, et il a le guide de réparation,', CPCODES),
    B('[excited] quatre virgule quatre étoiles, vingt-cinq mille vendus,', CPAVIS()),
    B('[shouting] et ça rentre dans une chaussette de Noël, panier orange, FONCE !', cta([[PRIX.carpal, 'chaussette']])),
  ]},
  'cp-vidange': {p: 'carpal', jacket: 1, blocks: [
    B("[shouting] Attends attends, t'as fait ta vidange toi-même, et le témoin d'entretien reste allumé ?!", hook("VIDANGE FAITE,\nTÉMOIN ALLUMÉ ?! 🔧", 160)),
    B("[excited] Le CarPal remet l'entretien à zéro depuis ton téléphone,", big('RAZ ENTRETIEN\nDEPUIS TON TÉL 📱', 160)),
    B('[enthusiastic] et il gère aussi la batterie, le frein de parking, les pneus, le filtre à particules,', cut([['BATTERIE', undefined, 'batterie'], ['FREIN DE PARKING', undefined, 'frein'], ['PNEUS (TPMS)', undefined, 'pneus'], ['FILTRE À PARTICULES', undefined, 'filtre']])),
    B("[amazed] six fonctions d'entretien dans un boîtier qui tient dans ta main,", big('6 FONCTIONS\nDANS TA MAIN ✋', 180)),
    B('[excited] quatre virgule quatre étoiles, vingt-cinq mille vendus,', CPAVIS()),
    B('[shouting] panier orange, FONCE !', cta([[PRIX.carpal, 'panier']])),
  ]},
  'cp-airbag': {p: 'carpal', jacket: 2, blocks: [
    B("[shouting] Ouatte-de-fuck, voyant airbag allumé, et t'as aucune idée de ce que c'est ?!", hook('VOYANT AIRBAG\nALLUMÉ ?! 😱', 180)),
    B('[excited] Branche le CarPal, il scanne toute ta voiture,', photo(MOTEUR, 'SCAN DE TOUTE', 'scanne', 'TA VOITURE', 'voiture')),
    B('[enthusiastic] moteur, boîte, ABS, airbag, clim, direction,', cut([['MOTEUR · BOÎTE', undefined, 'moteur'], ['ABS · AIRBAG', undefined, 'ABS'], ['CLIM · DIRECTION', undefined, 'clim']])),
    B("[amazed] il t'affiche la gravité, et le guide de réparation,", three([['GRAVITÉ ⚠️', 'gravité', 150], ['GUIDE DE RÉPARATION', 'guide', 110]])),
    B('[excited] plus de quatre-vingt-dix marques, selon la marque,', big('90+ MARQUES', 200, {}, SELON('selon', 560))),
    B('[excited] il lit les codes défaut, et il les efface,', big('LIT + EFFACE\nLES CODES', 190)),
    B('[shouting] vingt-cinq mille vendus, panier orange, FONCE !', cta([['25 300 VENDUS', 'vingt-cinq'], [PRIX.carpal, 'panier']])),
  ]},
  'cp-permis': {p: 'carpal', jacket: 0, blocks: [
    B("[excited] Frérot, t'as eu ton permis, t'as ta première caisse, mais tu sais même pas ce qu'elle a dans le ventre ?!", hook('PREMIÈRE CAISSE ?\nSCANNE-LA 🚗', 170)),
    B('[enthusiastic] le CarPal, en Bluetooth, sur Android et iPhone,', two('TOPDON CARPAL', 'BLUETOOTH · ANDROID · iOS', 'Bluetooth', 170, 100)),
    B('[amazed] il fait le bilan de santé de toute ta voiture,', photo(CAR, 'BILAN DE SANTÉ', 'bilan', 'DE TOUTE TA VOITURE', 'toute')),
    B('[excited] il lit les codes défaut, il les efface, et il a le guide de réparation,', CPCODES),
    B('[enthusiastic] et il parle douze langues,', big('12 LANGUES 🌍', 200)),
    B('[amazed] plus de quatre-vingt-dix marques, selon la marque,', big('90+ MARQUES', 200, {}, SELON('selon', 560))),
    B('[excited] quatre virgule quatre étoiles, vingt-cinq mille vendus,', CPAVIS()),
    B('[shouting] panier orange, FONCE !', cta([[PRIX.carpal, 'panier']])),
  ]},

  /* ============================== PHILIPS ONEBLADE 360 ×5 */
  'obx-reveillon': {p: 'ob', jacket: 1, blocks: [
    B("[shouting] Wesh, le réveillon arrive et t'as encore la barbe d'un naufragé ?!", hook('RÉVEILLON AVEC LA\nBARBE D\'UN NAUFRAGÉ ?!', 140)),
    B('[excited] Le Philips OneBlade trois cent soixante, visage et corps,', two('ONEBLADE 360', 'VISAGE + CORPS', 'visage', 180, 140)),
    B("[enthusiastic] avec l'appli, il te guide pas à pas pour ton style,", big('GUIDÉ PAS À PAS\nSUR L\'APPLI 📱', 150, {}, SELON('guide', 640, 'selon Philips'))),
    B('[amazed] lame de rechange, peigne corps, sabot réglable, tout est dans la boîte,', KIT('lame', 'peigne', 'sabot')),
    B('[excited] quatre virgule cinq étoiles, vingt-deux mille sept cents vendus,', OBAVIS()),
    B('[enthusiastic] boutique officielle Philips,', big('BOUTIQUE\nOFFICIELLE ✅', 190)),
    B('[shouting] panier orange, FONCE !', cta([[PRIX.ob, 'panier']])),
  ]},
  'obx-daron': {p: 'ob', jacket: 2, blocks: [
    B("[sarcastic] Le rasoir de ton daron, il a le même âge que toi ?! J'hallucine !", hook('LE RASOIR DE TON\nDARON A TON ÂGE ?!', 150)),
    B('[excited] Offre-lui le OneBlade trois cent soixante de Philips,', two('ONEBLADE 360', 'PHILIPS', 'Philips', 180, 150)),
    B('[enthusiastic] visage et corps, avec peigne corps et protection peau,', cut([['VISAGE + CORPS', undefined, 'visage'], ['PEIGNE CORPS', undefined, 'peigne'], ['PROTECTION PEAU', undefined, 'protection']])),
    B("[amazed] et l'appli lui dit quand sa lame fatigue,", big('ALERTE\nLAME 🔔', 210, {}, SELON('lame', 640, 'selon Philips'))),
    B('[excited] boutique officielle Philips,', big('BOUTIQUE\nOFFICIELLE ✅', 190)),
    B('[excited] quatre virgule cinq étoiles, vingt-deux mille sept cents vendus,', OBAVIS()),
    B('[shouting] le cadeau est dans le panier orange, FONCE !', cta([[PRIX.ob, 'panier']])),
  ]},
  'obx-3jours': {p: 'ob', jacket: 0, blocks: [
    B("[shouting] Arrête tout, ta barbe de trois jours, elle ressemble à une barbe de trois semaines !", hook('TA BARBE DE 3 JOURS\n= 3 SEMAINES ?!', 150)),
    B('[excited] Le OneBlade trois cent soixante, avec son sabot réglable,', two('ONEBLADE 360', 'SABOT RÉGLABLE', 'sabot', 180, 140)),
    B("[enthusiastic] et sur l'appli, tu testes des styles de barbe en direct,", big('TESTE TON STYLE\nEN DIRECT 📱', 150, {}, SELON('direct', 640, 'selon Philips'))),
    B("[amazed] elle t'affiche même les minutes qui te restent,", big('MINUTES\nRESTANTES 🔋', 190, {}, SELON('minutes', 640, 'selon Philips'))),
    B('[excited] quatre virgule cinq étoiles, vingt-deux mille sept cents vendus,', OBAVIS()),
    B('[enthusiastic] lame de rechange, peigne corps, sabot réglable, tout est dans la boîte,', KIT('lame', 'peigne', 'sabot')),
    B('[excited] quatre virgule cinq étoiles, vingt-deux mille sept cents vendus,', OBAVIS()),
    B('[shouting] boutique officielle, panier orange, FONCE !', cta([[PRIX.ob, 'boutique'], ['BOUTIQUE OFFICIELLE', 'panier']])),
  ]},
  'obx-corps': {p: 'ob', jacket: 1, blocks: [
    B("[shouting] Ouatte-de-fuck, un seul appareil pour la barbe ET le corps ?!", hook('UN SEUL APPAREIL\nBARBE + CORPS ?!', 160)),
    B('[excited] Le Philips OneBlade trois cent soixante,', two('ONEBLADE 360', 'PHILIPS', 'Philips', 180, 150)),
    B('[enthusiastic] peigne corps, et protection peau pour les zones sensibles,', two('PEIGNE CORPS', 'PROTECTION PEAU', 'protection', 160, 140)),
    B('[amazed] lame de rechange, et sabot réglable, déjà dans la boîte,', cut([['LAME DE RECHANGE', undefined, 'lame'], ['SABOT RÉGLABLE', undefined, 'sabot']])),
    B('[excited] et il se connecte en Bluetooth à l\'appli,', big('CONNECTÉ\nEN BLUETOOTH 📱', 180)),
    B('[excited] quatre virgule cinq étoiles, vingt-deux mille sept cents vendus, deuxième au classement des ventes,', avis(4.5, 1200, 22700, 'quatre', 'vingt-deux', ['2E AU CLASSEMENT DES VENTES', 'deuxième'])),
    B('[shouting] boutique officielle, panier orange, FONCE !', cta([[PRIX.ob, 'boutique'], ['BOUTIQUE OFFICIELLE', 'panier']])),
  ]},
  'obx-moustache': {p: 'ob', jacket: 2, blocks: [
    B("[mischievously] Tu veux tester la moustache de ton grand-père, sans prendre le risque ?!", hook('TESTER LA MOUSTACHE\nSANS RISQUE ?! 🥸', 150)),
    B("[excited] Avec le OneBlade trois cent soixante et l'appli, tu vois le style sur ta tête en direct,", big('TON STYLE\nEN DIRECT 📱', 180, {}, SELON('direct', 640, 'selon Philips'))),
    B('[enthusiastic] et elle te guide pas à pas,', big('GUIDÉ\nPAS À PAS', 200)),
    B('[amazed] lame de rechange, peigne corps, sabot réglable,', KIT('lame', 'peigne', 'sabot')),
    B('[excited] quatre virgule cinq étoiles, vingt-deux mille sept cents vendus, deuxième au classement des ventes,', avis(4.5, 1200, 22700, 'quatre', 'vingt-deux', ['2E AU CLASSEMENT DES VENTES', 'deuxième'])),
    B('[shouting] panier orange, FONCE !', cta([[PRIX.ob, 'panier']])),
  ]},

  /* ============================== MONTRE TOOBUR ×5 (jamais « livraison gratuite » : seuil 30 €) */
  'tbx-frere': {p: 'tb', jacket: 0, blocks: [
    B("[shouting] Nan mais allô, t'as encore aucune idée de cadeau pour ton petit frère ?!", hook('CADEAU POUR TON\nPETIT FRÈRE ? 🎁', 170)),
    B('[excited] La montre connectée Toobur, il décroche ses appels au poignet,', two('MONTRE TOOBUR', 'APPELS AU POIGNET 📞', 'appels', 170, 120)),
    B('[enthusiastic] ses notifs, sa musique, sur un écran d\'un virgule quatre-vingt-trois pouces,', two('NOTIFS · MUSIQUE', 'ÉCRAN 1,83 POUCE', 'écran', 140, 150)),
    B('[amazed] plus de cent modes sport, le sommeil, le cardio,', cut([['100+ MODES SPORT', undefined, 'cent'], ['SOMMEIL', undefined, 'sommeil'], ['CARDIO', undefined, 'cardio']])),
    B('[excited] deuxième au classement des ventes,', big('2E AU CLASSEMENT\nDES VENTES 🏆', 160)),
    B('[mischievously] et elle retrouve son téléphone,', big('TROUVE SON\nTÉLÉPHONE 🔎', 190)),
    B('[enthusiastic] chrono, minuteur, météo, réveil,', three([['CHRONO · MINUTEUR', 'chrono', 120], ['MÉTÉO · RÉVEIL', 'météo', 130]])),
    B('[amazed] et il règle ses alarmes à la voix,', big('ALARME\nÀ LA VOIX 🎙️', 190)),
    B('[shouting] panier orange, FONCE !', cta([[PRIX.tb, 'panier']])),
  ]},
  'tbx-assis': {p: 'tb', jacket: 1, blocks: [
    B("[sarcastic] Huit heures sur ta chaise, et t'as même pas bougé ton cul une seule fois ?!", hook('8 H SUR TA CHAISE\nSANS BOUGER ?! 🪑', 160)),
    B('[excited] La montre Toobur te rappelle de te lever,', big('RAPPEL :\nLÈVE-TOI 🚶', 190)),
    B('[enthusiastic] elle compte tes pas, tes calories, ta distance,', three([['PAS', 'pas', 150], ['CALORIES', 'calories', 140], ['DISTANCE', 'distance', 140]])),
    B("[amazed] et elle a même un exercice de respiration,", big('EXERCICE DE\nRESPIRATION 🌬️', 160)),
    B('[excited] plus de cent modes sport,', big('100+ MODES\nSPORT', 200)),
    B('[amazed] et ton sommeil en quatre phases, la nuit,', big('SOMMEIL EN\n4 PHASES 😴', 180)),
    B('[enthusiastic] tu décroches tes appels au poignet, et tes notifs arrivent direct,', two('APPELS 📞', 'NOTIFS 🔔', 'notifs', 170, 170)),
    B('[shouting] deuxième au classement des ventes, panier orange, FONCE !', cta([['2E AU CLASSEMENT DES VENTES', 'deuxième'], [PRIX.tb, 'panier']])),
  ]},
  'tbx-cardio': {p: 'tb', jacket: 2, blocks: [
    B("[shouting] Wesh, tu fais ton cardio sans savoir à combien t'es monté ?!", hook('TON CARDIO\nÀ L\'AVEUGLE ?! ❤️', 170)),
    B('[excited] La Toobur suit ta fréquence cardiaque en direct,', big('CARDIO\nEN DIRECT ❤️', 200)),
    B('[enthusiastic] chrono, minuteur, et plus de cent modes sport,', three([['CHRONO', 'chrono', 140], ['MINUTEUR', 'minuteur', 140], ['100+ MODES SPORT', 'cent', 120]])),
    B('[amazed] tes pas, tes calories, ta distance,', three([['PAS · CALORIES', 'pas', 130], ['DISTANCE', 'distance', 140]])),
    B('[excited] et ta musique, direct au poignet,', big('TA MUSIQUE\nAU POIGNET 🎵', 180)),
    B('[enthusiastic] tu décroches tes appels au poignet, et tes notifs arrivent direct,', two('APPELS 📞', 'NOTIFS 🔔', 'notifs', 170, 170)),
    B('[shouting] deuxième au classement des ventes, panier orange, FONCE !', cta([['2E AU CLASSEMENT DES VENTES', 'deuxième'], [PRIX.tb, 'panier']])),
  ]},
  'tbx-eau': {p: 'tb', jacket: 0, blocks: [
    B("[shouting] T'as bu combien de verres d'eau aujourd'hui ?! Zéro ?! Sérieux ?!", hook("T'AS BU COMBIEN\nDE VERRES D'EAU ?! 💧", 160)),
    B("[excited] La montre Toobur te rappelle de boire de l'eau,", big("RAPPEL :\nBOIS DE L'EAU 💧", 180)),
    B('[enthusiastic] elle te réveille, elle te donne la météo,', three([['RÉVEIL ⏰', 'réveille', 150], ['MÉTÉO ☀️', 'météo', 150]])),
    B('[amazed] elle analyse ton sommeil en quatre phases,', big('SOMMEIL EN\n4 PHASES 😴', 180)),
    B('[excited] et tu décroches tes appels au poignet,', big('TES APPELS\nAU POIGNET 📞', 190)),
    B('[enthusiastic] plus de cent modes sport, et ton cardio en direct,', two('100+ MODES SPORT', 'CARDIO EN DIRECT ❤️', 'cardio', 140, 130)),
    B('[excited] chrono, minuteur, et rappel quand tu restes trop assis,', three([['CHRONO · MINUTEUR', 'chrono', 120], ['RAPPEL SÉDENTARITÉ', 'rappel', 110]])),
    B("[mischievously] et si tu paumes ton téléphone, elle t'aide à le retrouver,", big('TROUVE TON\nTÉLÉPHONE 🔎', 190)),
    B('[shouting] panier orange, FONCE !', cta([[PRIX.tb, 'panier']])),
  ]},
  'tbx-photo': {p: 'tb', jacket: 1, blocks: [
    B("[mischievously] Tes photos de groupe, toujours avec ton bras tendu et ta tête coupée ?!", hook('PHOTO DE GROUPE\nTÊTE COUPÉE ?! 📸', 160)),
    B("[excited] Avec la Toobur, tu déclenches l'appareil photo depuis ta montre,", big('PHOTO DEPUIS\nTA MONTRE 📸', 180)),
    B('[enthusiastic] tu gères ta musique, et tu retrouves ton téléphone,', two('TA MUSIQUE 🎵', 'TROUVE TON TÉLÉPHONE 🔎', 'retrouves', 160, 100)),
    B('[amazed] appels, notifications, assistant vocal,', cut([['APPELS 📞', undefined, 'appels'], ['NOTIFICATIONS', undefined, 'notifications'], ['ASSISTANT VOCAL', undefined, 'assistant']])),
    B('[excited] deuxième au classement des ventes,', big('2E AU CLASSEMENT\nDES VENTES 🏆', 160)),
    B('[enthusiastic] plus de cent modes sport, le sommeil, le cardio,', cut([['100+ MODES SPORT', undefined, 'cent'], ['SOMMEIL', undefined, 'sommeil'], ['CARDIO', undefined, 'cardio']])),
    B('[shouting] grand écran, panier orange, FONCE !', cta([[PRIX.tb, 'panier'], ['ÉCRAN 1,83 POUCE', 'écran']])),
  ]},

  /* ============================== ZAP CERISE ×4 (aucun montant) */
  'zx-nuit': {p: 'zapc', jacket: 2, blocks: [
    B("[shouting] Il fait nuit à dix-sept heures, et t'as la flemme d'aller à la salle ?!", hook('NUIT À 17 H\nET LA FLEMME ?! 🌚', 170)),
    B('[excited] Un sachet ZAP cerise noire sous la lèvre,', big('1 ZAP CERISE\nSOUS LA LÈVRE', 170)),
    B("[amazed] cent milligrammes de caféine, plus qu'un expresso,", ZCCMP('cent', 'expresso')),
    B('[enthusiastic] elle-théanine, vitamines B, fabriqué en Suède,', ZCING),
    B("[excited] et l'énergie qui monte, direct dans ta zone,", big("DANS TA\nZONE ⚡", 210)),
    B('[excited] goût cerise noire, deux boîtes de dix-huit sachets,', two('GOÛT CERISE 🍒', '2 × 18 SACHETS', 'deux', 160, 150)),
    B('[enthusiastic] et ça tient dans ta poche de jogging,', big('ÇA TIENT DANS\nTA POCHE', 180)),
    B('[shouting] trente-six sachets, panier orange, FONCE !', cta([['36 SACHETS', 'trente-six']], WARN_CAFEINE)),
  ]},
  'zx-famille': {p: 'zapc', jacket: 0, blocks: [
    B("[shouting] Ouatte-de-fuck, le repas de Noël chez ta belle-famille dure six heures ?!", hook('REPAS DE NOËL\nDE 6 HEURES ?! 🎄', 170)),
    B('[mischievously] Glisse un ZAP cerise noire, discret, sous la lèvre,', two('ZAP CERISE NOIRE', 'DISCRET 🤫', 'discret', 150, 150)),
    B("[amazed] cent milligrammes de caféine, plus qu'un expresso,", ZCCMP('cent', 'expresso')),
    B('[enthusiastic] goût cerise noire, deux boîtes de dix-huit sachets,', two('GOÛT CERISE 🍒', '2 × 18 SACHETS', 'deux', 160, 150)),
    B('[excited] ça tient dans la poche de ta chemise,', big('ÇA TIENT DANS\nTA POCHE', 180)),
    B('[enthusiastic] elle-théanine, vitamines B, fabriqué en Suède,', ZCING),
    B('[shouting] trente-six sachets, panier orange, FONCE !', cta([['ZAP CERISE · 36 SACHETS', 'trente-six']], WARN_CAFEINE)),
  ]},
  'zx-machine': {p: 'zapc', jacket: 1, blocks: [
    B("[sarcastic] Y'a pas de machine à café à la salle ? Et alors, frérot ?!", hook('PAS DE CAFÉ\nÀ LA SALLE ?! ☕', 180)),
    B('[excited] Tu sors un ZAP cerise noire de ta poche,', big('1 ZAP CERISE\nDANS TA POCHE', 170)),
    B('[amazed] cent milligrammes de caféine par sachet,', big('100 MG\nPAR SACHET', 200)),
    B("[enthusiastic] zéro tasse, zéro shaker, zéro attente,", three([['0 TASSE', 'tasse', 150], ['0 SHAKER', 'shaker', 150], ['0 ATTENTE', 'attente', 150]])),
    B('[excited] elle-théanine, vitamines B, fabriqué en Suède,', ZCING),
    B('[excited] goût cerise noire, deux boîtes de dix-huit sachets,', two('GOÛT CERISE 🍒', '2 × 18 SACHETS', 'deux', 160, 150)),
    B('[enthusiastic] et ça tient dans ta poche de jogging,', big('ÇA TIENT DANS\nTA POCHE', 180)),
    B('[shouting] trente-six sachets, panier orange, FONCE !', cta([['36 SACHETS', 'trente-six']], WARN_CAFEINE)),
  ]},
  'zx-team': {p: 'zapc', jacket: 2, blocks: [
    B("[shouting] Arrête tout ! T'es team café ou team ZAP ?! Réponds !", hook('TEAM CAFÉ ☕\nOU TEAM ZAP 🍒 ?', 170)),
    B('[excited] Un expresso, à peu près quatre-vingts milligrammes de caféine,', two('EXPRESSO', '≈ 80 MG', 'quatre-vingts', 170, 170, SELON('milligrammes', 640, 'repère EFSA'))),
    B("[amazed] un sachet ZAP cerise noire, cent milligrammes,", ZCCMP('sachet', 'cent')),
    B('[enthusiastic] et il tient dans ta poche, sans tasse,', big('DANS TA POCHE\nSANS TASSE', 170)),
    B('[mischievously] dis-moi ta team en commentaire,', big('TA TEAM ?\nEN COMMENTAIRE 👇', 150)),
    B('[enthusiastic] elle-théanine, vitamines B, fabriqué en Suède,', ZCING),
    B('[excited] goût cerise noire, deux boîtes de dix-huit sachets,', two('GOÛT CERISE 🍒', '2 × 18 SACHETS', 'deux', 160, 150)),
    B('[shouting] trente-six sachets, panier orange, FONCE !', cta([['36 SACHETS', 'trente-six']], WARN_CAFEINE)),
  ]},

  /* ============================== PACK FORCE NUTRIMEA ×4 (aucun montant) */
  'pk-janvier': {p: 'pack', jacket: 0, blocks: [
    B("[shouting] Tes résolutions de janvier, tu les commences en janvier ?! Nan mais allô ?!", hook('TES RÉSOLUTIONS ?\nCOMMENCE MAINTENANT', 140)),
    B('[excited] Le Pack Force Nutrimea, créatine Creapure, cinq cents grammes,', photo(CREA, 'CRÉATINE CREAPURE®', 'créatine', '500 G · 144 DOSES', 'cinq')),
    B('[enthusiastic] plus le collagène marin, quatre-vingt-dix gélules,', photo(COLL, '+ COLLAGÈNE MARIN', 'collagène', 'TYPE I · 90 GÉLULES', 'quatre-vingt-dix')),
    B(ALLEG_SAY, ALLEG),
    B('[excited] testée antidopage, vegan, sans gluten,', three([['TESTÉE ANTIDOPAGE', 'testée', 120], ['VEGAN', 'vegan', 150], ['SANS GLUTEN', 'gluten', 140]])),
    B('[shouting] deux produits, un seul colis, panier orange, FONCE !', cta([['2 PRODUITS · 1 COLIS', 'deux']], WARN_PACK)),
  ]},
  'pk-creapure': {p: 'pack', jacket: 1, blocks: [
    B("[shouting] Wesh, tu prends de la créatine, et tu sais même pas ce que c'est, Creapure ?!", hook("CREAPURE®,\nTU CONNAIS ?! 🤔", 180)),
    B('[excited] Dans le Pack Force Nutrimea, la créatine Creapure, cent pour cent pure,', photo(CREA, 'CRÉATINE CREAPURE®', 'créatine', '100 % PURE', 'cent')),
    B('[enthusiastic] testée antidopage, vegan, sans gluten, sans lactose,', cut([['TESTÉE ANTIDOPAGE', undefined, 'testée'], ['VEGAN', undefined, 'vegan'], ['SANS GLUTEN · SANS LACTOSE', undefined, 'gluten']])),
    B(ALLEG_SAY, ALLEG),
    B('[shouting] plus le collagène marin, panier orange, FONCE !', cta([['+ COLLAGÈNE MARIN', 'collagène']], WARN_PACK)),
  ]},
  'pk-5mois': {p: 'pack', jacket: 2, blocks: [
    B("[shouting] Ouatte-de-fuck, cent quarante-quatre doses de créatine dans un seul sachet ?!", hook('144 DOSES\nDANS 1 SACHET ?!', 190)),
    B("[amazed] à une dose par jour, t'es tranquille presque cinq mois,", big('PRESQUE\n5 MOIS 📅', 210)),
    B('[excited] créatine Creapure, plus collagène marin, quatre-vingt-dix gélules,', two('CREAPURE®', '+ 90 GÉLULES\nDE COLLAGÈNE', 'collagène', 180, 120)),
    B(ALLEG_SAY, ALLEG),
    B('[excited] quatre virgule six étoiles, quatre mille huit cents vendus,', avis(4.6, 347, 4835, 'quatre', 'mille')),
    B('[shouting] le Pack Force Nutrimea, panier orange, FONCE !', cta([['PACK FORCE NUTRIMEA', 'Pack']], WARN_PACK)),
  ]},
  'pk-avis': {p: 'pack', jacket: 0, blocks: [
    B("[shouting] J'hallucine, plus de quatre mille huit cents personnes ont déjà pris ce pack ?!", hook('4 835 VENDUS ?! 🔥', 180)),
    B('[excited] quatre virgule six étoiles, trois cent quarante-sept avis,', avis(4.6, 347, 4835, 'quatre', 'trois')),
    B('[enthusiastic] le Pack Force Nutrimea, créatine Creapure et collagène marin,', two('CRÉATINE CREAPURE®', '+ COLLAGÈNE MARIN', 'collagène', 130, 130)),
    B(ALLEG_SAY, ALLEG),
    B('[shouting] boutique officielle, expédié de France, panier orange, FONCE !', cta([['BOUTIQUE OFFICIELLE', 'boutique'], ['EXPÉDIÉ DE FRANCE 🇫🇷', 'expédié']], WARN_PACK)),
  ]},

  /* ============================== CRÉATINE OSTROVIT ×3 (aucun montant dans la voix) */
  'crx-sucrant': {p: 'cre', jacket: 1, blocks: [
    B("[shouting] Arrête tout, ta créatine est blindée de trucs que t'as jamais demandés ?!", hook('TA CRÉATINE EST\nBLINDÉE DE TRUCS ?!', 150)),
    B("[excited] La créatine OstroVit, monohydrate, sans additifs sucrants, selon la marque,", two('OSTROVIT', 'SANS ADDITIFS\nSUCRANTS', 'additifs', 170, 130, SELON('selon', 700))),
    B('[enthusiastic] ultra micronisée, trois cents grammes, cent doses,', three([['ULTRA MICRONISÉE', 'micronisée', 120], ['300 G', 'trois', 150], ['100 DOSES', 'cent', 150]])),
    B(ALLEG_SAY, ALLEG),
    B('[excited] citron, naturel, pomme verte, mangue, melon,', three([['CITRON · NATUREL', 'citron', 120], ['POMME VERTE', 'pomme', 130], ['MANGUE · MELON', 'mangue', 130]])),
    B('[shouting] boutique officielle, panier orange, FONCE !', cta([['BOUTIQUE OFFICIELLE', 'boutique']], WARN_CRE)),
  ]},
  'crx-santa': {p: 'cre', jacket: 2, blocks: [
    B("[shouting] Wesh, Secret Santa au taf, petit budget, et ton collègue vit à la salle ?!", hook('SECRET SANTA\nPETIT BUDGET ?! 🎅', 170)),
    B('[excited] La créatine OstroVit, cent doses dans un seul sachet,', two('CRÉATINE OSTROVIT', '100 DOSES', 'cent', 140, 190)),
    B('[enthusiastic] citron, naturel, pomme verte, mangue, melon,', three([['CITRON · NATUREL', 'citron', 120], ['POMME VERTE', 'pomme', 130], ['MANGUE · MELON', 'mangue', 130]])),
    B(ALLEG_SAY, ALLEG),
    B("[mischievously] regarde le prix dans le panier orange, et dis-moi qui a validé !", cta([['QUI A VALIDÉ CE PRIX ?!', 'validé']], WARN_CRE)),
  ]},
  'crx-mesh': {p: 'cre', jacket: 0, blocks: [
    B("[shouting] C'est une blague ?! Tu lis jamais ce qui est écrit sur ton sachet de créatine ?!", hook('TU LIS JAMAIS\nTON SACHET ?! 🔍', 170)),
    B("[excited] OstroVit, créatine monohydrate ultra micronisée, deux cents mesh, c'est écrit sur le sachet,", two('ULTRA MICRONISÉE', '200 MESH', 'mesh', 140, 200)),
    B('[enthusiastic] trois grammes par dose, cent doses dans le sachet,', two('3 G PAR DOSE', '100 DOSES', 'cent', 160, 180)),
    B(ALLEG_SAY, ALLEG),
    B('[shouting] boutique officielle, panier orange, FONCE !', cta([['BOUTIQUE OFFICIELLE', 'boutique']], WARN_CRE)),
  ]},
};
