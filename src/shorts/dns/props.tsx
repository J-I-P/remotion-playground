// Story props for the DNS Short. Same flat style as the https-lock props:
// paper items in the brand paper tone, one orange accent for the answer.
import { BRAND, COLORS, FONTS } from "../../brand/tokens";

// The letter the hero wants to send: a name, and a house number to fill in.
export const Letter: React.FC<{ ip?: string; ipColor?: string; reveal?: number }> = ({
  ip,
  ipColor = BRAND.orangeInk,
  reveal = 1,
}) => (
  <div
    style={{
      width: 270,
      padding: "16px 20px",
      boxSizing: "border-box",
      borderRadius: 10,
      backgroundColor: BRAND.paper,
      boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
      color: BRAND.navy,
      fontFamily: FONTS.mono,
      fontWeight: 700,
    }}
  >
    <div style={{ fontSize: 22, color: BRAND.slate }}>To:</div>
    <div style={{ fontSize: 28 }}>shop.example</div>
    <div
      style={{
        marginTop: 8,
        paddingTop: 8,
        borderTop: `2px dashed ${BRAND.slate}`,
        fontSize: 24,
        display: "flex",
        gap: 8,
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ fontFamily: FONTS.body, color: BRAND.slate }}>門牌</span>
      {ip ? (
        <span style={{ color: ipColor, opacity: reveal }}>{ip}</span>
      ) : (
        <span style={{ color: BRAND.slate }}>???</span>
      )}
    </div>
  </div>
);

// A question or answer passed between characters.
export const Card: React.FC<{ text: string; accent?: boolean; size?: number }> = ({
  text,
  accent = false,
  size = 26,
}) => (
  <div
    style={{
      padding: "10px 20px",
      borderRadius: 14,
      backgroundColor: accent ? COLORS.accent : BRAND.paper,
      color: accent ? COLORS.onAccent : BRAND.navy,
      fontFamily: FONTS.mono,
      fontWeight: 700,
      fontSize: size,
      whiteSpace: "nowrap",
      boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
    }}
  >
    {text}
  </div>
);

// TTL: sand left in the top bulb, 1 → 0.
export const Hourglass: React.FC<{ left?: number; size?: number; color?: string }> = ({
  left = 1,
  size = 30,
  color = COLORS.fg,
}) => {
  const top = 22 * left;
  const bottom = 22 * (1 - left);
  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 50 70">
      <path d="M8 4 H42 M8 66 H42" stroke={color} strokeWidth={5} strokeLinecap="round" />
      <path
        d="M12 6 C12 26 24 30 25 35 C26 30 38 26 38 6 Z M12 64 C12 44 24 40 25 35 C26 40 38 44 38 64 Z"
        fill="none"
        stroke={color}
        strokeWidth={3}
      />
      {/* sand: top bulb shrinks from the top, bottom bulb fills from below */}
      <path
        d={`M${25 - top * 0.55} ${33 - top} H${25 + top * 0.55} L25 34 Z`}
        fill={COLORS.accent}
      />
      <path
        d={`M${25 - bottom * 0.55} 62 H${25 + bottom * 0.55} L25 ${62 - bottom} Z`}
        fill={COLORS.accent}
      />
    </svg>
  );
};

export type NoteRow = {
  text: string;
  sand?: number; // hourglass, 1 full → 0 empty
  erase?: number; // 0..1 struck out and faded
  lit?: number; // 0..1 highlight (looked up)
  write?: number; // 0..1 characters written so far
};

// A little notebook: the hero's (local cache) and the resolver's.
export const Notebook: React.FC<{
  title: string;
  rows: NoteRow[];
  empty?: string;
  width?: number;
}> = ({ title, rows, empty, width = 300 }) => (
  <div
    style={{
      width,
      padding: "14px 18px 16px",
      boxSizing: "border-box",
      borderRadius: 12,
      backgroundColor: BRAND.paper,
      boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
      color: BRAND.navy,
      backgroundImage:
        "repeating-linear-gradient(transparent 0 37px, rgba(14,28,44,0.12) 37px 39px)",
      backgroundPosition: "0 18px",
    }}
  >
    <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: BRAND.slate }}>
      {title}
    </div>
    <div style={{ minHeight: 38, marginTop: 4 }}>
      {rows.length === 0 && empty ? (
        <div style={{ fontFamily: FONTS.body, fontSize: 24, color: BRAND.slate, lineHeight: "38px" }}>
          {empty}
        </div>
      ) : null}
      {rows.map((r) => {
        const shown = r.write === undefined ? r.text : r.text.slice(0, Math.round(r.text.length * r.write));
        return (
          <div
            key={r.text}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              height: 38,
              margin: "0 -8px",
              padding: "0 8px",
              borderRadius: 6,
              backgroundColor: `rgba(255,106,0,${0.25 * (r.lit ?? 0)})`,
              opacity: 1 - 0.75 * (r.erase ?? 0),
            }}
          >
            <span
              style={{
                fontFamily: FONTS.mono,
                fontWeight: 700,
                fontSize: 21,
                whiteSpace: "nowrap",
                textDecoration: (r.erase ?? 0) > 0.2 ? "line-through" : "none",
              }}
            >
              {shown}
            </span>
            {r.sand !== undefined && (r.write ?? 1) >= 1 && <Hourglass left={r.sand} size={22} color={BRAND.navy} />}
          </div>
        );
      })}
    </div>
  </div>
);
