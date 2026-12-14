// EP01 燈塔上的抄寫員 (Forward Secrecy), 1920×1080. The storyboard lives in
// SCENE_* arrays; this file only lays shots end to end and adds subtitles.
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { useFontsSettled } from "../../brand/fonts";
import { SCENE_1, SCENE_2 } from "./fable2";
import { endingShots, SCENE_3, SCENE_4, scene5 } from "./tech";
import type { Shot } from "./types";
import { clamp, Subtitle } from "./ui";

export const FPS = 30;
const FADE = 8; // frames of fade in/out at every cut

export type Ending = "A" | "B";

export const episodeShots = (ending: Ending): Shot[] => [
  ...SCENE_1,
  ...SCENE_2,
  ...SCENE_3,
  ...SCENE_4,
  ...scene5(ending),
  ...endingShots(ending),
];

export const episodeFrames = (ending: Ending) =>
  episodeShots(ending).reduce((n, s) => n + Math.round(s.sec * FPS), 0);

const Fade: React.FC<{ frames: number; children: React.ReactNode }> = ({
  frames,
  children,
}) => {
  const f = useCurrentFrame();
  const o = Math.min(
    interpolate(f, [0, FADE], [0, 1], clamp),
    interpolate(f, [frames - FADE, frames], [1, 0], clamp),
  );
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

// Narration: one line for the shot, or several lines starting at given seconds.
const Lines: React.FC<{ say: NonNullable<Shot["say"]>; frames: number }> = ({ say, frames }) => {
  if (typeof say === "string") return <Subtitle text={say} duration={frames} />;
  return (
    <>
      {say.map(([at, text], i) => {
        const from = Math.round(at * FPS);
        const end = i + 1 < say.length ? Math.round(say[i + 1][0] * FPS) : frames;
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, end - from)} layout="none">
            <Subtitle text={text} duration={end - from} />
          </Sequence>
        );
      })}
    </>
  );
};

export const ForwardSecrecyEpisode: React.FC<{
  ending: Ending;
  subtitles?: boolean;
}> = ({ ending, subtitles = true }) => {
  useFontsSettled();
  let from = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {episodeShots(ending).map((shot) => {
        const frames = Math.round(shot.sec * FPS);
        const start = from;
        from += frames;
        return (
          <Sequence key={shot.id} from={start} durationInFrames={frames} name={shot.id}>
            <Fade frames={frames}>
              <shot.V />
            </Fade>
            {subtitles && shot.say && <Lines say={shot.say} frames={frames} />}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
