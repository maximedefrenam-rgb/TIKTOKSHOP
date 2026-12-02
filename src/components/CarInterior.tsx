import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { PALETTE } from "../config";

const INK = "#080B1A";
const W = 1080;
const H = 1920;

// lumières de ville floues qui défilent derrière la lunette arrière
const BOKEH = Array.from({ length: 26 }, (_, i) => {
  const r = (n: number) => {
    const s = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
  const colors = ["#FFB347", "#FF5E7E", "#5EC8FF", "#FFE08A", "#B48CFF"];
  return { x: r(1) * W, y: 330 + r(2) * 330, rad: 14 + r(3) * 34, c: colors[i % colors.length], speed: 2 + r(4) * 5 };
});

/** Arrière-plan : nuit, lunette arrière + lumières de ville, sièges, portière passager. */
export const CarBackground: React.FC<{ doorOpen: number }> = ({ doorOpen }) => {
  const frame = useCurrentFrame();
  // passage de réverbère toutes les ~3,3 s (sensation de rouler)
  const sweep = ((frame % 100) / 100) * 1.8 - 0.4;
  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.night }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="rear" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1A2458" />
            <stop offset="1" stopColor="#0E1530" />
          </linearGradient>
          <filter id="blur18">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>
        {/* habitacle */}
        <rect width={W} height={H} fill={PALETTE.night} />
        {/* lunette arrière */}
        <path d="M 150 330 Q 540 270 930 330 L 960 640 Q 540 610 120 640 Z" fill="url(#rear)" stroke={INK} strokeWidth={14} />
        <g filter="url(#blur18)" opacity={0.85}>
          {BOKEH.map((b, i) => {
            const x = ((b.x - frame * b.speed) % (W + 200) + W + 200) % (W + 200) - 100;
            return <circle key={i} cx={x} cy={b.y} r={b.rad} fill={b.c} opacity={0.55} />;
          })}
        </g>
        {/* plage arrière */}
        <rect x={100} y={630} width={880} height={40} rx={12} fill="#0A0F26" />
        {/* sièges : dossiers + appuie-têtes */}
        {[290, 790].map((cx) => (
          <g key={cx}>
            <rect x={cx - 120} y={560} width={240} height={150} rx={60} fill="#1B2148" stroke={INK} strokeWidth={10} />
            <path d={`M ${cx - 230} 1300 L ${cx - 200} 760 Q ${cx} 690 ${cx + 200} 760 L ${cx + 230} 1300 Z`} fill="#161B3D" stroke={INK} strokeWidth={10} />
          </g>
        ))}
      </svg>
      {/* lumière de réverbère qui balaie l'habitacle */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(110deg, transparent ${sweep * 100 - 12}%, rgba(255,210,140,0.10) ${sweep * 100}%, transparent ${sweep * 100 + 12}%)`,
        }}
      />
      {/* portière passager (gauche de l'écran) */}
      {doorOpen > 0.001 && (
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 420,
              width: 240 * doorOpen,
              height: 820,
              background: "linear-gradient(90deg, rgba(255,214,140,0.55), rgba(255,214,140,0.05))",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 400,
              width: 260,
              height: 860,
              transformOrigin: "left center",
              transform: `perspective(900px) rotateY(${-75 * doorOpen}deg)`,
              background: "#1A2150",
              border: `10px solid ${INK}`,
              borderRadius: 24,
              boxSizing: "border-box",
            }}
          >
            <div style={{ margin: 18, height: 300, borderRadius: 18, background: "#25306B", border: `8px solid ${INK}` }} />
            <div style={{ margin: "40px 30px", height: 26, borderRadius: 13, background: "#3A4590" }} />
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

/** Premier plan : volant, tableau de bord avec grille d'aération centrale, cadre du pare-brise. */
export const CarForeground: React.FC<{ ledColor: string; ledIntensity: number }> = ({ ledColor, ledIntensity }) => {
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="ledspill" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={ledColor} stopOpacity={0.55 * ledIntensity} />
            <stop offset="1" stopColor={ledColor} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="dash" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1C2347" />
            <stop offset="1" stopColor="#0B0F24" />
          </linearGradient>
        </defs>
        {/* cadre du pare-brise + montants */}
        <path
          fillRule="evenodd"
          fill="#060915"
          d={`M 0 0 H ${W} V 1300 H 0 Z M 70 175 Q 540 120 1010 175 L 1050 1300 L 30 1300 Z`}
        />
        <path d="M 30 1300 L 70 175 Q 540 120 1010 175 L 1050 1300" fill="none" stroke="#202A5A" strokeWidth={8} />
        {/* reflets sur la vitre */}
        <path d="M 120 190 L 330 190 L 110 520 L 90 520 Z" fill="#ffffff" opacity={0.05} />
        <path d="M 370 180 L 430 180 L 190 560 L 160 560 Z" fill="#ffffff" opacity={0.04} />
        {/* rétroviseur */}
        <rect x={532} y={130} width={16} height={70} fill="#060915" />
        <rect x={400} y={190} width={280} height={74} rx={30} fill="#0B1030" stroke="#060915" strokeWidth={10} />
        <rect x={420} y={204} width={240} height={46} rx={20} fill="#1A2458" />
        {/* volant devant le conducteur */}
        <g>
          <line x1={800} y1={1300} x2={800} y2={1450} stroke={INK} strokeWidth={60} />
          <circle cx={800} cy={1290} r={215} fill="none" stroke={INK} strokeWidth={56} />
          <circle cx={800} cy={1290} r={215} fill="none" stroke="#262D58" strokeWidth={38} />
          <path d="M 640 1170 Q 800 1060 960 1170" fill="none" stroke="#3A4380" strokeWidth={8} strokeLinecap="round" />
          <path d="M 600 1300 H 1000" stroke="#262D58" strokeWidth={34} />
          <circle cx={800} cy={1300} r={62} fill="#1E2550" stroke={INK} strokeWidth={10} />
        </g>
        {/* tableau de bord */}
        <path d="M 0 1195 Q 540 1135 1080 1195 L 1080 1920 L 0 1920 Z" fill="url(#dash)" stroke={INK} strokeWidth={12} />
        <path d="M 30 1205 Q 540 1152 1050 1205" fill="none" stroke="#323C78" strokeWidth={6} strokeLinecap="round" />
        {/* halo LED sur le tableau de bord */}
        <ellipse cx={540} cy={1310} rx={520} ry={330} fill="url(#ledspill)" />
        {/* grille d'aération centrale (le produit s'y accroche) */}
        <g>
          <rect x={370} y={1225} width={340} height={185} rx={34} fill="#070A1A" stroke={INK} strokeWidth={12} />
          <rect x={370} y={1225} width={340} height={185} rx={34} fill="none" stroke="#3A4583" strokeWidth={5} />
          {Array.from({ length: 7 }, (_, i) => (
            <line key={i} x1={392} x2={688} y1={1250 + i * 22} y2={1250 + i * 22} stroke="#2E3870" strokeWidth={9} strokeLinecap="round" />
          ))}
          <line x1={540} x2={540} y1={1238} y2={1398} stroke="#232B5C" strokeWidth={8} />
        </g>
        {/* aération gauche */}
        <rect x={70} y={1240} width={190} height={110} rx={26} fill="#070A1A" stroke="#2E3870" strokeWidth={6} />
        {Array.from({ length: 4 }, (_, i) => (
          <line key={i} x1={88} x2={242} y1={1262 + i * 22} y2={1262 + i * 22} stroke="#252E62" strokeWidth={7} strokeLinecap="round" />
        ))}
        {/* écran / autoradio (décor, zone basse) */}
        <rect x={395} y={1460} width={290} height={120} rx={20} fill="#0C1230" stroke="#2E3870" strokeWidth={6} />
        <rect x={415} y={1480} width={250} height={80} rx={12} fill={ledColor} opacity={0.12 + 0.18 * ledIntensity} />
      </svg>
    </AbsoluteFill>
  );
};
