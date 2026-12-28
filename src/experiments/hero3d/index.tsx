// Separate entry, so the experiment never shows up among the episodes:
// npx remotion studio src/experiments/hero3d/index.tsx
import { Composition, registerRoot } from "remotion";
import { COMPARE_FRAMES, Hero3DCompare } from "./Compare";
import { Hero3DLooks, LOOKS_FRAMES } from "./Looks";
import { ACTS_FRAMES, Hero3DActs } from "./Acts";
import { Hero3DMoods, MOODS_FRAMES } from "./Moods";
import { Hero3DTricks, TRICKS_FRAMES } from "./Tricks";

registerRoot(() => (
  <>
    <Composition
      id="Hero3DCompare"
      component={Hero3DCompare}
      durationInFrames={COMPARE_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="Hero3DLooks"
      component={Hero3DLooks}
      durationInFrames={LOOKS_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="Hero3DMoods"
      component={Hero3DMoods}
      durationInFrames={MOODS_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="Hero3DTricks"
      component={Hero3DTricks}
      durationInFrames={TRICKS_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="Hero3DActs"
      component={Hero3DActs}
      durationInFrames={ACTS_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
  </>
));
