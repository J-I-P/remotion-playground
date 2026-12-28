// Drop-in for story/cast with a 3D Hero, used only by episode.config.ts
// to preview the 3D hero inside an existing episode without editing it.
import type { Hero as Hero2D } from "../../story/cast";
import { Hero3DModel, Hero3DStage, type Mood } from "./Hero3D";

export * from "../../story/cast";

const moodOf = (face: string): Mood =>
  /[?;；？]/.test(face) ? "wonder" : /[＾^▽]/.test(face) ? "happy" : "calm";

// The face now sits on the body, so the body takes the room the floating
// kaomoji used to need. It still stands on the same line.
const GROW = 1.6;

export const Hero: typeof Hero2D = ({ x, y, face, size = 110, squash = 0, tilt = 0, opacity = 1 }) => {
  const d = size * GROW;
  const box = d * 3;
  const mid = y + size / 2 - d / 2;
  return (
    <div style={{ position: "absolute", left: x - box / 2, top: mid - box / 2, width: box, height: box, opacity }}>
      <Hero3DStage width={box} height={box} size={d}>
        <Hero3DModel mood={moodOf(face)} yaw={0.35} roll={(-tilt * Math.PI) / 180} squash={squash} />
      </Hero3DStage>
    </div>
  );
};
