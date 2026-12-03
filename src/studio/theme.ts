/**
 * Moteur « studio » — tous les réglages visuels en un seul endroit.
 *
 * Aucun nom de produit, aucune couleur de niche : tout part de `config.accent` (couleur de la marque / de l'emballage)
 * et des polices de BRAND. Pour une autre marque : changer l'accent dans la config de la vidéo, et au besoin les polices
 * dans src/brand.ts. Pour un rendu plus calme / plus nerveux : jouer sur `motion.*` et `camera.*`.
 */
import {Easing} from 'remotion';
import {BRAND} from '../brand';

export const STUDIO = {
  /** multiplicateurs globaux */
  motion: {
    /** vitesse des entrées / sorties d'éléments (1 = normal) */
    speed: 1,
    /** amplitude des mouvements de caméra (0 = caméra fixe) */
    camera: 1.35,
    /** intensité de la parallaxe entre les plans de profondeur */
    parallax: 1,
  },

  /** caméra virtuelle : un mouvement par plan + relances sur les temps forts de la voix */
  camera: {
    /** mouvements de plan disponibles (s = échelle, x/y = px, r = degrés) — choisis tour à tour */
    shots: {
      pushIn: {s: [1.0, 1.085], x: [0, 0], y: [0, -12], r: [0, 0]},
      pullOut: {s: [1.11, 1.02], x: [0, 0], y: [-10, 0], r: [0, 0]},
      truckL: {s: [1.045, 1.06], x: [36, -36], y: [0, 0], r: [0.3, -0.3]},
      truckR: {s: [1.045, 1.06], x: [-36, 36], y: [0, 0], r: [-0.3, 0.3]},
      craneUp: {s: [1.03, 1.07], x: [0, 0], y: [34, -26], r: [0, 0]},
      dutch: {s: [1.05, 1.085], x: [-10, 10], y: [0, 0], r: [-1.3, 0.5]},
    },
    /** ordre de rotation des plans (l'accroche et l'appel à l'action ont leur plan dédié) */
    cycle: ['truckL', 'pushIn', 'craneUp', 'dutch', 'truckR', 'pullOut'] as const,
    hookShot: 'pullOut' as const,
    ctaShot: 'pushIn' as const,
    /** caméra à l'épaule très légère (px / degrés) */
    handheld: {xy: 3.5, r: 0.22, speed: 0.55},
    /** relance sur chaque mot-clé : petit élan inverse puis poussée amortie */
    kick: {scale: 0.034, anticipation: 0.008, lift: 10, decay: 8},
    /** secousse sur les impacts */
    shake: {xy: 13, r: 0.55, frames: 11},
  },

  /** transitions entre les plans (images) */
  transition: {
    frames: 10,
    /** rotation des transitions (pas deux fois la même à la suite) */
    cycle: ['whip', 'push', 'slide', 'whip', 'shutter', 'push', 'iris'] as const,
    /** transition imposée selon la scène d'arrivée */
    into: {cta: 'iris', deal: 'push', price: 'push'} as Record<string, StudioTransition>,
    whipDistance: 0.95,
    blur: 14,
  },

  /** cadrages (framing.ts) : taille / décalage du produit, mouvement de caméra et décors préférés */
  framing: {
    kinds: {
      close: {hero: 1.16, dx: 0, dy: 40, shot: 'pushIn', backdrops: ['disc', 'rays']},
      wide: {hero: 0.86, dx: 0, dy: -10, shot: 'pullOut', backdrops: ['slab', 'split']},
      type: {hero: 0.84, dx: 40, dy: 30, shot: 'truckL', backdrops: ['bigword', 'slab']},
      medium: {hero: 1, dx: 0, dy: 0, shot: '', backdrops: [] as string[]},
    },
  },

  /** décor graphique propre à chaque plan (Backdrop.tsx) */
  backdrop: {
    cycle: ['bigword', 'slab', 'rays', 'split', 'disc'] as const,
    forKind: {hook: 'disc', cta: 'rays', deal: 'slab', price: 'slab', cutaway: 'rays'},
  },

  /** plancher de mouvement anti-« diaporama » (détection TikTok Shop) : le produit ne s'arrête jamais */
  idle: {sway: 22, bob: 14, tilt: 2.6, breathe: 0.03, speed: 0.55},

  /** typographie */
  type: {
    /** titres : police d'affichage condensée (BRAND.fonts.title) */
    display: {leading: 0.9, tracking: 0.5, stroke: 3, extrude: 0.05},
    /** petits textes : police de texte (BRAND.fonts.body) */
    caption: {weight: 800, tracking: 0.3},
    /** largeur moyenne d'un caractère (em) pour le calage dans la zone de sécurité */
    charWidth: 0.5,
    /** décalage entre deux mots qui apparaissent (images) */
    stagger: 2.2,
    /** mise en évidence graphique du premier chiffre / prix d'un titre (bandeau couleur) */
    highlight: {enabled: true, minSize: 110, pad: '0.02em 0.14em 0.06em', radius: 12},
  },

  /** lumière et profondeur */
  light: {
    backlight: 0.5,
    spot: 0.08,
    floor: 0.32,
    reflection: 0.15,
    vignette: 0.6,
    grain: 0.07,
    farBokeh: 9,
    midParticles: 26,
    fgBokeh: 3,
  },

  ink: BRAND.colors.bg,
} as const;

export type StudioTransition = 'whip' | 'push' | 'slide' | 'shutter' | 'iris' | 'none';
export type ShotName = keyof typeof STUDIO.camera.shots;

/* -------------------------------------------------------------- courbes et ressorts */
export const EASE = {
  inOut: Easing.bezier(0.45, 0, 0.25, 1),
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.6, 0, 0.84, 0),
  /** sortie avec léger dépassement */
  outBack: Easing.bezier(0.34, 1.45, 0.64, 1),
};

export const SPRINGS = {
  /** entrées de texte : nerveuses, petit rebond */
  snappy: {damping: 13, stiffness: 210, mass: 0.6},
  /** produit, cartes : rebond visible mais maîtrisé */
  bouncy: {damping: 10, stiffness: 150, mass: 0.75},
  /** mouvements amples (panneaux, caméra) */
  soft: {damping: 18, stiffness: 120, mass: 0.9},
} as const;

/* -------------------------------------------------------------- couleurs dérivées de l'accent */
const hex = (c: string) => {
  const n = parseInt(c.replace('#', '').slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
/** mélange deux couleurs hex (k = part de b) */
export const mix = (a: string, b: string, k: number) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(', ')})`;
};
export const rgba = (c: string, a: number) => {
  const [r, g, b] = hex(c);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
};
/** luminance relative (0–1) : pour choisir un texte clair ou foncé sur l'accent */
export const luma = (c: string) => {
  const [r, g, b] = hex(c).map((v) => v / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** texte posé sur l'accent : foncé seulement si l'accent est vraiment clair (jaune, vert vif…), sinon blanc */
export const onAccent = (accent: string) => (luma(accent) > 0.55 ? STUDIO.ink : '#FFFFFF');
