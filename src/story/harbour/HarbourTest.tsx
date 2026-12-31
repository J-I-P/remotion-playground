import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "../../brand/tokens";
import { clamp } from "../anim";
import { Cellar, CELLAR_FRAMES, HARBOUR_FRAMES, HarbourNight } from "./scenes";

export const FRAMES = HARBOUR_FRAMES + CELLAR_FRAMES;

// Closes on the lighthouse window, opens on the candle.
const Iris: React.FC<{ f: number }> = ({ f }) => {
  const { width: w, height: h } = useVideoConfig();
  const shut = f < HARBOUR_FRAMES;
  const r = shut
    ? interpolate(f, [HARBOUR_FRAMES - 16, HARBOUR_FRAMES - 1], [1250, 0], { ...clamp, easing: Easing.inOut(Easing.quad) })
    : interpolate(f, [HARBOUR_FRAMES, HARBOUR_FRAMES + 18], [0, 1500], { ...clamp, easing: Easing.inOut(Easing.quad) });
  if (r >= (shut ? 1250 : 1500)) return null;
  const [x, y] = shut ? [w * 0.565, h * 0.5] : [w * 0.76, h * 0.42];
  return (
    <svg width={w} height={h} style={{ position: "absolute" }}>
      <path d={`M0 0H${w}V${h}H0Z M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`} fillRule="evenodd" fill={BRAND.navy800} />
      <circle cx={x} cy={y} r={r} fill="none" stroke={BRAND.orange} strokeWidth={Math.min(26, r)} />
    </svg>
  );
};

export const HarbourTest: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.navy }}>
      <ThreeCanvas width={width} height={height} flat dpr={2} camera={{ fov: 28, near: 0.1, far: 200, position: [0, 3, 14] }}>
        {f < HARBOUR_FRAMES ? <HarbourNight f={f} /> : <Cellar f={f - HARBOUR_FRAMES} />}
      </ThreeCanvas>
      <Iris f={f} />
    </AbsoluteFill>
  );
};
