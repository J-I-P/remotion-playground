// Story props for the HTTPS-lock Short: characters, letters, locks, keys.
// Everything is drawn flat in brand colors: the hero is the only orange
// character, bystanders are slate, paper items use the brand paper tone.
import { BRAND, COLORS, FONTS } from "../../brand/tokens";

// The characters moved to src/story/cast; re-exported for older imports.
export { At, Bystander, Hero, KAOMOJI_FONT, Shop } from "../../story/cast";

const paper: React.CSSProperties = {
  width: 290,
  height: 168,
  borderRadius: 10,
  backgroundColor: BRAND.paper,
  boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
  position: "relative",
  overflow: "hidden",
  color: BRAND.navy,
};

// http: anyone holding it can read it. `edit` 0→1 swaps the amount.
export const Postcard: React.FC<{ edit?: number }> = ({ edit = 0 }) => (
  <div style={{ ...paper, width: 340, padding: "18px 22px", boxSizing: "border-box" }}>
    <div style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 20, color: BRAND.slate }}>
      http://shop.example
    </div>
    <div
      style={{
        marginTop: 12,
        fontFamily: FONTS.body,
        fontWeight: 700,
        fontSize: 32,
      }}
    >
      密碼：dot1234
    </div>
    <div
      style={{
        marginTop: 4,
        fontFamily: FONTS.body,
        fontWeight: 700,
        fontSize: 30,
        display: "flex",
        gap: 10,
        alignItems: "baseline",
        whiteSpace: "nowrap",
      }}
    >
      轉帳
      <span
        style={{
          textDecoration: edit > 0.3 ? "line-through" : "none",
          opacity: edit > 0.3 ? 0.45 : 1,
        }}
      >
        $100
      </span>
      {edit > 0.3 && (
        <span
          style={{
            color: BRAND.orangeInk,
            opacity: Math.min(1, (edit - 0.3) / 0.4),
          }}
        >
          $10,000
        </span>
      )}
    </div>
  </div>
);

// https: what anyone on the way sees is noise.
export const Envelope: React.FC<{ text?: string; broken?: number }> = ({
  text = "x9#Qf2@Lk7%",
  broken = 0,
}) => (
  <div style={paper}>
    <div
      style={{
        position: "absolute",
        left: 12,
        top: 8,
        zIndex: 1,
        fontFamily: FONTS.mono,
        fontWeight: 700,
        fontSize: 20,
        color: BRAND.orangeInk,
      }}
    >
      https://
    </div>
    <svg
      width={290}
      height={168}
      style={{ position: "absolute", left: 0, top: 0 }}
    >
      <path
        d="M0 0 L145 92 L290 0"
        fill="none"
        stroke={BRAND.slate}
        strokeWidth={3}
      />
    </svg>
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 16,
        textAlign: "center",
        fontFamily: FONTS.mono,
        fontWeight: 700,
        fontSize: 30,
        color: BRAND.slate,
      }}
    >
      {text}
    </div>
    {/* the seal: two halves that split apart when someone tampers */}
    {[-1, 1].map((side) => (
      <div
        key={side}
        style={{
          position: "absolute",
          left: 145 - 24 + (side > 0 ? 24 : 0),
          top: 92 - 24,
          width: 24,
          height: 48,
          overflow: "hidden",
          transform: `translate(${side * 10 * broken}px, ${4 * broken}px) rotate(${side * 22 * broken}deg)`,
        }}
      >
        <div
          style={{
            marginLeft: side > 0 ? -24 : 0,
            width: 48,
            height: 48,
            borderRadius: "50%",
            backgroundColor: COLORS.accent,
          }}
        />
      </div>
    ))}
  </div>
);

// A padlock. open: 0 closed → 1 open. seal: the certificate stamp.
export const Padlock: React.FC<{
  size?: number;
  open?: number;
  seal?: boolean;
  missingSeal?: boolean;
}> = ({ size = 120, open = 0, seal = false, missingSeal = false }) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 100 120">
    <g
      transform={`translate(0 ${-14 * open}) rotate(${-28 * open} 72 52)`}
    >
      <path
        d="M28 56 V36 a22 22 0 0 1 44 0 V56"
        fill="none"
        stroke={COLORS.fg}
        strokeWidth={10}
        strokeLinecap="round"
      />
    </g>
    <rect
      x={10}
      y={52}
      width={80}
      height={64}
      rx={12}
      fill={COLORS.surface}
      stroke={COLORS.fg}
      strokeWidth={6}
    />
    <circle cx={50} cy={78} r={8} fill={COLORS.fg} />
    <rect x={46} y={80} width={8} height={18} rx={3} fill={COLORS.fg} />
    {seal && (
      <g>
        <circle cx={86} cy={104} r={16} fill={COLORS.accent} />
        <path
          d="M78 104 l6 6 l10 -12"
          fill="none"
          stroke={COLORS.onAccent}
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    )}
    {missingSeal && (
      <circle
        cx={86}
        cy={104}
        r={15}
        fill="none"
        stroke={COLORS.fg}
        strokeWidth={3}
        strokeDasharray="5 5"
      />
    )}
  </svg>
);

// The session key: the one orange object besides the hero. The shop's own
// private key is drawn in another color so the two are never confused.
export const Key: React.FC<{ size?: number; glow?: number; color?: string }> = ({
  size = 110,
  glow = 0,
  color = COLORS.accent,
}) => (
  <svg
    width={size}
    height={size * 0.5}
    viewBox="0 0 120 60"
    style={{
      filter: glow ? `drop-shadow(0 0 ${18 * glow}px ${COLORS.accent})` : "",
    }}
  >
    <circle
      cx={24}
      cy={30}
      r={18}
      fill="none"
      stroke={color}
      strokeWidth={10}
    />
    <path
      d="M42 30 H112 M92 30 V46 M106 30 V42"
      stroke={color}
      strokeWidth={10}
      strokeLinecap="round"
    />
  </svg>
);

// Half of the ingredients (a TLS 1.3 key share). Anyone may see it: one half
// from the way plus nothing secret does not make the key.
export const HalfShare: React.FC<{ right?: boolean }> = ({ right = false }) => (
  <div style={{ padding: "12px 24px", borderRadius: right ? "8px 40px 40px 8px" : "40px 8px 8px 40px", backgroundColor: BRAND.paper, border: `4px dashed ${BRAND.slate}`, boxShadow: "0 8px 20px rgba(0,0,0,0.3)", fontFamily: FONTS.body, fontWeight: 700, fontSize: 36, color: BRAND.navy, whiteSpace: "nowrap" }}>
    半份材料
  </div>
);

// A certificate: it vouches for one domain, nothing more. `ok` 0..1 stamps it.
export const Certificate: React.FC<{ name: string; ok?: number }> = ({ name, ok = 0 }) => (
  <div style={{ position: "relative", padding: "14px 30px 18px", borderRadius: 14, backgroundColor: BRAND.paper, color: BRAND.navy, boxShadow: "0 10px 30px rgba(0,0,0,0.35)", whiteSpace: "nowrap" }}>
    <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 28, color: BRAND.slate }}>證件（憑證）</div>
    <div style={{ marginTop: 4, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 40 }}>{name}</div>
    <svg width={70} height={70} viewBox="0 0 70 70" style={{ position: "absolute", right: -30, top: -30, transform: `scale(${ok})` }}>
      <circle cx={35} cy={35} r={32} fill={COLORS.accent} />
      <path d="M20 36 l11 11 l20 -24" fill="none" stroke={COLORS.onAccent} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
);

// The settings icon Chrome shows where the lock used to be.
export const TuneIcon: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 56 56" fill="none" stroke={COLORS.fg} strokeWidth={6} strokeLinecap="round">
    <path d="M6 17 H28 M48 17 H50 M6 39 H8 M28 39 H50" />
    <circle cx={38} cy={17} r={8} />
    <circle cx={18} cy={39} r={8} />
  </svg>
);

export const Cross: React.FC<{ size?: number; color?: string }> = ({
  size = 60,
  color = COLORS.fg,
}) => (
  <svg width={size} height={size} viewBox="0 0 60 60">
    <path
      d="M12 12 L48 48 M48 12 L12 48"
      stroke={color}
      strokeWidth={9}
      strokeLinecap="round"
    />
  </svg>
);
