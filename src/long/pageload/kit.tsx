// Parts of PageLoadLong that read its script, and the things it draws again and
// again: the road between home and the website, the stopwatch, letters and bars.
// 1920×1080, 30fps. The stage is between y 130 and 900. All times are frames.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Logo } from "../../brand/Logo";
import { COLORS, FONTS } from "../../brand/tokens";
import { fade, pop, prog } from "../../story/anim";
import { KAOMOJI_FONT } from "../../story/cast";
import { BAR } from "../opener";
import { BLUE, Box, ems, ORANGE, Svg, T } from "../upload/kit";
import { STEPS } from "./measured";
import { cues, FILM_AT, lineAt, sections, total } from "./script";

export { BLUE, Box, ChapterHead, kf, ORANGE, Show, Source, Svg, T, Word } from "../upload/kit";
export { fade, pop, prog };
export const FG = COLORS.fg;
export const TRACK = "rgba(255,255,255,0.1)";

// Where we are inside a chapter: `on(3)` is the frame its third line starts,
// `part(3, 1)` the frame that line's second subtitle starts.
export const useChapter = (id: string) => {
  const f = useCurrentFrame(); // inside the chapter's own Sequence
  const s = sections.find((x) => x.id === id);
  if (!s) throw new Error(`No chapter ${id}`);
  const line = (n: number) => lineAt(`${id}-${String(n).padStart(2, "0")}`);
  const on = (n: number, share = 0) => {
    const c = line(n);
    return c.from - s.from + share * (c.to - c.from);
  };
  const part = (n: number, k: number) => cues.filter((c) => c.id === line(n).id)[k].from - s.from;
  return { f, on, part, off: (n: number) => line(n).to - s.from, len: s.to - s.from };
};

// ---- the road ----
// He walks it from the left machine to the right one and back: one round trip.
export const HOME = 280;
export const SITE = 1640;
export const WAY = { from: 530, to: 1390 }; // where he turns around
export const ROAD_Y = 620;

export const Machine: React.FC<{ x: number; y: number; w?: number; label?: string; hot?: boolean; face?: string; dim?: boolean }> = ({ x, y, w = 270, label, hot = false, face = "", dim = false }) => (
  <div style={{ position: "absolute", inset: 0, opacity: dim ? 0.35 : 1 }}>
    <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.62, width: w, height: w * 0.62, boxSizing: "border-box", borderRadius: 16, border: `6px solid ${hot ? ORANGE : BLUE}`, backgroundColor: COLORS.surface, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: KAOMOJI_FONT, fontSize: w * 0.19, color: FG, whiteSpace: "nowrap" }}>{face}</div>
    <div style={{ position: "absolute", left: x - w * 0.6, top: y + 4, width: w * 1.2, height: 12, borderRadius: 6, backgroundColor: hot ? ORANGE : BLUE }} />
    {label && <T x={x} y={y + 24} size={34} align="center" color={hot ? ORANGE : FG}>{label}</T>}
  </div>
);

export const Lane: React.FC<{ y?: number; dim?: boolean; lit?: number; x1?: number; x2?: number }> = ({ y = ROAD_Y, dim = false, lit = 0, x1 = 470, x2 = 1450 }) => (
  <Svg>
    <path d={`M${x1} ${y + 8} H${x2}`} stroke={dim ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.16)"} strokeWidth={16} strokeLinecap="round" />
    {lit > 0 && <path d={`M${x1} ${y + 8} H${x1 + (x2 - x1) * lit}`} stroke={ORANGE} strokeWidth={16} strokeLinecap="round" />}
  </Svg>
);

export const World: React.FC<{ faces?: [string, string]; labels?: [string, string]; y?: number; children?: React.ReactNode }> = ({ faces = ["(・ω・)", "(・ω・)"], labels = ["你的電腦", "網站"], y = ROAD_Y, children }) => (
  <>
    <Lane y={y} />
    <Machine x={HOME} y={y} label={labels[0]} face={faces[0]} hot />
    <Machine x={SITE} y={y} label={labels[1]} face={faces[1]} />
    {children}
  </>
);

// ---- the stopwatch ----
// The whole load on one line. Each step fills its own piece, and keeps it.
export const Watch: React.FC<{ ms: number; y?: number; max?: number; opacity?: number; rest?: boolean }> = ({ ms, y = 800, max = 266, opacity = 1, rest = false }) => {
  const [x, w] = [220, 1200];
  const at = (v: number) => x + (Math.min(v, max) / max) * w;
  return (
    <div style={{ position: "absolute", inset: 0, opacity }}>
      <div style={{ position: "absolute", left: x, top: y, width: w, height: 56, borderRadius: 12, backgroundColor: TRACK }} />
      {STEPS.map((s, i) => {
        const end = Math.min(ms, s.to);
        const open = ms >= s.from + 1;
        const live = ms > s.from && ms < s.to;
        return (
          <React.Fragment key={s.name}>
            {end > s.from && <div style={{ position: "absolute", left: at(s.from) + 2, top: y, width: at(end) - at(s.from) - 4, height: 56, borderRadius: 10, backgroundColor: live ? ORANGE : i % 2 ? "#7C93AB" : BLUE }} />}
            {(open || rest) && <T x={at((s.from + s.to) / 2)} y={y - 52} size={30} align="center" color={live ? ORANGE : open ? FG : BLUE}>{s.name}</T>}
          </React.Fragment>
        );
      })}
      <T x={1700} y={y - 34} size={76} mono align="right" color={ORANGE}>{String(Math.round(ms))}</T>
      <T x={1714} y={y + 14} size={32} color={BLUE}>毫秒</T>
    </div>
  );
};

// ---- things on the road ----
export const Letter: React.FC<{ x: number; y: number; text?: string; w?: number; color?: string; opacity?: number; turn?: number }> = ({ x, y, text, w = 96, color = FG, opacity = 1, turn = 0 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.33, width: w, height: w * 0.66, opacity, transform: `rotate(${turn}deg)` }}>
    <svg width={w} height={w * 0.66} viewBox="0 0 96 64" style={{ overflow: "visible" }}>
      <rect x={2} y={2} width={92} height={60} rx={8} fill={color} stroke={COLORS.bg} strokeWidth={4} />
      <path d="M6 8 L48 38 L90 8" fill="none" stroke={COLORS.bg} strokeWidth={5} strokeLinejoin="round" />
    </svg>
    {text && <div style={{ position: "absolute", left: "50%", bottom: "118%", transform: "translateX(-50%)", whiteSpace: "nowrap", fontFamily: FONTS.body, fontWeight: 700, fontSize: 36, color }}>{text}</div>}
  </div>
);

// A tag that rides along the road: a half-made key, a receipt.
export const Tag: React.FC<{ x: number; y: number; text: string; hot?: boolean; size?: number; opacity?: number; scale?: number; mono?: boolean }> = ({ x, y, text, hot = false, size = 38, opacity = 1, scale = 1, mono = false }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${scale})`, padding: "8px 26px", borderRadius: 18, backgroundColor: hot ? ORANGE : COLORS.surface, border: `3px solid ${hot ? ORANGE : BLUE}`, color: hot ? COLORS.bg : FG, fontFamily: mono ? FONTS.mono : FONTS.body, fontWeight: 700, fontSize: size, lineHeight: 1.4, whiteSpace: "nowrap", opacity }}>{text}</div>
);

// Speech. `right`: the tail is at the right end.
export const Bubble: React.FC<{ x: number; y: number; text: string; f: number; a: number; b?: number; hot?: boolean; right?: boolean; size?: number }> = ({ x, y, text, f, a, b = Infinity, hot = false, right = false, size = 42 }) =>
  f < a || f >= b ? null : (
    <div style={{ position: "absolute", left: x, top: y, padding: "12px 30px", borderRadius: 30, whiteSpace: "nowrap", fontSize: size, fontWeight: 700, fontFamily: FONTS.body, lineHeight: 1.4, backgroundColor: hot ? ORANGE : FG, color: COLORS.bg, transform: `${right ? "translateX(-100%) " : ""}scale(${pop(f, a)})`, transformOrigin: right ? "100% 100%" : "0% 100%", opacity: b === Infinity ? 1 : 1 - fade(f, b - 6, b) }}>{text}</div>
  );

export const KeyIcon: React.FC<{ x: number; y: number; s?: number; color?: string; opacity?: number }> = ({ x, y, s = 1, color = ORANGE, opacity = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={opacity}>
    <circle cx={-46} cy={0} r={26} />
    <path d="M-20 0 H66 M40 0 V26 M62 0 V22" />
  </g>
);

// A small web page in its window. `show`: how much of it has arrived, 0..1.
export const Page: React.FC<{ x: number; y: number; w: number; h: number; show: number; url?: string; children?: React.ReactNode }> = ({ x, y, w, h, show, url = "page.test", children }) => {
  const rows = [0.26, 0.12, 0.12, 0.12, 0.12];
  let top = 0.08;
  return (
    <Box x={x} y={y} w={w} h={h} r={22} fill="#0A1522">
      <div style={{ position: "absolute", left: 22, right: 22, top: 18, height: 46, borderRadius: 23, backgroundColor: COLORS.surface, color: BLUE, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 26, lineHeight: "46px", paddingLeft: 24 }}>{url}</div>
      <div style={{ position: "absolute", left: 22, right: 22, top: 78, bottom: 20 }}>
        {rows.map((r, i) => {
          const y0 = top;
          top += r + 0.05;
          return <div key={i} style={{ position: "absolute", left: "4%", top: `${y0 * 100}%`, height: `${r * 100}%`, width: i ? `${92 - ((i * 17) % 40)}%` : "92%", borderRadius: 10, backgroundColor: i ? "rgba(157,176,196,0.55)" : ORANGE, opacity: fade(show, i / 5, (i + 1) / 5) }} />;
        })}
      </div>
      {children}
    </Box>
  );
};

// Bars that compare whole loads. Values grow from their own `at`.
export type Bar = { name: string; v: number; at: number; hot?: boolean; note?: string };
export const Bars: React.FC<{ f: number; rows: Bar[]; max: number; y?: number; w?: number; step?: number }> = ({ f, rows, max, y = 300, w = 980, step = 150 }) => (
  <>
    {rows.map((r, i) => {
      const p = prog(f, [r.at, r.at + 26]);
      const len = (w * r.v * p) / max;
      return f < r.at - 4 ? null : (
        <React.Fragment key={r.name}>
          <T x={530} y={y + i * step + 18} size={44} align="right" opacity={fade(f, r.at - 4, r.at + 6)}>{r.name}</T>
          <div style={{ position: "absolute", left: 570, top: y + i * step, width: len, height: 96, borderRadius: 16, backgroundColor: r.hot ? ORANGE : BLUE }} />
          <T x={594 + len} y={y + i * step + 6} size={58} mono color={r.hot ? ORANGE : FG}>{String(Math.round(r.v * p))}</T>
          {r.note && <T x={594 + len + String(r.v).length * 36 + 24} y={y + i * step + 24} size={34} color={BLUE} opacity={fade(f, r.at + 20, r.at + 30)}>{r.note}</T>}
        </React.Fragment>
      );
    })}
  </>
);

// ---- the frame around every chapter ----
export const Chrome: React.FC = () => {
  const f = useCurrentFrame();
  const now = sections.find((s) => f >= s.from && f < s.to);
  const cue = cues.find((c) => f >= c.from && f < c.to + 6 && !(f >= c.to && cues.some((d) => d.from <= f && d.from > c.from)));
  const last = cues[cues.length - 1];
  return (
    <AbsoluteFill style={{ opacity: 1 - fade(f, total - 20, total) }}>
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
          {now?.title && f > now.from + 50 && <T x={1840} y={80} size={28} align="right" color={BLUE}>{now.title}</T>}
        </>
      )}
      {cue && cue !== last && ( // the last line is the closing card itself
        <div style={{ position: "absolute", left: 240, width: 1440, top: 940, textAlign: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: Math.min(46, 1420 / ems(cue.text)), lineHeight: "80px", color: FG, whiteSpace: "nowrap" }}>{cue.text}</div>
      )}
    </AbsoluteFill>
  );
};

// The word the film is using now, kept at the top so nobody has to remember it.
// [line it starts on, line it ends on, word, meaning]
const TERMS: [string, string, string, string][] = [
  ["dns-05", "dns-10", "DNS", "網路的電話簿"],
  ["port-04", "port-11", "連接埠 port", "門的號碼"],
  ["tcp-08", "tcp-13", "三次握手", "先確認兩邊都在"],
  ["key-08", "key-18", "半成品", "可以被看到，做不成鑰匙"],
  ["data-07", "data-11", "封包", "網頁切成的一小塊"],
  ["data-12", "data-19", "回條", "告訴網站：收到了"],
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
