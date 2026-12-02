import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Expression } from "../config";

const INK = "#111118";
const SW = 10; // épaisseur des contours

export interface CharacterLook {
  hoodie: string;
  hoodieDark: string;
  skin: string;
  hair: string;
  hairStyle: "court" | "boucles";
}

export const LOOKS: Record<"conducteur" | "passager", CharacterLook> = {
  conducteur: { hoodie: "#FF8A1F", hoodieDark: "#D9640A", skin: "#F2C29B", hair: "#1B1410", hairStyle: "court" },
  passager: { hoodie: "#2F7BFF", hoodieDark: "#1A55C4", skin: "#C98B5E", hair: "#3A2316", hairStyle: "boucles" },
};

export interface CharacterProps {
  look: CharacterLook;
  expression: Expression;
  /** 0 = bouche fermée, 1 = grande ouverte (piloté par le volume de la voix) */
  mouthOpen: number;
  /** côté extérieur de l'écran : -1 = gauche, 1 = droite (bras du pouce levé, regard) */
  side: -1 | 1;
  /** frame à laquelle l'expression actuelle a commencé (pour le petit « pop ») */
  expressionSince: number;
  x: number;
  y: number;
  scale?: number;
  /** recul / penchement supplémentaire en degrés */
  lean?: number;
  /** teinte verdâtre (malaise) 0..1 */
  sick?: number;
}

const Heart: React.FC<{ cx: number; cy: number; s: number }> = ({ cx, cy, s }) => (
  <path
    transform={`translate(${cx} ${cy}) scale(${s})`}
    d="M0 14 C -30 -8, -22 -34, 0 -18 C 22 -34, 30 -8, 0 14 Z"
    fill="#FF2D6F"
    stroke={INK}
    strokeWidth={5 / s}
    strokeLinejoin="round"
  />
);

const Eyes: React.FC<{ expression: Expression; frame: number; side: -1 | 1; skin: string }> = ({
  expression,
  frame,
  side,
  skin,
}) => {
  const lookX = -side * 8; // les deux persos se regardent vers le centre
  const blinkPhase = (frame + (side > 0 ? 37 : 0)) % 95;
  const blink = blinkPhase < 4 ? 0.12 : 1;
  const eyes = [-55, 55];

  if (expression === "degoute") {
    return (
      <g stroke={INK} strokeWidth={SW} strokeLinecap="round" fill="none">
        {/* yeux plissés > < */}
        <path d="M-80 -32 L-40 -14 L-80 4" />
        <path d="M80 -32 L40 -14 L80 4" />
      </g>
    );
  }
  if (expression === "yeux_coeur") {
    const s = 1.35 + 0.18 * Math.sin(frame * 0.5);
    return (
      <g>
        {eyes.map((ex) => (
          <Heart key={ex} cx={ex} cy={-12} s={s} />
        ))}
      </g>
    );
  }
  if (expression === "pouce_leve") {
    return (
      <g stroke={INK} strokeWidth={SW} strokeLinecap="round" fill="none">
        {eyes.map((ex) => (
          <path key={ex} d={`M${ex - 26} -6 Q ${ex} -42 ${ex + 26} -6`} />
        ))}
      </g>
    );
  }
  // normal & fier : yeux ronds (fier = paupières mi-closes)
  const lid = expression === "fier";
  return (
    <g>
      {eyes.map((ex) => (
        <g key={ex} transform={`translate(${ex} -15) scale(1 ${blink})`}>
          <ellipse rx={30} ry={34} fill="#fff" stroke={INK} strokeWidth={SW - 2} />
          <circle cx={lookX} cy={lid ? 10 : 4} r={14} fill={INK} />
          <circle cx={lookX + 5} cy={lid ? 5 : -2} r={4.5} fill="#fff" />
          {lid && (
            <path
              d="M-36 -4 L-36 -40 L36 -40 L36 -4 Q0 -10 -36 -4 Z"
              fill={skin}
              stroke={INK}
              strokeWidth={SW - 2}
              strokeLinejoin="round"
            />
          )}
        </g>
      ))}
    </g>
  );
};

const Brows: React.FC<{ expression: Expression; hair: string; side: -1 | 1 }> = ({ expression, hair, side }) => {
  const common = { stroke: hair, strokeWidth: 14, strokeLinecap: "round" as const, fill: "none" };
  switch (expression) {
    case "degoute":
      return (
        <g {...common}>
          <path d="M-90 -78 L-30 -58" />
          <path d="M90 -78 L30 -58" />
        </g>
      );
    case "fier": {
      // un sourcil levé (côté intérieur), l'autre neutre
      const up = side > 0 ? -1 : 1;
      return (
        <g {...common}>
          <path d={up < 0 ? "M-85 -88 Q -55 -112 -25 -92" : "M-85 -72 Q -55 -80 -25 -72"} />
          <path d={up > 0 ? "M85 -88 Q 55 -112 25 -92" : "M85 -72 Q 55 -80 25 -72"} />
        </g>
      );
    }
    case "yeux_coeur":
    case "pouce_leve":
      return (
        <g {...common}>
          <path d="M-85 -84 Q -55 -108 -25 -88" />
          <path d="M85 -84 Q 55 -108 25 -88" />
        </g>
      );
    default:
      return (
        <g {...common}>
          <path d="M-85 -76 Q -55 -90 -25 -78" />
          <path d="M85 -76 Q 55 -90 25 -78" />
        </g>
      );
  }
};

const Mouth: React.FC<{ expression: Expression; open: number; side: -1 | 1 }> = ({ expression, open, side }) => {
  const talking = open > 0.06;
  const happy = expression === "yeux_coeur" || expression === "pouce_leve";
  if (talking || happy) {
    const w = expression === "degoute" ? 92 : happy ? 104 : 80;
    const h = Math.max(happy ? 34 : 10, 12 + 74 * open);
    const cy = 78;
    // bouche ouverte en « D » (souriante) ou ovale (dégoûtée / normale)
    const d = happy || expression === "fier"
      ? `M ${-w / 2} ${cy - 10} Q 0 ${cy - 18} ${w / 2} ${cy - 10} Q ${w / 2} ${cy + h} 0 ${cy + h} Q ${-w / 2} ${cy + h} ${-w / 2} ${cy - 10} Z`
      : `M ${-w / 2} ${cy} Q ${-w / 2} ${cy - h / 2} 0 ${cy - h / 2} Q ${w / 2} ${cy - h / 2} ${w / 2} ${cy} Q ${w / 2} ${cy + h / 2} 0 ${cy + h / 2} Q ${-w / 2} ${cy + h / 2} ${-w / 2} ${cy} Z`;
    const top = happy || expression === "fier" ? cy - 14 : cy - h / 2;
    const bottom = happy || expression === "fier" ? cy + h : cy + h / 2;
    return (
      <g>
        <clipPath id={`m${side}`}>
          <path d={d} />
        </clipPath>
        <path d={d} fill="#4A0E16" />
        <g clipPath={`url(#m${side})`}>
          <rect x={-w / 2} y={top - 2} width={w} height={Math.min(18, (bottom - top) * 0.35)} fill="#fff" />
          <ellipse cx={0} cy={bottom} rx={w * 0.32} ry={Math.max(8, (bottom - top) * 0.35)} fill="#FF6F86" />
        </g>
        <path d={d} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        {expression === "degoute" && open < 0.25 && (
          // langue tirée « beurk »
          <path d={`M -14 ${cy + 4} Q -16 ${cy + 46} 0 ${cy + 46} Q 16 ${cy + 46} 14 ${cy + 4}`} fill="#FF6F86" stroke={INK} strokeWidth={7} />
        )}
      </g>
    );
  }
  const stroke = { stroke: INK, strokeWidth: SW, strokeLinecap: "round" as const, fill: "none" };
  switch (expression) {
    case "degoute":
      return <path {...stroke} d="M-46 82 Q -30 66 -15 82 Q 0 98 15 82 Q 30 66 46 82" />;
    case "fier":
      return side > 0 ? (
        <path {...stroke} d="M-44 80 Q 0 92 40 66 L 50 58" />
      ) : (
        <path {...stroke} d="M44 80 Q 0 92 -40 66 L -50 58" />
      );
    default:
      return <path {...stroke} d="M-36 74 Q 0 98 36 74" />;
  }
};

const Hair: React.FC<{ look: CharacterLook }> = ({ look }) => {
  if (look.hairStyle === "court") {
    return (
      <path
        d="M-150 -20 Q -160 -150 -20 -160 Q 120 -170 150 -40 Q 120 -100 60 -110 Q 0 -80 -60 -110 Q -120 -90 -150 -20 Z"
        fill={look.hair}
        stroke={INK}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
    );
  }
  // boucles : grappes de cercles au sommet du crâne
  const bumps = [
    [-120, -70, 48], [-80, -120, 52], [-20, -145, 54], [45, -138, 52], [100, -105, 50], [132, -55, 42],
  ];
  return (
    <g>
      {bumps.map(([cx, cy, r], i) => (
        <circle key={`o${i}`} cx={cx} cy={cy} r={r + SW / 2} fill={INK} />
      ))}
      {bumps.map(([cx, cy, r], i) => (
        <circle key={`i${i}`} cx={cx} cy={cy} r={r - SW / 2} fill={look.hair} />
      ))}
    </g>
  );
};

/** Bras levé avec pouce (côté extérieur). */
const ThumbArm: React.FC<{ look: CharacterLook; side: -1 | 1; t: number }> = ({ look, side, t }) => {
  const s = side;
  const hx = s * (215 - 20 * (1 - t));
  const hy = -10 + 200 * (1 - t);
  return (
    <g>
      <path
        d={`M ${s * 130} 300 Q ${s * 240} 220 ${hx} ${hy + 60}`}
        stroke={INK}
        strokeWidth={84}
        strokeLinecap="round"
        fill="none"
      />
      <path
        d={`M ${s * 130} 300 Q ${s * 240} 220 ${hx} ${hy + 60}`}
        stroke={look.hoodie}
        strokeWidth={64}
        strokeLinecap="round"
        fill="none"
      />
      {/* poing */}
      <rect x={hx - 40} y={hy - 10} width={80} height={72} rx={26} fill={look.skin} stroke={INK} strokeWidth={SW} />
      {/* pouce */}
      <rect x={hx - 16} y={hy - 62} width={32} height={62} rx={16} fill={look.skin} stroke={INK} strokeWidth={SW} />
      <path d={`M ${hx - 30} ${hy + 18} H ${hx + 30} M ${hx - 30} ${hy + 38} H ${hx + 30}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

/** Main qui se pince le nez (dégoûté). */
const NoseHand: React.FC<{ look: CharacterLook; side: -1 | 1; t: number }> = ({ look, side, t }) => {
  const s = side; // bras extérieur : vient du côté, ne cache pas la bouche
  const hx = s * (14 + 200 * (1 - t));
  const hy = 26 + 200 * (1 - t);
  const arm = `M ${s * 210} 420 Q ${s * 250} 150 ${hx + s * 46} ${hy + 6}`;
  return (
    <g>
      <path d={arm} stroke={INK} strokeWidth={74} strokeLinecap="round" fill="none" />
      <path d={arm} stroke={look.hoodie} strokeWidth={56} strokeLinecap="round" fill="none" />
      {/* main : pouce et index qui pincent le nez */}
      <ellipse cx={hx + s * 22} cy={hy} rx={36} ry={30} fill={look.skin} stroke={INK} strokeWidth={SW} />
      <ellipse cx={hx - s * 10} cy={hy - 6} rx={14} ry={20} fill={look.skin} stroke={INK} strokeWidth={7} />
    </g>
  );
};

export const Character: React.FC<CharacterProps> = ({
  look,
  expression,
  mouthOpen,
  side,
  expressionSince,
  x,
  y,
  scale = 1,
  lean = 0,
  sick = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const since = Math.max(0, frame - expressionSince);
  const pop = spring({ frame: since, fps, config: { damping: 9, stiffness: 220, mass: 0.6 } });
  const popScale = interpolate(pop, [0, 1], [1.12, 1]);
  const armT = spring({ frame: since - 2, fps, config: { damping: 11, stiffness: 160 } });

  const breathe = Math.sin(frame / 14 + side) * 4;
  const bob = -mouthOpen * 10;
  const tilt =
    lean +
    (expression === "fier" ? -side * 6 : 0) +
    (expression === "degoute" ? side * 7 : 0) +
    Math.sin(frame / 22 + side) * 1.5 +
    mouthOpen * side * 2;

  return (
    <svg
      width={600 * scale}
      height={900 * scale}
      viewBox="-300 -330 600 900"
      style={{ position: "absolute", left: x - 300 * scale, top: y - 330 * scale, overflow: "visible" }}
    >
      <g transform={`translate(0 ${breathe * 0.5})`}>
        {/* capuche derrière la tête */}
        <ellipse cx={0} cy={110} rx={200} ry={150} fill={look.hoodieDark} stroke={INK} strokeWidth={SW} />
        {/* buste en sweat */}
        <path
          d="M -250 560 Q -250 250 -120 190 Q 0 150 120 190 Q 250 250 250 560 Z"
          fill={look.hoodie}
          stroke={INK}
          strokeWidth={SW}
          strokeLinejoin="round"
        />
        {/* cordons de capuche */}
        <path d="M -40 200 V 300 M 40 200 V 300" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
        <circle cx={-40} cy={306} r={9} fill="#fff" stroke={INK} strokeWidth={4} />
        <circle cx={40} cy={306} r={9} fill="#fff" stroke={INK} strokeWidth={4} />
        {/* poche ventrale */}
        <path d="M -110 420 Q 0 395 110 420 L 130 540 H -130 Z" fill={look.hoodieDark} stroke={INK} strokeWidth={SW - 2} strokeLinejoin="round" />

        <g transform={`translate(0 ${bob + breathe}) rotate(${tilt} 0 120) scale(${popScale})`}>
          {/* oreilles */}
          <circle cx={-150} cy={10} r={30} fill={look.skin} stroke={INK} strokeWidth={SW} />
          <circle cx={150} cy={10} r={30} fill={look.skin} stroke={INK} strokeWidth={SW} />
          {/* tête */}
          <circle cx={0} cy={0} r={150} fill={look.skin} stroke={INK} strokeWidth={SW} />
          {sick > 0 && <circle cx={0} cy={0} r={145} fill="#7A8F3A" opacity={0.45 * sick} />}
          <Hair look={look} />
          {(expression === "yeux_coeur" || expression === "pouce_leve") && (
            <g fill="#FF7A8A" opacity={0.55}>
              <ellipse cx={-92} cy={42} rx={26} ry={15} />
              <ellipse cx={92} cy={42} rx={26} ry={15} />
            </g>
          )}
          <Brows expression={expression} hair={look.hair} side={side} />
          <Eyes expression={expression} frame={frame} side={side} skin={look.skin} />
          {/* nez */}
          <path d="M -10 22 Q 0 40 12 24" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
          <Mouth expression={expression} open={mouthOpen} side={side} />
          {expression === "degoute" && <NoseHand look={look} side={side} t={armT} />}
        </g>
        {expression === "pouce_leve" && <ThumbArm look={look} side={side} t={armT} />}
      </g>
    </svg>
  );
};
