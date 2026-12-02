import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { product } from "../config";

export interface ProductProps {
  x: number; // centre horizontal
  y: number; // centre vertical
  height: number;
  rotate?: number;
  squash?: number; // 1 = normal ; <1 écrasé à l'atterrissage
  /** poids de chaque photo (fondus enchaînés) : produit éteint / LED 1 / LED 2 */
  mix: { off: number; first: number; second: number };
  ledColor: string;
  glow: number; // 0..1
  mist: number; // 0..1
  opacity?: number;
}

const Photo: React.FC<{ src: string; height: number; opacity: number; filter?: string }> = ({
  src,
  height,
  opacity,
  filter,
}) =>
  opacity <= 0.001 ? null : (
    <Img
      src={staticFile(src)}
      style={{
        position: "absolute",
        left: "50%",
        bottom: 0,
        height,
        transform: "translateX(-50%)",
        opacity,
        filter,
      }}
    />
  );

/** Brume de parfum qui s'échappe du haut du diffuseur. */
const Mist: React.FC<{ amount: number; scale: number }> = ({ amount, scale }) => {
  const frame = useCurrentFrame();
  if (amount <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: "50%", top: 0, width: 0, height: 0 }}>
      {Array.from({ length: 9 }, (_, i) => {
        const t = ((frame + i * 9) % 80) / 80;
        const drift = Math.sin(t * 5 + i) * 30 * scale;
        const size = (40 + t * 160) * scale;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: drift - size / 2,
              top: -t * 380 * scale - size / 2,
              width: size,
              height: size,
              borderRadius: "50%",
              background: "rgba(235,245,255,0.9)",
              filter: `blur(${12 + t * 18}px)`,
              opacity: amount * (1 - t) * 0.55,
            }}
          />
        );
      })}
    </div>
  );
};

export const ProductShot: React.FC<ProductProps> = ({
  x,
  y,
  height,
  rotate = 0,
  squash = 1,
  mix,
  ledColor,
  glow,
  mist,
  opacity = 1,
}) => {
  if (opacity <= 0.001) return null;
  const width = height * 0.8;
  const shadow = glow > 0.01 ? `drop-shadow(0 0 ${18 + 30 * glow}px ${ledColor}) drop-shadow(0 0 ${6 + 8 * glow}px ${ledColor})` : undefined;
  return (
    <div
      style={{
        position: "absolute",
        left: x - width / 2,
        top: y - height / 2,
        width,
        height,
        opacity,
        transform: `rotate(${rotate}deg) scale(${2 - squash}, ${squash})`,
        transformOrigin: "50% 100%",
      }}
    >
      {/* halo néon derrière le produit */}
      {glow > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: height * 1.5,
            height: height * 1.5,
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            background: `radial-gradient(circle, ${ledColor}cc 0%, ${ledColor}33 40%, transparent 70%)`,
            opacity: glow,
          }}
        />
      )}
      <Photo src={product.photos.studio} height={height * 0.82} opacity={mix.off} filter={shadow} />
      <Photo src={product.photos.ledGreen} height={height} opacity={mix.first} filter={shadow} />
      <Photo src={product.photos.ledBlue} height={height * 0.86} opacity={mix.second} filter={shadow} />
      <Mist amount={mist} scale={height / 400} />
    </div>
  );
};
