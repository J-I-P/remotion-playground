// The chosen 3D hero: its body is the dot of the "?" or "!" above it.
// The mark is part of the acting: it curls at rest, asks, or stands up.
import { useMemo } from "react";
import * as THREE from "three";
import { BRAND } from "../../brand/tokens";
import { pop } from "../anim";
import { ARM_REST, type Arms, Hero3DModel, type Legs, type Mood, type Pose, riseOf, Stroke, useToon } from "./model";

const N = 72;

// Every shape has the same number of points, so any one can turn into another.
const shape = (xy: number[][]) =>
  new THREE.CatmullRomCurve3(xy.map(([x, y]) => new THREE.Vector3(x, y, 0))).getSpacedPoints(N);

const REST = shape([[0, 0], [0.02, 0.2], [0.14, 0.38], [0.36, 0.42], [0.5, 0.28]]);
const ASK = shape([[0, 0], [0.02, 0.24], [0.24, 0.46], [0.42, 0.7], [0.3, 1.0], [0, 1.1], [-0.3, 0.98], [-0.42, 0.74]]);
const UP = shape([[0, 0], [0, 0.35], [0, 0.7], [0, 1.0]]);
// "b", the thumbs up of (・ω・)b: down the stem, then round the bowl.
const THUMB = new THREE.CatmullRomCurve3(
  [
    [-0.24, 1.15], [-0.24, 0.85], [-0.24, 0.55], [-0.24, 0.25], [-0.2, 0.06], [0, -0.02],
    [0.22, 0.05], [0.33, 0.27], [0.22, 0.5], [0, 0.57], [-0.2, 0.47],
  ].map(([x, y]) => new THREE.Vector3(x, y, 0)),
  false,
  "centripetal",
).getSpacedPoints(N);
const DROOP = shape([[0, 0], [0.03, 0.14], [0.18, 0.24], [0.4, 0.17], [0.52, -0.04], [0.55, -0.22]]);
const SPRING = shape([[0, 0], [-0.03, 0.28], [0.08, 0.58], [0.34, 0.68], [0.5, 0.48], [0.34, 0.34]]);

// Sharp corners: straight runs instead of a curve through the points.
const angular = (xy: number[][]) => {
  const path = new THREE.CurvePath<THREE.Vector3>();
  const p = xy.map(([x, y]) => new THREE.Vector3(x, y, 0));
  for (let i = 1; i < p.length; i++) path.add(new THREE.LineCurve3(p[i - 1], p[i]));
  return path.getSpacedPoints(N);
};
const turnAround = (n: number, at: (t: number) => number[]) => Array.from({ length: n }, (_, i) => at(i / (n - 1)));

// Things the mark can turn into, each drawn in one stroke from the bottom up.
export const TRICKS = ["search", "signal", "love", "spark", "loading"] as const;
export type Trick = (typeof TRICKS)[number];
// Where a mark floats, seen from the middle of the body: angle in degrees
// (90 = straight above) and distance. It travels around the body, never
// through it.
type Spot = { angle: number; far: number };
const ABOVE: Spot = { angle: 90, far: 1.34 };
type Shape = { points: THREE.Vector3[]; width: number; spot?: Spot; held?: Spot }; // held: within reach of its hand

const CLOCKWISE = new THREE.Vector3(0, 0, -1);
const RING = { r: 0.44, y: 0.52 };

const TRICK: Record<Trick, Shape> = {
  search: {
    spot: { angle: -8, far: 1.4 },
    held: { angle: -12.5, far: 1.25 },
    width: 0.12,
    points: shape([
      [0, 0], [0.06, 0.18], [0.12, 0.36],
      ...turnAround(17, (t) => {
        const a = -1.88 + t * Math.PI * 2;
        return [0.26 + 0.4 * Math.cos(a), 0.76 + 0.4 * Math.sin(a)];
      }),
    ]),
  },
  signal: { width: 0.085, points: shape(turnAround(41, (t) => [0.3 * Math.sin(t * Math.PI * 5) * Math.sin(t * Math.PI) ** 0.5, t * 1.25])) },
  love: {
    width: 0.13,
    points: shape(
      turnAround(41, (t) => {
        const a = Math.PI + t * Math.PI * 2;
        return [0.034 * 16 * Math.sin(a) ** 3, 0.62 + 0.036 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))];
      }),
    ),
  },
  spark: { width: 0.12, points: angular([[-0.12, 0], [0.24, 0.62], [-0.24, 0.52], [0.16, 1.2]]) },
  // The usual spinner: three quarters of a ring, going round on a track.
  loading: {
    width: 0.105,
    points: shape(
      turnAround(33, (t) => {
        const a = -Math.PI / 2 - t * Math.PI * 1.5;
        return [RING.r * Math.cos(a), RING.y + RING.r * Math.sin(a)];
      }),
    ),
  },
};

const MARK: Record<Mood, Shape> = {
  calm: { points: REST, width: 0.15 },
  plain: { points: REST, width: 0.15 },
  wonder: { points: ASK, width: 0.15 },
  worried: { points: DROOP, width: 0.14 },
  alarmed: { points: UP, width: 0.2 },
  sure: { points: THUMB, width: 0.16, spot: { angle: -9, far: 1.72 }, held: { angle: -13, far: 1.59 } },
  happy: { points: SPRING, width: 0.15 },
};

// What the arms do in a mood or with a trick; otherwise they just hang.
type Gesture = { left: number; right: number; forward?: number }; // how far each arm is raised
const MOOD_ARMS: Partial<Record<Mood, Gesture>> = {
  alarmed: { left: 2.3, right: 2.3 }, // both hands up
  happy: { left: 1.9, right: 1.9 },
  sure: { left: ARM_REST, right: 1.85, forward: 0.1 }, // holds the "b"
};
const TRICK_ARMS: Partial<Record<Trick, Gesture>> = {
  search: { left: ARM_REST, right: 1.9, forward: 0.15 }, // holds the magnifier
  love: { left: 1.9, right: 1.9 },
};

// Which mood plays now, which came before, and how far the change has come.
export const moodAt = (frame: number, beats: readonly (readonly [number, Mood])[]) => {
  let i = 0;
  while (i < beats.length - 1 && frame >= beats[i + 1][0]) i++;
  return {
    since: beats[i][0],
    mood: beats[i][1],
    from: beats[Math.max(0, i - 1)][1],
    turn: i === 0 ? 1 : pop(frame, beats[i][0]),
  };
};

const Drop: React.FC = () => (
  <group position={[0.72, 0.62, 0.62]}>
    <mesh>
      <sphereGeometry args={[0.1, 24, 24]} />
      <meshBasicMaterial color={BRAND.paper} />
    </mesh>
    <mesh position={[0, 0.12, 0]}>
      <coneGeometry args={[0.085, 0.2, 24]} />
      <meshBasicMaterial color={BRAND.paper} />
    </mesh>
  </group>
);

export type MarkHeroProps = Pose & {
    from?: Mood; // mood before this one
    trick?: Trick; // the mark turns into this
    morph?: number; // how far, 0..1 (may overshoot)
    spin?: number; // radians the loading ring has turned, clockwise
    turn?: number; // 0 = still `from`, 1 = fully `mood` (may overshoot)
    sway?: number; // radians
    trail?: { x: number; hop: number }; // where the mark is, if it lags behind
    bare?: boolean; // no face and no mark yet
    legs?: Legs | null; // stands on them by default; null = the plain ball, for rolling
    arms?: Arms | null; // poses the arms by hand; by default they follow the mood. null = none
    markScale?: number; // grows the mark from its base
    shadow?: boolean; // false while it is in the air for long
    marked?: boolean; // false while something else sits on its head
};

export const MarkHeroModel: React.FC<MarkHeroProps> = ({ from, turn = 1, trick, morph = 0, spin = 0, sway = 0, trail, bare = false, marked = true, markScale = 1, legs = {}, arms, ...pose }) => {
  const { mood, yaw = 0, roll = 0, x = 0, hop = 0, lean = 0, squash = 0 } = pose;
  const toon = useToon();
  const a = MARK[from ?? mood];
  const b = MARK[mood];
  const c = trick && TRICK[trick];
  const points = useMemo(
    () =>
      a.points.map((p, i) => {
        const q = p.clone().lerp(b.points[i], turn);
        if (!c) return q;
        const to = c.points[i].clone();
        if (trick === "loading") {
          to.y -= RING.y;
          to.applyAxisAngle(CLOCKWISE, spin);
          to.y += RING.y;
        }
        return q.lerp(to, morph);
      }),
    [a, b, c, trick, turn, morph, spin],
  );
  const mix = (get: (s: Shape) => number) => {
    const v = get(a) + (get(b) - get(a)) * turn;
    return c ? v + (get(c) - v) * morph : v;
  };
  const reach = (get: (g: Gesture) => number, idle: number) => {
    const of = (g?: Gesture) => (g ? get(g) : idle);
    const v = of(MOOD_ARMS[from ?? mood]) + (of(MOOD_ARMS[mood]) - of(MOOD_ARMS[from ?? mood])) * turn;
    return trick ? v + (of(TRICK_ARMS[trick]) - v) * morph : v;
  };
  // Arms and legs go in together, so he is a plain ball whenever he rolls.
  const hands: Arms | null =
    legs === null || arms === null
      ? null
      : {
          left: { raise: reach((g) => g.left, ARM_REST) },
          right: { raise: reach((g) => g.right, ARM_REST), forward: reach((g) => g.forward ?? 0, 0) },
          ...arms,
          grow: arms?.grow ?? legs.grow ?? 1,
        };
  const spot = (s: Shape) => (hands && s.held) || s.spot || ABOVE;
  const angle = (mix((s) => spot(s).angle) * Math.PI) / 180;
  const far = mix((s) => spot(s).far);
  // Follow the outline as the body squashes or stretches.
  const tall = 1 - squash * 0.25;
  const wide = 1 + squash * 0.25;
  return (
    <>
      <Hero3DModel {...pose} legs={bare ? null : legs} arms={bare ? null : hands} question={null} face={!bare} worn={mood === "worried" && !bare && <Drop />} />
      {!bare && marked && (
        <group position={[trail?.x ?? x, trail?.hop ?? hop, 0]} rotation={[0, 0, lean]}>
          <group
            position={[Math.cos(angle) * (far - 1 + wide), riseOf(legs, squash) + tall + Math.sin(angle) * (far - 1 + tall), 0]}
            rotation={[0, yaw * 0.4, Math.sin(roll) * 0.6 + sway]}
            scale={markScale}
          >
            <Stroke points={points} width={Math.max(0.05, mix((s) => s.width))} material={toon} />
            {trick === "loading" && morph > 0 && (
              <mesh position={[0, RING.y, -0.05]} scale={morph}>
                <torusGeometry args={[RING.r, 0.075, 16, 96]} />
                <meshBasicMaterial color={BRAND.slate} />
              </mesh>
            )}
          </group>
        </group>
      )}
    </>
  );
};
