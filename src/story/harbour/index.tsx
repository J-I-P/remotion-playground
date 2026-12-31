// Test clip of the watercolor captain in real 3D. A separate entry, so it never
// shows up among the episodes: npx remotion studio src/story/harbour/index.tsx
import { Composition, registerRoot } from "remotion";
import { Harbour } from "./Harbour";
import { FRAMES } from "./rig";

registerRoot(() => <Composition id="HarbourTest" component={Harbour} durationInFrames={FRAMES} fps={30} width={1920} height={1080} />);
