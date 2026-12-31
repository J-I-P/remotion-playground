// The copyist from EP01, built like the hero: a ball, stubby limbs, flat ovals
// for a face, and a tuft where the hero has his mark. Stands on y = 0; one unit
// is the body radius, same as the hero.
import * as THREE from "three";
import { BRAND } from "../../brand/tokens";
import { Ball, paint, PAINT, Rod } from "./flat";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const onBody = (az: number, el: number, r = 1) => v(Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r, Math.cos(az) * Math.cos(el) * r);

const Oval: React.FC<{ az: number; el: number; w: number; h: number; color: string; r?: number }> = ({ az, el, w, h, color, r = 0.995 }) => (
  <mesh position={onBody(az, el, r)} rotation={[-el, az, 0, "YXZ"]} scale={[w, h, 0.03]}>
    <sphereGeometry args={[1, 40, 40]} /><meshBasicMaterial color={color} />
  </mesh>
);

export type CrowPose = {
  x?: number; y?: number; z?: number; yaw?: number; pitch?: number; roll?: number; squash?: number;
  look?: [number, number]; // pupils, -1..1
  wide?: number; // 0 = sly, half shut; 1 = eyes wide open
  blink?: number;
  beak?: number; // how far open
  left?: THREE.Vector3; right?: THREE.Vector3; // wing tips, in body space (origin = middle of the body)
  tuft?: number; // radians the tuft bends back
  held?: React.ReactNode; // sits at the tip of the wing on +x... his left
};
export const Crow: React.FC<CrowPose> = ({ x = 0, y = 0, z = 0, yaw = 0, pitch = 0, roll = 0, squash = 0, look = [0, 0], wide = 0, blink = 0, beak = 0, left = v(-1.12, -0.62, 0.3), right = v(1.12, -0.62, 0.3), tuft = 0, held }) => {
  const s: [number, number, number] = [1 + squash * 0.25, 1 - squash * 0.25, 1 + squash * 0.25];
  const lid = Math.max(blink, 0.42 * (1 - wide));
  return (
    <group position={[x, y, z]}>
      {[-1, 1].map((k) => <Rod key={k} from={v(k * 0.34, 0.5, 0)} to={v(k * 0.36, 0.1, 0.08)} r={0.13} paint={PAINT.beak} />)}
      <group position={[0, 0.34, 0]} scale={s}>
        <group position={[0, 1, 0]} rotation={[pitch, yaw, roll, "YXZ"]}>
          <Ball paint={PAINT.crow} shiny />
          {/* pale belly, laid on like the hero's blush */}
          <Oval az={0} el={-0.72} w={0.55} h={0.42} color="#4F6A8E" r={0.975} />
          {[-1, 1].map((k) => (
            <group key={k}>
              <Oval az={k * 0.4} el={0.2} w={0.23} h={0.25} color={BRAND.paper} />
              <Oval az={k * 0.4 + look[0] * 0.1} el={0.19 + look[1] * 0.08} w={0.115 - 0.03 * wide} h={0.15 - 0.035 * wide} color={BRAND.navy} r={1.022} />
              {/* a lid, not a line: the sly look */}
              <group position={onBody(k * 0.4, 0.2, 0.985)} rotation={[-0.2, k * 0.4, 0, "YXZ"]}>
                <mesh rotation={[0, 0, k * 0.28 * (1 - wide)]} position={[0, 0.3 - 0.52 * lid * 0.5, 0.065]} scale={[0.29, 0.26 * Math.max(0.01, lid) + 0.02, 0.03]} material={paint(PAINT.crow, true)}>
                  <sphereGeometry args={[1, 40, 40]} />
                </mesh>
              </group>
              <Oval az={k * 0.78} el={-0.08} w={0.13} h={0.08} color="#FF8F8F" />
            </group>
          ))}
          {/* monocle and its chain */}
          <mesh position={onBody(0.4, 0.2, 1.045)} rotation={[-0.2, 0.4, 0, "YXZ"]} material={paint(PAINT.orange)}><torusGeometry args={[0.31, 0.038, 20, 80]} /></mesh>
          {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={onBody(0.74 + 0.045 * i, 0.1 - 0.1 * i, 1.03)} material={paint(PAINT.orange)}><sphereGeometry args={[0.028, 16, 16]} /></mesh>)}
          {/* beak: two cones that open */}
          <group position={onBody(0, 0.02, 0.93)}>
            <mesh rotation={[Math.PI / 2 - beak * 0.25, 0, 0]} position={[0, 0.03 + beak * 0.03, 0.2]} scale={[1.05, 1, 0.75]} material={paint(PAINT.beak)}><coneGeometry args={[0.18, 0.5, 48]} /></mesh>
            {beak > 0.02 && <mesh rotation={[Math.PI / 2 + beak * 0.55, 0, 0]} position={[0, -0.06 - beak * 0.1, 0.13]} scale={[0.9, 1, 0.5]} material={paint(["#5F7288", "#8598AE", "#9DB0C4"])}><coneGeometry args={[0.16, 0.36, 48]} /></mesh>}
          </group>
          {/* tuft */}
          {[-0.42, 0, 0.42].map((a, i) => (
            <Rod key={i} from={v(a * 0.25, 0.95, -0.02)} to={v(Math.sin(a + tuft * 0.4) * 0.42, 0.98 + 0.36 * Math.cos(a) - Math.abs(tuft) * 0.08, -0.1 - tuft * 0.25)} r={0.085} paint={PAINT.crow} shiny />
          ))}
          <Rod from={v(-0.82, -0.18, 0.12)} to={left} r={0.21} paint={PAINT.crow} shiny flat={0.75} />
          <Rod from={v(0.82, -0.18, 0.12)} to={right} r={0.21} paint={PAINT.crow} shiny flat={0.75} />
          {held && <group position={left}>{held}</group>}
        </group>
      </group>
    </group>
  );
};

// A feather pen; its nib is at the origin.
export const Quill: React.FC<{ tilt?: [number, number, number] }> = ({ tilt = [0, 0, 0] }) => (
  <group rotation={tilt}>
    <Rod from={v(0, 0.02, 0)} to={v(0, 1.15, 0)} r={0.022} paint={PAINT.slate} />
    <group position={[0, 0.92, 0]}><mesh scale={[0.17, 0.5, 0.035]} material={paint(PAINT.paper)}><sphereGeometry args={[1, 40, 40]} /></mesh></group>
    <Rod from={v(0, 0.5, 0.04)} to={v(0, 1.32, 0.04)} r={0.012} paint={PAINT.slate} />
  </group>
);
