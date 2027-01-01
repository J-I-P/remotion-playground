// Background music for the story Shorts, synthesized from scratch: sine waves
// and noise only, no samples, so it is free to use anywhere. This is the
// channel's original track, note for note, set to each episode's own timeline. It is
// one piece from start to end: never cut it or jump in it at a scene change.
// Needs nothing but Node.
//
//   node scripts/make-story-bgm.mjs dns
//
// Frames (30fps) come from the episode's own timeline. Update them here and
// run it again when that timeline changes.
import { writeFileSync } from "node:fs";

// hook, stage, pin, build, twist, end: where the parts start. The groove starts
// at `stage`. `build`: a light arpeggio joins in, in a short from the summary on. `tamper`: the first thing goes wrong, two falling notes and the
// drums rest. `stings`: short stops with a low note. `twist` (optional): drums
// out, a held chord.
// `calm` (optional): stretches with keys, bass and pad only, so a long film breathes.
// `cold` (optional): a scene before the opener, over a quiet pad. The opener starts here.
const EPISODES = {
  // src/shorts/https-lock/HttpsLockShort.tsx
  "https-lock": { hook: 92, stage: 242, tamper: 352, pin: 467, stings: [877, 1327], build: 1327, end: 1567, total: 1707, seed: 7 },
  // src/shorts/dns/DnsShort.tsx
  dns: { hook: 92, stage: 320, tamper: 435, pin: 630, stings: [712, 3045], build: 3130, end: 3310, total: 3490, seed: 7 },
  // src/shorts/port/PortShort.tsx
  "port-short": { hook: 92, stage: 320, tamper: 475, pin: 610, stings: [1238, 2568], build: 2720, end: 3020, total: 3200, seed: 11 },
  // src/shorts/tcp/TcpShort.tsx
  tcp: { hook: 92, stage: 290, tamper: 690, pin: 1070, stings: [940, 1285], build: 1690, end: 1980, total: 2160, seed: 11 },
  // src/shorts/ack/AckShort.tsx
  ack: { hook: 92, stage: 290, tamper: 524, pin: 850, stings: [990, 1250], build: 1495, end: 1765, total: 1945, seed: 11 },
  // src/shorts/window/WindowShort.tsx
  window: { hook: 92, stage: 310, tamper: 435, pin: 565, stings: [830, 1190], build: 1355, end: 1585, total: 1765, seed: 6 },
  // src/shorts/congestion/CongestionShort.tsx
  congestion: { hook: 92, stage: 325, tamper: 625, pin: 765, stings: [895, 1375], build: 1375, end: 1875, total: 2055, seed: 6 },
  // src/shorts/order/OrderShort.tsx
  order: { hook: 92, stage: 325, tamper: 625, pin: 865, stings: [917, 1155], build: 1525, end: 1760, total: 1940, seed: 7 },
  // src/shorts/udp/UdpShort.tsx
  udp: { hook: 92, stage: 325, tamper: 555, pin: 845, stings: [965, 1255], build: 1255, end: 1775, total: 1955, seed: 8 },
  // src/shorts/fec/FecShort.tsx
  fec: { hook: 92, stage: 325, tamper: 455, pin: 725, stings: [1255, 1505], build: 1505, end: 1860, total: 2040, seed: 8 },
  // src/shorts/migrate/MigrateShort.tsx
  migrate: { hook: 92, stage: 325, tamper: 459, pin: 805, stings: [1195, 1425], build: 1425, end: 1785, total: 1965, seed: 9 },
  // src/shorts/queue/QueueShort.tsx
  queue: { hook: 92, stage: 325, tamper: 457, pin: 865, stings: [1285, 1515], build: 1515, end: 1870, total: 2050, seed: 10 },
  // src/shorts/cache/CacheShort.tsx
  cache: { hook: 92, stage: 325, tamper: 726, pin: 965, stings: [1225, 1590], build: 1590, end: 1825, total: 2005, seed: 11 },
  // src/shorts/freeze/FreezeShort.tsx
  freeze: { hook: 92, stage: 325, tamper: 435, pin: 550, stings: [925, 1540], build: 1540, end: 1775, total: 1955, seed: 12 },
  // src/shorts/page/PageShort.tsx
  page: { hook: 92, stage: 325, tamper: 545, pin: 765, stings: [1120, 1445], build: 1445, end: 1680, total: 1860, seed: 13 },
  // src/shorts/turn/TurnShort.tsx
  turn: { hook: 92, stage: 325, tamper: 545, pin: 765, stings: [1105, 1430], build: 1430, end: 1665, total: 1845, seed: 14 },
  // src/shorts/wifi/WifiShort.tsx
  wifi: { hook: 92, stage: 310, tamper: 550, pin: 792, stings: [1160, 1425], build: 1425, end: 1660, total: 1840, seed: 13 },
  // src/shorts/share/ShareShort.tsx
  share: { hook: 92, stage: 310, tamper: 530, pin: 640, stings: [1105, 1330], build: 1330, end: 1565, total: 1745, seed: 15 },
  // src/long/upload/UploadCallLong.tsx: 12 minutes, so encode the wav to mp3 (see the README there)
  "upload-call": { cold: 845, hook: 1055, stage: 1133, tamper: 3143, pin: 5602, stings: [5554, 11461, 16454], build: 11509, end: 20616, total: 20823, seed: 7, calm: [[7873, 9273], [16502, 18167], [19971, 20616]] },
  // src/long/pageload/PageLoadLong.tsx: 12.5 minutes, so encode the wav to mp3 (see the README there)
  "page-load": { cold: 849, hook: 1059, stage: 1137, tamper: 7374, pin: 3996, stings: [8760, 13733, 15709, 16482], build: 9873, end: 22372, total: 22550, seed: 7, calm: [[11126, 13353], [17076, 18000], [21600, 22372]] },
  // src/long/whosees/WhoSeesLong.tsx: 13 minutes, so encode the wav to mp3 (see the README there)
  "who-sees": { cold: 820, hook: 1060, stage: 2029, tamper: 6326, pin: 3733, stings: [6870, 10014, 11254, 16811], build: 8097, end: 23269, total: 23533, seed: 11, calm: [[7827, 8097], [13911, 14119], [22279, 23269]] },
};
const name = process.argv[2];
const ep = EPISODES[name];
if (!ep) throw new Error(`Which episode? ${Object.keys(EPISODES).join(", ")}`);

const SR = 44100;
const sec = (frame) => frame / 30;
const [HOOK, STAGE, TAMPER, PIN, BUILD, TWIST, END, DUR] = [ep.hook, ep.stage, ep.tamper, ep.pin, ep.build, ep.twist ?? ep.end, ep.end, ep.total].map(sec);
const OPEN = sec(ep.cold ?? 0);
const STINGS = ep.stings.map(sec);
const CALM = (ep.calm ?? []).map((r) => r.map(sec));
const calm = (at) => CALM.some(([a, b]) => at >= a && at < b);
const BEAT = 60 / 96;
const BAR = 4 * BEAT;
const N = Math.ceil(DUR * SR);
const L = new Float64Array(N);
const R = new Float64Array(N);

let seed = ep.seed;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const gauss = () => Math.sqrt(-2 * Math.log(rand())) * Math.cos(2 * Math.PI * rand());
const TAU = 2 * Math.PI;
const midi = (n) => 440 * 2 ** ((n - 69) / 12);

// `wave` gets seconds since the start of the sound.
const add = (start, length, wave, pan = 0, gain = 1) => {
  const first = Math.floor(start * SR);
  const n = Math.min(Math.floor(length * SR), N - first);
  const l = gain * Math.sqrt(0.5 * (1 - pan));
  const r = gain * Math.sqrt(0.5 * (1 + pan));
  for (let i = 0; i < n; i++) {
    const v = wave(i / SR);
    L[first + i] += v * l;
    R[first + i] += v * r;
  }
};
const env = (t, attack, decay) => Math.min(t / attack, 1) * Math.exp(-t / decay);
const release = (t, length, over) => Math.min(1, (length - t) / over);

const keys = (at, note, length, vel, pan) => {
  const f = midi(note) * TAU;
  add(at, length, (t) =>
    (Math.sin(f * t) + 0.35 * Math.sin(2 * f * t) * Math.exp(-t / 0.25) + 0.12 * Math.sin(3.01 * f * t) * Math.exp(-t / 0.12) +
      0.5 * Math.sin(1.003 * f * t)) * env(t, 0.008, 0.9) * release(t, length, 0.05) * vel, pan);
};
const pluck = (at, note, length, vel, pan) => {
  const f = midi(note) * TAU;
  add(at, length, (t) => (Math.sin(f * t) + 0.3 * Math.sin(2 * f * t) * Math.exp(-t / 0.05)) * env(t, 0.002, 0.18) * release(t, length, 0.01) * vel, pan);
};
const pad = (at, notes, length, vel) =>
  notes.forEach((note, k) => {
    for (const detune of [-0.004, 0, 0.004]) {
      const f = midi(note) * (1 + detune) * TAU;
      add(at, length, (t) => (Math.sin(f * t + k) * Math.min(1, t / 0.6) * release(t, length, 0.6) * vel) / notes.length);
    }
  });
const bass = (at, note, length, vel) => {
  const f = midi(note) * TAU;
  add(at, length, (t) => (Math.sin(f * t) + 0.25 * Math.sin(2 * f * t)) * env(t, 0.01, 0.6) * release(t, length, 0.01) * vel);
};
const kick = (at, vel) => {
  let phase = 0;
  add(at, 0.35, (t) => {
    phase += (TAU * (50 + 70 * Math.exp(-t / 0.03))) / SR;
    return Math.sin(phase) * Math.exp(-t / 0.12) * vel;
  });
};
const bright = (width) => {
  const last = new Array(width).fill(0); // noise minus its own average
  let i = 0;
  return () => {
    const v = (last[i++ % width] = gauss());
    return v - last.reduce((a, b) => a + b, 0) / width;
  };
};
const snare = (at) => {
  const noise = bright(8);
  add(at, 0.25, (t) => (noise() * Math.exp(-t / 0.06) + 0.4 * Math.sin(TAU * 190 * t) * Math.exp(-t / 0.04)) * 0.16);
};
const hat = (at, vel) => {
  const noise = bright(4);
  add(at, 0.06, (t) => noise() * Math.exp(-t / 0.015) * vel, 0.4);
};

// ii-V-I-vi in C, lo-fi voicings
const CHORDS = [
  [38, [62, 65, 69, 72]],
  [43, [62, 65, 67, 71]],
  [36, [60, 64, 67, 71]],
  [45, [60, 64, 67, 69]],
];

// Before the opener: slow, low chords and a lone falling note.
for (let at = 0, k = 0; at < OPEN - 1; at += 2 * BAR, k++) {
  const length = Math.min(2 * BAR + 0.4, OPEN - at);
  pad(at, k % 2 ? [53, 57, 60, 65] : [50, 57, 60, 65], length, 0.05);
  [[77, 1], [72, 2.5], [69, 5]].forEach(([n, b]) => b * BEAT + 1 < length && pluck(at + b * BEAT, n - (k % 2) * 2, 1, 0.09, b % 2 ? 0.3 : -0.3));
}
// Opener: a short brand sting.
[[67, 0.15], [72, 0.3], [76, 0.45], [79, 0.75]].forEach(([n, at], i) => pluck(OPEN + at, n, 0.8, 0.2, -0.3 + 0.2 * i));
pad(OPEN, [60, 64, 67, 74], HOOK - OPEN + 0.3, 0.035);
// Hook: a question that rises and doesn't resolve.
[[72, 0.3], [74, 0.6], [76, 0.9], [79, 1.5], [77, 2.2], [81, 2.8]].forEach(([n, dt], i) =>
  pluck(HOOK + dt, n, 0.6, 0.2, i % 2 ? 0.3 : -0.3),
);
pad(HOOK, [62, 65, 69, 74], STAGE - HOOK + 0.4, 0.035);

// One groove, bar after bar, from the first scene to the end card.
const rests = [[TAMPER, TAMPER + BAR * 0.75], ...STINGS.map((at) => [at - 0.1, at + 0.9]), [TWIST, END], ...CALM]; // drums and tune only
const resting = (at) => rests.some(([a, b]) => at >= a && at < b);
for (let bar = 0; STAGE + bar * BAR < TWIST; bar++) {
  const t = STAGE + bar * BAR;
  const [root, chord] = CHORDS[bar % 4];
  const warm = t >= PIN;
  [[0, 1.6, 0.09], [2.5, 1, 0.07]].forEach(([b, length, vel]) =>
    chord.forEach((n, k) => keys(t + b * BEAT + k * 0.012, n, length, vel, -0.2 + 0.13 * k)),
  );
  bass(t, root, BEAT * 1.8, 0.32);
  bass(t + 2.5 * BEAT, root + 7, BEAT * 0.9, 0.22);
  if (warm) pad(t, chord.slice(1).map((n) => n + 12), BAR + 0.3, 0.03);
  for (let b = 0; b < 4; b++) {
    const tb = t + b * BEAT;
    if (resting(tb)) continue;
    if (b === 0 || b === 2) kick(tb, b ? 0.4 : 0.5);
    if (b === 3 && bar % 2) kick(tb + BEAT / 2, 0.4);
    if (b % 2) snare(tb);
    hat(tb, 0.045);
    hat(tb + BEAT / 2 + 0.02, 0.03);
  }
  if (t >= BUILD && !calm(t)) {
    const arp = [...chord, chord[1] + 12, chord[2] + 12];
    for (let s = 0; s < 16; s++) pluck(t + (s * BEAT) / 4, arp[s % arp.length] + 12, 0.25, 0.07, s % 2 ? 0.5 : -0.5);
  }
  if (warm && bar % 2 === 0) {
    const tune = bar % 4 ? [[77, 0], [76, 1], [72, 2], [74, 3]] : [[76, 0], [79, 1], [81, 1.5], [79, 2.5]];
    tune.forEach(([n, b]) => !resting(t + b * BEAT) && pluck(t + b * BEAT, n, 0.7, 0.12, 0.15));
  }
}

// Something is off: two falling notes. Later stings: a short low one.
pluck(TAMPER + 0.05, 70, 0.6, 0.2);
pluck(TAMPER + 0.4, 66, 0.9, 0.2);
STINGS.forEach((at) => bass(at, 37, 0.6, 0.3));

// Twist: held suspense over a slow pulse.
if (TWIST < END) {
  pad(TWIST, [60, 63, 67, 74], END - TWIST + 0.5, 0.06);
  bass(TWIST, 36, END - TWIST, 0.2);
  for (let k = 0; k < Math.floor((END - TWIST) / BEAT); k++) pluck(TWIST + k * BEAT, k % 2 ? 79 : 84, 0.4, 0.05, 0.4);
}

// End card: resolve and fade.
[48, 60, 64, 67, 71, 74].forEach((n, k) => keys(END + k * 0.03, n, DUR - END, 0.09, -0.3 + 0.12 * k));
[[79, 0.2], [76, 0.5], [74, 0.8], [72, 1.3]].forEach(([n, dt]) => pluck(END + dt, n, 1, 0.16));

// Master: fade out, saturate a little, two short room echoes, soften the top
// (a 9 kHz two-pole low-pass).
const FADE = 2.5 * SR;
const sides = [L, R].map((x) => x.map((v, i) => Math.tanh(v * Math.min(1, (N - i) / FADE) * 1.2)));
let peak = 0;
for (const side of sides) for (const v of side) peak = Math.max(peak, Math.abs(v));
const out = sides.map((x) => {
  const [d1, d2] = [0.06, 0.11].map((s) => Math.floor(s * SR));
  const w = (TAU * 9000) / SR;
  const alpha = Math.sin(w) / Math.SQRT2;
  const a0 = 1 + alpha;
  const b = (1 - Math.cos(w)) / a0;
  const [a1, a2] = [(-2 * Math.cos(w)) / a0, (1 - alpha) / a0];
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  return x.map((v, i) => {
    const wet = ((0.8 * v + 0.25 * (x[i - d1] ?? 0) + 0.15 * (x[i - d2] ?? 0)) * 0.5 * 0.89) / peak;
    const y = (b / 2) * wet + b * x1 + (b / 2) * x2 - a1 * y1 - a2 * y2;
    [x2, x1, y2, y1] = [x1, wet, y1, y];
    return y;
  });
});
const pcm = Buffer.alloc(44 + N * 4);
pcm.write("RIFF", 0);
pcm.writeUInt32LE(36 + N * 4, 4);
pcm.write("WAVEfmt ", 8);
pcm.writeUInt32LE(16, 16);
pcm.writeUInt16LE(1, 20);
pcm.writeUInt16LE(2, 22);
pcm.writeUInt32LE(SR, 24);
pcm.writeUInt32LE(SR * 4, 28);
pcm.writeUInt16LE(4, 32);
pcm.writeUInt16LE(16, 34);
pcm.write("data", 36);
pcm.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  out.forEach((side, c) => pcm.writeInt16LE(Math.round(side[i] * 32767), 44 + i * 4 + c * 2));
}
writeFileSync(`public/music/${name}-bgm.wav`, pcm);
console.log(`public/music/${name}-bgm.wav, ${DUR.toFixed(1)}s`);
