// Layout pieces for a 1920×1080 episode: subtitles, on-screen captions,
// scene tags, tech cards and a terminal. Brand colors and fonts only.
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, FONTS } from "../../brand/tokens";
import { PALETTE } from "./art";

export const W = 1920;
export const H = 1080;

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

// Seconds since the shot started.
export const useSec = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

// 0 → 1 between two times (seconds), eased.
export const ramp = (
  t: number,
  from: number,
  to: number,
  ease: (n: number) => number = Easing.inOut(Easing.cubic),
) => interpolate(t, [from, to], [0, 1], { ...clamp, easing: ease });

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const usePop = (atSec: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: frame - atSec * fps,
    fps,
    config: { damping: 13, stiffness: 160 },
  });
};

// A full-frame SVG canvas: shots draw art in 1920×1080 coordinates.
export const Stage: React.FC<{
  children: React.ReactNode;
  bg?: string;
  camera?: { x?: number; y?: number; zoom?: number };
}> = ({ children, bg = PALETTE.night, camera }) => {
  const zoom = camera?.zoom ?? 1;
  const cx = camera?.x ?? W / 2;
  const cy = camera?.y ?? H / 2;
  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
        <g
          transform={`translate(${W / 2} ${H / 2}) scale(${zoom}) translate(${-cx} ${-cy})`}
        >
          {children}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// Narration, shown as subtitles until the voice-over is recorded.
export const Subtitle: React.FC<{ text: string; duration: number }> = ({
  text,
  duration,
}) => {
  const frame = useCurrentFrame();
  const o = Math.min(
    interpolate(frame, [4, 12], [0, 1], clamp),
    interpolate(frame, [duration - 8, duration], [1, 0], clamp),
  );
  return (
    <div
      style={{
        position: "absolute",
        left: 160,
        right: 160,
        bottom: 64,
        display: "flex",
        justifyContent: "center",
        opacity: o,
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(14, 28, 44, 0.82)",
          border: `1px solid ${COLORS.border}`,
          borderRadius: 14,
          padding: "16px 32px",
          fontFamily: FONTS.body,
          fontWeight: 500,
          fontSize: 38,
          lineHeight: 1.45,
          color: COLORS.fg,
          textAlign: "center",
          maxWidth: 1500,
        }}
      >
        {text}
      </div>
    </div>
  );
};

// "// LABEL" in mono caps.
export const MonoLabel: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ children, size = 24, color = COLORS.accent, style }) => (
  <div
    style={{
      fontFamily: FONTS.mono,
      fontWeight: 700,
      fontSize: size,
      letterSpacing: size * 0.22,
      textTransform: "uppercase",
      color,
      ...style,
    }}
  >
    {children}
  </div>
);

// On-screen caption (字卡). `pos` picks a corner or the centre.
export const Caption: React.FC<{
  text: string;
  pos?: "tl" | "tr" | "center" | "top";
  at?: number;
  size?: number;
  mono?: boolean;
}> = ({ text, pos = "tl", at = 0.3, size = 54, mono = false }) => {
  const t = useSec();
  const k = ramp(t, at, at + 0.5, Easing.out(Easing.cubic));
  const place: React.CSSProperties =
    pos === "tl"
      ? { top: 70, left: 90 }
      : pos === "tr"
        ? { top: 70, right: 90, textAlign: "right" }
        : pos === "top"
          ? { top: 90, left: 0, right: 0, textAlign: "center" }
          : { top: 0, bottom: 0, left: 0, right: 0, display: "flex", alignItems: "center", justifyContent: "center" };
  return (
    <div
      style={{
        position: "absolute",
        ...place,
        opacity: k,
        transform: `translateY(${(1 - k) * 16}px)`,
      }}
    >
      <div
        style={{
          display: "inline-block",
          fontFamily: mono ? FONTS.mono : FONTS.display,
          fontWeight: 700,
          fontSize: size,
          color: COLORS.fg,
          backgroundColor: "rgba(14, 28, 44, 0.75)",
          borderLeft: `8px solid ${COLORS.accent}`,
          padding: "10px 26px",
          borderRadius: 6,
        }}
      >
        {text}
      </div>
    </div>
  );
};

// Small part label for the fable's four parts, e.g. "2A · 老秤的鐵鑰".
export const PartLabel: React.FC<{ code: string; title: string }> = ({
  code,
  title,
}) => {
  const t = useSec();
  const k = ramp(t, 0.1, 0.6);
  return (
    <div
      style={{
        position: "absolute",
        top: 70,
        left: 90,
        display: "flex",
        alignItems: "center",
        gap: 18,
        opacity: k,
      }}
    >
      <MonoLabel size={22}>{code}</MonoLabel>
      <div
        style={{
          fontFamily: FONTS.body,
          fontWeight: 700,
          fontSize: 40,
          color: COLORS.fg,
        }}
      >
        {title}
      </div>
    </div>
  );
};

// Navy surface card used by the tech scenes.
export const Card: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  highlight?: boolean;
}> = ({ children, style, highlight }) => (
  <div
    style={{
      backgroundColor: COLORS.surface,
      border: `2px solid ${highlight ? COLORS.accent : COLORS.border}`,
      borderRadius: 22,
      padding: "34px 40px",
      color: COLORS.fg,
      fontFamily: FONTS.body,
      ...style,
    }}
  >
    {children}
  </div>
);

// "SCENE 03 / 06 · Ask why" tag in the top-left of the tech scenes.
export const SceneTag: React.FC<{ n: number; label: string }> = ({
  n,
  label,
}) => (
  <div style={{ position: "absolute", top: 64, left: 90 }}>
    <MonoLabel size={22} color={COLORS.muted}>
      Scene {String(n).padStart(2, "0")} / 06 · <span style={{ color: COLORS.accent }}>{label}</span>
    </MonoLabel>
  </div>
);

// Types lines into a terminal window; lines in `glow` light up in orange.
export const Terminal: React.FC<{
  command: string;
  output: string[];
  glow: string[];
  typeFrom?: number;
  charsPerSec?: number;
}> = ({ command, output, glow, typeFrom = 0.4, charsPerSec = 22 }) => {
  const t = useSec();
  const typed = Math.floor(Math.max(0, t - typeFrom) * charsPerSec);
  const cmdDone = typeFrom + command.length / charsPerSec;
  const outShown = Math.floor(Math.max(0, t - cmdDone - 0.4) * 8);
  const glowK = ramp(t, cmdDone + 0.4 + output.length / 8 + 0.3, cmdDone + 1.6 + output.length / 8);
  return (
    <div
      style={{
        width: 1360,
        borderRadius: 18,
        overflow: "hidden",
        border: `2px solid ${COLORS.border}`,
        backgroundColor: "#0A1520",
        fontFamily: FONTS.mono,
        fontSize: 30,
        lineHeight: 1.6,
      }}
    >
      <div style={{ display: "flex", gap: 12, padding: "16px 22px", backgroundColor: COLORS.bg2 }}>
        {["#E5484D", "#F5C877", "#3DB37A"].map((c) => (
          <div key={c} style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: c }} />
        ))}
      </div>
      <div style={{ padding: "26px 34px", minHeight: 420 }}>
        <div style={{ color: COLORS.fg }}>
          <span style={{ color: COLORS.accent }}>$ </span>
          {command.slice(0, typed)}
          {t < cmdDone + 0.3 && Math.floor(t * 2) % 2 === 0 && <span>▍</span>}
        </div>
        {output.slice(0, outShown).map((line) => {
          const hot = glow.includes(line);
          return (
            <div
              key={line}
              style={{
                color: hot ? COLORS.fg : COLORS.muted,
                backgroundColor: hot ? `rgba(255,106,0,${0.22 * glowK})` : "transparent",
                boxShadow: hot ? `inset 6px 0 0 rgba(255,106,0,${glowK})` : "none",
                paddingLeft: 14,
              }}
            >
              {line}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// A prop picture fading into a technical term (道具 → 名詞).
export const PropMorph: React.FC<{
  prop: React.ReactNode;
  term: string;
  sub?: string;
  at: number;
  reverse?: boolean;
  style?: React.CSSProperties;
}> = ({ prop, term, sub, at, reverse = false, style }) => {
  const t = useSec();
  const k0 = ramp(t, at, at + 0.7);
  const k = reverse ? 1 - k0 : k0;
  return (
    <div style={{ position: "relative", width: 360, height: 300, ...style }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: 1 - k,
          transform: `scale(${1 - 0.2 * k})`,
        }}
      >
        {prop}
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          opacity: k,
          transform: `scale(${0.8 + 0.2 * k})`,
          textAlign: "center",
        }}
      >
        <div style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 38, color: COLORS.fg }}>
          {term}
        </div>
        {sub && (
          <div style={{ marginTop: 10, fontFamily: FONTS.body, fontSize: 28, color: COLORS.muted }}>
            {sub}
          </div>
        )}
      </div>
    </div>
  );
};

// Wraps a bit of SVG art so it can sit in HTML layout.
export const Art: React.FC<{
  w: number;
  h: number;
  vb: string;
  children: React.ReactNode;
}> = ({ w, h, vb, children }) => (
  <svg width={w} height={h} viewBox={vb}>
    {children}
  </svg>
);
