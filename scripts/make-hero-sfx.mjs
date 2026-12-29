// Sounds for the 3D opener and scene changes (src/story/hero3d/opener.tsx and
// transitions.tsx), made from scratch:
// sine waves and noise only, no samples, so it is free to use anywhere.
// Times follow the beats in those files (30fps).
//   node scripts/make-hero-sfx.mjs
import { writeFileSync } from "node:fs";

const RATE = 44100;
let buf;
const begin = (seconds) => (buf = new Float32Array(Math.ceil(seconds * RATE)));
const at = (frame) => frame / 30;

// `freq` and `amp` are functions of seconds since the start of the sound.
const tone = (start, dur, freq, amp, harmonics = [1]) => {
  let phase = 0;
  for (let i = 0; i < dur * RATE; i++) {
    const t = i / RATE;
    phase += (2 * Math.PI * freq(t)) / RATE;
    const edge = Math.min(1, t / 0.004, (dur - t) / 0.01);
    let v = 0;
    harmonics.forEach((h, k) => (v += h * Math.sin(phase * (k + 1))));
    buf[Math.floor(start * RATE) + i] += v * amp(t) * edge;
  }
};
let seed = 7;
const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const whoosh = (start, dur, amp) => {
  let low = 0;
  for (let i = 0; i < dur * RATE; i++) {
    const u = i / RATE / dur;
    low += (noise() - low) * (0.02 + 0.16 * Math.sin(u * Math.PI)); // opens, then closes
    buf[Math.floor(start * RATE) + i] += low * Math.sin(u * Math.PI) ** 2 * amp;
  }
};
const bell = (start, freq, amp) => tone(start, 0.9, () => freq, (t) => amp * Math.exp(-t / 0.2), [1, 0.3, 0.1]);

const save = (name) => {
  const pcm = Buffer.alloc(44 + buf.length * 2);
  pcm.write("RIFF", 0);
  pcm.writeUInt32LE(36 + buf.length * 2, 4);
  pcm.write("WAVEfmt ", 8);
  pcm.writeUInt32LE(16, 16);
  pcm.writeUInt16LE(1, 20);
  pcm.writeUInt16LE(1, 22);
  pcm.writeUInt32LE(RATE, 24);
  pcm.writeUInt32LE(RATE * 2, 28);
  pcm.writeUInt16LE(2, 32);
  pcm.writeUInt16LE(16, 34);
  pcm.write("data", 36);
  pcm.writeUInt32LE(buf.length * 2, 40);
  let peak = 0;
  buf.forEach((v, i) => {
    peak = Math.max(peak, Math.abs(v));
    pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2);
  });
  writeFileSync(`public/sfx/${name}.wav`, pcm);
  console.log(`public/sfx/${name}.wav, peak ${peak.toFixed(2)}`);
};

begin(2);
tone(0, at(8), (t) => 1150 - 2300 * t, (t) => 0.1 * Math.min(1, t / 0.05)); // falls
tone(at(8), 0.3, (t) => 55 + 110 * Math.exp(-t / 0.03), (t) => 0.75 * Math.exp(-t / 0.09)); // lands
tone(at(13), 0.42, (t) => 260 + 900 * t + 45 * Math.sin(t * 75), (t) => 0.3 * Math.exp(-t / 0.16), [1, 0.25]); // "?" springs up
[523.25, 659.25].forEach((n, i) => bell(at([11, 17][i]), n, 0.16)); // title lines
[783.99, 1046.5].forEach((n) => bell(at(30), n, 0.17)); // the word to remember
save("opener");

begin(2.6); // starts 8 frames before the iris
tone(0, 0.24, (t) => 330 - 500 * t, (t) => 0.16 * Math.min(1, t / 0.05), [1, 0.2]); // crouches
tone(at(8), 0.62, (t) => 240 + 870 * t, (t) => 0.22 * (1 - t / 0.62), [1, 0.2]); // jumps at the camera
whoosh(at(8), 0.75, 1.5);
bell(at(38), 1046.5, 0.12); // opens onto the scene
bell(at(43), 1318.5, 0.1);
save("cut-iris");

const thud = (start, amp) => tone(start, 0.3, (t) => 55 + 110 * Math.exp(-t / 0.03), (t) => amp * Math.exp(-t / 0.09));

begin(2.2);
for (let i = 0; i < 9; i++) tone(at(2 + i * 2.2), 0.05, () => 620 - i * 25, (t) => 0.12 * Math.exp(-t / 0.015), [1, 0.4]); // ratchet
thud(at(22), 0.4);
tone(at(32), 0.6, (t) => 260 + 1100 * t, (t) => 0.2 * (1 - t / 0.6), [1, 0.2]); // snaps up
whoosh(at(32), 0.7, 1.2);
save("cut-blind");

begin(2.6);
tone(0, 0.2, (t) => 300 + 1200 * t, (t) => 0.2 * Math.exp(-t / 0.08)); // pops up
bell(at(8), 880, 0.14);
tone(at(18), 0.55, (t) => 220 + 500 * t, (t) => 0.16 * Math.sin((t / 0.55) * Math.PI), [1, 0.2]); // glass grows
whoosh(at(18), 0.6, 1.0);
bell(at(42), 1174.66, 0.13);
save("cut-lens");

begin(2.4);
thud(at(9), 0.65);
for (let i = 0; i < 10; i++) {
  tone(at(11 + i * 1.6), 0.07, () => 392 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12 + Math.floor(i / 5)), (t) => 0.13 * Math.exp(-t / 0.025), [1, 0.3]); // up
  tone(at(39 + i * 1.6), 0.07, () => 784 * 2 ** (-[0, 3, 5, 8, 10][i % 5] / 12 - Math.floor(i / 5)), (t) => 0.09 * Math.exp(-t / 0.025), [1, 0.3]); // away
}
save("cut-blocks");

begin(1.8);
tone(0, 0.15, (t) => 320 + 1400 * t, (t) => 0.2 * Math.exp(-t / 0.06)); // card pops up
thud(at(16), 0.6); // lands on it
[783.99, 1046.5].forEach((n, i) => bell(at(27 + i * 3), n, 0.16)); // thumbs up
save("point");

begin(4);
[523.25, 659.25, 783.99, 1046.5].forEach((n, i) => bell(at(4 + i * 5), n, 0.15)); // the answer
tone(at(46), 0.15, (t) => 320 + 1400 * t, (t) => 0.18 * Math.exp(-t / 0.06)); // he shows up
[1046.5, 1318.5].forEach((n, i) => bell(at(61 + i * 4), n, 0.12)); // sends a heart
save("end");

// The long films' opener (src/long/opener.tsx): he rolls in, stands up and walks the road, then it folds away.
begin(8.4);
tone(0, at(36), (t) => 150 - 60 * t + 28 * Math.sin(t * (46 - 14 * t)), (t) => 0.14 * Math.min(1, t / 0.1) * (1 - t / at(36)), [1, 0.4]); // rolls in, slowing down
tone(at(37), 0.26, (t) => 300 + 1500 * t, (t) => 0.2 * Math.exp(-t / 0.09), [1, 0.2]); // pops up on his legs
for (let i = 0; i < 10; i++) tone(at(47 + i * 6), 0.06, (t) => 190 - 900 * t, (t) => 0.13 * Math.exp(-t / 0.02)); // steps
tone(at(112), 0.42, (t) => 260 + 900 * t + 45 * Math.sin(t * 75), (t) => 0.3 * Math.exp(-t / 0.16), [1, 0.25]); // "?" springs up
[783.99, 1046.5].forEach((n) => bell(at(119), n, 0.15)); // the question
whoosh(at(204), 0.9, 1.4); // the road folds up
tone(at(210), 0.5, (t) => 260 + 700 * t, (t) => 0.16 * (1 - t / 0.5), [1, 0.2]); // jumps
thud(at(236), 0.5); // lands in his corner
save("opener-long");

// One letter of the title landing; every film places its own.
begin(0.4);
tone(0, 0.16, (t) => 90 + 90 * Math.exp(-t / 0.02), (t) => 0.3 * Math.exp(-t / 0.05));
save("opener-long-letter");

// One word landing on the road.
begin(0.4);
thud(0, 0.9);
save("opener-long-hit");
