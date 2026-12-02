import React from "react";
import { loadFont } from "@remotion/google-fonts/Poppins";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PALETTE, SAFE } from "../config";

export const { fontFamily } = loadFont("normal", { weights: ["800"], subsets: ["latin", "latin-ext"] });

const EMOJI = /(\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic})*)/u;

/** Contour épais simulé par un anneau d'ombres (rendu identique dans tous les navigateurs). */
export const outlineShadow = (r: number, color: string = PALETTE.outline, drop = 0): string => {
  const out: string[] = [];
  const steps = 24;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    out.push(`${(Math.cos(a) * r).toFixed(1)}px ${(Math.sin(a) * r).toFixed(1)}px 0 ${color}`);
  }
  if (drop) out.push(`0 ${r + drop}px 0 ${color}`);
  return out.join(",");
};

/** Style « texte TikTok » : blanc, gros contour noir. */
const outlined = (size: number): React.CSSProperties => ({
  fontFamily,
  fontWeight: 800,
  fontSize: size,
  lineHeight: 1.18,
  color: PALETTE.text,
  textShadow: outlineShadow(Math.round(size * 0.09), PALETTE.outline, Math.round(size * 0.05)),
  letterSpacing: 0.5,
});

/** Découpe le texte en morceaux : normal / mot-clé (vert néon) / emoji (sans contour). */
const renderRich = (content: string, keyword?: string) => {
  const parts: { t: string; kw: boolean }[] = [];
  if (keyword && content.includes(keyword)) {
    const i = content.indexOf(keyword);
    parts.push({ t: content.slice(0, i), kw: false }, { t: keyword, kw: true }, { t: content.slice(i + keyword.length), kw: false });
  } else {
    parts.push({ t: content, kw: false });
  }
  return parts.flatMap((p, pi) =>
    p.t.split(EMOJI).map((chunk, ci) => {
      if (!chunk) return null;
      const isEmoji = EMOJI.test(chunk);
      return (
        <span
          key={`${pi}-${ci}`}
          data-kw={p.kw || undefined}
          style={
            isEmoji
              ? { textShadow: "none", fontFamily: "Noto Color Emoji, Apple Color Emoji, sans-serif" }
              : p.kw
                ? { color: PALETTE.ledFirst, display: "inline-block" }
                : undefined
          }
        >
          {chunk}
        </span>
      );
    }),
  );
};

export interface PopTextProps {
  content: string;
  keyword?: string;
  zone?: "hook" | "top" | "middle";
  /** frame locale (0 = apparition) */
  durationInFrames: number;
}

/** Texte à l'écran qui « pop » avec un léger rebond, mot-clé en vert néon. */
export const PopText: React.FC<PopTextProps> = ({ content, keyword, zone = "top", durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 8, stiffness: 200, mass: 0.7 } });
  const kwPop = spring({ frame: frame - 6, fps, config: { damping: 6, stiffness: 260, mass: 0.5 } });
  const exit = interpolate(frame, [durationInFrames - 5, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = interpolate(enter, [0, 1], [0.3, 1]) * interpolate(exit, [0, 1], [0.8, 1]);
  const rot = interpolate(enter, [0, 1], [-8, -2]) + Math.sin(frame / 12) * 0.8;
  const isHook = zone === "hook";
  // accroche : autorisée dans les 15 % du haut ; sinon on commence juste sous la zone réservée
  const top = isHook ? 120 : zone === "middle" ? 760 : SAFE.top + 10;
  const size = isHook ? 82 : 76;

  return (
    <div
      style={{
        position: "absolute",
        left: 50,
        right: 50,
        top,
        textAlign: "center",
        transform: `scale(${scale}) rotate(${rot}deg)`,
        transformOrigin: "50% 40%",
        opacity: exit,
        ...outlined(size),
      }}
    >
      <span style={{ display: "inline" }}>
        {renderRich(content, keyword)}
      </span>
      <style>{`[data-kw]{transform:scale(${interpolate(kwPop, [0, 1], [0.6, 1])});}`}</style>
    </div>
  );
};

/** Arguments produit qui apparaissent un par un de part et d'autre du diffuseur. */
export const Benefits: React.FC<{ items: string[]; color: string }> = ({ items, color }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // 2 colonnes autour de la grille d'aération, au-dessus de la zone basse réservée
  const slots = [
    { left: 28, top: 1000 },
    { right: 28, top: 1000 },
    { left: 28, top: 1110 },
    { right: 28, top: 1110 },
  ];
  return (
    <>
      {items.slice(0, 4).map((b, i) => {
        const s = spring({ frame: frame - 15 - i * 9, fps, config: { damping: 9, stiffness: 220, mass: 0.6 } });
        if (s <= 0.001) return null;
        return (
          <div
            key={b}
            style={{
              position: "absolute",
              ...slots[i],
              width: 330,
              transform: `scale(${s}) rotate(${i % 2 ? 2 : -2}deg)`,
              transformOrigin: i % 2 ? "100% 50%" : "0% 50%",
              background: "rgba(8,11,26,0.88)",
              border: `5px solid ${color}`,
              boxShadow: `0 0 24px ${color}aa, 0 8px 0 #000`,
              borderRadius: 26,
              padding: "14px 18px",
              display: "flex",
              alignItems: "center",
              gap: 12,
              fontFamily,
              fontWeight: 800,
              fontSize: 33,
              lineHeight: 1.1,
              color: "#fff",
            }}
          >
            <span
              style={{
                flex: "0 0 auto",
                width: 44,
                height: 44,
                borderRadius: 22,
                background: color,
                color: "#08101E",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 30,
              }}
            >
              ✓
            </span>
            {b}
          </div>
        );
      })}
    </>
  );
};

const CartIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 64 64">
    <path d="M4 10 H14 L22 42 H52 L58 18 H17" fill="none" stroke="#fff" strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
    <circle cx={25} cy={53} r={6} fill="#fff" />
    <circle cx={48} cy={53} r={6} fill="#fff" />
  </svg>
);

/** Bouton panier orange qui rebondit + étiquette prix + flèche vers le panier TikTok. */
export const CartCTA: React.FC<{ text: string; price: string }> = ({ text, price }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - 20, fps, config: { damping: 8, stiffness: 180, mass: 0.8 } });
  const bounce = 1 + 0.05 * Math.max(0, Math.sin(frame / 4.5));
  const tag = spring({ frame: frame - 26, fps, config: { damping: 7, stiffness: 240, mass: 0.6 } });
  const arrowY = Math.abs(Math.sin(frame / 6)) * 22;
  if (enter <= 0.001) return null;
  return (
    <>
      {/* étiquette prix (vraie valeur de config/product.json) */}
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 1050,
          transform: `scale(${tag}) rotate(-10deg)`,
          background: "#FFE14D",
          border: `8px solid ${PALETTE.outline}`,
          borderRadius: 30,
          padding: "10px 26px",
          fontFamily,
          fontWeight: 800,
          fontSize: 64,
          color: PALETTE.outline,
          boxShadow: "0 10px 0 #000",
        }}
      >
        {price}
      </div>
      <div
        style={{
          position: "absolute",
          left: 90,
          right: 90,
          top: 1290,
          height: 140,
          transform: `scale(${enter * bounce})`,
          background: PALETTE.cart,
          border: `9px solid ${PALETTE.outline}`,
          borderRadius: 80,
          boxShadow: `0 12px 0 #000, 0 0 50px ${PALETTE.cart}99`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 22,
          fontFamily,
          fontWeight: 800,
          fontSize: 50,
          color: "#fff",
          textShadow: outlineShadow(4),
        }}
      >
        <CartIcon size={78} />
        {text}
      </div>
      {/* flèche vers le bas (là où TikTok affiche le panier) */}
      <svg
        width={120}
        height={110}
        viewBox="0 0 120 110"
        style={{ position: "absolute", left: 120, top: 1430 + arrowY - 20, opacity: enter }}
      >
        <path d="M60 6 V70 M26 44 L60 92 L94 44" fill="none" stroke={PALETTE.outline} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M60 6 V70 M26 44 L60 92 L94 44" fill="none" stroke={PALETTE.cart} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </>
  );
};

/** Cœurs qui flottent (yeux en cœur). */
export const FloatingHearts: React.FC<{ x: number; y: number; amount: number }> = ({ x, y, amount }) => {
  const frame = useCurrentFrame();
  if (amount <= 0.01) return null;
  return (
    <>
      {Array.from({ length: 4 }, (_, i) => {
        const t = ((frame + i * 12) % 48) / 48;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.sin(t * 6 + i * 2) * 60 + (i - 1.5) * 50,
              top: y - t * 260,
              fontSize: 54,
              opacity: amount * (1 - t),
              transform: `scale(${0.6 + t * 0.6})`,
              fontFamily: "Noto Color Emoji, sans-serif",
            }}
          >
            ❤️
          </div>
        );
      })}
    </>
  );
};
