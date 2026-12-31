// Props and scenery in the hero's own style: plain solids in flat bands of
// color, no gradients and no outlines. Same light as useToon in hero3d.
import { useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { BRAND } from "../../brand/tokens";

export type Paint = readonly [shade: string, base: string, light: string];
export const PAINT = {
  wood: ["#4A2F2A", "#6E4636", "#8A5A42"],
  woodDark: ["#2C2230", "#3B2B36", "#4C3840"],
  dock: ["#24364B", "#3A5068", "#4D6680"],
  stone: ["#1B2C40", "#294059", "#375371"],
  night: ["#101F31", "#182B40", "#20374F"],
  paper: ["#B9B5AE", BRAND.paper, "#FFFFFF"],
  orange: ["#D45400", BRAND.orange, "#FFB27A"],
  slate: ["#46505F", BRAND.slate, "#7C8797"],
  crow: ["#22344C", "#3A5273", "#7F9BBE"],
  beak: ["#7488A0", BRAND.slateLight, "#C9D5E2"],
} as const satisfies Record<string, Paint>;

const cache = new Map<string, THREE.ShaderMaterial>();
// `shiny` = the hero's small highlight; otherwise tops of things turn lighter.
export const paint = (p: Paint, shiny = false) => {
  const key = p.join() + shiny;
  const found = cache.get(key);
  if (found) return found;
  const made = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      shade: { value: new THREE.Color(p[0]) }, base: { value: new THREE.Color(p[1]) }, shine: { value: new THREE.Color(p[2]) },
      light: { value: new THREE.Vector3(-0.5, 0.75, 0.6).normalize() }, top: { value: shiny ? 0.965 : 0.64 },
    },
    vertexShader: `
      varying vec3 vN;
      void main() {
        #ifdef USE_INSTANCING
          vN = normalMatrix * mat3(instanceMatrix) * normal;
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        #else
          vN = normalMatrix * normal;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        #endif
      }`,
    fragmentShader: `
      uniform vec3 base, shade, shine, light; uniform float top; varying vec3 vN;
      float band(float edge, float v) { float w = fwidth(v); return smoothstep(edge - w, edge + w + 1e-5, v); }
      void main() {
        float lit = dot(normalize(vN), light);
        vec3 c = mix(mix(shade, base, band(0.08, lit)), shine, band(top, lit));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  cache.set(key, made);
  return made;
};

type At = { at?: [number, number, number]; turn?: [number, number, number]; scale?: number | [number, number, number] };

export const Block: React.FC<At & { size: [number, number, number]; paint: Paint; round?: number }> = ({ at, turn, scale, size: [w, h, d], paint: p, round = 0.06 }) => {
  const geometry = useMemo(() => new RoundedBoxGeometry(w, h, d, 4, Math.min(round, w / 2, h / 2, d / 2)), [w, h, d, round]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh position={at} rotation={turn} scale={scale} geometry={geometry} material={paint(p)} />;
};
export const Ball: React.FC<At & { paint: Paint; shiny?: boolean }> = ({ at, turn, scale, paint: p, shiny }) => (
  <mesh position={at} rotation={turn} scale={scale} material={paint(p, shiny)}><sphereGeometry args={[1, 64, 48]} /></mesh>
);
export const Tube: React.FC<At & { r: [top: number, bottom: number]; h: number; paint: Paint; shiny?: boolean }> = ({ at, turn, scale, r, h, paint: p, shiny }) => (
  <mesh position={at} rotation={turn} scale={scale} material={paint(p, shiny)}><cylinderGeometry args={[r[0], r[1], h, 64]} /></mesh>
);
// A round-ended rod between two points.
export const Rod: React.FC<{ from: THREE.Vector3; to: THREE.Vector3; r: number; paint: Paint; shiny?: boolean; flat?: number }> = ({ from, to, r, paint: p, shiny, flat = 1 }) => {
  const dir = to.clone().sub(from);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return (
    <group position={from.clone().add(to).multiplyScalar(0.5)} quaternion={q} scale={[1, 1, flat]}>
      <mesh scale={[r, dir.length() / 2 + r, r]} material={paint(p, shiny)}><sphereGeometry args={[1, 48, 48]} /></mesh>
    </group>
  );
};
// One flat color: the sky's things, shadows, glows.
export const Disc: React.FC<At & { color: string; opacity?: number; order?: number }> = ({ at, turn, scale, color, opacity = 1, order }) => (
  <mesh position={at} rotation={turn} scale={scale} renderOrder={order}>
    <circleGeometry args={[1, 96]} />
    <meshBasicMaterial color={color} transparent={opacity < 1} opacity={opacity} depthWrite={opacity === 1} />
  </mesh>
);
export const Plain: React.FC<At & { size: [number, number]; color: string }> = ({ at, turn, size, color }) => (
  <mesh position={at} rotation={turn}><planeGeometry args={size} /><meshBasicMaterial color={color} side={THREE.DoubleSide} /></mesh>
);

export const Camera: React.FC<{ eye: [number, number, number]; aim: [number, number, number] }> = ({ eye, aim }) => {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    camera.position.set(...eye);
    camera.lookAt(...aim);
    camera.updateMatrixWorld();
  });
  return null;
};

// The little chest whose contents everyone is after. Stands on y = 0.
export const Chest: React.FC<At> = ({ at, turn, scale }) => (
  <group position={at} rotation={turn} scale={scale}>
    <Block at={[0, 0.3, 0]} size={[1.3, 0.6, 0.9]} paint={PAINT.wood} round={0.08} />
    <Block at={[0, 0.72, 0]} size={[1.38, 0.3, 0.98]} paint={["#5A3A30", "#85553F", "#A46D50"]} round={0.12} />
    {[-0.46, 0.46].map((x) => <Block key={x} at={[x, 0.43, 0]} size={[0.13, 0.9, 1.02]} paint={PAINT.slate} round={0.05} />)}
    <Block at={[0, 0.55, 0.48]} size={[0.26, 0.3, 0.12]} paint={PAINT.orange} round={0.05} />
    <mesh position={[0, 0.56, 0.545]}><circleGeometry args={[0.045, 32]} /><meshBasicMaterial color={BRAND.navy} /></mesh>
  </group>
);
