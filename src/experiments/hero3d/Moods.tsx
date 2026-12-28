// Expression sheet for the chosen 3D hero: the seven moods the episodes use,
// one after another, with the kaomoji each one replaces.
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BrandBackground } from "../../brand/BrandBackground";
import { useFontsSettled } from "../../brand/fonts";
import { COLORS, FONTS } from "../../brand/tokens";
import { fade, inside } from "../../story/anim";
import { KAOMOJI_FONT } from "../../story/cast";
import { Hero3DStage, MOODS, type Mood } from "./Hero3D";
import { MarkHeroModel, moodAt } from "./MarkHero";

const EACH = 34;
export const MOODS_FRAMES = EACH * MOODS.length;

const NAME: Record<Mood, [string, string]> = {
  calm: ["平常", "(・ω・)"],
  plain: ["認真", "(・_・)"],
  wonder: ["疑惑", "(・_・?)"],
  worried: ["擔心", "(・_・;)"],
  alarmed: ["嚇到", "(°ロ°)!"],
  sure: ["懂了", "(・ω・)b"],
  happy: ["開心", "(＾▽＾)"],
};

export const Hero3DMoods: React.FC = () => {
  useFontsSettled();
  const f = useCurrentFrame();
  const beats = MOODS.map((m, i) => [i * EACH, m] as const);
  const now = moodAt(f, beats);
  const at = f % EACH;
  const jolt = now.mood === "alarmed" || now.mood === "sure" || now.mood === "happy";
  return (
    <AbsoluteFill>
      <BrandBackground />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1150, height: 1080 }}>
        <Hero3DStage width={1150} height={1080} size={330}>
          <group position={[0, -0.7, 0]}>
            <MarkHeroModel
              {...now}
              yaw={0.22}
              roll={now.mood === "wonder" ? -0.12 : 0}
              hop={jolt ? Math.sin(fade(at, 2, 13) * Math.PI) * 0.35 : 0}
              squash={jolt ? fade(at, 12, 15) * 0.6 - fade(at, 15, 21) * 0.6 : 0}
              blink={now.mood === "calm" ? Math.max(0, 1 - Math.abs(at - 18) / 3) : 0}
              sway={Math.sin(f / 6) * 0.06}
            />
          </group>
        </Hero3DStage>
      </div>
      {MOODS.map((m, i) => {
        const on = inside(f, i * EACH, (i + 1) * EACH);
        return (
          <div
            key={m}
            style={{
              position: "absolute", left: 1150, top: 120 + i * 122, width: 620, height: 104,
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "0 36px", boxSizing: "border-box", borderRadius: 16,
              backgroundColor: on ? COLORS.accent : COLORS.surface,
              color: on ? COLORS.onAccent : COLORS.fg,
            }}
          >
            <span style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 44 }}>{NAME[m][0]}</span>
            <span style={{ fontFamily: KAOMOJI_FONT, fontSize: 40, whiteSpace: "pre" }}>{NAME[m][1]}</span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
