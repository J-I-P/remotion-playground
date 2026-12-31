// Top bar for new episodes: the logo, and the hero walking through
// Ask → Pin (→ Build, if there is one). It replaces the clock and the bar at the bottom, which
// sat under the title and buttons that Shorts and Reels draw there.
import { useCurrentFrame } from "remotion";
import { Logo } from "../../brand/Logo";
import { COLORS, FONTS } from "../../brand/tokens";
import { walk } from "./acting";
import { HeroPose } from "./Hero3D";

const LEFT = 500;
const WIDTH = 490;
const GAP = 14;
const LINE_Y = 122;
const SIZE = 50;
const NAMES = ["Ask", "Pin", "Build"];

export const HeroProgress: React.FC<{ fills: number[]; opacity?: number }> = ({ fills, opacity = 1 }) => {
  const f = useCurrentFrame();
  const seg = (WIDTH - GAP * (fills.length - 1)) / fills.length;
  const now = Math.max(0, fills.findIndex((v) => v < 1)); // -1 = all done
  const done = fills.every((v) => v >= 1);
  const at = done ? WIDTH : now * (seg + GAP) + fills[now] * seg;
  const step = walk(f, 9, 0.5);
  return (
    <div style={{ opacity }}>
      <div style={{ position: "absolute", top: 72, left: 72 }}>
        <Logo variant="horizontal" height={54} />
      </div>
      {fills.map((fill, i) => (
        <div key={i} style={{ position: "absolute", top: LINE_Y, left: LEFT + i * (seg + GAP), width: seg }}>
          <div style={{ height: 6, borderRadius: 3, backgroundColor: "rgba(255, 255, 255, 0.14)", overflow: "hidden" }}>
            <div style={{ width: `${fill * 100}%`, height: "100%", backgroundColor: COLORS.accent }} />
          </div>
          <div
            style={{
              marginTop: 8, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 22, letterSpacing: 2,
              color: !done && i === now ? COLORS.fg : COLORS.muted,
            }}
          >
            {NAMES[i]}
          </div>
        </div>
      ))}
      <HeroPose
        x={LEFT + at}
        y={LINE_Y - SIZE / 2 + 2}
        size={SIZE}
        mood="calm"
        yaw={0.6}
        marked={false}
        {...(done ? {} : step)}
      />
    </div>
  );
};
