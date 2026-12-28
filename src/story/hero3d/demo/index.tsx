// Reference clips of the 3D hero. A separate entry, so they never show up
// among the episodes: npx remotion studio src/story/hero3d/demo/index.tsx
import { Composition, registerRoot } from "remotion";
import { ACTS_FRAMES, Hero3DActs } from "./Acts";
import { Hero3DMoods, MOODS_FRAMES } from "./Moods";
import { Hero3DTricks, TRICKS_FRAMES } from "./Tricks";

const SIZE = { fps: 30, width: 1920, height: 1080 };

registerRoot(() => (
  <>
    <Composition id="Hero3DActs" component={Hero3DActs} durationInFrames={ACTS_FRAMES} {...SIZE} />
    <Composition id="Hero3DMoods" component={Hero3DMoods} durationInFrames={MOODS_FRAMES} {...SIZE} />
    <Composition id="Hero3DTricks" component={Hero3DTricks} durationInFrames={TRICKS_FRAMES} {...SIZE} />
  </>
));
