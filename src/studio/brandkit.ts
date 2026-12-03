/**
 * Kit de marque du moteur studio : TOUT ce qui fait l'identité d'une marque, réglable par vidéo
 * (`config.brandKit`, partiel : ce qui n'est pas précisé reprend le kit par défaut = rendu actuel).
 * Permet de réutiliser la même réalisation pour des marques de secteurs très différents
 * (nutrition, beauté, auto, tech, déco…) sans toucher au code des scènes.
 *
 * Exemple (marque beauté, sans mascotte, bouton sobre) :
 *   brandKit: {colors: {secondary: '#F7D9E3'}, fonts: {display: 'playfair', body: 'montserrat'},
 *              mascot: false, cta: {style: 'outline', label: 'DÉCOUVRIR'}, background: {style: 'gradient'}}
 */
import {loadFont as anton} from '@remotion/google-fonts/Anton';
import {loadFont as bebas} from '@remotion/google-fonts/BebasNeue';
import {loadFont as oswald} from '@remotion/google-fonts/Oswald';
import {loadFont as playfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as montserrat} from '@remotion/google-fonts/Montserrat';
import {loadFont as poppins} from '@remotion/google-fonts/Poppins';
import {loadFont as inter} from '@remotion/google-fonts/Inter';
import {loadFont as dmsans} from '@remotion/google-fonts/DMSans';
import React from 'react';
import {BRAND} from '../brand';

/** Polices proposées (chargées seulement si une vidéo les utilise). */
const FONT_LOADERS = {
  anton: () => anton('normal', {weights: ['400'], subsets: ['latin', 'latin-ext']}).fontFamily,
  bebas: () => bebas('normal', {weights: ['400'], subsets: ['latin', 'latin-ext']}).fontFamily,
  oswald: () => oswald('normal', {weights: ['600', '700'], subsets: ['latin', 'latin-ext']}).fontFamily,
  playfair: () => playfair('normal', {weights: ['700', '900'], subsets: ['latin', 'latin-ext']}).fontFamily,
  montserrat: () => montserrat('normal', {weights: ['700', '800', '900'], subsets: ['latin', 'latin-ext']}).fontFamily,
  poppins: () => poppins('normal', {weights: ['700', '800', '900'], subsets: ['latin', 'latin-ext']}).fontFamily,
  inter: () => inter('normal', {weights: ['700', '800', '900'], subsets: ['latin', 'latin-ext']}).fontFamily,
  dmsans: () => dmsans('normal', {weights: ['700', '800'], subsets: ['latin', 'latin-ext']}).fontFamily,
} as const;
export type FontName = keyof typeof FONT_LOADERS;
/** largeur moyenne d'un caractère en capitales (em) : sert à caler chaque titre dans la zone de sécurité, quelle que soit la police */
const FONT_WIDTH: Record<FontName, number> = {
  anton: 0.5, bebas: 0.46, oswald: 0.55, playfair: 0.72, montserrat: 0.78, poppins: 0.76, inter: 0.68, dmsans: 0.68,
};
const fontCache: Partial<Record<FontName, string>> = {};
const fontFamily = (n: FontName) => (fontCache[n] ??= FONT_LOADERS[n]());

export type CtaStyle = 'cart' | 'pill' | 'outline';
export type BackdropName = 'disc' | 'bigword' | 'slab' | 'rays' | 'split';

export type BrandKit = {
  colors: {
    /** couleur principale ; vide = couleur d'accent de la vidéo (config.accent, couleur de l'emballage) */
    primary?: string;
    /** couleur secondaire : 2e ligne des titres, petits textes */
    secondary: string;
    /** fond de la scène */
    background: string;
    /** texte courant */
    text: string;
    /** alertes (prix barré, croix) */
    alert: string;
  };
  fonts: {display: FontName; body: FontName};
  /** stage = décor en profondeur (lumières, sol, bokeh) ; gradient = dégradé de la marque, plus doux ; flat = aplat */
  background: {style: 'stage' | 'gradient' | 'flat'};
  /** présentateur (mascotte) affiché ou non */
  mascot: boolean;
  /** bouton d'action : cart = pastille + produit qui tombe dans le panier ; pill = pastille seule ; outline = bouton contour */
  cta: {style: CtaStyle; color: string; label: string; icon: boolean};
  /** décors graphiques autorisés, dans l'ordre de rotation */
  backdrops: BackdropName[];
};

export const DEFAULT_KIT: BrandKit = {
  colors: {secondary: BRAND.colors.text, background: BRAND.colors.bg, text: BRAND.colors.text, alert: BRAND.colors.alert},
  fonts: {display: 'anton', body: 'inter'},
  background: {style: 'stage'},
  mascot: true,
  cta: {style: 'cart', color: BRAND.colors.cart, label: 'PANIER ORANGE', icon: true},
  backdrops: ['bigword', 'slab', 'rays', 'split', 'disc'],
};

export type BrandKitInput = {
  colors?: Partial<BrandKit['colors']>;
  fonts?: Partial<BrandKit['fonts']>;
  background?: Partial<BrandKit['background']>;
  mascot?: boolean;
  cta?: Partial<BrandKit['cta']>;
  backdrops?: BackdropName[];
};

/** Kit résolu (fusion avec le défaut) + polices prêtes à l'emploi. */
export type Kit = BrandKit & {font: {display: string; body: string}; primary: string; width: {display: number; body: number}};
export const resolveKit = (input: BrandKitInput | undefined, accent: string): Kit => {
  const k: BrandKit = {
    colors: {...DEFAULT_KIT.colors, ...input?.colors},
    fonts: {...DEFAULT_KIT.fonts, ...input?.fonts},
    background: {...DEFAULT_KIT.background, ...input?.background},
    mascot: input?.mascot ?? DEFAULT_KIT.mascot,
    cta: {...DEFAULT_KIT.cta, ...input?.cta},
    backdrops: input?.backdrops?.length ? input.backdrops : DEFAULT_KIT.backdrops,
  };
  // polices par défaut : celles déjà chargées par BRAND (aucun chargement en plus)
  const display = k.fonts.display === 'anton' ? BRAND.fonts.title : fontFamily(k.fonts.display);
  const body = k.fonts.body === 'inter' ? BRAND.fonts.body : fontFamily(k.fonts.body);
  return {...k, font: {display, body}, primary: k.colors.primary ?? accent,
    width: {display: FONT_WIDTH[k.fonts.display], body: FONT_WIDTH[k.fonts.body] * 0.88}};
};

export const KitCtx = React.createContext<Kit>(resolveKit(undefined, BRAND.colors.accentDefault));
export const useKit = () => React.useContext(KitCtx);
