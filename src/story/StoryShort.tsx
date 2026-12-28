// The frame every story Short shares: background, scenes (children),
// captions, top bar, Ask / Pin / Build progress, tagline, music and SFX.
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BrandBackground } from "../brand/BrandBackground";
import { useFontsSettled } from "../brand/fonts";
import { StepProgress, TaglineFooter, TopBar } from "../shorts/parts";
import { fade } from "./anim";
import { type Caption, StoryCaptions } from "./Captions";
import { HeroProgress } from "./hero3d/HeroProgress";

// Plays `music` from another point in the file, so a track still fits after
// scenes were added or stretched. Frames: where in the film, where in the file.
export type MusicCue = { at: number; from: number };
const MUSIC_FADE = 8;

export type Sfx = { file: string; at: number; volume: number; length?: number }; // length in frames, 30 if left out

export const StoryShort: React.FC<{
  // Frames where each part starts: the story after the opener (hook),
  // Pin it down, Build it, and the end card.
  marks: { hook: number; pin: number; build: number; end: number };
  captions: Caption[];
  music: string; // file in public/music
  cues?: MusicCue[]; // in order; without them the track just plays from the start
  sfx: Sfx[]; // files in public/sfx
  hero3d?: boolean; // new episodes: the 3D hero walks the progress bar at the top
  cuts?: React.ReactNode; // scene changes: they cover the captions and the top bar too
  children: React.ReactNode;
}> = ({ marks, captions, music, cues = [{ at: 0, from: 0 }], sfx, hero3d = false, cuts, children }) => {
  useFontsSettled();
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const chromeOut = Math.min(fade(frame, marks.hook - 6, marks.hook + 6), 1 - fade(frame, marks.end - 10, marks.end));
  const fills = [
    fade(frame, marks.hook, marks.pin),
    fade(frame, marks.pin, marks.build),
    fade(frame, marks.build, marks.end),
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

      {cues.map((cue, i) => {
        const last = i === cues.length - 1;
        const len = (last ? durationInFrames : cues[i + 1].at + MUSIC_FADE) - cue.at;
        return (
          <Sequence key={cue.at} from={cue.at} durationInFrames={len}>
            <Html5Audio
              src={staticFile(`music/${music}`)}
              startFrom={cue.from}
              volume={(f) => (i ? fade(f, 0, MUSIC_FADE) : 1) * (last ? 1 : 1 - fade(f, len - MUSIC_FADE, len))}
            />
          </Sequence>
        );
      })}

      {sfx.map((s, i) => (
        <Sequence key={i} from={s.at} durationInFrames={s.length ?? 30}>
          <Html5Audio src={staticFile(`sfx/${s.file}`)} volume={s.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
