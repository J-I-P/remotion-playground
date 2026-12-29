// The photo that travels in pieces. `Piece` shows piece n (from 1) of a grid
// with `side` x `side` pieces, so the same picture can be cut small or fine.
import { BRAND, COLORS } from "../../brand/tokens";

const Picture: React.FC = () => (
  <>
    <rect width={300} height={300} fill="#24425F" />
    <circle cx={222} cy={70} r={34} fill={COLORS.accent} />
    <path d="M28 66 Q44 44 66 58 Q84 40 104 62 Q122 64 118 80 L30 80 Q18 76 28 66 Z" fill={BRAND.paper} />
    <path d="M-10 214 L84 108 L150 188 L206 130 L310 226 L310 310 L-10 310 Z" fill={BRAND.slateLight} />
    <path d="M84 108 L112 142 L92 150 L78 138 L58 138 Z M206 130 L234 156 L214 160 L200 152 L186 151 Z" fill={BRAND.white} />
    <path d="M-10 236 Q90 196 170 232 T310 222 L310 310 L-10 310 Z" fill="#2F6B58" />
    <rect x={56} y={222} width={52} height={44} fill={BRAND.paper} />
    <path d="M48 224 L82 194 L116 224 Z" fill="#B04900" />
    <rect x={74} y={242} width={16} height={24} fill={BRAND.navy} />
    <path d="M200 310 Q196 270 236 240 L250 240 Q222 272 244 310 Z" fill={BRAND.line} />
  </>
);

export const Piece: React.FC<{ n: number; side: number; size: number }> = ({ n, side, size }) => {
  const cell = 300 / side;
  const x = ((n - 1) % side) * cell;
  const y = Math.floor((n - 1) / side) * cell;
  return (
    <svg width={size} height={size} viewBox={`${x} ${y} ${cell} ${cell}`} style={{ display: "block" }}>
      <Picture />
    </svg>
  );
};

export const Whole: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 300 300" style={{ display: "block" }}>
    <Picture />
  </svg>
);
