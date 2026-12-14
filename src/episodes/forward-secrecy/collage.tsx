// Collage kit for EP01: watercolor background plates + cut-out sprites from
// the character and props sheets. Every shot builds from these pieces so the
// characters look the same everywhere.
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../../brand/tokens";
import { clamp, lerp, ramp, useSec } from "./ui";

const OLD = new Set([
  "box", "boat", "candle", "fg-desk", "jar-empty", "jar-orange-sealed", "jar-yellow", "key-copper", "key-iron",
  "padlock-closed", "padlock-open", "parchment", "raven-front", "raven-side", "raven-writing", "seal",
]);

// Sprite file by name, e.g. "lc-key" or "raven-front".
export const S = (name: string) =>
  staticFile(OLD.has(name) ? `ep01/collage/${name}.png` : `ep01/c2/${name}.png`);

export const BG = {
  bay: staticFile("ep01/c2/bg1-bay.jpg"),
  cellar: staticFile("ep01/collage/bg-cellar.jpg"),
  east: staticFile("ep01/c2/bg3-east.jpg"),
  west: staticFile("ep01/c2/bg4-west.jpg"),
  vault: staticFile("ep01/c2/bg5-vault.jpg"),
  wall: staticFile("ep01/c2/bg6-wall.jpg"),
  sea: staticFile("ep01/c2/bg7-sea.jpg"),
  board: staticFile("ep01/c2/bg8-board.jpg"),
};

// Grades for sprites drawn in daylight, so they sit in each plate's light.
export const G = {
  day: "none",
  lamp: "brightness(0.86) saturate(0.95) sepia(0.12)",
  night: "brightness(0.7) saturate(0.85) sepia(0.12)",
  dusk: "brightness(0.92) sepia(0.28) saturate(1.05)",
  rain: "brightness(0.58) saturate(0.7) hue-rotate(-6deg)",
  dawn: "brightness(0.8) saturate(0.8) hue-rotate(-4deg)",
};

export const Sprite: React.FC<{
  n: string;
  x: number; // centre x
  y: number; // bottom y
  h: number;
  r?: number;
  o?: number;
  flip?: boolean;
  flat?: boolean;
  shadow?: boolean;
  f?: string;
  extra?: string;
}> = ({ n, x, y, h, r = 0, o = 1, flip = false, flat = false, shadow = true, f = G.lamp, extra = "" }) => (
  <>
    {shadow && h > 60 && (
      <div
        style={{
          position: "absolute",
          left: x - h * 0.38,
          top: y - h * 0.05,
          width: h * 0.76,
          height: h * 0.1,
          borderRadius: "50%",
          background: "rgba(8,6,4,0.5)",
          filter: "blur(10px)",
          opacity: o,
        }}
      />
    )}
    <Img
      src={S(n)}
      style={{
        position: "absolute",
        height: Math.max(1, h),
        left: x,
        top: y - h,
        transform: `translateX(-50%) ${flip ? "scaleX(-1) " : ""}${flat ? "scaleY(0.45) " : ""}rotate(${r}deg) ${extra}`,
        transformOrigin: "50% 100%",
        opacity: o,
        filter: f,
      }}
    />
  </>
);

// Background plate with a slow camera move over the shot.
export const Scene: React.FC<{
  bg: string;
  dur: number;
  z?: [number, number];
  at?: [number, number]; // zoom origin
  pan?: [number, number, number, number]; // dx0, dy0, dx1, dy1
  grade?: string;
  flipBg?: boolean;
  children?: React.ReactNode;
}> = ({ bg, dur, z = [1, 1.05], at = [960, 540], pan = [0, 0, 0, 0], grade = "none", flipBg = false, children }) => {
  const t = useSec();
  const k = ramp(t, 0, dur);
  const zoom = lerp(z[0], z[1], k);
  const dx = lerp(pan[0], pan[2], k);
  const dy = lerp(pan[1], pan[3], k);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill
        style={{ transform: `translate(${dx}px, ${dy}px) scale(${zoom})`, transformOrigin: `${at[0]}px ${at[1]}px` }}
      >
        <Img
          src={bg}
          style={{ width: 1920, height: 1080, filter: grade, transform: flipBg ? "scaleX(-1)" : undefined }}
        />
        {children}
      </AbsoluteFill>
      <Vignette />
    </AbsoluteFill>
  );
};

// A time slice of a shot with its own clock (useSec counts from `from`).
export const Phase: React.FC<{ from: number; to: number; fade?: number; children: React.ReactNode }> = ({
  from,
  to,
  fade = 0.35,
  children,
}) => {
  const { fps } = useVideoConfig();
  return (
    <Sequence from={Math.round(from * fps)} durationInFrames={Math.round((to - from) * fps)} layout="none">
      <FadeBox len={to - from} fade={fade}>
        {children}
      </FadeBox>
    </Sequence>
  );
};

const FadeBox: React.FC<{ len: number; fade: number; children: React.ReactNode }> = ({ len, fade, children }) => {
  const t = useSec();
  const o = fade <= 0 ? 1 : Math.min(ramp(t, 0, fade), 1 - ramp(t, len - fade, len));
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

// A clipped window onto a full 1920×1080 composition, for split screens.
export const Panel: React.FC<{ x: number; y?: number; w: number; h?: number; sx?: number; children: React.ReactNode }> = ({
  x,
  y = 0,
  w,
  h = 1080,
  sx = 0,
  children,
}) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: -sx, top: -y, width: 1920, height: 1080 }}>{children}</div>
  </div>
);

export const Divider: React.FC<{ x: number }> = ({ x }) => (
  <div style={{ position: "absolute", left: x - 4, top: 0, width: 8, height: 1080, background: "#F3E6CF", boxShadow: "0 0 18px rgba(0,0,0,0.6)" }} />
);

export const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(5,8,16,0.5) 100%)", pointerEvents: "none" }}
  />
);

export const Glow: React.FC<{ x: number; y: number; r?: number; color?: string; o?: number; flicker?: boolean }> = ({
  x,
  y,
  r = 600,
  color = "255,150,60",
  o = 0.45,
  flicker = true,
}) => {
  const f = useCurrentFrame();
  const k = flicker ? 0.85 + 0.1 * Math.sin(f * 0.9) + 0.05 * Math.sin(f * 2.3) : 1;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${x}px ${y}px, rgba(${color},${o}) 0, rgba(${color},${o * 0.35}) ${r * 0.45}px, rgba(0,0,0,0) ${r}px)`,
        mixBlendMode: "screen",
        opacity: k,
      }}
    />
  );
};

export const Dust: React.FC<{ n?: number }> = ({ n = 16 }) => {
  const t = useSec();
  return (
    <AbsoluteFill>
      {Array.from({ length: n }).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: (i * 211 + t * (6 + (i % 5))) % 1920,
            top: (i * 97 + 1000 - t * (10 + (i % 7) * 2)) % 900,
            width: 4 + (i % 3) * 2,
            height: 4 + (i % 3) * 2,
            borderRadius: "50%",
            background: "rgba(255,214,150,0.5)",
            opacity: 0.3 + 0.3 * Math.sin(t * 2 + i),
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

export const Rain: React.FC = () => {
  const t = useSec();
  return (
    <AbsoluteFill>
      {Array.from({ length: 70 }).map((_, i) => {
        const x = (i * 137) % 2100 - 100;
        const y = ((i * 263 + t * 1500) % 1300) - 150;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - y * 0.12,
              top: y,
              width: 2,
              height: 46,
              background: "rgba(200,220,255,0.35)",
              transform: "rotate(7deg)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// The lighthouse beam: a soft wedge sweeping from (cx, cy).
export const Beam: React.FC<{ cx: number; cy: number; period?: number; o?: number; len?: number }> = ({
  cx,
  cy,
  period = 6,
  o = 0.5,
  len = 2600,
}) => {
  const t = useSec();
  const a = -60 + ((t / period) % 1) * 300;
  return (
    <div
      style={{
        position: "absolute",
        left: cx,
        top: cy - 90,
        width: len,
        height: 180,
        transformOrigin: "0 50%",
        transform: `rotate(${a}deg)`,
        background: `linear-gradient(90deg, rgba(255,230,170,${o}) 0, rgba(255,210,140,${o * 0.4}) 40%, rgba(255,200,120,0) 100%)`,
        clipPath: "polygon(0 46%, 100% 0, 100% 100%, 0 54%)",
        mixBlendMode: "screen",
        filter: "blur(6px)",
      }}
    />
  );
};

export const Ripple: React.FC<{ x: number; y: number; at: number; color?: string; dur?: number }> = ({
  x,
  y,
  at,
  color = "255,120,30",
  dur = 2.2,
}) => {
  const t = useSec();
  const k = ramp(t, at, at + dur);
  if (t < at) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x - 260 * k,
        top: y - 60 * k,
        width: 520 * k,
        height: 120 * k,
        borderRadius: "50%",
        background: `radial-gradient(ellipse, rgba(${color},0.7) 0, rgba(${color},0.25) 55%, rgba(${color},0) 72%)`,
        opacity: 1 - k,
        mixBlendMode: "screen",
      }}
    />
  );
};

// Paper tag with handwritten-ish text (drawer labels, notices).
export const Tag: React.FC<{ x: number; y: number; text: string; size?: number; o?: number; r?: number; dark?: boolean }> = ({
  x,
  y,
  text,
  size = 34,
  o = 1,
  r = 0,
  dark = false,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `translate(-50%, -50%) rotate(${r}deg)`,
      padding: `${size * 0.18}px ${size * 0.4}px`,
      background: dark ? "rgba(14,28,44,0.85)" : "#EFE2C4",
      color: dark ? COLORS.fg : "#3A2A1A",
      border: dark ? `1px solid ${COLORS.border}` : "2px solid #B89B6A",
      borderRadius: 6,
      fontFamily: FONTS.body,
      fontWeight: 700,
      fontSize: size,
      whiteSpace: "nowrap",
      opacity: o,
      boxShadow: "0 4px 10px rgba(0,0,0,0.35)",
    }}
  >
    {text}
  </div>
);

// Chapter title: 「二、老秤的鐵鑰」 top-left, plus an optional corner note.
export const Chapter: React.FC<{ text: string; note?: string; hold?: number }> = ({ text, note, hold = 4.5 }) => {
  const t = useSec();
  const o = Math.min(ramp(t, 0.3, 0.9), 1 - ramp(t, hold, hold + 0.6));
  return (
    <div style={{ position: "absolute", left: 90, top: 70, opacity: o }}>
      <div
        style={{
          fontFamily: FONTS.display,
          fontWeight: 700,
          fontSize: 54,
          color: "#FFF4E2",
          textShadow: "0 3px 14px rgba(0,0,0,0.7)",
          transform: `translateY(${(1 - ramp(t, 0.3, 0.9)) * 14}px)`,
        }}
      >
        {text}
      </div>
      {note && (
        <div style={{ marginTop: 10, fontFamily: FONTS.body, fontSize: 30, color: COLORS.accent, textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
          {note}
        </div>
      )}
    </div>
  );
};

// On-screen caption (字卡) above the subtitle band.
export const Chip: React.FC<{ text: string; at?: number; until?: number; y?: number }> = ({ text, at = 0.5, until = 99, y = 150 }) => {
  const t = useSec();
  const o = Math.min(ramp(t, at, at + 0.4), 1 - ramp(t, until, until + 0.4));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: o }}>
      <div
        style={{
          fontFamily: FONTS.display,
          fontWeight: 700,
          fontSize: 56,
          color: "#FFF4E2",
          padding: "10px 34px",
          borderRadius: 12,
          background: "rgba(14,28,44,0.7)",
          borderBottom: `4px solid ${COLORS.accent}`,
          transform: `scale(${0.9 + 0.1 * ramp(t, at, at + 0.4)})`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

// A speech/thought mark that pops above a character.
export const Mark: React.FC<{ x: number; y: number; text: string; at: number; size?: number }> = ({ x, y, text, at, size = 90 }) => {
  const t = useSec();
  const k = interpolate(t, [at, at + 0.25, at + 0.4], [0, 1.2, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${k})`,
        fontFamily: FONTS.display,
        fontWeight: 700,
        fontSize: size,
        color: "#FFE2B8",
        textShadow: "0 4px 12px rgba(0,0,0,0.7)",
      }}
    >
      {text}
    </div>
  );
};

// Pop scale for things appearing at `at` seconds.
export const pop = (t: number, at: number) => interpolate(t, [at, at + 0.2, at + 0.35], [0, 1.15, 1], clamp);
export const fadeIn = (t: number, at: number, len = 0.4) => ramp(t, at, at + len);
