// Six simple photos, and one photo filling in piece by piece from the top.
import type { ReactNode } from "react";
import { BRAND, COLORS } from "../../brand/tokens";

const O = COLORS.accent;
const P = BRAND.paper;
const L = BRAND.slateLight;
const G = "#2F6B58";

// Each scene is drawn on 160×120.
const SCENES: { back: string; art: ReactNode }[] = [
  // sunset over hills
  { back: "#24425F", art: <><circle cx={108} cy={46} r={20} fill={O} /><path d="M0 120 V84 L44 46 L84 92 L116 66 L160 104 V120 Z" fill={G} /></> },
  // a cup
  { back: "#3A4A5E", art: <><path d="M92 58 h12 a10 10 0 0 1 10 10 v4 a10 10 0 0 1 -10 10 h-12" fill="none" stroke={P} strokeWidth={8} /><path d="M44 44 h52 v38 a14 14 0 0 1 -14 14 h-24 a14 14 0 0 1 -14 -14 z" fill={P} /><path d="M58 34 q-6 -8 0 -16 M74 34 q-6 -8 0 -16" fill="none" stroke={L} strokeWidth={5} strokeLinecap="round" /></> },
  // a flower
  { back: "#1F4D46", art: <><path d="M80 66 V120" stroke={L} strokeWidth={7} />{[0, 72, 144, 216, 288].map((r) => <circle key={r} cx={80} cy={34} r={15} fill={P} transform={`rotate(${r} 80 54)`} />)}<circle cx={80} cy={54} r={12} fill={O} /></> },
  // a house
  { back: "#2B3F57", art: <><rect x={46} y={56} width={68} height={48} fill={P} /><path d="M36 60 L80 24 L124 60 Z" fill={O} /><rect x={72} y={76} width={18} height={28} fill={BRAND.navy} /><rect y={104} width={160} height={16} fill={G} /></> },
  // a sail boat
  { back: "#35536F", art: <><path d="M78 18 V80 H36 Z" fill={P} /><path d="M86 30 V80 H118 Z" fill={O} /><path d="M30 86 H130 L114 104 H46 Z" fill={L} /><rect y={102} width={160} height={18} fill="#24425F" /></> },
  // a fish
  { back: "#22506B", art: <><ellipse cx={74} cy={62} rx={38} ry={24} fill={O} /><path d="M106 62 L136 40 V84 Z" fill={O} /><circle cx={56} cy={56} r={5} fill={BRAND.navy} /></> },
];

export const Photo: React.FC<{ k: number; width: number }> = ({ k, width }) => (
  <svg width={width} height={width * 0.75} viewBox="0 0 160 120" style={{ display: "block" }}>
    <rect width={160} height={120} fill={SCENES[k].back} />
    {SCENES[k].art}
  </svg>
);

// `have`: how much of each strip to show, top to bottom, 0..1.
export const Strips: React.FC<{ k: number; width: number; have: number[] }> = ({ k, width, have }) => {
  const h = 120 / have.length;
  return (
    <svg width={width} height={width * 0.75} viewBox="0 0 160 120" style={{ display: "block" }}>
      <rect width={160} height={120} fill={BRAND.navy} />
      {have.map((v, i) => (
        <g key={i}>
          {v < 1 && <rect x={3} y={i * h + 3} width={154} height={h - 6} rx={6} fill="none" stroke={L} strokeWidth={1.6} strokeDasharray="5 5" opacity={0.6} />}
          <svg y={i * h} width={160} height={h + 1} viewBox={`0 ${i * h} 160 ${h + 1}`} opacity={v}>
            <rect width={160} height={120} fill={SCENES[k].back} />
            {SCENES[k].art}
          </svg>
        </g>
      ))}
    </svg>
  );
};
