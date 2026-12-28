// What the body does in each mood. `t` counts frames since the mood began:
// first a reaction, then something that can loop for as long as it lasts.
import { fade, kf } from "../anim";
import type { Arms, Legs, Mood, Pose } from "./model";

export type Act = Required<Omit<Pose, "mood" | "blink">>;

const STILL: Act = { yaw: 0, pitch: 0, roll: 0, x: 0, hop: 0, lean: 0, squash: 0 };

// Bouncing in place: `beat` frames per bounce, flat for a moment on landing.
export const bounce = (t: number, beat: number, height: number) => {
  const u = (((t % beat) + beat) % beat) / beat;
  return {
    hop: u < 0.8 ? Math.sin((u / 0.8) * Math.PI) * height : 0,
    squash: u < 0.8 ? -0.35 * Math.sin((u / 0.8) * Math.PI) : 0.9 * Math.sin(((u - 0.8) / 0.2) * Math.PI),
  };
};

export const acting = (mood: Mood, t: number): Act => {
  switch (mood) {
    case "calm": // breathes
      return { ...STILL, squash: 0.18 * Math.sin(t / 5), lean: 0.03 * Math.sin(t / 10) };
    case "plain": // nods twice, then breathes
      return {
        ...STILL,
        pitch: 0.32 * (fade(t, 5, 10) - fade(t, 10, 15) + fade(t, 18, 23) - fade(t, 23, 28)),
        squash: 0.1 * Math.sin(t / 6),
      };
    case "wonder": // rocks like a roly-poly, looking around
      return { ...STILL, lean: 0.24 * Math.sin(t / 5.5), yaw: -0.45 * Math.sin(t / 5.5), roll: -0.08 };
    case "worried": // sinks and trembles
      return { ...STILL, squash: 0.75 * fade(t, 0, 10), x: 0.025 * Math.sin(t * 2.2), pitch: 0.12 };
    case "alarmed": // shoots up tall and stays stiff
      return {
        ...STILL,
        squash: kf(t, [[0, 0], [3, 0.9], [7, -1.5], [16, -0.9], [24, -0.7]]),
        hop: Math.sin(fade(t, 4, 16) * Math.PI) * 0.6,
        x: 0.02 * Math.sin(t * 2.6),
      };
    case "sure": // a small hop, then leans toward its thumb
      return {
        ...STILL,
        squash: kf(t, [[0, 0], [3, 0.7], [7, -0.5], [14, 0.6], [20, 0]]) + 0.1 * Math.sin(t / 5),
        hop: Math.sin(fade(t, 4, 13) * Math.PI) * 0.4,
        lean: kf(t, [[12, 0], [20, -0.1]]),
        yaw: kf(t, [[4, 0], [14, 0.2]]),
      };
    case "happy": // keeps bouncing from side to side
      return { ...STILL, ...bounce(t, 15, 0.55), lean: 0.14 * Math.sin((t / 15) * Math.PI) };
  }
};

// Walking on the short legs: `beat` frames per step, `reach` in radians.
// It waddles, so the body tips over the foot that is on the ground.
export const walk = (t: number, beat = 7, reach = 0.55) => {
  const a = (t / beat) * Math.PI;
  const s = Math.sin(a);
  const c = Math.cos(a);
  return {
    legs: {
      left: { swing: reach * s, lift: 0.16 * Math.max(0, c) },
      right: { swing: -reach * s, lift: 0.16 * Math.max(0, -c) },
    } as Legs,
    // each arm swings against the leg on its side
    arms: { left: { raise: 0.5, forward: -reach * s }, right: { raise: 0.5, forward: reach * s } } as Arms,
    hop: 0.06 * Math.abs(c),
    lean: -0.1 * c,
  };
};
