// The 3D hero for episodes. Where the 2D Hero takes the face of this frame,
// this one takes the whole list of moods, so it can act out each change.
import { useCurrentFrame } from "remotion";
import { fade, pop } from "../anim";
import { acting } from "./acting";
import { MarkHeroModel, type MarkHeroProps, moodAt, type Trick } from "./MarkHero";
import { Hero3DStage, type Mood } from "./model";

// The hero in one exact pose, placed by the middle of its body in px.
export const HeroPose: React.FC<
  Omit<MarkHeroProps, "x"> & { x: number; y: number; size: number; opacity?: number }
> = ({ x, y, size, opacity = 1, ...pose }) => {
  const box = Math.round(size * 5); // the canvas needs whole pixels. Room for jumps and for a mark at its side
  return (
    <div style={{ position: "absolute", left: x - box / 2, top: y - box / 2, width: box, height: box, opacity }}>
      <Hero3DStage width={box} height={box} size={size}>
        <MarkHeroModel {...pose} />
      </Hero3DStage>
    </div>
  );
};

export const Hero3D: React.FC<{
  x: number; // middle of the body, in px
  y: number;
  size?: number; // body diameter in px
  beats: readonly (readonly [number, Mood])[]; // [frame, mood], in order
  tricks?: readonly (readonly [number, number, Trick])[]; // [from, to, what the mark becomes]
  energy?: number; // 0 = holds still, 1 = full acting. Keep it low while captions explain.
  yaw?: number; // which way it faces, radians, >0 to the viewer's right
  opacity?: number;
}> = ({ x, y, size = 165, beats, tricks = [], energy = 0.5, yaw = 0.25, opacity = 1 }) => {
  const f = useCurrentFrame();
  const now = moodAt(f, beats);
  const act = acting(now.mood, f - now.since);
  const trick = tricks.find(([from, to]) => f >= from && f < to);
  return (
    <HeroPose
      x={x + act.x * energy * (size / 2)}
      y={y}
      size={size}
      opacity={opacity}
      mood={now.mood}
      from={now.from}
      turn={now.turn}
      hop={act.hop * energy}
      lean={act.lean * energy}
      squash={act.squash * energy}
      pitch={act.pitch * energy}
      roll={act.roll * energy}
      yaw={yaw + act.yaw * energy}
      sway={Math.sin(f / 6) * 0.05}
      trick={trick?.[2]}
      morph={trick ? pop(f, trick[0]) - fade(f, trick[1] - 7, trick[1]) : 0}
      spin={trick ? (f - trick[0]) * 0.2 : 0}
    />
  );
};
