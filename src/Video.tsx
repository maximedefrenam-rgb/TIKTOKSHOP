import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  getStaticFiles,
  interpolate,
  interpolateColors,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Expression, PALETTE, SAFE, Speaker, product, script } from "./config";
import { SCENES, TimedScene, fxBlend, sceneAt } from "./timeline";
import { CarBackground, CarForeground } from "./components/CarInterior";
import { Character, LOOKS } from "./components/Character";
import { WithAudioMouth, mouthFromScript } from "./components/LipSync";
import { Flies, StinkCloud } from "./components/Stink";
import { ProductShot } from "./components/Product";
import { Benefits, CartCTA, FloatingHearts, PopText } from "./components/Overlays";

export interface VideoProps {
  showSafeZones?: boolean;
}

// ─── mise en place (coordonnées 1080x1920) ───
const POS = {
  passager: { x: 290, y: 830, side: -1 as const },
  conducteur: { x: 790, y: 830, side: 1 as const },
  door: { x: 110, y: 900 },
  vent: { x: 540, y: 1240, h: 370 },
  hero: { x: 540, y: 880, h: 620 },
  hand: { x: 330, y: 1060, h: 230 },
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const staticNames = (() => {
  try {
    return new Set(getStaticFiles().map((f) => f.name));
  } catch {
    return new Set<string>();
  }
})();
const hasFile = (p: string) => staticNames.size === 0 || staticNames.has(p);

/** Frame à laquelle l'expression actuelle d'un personnage a commencé. */
const expressionSince = (scene: TimedScene, sp: Speaker): number => {
  let i = scene.index;
  while (i > 0 && SCENES[i - 1].expressions[sp] === scene.expressions[sp]) i--;
  return SCENES[i].from;
};

const sfxTime = (scene: TimedScene, name: string, fallback: number) =>
  scene.sfx?.find((s) => s.name === name)?.at ?? fallback;

export const Video: React.FC<VideoProps> = ({ showSafeZones = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scene = sceneAt(frame);
  const prev = SCENES[scene.index - 1];
  const local = frame - scene.from;
  const sec = local / fps;

  // ── portière + entrée du passager ──
  let doorOpen = 0;
  let passEnter = 1;
  if (scene.fx.door === "open") {
    const o = spring({ frame: local, fps, config: { damping: 14, stiffness: 120 } });
    const c = interpolate(local, [scene.frames - 14, scene.frames], [0, 1], clamp);
    doorOpen = o * (1 - c);
    passEnter = spring({ frame: local - 3, fps, config: { damping: 13, stiffness: 110 } });
  }

  // ── tremblement caméra ──
  let shakeX = 0;
  let shakeY = 0;
  if (scene.fx.shake) {
    const t0 = sfxTime(scene, "stink", 0.6) * fps;
    const k = interpolate(local, [t0, t0 + 14], [1, 0], clamp) * (local >= t0 ? 1 : 0);
    shakeX = Math.sin(local * 2.7) * 16 * k;
    shakeY = Math.cos(local * 3.3) * 12 * k;
  }

  // ── teinte « vert vaseux » ──
  const tint = fxBlend(frame, (fx) => (fx.tint === "stink" ? 1 : 0), 18);

  // ── LED : poids des photos (éteint / couleur 1 / couleur 2) ──
  const cyc = Math.floor(frame / Math.round(fps * 0.8)) % 2; // alterne toutes les 0,8 s
  const ledW = (fx: TimedScene["fx"], key: "off" | "first" | "second") => {
    const led = fx.led ?? "off";
    if (led === "cycle") return key === "first" ? 1 - cyc : key === "second" ? cyc : 0;
    return led === key ? 1 : 0;
  };
  // petit clignotement à l'allumage
  const flicker = scene.fx.led && scene.fx.led !== "off" && prev?.fx.led === "off" && local < 9 ? (local % 3 === 0 ? 0 : 1) : 1;
  const mix = {
    off: fxBlend(frame, (fx) => ledW(fx, "off"), 1),
    first: fxBlend(frame, (fx) => ledW(fx, "first"), 1) * flicker,
    second: fxBlend(frame, (fx) => ledW(fx, "second"), 1) * flicker,
  };
  const ledColor = interpolateColors(mix.second / Math.max(0.001, mix.first + mix.second), [0, 1], [
    PALETTE.ledFirst,
    PALETTE.ledSecond,
  ]);
  const glow = Math.min(1, mix.first + mix.second);
  const mist = fxBlend(frame, (fx) => (fx.mist ? 1 : 0), 20);

  // ── position du produit ──
  let prodX = POS.vent.x;
  let prodY = POS.vent.y;
  let prodH = POS.vent.h;
  let prodRot = 0;
  let squash = 1;
  let prodOpacity = 1;
  const state = scene.fx.product ?? "hidden";
  if (state === "hidden") prodOpacity = 0;
  if (state === "reveal") {
    const appear = spring({ frame: local - 0.25 * fps, fps, config: { damping: 10, stiffness: 200 } });
    const fly = interpolate(sec, [0.6, 1.1], [0, 1], clamp);
    const ease = fly * fly * (3 - 2 * fly);
    prodX = interpolate(ease, [0, 1], [POS.hand.x, POS.vent.x]);
    prodY = interpolate(ease, [0, 1], [POS.hand.y, POS.vent.y]) - Math.sin(fly * Math.PI) * 260;
    prodH = interpolate(ease, [0, 1], [POS.hand.h, POS.vent.h]) * appear;
    prodRot = interpolate(ease, [0, 1], [-25, 0]) + Math.sin(fly * Math.PI) * 30;
    const land = spring({ frame: local - 1.1 * fps, fps, config: { damping: 6, stiffness: 300, mass: 0.5 } });
    squash = sec >= 1.1 ? interpolate(land, [0, 1], [0.8, 1]) : 1;
    prodOpacity = appear > 0.01 ? 1 : 0;
  }
  if (state === "hero") {
    const p = spring({ frame: local, fps, config: { damping: 12, stiffness: 120 } });
    prodX = interpolate(p, [0, 1], [POS.vent.x, POS.hero.x]);
    prodY = interpolate(p, [0, 1], [POS.vent.y, POS.hero.y]);
    prodH = interpolate(p, [0, 1], [POS.vent.h, POS.hero.h]) * (1 + 0.02 * Math.sin(frame / 8));
    prodRot = Math.sin(frame / 15) * 3;
  }

  // ── nuage de puanteur ──
  const lingerPos = { x: 560 + Math.sin(frame / 30) * 30, y: 560 + Math.cos(frame / 25) * 15, s: 0.62 };
  const facePos = { x: POS.passager.x + 40, y: POS.passager.y - 40, s: 0.85 };
  let cloud = { x: 0, y: 0, s: 0, o: 0 };
  const cs = scene.fx.stinkCloud ?? "none";
  if (cs === "burst") {
    const t0 = sfxTime(scene, "stink", 0.6) * fps;
    const p = spring({ frame: local - t0, fps, config: { damping: 9, stiffness: 160 } });
    cloud = {
      x: interpolate(p, [0, 1], [POS.door.x, facePos.x]),
      y: interpolate(p, [0, 1], [POS.door.y, facePos.y]),
      s: interpolate(p, [0, 1], [0.15, facePos.s]),
      o: local >= t0 ? 1 : 0,
    };
  } else if (cs === "linger") {
    const fromFace = prev?.fx.stinkCloud === "burst" ? interpolate(local, [0, 14], [1, 0], clamp) : 0;
    cloud = {
      x: interpolate(fromFace, [0, 1], [lingerPos.x, facePos.x]),
      y: interpolate(fromFace, [0, 1], [lingerPos.y, facePos.y]),
      s: interpolate(fromFace, [0, 1], [lingerPos.s, facePos.s]),
      o: 0.95,
    };
  } else if (cs === "dissipate") {
    const p = interpolate(local, [6, 34], [0, 1], clamp);
    cloud = { x: lingerPos.x, y: lingerPos.y - 180 * p, s: lingerPos.s * (1 + 1.2 * p), o: 0.95 * (1 - p) };
  }

  // ── mouches ──
  const fliesOn = scene.fx.flies === true || scene.fx.flies === "flee";
  const fliesIn = prev && (prev.fx.flies === true) ? 1 : spring({ frame: local, fps, config: { damping: 20 } });
  const flee = scene.fx.flies === "flee" ? interpolate(local, [8, 40], [0, 1], clamp) : 0;

  // ── personnages ──
  const heroLean = state === "hero" ? spring({ frame: local, fps, config: { damping: 12 } }) : 0;
  const chars = (["passager", "conducteur"] as Speaker[]).map((sp) => {
    const pos = POS[sp];
    const expression = scene.expressions[sp] as Expression;
    const enterX = sp === "passager" ? interpolate(passEnter, [0, 1], [-480, 0]) : 0;
    return {
      sp,
      expression,
      x: pos.x + enterX + pos.side * 55 * heroLean,
      y: pos.y,
      side: pos.side,
      since: expressionSince(scene, sp),
      sick: sp === "passager" ? tint * (expression === "degoute" ? 1 : 0.5) : 0,
      lean: sp === "passager" && cs === "burst" ? -10 * Math.min(1, cloud.o) : 0,
    };
  });

  const voiceSrc = (sp: Speaker) => `audio/voice_${sp}.wav`;
  const hasVoice = (sp: Speaker) => hasFile(voiceSrc(sp));

  const sfxList = useMemo(
    () =>
      SCENES.flatMap((s) =>
        (s.sfx ?? []).map((x, i) => ({ key: `${s.id}-${i}`, from: s.from + Math.round(x.at * fps), ...x })),
      ).filter((x) => hasFile(`audio/sfx/${x.name}.wav`)),
    [fps],
  );

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.night, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px) scale(1.02)` }}>
        <CarBackground doorOpen={doorOpen} />

        {chars.map((c) => {
          const render = (open: number) => (
            <Character
              key={c.sp}
              look={LOOKS[c.sp]}
              expression={c.expression}
              mouthOpen={open}
              side={c.side}
              expressionSince={c.since}
              x={c.x}
              y={c.y}
              lean={c.lean}
              sick={c.sick}
            />
          );
          return hasVoice(c.sp) ? (
            <WithAudioMouth key={c.sp} src={staticFile(voiceSrc(c.sp))}>
              {render}
            </WithAudioMouth>
          ) : (
            <React.Fragment key={c.sp}>{render(mouthFromScript(c.sp, frame, fps))}</React.Fragment>
          );
        })}

        <CarForeground ledColor={ledColor} ledIntensity={glow * (state === "hero" ? 0.5 : 1)} />

        <ProductShot
          x={prodX}
          y={prodY}
          height={prodH}
          rotate={prodRot}
          squash={squash}
          mix={mix}
          ledColor={ledColor}
          glow={glow}
          mist={mist}
          opacity={prodOpacity}
        />

        {chars.map((c) =>
          c.expression === "yeux_coeur" ? (
            <FloatingHearts key={`h${c.sp}`} x={c.x - 30} y={c.y - 170} amount={1} />
          ) : null,
        )}

        <Flies cx={POS.passager.x} cy={POS.passager.y} flee={flee} opacity={fliesOn ? fliesIn : 0} />
        <StinkCloud x={cloud.x} y={cloud.y} scale={cloud.s} opacity={cloud.o} />

        {/* teinte vert vaseux sur toute l'image */}
        <AbsoluteFill style={{ backgroundColor: PALETTE.stink, mixBlendMode: "multiply", opacity: 0.32 * tint }} />
        <AbsoluteFill style={{ backgroundColor: PALETTE.stink, opacity: 0.12 * tint }} />
        {/* lueur néon ambiante */}
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse at ${(prodX / 1080) * 100}% ${(prodY / 1920) * 100}%, ${ledColor}55 0%, transparent 55%)`,
            mixBlendMode: "screen",
            opacity: glow,
          }}
        />
      </AbsoluteFill>

      {/* ── calques texte (hors tremblement) ── */}
      {SCENES.map((s) => (
        <Sequence key={`t${s.id}`} from={s.from} durationInFrames={s.frames} layout="none">
          {s.text && <PopText content={s.text.content} keyword={s.text.keyword} zone={s.text.zone} durationInFrames={s.frames} />}
          {s.fx.benefits && <Benefits items={product.benefits} color={ledColor} />}
          {s.fx.cta && <CartCTA text={`${product.cta.text}`} price={product.price} />}
        </Sequence>
      ))}

      {/* ── audio ── */}
      {script.music && hasFile(script.music.file) && <Audio src={staticFile(script.music.file)} volume={script.music.volume} />}
      {(["conducteur", "passager"] as Speaker[]).map((sp) =>
        hasVoice(sp) ? <Audio key={`v${sp}`} src={staticFile(voiceSrc(sp))} /> : null,
      )}
      {sfxList.map((x) => (
        <Sequence key={x.key} from={x.from} layout="none">
          <Audio src={staticFile(`audio/sfx/${x.name}.wav`)} volume={x.volume ?? 0.7} />
        </Sequence>
      ))}

      {showSafeZones && (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: SAFE.top, background: "rgba(255,0,0,0.25)", borderBottom: "4px dashed red" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: SAFE.bottom, bottom: 0, background: "rgba(255,0,0,0.25)", borderTop: "4px dashed red" }} />
        </>
      )}
    </AbsoluteFill>
  );
};
