// The frame every story Short shares: background, scenes (children),
// captions, top bar, Ask / Pin progress, tagline, music and SFX.
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BrandBackground } from "../brand/BrandBackground";
import { useFontsSettled } from "../brand/fonts";
import { StepProgress, TaglineFooter, TopBar } from "../shorts/parts";
import { fade } from "./anim";
import { type Caption, StoryCaptions } from "./Captions";
import { HeroProgress } from "./hero3d/HeroProgress";

export type Sfx = { file: string; at: number; volume: number; length?: number }; // length in frames, 30 if left out

export const StoryShort: React.FC<{
  // Frames where each part starts: the story after the opener (hook),
  // Pin it down, and the end card. Shorts have no Build it part any more: trying
  // things out belongs to the long films. `build` is only for a film that has one.
  marks: { hook: number; pin: number; build?: number; end: number };
  captions: Caption[];
  music: string; // file in public/music
  sfx: Sfx[]; // files in public/sfx
  hero3d?: boolean; // new episodes: the 3D hero walks the progress bar at the top
  cuts?: React.ReactNode; // scene changes: they cover the captions and the top bar too
  children: React.ReactNode;
}> = ({ marks, captions, music, sfx, hero3d = false, cuts, children }) => {
  useFontsSettled();
  const frame = useCurrentFrame();
  const chromeOut = Math.min(fade(frame, marks.hook - 6, marks.hook + 6), 1 - fade(frame, marks.end - 10, marks.end));
  const fills = [
    fade(frame, marks.hook, marks.pin),
    fade(frame, marks.pin, marks.build ?? marks.end),
    ...(marks.build === undefined ? [] : [fade(frame, marks.build, marks.end)]),
  ];
  return (
    <AbsoluteFill>
      <BrandBackground />

      {children}

      <StoryCaptions captions={captions} />

      {frame >= marks.hook - 6 &&
        frame < marks.end &&
        (hero3d ? <HeroProgress fills={fills} opacity={chromeOut} /> : <TopBar showClock opacity={chromeOut} />)}
      {!hero3d && <StepProgress fills={fills} opacity={chromeOut} />}
      <TaglineFooter opacity={chromeOut} />

      {cuts}

      <Html5Audio src={staticFile(`music/${music}`)} volume={1} />

      {sfx.map((s, i) => (
        <Sequence key={i} from={s.at} durationInFrames={s.length ?? 30}>
          <Html5Audio src={staticFile(`sfx/${s.file}`)} volume={s.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
