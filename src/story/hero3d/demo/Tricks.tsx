// The hero's signature trick: the mark above it turns into whatever the
// story needs, then curls back to rest.
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BrandBackground } from "../../../brand/BrandBackground";
import { useFontsSettled } from "../../../brand/fonts";
import { COLORS, FONTS } from "../../../brand/tokens";
import { fade, pop, prog } from "../../anim";
import { Hero3DStage, type Mood } from "../model";
import { MarkHeroModel, type Trick, TRICKS } from "../MarkHero";

const EACH = 48;
export const TRICKS_FRAMES = EACH * TRICKS.length;

const SHOW: Record<Trick, { name: string; use: string; mood: Mood }> = {
  search: { name: "放大鏡", use: "查資料、找原因", mood: "plain" },
  signal: { name: "電波", use: "連線、收訊息", mood: "calm" },
  love: { name: "愛心", use: "成功、道謝", mood: "happy" },
  spark: { name: "閃電", use: "加速、有靈感", mood: "sure" },
  loading: { name: "轉圈", use: "當機、等待中", mood: "worried" },
};

export const Hero3DTricks: React.FC = () => {
  useFontsSettled();
  const f = useCurrentFrame();
  const trick = TRICKS[Math.min(TRICKS.length - 1, Math.floor(f / EACH))];
  const at = f % EACH;
  const morph = pop(at, 5) - prog(at, [EACH - 8, EACH - 1]);
  const on = at >= 5 && at < EACH - 5;
  return (
    <AbsoluteFill>
      <BrandBackground />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1150, height: 1080 }}>
        <Hero3DStage width={1150} height={1080} size={330}>
          <group position={[0, -0.7, 0]}>
            <MarkHeroModel
              mood={on ? SHOW[trick].mood : "calm"}
              from="calm"
              turn={0}
              trick={trick}
              morph={morph}
              yaw={trick === "search" ? 0.22 + Math.sin(fade(at, 12, 40) * Math.PI * 2) * 0.4 : 0.22}
              hop={Math.sin(fade(at, 3, 13) * Math.PI) * 0.2}
              squash={0.5 * (fade(at, 0, 3) - fade(at, 3, 6))}
              spin={at * 0.2}
              sway={trick === "loading" ? 0 : Math.sin(f / 5) * 0.06}
            />
          </group>
        </Hero3DStage>
      </div>
      {TRICKS.map((t) => {
        const lit = t === trick;
        return (
          <div
            key={t}
            style={{
              position: "absolute", left: 1150, top: 170 + TRICKS.indexOf(t) * 152, width: 620, height: 130,
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "0 40px", boxSizing: "border-box", borderRadius: 16, fontFamily: FONTS.body,
              backgroundColor: lit ? COLORS.accent : COLORS.surface,
              color: lit ? COLORS.onAccent : COLORS.fg,
            }}
          >
            <span style={{ fontWeight: 700, fontSize: 48 }}>{SHOW[t].name}</span>
            <span style={{ fontWeight: 500, fontSize: 34 }}>{SHOW[t].use}</span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
