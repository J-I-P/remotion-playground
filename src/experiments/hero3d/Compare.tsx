// 5s test clip: today's 2D hero and the 3D take, doing the same things.
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BrandBackground } from "../../brand/BrandBackground";
import { useFontsSettled } from "../../brand/fonts";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { fade, kf } from "../../story/anim";
import { At, Hero } from "../../story/cast";
import { Hero3DModel, Hero3DStage, type Mood } from "./Hero3D";

export const COMPARE_FRAMES = 150;
const HALF = 960;
const SIZE = 286;
const MID_Y = 700;
const R = 2.0; // letter orbit, in body radii

const usePerformance = () => {
  const f = useCurrentFrame();
  const mood: Mood = f >= 26 && f < 62 ? "wonder" : f >= 92 ? "happy" : "calm";
  const hop = f > 70 && f < 92 ? Math.sin(((f - 70) / 22) * Math.PI) * 0.9 : 0;
  const squash =
    0.8 * (fade(f, 64, 68) - fade(f, 68, 71)) + fade(f, 91, 94) - fade(f, 94, 102);
  const angle = kf(f, [[98, -0.5 * Math.PI], [148, 1.5 * Math.PI]]);
  return {
    f,
    mood,
    hop,
    squash,
    blink: Math.max(0, 1 - Math.abs(f - 13) / 3),
    look: kf(f, [[26, 0], [34, -0.65], [42, -0.65], [52, 0.65], [58, 0.65], [64, 0]]),
    spin: kf(f, [[70, 0], [92, 2 * Math.PI]]),
    letter: { x: Math.cos(angle) * R, z: Math.sin(angle) * R, shown: fade(f, 98, 104) - fade(f, 143, 148) },
    orbit: kf(f, [[98, 0], [122, -0.45], [148, 0]]),
  };
};

const Letter2D: React.FC = () => (
  <svg width={170} height={112} viewBox="0 0 170 112">
    <rect x={2} y={2} width={166} height={108} rx={8} fill={BRAND.paper} />
    <path d="M8 10 L85 66 L162 10" fill="none" stroke={BRAND.orange} strokeWidth={7} strokeLinejoin="round" />
  </svg>
);

const FACES: Partial<Record<Mood, string>> = { calm: "(・ω・)", wonder: "(・_・?)", happy: "(＾ω＾)" };

const Panel2D: React.FC = () => {
  const p = usePerformance();
  const letter = p.letter.shown > 0 && (
    <At x={HALF / 2 + (p.letter.x * SIZE) / 2} y={MID_Y - 10 + p.letter.z * 22} scale={1 + p.letter.z * 0.08} opacity={p.letter.shown}>
      <Letter2D />
    </At>
  );
  return (
    <>
      {p.letter.z < 0 && letter}
      <AbsoluteFill style={{ transform: `scale(${SIZE / 110})`, transformOrigin: `${HALF / 2}px ${MID_Y}px` }}>
        <Hero
          x={HALF / 2}
          y={MID_Y - p.hop * 55}
          face={p.blink > 0.5 ? "(－ω－)" : FACES[p.mood] ?? ""}
          tilt={p.mood === "wonder" ? 8 : 0}
          squash={p.squash}
        />
      </AbsoluteFill>
      {p.letter.z >= 0 && letter}
    </>
  );
};

const FLAP = [[-0.55, 0.32], [0, -0.06], [0.55, 0.32]];
export const Letter3D: React.FC<{ x: number; y?: number; z: number; shown: number }> = ({ x, y = 1.05, z, shown }) => (
  <group position={[x, y, z]} rotation={[0, x * 0.35, 0]} scale={Math.max(0.001, shown)}>
    <mesh>
      <boxGeometry args={[1.2, 0.78, 0.07]} />
      <meshBasicMaterial color={BRAND.paper} />
    </mesh>
    {[0, 1].map((i) => {
      const [a, b] = [FLAP[i], FLAP[i + 1]];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return (
        <mesh key={i} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.04]} rotation={[0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])]}>
          <boxGeometry args={[len, 0.05, 0.02]} />
          <meshBasicMaterial color={BRAND.orange} />
        </mesh>
      );
    })}
  </group>
);

const Panel3D: React.FC = () => {
  const p = usePerformance();
  const follow = p.f >= 98 ? p.letter.x * 0.22 * p.letter.shown : 0;
  return (
    <div style={{ position: "absolute", left: 0, top: MID_Y - 500, width: HALF, height: 1000 }}>
      <Hero3DStage width={HALF} height={1000} size={SIZE} orbit={p.orbit}>
        <Hero3DModel
          mood={p.mood}
          yaw={p.look + p.spin + follow}
          roll={p.mood === "wonder" ? -0.14 : 0}
          hop={p.hop}
          squash={p.squash}
          blink={p.blink}
        />
        {p.letter.shown > 0 && <Letter3D {...p.letter} />}
      </Hero3DStage>
    </div>
  );
};

const Half: React.FC<{ left: number; title: string; children: React.ReactNode }> = ({ left, title, children }) => (
  <div style={{ position: "absolute", left, top: 0, width: HALF, height: 1080, overflow: "hidden" }}>
    {children}
    <div
      style={{
        position: "absolute", top: 70, width: "100%", textAlign: "center",
        fontFamily: FONTS.body, fontWeight: 700, fontSize: 48, color: COLORS.fg,
      }}
    >
      {title}
    </div>
  </div>
);

export const Hero3DCompare: React.FC = () => {
  useFontsSettled();
  return (
    <AbsoluteFill>
      <BrandBackground />
      <Half left={0} title="現在的小點"><Panel2D /></Half>
      <Half left={HALF} title="3D 試做"><Panel3D /></Half>
      <div style={{ position: "absolute", left: HALF - 1, top: 0, width: 2, height: 1080, backgroundColor: COLORS.border }} />
    </AbsoluteFill>
  );
};
