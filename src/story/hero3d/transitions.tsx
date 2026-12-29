// Scene changes with the 3D hero. Each one covers the whole frame at its
// `cut`: start it `cut` frames before the scenes switch, for `frames` frames,
// after both scenes in the tree. Clear the scene's own hero first, so there
// are never two of him.
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { BRAND } from "../../brand/tokens";
import { clamp, fade, kf, pop, prog } from "../anim";
import { HeroPose } from "./Hero3D";

const W = 1080;
const H = 1920;

// --- Blind: he rides it down on a swing, then it snaps up and takes him along ---
const CORD = 140; // each cord, from the middle
const SEAT = 350; // the seat, below the edge of the blind
const HeroBlind: React.FC = () => {
  const f = useCurrentFrame();
  const size = 230;
  const edge = kf(f, [[0, -420], [22, H + 80], [32, H + 80], [54, -520]]);
  const up = f >= 32;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", top: edge - H - 600, left: 0, width: W, height: H + 600, backgroundColor: BRAND.navy800 }} />
      <div style={{ position: "absolute", top: edge - 26, left: 0, width: W, height: 26, backgroundColor: BRAND.orange }} />
      <div style={{ position: "absolute", top: edge - 70, left: 0, width: W, height: 14, backgroundColor: BRAND.orange }} />
      {[-1, 1].map((side) => (
        <div key={side} style={{ position: "absolute", top: edge, left: W / 2 + side * CORD - 4, width: 8, height: SEAT, backgroundColor: BRAND.paper }} />
      ))}
      <div style={{ position: "absolute", top: edge + SEAT, left: W / 2 - CORD - 30, width: CORD * 2 + 60, height: 20, borderRadius: 10, backgroundColor: BRAND.paper }} />
      <HeroPose
        x={W / 2}
        y={edge + SEAT - size / 2 + 4}
        size={size}
        mood={up ? "alarmed" : "happy"}
        marked={false}
        shadow={false}
        squash={kf(f, [[0, -0.2], [18, -0.2], [32, 0], [36, 1.1], [44, 0.6]])}
        arms={{ left: { raise: 1.75 }, right: { raise: 1.75 } }} // one hand on each cord
      />
    </AbsoluteFill>
  );
};

// --- Lens: he holds up the magnifier and its glass grows over the frame -------
// The glass alone, for a hero who already holds the magnifier in the scene:
// yaw 0.45, trick "search", placed by the middle of his body.
export const LensGlass: React.FC<{ x: number; y: number; size: number }> = ({ x, y, size }) => {
  const f = useCurrentFrame();
  // The middle of the glass while it is held (see TRICK.search in MarkHero).
  const gx = x + 1.48 * (size / 2);
  const gy = y - 0.83 * (size / 2);
  const t = interpolate(f, [18, 32], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const cx = gx + (W / 2 - gx) * t;
  const cy = gy + (H / 2 - gy) * t;
  const r = 52 + (1140 - 52) * t;
  const hole = 1160 * interpolate(f, [40, 61], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const ring = (q: number) => `M${cx - q} ${cy} a${q} ${q} 0 1 0 ${q * 2} 0 a${q} ${q} 0 1 0 ${-q * 2} 0 Z`;
  if (f < 18) return null;
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <path d={ring(r) + (hole > 0 ? ring(hole) : "")} fillRule="evenodd" fill={BRAND.navy800} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={BRAND.orange} strokeWidth={34} />
      {hole > 0 && <circle cx={cx} cy={cy} r={hole} fill="none" stroke={BRAND.orange} strokeWidth={34} />}
    </svg>
  );
};

const HeroLens: React.FC = () => {
  const f = useCurrentFrame();
  const at = { x: 400, y: 1130, size: 280 };
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {f < 34 && (
        <HeroPose {...at} y={at.y + 1000 * (1 - pop(f, 0))} mood="calm" yaw={0.45} trick="search" morph={pop(f, 5)} />
      )}
      <LensGlass {...at} />
    </AbsoluteFill>
  );
};

// --- Blocks: he lands, and the squares of the background grid pop up around him
const CELL = 120;
const HIT = { x: W / 2, y: 1080 };
const CELLS = Array.from({ length: 9 * 16 }, (_, i) => {
  const x = (i % 9) * CELL;
  const y = Math.floor(i / 9) * CELL;
  const far = Math.hypot(x + 60 - HIT.x, y + 60 - HIT.y) / CELL;
  const behindMark = Math.abs(x + 60 - HIT.x) < CELL * 1.5 && y < HIT.y;
  return { x, y, far, bright: far > 3.2 && !behindMark && random(`cell-${i}`) < 0.1 }; // none behind him or his mark, they are orange too
});
const HeroBlocks: React.FC = () => {
  const f = useCurrentFrame();
  const size = 260;
  const land = 9;
  const drop = interpolate(f, [0, land], [1, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  const leave = interpolate(f, [40, 52], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {f >= 29 && f < 38 && <AbsoluteFill style={{ backgroundColor: BRAND.navy800 }} />}
      {CELLS.map((c, i) => {
        const s = prog(f, [land + c.far * 1.3, land + 6 + c.far * 1.3]) - prog(f, [38 + c.far * 1.3, 44 + c.far * 1.3]);
        if (s <= 0) return null;
        return (
          <div
            key={i}
            style={{
              // 1px over each edge, so no seam shows while the frame is covered
              position: "absolute", left: c.x - 1, top: c.y - 1, width: CELL + 2, height: CELL + 2, transform: `scale(${s})`,
              borderRadius: 24 * (1 - s), backgroundColor: c.bright ? BRAND.orange : BRAND.navy800,
            }}
          />
        );
      })}
      <HeroPose
        x={HIT.x}
        y={HIT.y - size / 2 - 1300 * (drop + leave)}
        size={size}
        mood="happy"
        shadow={drop + leave < 0.01}
        sway={kf(f, [[land, 0], [land + 4, 0.35], [land + 9, -0.25], [land + 15, 0.1], [land + 21, 0], [35, 0], [40, -0.2], [46, 0.15]])} // the mark wobbles as he lands
        squash={kf(f, [[land - 3, -0.6], [land, 0], [land + 3, 1.6], [land + 9, -0.4], [land + 14, 0], [34, 0], [39, 1.3], [44, -0.8]])}
      />
    </AbsoluteFill>
  );
};

export const TRANSITIONS = {
  blind: { Piece: HeroBlind, cut: 27, frames: 55, sound: "cut-blind.wav" }, // any change of place or time
  lens: { Piece: HeroLens, cut: 36, frames: 62, sound: "cut-lens.wav" }, // into Pin it down
  blocks: { Piece: HeroBlocks, cut: 33, frames: 62, sound: "cut-blocks.wav" }, // into Build it
};
