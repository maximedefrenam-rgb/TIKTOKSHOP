import React from 'react';

/**
 * Aiguillage du moteur. Faux par défaut : les composants partagés (BigText, Keywords, Product) gardent
 * exactement le rendu d'origine. Le modèle StudioVideo le passe à vrai pour ses scènes.
 */
export const StudioEngine = React.createContext(false);

/** Mise en page de la scène courante (choisie par le modèle studio, plan par plan). */
export type SceneStyle = {
  /** alignement des titres : centré, ou en drapeau à gauche (composition asymétrique) */
  align: 'center' | 'left';
  index: number;
  /** le produit principal est dessiné par le « héros » continu du modèle (la scène ne le dessine pas) */
  heroManaged?: boolean;
};
export const SceneStyleCtx = React.createContext<SceneStyle>({align: 'center', index: 0});

/** Image du produit principal (pour reconnaître le produit géré par le héros). */
export const HeroSrcCtx = React.createContext<string | null>(null);

/** État de la caméra globale (sert à la parallaxe des plans de fond et du premier plan). */
export type Cam = {s: number; x: number; y: number; r: number};
export const CameraCtx = React.createContext<Cam>({s: 1, x: 0, y: 0, r: 0});

/** Couleur d'accent de la vidéo (config.accent), pour les éléments qui ne la reçoivent pas en prop. */
export const AccentCtx = React.createContext('#FFD60A');
