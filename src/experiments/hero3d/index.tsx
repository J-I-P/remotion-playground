// Separate entry, so the experiment never shows up among the episodes:
// npx remotion studio src/experiments/hero3d/index.tsx
import { Composition, registerRoot } from "remotion";
import { COMPARE_FRAMES, Hero3DCompare } from "./Compare";

registerRoot(() => (
  <Composition
    id="Hero3DCompare"
    component={Hero3DCompare}
    durationInFrames={COMPARE_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
));
