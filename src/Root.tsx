import { Composition } from "remotion";
import { FPS as SHORT_FPS, shortDuration, StepShort } from "./shorts/StepShort";
import { autoBookkeeping } from "./shorts/episodes/auto-bookkeeping";
import {
  episodeFrames,
  FPS as EP_FPS,
  ForwardSecrecyEpisode,
} from "./episodes/forward-secrecy/Episode";
import {
  COLLAGE_TEST_FRAMES,
  CollageTest,
} from "./episodes/forward-secrecy/collage-test";
import { YPinLabBoot, TOTAL_FRAMES, FPS } from "./YPinLabBoot/YPinLabBoot";

// Episode data holds React components (the phone screens), which can't go
// through Composition props, so each episode gets a tiny wrapper.
const AutoBookkeepingShort: React.FC = () => (
  <StepShort episode={autoBookkeeping} />
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="YPinLabBoot"
        component={YPinLabBoot}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />
      {/* Step-by-step Short template; one Composition per episode. */}
      <Composition
        id="AutoBookkeepingShort"
        component={AutoBookkeepingShort}
        durationInFrames={shortDuration(autoBookkeeping)}
        fps={SHORT_FPS}
        width={1080}
        height={1920}
      />
      {/* EP01 燈塔上的抄寫員 (Forward Secrecy), 16:9. Two endings: A teases
          the next episode, B closes the story. */}
      {(["A", "B"] as const).map((ending) => (
        <Composition
          key={ending}
          id={`ForwardSecrecyEp01${ending}`}
          component={ForwardSecrecyEpisode}
          durationInFrames={episodeFrames(ending)}
          fps={EP_FPS}
          width={1920}
          height={1080}
          defaultProps={{ ending, subtitles: true }}
        />
      ))}
      {/* Style test: cut-out collage on watercolor backgrounds. */}
      <Composition
        id="Ep01CollageTest"
        component={CollageTest}
        durationInFrames={COLLAGE_TEST_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
