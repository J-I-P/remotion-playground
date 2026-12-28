// The hero on short round legs: growing them, then on the move.
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BrandBackground } from "../../../brand/BrandBackground";
import { useFontsSettled } from "../../../brand/fonts";
import { COLORS, FONTS } from "../../../brand/tokens";
import { fade, kf } from "../../anim";
import { acting, walk } from "../acting";
import { MarkHeroModel, type MarkHeroProps, moodAt } from "../MarkHero";
import { Hero3DStage, type Mood } from "../model";

const GROW = 28;
const WALK = 84;
const JUMP = 164;
const SIT = 214;
const ROLL = 282;
export const LEGS_FRAMES = 366;

const LABELS: [number, string][] = [
  [0, "現在"], [GROW, "長出小短腿"], [WALK, "搖搖擺擺走路"], [JUMP, "蹬腿跳"], [SIT, "坐下來踢腳"], [ROLL, "收腿滾走，再站起來"],
];
const BEATS: [number, Mood][] = [[0, "calm"], [GROW, "happy"], [WALK, "calm"], [JUMP, "happy"], [SIT, "calm"], [ROLL + 56, "sure"]];

const RIGHT = 3;

type Moving = Omit<MarkHeroProps, "mood" | "from" | "turn">;

const poseAt = (f: number): Moving => {
  if (f < WALK) {
    const t = f - GROW;
    return {
      yaw: 0.15 + 0.45 * fade(f, WALK - 8, WALK),
      squash: kf(t, [[0, 0], [6, 0.9], [11, -0.7], [18, 0.4], [24, 0]]) + 0.1 * Math.sin(f / 5),
      hop: 0.35 * Math.sin(fade(t, 6, 16) * Math.PI),
      legs: t < 6 ? null : { grow: fade(t, 6, 12) },
    };
  }
  if (f < JUMP) {
    const t = f - WALK;
    const step = walk(t, 7);
    const on = 1 - fade(f, JUMP - 8, JUMP);
    return {
      x: RIGHT * fade(t, 0, 74),
      yaw: 0.15 + 0.45 * on,
      hop: step.hop * on,
      lean: step.lean * on,
      legs: on === 1 ? step.legs : {},
      arms: on === 1 ? step.arms : undefined,
    };
  }
  if (f < SIT) {
    const t = f - JUMP;
    const air = Math.sin(fade(t, 9, 31) * Math.PI);
    const kick = 0.75 * air * Math.sin(t * 0.75);
    return {
      x: RIGHT * (1 - fade(t, 9, 31)),
      yaw: 0.15 - 0.6 * (fade(t, 2, 9) - fade(t, 30, 38)),
      hop: 0.6 * air,
      squash: kf(t, [[0, 0], [8, 1.1], [12, -0.7], [26, -0.3], [33, 1.1], [41, 0]]),
      legs: { left: { swing: kick }, right: { swing: -kick } },
    };
  }
  if (f < ROLL) {
    const t = f - SIT;
    const sit = fade(t, 4, 12) - fade(t, 60, 67);
    return {
      yaw: 0.15,
      lean: 0.07 * Math.sin(t / 6) * sit,
      squash: kf(t, [[0, 0], [12, 0.8], [18, 0.1], [60, 0.1], [67, 0]]),
      legs: {
        sit,
        left: { swing: 0.28 * Math.sin(t / 3) * sit },
        right: { swing: -0.28 * Math.sin(t / 3) * sit },
      },
    };
  }
  const t = f - ROLL;
  const out = 1 - fade(t, 0, 7) + fade(t, 50, 56);
  // One radius of travel turns the ball by one radian; a full turn ends face up.
  const turn = 2 * Math.PI * (fade(t, 8, 28) - fade(t, 28, 50));
  const sure = acting("sure", t - 56);
  return {
    x: turn * 0.5,
    roll: -turn,
    ...(t >= 56 ? { hop: sure.hop, lean: sure.lean, squash: sure.squash } : { squash: 0.4 * Math.sin(fade(t, 0, 8) * Math.PI) }),
    yaw: 0.15,
    legs: { grow: Math.max(0, out) },
  };
};

const Actor: React.FC<{ at: number }> = ({ at }) => {
  const now = moodAt(at, BEATS);
  const pose = poseAt(at);
  const late = poseAt(Math.max(0, at - 2));
  return (
    <MarkHeroModel
        {...pose}
        mood={now.mood}
        from={now.from}
        turn={now.turn}
        trail={{ x: late.x ?? 0, hop: late.hop ?? 0 }}
        blink={Math.max(0, 1 - Math.abs((at % 90) - 70) / 3)}
        sway={Math.sin(at / 6) * 0.05}
      />
  );
};

export const Hero3DLegs: React.FC = () => {
  useFontsSettled();
  const f = useCurrentFrame();
  const label = LABELS.reduce((best, l) => (f >= l[0] ? l : best));
  return (
    <AbsoluteFill>
      <BrandBackground />
      <Hero3DStage width={1920} height={1080} size={380}>
        <group position={[0, -0.6, 0]}>
          <Actor at={f} />
        </group>
      </Hero3DStage>
      <div
        style={{
          position: "absolute", bottom: 70, width: "100%", textAlign: "center", fontFamily: FONTS.body,
          fontWeight: 700, fontSize: 60, color: COLORS.fg, opacity: label[0] ? fade(f, label[0], label[0] + 5) : 1,
        }}
      >
        {label[1]}
      </div>
    </AbsoluteFill>
  );
};
