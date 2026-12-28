// The cut from the opener into the story, played twice.
import { Freeze, Html5Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { OPENER_SOUND } from "../opener";
import { Hero3DElements } from "./Elements";

const FROM = 46; // the end of the opener
const LEN = 100;
export const IRIS_DEMO_FRAMES = LEN * 2;

export const Hero3DIris: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Freeze frame={FROM + (f % LEN)}>
        <Hero3DElements />
      </Freeze>
      {[0, LEN].map((at) => (
        <Sequence key={at} from={at} durationInFrames={LEN}>
          <Html5Audio src={staticFile(`sfx/${OPENER_SOUND.file}`)} startFrom={FROM} volume={OPENER_SOUND.volume} />
        </Sequence>
      ))}
    </>
  );
};
