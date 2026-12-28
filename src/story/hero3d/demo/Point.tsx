// The key point card on its own, with a short line and a longer one.
import { AbsoluteFill, Html5Audio, Sequence, staticFile } from "remotion";
import { BrandBackground } from "../../../brand/BrandBackground";
import { useFontsSettled } from "../../../brand/fonts";
import { HeroPoint } from "../kit";

const CARDS = ["DNS 幫你把網址\n換成「IP 位址」", "IP 找到電腦\nPort 找到「哪個程式」\n兩個都要有"];
const EACH = 110;
export const POINT_FRAMES = EACH * CARDS.length;

export const Hero3DPoint: React.FC = () => {
  useFontsSettled();
  return (
    <AbsoluteFill>
      <BrandBackground />
      {CARDS.map((text, i) => (
        <Sequence key={text} from={i * EACH + 8} durationInFrames={EACH - 8}>
          <HeroPoint text={text} />
          <Html5Audio src={staticFile("sfx/point.wav")} volume={0.7} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
