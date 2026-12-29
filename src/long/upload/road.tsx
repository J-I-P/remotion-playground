// The one picture the whole film uses: two computers at home share a road out.
// Everything is fast until the junction, where the road gets narrow and packets
// queue. Small orange packets are the video call, large grey ones the upload.
//
// The queue is simulated frame by frame, so it grows, drains and drops for the
// same reasons as in the measurement. It is far shorter and slower than the real
// one: about ten packets stand for hundreds.
import React from "react";
import { COLORS } from "../../brand/tokens";
import { KAOMOJI_FONT } from "../../story/cast";
import { BLUE, fade, ORANGE, T } from "./kit";

export const ROAD = { src: 330, merge: 520, gate: 1230, dst: 1620, y: 520, up: 410, down: 630 };
const SMALL = 28;
const BIG = 54;
const GAP = 7;

export type Rules = {
  frames: number; // how long to simulate
  video?: number; // frames between video packets, 0 = none
  upload?: number; // frame the upload starts
  stop?: number; // frame the upload ends
  every?: number; // frames between upload packets while there is room
  serve?: number; // frames the junction needs for a large packet
  cap?: number; // large packets that may wait
  drop?: boolean; // one too many is sent now and then, and falls off
  back?: number; // frames the upload holds back after a loss
  split?: boolean; // the video has its own queue
  bursts?: number[]; // instead of a steady upload: frames at which five arrive together
};
type Packet = { id: number; big: boolean; x: number; y: number; from: number; out: boolean; lost: number };
export type Shot = { id: number; big: boolean; x: number; y: number; lost: number; wait: boolean }[];

const cache = new Map<string, Shot[]>();
export const simulate = (rules: Rules): Shot[] => {
  const key = JSON.stringify(rules);
  const seen = cache.get(key);
  if (seen) return seen;
  const { frames, video = 24, upload = Infinity, stop = Infinity, every = 11, serve = 14, cap = 11, drop = false, back = 55, split = false, bursts } = rules;
  const all: Packet[] = [];
  const shots: Shot[] = [];
  let id = 0;
  let busy = 0;
  let last = -99;
  let rest = 0; // the upload backs off after a drop
  const add = (big: boolean, x = ROAD.src) => all.push({ id: id++, big, x, y: 0, from: big ? ROAD.down : ROAD.up, out: false, lost: 0 });
  const size = (p: Packet) => (p.big ? BIG : SMALL);
  const lane = (p: Packet) => (split ? (p.big ? ROAD.y + 42 : ROAD.y - 42) : ROAD.y);
  for (let t = 0; t < frames; t++) {
    if (video && t % video === 0) add(false);
    if (bursts?.includes(t)) for (let i = 0; i < 5; i++) add(true, ROAD.src - i * (BIG + GAP));
    if (!bursts && t >= upload && t < stop && t - last >= every && t >= rest) {
      const waiting = all.filter((p) => p.big && !p.out && !p.lost).length;
      if (waiting < cap + (drop ? 1 : 0)) {
        add(true);
        last = t;
      }
    }
    const ahead: Record<string, Packet | undefined> = {};
    const count: Record<string, number> = {};
    for (const p of all) {
      if (p.lost) {
        p.lost += 1;
        continue;
      }
      if (p.out) {
        p.x += 13;
        p.y += (ROAD.y - p.y) * 0.25;
        continue;
      }
      const k = split && p.big ? "up" : "one";
      const q = ahead[k];
      const limit = q ? q.x - (size(q) + size(p)) / 2 - GAP : ROAD.gate - size(p) / 2;
      const before = p.x;
      p.x = Math.max(before, Math.min(before + 15, limit));
      const u = fade(p.x, ROAD.src, ROAD.merge);
      p.y = p.from + (lane(p) - p.from) * u * u * (3 - 2 * u);
      if (p.big) count[k] = (count[k] ?? 0) + 1;
      if (drop && p.big && (count[k] ?? 0) > cap && p.x >= Math.max(ROAD.merge, ROAD.gate - cap * (BIG + GAP) - BIG * 0.8) - 1) {
        p.lost = 1;
        rest = t + back;
        continue;
      }
      ahead[k] = p;
    }
    busy -= 1;
    if (busy <= 0) {
      const heads = ["one", "up"].map((k) => all.find((p) => !p.out && !p.lost && (split && p.big ? "up" : "one") === k));
      const next = heads.find((p) => p && p.x >= ROAD.gate - size(p) / 2 - 1);
      if (next) {
        next.out = true;
        busy = next.big ? serve : serve * 0.35;
      }
    }
    shots.push(all.filter((p) => p.x < ROAD.dst && p.lost < 24).map((p) => ({ id: p.id, big: p.big, x: p.x, y: p.y, lost: p.lost, wait: !p.out && !p.lost && p.x > ROAD.merge })));
  }
  cache.set(key, shots);
  return shots;
};

export const Machine: React.FC<{ x: number; y: number; label: string; hot?: boolean; face?: string; w?: number }> = ({ x, y, label, hot = false, face = "", w = 150 }) => (
  <>
    <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.36, width: w, height: w * 0.62, boxSizing: "border-box", borderRadius: 14, border: `5px solid ${hot ? ORANGE : BLUE}`, backgroundColor: COLORS.surface, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: KAOMOJI_FONT, fontSize: w * 0.2, color: COLORS.fg, whiteSpace: "nowrap" }}>{face}</div>
    <div style={{ position: "absolute", left: x - w * 0.6, top: y + w * 0.29, width: w * 1.2, height: 10, borderRadius: 5, backgroundColor: hot ? ORANGE : BLUE }} />
    <T x={x} y={y + w * 0.29 + 14} size={30} align="center" color={hot ? ORANGE : COLORS.fg}>{label}</T>
  </>
);

export const Road: React.FC<{
  shot?: Shot; // packets at this moment
  gateLabel?: string;
  hot?: number; // 0..1, lights up the junction
  split?: boolean;
  wide?: boolean; // the road out is as wide as twice before
  names?: boolean;
  queue?: string; // how many are waiting, over the queue
  faces?: [string, string, string];
  room?: number; // px of queue space, from the gate back
  children?: React.ReactNode;
}> = ({ shot = [], gateLabel = "路口", hot = 0, split = false, wide = false, names = true, queue, faces = ["(・ω・)", "", "(・ω・)"], room = ROAD.gate - ROAD.merge + 20, children }) => {
  const { src, merge, gate, dst, y, up, down } = ROAD;
  const w = split ? 176 : 100; // width of the road before the junction
  const n = wide ? 96 : 50; // after it
  const curve = (from: number, to: number) => `M${src - 60} ${from} C${merge - 90} ${from} ${src + 90} ${to} ${merge} ${to} H${gate}`;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <g fill="none" stroke="rgba(255,255,255,0.09)" strokeLinejoin="round">
          <path d={curve(up, split ? y - 42 : y)} strokeWidth={split ? 78 : 84} />
          <path d={curve(down, split ? y + 42 : y)} strokeWidth={split ? 78 : 84} />
          <path d={`M${gate} ${y} H${dst + 30}`} strokeWidth={n} />
        </g>
        <rect x={gate - room} y={y - w / 2} width={room} height={w} rx={18} fill={`rgba(255,106,0,${0.13 * hot})`} stroke={hot > 0.05 ? ORANGE : "rgba(255,255,255,0.3)"} strokeOpacity={hot > 0.05 ? 0.3 + 0.7 * hot : 1} strokeWidth={4} />
        <path d={`M${gate + 6} ${y - w / 2 - 14} V${y - n / 2} M${gate + 6} ${y + n / 2} V${y + w / 2 + 14}`} stroke={hot > 0.5 ? ORANGE : COLORS.fg} strokeWidth={12} strokeLinecap="round" />
        {shot.map((p) => {
          const s = p.big ? BIG : SMALL;
          return <rect key={p.id} x={p.x - s / 2} y={p.y - s / 2 + p.lost * p.lost * 0.45} width={s} height={s} rx={p.big ? 10 : 7} fill={p.big ? BLUE : ORANGE} stroke={COLORS.bg} strokeWidth={2} opacity={p.lost ? 1 - p.lost / 24 : fade(p.x, src - 30, src + 20)} transform={p.lost ? `rotate(${p.lost * 5} ${p.x} ${p.y})` : undefined} />;
        })}
      </svg>
      {gateLabel && <T x={gate} y={y - w / 2 - 74} size={34} align="center" color={hot > 0.5 ? ORANGE : COLORS.fg}>{gateLabel}</T>}
      {queue && <T x={gate - room / 2} y={y + w / 2 + 20} size={38} align="center" color={ORANGE}>{queue}</T>}
      <Machine x={src - 150} y={up - 20} label={names ? "你的視訊" : ""} hot face={faces[0]} />
      <Machine x={src - 150} y={down + 10} label={names ? "家人的電腦" : ""} face={faces[1] || "↑"} />
      <Machine x={dst + 120} y={y - 10} label={names ? "對方" : ""} face={faces[2]} w={170} />
      {children}
    </>
  );
};

// The road drawn smaller, to put two of them on one screen.
export const Mini: React.FC<{ x: number; y: number; scale: number; children: React.ReactNode }> = ({ x, y, scale, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 1920, height: 1080, transform: `scale(${scale})`, transformOrigin: "0 0" }}>{children}</div>
);
export const at = (shots: Shot[], f: number) => shots[Math.max(0, Math.min(shots.length - 1, Math.round(f)))];
