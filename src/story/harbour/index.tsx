// Test clip: EP01's harbour and crow in the same 3D style as the hero. A separate
// entry, so it never shows up among the episodes:
// npx remotion studio src/story/harbour/index.tsx
import { Composition, registerRoot } from "remotion";
import { FRAMES, HarbourTest } from "./HarbourTest";

registerRoot(() => <Composition id="HarbourTest" component={HarbourTest} durationInFrames={FRAMES} fps={30} width={1920} height={1080} />);
