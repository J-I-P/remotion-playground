// The pictures of this episode. Picture n of a friend bouncing a ball: a little
// further each time, so changing them fast looks like moving.
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { KAOMOJI_FONT } from "../../story/cast";

export const Shot: React.FC<{ n: number; width: number; label?: boolean; movie?: boolean }> = ({ n, width, label = false, movie = false }) => {
  const t = (n % 12) / 12; // one bounce every 12 pictures
  const h = 4 * t * (1 - t);
  const skin = movie ? BRAND.slateLight : BRAND.paper;
  return (
    <svg width={width} height={width * 0.625} viewBox="0 0 320 200" style={{ display: "block" }}>
      <rect width={320} height={200} fill={movie ? "#3B2A4F" : "#24425F"} />
      {movie ? <circle cx={56} cy={48} r={22} fill={BRAND.paper} /> : <path d="M22 26 H92 V84 H22 Z M57 26 V84 M22 55 H92" fill="none" stroke={BRAND.slateLight} strokeWidth={6} />}
      <rect y={164} width={320} height={36} fill={BRAND.navy800} />
      <circle cx={136} cy={118 - 6 * h} r={46} fill={skin} />
      <path d={`M178 ${122 - 6 * h} L212 ${106 - 22 * h}`} stroke={skin} strokeWidth={13} strokeLinecap="round" />
      <text x={136} y={126 - 6 * h} textAnchor="middle" fontFamily={KAOMOJI_FONT} fontSize={26} fill={BRAND.navy}>
        {h > 0.6 ? "・o・" : "・∀・"}
      </text>
      <circle cx={234} cy={148 - 104 * h} r={16} fill={COLORS.accent} />
      {label && (
        <>
          <rect width={n > 9 ? 84 : 62} height={58} fill={BRAND.navy} />
          <text x={n > 9 ? 42 : 31} y={43} textAnchor="middle" fontFamily={FONTS.mono} fontWeight={700} fontSize={42} fill={COLORS.fg}>
            {n}
          </text>
        </>
      )}
    </svg>
  );
};
