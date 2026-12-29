// The key point card on its own, once for each thing he can do on it.
import { AbsoluteFill, Html5Audio, Sequence, staticFile } from "remotion";
import { BrandBackground } from "../../../brand/BrandBackground";
import { useFontsSettled } from "../../../brand/fonts";
import { HeroPoint, type PointAct } from "../kit";

const CARDS: { act: PointAct; text: string }[] = [
  { act: "thumb", text: "比讚\n「懂了」就用這個" },
  { act: "cheer", text: "歡呼\n講到「好消息」" },
  { act: "sit", text: "坐著踢腳\n「慢慢整理」重點" },
  { act: "look", text: "拿放大鏡\n提醒「看仔細」" },
  { act: "warn", text: "嚇一跳\n小心「容易搞錯」" },
];
const EACH = 90;
export const POINT_FRAMES = EACH * CARDS.length;

export const Hero3DPoint: React.FC = () => {
  useFontsSettled();
  return (
    <AbsoluteFill>
      <BrandBackground />
      {CARDS.map((card, i) => (
        <Sequence key={card.act} from={i * EACH + 4} durationInFrames={EACH - 4}>
          <HeroPoint {...card} />
          <Html5Audio src={staticFile("sfx/point.wav")} volume={0.7} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
