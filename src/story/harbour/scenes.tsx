// Two places from EP01: the harbour at night, and the crow's cellar under the
// lighthouse. The hero is the channel's own model, unchanged.
import { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { BRAND } from "../../brand/tokens";
import { fade, kf } from "../anim";
import { acting, walk } from "../hero3d/acting";
import { MarkHeroModel, moodAt } from "../hero3d/MarkHero";
import type { Mood } from "../hero3d/model";
import { Crow, Quill } from "./Crow";
import { Ball, Block, Camera, Chest, Disc, paint, PAINT, Plain, Rod, Tube } from "./flat";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const blinkAt = (f: number, at: number[]) => at.reduce((m, b) => Math.max(m, 1 - Math.min(1, Math.abs(f - b) / 3)), 0);

// Many copies of one rounded block, for boards and drawers.
const Copies: React.FC<{ geometry: THREE.BufferGeometry; material: THREE.Material; at: THREE.Matrix4[] }> = ({ geometry, material, at }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    at.forEach((m, i) => ref.current?.setMatrixAt(i, m));
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, [at]);
  return <instancedMesh ref={ref} args={[geometry, material, at.length]} frustumCulled={false} />;
};
const place = (x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(v(x, y, z), new THREE.Quaternion(), v(sx, sy, sz));

// ------------------------------------------------------------- Harbour, night
export const HARBOUR_FRAMES = 210;
const BEAT = 9;
const STRIDE = 0.6; // what one step of walk() covers, in body radii
const STOP = 108;
const LIGHT = v(6.2, 0, -15);
const LAMP_Y = 5.15;

const Lighthouse: React.FC<{ f: number }> = ({ f }) => {
  const turn = -0.75 + f * 0.022;
  const beam = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.16, 2.6, 26, 48, 1, true);
    g.translate(0, -13, 0);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  return (
    <group position={LIGHT}>
      <Ball at={[0, -1.5, 0]} scale={[3.4, 1.7, 2]} paint={PAINT.stone} />
      <Ball at={[-2.4, -1.5, 0.6]} scale={[1.6, 0.9, 1.2]} paint={PAINT.stone} />
      <Ball at={[2.6, -1.5, 0.4]} scale={[1.5, 1.1, 1.2]} paint={PAINT.stone} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Tube key={i} at={[0, 0.45 + i * 0.86, 0]} h={0.86} r={[0.94 - (i + 1) * 0.075, 0.94 - i * 0.075]} paint={i % 2 ? PAINT.orange : PAINT.paper} />
      ))}
      <Block at={[0, 0.42, 0.9]} size={[0.44, 0.8, 0.14]} paint={PAINT.night} round={0.14} />
      <Block at={[0, 2.62, 0.74]} size={[0.26, 0.42, 0.12]} paint={["#FFB27A", "#FFD3AE", "#FFD3AE"]} round={0.12} />
      <Tube at={[0, 4.68, 0]} h={0.16} r={[0.86, 0.78]} paint={PAINT.slate} />
      <Tube at={[0, LAMP_Y, 0]} h={0.8} r={[0.4, 0.4]} paint={["#FFD3AE", "#FFE9D6", "#FFFFFF"]} />
      {[0, 1, 2, 3, 4, 5].map((i) => <Tube key={i} at={[Math.sin(i * 1.047 + 0.3) * 0.47, LAMP_Y, Math.cos(i * 1.047 + 0.3) * 0.47]} h={0.8} r={[0.035, 0.035]} paint={PAINT.slate} />)}
      <Tube at={[0, 5.88, 0]} h={0.66} r={[0.06, 0.72]} paint={PAINT.orange} />
      <Ball at={[0, 6.24, 0]} scale={0.1} paint={PAINT.paper} />
      <group position={[0, LAMP_Y, 0]} rotation={[0, turn, 0]}>
        <mesh geometry={beam} renderOrder={5}><meshBasicMaterial color="#FFE9D6" transparent opacity={0.13} depthWrite={false} /></mesh>
      </group>
      <Disc at={[0, LAMP_Y, 0.6]} scale={1.25} color="#FFD3AE" opacity={0.16} order={6} />
    </group>
  );
};

const House: React.FC<{ at: [number, number, number]; w: number; h: number; lit: number[] }> = ({ at, w, h, lit }) => {
  const roof = useMemo(() => {
    const s = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.2, 0), new THREE.Vector2(w / 2 + 0.2, 0), new THREE.Vector2(0, w * 0.48)]);
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4 });
    g.translate(0, h, -0.85);
    return g;
  }, [w, h]);
  return (
    <group position={at}>
      <Block at={[0, h / 2, 0]} size={[w, h, 1.5]} paint={PAINT.stone} />
      <mesh geometry={roof} material={paint(PAINT.woodDark)} />
      {lit.map((x) => <Block key={x} at={[x, h * 0.55, 0.77]} size={[0.32, 0.4, 0.06]} paint={["#FF6A00", "#FFB27A", "#FFB27A"]} round={0.08} />)}
    </group>
  );
};

const WAVES = Array.from({ length: 90 }, (_, i) => {
  const deep = random(`wz${i}`) ** 1.3;
  return { x: (random(`wx${i}`) - 0.5) * (22 + deep * 44), z: -3 - deep * 36, w: 0.5 + random(`ww${i}`) * 1.3, p: random(`wp${i}`) * 6.28 };
});
const STARS = Array.from({ length: 46 }, (_, i) => ({ x: (random(`sx${i}`) - 0.5) * 62, y: 5 + random(`sy${i}`) * 17, r: 0.04 + random(`sr${i}`) * 0.07, p: random(`sp${i}`) * 6 }));
const BOARD = new THREE.BoxGeometry(0.72, 0.18, 4.2);
const BOARDS = Array.from({ length: 34 }, (_, i) => place(-13 + i * 0.78, -0.09 - 0.02 * random(`b${i}`), 0.1 + 0.16 * (random(`bz${i}`) - 0.5)));

export const HarbourNight: React.FC<{ f: number }> = ({ f }) => {
  const speed = STRIDE / BEAT;
  const at = (g: number) => -5.9 + speed * Math.min(g, STOP);
  const going = 1 - fade(f, STOP - 4, STOP + 5);
  const now = moodAt(f, [[0, "calm"], [138, "wonder"]]);
  const act = acting(now.mood, f - now.since);
  const step = walk(Math.min(f, STOP), BEAT);
  const still = f >= STOP;
  const x = at(f);
  const yaw = kf(f, [[STOP - 6, 0.72], [STOP + 8, 0.55], [134, 0.55], [148, 0.42]]);
  const push = kf(f, [[150, 0], [HARBOUR_FRAMES, 1]]);
  const drift = kf(f, [[0, 0], [150, 1]]);
  const bob = Math.sin(f / 13);
  return (
    <>
      <Camera
        eye={[-1.6 + 1.6 * drift + 5.6 * push, 2.9 + 0.7 * push, 14.5 - 1.6 * drift - 9 * push]}
        aim={[-0.6 + 1.4 * drift + 4.5 * push, 2.15 + 1.7 * push, -1 - 9 * push]}
      />
      <Plain at={[0, 0, -60]} size={[200, 120]} color={BRAND.navy} />
      {STARS.map((s, i) => <Disc key={i} at={[s.x, s.y, -58]} scale={s.r * (1 + 0.35 * Math.sin(f / 9 + s.p))} color="#9DB0C4" />)}
      <Disc at={[-9.5, 13.5, -57]} scale={2.1} color={BRAND.paper} />
      {([[-10.2, 14.1, 0.42], [-8.8, 12.9, 0.3], [-9.1, 14.4, 0.2]] as const).map(([mx, my, r]) => <Disc key={mx} at={[mx, my, -56.9]} scale={r} color="#D3D0CA" />)}
      {([[-22, 9, 3.2], [2, 13, 2.4], [20, 10.5, 3]] as const).map(([cx, cy, s], i) => (
        <group key={cx} position={[cx + f * 0.008 * (i + 1), cy, -55 + i]} scale={s}>
          {[[-1, 0, 0.42], [-0.35, 0.2, 0.6], [0.4, 0.12, 0.5], [1, 0, 0.36]].map(([a, b, r]) => <Disc key={a} at={[a, b, 0]} scale={r} color={BRAND.navy800} />)}
          <Plain at={[0, -0.2, 0]} size={[2.2, 0.36]} color={BRAND.navy800} />
        </group>
      ))}
      {([[-24, 13, 3.4], [-8, 17, 2.6], [16, 20, 3.8], [34, 12, 3]] as const).map(([hx, w, h]) => <Disc key={hx} at={[hx, -1.6, -50]} scale={[w, h, 1]} color="#14263A" />)}
      <Plain at={[0, -1.2, -28]} turn={[-Math.PI / 2, 0, 0]} size={[160, 62]} color="#1A3550" />
      {WAVES.map((w, i) => {
        const s = 0.55 + 0.45 * Math.sin(f / 17 + w.p);
        const shine = Math.abs(w.x - w.z * 0.155 - 0.2) < 1.6 && w.z < -9;
        return <Disc key={i} at={[w.x + Math.sin(f / 40 + w.p) * 0.5, -1.17, w.z]} turn={[-Math.PI / 2, 0, 0]} scale={[w.w * s, 0.075 + 0.0035 * -w.z, 1]} color={shine ? "#C9CDD0" : "#2B4C6B"} />;
      })}
      <Ball at={[-14, -2, -17]} scale={[6.4, 2.1, 3]} paint={PAINT.night} />
      <House at={[-12.4, -0.1, -15.4]} w={2} h={1.7} lit={[-0.45, 0.45]} />
      <House at={[-9.9, -0.3, -15.2]} w={1.7} h={1.3} lit={[0]} />
      <House at={[-14.9, -0.1, -15.8]} w={1.9} h={2.2} lit={[0.35]} />
      <Lighthouse f={f} />
      {/* a small boat, tied up */}
      <group position={[-3.4, -1.1 + 0.05 * bob, -5.2]} rotation={[0, 0.25, 0.035 * bob]}>
        <mesh scale={[1.5, 0.62, 0.62]} position={[0, 0.42, 0]} rotation={[Math.PI, 0, 0]} material={paint(PAINT.orange)}><sphereGeometry args={[1, 64, 32, 0, 6.2832, 0, Math.PI / 2]} /></mesh>
        <Disc at={[0, 0.425, 0]} turn={[-Math.PI / 2, 0, 0]} scale={[1.36, 0.5, 1]} color="#7A3100" />
        <Tube at={[0, 0.42, 0]} h={0.08} r={[1, 1]} scale={[0.2, 1, 0.5]} paint={PAINT.paper} />
        <Rod from={v(0.35, 0.3, 0)} to={v(0.35, 2.7, 0)} r={0.05} paint={PAINT.slate} />
        <mesh position={[0.28, 0.75, 0]} material={paint(PAINT.paper)}><extrudeGeometry args={[SAIL, { depth: 0.04, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }]} /></mesh>
      </group>
      {/* dock */}
      <Copies geometry={BOARD} material={paint(PAINT.dock)} at={BOARDS} />
      <Plain at={[0, -0.2, 0.1]} turn={[-Math.PI / 2, 0, 0]} size={[30, 4]} color="#14263A" />
      <Block at={[0, -0.34, 2.05]} size={[30, 0.3, 0.2]} paint={PAINT.night} />
      {[-7.4, -3.3, 0.8, 4.9, 9].map((px) => (
        <group key={px}>
          <Tube at={[px, -0.35, -2.15]} h={2.1} r={[0.2, 0.22]} paint={PAINT.slate} />
          <Tube at={[px, 0.72, -2.15]} h={0.09} r={[0.24, 0.24]} paint={PAINT.paper} />
        </group>
      ))}
      <Disc at={[3.55, 0.012, -0.1]} turn={[-Math.PI / 2, 0, 0]} scale={[0.95, 0.68, 1]} color="#000000" opacity={0.38} />
      <Chest at={[3.55, 0, -0.1]} turn={[0, -0.32, 0]} />
      <group position={[0, 0.015, 0]}>
        <MarkHeroModel
          mood={now.mood}
          from={now.from}
          turn={now.turn}
          x={x}
          yaw={yaw + (still ? act.yaw * 0.25 : 0)}
          pitch={kf(f, [[STOP, 0], [STOP + 10, 0.22], [134, 0.22], [148, -0.16]])}
          roll={act.roll}
          lean={step.lean * going + act.lean * (1 - going) * 0.35}
          hop={step.hop * going}
          squash={act.squash * (1 - going) + 0.5 * Math.exp(-(((f - STOP - 5) / 4) ** 2)) + 0.4 * Math.exp(-(((f - 137) / 3) ** 2))}
          blink={blinkAt(f, [40, STOP + 6, 168])}
          sway={Math.sin(f / 6) * 0.05 - 0.12 * going}
          legs={{ left: { swing: step.legs.left!.swing! * going, lift: step.legs.left!.lift! * going }, right: { swing: step.legs.right!.swing! * going, lift: step.legs.right!.lift! * going } }}
          arms={going > 0 ? { left: { raise: 0.5 + 0.15 * (1 - going), forward: step.arms.left!.forward! * going }, right: { raise: 0.5 + 0.15 * (1 - going), forward: step.arms.right!.forward! * going } } : undefined}
        />
      </group>
    </>
  );
};
const SAIL = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0, 1.8), new THREE.Vector2(-1.35, 0.05)]);

// ------------------------------------------------- The cellar and its copyist
export const CELLAR_FRAMES = 240;
const COLS = 10;
const ROWS = 6;
const DRAWER = { w: 1.22, h: 0.78 };
const CABINET_X = 1.1;
const drawerAt = (c: number, r: number) => [CABINET_X + (c - (COLS - 1) / 2) * DRAWER.w, 0.1 + r * DRAWER.h] as const;
const cells = Array.from({ length: COLS * ROWS }, (_, i) => ({ c: i % COLS, r: Math.floor(i / COLS), out: random(`d${i}`) < 0.1 ? 0.22 : 0 }));
const FRONT = new THREE.BoxGeometry(DRAWER.w - 0.12, DRAWER.h - 0.12, 0.2);
const FRONTS = cells.map(({ c, r, out }) => place(...drawerAt(c, r), -4.1 + out));
const LABEL = new THREE.BoxGeometry(0.42, 0.2, 0.03);
const LABELS = cells.map(({ c, r, out }) => { const [x, y] = drawerAt(c, r); return place(x, y + 0.1, -3.98 + out); });
const KNOB = new THREE.SphereGeometry(0.065, 24, 24);
const KNOBS = cells.map(({ c, r, out }) => { const [x, y] = drawerAt(c, r); return place(x, y - 0.17, -3.95 + out); });

const ROWS_WRITTEN = 5;
const LINE = 17; // frames per written line
const PAGE = { x: -0.25, z: 1.15, w: 1.5 };
const WRITE = [6, 6 + ROWS_WRITTEN * LINE] as const;

export const Cellar: React.FC<{ f: number }> = ({ f }) => {
  const caught = 150; // the hero pops up
  const seen = 164; // the crow notices
  const writing = f < WRITE[1];
  const t = Math.min(ROWS_WRITTEN - 0.001, Math.max(0, (f - WRITE[0]) / LINE));
  const row = Math.floor(t);
  const along = Math.min(1, (t - row) / 0.85);
  const back = t - row > 0.85 ? (t - row - 0.85) / 0.15 : 0; // hand travels back for the next line
  const nib = v(
    PAGE.x - PAGE.w / 2 + 0.16 + (PAGE.w - 0.32) * (along - along * back),
    0.05 + (back > 0 ? 0.12 * Math.sin(back * Math.PI) : 0.03 * Math.abs(Math.sin(f * 1.1))),
    PAGE.z - 0.34 + (row + back) * 0.16 + 0.03 * Math.sin(f * 1.4),
  );
  const rest = fade(f, WRITE[1], WRITE[1] + 10);
  nib.lerp(v(-0.95, 0.5, 1.1), rest * rest * (3 - 2 * rest));
  // Crow stands behind the desk; the desk top is y = 0.
  const jump = f < seen ? 0 : Math.sin(fade(f, seen + 2, seen + 14) * Math.PI) * 0.5;
  const fright = fade(f, seen, seen + 5);
  const crow = { x: -0.55, y: -0.5 + jump, z: -0.75 };
  const crowYaw = kf(f, [[0, 0.12], [98, 0.12], [110, 0.5], [146, 0.5], [seen - 2, 0.42], [seen + 6, 0.62]]);
  const lean = kf(f, [[0, 0.2], [90, 0.2], [108, 0.12], [seen - 2, 0.12], [seen + 6, -0.08]]);
  const squash = 0.07 * Math.sin(f / 5) + (f < seen ? 0 : kf(f, [[seen, 0], [seen + 3, 0.9], [seen + 8, -1.1], [seen + 16, 0.7], [seen + 24, 0]]));
  // Wing tip to the pen: undo the body's own turn.
  const turned = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(lean, crowYaw, 0, "YXZ"));
  const local = (p: THREE.Vector3) => p.clone().sub(v(crow.x, crow.y + 1.34, crow.z)).applyMatrix4(turned.clone().invert());
  const wing = (p: THREE.Vector3, up: THREE.Vector3) => local(p).lerp(up, fright);
  const grip = nib.clone().add(v(-0.1, 0.32, -0.12));
  // The pen he drops
  const fall = Math.max(0, f - seen - 3);
  const penY = Math.max(0.05, grip.y + 0.12 * fall - 0.016 * fall * fall);
  const landed = penY <= 0.05;

  const beats: [number, Mood][] = [[0, "calm"], [caught + 12, "alarmed"]];
  const hero = moodAt(f, beats);
  const act = acting(hero.mood, f - hero.since);
  const rise = kf(f, [[caught, 0], [caught + 9, 1.14], [caught + 14, 1]]);
  const flick = 1 + 0.07 * Math.sin(f * 0.9) + 0.05 * Math.sin(f * 1.7);
  const zoom = kf(f, [[0, 0], [130, 1]]);
  const wideShot = kf(f, [[caught - 14, 0], [caught + 6, 1]]);
  const shake = f < seen ? 0 : Math.exp(-(f - seen) * 0.2) * Math.sin(f * 2.4) * 0.05;
  const lines = Math.min(ROWS_WRITTEN, row + 1);
  return (
    <>
      <Camera
        eye={[0.9 - 0.7 * zoom + 0.75 * wideShot, 3.1 - 0.5 * zoom + 0.35 * wideShot + shake, 11.6 - 2.3 * zoom + 2.3 * wideShot]}
        aim={[0.9 - 0.45 * zoom + 0.7 * wideShot, 1.0 + 0.05 * zoom + 0.35 * wideShot + shake, -0.6]}
      />
      <Plain at={[0, 2, -4.9]} size={[40, 30]} color="#14263A" />
      {/* cabinet */}
      <Block at={[CABINET_X, 2, -4.45]} size={[COLS * DRAWER.w + 0.3, ROWS * DRAWER.h + 0.5, 0.6]} paint={PAINT.woodDark} />
      <Block at={[CABINET_X, 4.6, -4.3]} size={[COLS * DRAWER.w + 0.7, 0.2, 1]} paint={PAINT.wood} />
      <Copies geometry={FRONT} material={paint(PAINT.wood)} at={FRONTS} />
      <Copies geometry={LABEL} material={paint(PAINT.paper)} at={LABELS} />
      <Copies geometry={KNOB} material={paint(PAINT.orange)} at={KNOBS} />
      {/* stairway up to the lighthouse */}
      <group position={[-7.1, 0, -4.4]}>
        <Block at={[0, 1.2, 0]} size={[3, 6, 0.5]} paint={PAINT.stone} round={0.2} />
        <Plain at={[0, 0.7, 0.27]} size={[2, 3.6]} color="#0B1725" />
        <Disc at={[0, 2.5, 0.27]} scale={1} color="#0B1725" />
        {[0, 1, 2, 3, 4].map((i) => <Block key={i} at={[0.1 * i, -0.55 + i * 0.5, 0.62 - i * 0.05]} size={[1.9 - i * 0.24, 0.42, 0.4]} paint={PAINT.stone} />)}
      </group>
      {/* candle light: two flat rings on the wall */}
      <Disc at={[5, 1.7, -3.4]} scale={3.3 * flick} color="#FF6A00" opacity={0.1} order={1} />
      <Disc at={[5, 1.7, -3.35]} scale={2 * flick} color="#FFB27A" opacity={0.14} order={2} />
      {/* desk */}
      <Block at={[0, -0.14, 0.75]} size={[13, 0.28, 2.9]} paint={["#5A3A30", "#85553F", "#A46D50"]} />
      <Block at={[0, -1.6, 0.55]} size={[12.4, 2.7, 2.1]} paint={PAINT.wood} />
      {[-4, 0, 4].map((x) => <Block key={x} at={[x, -1.05, 1.62]} size={[3.3, 0.9, 0.1]} paint={["#5A3A30", "#7B4F3C", "#85553F"]} />)}
      {/* the pages he has copied */}
      {Array.from({ length: 7 }, (_, i) => <Block key={i} at={[-2.75 + 0.06 * Math.sin(i * 2.4), 0.03 + i * 0.055, 0.75]} turn={[0, 0.16 + 0.1 * Math.sin(i * 1.9), 0]} size={[1.15, 0.045, 0.85]} paint={i % 2 ? PAINT.paper : ["#A5A19A", "#D3D0CA", "#E3E0DA"]} round={0.02} />)}
      <Disc at={[PAGE.x, 0.004, PAGE.z]} turn={[-Math.PI / 2, 0, 0]} scale={[0.95, 0.6, 1]} color="#000000" opacity={0.25} />
      <Block at={[PAGE.x, 0.02, PAGE.z]} size={[PAGE.w, 0.03, 1.02]} paint={PAINT.paper} round={0.015} />
      {Array.from({ length: lines }, (_, i) => {
        const full = PAGE.w - 0.32;
        const w = Math.max(0.01, full * (i < row || !writing ? (i === ROWS_WRITTEN - 1 ? 1 : 0.86 + 0.14 * random(`l${i}`)) : along));
        return <Block key={i} at={[PAGE.x - full / 2 + w / 2, 0.04, PAGE.z - 0.34 + i * 0.16]} size={[1, 0.012, 0.055]} scale={[w, 1, 1]} paint={["#0E1C2C", "#0E1C2C", "#0E1C2C"]} round={0.005} />;
      })}
      {/* chest, open to inspection */}
      <Disc at={[1.4, 0.005, 0.62]} turn={[-Math.PI / 2, 0, 0]} scale={[0.92, 0.6, 1]} color="#000000" opacity={0.3} />
      <Chest at={[1.4, 0, 0.6]} turn={[0, -0.3, 0]} scale={0.95} />
      {/* candle */}
      <group position={[4.5, 0, 0.7]}>
        <Disc at={[0, 0.005, 0]} turn={[-Math.PI / 2, 0, 0]} scale={[0.6, 0.5, 1]} color="#000000" opacity={0.3} />
        <Tube at={[0, 0.06, 0]} h={0.12} r={[0.52, 0.38]} paint={PAINT.orange} />
        <Tube at={[0, 0.58, 0]} h={0.95} r={[0.2, 0.21]} paint={PAINT.paper} />
        <Rod from={v(0, 1.02, 0)} to={v(0, 1.18, 0)} r={0.02} paint={PAINT.night} />
        <group position={[0, 1.18, 0]} rotation={[0, 0, 0.06 * Math.sin(f * 0.5)]} scale={[1, flick, 1]}>
          <mesh material={FLAME}><latheGeometry args={[TEAR, 48]} /></mesh>
          <mesh position={[0, 0.03, 0.16]} scale={0.52} material={FLAME_IN}><latheGeometry args={[TEAR, 48]} /></mesh>
        </group>
      </group>
      <group position={[-1.75, 0, 1.35]}>
        <Tube at={[0, 0.16, 0]} h={0.32} r={[0.17, 0.24]} paint={PAINT.slate} />
        <Tube at={[0, 0.34, 0]} h={0.06} r={[0.2, 0.2]} paint={PAINT.night} />
      </group>
      <Crow
        {...crow}
        yaw={crowYaw}
        pitch={lean}
        squash={squash}
        look={[kf(f, [[0, -0.2], [WRITE[1], -0.2], [104, 0.9], [seen, 0.9], [seen + 4, 1]]) + (writing ? 0.25 * (along - 0.5) : 0), writing ? -0.9 : kf(f, [[WRITE[1], -0.9], [104, -0.5], [seen, -0.4], [seen + 4, 0.35]])]}
        wide={fright}
        blink={blinkAt(f, [34, 72, 101, 134, 208, 214])}
        beak={f < seen ? 0 : kf(f, [[seen + 2, 0], [seen + 7, 1], [seen + 40, 0.55]])}
        tuft={kf(f, [[0, 0.5], [seen, 0.5], [seen + 6, -0.5]]) + 0.06 * Math.sin(f / 7)}
        left={wing(grip, v(-1.38, 0.62, 0.25))}
        right={wing(v(0.75, 0.3, 0.75), v(1.38, 0.62, 0.25))}
      />
      {fall === 0 ? (
        <group position={nib}><Quill tilt={[-0.15, 0, 0.5 + 0.09 * Math.sin(f * 1.3) * (writing ? 1 : 0)]} /></group>
      ) : (
        <group position={[-0.95 - Math.min(fall, 16) * 0.012, penY, 1.3]}><Quill tilt={[landed ? -0.06 : -0.15, 0, landed ? 1.54 : 0.5 + fall * 0.09]} /></group>
      )}
      {f >= caught && (
        <group position={[2.95, -3.1 + 2.5 * rise, -1.0]}>
          <MarkHeroModel
            mood={hero.mood} from={hero.from} turn={hero.turn}
            yaw={kf(f, [[caught, 0], [caught + 8, -0.35], [seen + 20, -0.5]])}
            pitch={0.08} roll={act.roll} x={act.x} hop={act.hop * 0.5} squash={act.squash * 0.8}
            blink={blinkAt(f, [caught + 8, 211])} sway={Math.sin(f / 6) * 0.05} shadow={false}
          />
        </group>
      )}
    </>
  );
};
const TEAR = Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI; return new THREE.Vector2(0.16 * Math.sin(a) * (1 - 0.42 * (i / 24)) + 0.0001, 0.27 - 0.27 * Math.cos(a)); });
const FLAME = new THREE.MeshBasicMaterial({ color: "#FF6A00" });
const FLAME_IN = new THREE.MeshBasicMaterial({ color: "#FFD3AE" });
