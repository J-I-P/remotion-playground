// The captain's acting: frame in, joints out. No state, so any frame renders alone.
import * as THREE from "three";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, f: number) => { const t = clamp((f - a) / (b - a)); return t * t * t * (t * (6 * t - 15) + 10); };
// Smooth path through keyframes, resting at each one.
type Key<T> = readonly (readonly [number, T])[];
const track = (f: number, keys: Key<number>) => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) v += (keys[i][1] - keys[i - 1][1]) * smooth(keys[i - 1][0], keys[i][0], f);
  return v;
};
// A damped spring kicked at frame `at`: the follow-through on hat and belly.
const wobble = (f: number, at: number, freq = 0.42, damp = 0.1) => (f < at ? 0 : Math.sin((f - at) * freq) * Math.exp(-(f - at) * damp));

export const FRAMES = 360;
const STEP = 12; // frames per step
const WALK_END = 96;
const BODY_Y = 1.3;

// ---- Where he goes
const posX = (f: number) => {
  const speed = 0.52 / STEP; // body radii per frame
  const slow = 16; // eases to a stop over the last frames of the walk
  const t = f - (WALK_END - slow);
  const run = t <= 0 ? f : WALK_END - slow + (t >= 2 * slow ? slow : t - (t * t) / (4 * slow));
  return -4.15 + speed * run;
};
const yawAt = (f: number) => track(f, [[92, 0.92], [122, -0.02], [214, 0.12], [242, 2.85], [290, 2.85], [318, 0.12]]);
const feetYaw = (f: number) => track(f, [[92, 1.2], [122, 0.05], [214, 0.05], [242, 2.75], [290, 2.75], [318, 0.1]]);

// Each landing puts one foot under where the body is about to be, then it stays put.
const LANDINGS = [-12, 0, 12, 24, 36, 48, 60, 72, 84, 96, 108, 119, 225, 234, 243, 303, 312, 321];
const SWING = 9.5;
const footTarget = (land: number, side: number) => {
  const at = land + STEP * 0.5;
  const yaw = feetYaw(at);
  return { p: V(posX(at) + Math.cos(yaw) * side * 0.33, 0, -Math.sin(yaw) * side * 0.33), yaw };
};
const foot = (f: number, i: number) => {
  const side = i === 0 ? -1 : 1;
  const mine = LANDINGS.filter((_, k) => k % 2 === i);
  let from = footTarget(mine[0], side);
  for (const land of mine) {
    const to = footTarget(land, side);
    if (f >= land) { from = to; continue; }
    const t = clamp((f - (land - SWING)) / SWING);
    if (t <= 0) break;
    const e = t * t * (3 - 2 * t);
    const lift = Math.sin(Math.PI * t) * 0.17;
    const stride = Math.min(1, from.p.distanceTo(to.p));
    return { p: from.p.clone().lerp(to.p, e).setY(lift), yaw: from.yaw + (to.yaw - from.yaw) * e, pitch: (t < 0.5 ? 0.55 * Math.sin(Math.PI * 2 * t) : -0.4 * Math.sin(Math.PI * (2 * t - 1))) * stride };
  }
  return { ...from, pitch: 0 };
};

// ---- Arm poses, in the body's own space for the arm on +x (viewer's right when he faces us).
type Arm = { el: THREE.Vector3; wr: THREE.Vector3; dir: THREE.Vector3; palm: THREE.Vector3; curl: number; spread: number };
const A = (el: number[], wr: number[], dir: number[], palm: number[], curl: number, spread = 0.05): Arm => ({
  el: V(el[0], el[1], el[2]), wr: V(wr[0], wr[1], wr[2]), dir: V(dir[0], dir[1], dir[2]), palm: V(palm[0], palm[1], palm[2]), curl, spread,
});
const HANG = A([1.13, -0.43, 0.06], [1.17, -0.71, 0.17], [-0.12, -1, 0.2], [-1, 0.1, 0.1], 0.42);
const FORE = A([1.12, -0.44, 0.24], [1.07, -0.52, 0.55], [-0.15, -0.25, 1], [-1, 0, -0.1], 0.72);
const BACK = A([1.12, -0.4, -0.16], [1.16, -0.68, -0.3], [-0.1, -1, -0.35], [-1, 0.1, 0], 0.6);
const OFFER = A([1.22, -0.42, 0.24], [1.44, -0.12, 0.42], [0.94, 0.27, 0.12], [-0.3, 0.62, 0.72], 0.05, 0.05);
const OFFER_UP = A([1.24, -0.36, 0.26], [1.5, -0.02, 0.44], [0.9, 0.46, 0.14], [-0.4, 0.55, 0.74], 0.02, 0.1);
const HIP = A([1.31, -0.42, 0.12], [1.13, -0.72, 0.4], [-0.72, -0.16, 0.5], [-0.45, 0.1, -0.85], 0.8);
const WAVE_A = A([1.36, 0.02, 0.0], [1.52, 0.4, 0.06], [-0.05, 1, 0.05], [0.05, -0.05, 1], 0.02, 0.17);
const WAVE_B = A([1.36, -0.02, 0.0], [1.68, 0.3, 0.06], [0.62, 0.8, 0.05], [0.05, -0.05, 1], 0.02, 0.17);
const mix = (a: Arm, b: Arm, t: number, lag = 0): Arm => ({
  el: a.el.clone().lerp(b.el, clamp(t + lag * t * (1 - t))), wr: a.wr.clone().lerp(b.wr, t),
  dir: a.dir.clone().normalize().lerp(b.dir.clone().normalize(), clamp(t - lag * t * (1 - t))), palm: a.palm.clone().normalize().lerp(b.palm.clone().normalize(), clamp(t - lag * t * (1 - t))),
  curl: a.curl + (b.curl - a.curl) * clamp(t - lag * t * (1 - t)), spread: a.spread + (b.spread - a.spread) * t,
});
const SHOULDER = V(0.88, -0.22, 0.1);

const armPose = (f: number, i: number): Arm => {
  const swing = Math.sin((Math.PI * (f + 6)) / STEP) * (i === 0 ? 1 : -1);
  const walking = 1 - smooth(88, 108, f);
  let arm = mix(HANG, swing > 0 ? FORE : BACK, Math.abs(swing) * walking);
  if (i === 1) {
    arm = mix(arm, OFFER, smooth(130, 147, f), 0.7);
    const talk = (Math.sin((f - 150) * 0.21) * 0.5 + 0.5) * smooth(150, 160, f) * (1 - smooth(196, 212, f));
    arm = mix(arm, OFFER_UP, talk);
    arm = mix(arm, HANG, smooth(212, 228, f), 0.4);
    arm = mix(arm, OFFER, smooth(312, 330, f), 0.7);
    arm = mix(arm, OFFER_UP, wobble(f, 328, 0.3, 0.09) * 0.4 + 0.2 * smooth(326, 336, f));
  } else {
    arm = mix(arm, HIP, smooth(124, 140, f), 0.5);
    const up = smooth(232, 246, f) * (1 - smooth(292, 306, f));
    arm = mix(arm, mix(WAVE_A, WAVE_B, Math.sin((f - 246) * 0.42) * 0.5 + 0.5), up, 0.3);
  }
  return arm;
};

const blinkAt = (f: number) => [52, 108, 172, 222, 300, 340].reduce((m, b) => Math.max(m, 1 - Math.min(1, Math.abs(f - b) / 3.2)), 0);

export type Rig = ReturnType<typeof rigAt>;
export const rigAt = (f: number) => {
  const walking = 1 - smooth(90, 106, f);
  const turning = smooth(216, 222, f) * (1 - smooth(243, 250, f)) + smooth(294, 300, f) * (1 - smooth(321, 328, f)) + smooth(98, 102, f) * (1 - smooth(119, 126, f));
  const phase = (Math.PI * f) / STEP;
  const breathe = Math.sin(f * 0.09);
  const gesture = wobble(f, 143) + wobble(f, 326) * 0.8;
  const crouch = 0.09 * Math.exp(-(((f - 131) / 5) ** 2)) + 0.06 * Math.exp(-(((f - 314) / 5) ** 2)) + 0.05 * Math.exp(-(((f - 216) / 5) ** 2));
  const bob = Math.abs(Math.sin(phase)) * 0.075 * walking + Math.abs(Math.sin((Math.PI * (f + 3)) / 9.5)) * 0.03 * turning;
  const squash = crouch + (0.028 * Math.cos(2 * phase) * walking) - gesture * 0.045 + breathe * 0.006 - 0.008;

  const yaw = yawAt(f);
  const roll = Math.sin(phase + Math.PI / 2 + Math.PI / 2) * 0.085 * walking + wobble(f, 112, 0.36, 0.12) * 0.05 + track(f, [[130, 0], [148, -0.07], [212, -0.07], [226, 0], [312, 0], [330, -0.08]]) + Math.sin(f * 0.21) * 0.014 * smooth(148, 158, f) * (1 - smooth(200, 212, f));
  const pitch = 0.05 * walking + crouch * 0.9 - gesture * 0.05 + track(f, [[232, 0], [250, -0.1], [290, -0.1], [312, 0]]);
  const rot = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pitch, yaw, roll, "YXZ"));
  const x = posX(f);
  const body = V(x, BODY_Y + bob - squash * 0.9 - 0.012 * walking, 0).add(V(0, 0, 0.0));
  const toWorld = (p: THREE.Vector3) => p.clone().applyMatrix4(rot).add(body);
  const m3 = (m: THREE.Matrix4) => new THREE.Matrix3().setFromMatrix4(m);

  const arms = [0, 1].map((i) => {
    const s = i === 0 ? -1 : 1;
    const flip = (v: THREE.Vector3) => V(v.x * s, v.y, v.z);
    const pose = armPose(f, i);
    // Fingers along +x, palm along +y, thumb along +z (mirrored in the shader for arm 0).
    const dir = flip(pose.dir).normalize();
    const palm = flip(pose.palm);
    palm.addScaledVector(dir, -palm.dot(dir)).normalize();
    const side = new THREE.Vector3().crossVectors(dir, palm);
    const hand = new THREE.Matrix4().multiplyMatrices(rot, new THREE.Matrix4().makeBasis(dir, palm, side));
    return { sh: toWorld(flip(SHOULDER)), el: toWorld(flip(pose.el)), wr: toWorld(flip(pose.wr)), hand: m3(hand), curl: new THREE.Vector2(pose.curl, pose.spread) };
  });
  const legs = [0, 1].map((i) => {
    const s = i === 0 ? -1 : 1;
    const ft = foot(f, i);
    const r = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(ft.pitch, ft.yaw + s * 0.22, 0, "YXZ"));
    return { hip: toWorld(V(s * 0.33, -0.78, 0)), ank: ft.p.clone().add(V(0, 0.155 + Math.abs(ft.pitch) * 0.1, 0)), rot: m3(r) };
  });

  // The hat sits a little loose, so it trails whatever the body does.
  const late = f - 4;
  const lag = (yawAt(f) - yawAt(late)) * 0.35;
  const hat = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-0.1 + gesture * 0.04 + 0.03 * Math.cos(2 * phase) * walking, -lag + 0.14, 0.3 - 0.4 * roll + wobble(f, 114, 0.45, 0.13) * 0.05, "ZXY"));

  const talking = smooth(148, 153, f) * (1 - smooth(200, 206, f));
  const syllable = 0.55 + 0.45 * Math.sin(f * 0.62) * Math.sin(f * 0.23 + 1);
  const cheer = smooth(238, 246, f) * (1 - smooth(288, 296, f));
  const mouth = 0.12 + 0.55 * smooth(134, 144, f) * (1 - smooth(204, 214, f)) * (1 - talking) + talking * syllable * 0.9 + cheer * 0.8 + 0.9 * smooth(318, 328, f);
  return {
    body, rot: m3(rot), squash, arms, legs, hat: m3(hat), hatLift: Math.max(0, wobble(f, 141, 0.5, 0.14)) * 0.05 - 0.0,
    face: new THREE.Vector4(blinkAt(f), clamp(mouth, 0, 1), 1, track(f, [[128, 0], [142, 0.8], [165, 0.3], [212, 0.2], [318, 0.2], [328, 0.9]])),
    look: new THREE.Vector2(track(f, [[86, 0], [94, -0.8], [122, 0], [206, 0], [214, 0.9], [240, 0], [288, 0], [296, -0.8], [318, 0]]), 0),
    boat: V(-3.6 + f * 0.013, -1.3 + 0.07 * Math.sin(f * 0.055), -15),
  };
};

// ---- Camera: follows the walk, swings around him while he talks, then looks past him to sea.
export const cameraAt = (f: number) => {
  const x = posX(f);
  const orbit = track(f, [[0, 0.1], [90, 0.02], [150, -0.3], [212, 0.2], [262, 0.34], [330, -0.12]]);
  const dist = track(f, [[0, 11.5], [110, 10], [150, 8.2], [212, 8.4], [255, 9.6], [335, 7.9]]);
  const height = track(f, [[0, 2.3], [110, 1.9], [150, 1.55], [212, 1.8], [255, 2.5], [335, 1.6]]);
  const lead = track(f, [[0, 0.9], [90, 0.4], [130, 0.15], [212, 0.2], [255, 0.5], [335, 0.12]]);
  const aim = V(x + lead, track(f, [[0, 1.6], [150, 1.45], [212, 1.5], [255, 1.65], [335, 1.45]]), 0);
  const eye = V(x + lead + Math.sin(orbit) * dist, height, Math.cos(orbit) * dist);
  return { eye, view: new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().lookAt(eye, aim, V(0, 1, 0))), tan: Math.tan((15 * Math.PI) / 180) };
};
