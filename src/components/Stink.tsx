import React from "react";
import { useCurrentFrame } from "remotion";
import { PALETTE } from "../config";

const OUTLINE = "#3E4A17";

// bulles qui composent le nuage cartoon (positions relatives au centre)
const PUFFS: [number, number, number][] = [
  [0, 0, 110], [-120, 20, 85], [120, 15, 90], [-60, -80, 85], [70, -85, 80], [-190, 60, 55], [195, 55, 60],
  [-20, 75, 85], [90, 80, 70], [-110, 95, 60],
];

export interface StinkCloudProps {
  x: number;
  y: number;
  /** échelle globale (0 = invisible) */
  scale: number;
  opacity: number;
}

/** Nuage vert vaseux avec contour épais et volutes d'odeur. */
export const StinkCloud: React.FC<StinkCloudProps> = ({ x, y, scale, opacity }) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01 || opacity <= 0.01) return null;
  const wob = (i: number) => 1 + 0.06 * Math.sin(frame / 5 + i * 1.7);
  return (
    <svg
      width={900}
      height={800}
      viewBox="-450 -400 900 800"
      style={{ position: "absolute", left: x - 450, top: y - 400, overflow: "visible", opacity }}
    >
      <g transform={`scale(${scale}) rotate(${Math.sin(frame / 18) * 4})`}>
        {/* contour : cercles sombres légèrement plus grands, dessinés dessous */}
        {PUFFS.map(([px, py, r], i) => (
          <circle key={`o${i}`} cx={px} cy={py} r={r * wob(i) + 12} fill={OUTLINE} />
        ))}
        {PUFFS.map(([px, py, r], i) => (
          <circle key={`f${i}`} cx={px} cy={py} r={r * wob(i)} fill={PALETTE.stink} />
        ))}
        {/* reflets plus clairs */}
        {PUFFS.slice(0, 5).map(([px, py, r], i) => (
          <circle key={`h${i}`} cx={px - r * 0.3} cy={py - r * 0.35} r={r * 0.32} fill="#9DB04E" opacity={0.8} />
        ))}
        {/* volutes d'odeur qui s'élèvent */}
        {[-150, -30, 100, 210].map((sx, i) => {
          const t = ((frame + i * 11) % 40) / 40;
          const sy = -140 - t * 160;
          return (
            <path
              key={`s${i}`}
              d={`M ${sx} ${sy} q 22 -25 0 -50 q -22 -25 0 -50 q 22 -25 0 -50`}
              fill="none"
              stroke={OUTLINE}
              strokeWidth={13}
              strokeLinecap="round"
              opacity={1 - t}
            />
          );
        })}
      </g>
    </svg>
  );
};

/** Une mouche cartoon. */
const Fly: React.FC<{ x: number; y: number; rot: number; frame: number }> = ({ x, y, rot, frame }) => {
  const flap = 0.35 + 0.65 * Math.abs(Math.sin(frame * 2.3));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <ellipse cx={-10} cy={-20} rx={20} ry={30 * flap} fill="#E8F4FF" opacity={0.85} stroke="#111" strokeWidth={4} transform="rotate(-30 -10 -20)" />
      <ellipse cx={10} cy={-20} rx={20} ry={30 * flap} fill="#E8F4FF" opacity={0.85} stroke="#111" strokeWidth={4} transform="rotate(30 10 -20)" />
      <ellipse cx={0} cy={0} rx={22} ry={17} fill="#16161C" stroke="#000" strokeWidth={4} />
      <circle cx={14} cy={-5} r={8} fill="#B3122E" />
      <circle cx={16} cy={-7} r={2.5} fill="#fff" />
    </g>
  );
};

export interface FliesProps {
  cx: number;
  cy: number;
  /** 0 = tournent autour de la tête, 1 = ont fui hors champ */
  flee: number;
  opacity: number;
}

/** 3 mouches qui tournent autour d'un point, puis s'enfuient. */
export const Flies: React.FC<FliesProps> = ({ cx, cy, flee, opacity }) => {
  const frame = useCurrentFrame();
  if (opacity <= 0.01) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity }}>
      {[0, 1, 2].map((i) => {
        const a = frame * (0.16 + i * 0.03) + (i * Math.PI * 2) / 3;
        const rx = 210 + i * 25;
        const ry = 120 + i * 30;
        let x = cx + Math.cos(a) * rx + Math.sin(frame * 0.9 + i) * 8;
        let y = cy - 40 + Math.sin(a) * ry + Math.cos(frame * 1.1 + i) * 8;
        // fuite : chaque mouche part dans une direction différente, vers le haut
        const dir = [-1, 0.3, 1][i];
        x += flee * dir * 900;
        y -= flee * (700 + i * 150);
        const rot = (Math.cos(a) > 0 ? 1 : -1) * 20 + flee * 360 * dir;
        return <Fly key={i} x={x} y={y} rot={rot} frame={frame + i * 7} />;
      })}
    </svg>
  );
};
