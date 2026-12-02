import React from "react";
import { useAudioData, visualizeAudio } from "@remotion/media-utils";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Line, Speaker } from "../config";
import { SCENES } from "../timeline";

/**
 * Ouverture de bouche 0..1 calculée à partir du volume réel de la piste voix du personnage.
 * On prend les basses/médiums du spectre (là où se trouve la voix) via visualizeAudio.
 */
export const useMouthFromAudio = (src: string): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const audioData = useAudioData(src);
  if (!audioData) return 0;
  const spectrum = visualizeAudio({ fps, frame, audioData, numberOfSamples: 32, smoothing: true });
  const voiceBand = spectrum.slice(1, 12);
  const energy = voiceBand.reduce((a, b) => a + b, 0) / voiceBand.length;
  // seuil de bruit + gain, puis compression douce pour garder de la dynamique
  const v = Math.max(0, energy - 0.004) * 14;
  return Math.min(1, Math.pow(v, 0.7));
};

/**
 * Secours quand la piste voix n'a pas encore été générée : la bouche bat au rythme
 * des syllabes estimées à partir du texte du script (≈ 14 caractères / seconde).
 */
export const mouthFromScript = (speaker: Speaker, frame: number, fps: number): number => {
  for (const s of SCENES) {
    for (const l of s.lines as Line[]) {
      if (l.speaker !== speaker) continue;
      const start = s.from + l.at * fps;
      const end = start + (l.text.length / 14) * fps;
      if (frame >= start && frame < end) {
        const t = (frame - start) / fps;
        return 0.25 + 0.55 * Math.abs(Math.sin(t * Math.PI * 4.2));
      }
    }
  }
  return 0;
};

export const WithAudioMouth: React.FC<{ src: string; children: (open: number) => React.ReactNode }> = ({
  src,
  children,
}) => {
  const open = useMouthFromAudio(src);
  return <>{children(open)}</>;
};
