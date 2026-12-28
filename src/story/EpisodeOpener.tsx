// Channel opener (~2s): the curiosity dot pops in and asks this episode's
// question. `title` uses \n for line breaks and 「」 for the orange word.
import { useCurrentFrame } from "remotion";
import { Logo } from "../brand/Logo";
import { COLORS, FONTS } from "../brand/tokens";
import { MonoLabel, Scene } from "../shorts/parts";
import { fade, pop } from "./anim";
import { Highlighted } from "./Captions";
import { Hero } from "./cast";
import { Hero3D } from "./hero3d/Hero3D";

export const OPENER_FRAMES = 66;

export const EpisodeOpener: React.FC<{
  episode: number;
  title: string;
  duration: number;
  hero3d?: boolean; // new episodes: open with the 3D hero
}> = ({ episode, title, duration, hero3d = false }) => {
  const f = useCurrentFrame();
  return (
    <Scene duration={duration}>
      {hero3d ? (
        <Hero3D x={540} y={665} size={220} beats={[[0, "calm"], [14, "wonder"]]} energy={1} opacity={fade(f, 2, 5)} />
      ) : (
        <Hero
          x={540}
          y={700}
          size={150}
          face={f >= 14 ? "(・_・?)" : ""}
          tilt={f >= 14 ? 8 : 0}
          squash={fade(f, 4, 8) - fade(f, 8, 16)}
          opacity={pop(f, 4)}
        />
      )}
      <div style={{ position: "absolute", top: 900, left: 0, right: 0, textAlign: "center", opacity: fade(f, 20, 30) }}>
        <MonoLabel size={28} style={{ letterSpacing: 8 }}>
          {`Ask why #${String(episode).padStart(2, "0")}`}
        </MonoLabel>
        <div
          style={{
            marginTop: 26,
            fontFamily: FONTS.body,
            fontWeight: 700,
            fontSize: 88,
            lineHeight: 1.3,
            color: COLORS.fg,
            whiteSpace: "pre-line",
          }}
        >
          <Highlighted text={title} />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1420,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: fade(f, 28, 38),
        }}
      >
        <Logo variant="horizontal" height={64} />
      </div>
    </Scene>
  );
};
