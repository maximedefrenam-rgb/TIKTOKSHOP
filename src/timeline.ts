import { Easing, interpolate } from "remotion";
import { Scene, SceneFx, script } from "./config";

export interface TimedScene extends Scene {
  index: number;
  from: number; // frame de début
  frames: number; // durée en frames
}

const fps = script.video.fps;

export const SCENES: TimedScene[] = (() => {
  let from = 0;
  return script.scenes.map((s, index) => {
    const frames = Math.round(s.duration * fps);
    const t = { ...s, index, from, frames };
    from += frames;
    return t;
  });
})();

export const TOTAL_FRAMES = SCENES.reduce((a, s) => a + s.frames, 0);

export const sceneAt = (frame: number): TimedScene => {
  for (const s of SCENES) if (frame < s.from + s.frames) return s;
  return SCENES[SCENES.length - 1];
};

/**
 * Valeur numérique d'un effet, avec fondu entre la scène précédente et la scène courante
 * (évite les coupures sèches quand un effet change d'une scène à l'autre).
 */
export const fxBlend = (
  frame: number,
  pick: (fx: SceneFx, scene: TimedScene) => number,
  transition = 10,
): number => {
  const cur = sceneAt(frame);
  const prev = SCENES[cur.index - 1];
  const now = pick(cur.fx, cur);
  if (!prev) return now;
  const before = pick(prev.fx, prev);
  const p = interpolate(frame - cur.from, [0, transition], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  return before + (now - before) * p;
};

/** Première frame (absolue) d'une scène qui vérifie une condition, ou -1. */
export const firstSceneWhere = (pred: (s: TimedScene) => boolean): TimedScene | undefined =>
  SCENES.find(pred);
