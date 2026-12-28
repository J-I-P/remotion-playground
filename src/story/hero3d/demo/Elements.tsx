// The shared pieces of a new episode, in order, on a few lines from the DNS
// episode: opener, cut, top bar with captions, scene change, key point, end.
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BrandBackground } from "../../../brand/BrandBackground";
import { useFontsSettled } from "../../../brand/fonts";
import { fade } from "../../anim";
import { StoryCaptions } from "../../Captions";
import { EndCard } from "../../EndCard";
import { Hero3D } from "../Hero3D";
import { HeroProgress } from "../HeroProgress";
import { HeroPoint, HeroWipe, WIPE_CUT, WIPE_FRAMES } from "../kit";
import { HERO_OPENER_FRAMES, HeroOpener, OPENER_HERO, OPENER_SOUND } from "../opener";
import { LensGlass, TRANSITIONS } from "../transitions";

const { lens } = TRANSITIONS;
const SCENE = HERO_OPENER_FRAMES;
const POINT = SCENE + 130;
const END = POINT + 100;
export const ELEMENTS_FRAMES = END + 130;

export const Hero3DElements: React.FC = () => {
  useFontsSettled();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <BrandBackground />
      <Sequence durationInFrames={SCENE}>
        <HeroOpener episode={2} title={"打網址，電腦怎麼知道\n要去「哪裡」？"} />
      </Sequence>
      <Sequence from={SCENE} durationInFrames={POINT - SCENE}>
        <Hero3D x={540} y={1080} size={260} beats={[[0, "calm"], [44, "wonder"], [90, "sure"]]} />
      </Sequence>
      <Sequence from={POINT} durationInFrames={END - POINT}>
        <Sequence from={14} layout="none">
          <HeroPoint text={"DNS 幫你把網址\n換成「IP 位址」"} />
        </Sequence>
      </Sequence>
      <StoryCaptions
        captions={[
          { from: SCENE + 24, to: SCENE + 82, label: "// Ask why", text: "電腦只認得「IP 位址」\n不認得網址" },
          { from: SCENE + 82, to: POINT, label: "// Pin it down", text: "所以要先找人問：\n這個網址「住哪裡」？" },
        ]}
      />
      {f >= SCENE && f < END && (
        <HeroProgress fills={[fade(f, SCENE, SCENE + 82), fade(f, SCENE + 82, POINT + 50), fade(f, POINT + 50, END)]} />
      )}
      <Sequence from={END}>
        <EndCard duration={ELEMENTS_FRAMES - END} title="網址怎麼變成地址？" subtitle="DNS 就像網路的查號台" chips={["網址", "DNS", "IP 位址"]} titleSize={84} hero3d />
      </Sequence>
      <Sequence from={SCENE - lens.cut} durationInFrames={lens.frames}>
        <LensGlass {...OPENER_HERO} />
      </Sequence>
      {[POINT, END].map((at) => (
        <Sequence key={at} from={at - WIPE_CUT} durationInFrames={WIPE_FRAMES}>
          <HeroWipe />
        </Sequence>
      ))}
      <Html5Audio src={staticFile(`sfx/${OPENER_SOUND.file}`)} volume={OPENER_SOUND.volume} />
    </AbsoluteFill>
  );
};
