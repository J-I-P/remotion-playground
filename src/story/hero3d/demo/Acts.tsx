// One continuous performance: what the body can do on its own.
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BrandBackground } from "../../../brand/BrandBackground";
import { useFontsSettled } from "../../../brand/fonts";
import { COLORS, FONTS } from "../../../brand/tokens";
import { fade, inside, kf, pop } from "../../anim";
import { acting, type Act, walk } from "../acting";
import { Hero3DStage, type Legs, type Mood } from "../model";
import { MarkHeroModel, moodAt } from "../MarkHero";

const ROLL = 0;
const ROCK = 46;
const DASH = 90;
const SPIN = 134;
const MELT = 176;
const HOPS = 226;
const SURE = 274;
export const ACTS_FRAMES = 330;

const LABELS: [number, string][] = [
  [ROLL, "滾進來"], [ROCK, "左右搖擺"], [DASH, "衝刺、煞車"], [SPIN, "跳起來轉圈"],
  [MELT, "當機、融化"], [HOPS, "蹦蹦跳跳"], [SURE, "懂了！"],
];

const BEATS: [number, Mood][] = [
  [ROLL, "calm"], [ROCK, "wonder"], [DASH, "plain"], [SPIN, "happy"],
  [MELT, "worried"], [HOPS, "happy"], [SURE, "sure"],
];

const LEFT = -3.2;
const RIGHT = 3.2;
const BEAT = 16;

const poseAt = (f: number): Act => {
  const p = acting("calm", f);
  if (f < ROCK) {
    // One radius of travel turns the body by one radian, like a real ball.
    p.x = LEFT - 2 * Math.PI * (1 - fade(f, -4, 36)) ** 1.7;
    p.roll = LEFT - p.x;
    p.squash = 0;
    p.lean = 0.16 * (fade(f, 34, 38) - fade(f, 38, 46));
    return p;
  }
  if (f < DASH) {
    const calm = fade(f, ROCK, ROCK + 6) - fade(f, DASH - 6, DASH);
    const w = acting("wonder", f - ROCK);
    return { ...w, x: LEFT, lean: w.lean * calm, yaw: w.yaw * calm, roll: w.roll * calm };
  }
  if (f < SPIN) {
    const t = f - DASH;
    return {
      ...p,
      x: kf(t, [[0, LEFT], [10, LEFT - 0.35], [24, RIGHT]]),
      lean: kf(t, [[0, 0], [10, 0.22], [15, -0.42], [22, -0.3], [28, 0.34], [38, 0]]),
      squash: kf(t, [[0, 0], [10, 0.7], [16, -0.5], [28, 0.5], [38, 0]]),
      yaw: kf(t, [[0, 0], [10, 0.7], [24, 0.7], [36, 0]]),
    };
  }
  if (f < MELT) {
    const t = f - SPIN;
    return {
      ...p,
      x: RIGHT,
      lean: 0,
      hop: Math.sin(fade(t, 7, 29) * Math.PI) * 1.5,
      yaw: kf(t, [[6, 0], [28, 4 * Math.PI]]),
      squash: kf(t, [[0, 0], [6, 1.1], [10, -0.8], [24, -0.4], [31, 1.3], [38, 0]]),
    };
  }
  if (f < HOPS) {
    const t = f - MELT;
    return {
      ...p,
      x: RIGHT,
      lean: 0.05 * Math.sin(t / 7) * fade(t, 0, 10),
      pitch: kf(t, [[0, 0], [22, -0.35], [38, -0.35], [44, 0]]),
      squash: kf(t, [[0, 0], [22, 2.3], [38, 2.45], [44, -1.1], [50, 0]]),
    };
  }
  if (f < SURE) {
    const t = f - HOPS;
    // Three hops back to the middle; it only travels while in the air.
    const n = Math.floor(t / BEAT);
    const air = Math.min(1, ((t % BEAT) / BEAT) / 0.8);
    return {
      ...p,
      ...bounceHop(t),
      x: RIGHT * (1 - (n + air) / 3),
      yaw: -0.5 * (fade(t, 0, 5) - fade(t, 40, 47)),
      lean: 0.12 * Math.sin(air * Math.PI),
    };
  }
  return acting("sure", f - SURE);
};

// Rolls in as a ball, stands up, then runs the dash.
const legsAt = (f: number): Legs => {
  if (f < ROCK) return { grow: pop(f, 34) };
  if (f >= DASH + 10 && f < DASH + 26) return walk(f - DASH, 3, 0.7).legs;
  return {};
};

const bounceHop = (t: number) => {
  const u = (t % BEAT) / BEAT;
  return {
    hop: u < 0.8 ? Math.sin((u / 0.8) * Math.PI) * 0.8 : 0,
    squash: u < 0.8 ? -0.4 * Math.sin((u / 0.8) * Math.PI) : Math.sin(((u - 0.8) / 0.2) * Math.PI),
  };
};

export const Hero3DActs: React.FC = () => {
  useFontsSettled();
  const f = useCurrentFrame();
  const pose = poseAt(f);
  const late = poseAt(Math.max(0, f - 2)); // the mark drags two frames behind
  const now = moodAt(f, BEATS);
  const i = LABELS.reduce((best, [at], n) => (f >= at ? n : best), 0);
  const start = LABELS[i][0];
  const stuck = inside(f, MELT, HOPS) ? pop(f, MELT + 8) - fade(f, MELT + 38, MELT + 46) : 0;
  return (
    <AbsoluteFill>
      <BrandBackground />
      <Hero3DStage width={1920} height={1080} size={270}>
        <group position={[0, -0.4, 0]}>
          <MarkHeroModel
            mood={now.mood}
            from={now.from}
            turn={now.turn}
            {...pose}
            yaw={pose.yaw + 0.15}
            trail={{ x: late.x, hop: late.hop }}
            trick={stuck ? "loading" : undefined}
            spin={(f - MELT) * 0.2}
            morph={stuck}
            blink={Math.max(0, 1 - Math.abs(f - 42) / 3)}
            legs={legsAt(f)}
            sway={(pose.x - late.x) * 0.45 + Math.sin(f / 6) * 0.05}
          />
        </group>
      </Hero3DStage>
      <div
        style={{
          position: "absolute", bottom: 90, width: "100%", textAlign: "center",
          fontFamily: FONTS.body, fontWeight: 700, fontSize: 60, color: COLORS.fg,
          opacity: i ? fade(f, start, start + 5) : 1,
        }}
      >
        {LABELS[i][1]}
      </div>
    </AbsoluteFill>
  );
};
