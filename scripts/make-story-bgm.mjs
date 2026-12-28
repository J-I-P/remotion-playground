// Background music for the remade story Shorts, synthesized from scratch: sine
// waves and noise only, no samples, so it is free to use anywhere. One
// groove runs from the first scene to the end card. Scene changes never stop
// it or start it over; parts only add or drop layers on a bar line.
//
//   node scripts/make-story-bgm.mjs dns
//
// Frames (30fps) come from the episode's own timeline. Update them here and
// run it again when that timeline changes.
import { writeFileSync } from "node:fs";

const EPISODES = {
  // src/shorts/dns/DnsShort.tsx
  dns: { hook: 110, stage: 320, pin: 630, stings: [435, 712, 3045], build: 3310, end: 3760, total: 3940, seed: 7 },
  // src/shorts/tcp/TcpShort.tsx
  tcp: { hook: 92, stage: 290, pin: 620, stings: [450, 1625], build: 2090, end: 3060, total: 3240, seed: 11, key: 3, bpm: 100, loop: [2, 3, 0, 1] },
  // src/shorts/port/PortShort.tsx (port-bgm.wav is the earlier track, still used by AckShort)
  "port-short": { hook: 92, stage: 320, pin: 610, stings: [475, 1238, 2568], build: 3020, end: 3490, total: 3670, seed: 23, key: -2, bpm: 92, loop: [3, 0, 1, 2] },
  // src/shorts/https-lock/HttpsLockShort.tsx (the groove starts when the "s" is deleted)
  "https-lock": { hook: 92, stage: 300, pin: 830, stings: [680, 2055, 2205, 2920], build: 2510, end: 3080, total: 3260, seed: 31, key: 5, bpm: 96, loop: [2, 1, 3, 0] },
};
const name = process.argv[2];
const ep = EPISODES[name];
if (!ep) throw new Error(`Which episode? ${Object.keys(EPISODES).join(", ")}`);

const SR = 44100;
const sec = (frame) => frame / 30;
const [HOOK, STAGE, PIN, BUILD, END, DUR] = [ep.hook, ep.stage, ep.pin, ep.build, ep.end, ep.total].map(sec);
const { key = 0, bpm = 96, loop = [0, 1, 2, 3] } = ep; // semitones up, tempo, order of the chords
const BEAT = 60 / bpm;
const BAR = 4 * BEAT;
const N = Math.ceil(DUR * SR);
const L = new Float64Array(N);
const R = new Float64Array(N);

let seed = ep.seed;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const gauss = () => Math.sqrt(-2 * Math.log(rand())) * Math.cos(2 * Math.PI * rand());
const TAU = 2 * Math.PI;
const midi = (n) => 440 * 2 ** ((n + key - 69) / 12);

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

// Opener: a soft bed under its own sound. Hook: a question that rises.
pad(0, [60, 64, 67, 74], HOOK + 0.5, 0.035);
[[72, 0.3], [74, 0.6], [76, 0.9], [79, 1.5], [77, 2.2], [81, 2.8], [79, 4], [76, 4.6], [74, 5.2]].forEach(([n, dt], i) =>
  pluck(HOOK + dt, n, 0.6, 0.2, i % 2 ? 0.3 : -0.3),
);
pad(HOOK - 0.3, [62, 65, 69, 74], STAGE - HOOK + 0.8, 0.035);

// One groove, bar after bar, from the first scene to the end card.
for (let bar = 0; STAGE + bar * BAR < END; bar++) {
  const t = STAGE + bar * BAR;
  const on = (at, play) => at < END - 0.05 && play(at);
  const step = loop[bar % 4];
  const [root, chord] = CHORDS[step];
  const warm = t >= PIN - BAR / 2;
  const terminal = t >= BUILD - BAR / 2;
  [[0, 1.6, 0.09], [2.5, 1, 0.07]].forEach(([beat, length, vel]) =>
    chord.forEach((n, k) => on(t + beat * BEAT + k * 0.012, (at) => keys(at, n, length, vel, -0.2 + 0.13 * k))),
  );
  on(t, (at) => bass(at, root, BEAT * 1.8, 0.32));
  on(t + 2.5 * BEAT, (at) => bass(at, root + 7, BEAT * 0.9, 0.22));
  if (warm) pad(t, chord.slice(1).map((n) => n + 12), Math.min(BAR + 0.3, END + 0.6 - t), 0.03);
  for (let b = 0; b < 4; b++) {
    const beat = t + b * BEAT;
    if (b === 0 || b === 2) on(beat, (at) => kick(at, b ? 0.4 : 0.5));
    if (b === 3 && bar % 2) on(beat + BEAT / 2, (at) => kick(at, 0.4));
    if (b % 2) on(beat, snare);
    on(beat, (at) => hat(at, 0.045));
    on(beat + BEAT / 2 + 0.02, (at) => hat(at, 0.03));
  }
  if (terminal) {
    const arp = [...chord, chord[1] + 12, chord[2] + 12];
    for (let s = 0; s < 16; s++) on(t + (s * BEAT) / 4, (at) => pluck(at, arp[s % arp.length] + 12, 0.25, 0.07, s % 2 ? 0.5 : -0.5));
  }
  if (warm && !terminal && step % 2 === 0) {
    const tune = step ? [[77, 0], [76, 1], [72, 2], [74, 3]] : [[76, 0], [79, 1], [81, 1.5], [79, 2.5]];
    tune.forEach(([n, b]) => on(t + b * BEAT, (at) => pluck(at, n, 0.7, 0.12, 0.15)));
  }
}

// Something is off: two falling notes on top, the groove keeps going.
ep.stings.map(sec).forEach((at) => {
  pluck(at + 0.05, 70, 0.6, 0.16);
  pluck(at + 0.4, 66, 0.9, 0.16);
});

// End card: resolve and fade.
[48, 60, 64, 67, 71, 74].forEach((n, k) => keys(END + k * 0.03, n, DUR - END - 0.2, 0.09, -0.3 + 0.12 * k));
[[79, 0.2], [76, 0.5], [74, 0.8], [72, 1.3]].forEach(([n, dt]) => pluck(END + dt, n, 1, 0.16));

// Master: saturate a little, add two short room echoes, soften the top.
const finish = (x) => {
  const dry = x.map((v) => Math.tanh(v * 1.2));
  const [d1, d2] = [0.06, 0.11].map((s) => Math.floor(s * SR));
  const k = 1 - Math.exp((-TAU * 9000) / SR);
  let low = 0;
  return dry.map((v, i) => (low += k * (v + 0.25 * (dry[i - d1] ?? 0) + 0.15 * (dry[i - d2] ?? 0) - low)));
};
const out = [finish(L), finish(R)];
let peak = 0;
for (const side of out) for (const v of side) peak = Math.max(peak, Math.abs(v));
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
const GAIN = 0.45; // about as loud as the earlier tracks
for (let i = 0; i < N; i++) {
  const fade = Math.min(1, (N - i) / (2.5 * SR));
  out.forEach((side, c) => pcm.writeInt16LE(Math.round((side[i] / peak) * fade * GAIN * 32767), 44 + i * 4 + c * 2));
}
writeFileSync(`public/music/${name}-bgm.wav`, pcm);
console.log(`public/music/${name}-bgm.wav, ${DUR.toFixed(1)}s`);
