// The hero with short round arms: growing them, then what they are good for.
import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { BrandBackground } from "../../../brand/BrandBackground";
import { useFontsSettled } from "../../../brand/fonts";
import { BRAND, COLORS, FONTS } from "../../../brand/tokens";
import { fade, kf, pop } from "../../anim";
import { acting, walk } from "../acting";
import { MarkHeroModel, moodAt } from "../MarkHero";
import { type Arms, Hero3DStage, type Mood, riseOf, Stroke } from "../model";

const GROW = 28;
const WAVE = 72;
const SEARCH = 122;
const SCARED = 178;
const CARRY = 224;
const SURE = 300;
const TUCK = 352;
export const ARMS_FRAMES = 392;

const LABELS: [number, string][] = [
  [0, "平常收起來"], [GROW, "需要時伸出來"], [WAVE, "揮手打招呼"], [SEARCH, "拿放大鏡找原因"],
  [SCARED, "嚇到舉雙手"], [CARRY, "抱著信去送"], [SURE, "比讚"], [TUCK, "用完收回去"],
];
const BEATS: [number, Mood][] = [
  [0, "calm"], [GROW, "happy"], [WAVE, "happy"], [SEARCH, "plain"], [SCARED, "alarmed"], [CARRY, "calm"], [SURE, "sure"], [TUCK, "calm"],
];

type Angles = [number, number, number, number]; // left raise, left forward, right raise, right forward
const armsIn = (part: number, t: number): Angles => {
  switch (part) {
    case WAVE:
      return [0.65, 0, 2.2 + 0.4 * Math.sin(t / 2.2), 0];
    case SEARCH:
      return [0.65, 0, 1.9, 0.15];
    case SCARED:
      return [2.3 + 0.1 * Math.sin(t * 2.4), 0, 2.3 - 0.1 * Math.sin(t * 2.4), 0];
    case CARRY:
      return [0.36, 1.05, 0.36, 1.05];
    case SURE:
      return [0.65, 0, 1.85, 0.1];
    case GROW: // flaps both, pleased with them
      return [1.2 + 0.6 * Math.sin(t / 2), 0, 1.2 + 0.6 * Math.sin(t / 2), 0];
    default:
      return [0.65, 0, 0.65, 0];
  }
};

const armsAt = (f: number): Arms | null => {
  if (f < GROW + 6) return null;
  const i = LABELS.reduce((best, [at], n) => (f >= at ? n : best), 0);
  const [start] = LABELS[i];
  const now = armsIn(start, f - start);
  const before = armsIn(LABELS[i - 1][0], start - LABELS[i - 1][0]);
  const k = pop(f, start);
  const [a, b, c, d] = now.map((v, n) => before[n] + (v - before[n]) * k);
  return { grow: pop(f, GROW + 6) - fade(f, TUCK + 4, TUCK + 12), left: { raise: a, forward: b }, right: { raise: c, forward: d } };
};

const FLAP = [[-0.73, 0.24], [0, -0.05], [0.73, 0.24]].map(([x, y]) => new THREE.Vector3(x, y, 0.06));

const Letter: React.FC = () => (
  <group>
    <mesh>
      <boxGeometry args={[1.6, 0.62, 0.1]} />
      <meshBasicMaterial color={BRAND.paper} />
    </mesh>
    {[0, 1].map((i) => (
      <Stroke key={i} points={[FLAP[i], FLAP[i].clone().lerp(FLAP[i + 1], 0.5), FLAP[i + 1]]} width={0.03} color={BRAND.orange} />
    ))}
  </group>
);

export const Hero3DArms: React.FC = () => {
  useFontsSettled();
  const f = useCurrentFrame();
  const now = moodAt(f, BEATS);
  const t = f - now.since;
  const calm = acting("calm", f);
  const carrying = f >= CARRY && f < SURE;
  const step = walk(t, 7);
  const going = carrying ? fade(t, 10, 12) - fade(t, 66, 68) : 0;
  const act =
    now.mood === "alarmed" || now.mood === "sure" ? acting(now.mood, t) : { ...calm, lean: calm.lean + (f >= WAVE && f < SEARCH ? 0.06 * Math.sin(t / 5) : 0) };
  const grow = kf(f - GROW, [[0, 0], [6, 0.8], [11, -0.5], [18, 0]]);
  const x = carrying ? 2.2 * Math.sin(fade(t, 10, 68) * Math.PI) : 0;
  const search = f >= SEARCH && f < SCARED;
  const lean = act.lean + step.lean * going * 0.6;
  const facing = fade(t, 10, 16) - 2 * fade(t, 36, 42) + fade(t, 62, 68);
  const yaw = 0.12 + act.yaw * 0.6 + (search ? 0.35 * Math.sin(t / 9) : 0) + (carrying ? 0.4 * facing : 0);
  const lift = pop(f, CARRY + 2) * (1 - fade(f, SURE - 8, SURE - 1));
  const label = LABELS.reduce((best, l) => (f >= l[0] ? l : best));
  return (
    <AbsoluteFill>
      <BrandBackground />
      <Hero3DStage width={1920} height={1080} size={380}>
        <group position={[0, -0.6, 0]}>
          <MarkHeroModel
            {...act}
            mood={now.mood}
            from={now.from}
            turn={now.turn}
            squash={act.squash + grow}
            x={x + act.x}
            hop={act.hop + step.hop * going}
            lean={lean}
            yaw={yaw}
            legs={going === 1 ? step.legs : {}}
            arms={armsAt(f)}
            trick={search ? "search" : undefined}
            morph={search ? pop(f, SEARCH) - fade(f, SCARED - 7, SCARED) : 0}
            marked={!(f >= CARRY && f < SURE - 1)}
            blink={Math.max(0, 1 - Math.abs((f % 90) - 60) / 3)}
            sway={Math.sin(f / 6) * 0.05}
          />
          {lift > 0.01 && carrying && (
            <group position={[x, step.hop * going, 0]} rotation={[0, 0, lean]}>
              <group position={[0, 1 + riseOf({}), 0]} rotation={[0, yaw, 0]}>
                <group position={[0, -0.66, 0.96]} rotation={[0.12, 0, 0]} scale={lift}>
                  <Letter />
                </group>
              </group>
            </group>
          )}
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
