// Three ways to make the 3D hero recognizable, playing the same 6s:
// greet, wonder, jump, get a letter. The small row shows outline only.
import { useThree } from "@react-three/fiber";
import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { BrandBackground } from "../../brand/BrandBackground";
import { useFontsSettled } from "../../brand/fonts";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { fade, kf, pop } from "../../story/anim";
import { Letter3D } from "./Compare";
import { Hero3DModel, Hero3DStage, type Mood, Stroke, useToon } from "./Hero3D";

export const LOOKS_FRAMES = 180;
type Look = "hands" | "mark" | "bag";

const WONDER = 38;
const JUMP = [84, 106];
const LETTER = 116; // starts to fly in
const GOT = 140;

const usePerformance = () => {
  const f = useCurrentFrame();
  const mood: Mood = f >= WONDER && f < 76 ? "wonder" : f >= JUMP[1] ? "happy" : "calm";
  const t = (f - JUMP[0]) / (JUMP[1] - JUMP[0]);
  return {
    f,
    mood,
    hop: t > 0 && t < 1 ? Math.sin(t * Math.PI) * 0.8 : 0,
    squash: 0.8 * (fade(f, 78, 82) - fade(f, 82, 85)) + fade(f, 105, 108) - fade(f, 108, 116),
    blink: Math.max(0, 1 - Math.abs(f - 27) / 3),
    look: kf(f, [[0, 0.3], [30, 0.3], [40, -0.5], [50, -0.5], [60, 0.45], [68, 0.45], [78, 0]]),
    spin: kf(f, [[JUMP[0], 0], [JUMP[1], 2 * Math.PI]]),
    // 1 while wondering / while up in the air / once the letter is here
    wonder: kf(f, [[WONDER, 0], [WONDER + 8, 1], [74, 1], [82, 0]]),
    air: kf(f, [[82, 0], [90, 1], [100, 1], [110, 0]]),
    got: kf(f, [[LETTER + 8, 0], [GOT, 1]]),
  };
};
type Performance = ReturnType<typeof usePerformance>;

// --- A: the kaomoji's brackets become hands ---------------------------------
const BRACKET = Array.from({ length: 13 }, (_, i) => {
  const a = ((i / 12) * 2 - 1) * 0.95;
  return new THREE.Vector3((Math.cos(a) - 0.8) * 0.52, Math.sin(a) * 0.52, 0);
});

const mixTo = (from: number[], to: number[], t: number) => from.map((v, i) => v + (to[i] - v) * t);

const Hands: React.FC<{ p: Performance }> = ({ p }) => {
  const bob = Math.sin(p.f / 7) * 0.05;
  const greet = kf(p.f, [[0, 1], [26, 1], [34, 0]]);
  return (
    <group position={[0, p.hop, 0]} rotation={[0, p.spin + p.look * 0.3, 0]}>
      {[-1, 1].map((side) => {
        // x, y, z, turn. Mirrored for the left hand.
        let h = [1.42, 0.95 + bob * side, 0.2, 0];
        if (side === 1) h = mixTo(h, [1.5, 1.6, 0.2, 0.15 + Math.sin(p.f / 2.6) * 0.38], greet);
        h = mixTo(h, [1.08, 1.8, 0.3, 0.75], p.wonder);
        h = mixTo(h, [1.42, 1.85, 0, 0.35], p.air);
        h = mixTo(h, [0.86, 0.5, 1.3, 0], p.got);
        return (
          <group key={side} position={[h[0] * side, h[1], h[2]]} rotation={[0, side < 0 ? Math.PI : 0, h[3]]}>
            <Stroke points={BRACKET} width={0.1} color={BRAND.paper} />
          </group>
        );
      })}
    </group>
  );
};

// --- B: the body is the dot of a "?" or a "!" --------------------------------
const N = 24;
const sample = (xy: number[][]) =>
  new THREE.CatmullRomCurve3(xy.map(([x, y]) => new THREE.Vector3(x, y, 0))).getSpacedPoints(N);
const REST = sample([[0, 0], [0.02, 0.2], [0.14, 0.38], [0.36, 0.42], [0.5, 0.28]]);
const ASK = sample([[0, 0], [0.02, 0.24], [0.24, 0.46], [0.42, 0.7], [0.3, 1.0], [0, 1.1], [-0.3, 0.98], [-0.42, 0.74]]);
const AHA = sample([[0, 0], [0, 0.4], [0, 0.8], [0, 1.15]]);

const Mark: React.FC<{ p: Performance }> = ({ p }) => {
  const toon = useToon();
  const ask = pop(p.f, WONDER) - fade(p.f, 74, 82);
  const aha = pop(p.f, GOT - 4) - fade(p.f, 166, 174);
  const points = useMemo(
    () => REST.map((r, i) => r.clone().lerp(ASK[i], ask).lerp(AHA[i], aha)),
    [ask, aha],
  );
  const sway = Math.sin(p.f / 6) * 0.07 * (1 - aha);
  return (
    <group
      position={[0, 2.34 + p.hop - p.squash * 0.5, 0]}
      rotation={[0, p.spin + p.look * 0.4, sway - p.wonder * 0.08]}
    >
      <Stroke points={points} width={0.15 + 0.06 * aha} material={toon} />
    </group>
  );
};

// --- C: a mail bag -----------------------------------------------------------
// The strap is the circle where a tilted plane cuts the body, low enough to
// clear the mouth.
const STRAP_N = new THREE.Vector3(0.36, 0.93, 0).normalize();
const STRAP_D = -0.47;
const STRAP_Q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), STRAP_N);

const Bag: React.FC<{ p: Performance }> = ({ p }) => {
  const open = kf(p.f, [[LETTER, 0], [LETTER + 10, 1], [GOT + 8, 1], [GOT + 16, 0]]);
  return (
    <group>
      <group position={STRAP_N.clone().multiplyScalar(STRAP_D)} quaternion={STRAP_Q}>
        <mesh>
          <torusGeometry args={[Math.sqrt(1 - STRAP_D * STRAP_D) + 0.01, 0.06, 12, 96]} />
          <meshBasicMaterial color={BRAND.navy} />
        </mesh>
      </group>
      <group position={[1.0, -0.5, 0.72]} rotation={[0, 0.75, Math.sin(p.f / 6) * 0.05 + p.hop * 0.25]}>
        <mesh>
          <boxGeometry args={[0.86, 0.6, 0.3]} />
          <meshBasicMaterial color={BRAND.paper} />
        </mesh>
        <group position={[0, 0.31, -0.15]} rotation={[-open * 1.6, 0, 0]}>
          <mesh position={[0, -0.13, 0.32]}>
            <boxGeometry args={[0.92, 0.32, 0.04]} />
            <meshBasicMaterial color={BRAND.slateLight} />
          </mesh>
          <mesh position={[0, 0.01, 0.16]}>
            <boxGeometry args={[0.92, 0.04, 0.34]} />
            <meshBasicMaterial color={BRAND.slateLight} />
          </mesh>
          <mesh position={[0, -0.25, 0.36]}>
            <sphereGeometry args={[0.06, 24, 24]} />
            <meshBasicMaterial color={BRAND.orange} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

// Paints everything one color, to judge the outline alone.
const Silhouette: React.FC = () => {
  const scene = useThree((s) => s.scene);
  scene.overrideMaterial = useMemo(() => new THREE.MeshBasicMaterial({ color: BRAND.slateLight }), []);
  return null;
};

const Figure: React.FC<{ look: Look; p: Performance; shadow?: boolean }> = ({ look, p, shadow }) => {
  const fly = kf(p.f, [[LETTER, 0], [GOT, 1]]);
  // Where the letter ends up: in the hands, in front of the body, in the bag.
  const end = { hands: [0, 0.5, 1.35], mark: [0, 0.5, 1.35], bag: [1.05, 0.95, 0.75] }[look];
  const drop = look === "bag" ? kf(p.f, [[GOT, 0], [GOT + 8, 1]]) : 0;
  const at = mixTo([-2.6, 2.1, 0.8], end, fly);
  const shown = fade(p.f, LETTER, LETTER + 6) * (1 - drop) * (look === "bag" ? 0.62 : 0.8);
  return (
    <>
      <Hero3DModel
        mood={p.mood}
        yaw={p.look + p.spin - (1 - fly) * fade(p.f, LETTER, LETTER + 8) * 0.45}
        roll={-0.12 * p.wonder}
        hop={p.hop}
        squash={p.squash}
        blink={p.blink}
        question={look === "mark" ? null : look === "hands" ? [0, 2.75] : undefined}
        shadow={shadow}
        worn={look === "bag" && <Bag p={p} />}
      />
      {look === "hands" && <Hands p={p} />}
      {look === "mark" && <Mark p={p} />}
      {shown > 0 && <Letter3D x={at[0]} y={at[1] - drop * 0.6 + Math.sin(fly * Math.PI) * 0.4} z={at[2]} shown={shown} />}
    </>
  );
};

const W = 640;
const text = (top: number, size: number, color: string, weight = 500): React.CSSProperties => ({
  position: "absolute", top, width: "100%", textAlign: "center",
  fontFamily: FONTS.body, fontWeight: weight, fontSize: size, color,
});

const Panel: React.FC<{ index: number; look: Look; title: string; note: string }> = ({ index, look, title, note }) => {
  const p = usePerformance();
  return (
    <div style={{ position: "absolute", left: index * W, top: 0, width: W, height: 1080, borderLeft: index ? `2px solid ${COLORS.border}` : undefined }}>
      <div style={text(56, 48, COLORS.fg, 700)}>{title}</div>
      <div style={text(128, 30, COLORS.muted)}>{note}</div>
      <div style={{ position: "absolute", left: 0, top: 170, width: W, height: 720 }}>
        <Hero3DStage width={W} height={720} size={230}>
          <Figure look={look} p={p} />
        </Hero3DStage>
      </div>
      <div style={{ position: "absolute", left: 0, top: 800, width: W, height: 260 }}>
        <Hero3DStage width={W} height={260} size={76}>
          <Silhouette />
          <Figure look={look} p={p} shadow={false} />
        </Hero3DStage>
      </div>
      <div style={text(1005, 26, COLORS.muted)}>只看剪影</div>
    </div>
  );
};

export const Hero3DLooks: React.FC = () => {
  useFontsSettled();
  return (
    <AbsoluteFill>
      <BrandBackground />
      <Panel index={0} look="hands" title="A 括號手" note="顏文字的括號變成手" />
      <Panel index={1} look="mark" title="B 頭上的問號" note="身體就是「？」「！」的那一點" />
      <Panel index={2} look="bag" title="C 郵差包" note="信會收進包包" />
    </AbsoluteFill>
  );
};
