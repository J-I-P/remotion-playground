// The cast of the story Shorts: the hero (curiosity dot), slate bystanders,
// the shop, and At, a wrapper that places anything by its middle point.
import "@fontsource/noto-sans-jp/400.css";
import { BRAND, COLORS, FONTS } from "../brand/tokens";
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
  tag?: string; // small chip on the dot, e.g. which part of a name it owns
  tone?: string; // dot color, defaults to slate
}> = ({ x, y, face, label, faceX = 0, scale = 1, tag, tone = BRAND.slateLight }) => (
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
        backgroundColor: tone,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {tag && (
        <div
          style={{
            padding: "2px 10px",
            borderRadius: 8,
            backgroundColor: BRAND.navy,
            color: BRAND.paper,
            fontFamily: FONTS.mono,
            fontWeight: 700,
            fontSize: 22,
            whiteSpace: "nowrap",
          }}
        >
          {tag}
        </div>
      )}
    </div>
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
// `plate` is its house number (IP address), shown under the name.
export const Shop: React.FC<{
  x: number;
  y: number;
  name: string;
  plate?: string;
  plateGlow?: number; // 0..1
  hop?: number; // 0..1 lifts the shop (moving house)
}> = ({ x, y, name, plate, plateGlow = 0, hop = 0 }) => (
  <div
    style={{
      position: "absolute",
      left: x - 170,
      top: y - 80 - hop * 50,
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
        flexDirection: "column",
        gap: 6,
      }}
    >
      {name}
      {plate && (
        <div
          style={{
            padding: "2px 12px",
            borderRadius: 8,
            backgroundColor: COLORS.accent,
            color: COLORS.onAccent,
            fontSize: 22,
            boxShadow: plateGlow ? `0 0 ${30 * plateGlow}px ${COLORS.accent}` : "none",
            transform: `scale(${1 + 0.15 * plateGlow})`,
          }}
        >
          {plate}
        </div>
      )}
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
