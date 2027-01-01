// Parts of WhoSeesLong: the road with three onlookers, what each of them
// writes down, letters that are open or locked, certificates and keys.
// 1920×1080, 30fps. The stage is between y 130 and 900. All times are frames.
import React from "react";
import { COLORS, FONTS } from "../../brand/tokens";
import { fade, pop, prog } from "../../story/anim";
import { KAOMOJI_FONT } from "../../story/cast";
import { chapterClock } from "../film";
import { KeyIcon, Lane, Letter, Machine, Tag } from "../pageload/kit";
import { BLUE, Box, kf, ORANGE, Show, Source, Svg, T, Word } from "../upload/kit";
import { RUNS } from "./measured";
import { film } from "./script";

export { BLUE, Box, COLORS, fade, KeyIcon, kf, Lane, Letter, Machine, ORANGE, pop, prog, Show, Source, Svg, T, Tag, Word };
export const useChapter = chapterClock(film);
export const FG = COLORS.fg;
export const GREY = "#7C93AB";
export const DARK = "#0A1522";
const BAD = "#3A4B5E"; // the mask of whoever stands in the middle

// ---- the road and the three onlookers ----
export const YOU = 190;
export const WIFI = 620;
export const ISP = 1110;
export const SITE = 1620;
export const ROAD_Y = 700;

export const Head: React.FC<{ x: number; y: number; r?: number; face?: string; label?: string; bad?: boolean; hot?: boolean; labelY?: number; opacity?: number }> = ({ x, y, r = 62, face = "(・_・)", label, bad = false, hot = false, labelY, opacity = 1 }) => (
  <div style={{ position: "absolute", inset: 0, opacity }}>
    <Svg>
      <circle cx={x} cy={y} r={r} fill={bad ? FG : GREY} stroke={hot ? ORANGE : "none"} strokeWidth={8} />
      {bad && <path d={`M${x - r * 0.97} ${y - r * 0.36} H${x + r * 0.97} V${y + r * 0.36} H${x - r * 0.97} Z M${x + r * 0.9} ${y - r * 0.2} L${x + r * 1.5} ${y - r * 0.5} L${x + r * 1.35} ${y + r * 0.35} Z`} fill={BAD} />}
    </Svg>
    <div style={{ position: "absolute", left: x - r, width: 2 * r, top: y - r * 0.45, textAlign: "center", fontFamily: KAOMOJI_FONT, fontWeight: 700, fontSize: r * 0.5, lineHeight: `${r * 0.9}px`, color: bad ? FG : COLORS.bg, whiteSpace: "nowrap" }}>{face}</div>
    {label && <T x={x} y={labelY ?? y + r + 8} size={34} align="center" color={hot ? ORANGE : FG}>{label}</T>}
  </div>
);

type Who = "wifi" | "isp" | "site";
export const Road: React.FC<{ faces?: [string, string, string, string]; show?: [number, number, number]; only?: Who; children?: React.ReactNode }> = ({ faces = ["(・ω・)", "(・_・)", "(・_・)", "(・ω・)"], show = [1, 1, 1], only, children }) => {
  const dim = (w: Who) => (only && only !== w ? 0.25 : 1);
  return (
    <>
      <Lane y={ROAD_Y} x1={YOU + 130} x2={SITE - 130} />
      <Machine x={YOU} y={ROAD_Y} w={220} label="你" face={faces[0]} hot />
      <Head x={WIFI} y={ROAD_Y - 190} face={faces[1]} label="Wi-Fi 的主人" labelY={ROAD_Y + 24} hot={only === "wifi"} opacity={show[0] * dim("wifi")} />
      <Head x={ISP} y={ROAD_Y - 190} face={faces[2]} label="電信公司" labelY={ROAD_Y + 24} hot={only === "isp"} opacity={show[1] * dim("isp")} />
      <div style={{ position: "absolute", inset: 0, opacity: show[2] * dim("site") }}><Machine x={SITE} y={ROAD_Y} w={220} label="網站" face={faces[3]} hot={only === "site"} /></div>
      {children}
    </>
  );
};

// What one onlooker has written down. A row turns up at its own time; "" means
// it was there but could not be read.
export type Row = [name: string, value: string, at: number];
export const Note: React.FC<{ f: number; x: number; y?: number; title?: string; rows: Row[]; opacity?: number }> = ({ f, x, y = 130, title, rows, opacity = 1 }) => (
  <Box x={x - 225} y={y} w={450} h={title ? 316 : 290} r={20} fill={COLORS.surface} opacity={opacity}>
    {title && <T x={225} y={8} size={28} align="center" color={BLUE}>{title}</T>}
    {rows.map(([name, value, at], i) => (
      <div key={name} style={{ position: "absolute", left: 18, right: 18, top: (title ? 56 : 18) + i * 64, height: 56, borderRadius: 12, backgroundColor: value ? "rgba(255,107,0,0.16)" : "rgba(255,255,255,0.05)", opacity: fade(f, at, at + 8) }}>
        <T x={14} y={7} size={28} color={value ? FG : BLUE}>{name}</T>
        <T x={400} y={value ? 8 : 7} size={value && value.charCodeAt(0) < 256 ? 26 : 28} mono={value.charCodeAt(0) < 256} align="right" color={value ? ORANGE : GREY}>{value || "讀不到"}</T>
      </div>
    ))}
  </Box>
);

export const LockIcon: React.FC<{ x: number; y: number; s?: number; color?: string; open?: number }> = ({ x, y, s = 1, color = ORANGE, open = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M-26 0 V-26 A26 26 0 0 1 26 -26 V${open ? -14 : 0}`} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" transform={open ? "rotate(-24 -26 0)" : undefined} />
    <rect x={-42} y={-4} width={84} height={64} rx={12} fill={color} />
    <circle cx={0} cy={26} r={9} fill={COLORS.bg} />
  </g>
);

// A postcard anyone can read, or a box with a lock on it.
export const Post: React.FC<{ x: number; y: number; text?: string; s?: number; locked?: boolean; color?: string; out?: string; opacity?: number }> = ({ x, y, text = "又睡不著了", s = 1, locked = false, color = ORANGE, out, opacity = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, width: 250, height: 150, opacity }}>
    <div style={{ position: "absolute", inset: 0, boxSizing: "border-box", borderRadius: 16, backgroundColor: locked ? COLORS.bg2 : FG, border: `6px solid ${locked ? color : FG}` }} />
    {locked ? (
      <svg width={250} height={150} style={{ position: "absolute", inset: 0 }}><LockIcon x={125} y={68} s={0.9} color={color} /></svg>
    ) : (
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: COLORS.bg, fontFamily: FONTS.body, fontWeight: 700, fontSize: Math.min(36, 380 / text.length), whiteSpace: "nowrap" }}>{text}</div>
    )}
    {out && <div style={{ position: "absolute", left: "50%", bottom: "108%", transform: "translateX(-50%)", color: FG, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 32, whiteSpace: "nowrap" }}>{out}</div>}
  </div>
);

// Fifteen tries as fifteen dots. `n` of them light up, one after another.
export const Runs: React.FC<{ f: number; at: number; x: number; y: number; n: number; label: string; hot?: boolean; every?: number }> = ({ f, at, x, y, n, label, hot = true, every = 3 }) => {
  const done = Math.min(RUNS, Math.max(0, Math.floor((f - at) / every)));
  return f < at - 8 ? null : (
    <div style={{ position: "absolute", inset: 0, opacity: fade(f, at - 8, at) }}>
      <T x={x - 40} y={y - 32} size={42} align="right">{label}</T>
      <Svg>
        {Array.from({ length: RUNS }, (_, i) => <circle key={i} cx={x + 20 + i * 46} cy={y} r={16} fill={i < done && i < n ? (hot ? ORANGE : BLUE) : "none"} stroke={i < done ? (i < n ? (hot ? ORANGE : BLUE) : GREY) : "rgba(255,255,255,0.2)"} strokeWidth={4} />)}
      </Svg>
      <T x={x + 720} y={y - 42} size={58} mono color={n ? (hot ? ORANGE : FG) : BLUE}>{`${Math.min(done, n)}/15`}</T>
    </div>
  );
};

export const Cert: React.FC<{ x: number; y: number; name: string; stamp?: string; s?: number; hotName?: boolean; hotStamp?: boolean; bad?: boolean; opacity?: number; signed?: number }> = ({ x, y, name, stamp = "發證單位", s = 1, hotName = false, hotStamp = false, bad = false, opacity = 1, signed = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 520, height: 330, transform: `translate(-50%, -50%) scale(${s})`, opacity }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 22, backgroundColor: FG, boxShadow: "0 12px 40px rgba(0,0,0,0.35)" }} />
    <T x={34} y={22} size={34} color="#5A6473">憑證</T>
    <div style={{ position: "absolute", left: 26, top: 84, height: 74, padding: "0 12px", borderRadius: 12, border: `5px solid ${hotName ? ORANGE : "transparent"}` }}><T x={10} y={4} size={46} mono color={COLORS.bg}>{name}</T><div style={{ width: name.length * 28 + 10 }} /></div>
    <div style={{ position: "absolute", right: 28, bottom: 26, width: 176, height: 96, boxSizing: "border-box", borderRadius: 14, border: `6px ${bad ? "dashed" : "solid"} ${hotStamp ? ORANGE : bad ? "#5A6473" : "#B04900"}`, color: bad ? "#5A6473" : "#B04900", fontFamily: FONTS.body, fontWeight: 700, fontSize: 32, lineHeight: "84px", textAlign: "center", transform: "rotate(-5deg)" }}>{stamp}</div>
    {signed > 0 && (
      <svg width={220} height={90} style={{ position: "absolute", left: 30, bottom: 26 }}><path d="M8 62 C40 -10 52 90 80 40 S110 84 132 34 S168 70 206 30" fill="none" stroke={COLORS.bg} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - signed} /></svg>
    )}
  </div>
);

export const Secret: React.FC<{ x: number; y: number; text?: string; scale?: number }> = ({ x, y, text = "？", scale = 1 }) => (
  <div style={{ position: "absolute", left: x - 105, top: y - 62, width: 210, height: 124, boxSizing: "border-box", borderRadius: 20, backgroundColor: COLORS.bg2, border: `5px dashed ${ORANGE}`, transform: `scale(${scale})` }}>
    <T x={100} y={4} size={26} align="center" color={ORANGE}>秘密，不說</T>
    <T x={100} y={42} size={44} align="center">{text}</T>
  </div>
);

// A browser window with its address bar.
export const Browser: React.FC<{ x: number; y: number; w: number; h: number; url: React.ReactNode; children?: React.ReactNode; opacity?: number; hot?: boolean }> = ({ x, y, w, h, url, children, opacity = 1, hot }) => (
  <Box x={x} y={y} w={w} h={h} r={26} fill={DARK} opacity={opacity} hot={hot}>
    <div style={{ position: "absolute", left: 26, right: 26, top: 22, height: 68, borderRadius: 34, backgroundColor: COLORS.surface }} />
    <T x={60} y={30} size={36} mono>{url}</T>
    {children}
  </Box>
);

export const Cross: React.FC<{ x: number; y: number; s?: number; color?: string; opacity?: number }> = ({ x, y, s = 1, color = FG, opacity = 1 }) => (
  <path d={`M${x - 40 * s} ${y - 40 * s} L${x + 40 * s} ${y + 40 * s} M${x + 40 * s} ${y - 40 * s} L${x - 40 * s} ${y + 40 * s}`} stroke={color} strokeWidth={18 * s} strokeLinecap="round" opacity={opacity} />
);

// Words that land in the middle, one under the other.
export const Say: React.FC<{ f: number; at: number; y: number; size?: number; hot?: boolean; x?: number; children: string; until?: number; color?: string }> = ({ f, at, y, size = 60, hot, x = 960, children, until = Infinity, color }) => (
  <T x={x} y={y + 16 * (1 - prog(f, [at, at + 12]))} size={size} align="center" color={color ?? (hot ? ORANGE : FG)} opacity={fade(f, at, at + 10) * (until === Infinity ? 1 : 1 - fade(f, until - 8, until))}>{children}</T>
);
