// Point d'entrée unique vers les fichiers de config : rien de spécifique au produit n'est codé en dur.
import productJson from "../config/product.json";
import scriptJson from "../config/script.json";

export type Speaker = "conducteur" | "passager";
export type Expression = "normal" | "degoute" | "fier" | "yeux_coeur" | "pouce_leve";
export type LedState = "off" | "first" | "second" | "cycle";
export type ProductState = "hidden" | "reveal" | "on" | "hero";
export type CloudState = "none" | "burst" | "linger" | "dissipate";

export interface SceneFx {
  tint?: "stink" | "clear";
  door?: "open";
  stinkCloud?: CloudState;
  flies?: boolean | "flee";
  product?: ProductState;
  led?: LedState;
  mist?: boolean;
  shake?: boolean;
  benefits?: boolean;
  cta?: boolean;
}

export interface Line {
  speaker: Speaker;
  text: string;
  at: number; // secondes depuis le début de la scène
}

export interface Scene {
  id: string;
  duration: number; // secondes
  text?: { content: string; keyword?: string; zone?: "hook" | "top" | "middle" };
  expressions: Record<Speaker, Expression>;
  lines: Line[];
  fx: SceneFx;
  sfx?: { name: string; at: number; volume?: number }[];
}

export interface Product {
  name: string;
  shortName: string;
  price: string;
  seller?: string;
  benefits: string[];
  photos: { hero: string; ledGreen: string; ledBlue: string; studio: string };
  ledColors: { first: string; second: string };
  cta: { text: string; emoji?: string };
}

export interface ScriptConfig {
  video: { width: number; height: number; fps: number };
  voices: Record<Speaker, { voice: string; rate?: string; pitch?: string; volume?: number }>;
  music?: { file: string; volume: number };
  scenes: Scene[];
}

export const product = productJson as Product;
export const script = scriptJson as unknown as ScriptConfig;

export const PALETTE = {
  night: "#0E1530",
  stink: "#7A8F3A",
  ledFirst: product.ledColors.first,
  ledSecond: product.ledColors.second,
  cart: "#FF6A13",
  text: "#FFFFFF",
  outline: "#0B0B12",
};

// Zones réservées à l'interface TikTok (à laisser libres, sauf texte d'accroche)
export const SAFE = {
  top: Math.round(script.video.height * 0.15), // 288 px
  bottom: Math.round(script.video.height * 0.8), // tout ce qui est sous 1536 px est masqué
};
