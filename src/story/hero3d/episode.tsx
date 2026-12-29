// What every 3D-hero episode does the same way: the two scene changes (the
// lens after the opener, the blocks into Build it), the key point card that
// pauses the story, and the sounds that go with them.
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BrandBackground } from "../../brand/BrandBackground";
import { fade } from "../anim";
import type { Sfx } from "../StoryShort";
import { HeroPoint, type PointAct } from "./kit";
import { OPENER_HERO, OPENER_SOUND } from "./opener";
import { LensGlass, TRANSITIONS } from "./transitions";

const { blocks, lens } = TRANSITIONS;

// The first scene is still opening behind the glass for this many frames.
export const LENS_IN = 18;
// The hero has to be off the summary by then: he drops in with the blocks.
export const BLOCKS_CUT = blocks.cut;

// The stage holds still at story beat `at` while the key point card plays.
export const holdFor = (at: number, len = 100) => ({
  at,
  len,
  // story beat → frame of the scene, and back
  on: (t: number) => (t >= at ? t + len : t),
  until: (t: number) => (t > at ? t + len : t), // for things that end at the card
  beatAt: (frame: number) => (frame < at ? frame : Math.max(at, frame - len)),
  // how much of the stage's own hero to show: he steps out while the card has him
  heroOpacity: (frame: number) => 1 - fade(frame, at, at + 6) + fade(frame, at + len - 8, at + len),
});
export type Hold = ReturnType<typeof holdFor>;

// Put it last in the stage. It hides the stage before the card comes in, and
// until the card has left.
export const KeyPoint: React.FC<{ hold: Hold; text: string; act?: PointAct }> = ({ hold, text, act }) => (
  <Sequence from={hold.at} durationInFrames={hold.len}>
    <KeyPointCard end={hold.len} text={text} act={act} />
  </Sequence>
);
const KeyPointCard: React.FC<{ end: number; text: string; act?: PointAct }> = ({ end, text, act }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: Math.min(fade(f, 0, 6), 1 - fade(f, end - 8, end)) }}>
      <BrandBackground />
      <Sequence from={6} style={{ opacity: 1 - fade(f, end - 16, end - 8) }}>
        <HeroPoint text={text} act={act} />
      </Sequence>
    </AbsoluteFill>
  );
};

// For <StoryShort cuts>. `hook` and `build` are the frames where those parts start.
export const HeroCuts: React.FC<{ hook: number; build: number }> = ({ hook, build }) => (
  <>
    <Sequence from={hook - lens.cut} durationInFrames={lens.frames}>
      <LensGlass {...OPENER_HERO} />
    </Sequence>
    <Sequence from={build - blocks.cut} durationInFrames={blocks.frames}>
      <blocks.Piece />
    </Sequence>
  </>
);

// `point` is the frame where the key point card starts.
export const heroSounds = (at: { hook: number; point: number; build: number; end: number }): Sfx[] => [
  { ...OPENER_SOUND, length: 60 },
  { file: lens.sound, at: at.hook - lens.cut, volume: 0.6, length: 78 },
  { file: "point.wav", at: at.point + 6, volume: 0.6, length: 54 },
  { file: blocks.sound, at: at.build - blocks.cut, volume: 0.6, length: 72 },
  { file: "end.wav", at: at.end + 6, volume: 0.6, length: 120 },
];
