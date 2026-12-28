// Reference clips of the 3D hero. A separate entry, so they never show up
// among the episodes: npx remotion studio src/story/hero3d/demo/index.tsx
import { Composition, registerRoot, Still } from "remotion";
import { ACTS_FRAMES, Hero3DActs } from "./Acts";
import { ARMS_FRAMES, Hero3DArms } from "./Arms";
import { CUTS_FRAMES, Hero3DCuts } from "./Cuts";
import { ELEMENTS_FRAMES, Hero3DElements } from "./Elements";
import { Hero3DIris, IRIS_DEMO_FRAMES } from "./Iris";
import { END_FRAMES, Hero3DEnd } from "./End";
import { Hero3DKit, KIT_FRAMES } from "./Kit";
import { Hero3DLegs, LEGS_FRAMES } from "./Legs";
import { Hero3DMoods, MOODS_FRAMES } from "./Moods";
import { Hero3DPoint, POINT_FRAMES } from "./Point";
import { Hero3DProgress, PROGRESS_FRAMES } from "./Progress";
import { Hero3DStill, type StillProps } from "./Still";
import { Hero3DTricks, TRICKS_FRAMES } from "./Tricks";

const SIZE = { fps: 30, width: 1920, height: 1080 };

registerRoot(() => (
  <>
    <Composition id="Hero3DActs" component={Hero3DActs} durationInFrames={ACTS_FRAMES} {...SIZE} />
    <Composition id="Hero3DLegs" component={Hero3DLegs} durationInFrames={LEGS_FRAMES} {...SIZE} />
    <Composition id="Hero3DArms" component={Hero3DArms} durationInFrames={ARMS_FRAMES} {...SIZE} />
    <Composition id="Hero3DMoods" component={Hero3DMoods} durationInFrames={MOODS_FRAMES} {...SIZE} />
    <Composition id="Hero3DTricks" component={Hero3DTricks} durationInFrames={TRICKS_FRAMES} {...SIZE} />
    <Composition id="Hero3DKit" component={Hero3DKit} durationInFrames={KIT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Hero3DElements" component={Hero3DElements} durationInFrames={ELEMENTS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Hero3DProgress" component={Hero3DProgress} durationInFrames={PROGRESS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Hero3DIris" component={Hero3DIris} durationInFrames={IRIS_DEMO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Hero3DCuts" component={Hero3DCuts} durationInFrames={CUTS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Hero3DPoint" component={Hero3DPoint} durationInFrames={POINT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Hero3DEnd" component={Hero3DEnd} durationInFrames={END_FRAMES} fps={30} width={1080} height={1920} />
    <Still
      id="Hero3DStill"
      component={Hero3DStill}
      width={1024}
      height={1024}
      defaultProps={{ mood: "calm", trick: null } as StillProps}
    />
  </>
));
