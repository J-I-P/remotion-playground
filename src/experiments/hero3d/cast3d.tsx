// Drop-in for story/cast with a 3D Hero, used only by episode.config.ts
// to preview the 3D hero inside an existing episode without editing it.
import type { Hero as Hero2D } from "../../story/cast";
import { useCurrentFrame } from "remotion";
import { acting } from "./acting";
import { Hero3DStage, type Mood } from "./Hero3D";
import { MarkHeroModel } from "./MarkHero";

export * from "../../story/cast";

// Kaomoji written in the episodes, by what sets each one apart.
const moodOf = (face: string): Mood =>
  /[?？]/.test(face)
    ? "wonder"
    : /[;；]/.test(face)
      ? "worried"
      : /[!！ロ]/.test(face)
        ? "alarmed"
        : /b$/.test(face)
          ? "sure"
          : /[＾^▽]/.test(face)
            ? "happy"
            : /ω/.test(face)
              ? "calm"
              : "plain";

// The face now sits on the body, so the body takes the room the floating
// kaomoji used to need. It still stands on the same line.
const GROW = 1.5;

export const Hero: typeof Hero2D = ({ x, y, face, size = 110, squash = 0, tilt = 0, opacity = 1 }) => {
  const f = useCurrentFrame();
  // An episode only says which face shows now, not since when, so the body
  // plays the settled part of each act.
  const act = acting(moodOf(face), 1000 + f);
  const d = size * GROW;
  const box = d * 4;
  const mid = y + size / 2 - d / 2;
  return (
    <div style={{ position: "absolute", left: x - box / 2, top: mid - box / 2, width: box, height: box, opacity }}>
      <Hero3DStage width={box} height={box} size={d}>
        <MarkHeroModel
          mood={moodOf(face)}
          bare={face === ""}
          {...act}
          yaw={0.25 + act.yaw}
          roll={(-tilt * Math.PI) / 180}
          squash={squash + act.squash}
          sway={Math.sin(f / 7) * 0.06}
        />
      </Hero3DStage>
    </div>
  );
};
