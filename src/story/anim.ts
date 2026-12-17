// Small animation helpers shared by the story Shorts. All values are in
// frames; every helper clamps, so it is safe to call outside its window.
import { Easing, interpolate } from "remotion";
import { clamp } from "../shorts/parts";

export { clamp };

export const ease = Easing.inOut(Easing.cubic);

// Keyframes: [[frame, value], ...] with ease-in-out between them.
export const kf = (frame: number, keys: [number, number][]) =>
  interpolate(
    frame,
    keys.map((k) => k[0]),
    keys.map((k) => k[1]),
    { ...clamp, easing: ease },
  );

// 0 → 1 with a little overshoot, over 10 frames from `at`.
export const pop = (frame: number, at: number) =>
  interpolate(frame, [at, at + 10], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(2)),
  });

// Linear 0 → 1 between two frames.
export const fade = (frame: number, from: number, to: number) =>
  interpolate(frame, [from, to], [0, 1], clamp);

// Eased 0 → 1 over a [start, end] span.
export const prog = (frame: number, span: readonly number[]) =>
  interpolate(frame, [span[0], span[1]], [0, 1], { ...clamp, easing: ease });

export const inside = (frame: number, a: number, b: number) =>
  frame >= a && frame < b;

export type XY = { x: number; y: number };

// Straight line from p to q; `arc` lifts the middle (negative dips).
export const lerp = (p: XY, q: XY, t: number, arc = 0): XY => ({
  x: p.x + (q.x - p.x) * t,
  y: p.y + (q.y - p.y) * t - Math.sin(t * Math.PI) * arc,
});

// Along a path of points, t 0..1 over the whole path.
export const along = (pts: XY[], t: number): XY => {
  const n = pts.length - 1;
  const i = Math.min(n - 1, Math.floor(t * n));
  return lerp(pts[i], pts[i + 1], t * n - i);
};

// Scene start frames from an ordered table of lengths.
export const timeline = <K extends string>(order: readonly K[], len: Record<K, number>) => {
  const at = Object.fromEntries(
    order.map((k, i) => [k, order.slice(0, i).reduce((t, j) => t + len[j], 0)]),
  ) as Record<K, number>;
  const total = order.reduce((t, k) => t + len[k], 0);
  return { at, total };
};
