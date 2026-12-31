// The web page of this episode: a cake shop. `p` is how much of it has arrived.
import { BRAND, COLORS, FONTS } from "../../brand/tokens";

export const Site: React.FC<{ p: number; width: number }> = ({ p, width }) => {
  const box = (at: number, node: React.ReactNode) => (p >= at ? node : null);
  return (
    <svg width={width} height={width * 0.62} viewBox="0 0 500 310" style={{ display: "block" }}>
      <rect width={500} height={310} fill={p > 0 ? BRAND.paper : BRAND.navy800} />
      {box(
        0.2,
        <>
          <rect width={500} height={62} fill={COLORS.accent} />
          <text x={26} y={43} fontFamily={FONTS.body} fontWeight={700} fontSize={32} fill={BRAND.navy}>巷口蛋糕店</text>
        </>,
      )}
      {box(
        0.6,
        <>
          <rect x={26} y={86} width={210} height={198} rx={14} fill={BRAND.slateLight} />
          <path d="M66 236 V176 Q131 146 196 176 V236 Z" fill={BRAND.paper} />
          <rect x={66} y={196} width={130} height={14} fill={COLORS.accent} />
          <circle cx={131} cy={146} r={15} fill={COLORS.accent} />
        </>,
      )}
      {box(
        0.95,
        <>
          {[96, 136, 176].map((y, i) => <rect key={y} x={264} y={y} width={[206, 180, 130][i]} height={20} rx={10} fill={BRAND.slateLight} />)}
          <rect x={264} y={232} width={150} height={52} rx={26} fill={BRAND.navy} />
          <text x={339} y={268} textAnchor="middle" fontFamily={FONTS.body} fontWeight={700} fontSize={26} fill={BRAND.paper}>訂蛋糕</text>
        </>,
      )}
    </svg>
  );
};

export const Browser: React.FC<{ p: number; f: number; width: number; hot?: boolean }> = ({ p, f, width, hot = false }) => (
  <div style={{ position: "relative", width, boxSizing: "border-box", borderRadius: width * 0.045, overflow: "hidden", backgroundColor: COLORS.surface, border: `5px solid ${hot ? COLORS.accent : BRAND.slateLight}` }}>
    <Site p={p} width={width - 10} />
    {p < 0.95 && (
      <svg width={120} height={120} viewBox="-60 -60 120 120" style={{ position: "absolute", left: "50%", top: "50%", transform: `translate(-50%, -50%) scale(${width / 640}) rotate(${f * 9}deg)` }}>
        <circle r={58} fill="rgba(14,28,44,0.75)" />
        <circle r={38} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={11} />
        <path d="M0 -38 A38 38 0 0 1 38 0" fill="none" stroke={COLORS.accent} strokeWidth={11} strokeLinecap="round" />
      </svg>
    )}
  </div>
);
