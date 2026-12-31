// The café's old photo (a cup) and its new one (a slice of cake).
import { BRAND, COLORS } from "../../brand/tokens";
import { Photo } from "../queue/photos";

export type Which = "old" | "new";
export const Pic: React.FC<{ k: Which; width: number }> = ({ k, width }) =>
  k === "old" ? (
    <Photo k={1} width={width} />
  ) : (
    <svg width={width} height={width * 0.75} viewBox="0 0 160 120" style={{ display: "block" }}>
      <rect width={160} height={120} fill="#1F4D46" />
      <ellipse cx={80} cy={99} rx={56} ry={8} fill={BRAND.slateLight} />
      <path d="M40 52 L104 34 Q122 38 122 52 V94 H40 Z" fill={COLORS.accent} />
      <rect x={40} y={66} width={82} height={9} fill={BRAND.paper} />
      <path d="M40 52 L104 34 Q122 38 122 52 Z" fill={BRAND.paper} />
      <circle cx={94} cy={31} r={9} fill={COLORS.accent} />
    </svg>
  );
