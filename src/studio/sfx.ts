import {BRAND} from '../brand';
import {buildSfx} from '../lib/sfx';
import type {SfxCue, VideoConfig} from '../types';
import type {StudioTransition} from './theme';

/**
 * Sound design du moteur studio : on part des effets d'origine (calés sur la voix et les scènes), puis
 * - chaque transition a son propre son (balayage, poussée, montée, iris, volet) au lieu du même « whoosh » ;
 * - les apparitions de mots passent d'un « pop » à un « blip » plus doux et plus tonal ;
 * - l'accroche reçoit une basse profonde sous l'impact.
 * Volumes dans la fourchette du mixage (BRAND.mix) : les effets ne couvrent jamais la voix.
 */
const SOUND: Record<Exclude<StudioTransition, 'none'>, {name: SfxCue['name']; lead: number; volume: number}[]> = {
  whip: [{name: 'whoosh', lead: 0.2, volume: 0.4}],
  push: [{name: 'swoosh', lead: 0.18, volume: 0.36}, {name: 'sub', lead: 0, volume: 0.32}],
  slide: [{name: 'swoosh', lead: 0.22, volume: 0.4}],
  iris: [{name: 'shimmer', lead: 0.15, volume: 0.36}],
  shutter: [{name: 'shutter', lead: 0.12, volume: 0.42}],
};

export const buildStudioSfx = (cfg: VideoConfig, trans: StudioTransition[]): SfxCue[] => {
  const tr = BRAND.transitionFrames / BRAND.video.fps;
  const boundaryWhoosh = cfg.scenes.map((s) => s.from - tr * 0.75);
  const base = buildSfx(cfg)
    // retire les whoosh génériques de changement de plan (remplacés ci-dessous)
    .filter((c) => !(c.name === 'whoosh' && boundaryWhoosh.some((b) => Math.abs(b - c.at) < 0.06)))
    .map((c) => (c.name === 'pop' ? {...c, name: 'blip' as const, volume: Math.max(BRAND.mix.sfxMin, (c.volume ?? 0.35) - 0.02)} : c));
  const extra: SfxCue[] = [];
  cfg.scenes.forEach((s, i) => {
    const k = trans[i];
    if (k === 'none' || i === 0) return;
    for (const snd of SOUND[k]) extra.push({name: snd.name, at: Math.max(0, s.from - snd.lead), volume: snd.volume});
  });
  if (cfg.scenes[0]?.kind === 'hook') extra.push({name: 'sub', at: 0.02, volume: 0.42});
  cfg.scenes.forEach((s) => {
    // moment prix : scintillement quand le prix tombe (la caisse enregistreuse est déjà là)
    if (s.kind === 'deal') extra.push({name: 'shimmer', at: s.newAt + 0.45, volume: 0.36});
    if (s.kind === 'price') extra.push({name: 'shimmer', at: s.resultAt + 0.4, volume: 0.34});
    // appel à l'action : le panier monte, le produit tombe dedans
    if (s.kind === 'cta' && (cfg.brandKit?.cta?.style ?? 'cart') === 'cart') {
      const a = s.arrowAt ?? s.from + 0.3;
      extra.push({name: 'swoosh', at: Math.max(s.from, a - 0.3), volume: 0.34}, {name: 'impact', at: a + 0.25, volume: 0.38});
    }
    // vignettes du problème : « pop » à chaque vignette (sauf la miniature), petit son propre à certaines
    (s.vignettes ?? []).forEach((v, k) => {
      if (v.at > 0.1) extra.push({name: 'swoosh', at: Math.max(0, v.at - 0.12), volume: 0.3}, {name: 'pop', at: v.at + 0.05, volume: 0.36});
      if (v.kind === 'coffee') [0, 0.23, 0.46, 0.7].forEach((d) => extra.push({name: 'tick', at: v.at + d, volume: 0.34}));
      if (v.kind === 'irritation' || v.kind === 'razor' || v.kind === 'rep') extra.push({name: 'impact', at: v.at + (v.kind === 'rep' ? 0.95 : 0.45), volume: 0.3});
      if (k === 0 && v.at <= 0.1) extra.push({name: 'pop', at: 0.35, volume: 0.32});
    });
    // illustration d'usage : versement puis secousse
    if (s.illustration) {
      extra.push({name: 'swoosh', at: s.from + 0.2, volume: 0.32});
      if (s.illustration === 'shaker') [0.8, 0.95, 1.1].forEach((d) => extra.push({name: 'tick', at: s.from + d, volume: 0.4}));
      if (s.illustration === 'capsules') [0.45, 0.6, 0.75, 0.9].forEach((d) => extra.push({name: 'blip', at: s.from + d, volume: 0.32}));
    }
  });
  return [...base, ...extra]
    .filter((c) => c.at >= 0 && c.at < cfg.timings.durationSec + BRAND.video.tailSec)
    .map((c) => ({...c, volume: Math.min(BRAND.mix.sfxMax, Math.max(BRAND.mix.sfxMin, c.volume ?? 0.4))}))
    .sort((a, b) => a.at - b.at);
};
