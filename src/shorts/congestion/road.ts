// The road in the story: letters leave the computer, queue at a crossing that
// lets one through every `gap` frames, and fall off when the queue is full.
import { fade, inside, lerp, type XY } from "../../story/anim";

export const WAITING = 3; // letters that fit in the queue, besides the one passing

export type Ride = {
  id: number;
  from: XY;
  out: number; // leaves
  arrive: number; // at the queue
  pass: number; // through the crossing
  there: number; // delivered
  back: number; // its receipt is home
  lost: boolean;
  ahead: number[]; // when each letter in front of it is through
};

type Leg = { travel: number; deliver: number; reply: number };

// First come, first served. `sends` must be in order.
export const queueUp = (sends: { id: number; from: XY; out: number }[], gap: number, leg: Leg): Ride[] => {
  const passed: { start: number; end: number }[] = [];
  return sends.map((s) => {
    const arrive = s.out + leg.travel;
    const ahead = passed.map((p) => p.end);
    const lost = passed.filter((p) => p.start > arrive).length >= WAITING;
    const start = Math.max(arrive, passed[passed.length - 1]?.end ?? 0);
    const pass = start + gap;
    if (!lost) passed.push({ start, end: pass });
    return { ...s, arrive, pass, there: pass + leg.deliver, back: pass + leg.deliver + leg.reply, lost, ahead };
  });
};

export type Lane = { gate: XY; step: number; exit: XY };
export type Spot = XY & { state: "out" | "back" | "lost"; fall: number };

export const FALL = 26;

// Where a letter (or its receipt) is at frame f; null when it is not on the road.
export const spotOf = (r: Ride, f: number, lane: Lane, home: XY): Spot | null => {
  const place = (t: number): XY => ({
    x: lane.gate.x - lane.step * r.ahead.reduce((n, end) => n + 1 - fade(t, end - 3, end + 3), 0),
    y: lane.gate.y,
  });
  if (f < r.out) return null;
  if (f < r.arrive) return { ...lerp(r.from, place(r.arrive), fade(f, r.out, r.arrive)), state: "out", fall: 0 };
  if (r.lost) {
    const p = fade(f, r.arrive, r.arrive + FALL);
    const at = place(r.arrive);
    return p < 1 ? { x: at.x - 24 * p, y: at.y - 40 * Math.sin(p * Math.PI) + 170 * p * p, state: "lost", fall: p } : null;
  }
  if (f < r.pass) return { ...place(f), state: "out", fall: 0 };
  if (f < r.there) return { ...lerp(lane.gate, lane.exit, fade(f, r.pass, r.there)), state: "out", fall: 0 };
  if (inside(f, r.there, r.back)) return { ...lerp({ x: lane.exit.x, y: home.y }, home, fade(f, r.there, r.back)), state: "back", fall: 0 };
  return null;
};
