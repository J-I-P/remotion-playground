// 3D take on the hero (the orange curiosity dot), drawn with three.js.
// Motion comes in through props only, so callers drive it from
// useCurrentFrame() and every frame renders the same on any machine.
import { ThreeCanvas } from "@remotion/three";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { BRAND } from "../../brand/tokens";

export const MOODS = ["calm", "plain", "wonder", "worried", "alarmed", "sure", "happy"] as const;
export type Mood = (typeof MOODS)[number];

export type Pose = {
  mood: Mood;
  yaw?: number; // radians, >0 looks to the viewer's right
  pitch?: number; // radians, >0 looks down
  roll?: number; // radians, head tilt
  x?: number; // sideways, in body radii
  hop?: number; // height off the ground, in body radii
  lean?: number; // radians, tips the whole body over its foot, >0 to the left
  squash?: number; // same meaning as the 2D Hero; <0 stretches tall
  blink?: number; // 0 = open, 1 = closed
};

// Short round legs, with no feet. null = the plain ball.
export type Step = { swing?: number; lift?: number }; // radians forward; radii off the ground
export type Legs = {
  grow?: number; // 0 = tucked inside the body, 1 = standing on them
  sit?: number; // 0 = standing, 1 = on its bottom with the feet out in front
  left?: Step; // the viewer's left while it faces the camera
  right?: Step;
};

// Short round arms. Angles in radians.
export type Reach = { raise?: number; forward?: number }; // 0 = hanging, PI = straight up; toward the camera
export type Arms = {
  grow?: number; // 0 = tucked inside the body, 1 = out
  left?: Reach; // the viewer's left while it faces the camera
  right?: Reach;
};
export const ARM_REST = 0.65;

const LEG = 0.34; // how far standing legs raise the body, in body radii
export const riseOf = (legs?: Legs | null, squash = 0) =>
  legs ? LEG * (legs.grow ?? 1) * (1 - (legs.sit ?? 0)) * (1 - 0.45 * Math.min(1, Math.max(0, squash))) : 0;

const FOV = 24;

// Flat bands of color instead of a gradient (brand rule), so the 3D body
// sits next to the flat cards without looking like another film.
export const useToon = () =>
  useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          base: { value: new THREE.Color(BRAND.orange) },
          shade: { value: new THREE.Color("#D45400") },
          shine: { value: new THREE.Color("#FFB27A") },
          light: { value: new THREE.Vector3(-0.5, 0.75, 0.6).normalize() },
        },
        vertexShader: `
          varying vec3 vN;
          void main() {
            vN = normalMatrix * normal;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: `
          uniform vec3 base, shade, shine, light;
          varying vec3 vN;
          float band(float edge, float v) {
            float w = fwidth(v);
            return smoothstep(edge - w, edge + w, v);
          }
          void main() {
            float lit = dot(normalize(vN), light);
            vec3 c = mix(shade, base, band(0.08, lit));
            c = mix(c, shine, band(0.965, lit));
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [],
  );

// A point on the body, by angle: az to the side, el up.
const onBody = (az: number, el: number, r = 1) =>
  new THREE.Vector3(
    Math.sin(az) * Math.cos(el) * r,
    Math.sin(el) * r,
    Math.cos(az) * Math.cos(el) * r,
  );

export const Stroke: React.FC<{
  points: THREE.Vector3[];
  width: number;
  color?: string;
  material?: THREE.Material; // instead of a flat color
}> = ({ points, width, color, material }) => {
  const geometry = useMemo(
    () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), Math.max(40, points.length * 2), width, 14),
    [points, width],
  );
  // A morphing mark makes a new tube every frame; free the old one's GPU buffers.
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <group>
      <mesh geometry={geometry} material={material}>
        {!material && <meshBasicMaterial color={color} />}
      </mesh>
      {[points[0], points[points.length - 1]].map((p, i) => (
        <mesh key={i} position={p} material={material}>
          <sphereGeometry args={[width, 24, 24]} />
          {!material && <meshBasicMaterial color={color} />}
        </mesh>
      ))}
    </group>
  );
};

const EYE = { az: 0.42, el: 0.18 };
const arc = (az: number, el: number, w: number, h: number) =>
  Array.from({ length: 9 }, (_, i) => {
    const t = (i / 8) * 2 - 1;
    return onBody(az + t * w, el + h * (1 - t * t), 1.005);
  });

const HAPPY_EYES = [-1, 1].map((s) => arc(s * EYE.az, EYE.el - 0.04, 0.16, 0.17));
// ω: two small dips side by side
const OMEGA = Array.from({ length: 49 }, (_, i) => {
  const t = (i / 48) * 2 - 1;
  // Step along each dip by angle, so its steep ends stay round.
  const side = t < 0 ? -1 : 1;
  const a = Math.PI * Math.abs(t);
  return onBody(side * 0.12 * (1 - Math.cos(a)), -0.09 - 0.13 * Math.sin(a), 1.005);
});
const FLAT = arc(0, -0.16, 0.14, 0);
const QUESTION = [
  [-0.2, 0.3], [-0.12, 0.45], [0.04, 0.5], [0.19, 0.4], [0.18, 0.24], [0.05, 0.12], [0, 0.0], [0, -0.08],
].map(([x, y]) => new THREE.Vector3(x, y, 0));

const FROWN = arc(0, -0.2, 0.13, 0.05);

// The open smile of (＾▽＾): a half disc laid on the body.
const smile = () => {
  const shape = new THREE.Shape();
  shape.moveTo(-0.19, 0);
  shape.lineTo(0.19, 0);
  shape.absarc(0, 0, 0.19, 0, -Math.PI, true);
  const geometry = new THREE.ShapeGeometry(shape, 24);
  const at = geometry.attributes.position;
  for (let i = 0; i < at.count; i++) {
    const p = onBody(at.getX(i), -0.07 + at.getY(i), 1.025);
    at.setXYZ(i, p.x, p.y, p.z);
  }
  return geometry;
};

// A flat oval on the body: an eye, an open mouth or a cheek.
const Oval: React.FC<{ az: number; el: number; w: number; h: number; color?: string }> = ({
  az, el, w, h, color = BRAND.navy,
}) => (
  <group position={onBody(az, el, 0.995)} rotation={[-el, az, 0, "YXZ"]}>
    <mesh scale={[w, h, 0.04]}>
      <sphereGeometry args={[1, 32, 32]} />
      <meshBasicMaterial color={color} />
    </mesh>
  </group>
);

const BLUSH = "#FF8F8F";

const Face: React.FC<{ mood: Mood; blink: number }> = ({ mood, blink }) => {
  const smileShape = useMemo(smile, []);
  const mouth = { calm: OMEGA, sure: OMEGA, plain: FLAT, wonder: FLAT, worried: FROWN, alarmed: null, happy: null }[mood];
  return (
    <group>
      {[0, 1].map((i) => {
        const smiling = mood === "happy" || (mood === "sure" && i === 1); // "sure" winks
        const big = mood === "alarmed" ? 1.25 : 1;
        return smiling ? (
          <Stroke key={i} points={HAPPY_EYES[i]} width={0.052} color={BRAND.navy} />
        ) : (
          <Oval key={i} az={(i ? 1 : -1) * EYE.az} el={EYE.el} w={0.125 * big} h={0.17 * big * (1 - 0.88 * blink)} />
        );
      })}
      {[-1, 1].map((side) => (
        <Oval key={side} az={side * 0.7} el={-0.07} w={0.14} h={0.085} color={BLUSH} />
      ))}
      {mouth && <Stroke points={mouth} width={0.044} color={BRAND.navy} />}
      {mood === "alarmed" && <Oval az={0} el={-0.24} w={0.11} h={0.14} />}
      {mood === "happy" && (
        <mesh geometry={smileShape}>
          <meshBasicMaterial color={BRAND.navy} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
};

// A stubby cylinder, no foot: rounded sole, and a dome on top that stays
// hidden inside the body. y = 0 is the sole.
const LEG_R = 0.29;
const EDGE = 0.11;
const limbShape = (height: number, radius: number, edge: number) => {
  const quarter = Array.from({ length: 13 }, (_, i) => (i / 12) * (Math.PI / 2));
  return new THREE.LatheGeometry(
    [
      new THREE.Vector2(0, 0),
      ...quarter.map((a) => new THREE.Vector2(radius - edge + edge * Math.sin(a), edge - edge * Math.cos(a))),
      ...quarter.map((a) => new THREE.Vector2(radius * Math.cos(a), height + radius * Math.sin(a))),
    ],
    48,
  );
};

const Leg: React.FC<{
  side: number; rise: number; wide: number; grow: number; sit: number; step?: Step; toon: THREE.Material;
}> = ({ side, rise, wide, grow, sit, step, toon }) => {
  const hip = 0.24; // starts inside the body, so the joint never shows
  const long = (hip + rise) * (1 - sit) + 0.5 * sit;
  const geometry = useMemo(() => limbShape(long, LEG_R, EDGE), [long]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <group
      position={[side * (0.35 + 0.08 * sit) * wide, rise + hip + 0.06 * sit + (step?.lift ?? 0), 0.05 + 0.55 * sit]}
      rotation={[-(step?.swing ?? 0) - 1.25 * sit, side * 0.2 * sit, 0, "YXZ"]}
      scale={Math.max(0.001, grow)}
    >
      <mesh geometry={geometry} material={toon} position={[0, -long, 0]} />
    </group>
  );
};

const ARM = 0.5;
const Arm: React.FC<{ side: number; grow: number; reach?: Reach; toon: THREE.Material }> = ({ side, grow, reach, toon }) => {
  const geometry = useMemo(() => limbShape(ARM, 0.18, 0.12), []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <group
      position={[side * 0.77, -0.42, 0.12]} // about 4 and 8 o'clock
      rotation={[-(reach?.forward ?? 0), 0, side * (reach?.raise ?? ARM_REST), "XYZ"]}
      scale={Math.max(0.001, grow)}
    >
      <mesh geometry={geometry} material={toon} position={[0, -ARM, 0]} />
    </group>
  );
};

// The body with its face. Stands on y = 0; one unit is the body radius.
export const Hero3DModel: React.FC<
  Pose & {
    worn?: React.ReactNode; // turns and squashes with the body; origin is its middle
    question?: [number, number] | null; // where the "?" floats while wondering
    shadow?: boolean;
    face?: boolean;
    legs?: Legs | null;
    arms?: Arms | null;
  }
> = ({
  worn,
  question = [0.95, 2.15],
  shadow = true,
  face = true,
  legs,
  arms,
  mood,
  yaw = 0,
  pitch = 0,
  roll = 0,
  x = 0,
  lean = 0,
  hop = 0,
  squash = 0,
  blink = 0,
}) => {
  const toon = useToon();
  const rise = riseOf(legs, squash);
  const near = 1 / (1 + hop * 0.6);
  const wide = near * (1 + squash * 0.25);
  return (
    <group position={[x, 0, 0]}>
      {shadow && <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[1.02 * wide, 0.9 * wide, 1]}>
        <circleGeometry args={[1, 64]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.38 * near} depthWrite={false} />
      </mesh>}
      <group position={[0, hop, 0]} rotation={[0, 0, lean]}>
        <group position={[0, rise, 0]} scale={[1 + squash * 0.25, 1 - squash * 0.25, 1 + squash * 0.25]}>
          <group position={[0, 1, 0]} rotation={[pitch, yaw, roll, "ZYX"]}>
            <mesh material={toon}>
              <sphereGeometry args={[1, 96, 96]} />
            </mesh>
            {face && <Face mood={mood} blink={blink} />}
            {worn}
            {arms && (
              <>
                <Arm side={-1} grow={arms.grow ?? 1} reach={arms.left} toon={toon} />
                <Arm side={1} grow={arms.grow ?? 1} reach={arms.right} toon={toon} />
              </>
            )}
          </group>
        </group>
        {legs && (
          <group rotation={[0, yaw, 0]}>
            {[-1, 1].map((side) => (
              <Leg
                key={side}
                side={side}
                rise={rise}
                wide={1 + squash * 0.25}
                grow={legs.grow ?? 1}
                sit={legs.sit ?? 0}
                step={side < 0 ? legs.left : legs.right}
                toon={toon}
              />
            ))}
          </group>
        )}
      </group>
      {question && mood === "wonder" && (
        <group position={[question[0], question[1] + hop, 0]} rotation={[0, yaw * 0.6, -0.15]}>
          <Stroke points={QUESTION} width={0.055} color={BRAND.paper} />
          <mesh position={[0, -0.26, 0]}>
            <sphereGeometry args={[0.07, 24, 24]} />
            <meshBasicMaterial color={BRAND.paper} />
          </mesh>
        </group>
      )}
    </group>
  );
};

// Canvas sized in px. `size` is the body diameter in px; the body's middle
// sits at the middle of the canvas while it stands on the ground.
export const Hero3DStage: React.FC<{
  width: number;
  height: number;
  size: number;
  orbit?: number; // camera angle around the hero, radians
  lift?: number; // camera angle above the ground, radians
  children: React.ReactNode;
}> = ({ width, height, size, orbit = 0, lift = 0.2, children }) => {
  const d = height / size / Math.tan((FOV / 2) * (Math.PI / 180));
  return (
    <ThreeCanvas width={width} height={height} flat camera={{ fov: FOV, position: [0, 0, d], near: 0.1, far: 100 }}>
      {/* Turn the world, not the camera: same picture, no camera state to keep. */}
      <group rotation={[lift, orbit, 0]}>
        <group position={[0, -1, 0]}>{children}</group>
      </group>
    </ThreeCanvas>
  );
};
