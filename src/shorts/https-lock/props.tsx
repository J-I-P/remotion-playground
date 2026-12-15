// Story props for the HTTPS-lock Short: characters, letters, locks, keys.
// Everything is drawn flat in brand colors: the hero is the only orange
// character, bystanders are slate, paper items use the brand paper tone.
import "@fontsource/noto-sans-jp/400.css";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";

export const KAOMOJI_FONT = "'Noto Sans JP', 'Noto Sans TC', sans-serif";

// The brand mascot: the curiosity dot from the boot intro, with a kaomoji
// face floating above it (same construction as YPinLabBoot's Mascot).
export const Hero: React.FC<{
  x: number;
  y: number;
  face: string;
  size?: number;
  squash?: number; // 0 = round, >0 squashed (landing / surprise)
  tilt?: number;
  opacity?: number;
}> = ({ x, y, face, size = 110, squash = 0, tilt = 0, opacity = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: x - 200,
      top: y - size / 2 - 96,
      width: 400,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 22,
      opacity,
    }}
  >
    <div
      style={{
        fontFamily: KAOMOJI_FONT,
        fontSize: 54,
        lineHeight: 1,
        height: 74,
        display: "flex",
        alignItems: "center",
        color: COLORS.fg,
        whiteSpace: "pre",
        transform: `rotate(${tilt}deg)`,
      }}
    >
      {face}
    </div>
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: COLORS.accent,
        transform: `scale(${1 + squash * 0.25}, ${1 - squash * 0.25})`,
        transformOrigin: "50% 100%",
        boxShadow: `0 0 90px ${COLORS.accent}40`,
      }}
    />
  </div>
);

// Someone the message passes on its way: slate dot + face + where they are.
export const Bystander: React.FC<{
  x: number;
  y: number;
  face: string;
  label: string;
  faceX?: number;
  scale?: number;
}> = ({ x, y, face, label, faceX = 0, scale = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: x - 150,
      top: y - 110,
      width: 300,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      transform: `scale(${scale})`,
      transformOrigin: "50% 70%",
    }}
  >
    <div
      style={{
        fontFamily: KAOMOJI_FONT,
        fontSize: 38,
        height: 56,
        lineHeight: 1,
        display: "flex",
        alignItems: "center",
        color: COLORS.fg,
        whiteSpace: "pre",
        transform: `translateX(${faceX}px)`,
      }}
    >
      {face}
    </div>
    <div
      style={{
        marginTop: 10,
        width: 76,
        height: 76,
        borderRadius: "50%",
        backgroundColor: BRAND.slateLight,
      }}
    />
    <div
      style={{
        marginTop: 12,
        fontFamily: FONTS.body,
        fontWeight: 500,
        fontSize: 26,
        color: COLORS.muted,
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </div>
  </div>
);

// The website the hero is talking to.
export const Shop: React.FC<{ x: number; y: number; name: string }> = ({
  x,
  y,
  name,
}) => (
  <div
    style={{
      position: "absolute",
      left: x - 170,
      top: y - 80,
      width: 340,
      height: 160,
    }}
  >
    {/* awning */}
    <div style={{ display: "flex", height: 34 }}>
      {Array.from({ length: 6 }, (_, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            backgroundColor: i % 2 ? COLORS.surface : "rgba(255,255,255,0.85)",
            borderBottomLeftRadius: 17,
            borderBottomRightRadius: 17,
          }}
        />
      ))}
    </div>
    <div
      style={{
        height: 126,
        border: `3px solid rgba(255,255,255,0.6)`,
        borderTop: "none",
        borderRadius: "0 0 14px 14px",
        backgroundColor: COLORS.surface,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONTS.mono,
        fontWeight: 700,
        fontSize: 30,
        color: COLORS.fg,
      }}
    >
      {name}
    </div>
  </div>
);

// Centered wrapper so props can be placed by their middle point.
export const At: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  opacity?: number;
  children: React.ReactNode;
}> = ({ x, y, scale = 1, rotate = 0, opacity = 1, children }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `translate(-50%, -50%) scale(${scale}) rotate(${rotate}deg)`,
      opacity,
    }}
  >
    {children}
  </div>
);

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

// The session key: the one orange object besides the hero.
export const Key: React.FC<{ size?: number; glow?: number }> = ({
  size = 110,
  glow = 0,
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
      stroke={COLORS.accent}
      strokeWidth={10}
    />
    <path
      d="M42 30 H112 M92 30 V46 M106 30 V42"
      stroke={COLORS.accent}
      strokeWidth={10}
      strokeLinecap="round"
    />
  </svg>
);

// A plain box the key travels in.
export const Box: React.FC = () => (
  <div
    style={{
      width: 170,
      height: 130,
      borderRadius: 14,
      backgroundColor: COLORS.surface,
      border: "4px solid rgba(255,255,255,0.75)",
      boxSizing: "border-box",
    }}
  />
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
