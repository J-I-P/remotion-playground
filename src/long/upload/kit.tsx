// Shared parts of the landscape film. Layout is in px for 1920×1080: chapter
// line at the top, the stage between y 130 and 900, subtitles and the hero at
// the bottom. All times are frames.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Logo } from "../../brand/Logo";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { fade, kf, pop, prog } from "../../story/anim";
import { BAR } from "../opener";
import { cues, FILM_AT, lineAt, type Section, sections, total } from "./script";

export const W = 1920;
export const H = 1080;
export const ORANGE = COLORS.accent;
export const BLUE = BRAND.slateLight;

export const ems = (s: string) => [...s].reduce((n, c) => n + (c.charCodeAt(0) < 256 ? 0.58 : 1), 0);

// Where we are inside a chapter: `on(3)` is the frame its third line starts.
export const useChapter = (id: string) => {
  const f = useCurrentFrame(); // inside the chapter's own Sequence
  const s = sections.find((x) => x.id === id) as Section;
  const line = (n: number) => {
    const c = s.at[`${id}-${String(n).padStart(2, "0")}`];
    if (!c) throw new Error(`${id} has no line ${n}`);
    return c;
  };
  const on = (n: number, share = 0) => {
    const c = line(n);
    return c.from - s.from + share * (c.to - c.from);
  };
  // Frame where subtitle k (from 0) of line n starts.
  const part = (n: number, k: number) => cues.filter((c) => c.id === line(n).id)[k].from - s.from;
  return { f, on, part, off: (n: number) => line(n).to - s.from, len: s.to - s.from };
};

// Shows its children between two frames, with a short fade at both ends.
export const Show: React.FC<{ f: number; a: number; b?: number; children: React.ReactNode }> = ({ f, a, b = Infinity, children }) => {
  if (f < a || f >= b) return null;
  const o = Math.min(fade(f, a, a + 10), b === Infinity ? 1 : 1 - fade(f, b - 10, b));
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

export const T: React.FC<{
  x: number;
  y: number;
  size?: number;
  color?: string;
  mono?: boolean;
  bold?: boolean;
  align?: "left" | "center" | "right";
  width?: number;
  opacity?: number;
  children: React.ReactNode;
}> = ({ x, y, size = 36, color = COLORS.fg, mono = false, bold = true, align = "left", width, opacity = 1, children }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width,
      transform: width ? undefined : align === "center" ? "translateX(-50%)" : align === "right" ? "translateX(-100%)" : undefined,
      textAlign: align,
      fontFamily: mono ? FONTS.mono : FONTS.body,
      fontWeight: bold ? 700 : 400,
      fontSize: size,
      lineHeight: 1.45,
      color,
      opacity,
      whiteSpace: width ? "pre-line" : "pre",
    }}
  >
    {children}
  </div>
);

export const Box: React.FC<{ x: number; y: number; w: number; h: number; hot?: boolean; fill?: string; dashed?: boolean; r?: number; opacity?: number; children?: React.ReactNode }> = ({
  x, y, w, h, hot = false, fill = COLORS.surface, dashed = false, r = 18, opacity = 1, children,
}) => (
  <div
    style={{
      position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", borderRadius: r, backgroundColor: fill, opacity,
      border: `3px ${dashed ? "dashed" : "solid"} ${hot ? ORANGE : dashed ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.18)"}`,
    }}
  >
    {children}
  </div>
);

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);

// A big number with a small line under it.
export const Stat: React.FC<{ x: number; y: number; value: string; note: string; hot?: boolean; size?: number; opacity?: number }> = ({ x, y, value, note, hot = false, size = 92, opacity = 1 }) => (
  <>
    <T x={x} y={y} size={size} mono align="center" color={hot ? ORANGE : COLORS.fg} opacity={opacity}>{value}</T>
    <T x={x} y={y + size * 1.4} size={32} bold={false} align="center" color={BLUE} opacity={opacity}>{note}</T>
  </>
);

// ---- plot ----
export type Series = { pts: [number, number][]; color: string; width?: number; step?: boolean; to?: number }; // to: draw up to this x
export type Frame = { x: number; y: number; w: number; h: number; xr: [number, number]; yr: [number, number] };
export const px = (p: Frame, x: number) => p.x + ((x - p.xr[0]) / (p.xr[1] - p.xr[0])) * p.w;
export const py = (p: Frame, y: number) => p.y + p.h - ((y - p.yr[0]) / (p.yr[1] - p.yr[0])) * p.h;
export const Plot: React.FC<{ frame: Frame; xt: number[]; yt: number[]; xl: string; yl: string; series: Series[]; xf?: (v: number) => string; children?: React.ReactNode }> = ({
  frame: p, xt, yt, xl, yl, series, xf = String, children,
}) => (
  <>
    <Svg>
      {yt.map((v) => (
        <line key={`y${v}`} x1={p.x} x2={p.x + p.w} y1={py(p, v)} y2={py(p, v)} stroke="rgba(255,255,255,0.12)" strokeWidth={2} />
      ))}
      <line x1={p.x} x2={p.x + p.w} y1={p.y + p.h} y2={p.y + p.h} stroke={BLUE} strokeWidth={3} />
      {children}
      {series.map((s, i) => {
        const pts = s.to === undefined ? s.pts : s.pts.filter(([x]) => x <= (s.to as number));
        return (
          <polyline
            key={i}
            points={pts.map(([x, y]) => `${px(p, x).toFixed(1)},${py(p, y).toFixed(1)}`).join(" ")}
            fill="none" stroke={s.color} strokeWidth={s.width ?? 6} strokeLinejoin="round" strokeLinecap="round"
          />
        );
      })}
    </Svg>
    {xt.map((v) => (
      <T key={v} x={px(p, v)} y={p.y + p.h + 10} size={28} mono align="center" color={BLUE}>{xf(v)}</T>
    ))}
    {yt.map((v) => (
      <T key={v} x={p.x - 18} y={py(p, v) - 20} size={28} mono align="right" color={BLUE}>{String(v)}</T>
    ))}
    <T x={p.x + p.w} y={p.y + p.h + 48} size={28} bold={false} align="right" color={BLUE}>{xl}</T>
    <T x={p.x - 60} y={p.y - 62} size={28} bold={false} color={BLUE}>{yl}</T>
  </>
);

export const Legend: React.FC<{ x: number; y: number; items: [string, string][] }> = ({ x, y, items }) => (
  <div style={{ position: "absolute", left: x, top: y, display: "flex", gap: 48 }}>
    {items.map(([color, text]) => (
      <div key={text} style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONTS.body, fontWeight: 700, fontSize: 32, color: COLORS.fg }}>
        <div style={{ width: 44, height: 8, borderRadius: 4, backgroundColor: color }} />
        {text}
      </div>
    ))}
  </div>
);

export const Source: React.FC<{ children: string }> = ({ children }) => (
  <T x={1840} y={872} size={24} bold={false} align="right" color={BLUE}>{children}</T>
);

// ---- the frame around every chapter ----
export const ChapterHead: React.FC<{ n: number; title: string }> = ({ n, title }) => {
  const f = useCurrentFrame();
  const o = Math.min(fade(f, 0, 8), 1 - fade(f, 30, 40));
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <T x={960} y={360} size={44} mono align="center" color={ORANGE}>{`// ${String(n).padStart(2, "0")}`}</T>
      <div style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 116, color: COLORS.fg, transform: `translateY(${(1 - pop(f, 2)) * 40}px)` }}>{title}</div>
    </AbsoluteFill>
  );
};

export const Chrome: React.FC = () => {
  const f = useCurrentFrame();
  const now = sections.findIndex((s) => f >= s.from && f < s.to);
  const cue = cues.find((c) => f >= c.from && f < c.to + 6 && !(f >= c.to && cues.some((d) => d.from <= f && d.from > c.from)));
  const last = cues[cues.length - 1];
  const out = 1 - fade(f, total - 20, total);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      {f >= FILM_AT && (
        <>
          <div style={{ position: "absolute", left: 80, top: 44 }}>
            <Logo variant="horizontal" height={50} />
          </div>
          <div style={{ position: "absolute", right: 1920 - BAR.right, top: BAR.y, display: "flex", gap: BAR.gap }}>
            {sections.map((s) => (
              <div key={s.id} style={{ width: (BAR.w * (s.to - s.from)) / total, height: BAR.h, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.16)", overflow: "hidden" }}>
                <div style={{ width: `${100 * fade(f, s.from, s.to)}%`, height: "100%", backgroundColor: ORANGE }} />
              </div>
            ))}
          </div>
          {now > 0 && f > sections[now].from + 50 && <T x={1840} y={80} size={28} align="right" color={BLUE}>{sections[now].title}</T>}
        </>
      )}
      {cue && cue !== last && ( // the last line is the closing card itself
        <div
          style={{
            position: "absolute", left: 240, width: 1440, top: 940, textAlign: "center", fontFamily: FONTS.body, fontWeight: 700,
            fontSize: Math.min(46, 1420 / ems(cue.text)), lineHeight: "80px", color: COLORS.fg, whiteSpace: "nowrap",
          }}
        >
          {cue.text}
        </div>
      )}
    </AbsoluteFill>
  );
};

// A word the film needs, named large the moment it is said.
export const Word: React.FC<{ f: number; at: number; until?: number; word: string; means: string; y?: number }> = ({ f, at, until = Infinity, word, means, y = 170 }) => {
  if (f < at || f >= until) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: Math.min(1, until === Infinity ? 1 : 1 - fade(f, until - 8, until)), transform: `scale(${pop(f, at)})` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 36, padding: "18px 48px", borderRadius: 28, backgroundColor: COLORS.surface, border: `4px solid ${ORANGE}`, whiteSpace: "nowrap", fontFamily: FONTS.body, fontWeight: 700 }}>
        <span style={{ fontSize: 84, lineHeight: 1.3, color: ORANGE }}>{word}</span>
        <span style={{ fontSize: 42, color: COLORS.fg }}>{means}</span>
      </div>
    </div>
  );
};

// The word the film is using now, kept at the top so nobody has to remember it.
// [line it starts on, line it ends on, word, meaning]
const TERMS: [string, string, string, string][] = [
  ["cause-03", "cause-05", "封包", "資料切成的一小塊"],
  ["cause-07", "cause-22", "單程時間", "封包走一趟要多久"],
  ["why-04", "why-09", "緩衝區", "路口讓封包等的地方"],
  ["why-11", "why-13", "壅塞控制", "邊試邊調整要送多快"],
  ["why-15", "why-15", "緩衝區", "路口讓封包等的地方"],
  ["why-18", "why-21", "單程時間", "封包走一趟要多久"],
  ["tricks-02", "tricks-06", "單程時間", "封包走一趟要多久"],
  ["tricks-09", "tricks-19", "單程時間", "封包走一趟要多久"],
  ["yield-16", "yield-16", "單程時間", "封包走一趟要多久"],
];
export const TermTag: React.FC<{ f: number }> = ({ f }) => {
  const t = TERMS.map(([a, b, word, means]) => ({ from: lineAt(a).from, to: lineAt(b).to, word, means })).find((x) => f >= x.from && f < x.to);
  if (!t) return null;
  return (
    <div style={{ position: "absolute", left: 380, top: 44, opacity: Math.min(fade(f, t.from, t.from + 8), 1 - fade(f, t.to - 8, t.to)) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, height: 50, padding: "0 20px", borderRadius: 25, backgroundColor: COLORS.surface, whiteSpace: "nowrap", fontFamily: FONTS.body, fontSize: 28, fontWeight: 700 }}>
        <span style={{ color: ORANGE }}>{t.word}</span>
        <span style={{ color: BLUE }}>{t.means}</span>
      </div>
    </div>
  );
};

export { fade, kf, pop, prog };
