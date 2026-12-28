// The cut from the opener into the story: at real speed, then slowed down.
import { AbsoluteFill, Freeze, Html5Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { MonoLabel } from "../../../shorts/parts";
import { OPENER_SOUND } from "../opener";
import { Hero3DElements } from "./Elements";

const FROM = 50; // the end of the opener
const REAL = 65;
const SLOW_FROM = 68;
const SLOW = 3;
export const IRIS_DEMO_FRAMES = REAL + 38 * SLOW;

export const Hero3DIris: React.FC = () => {
  const f = useCurrentFrame();
  const slow = f >= REAL;
  return (
    <AbsoluteFill>
      <Freeze frame={slow ? SLOW_FROM + Math.floor((f - REAL) / SLOW) : FROM + f}>
        <Hero3DElements />
      </Freeze>
      {slow && (
        <div style={{ position: "absolute", top: 1740, left: 72, padding: "12px 24px", borderRadius: 14, backgroundColor: "#0E1C2C" }}>
          <MonoLabel size={28}>{"// 慢動作"}</MonoLabel>
        </div>
      )}
      <Sequence durationInFrames={REAL}>
        <Html5Audio src={staticFile(`sfx/${OPENER_SOUND.file}`)} startFrom={FROM} volume={OPENER_SOUND.volume} />
      </Sequence>
    </AbsoluteFill>
  );
};
