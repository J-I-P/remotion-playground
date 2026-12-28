// Every kit piece in the order an episode would use them.
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BrandBackground } from "../../../brand/BrandBackground";
import { useFontsSettled } from "../../../brand/fonts";
import { BRAND, COLORS, FONTS } from "../../../brand/tokens";
import { MonoLabel } from "../../../shorts/parts";
import { fade } from "../../anim";
import { EndCard } from "../../EndCard";
import { EpisodeOpener, OPENER_FRAMES } from "../../EpisodeOpener";
import { HeroCarry, HeroPeek, HeroPoint, HeroWaiting, HeroWipe, WIPE_CUT, WIPE_FRAMES } from "../kit";

const PARTS = [
  { name: "片頭", len: OPENER_FRAMES },
  { name: "送東西", len: 84 },
  { name: "等待", len: 84 },
  { name: "探頭提醒", len: 84 },
  { name: "重點卡", len: 84 },
  { name: "片尾", len: 130 },
] as const;
const START = PARTS.map((_, i) => PARTS.slice(0, i).reduce((t, p) => t + p.len, 0));
export const KIT_FRAMES = PARTS.reduce((t, p) => t + p.len, 0);

const LETTER_H = 120;
const Letter: React.FC = () => (
  <svg width={182} height={LETTER_H} viewBox="0 0 182 120">
    <rect width={182} height={120} rx={10} fill={BRAND.paper} />
    <path d="M10 12 L91 70 L172 12" fill="none" stroke={BRAND.orange} strokeWidth={7} strokeLinejoin="round" />
  </svg>
);

const Name: React.FC<{ children: string }> = ({ children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: 178, left: 80, opacity: fade(f, 0, 8) }}>
      <MonoLabel size={24}>{"// 小點素材"}</MonoLabel>
      <div style={{ marginTop: 14, fontFamily: FONTS.body, fontWeight: 700, fontSize: 60, color: COLORS.fg }}>{children}</div>
    </div>
  );
};

const Part: React.FC<{ i: number; children: React.ReactNode }> = ({ i, children }) => (
  <Sequence from={START[i]} durationInFrames={PARTS[i].len}>
    {i > 0 && i < 5 && <Name>{PARTS[i].name}</Name>}
    {children}
  </Sequence>
);

export const Hero3DKit: React.FC = () => {
  useFontsSettled();
  return (
    <AbsoluteFill>
      <BrandBackground />
      <Part i={0}>
        <EpisodeOpener episode={0} title={"小點可以\n幫影片做「什麼」？"} duration={PARTS[0].len} hero3d />
      </Part>
      <Part i={1}>
        <Sequence from={12} layout="none">
          <HeroCarry from={{ x: 180, y: 1080 }} to={{ x: 860, y: 1080 }} duration={62} itemHeight={LETTER_H}>
            <Letter />
          </HeroCarry>
        </Sequence>
      </Part>
      <Part i={2}>
        <HeroWaiting text="等對方回覆" duration={PARTS[2].len} />
      </Part>
      <Part i={3}>
        <Sequence from={12} layout="none">
          <HeroPeek text={"這裡很容易\n「搞混」喔！"} duration={PARTS[3].len - 12} />
        </Sequence>
      </Part>
      <Part i={4}>
        <HeroPoint text={"先確認對方\n「準備好了」再傳"} />
      </Part>
      <Part i={5}>
        <EndCard duration={PARTS[5].len} title="小點素材包" subtitle="每一集都可以直接拿來用" chips={["片頭", "轉場", "片尾"]} hero3d />
      </Part>
      {/* the wipe covers the cut into parts 1, 3 and 5 */}
      {[1, 3, 5].map((i) => (
        <Sequence key={i} from={START[i] - WIPE_CUT} durationInFrames={WIPE_FRAMES}>
          <HeroWipe />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
