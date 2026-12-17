"""Background music for the DNS Short (Ask why #02), synthesized from scratch.

Same recipe as make-https-lock-bgm.py with this episode's scene timing
(src/shorts/dns/DnsShort.tsx): hook, stage (ask → pin it down; stings when
the router is confused, the local notebook misses, the fake lock is caught),
build, end. There is no twist section, so TWIST == END.

Original notes:

No samples, no downloads: every sound is a sine/noise recipe below, so the
track is free to use anywhere. Sections follow the video's scene timing
(src/shorts/https-lock/HttpsLockShort.tsx, 30fps):

  intro  0.0–2.2s   brand sting (channel opener)
  hook   +0.0–4.3s  lone plucks asking a question  (times below are after the intro)
  http   5–20s      light lo-fi groove; drops out at the tamper
  pin   20–70s      warm full groove + pad; brief stops when a tampered
                    letter and an impostor's lock are rejected
  build 70–81s      adds a 16th-note arpeggio (the "terminal" feel)
  twist 81–89s      drums out, held suspense chord
  end   89–95s      resolves and fades

Usage: python3 scripts/make-https-lock-bgm.py public/music/https-lock-bgm.wav
(then ffmpeg adds a little room reverb, see the bottom of this file).
"""
import subprocess
import sys
import wave

import numpy as np

SR = 44100
DUR = 101.0
BPM = 96
BEAT = 60 / BPM
N = int(SR * DUR)
rng = np.random.default_rng(7)

# Scene boundaries in seconds (frames / 30).
# INTRO = length of the channel opener; everything after it shifts.
INTRO = 66 / 30
HOOK = INTRO
HTTP, TAMPER, PIN, REJECT, FAKE, BUILD, TWIST, END = (
    INTRO + f / 30 for f in (210, 325, 520, 602, 2288, 2540, 2900, 2900)
)
DUR = END + 180 / 30
N = int(SR * DUR)

L = np.zeros(N)
R = np.zeros(N)


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def add(sig, t0, pan=0.0, gain=1.0):
    i = int(t0 * SR)
    if i >= N:
        return
    sig = sig[: N - i] * gain
    L[i : i + len(sig)] += sig * np.sqrt(0.5 * (1 - pan))
    R[i : i + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))


def env(n, a=0.005, d=0.4):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1.0) * np.exp(-t / d)


def keys(note, length, vel=0.18):
    """Soft electric-piano-ish tone: a few decaying harmonics + slight detune."""
    n = int(length * SR)
    t = np.arange(n) / SR
    f = midi(note)
    s = (
        np.sin(2 * np.pi * f * t)
        + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.25)
        + 0.12 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t / 0.12)
        + 0.5 * np.sin(2 * np.pi * f * 1.003 * t)
    )
    e = env(n, 0.008, 0.9) * np.minimum(1, (n - np.arange(n)) / (0.05 * SR))
    return s * e * vel


def pluck(note, length=0.5, vel=0.22):
    n = int(length * SR)
    t = np.arange(n) / SR
    f = midi(note)
    s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.05)
    return s * env(n, 0.002, 0.18) * vel


def pad(notes, length, vel=0.05):
    n = int(length * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for k, note in enumerate(notes):
        for det in (-0.004, 0.0, 0.004):
            s += np.sin(2 * np.pi * midi(note) * (1 + det) * t + k)
    a = np.minimum(1, t / 0.6) * np.minimum(1, (length - t) / 0.6)
    return s * a * vel / len(notes)


def bass(note, length, vel=0.32):
    n = int(length * SR)
    t = np.arange(n) / SR
    f = midi(note)
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
    return s * env(n, 0.01, 0.6) * np.minimum(1, (n - np.arange(n)) / 400) * vel


def kick(vel=0.55):
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    f = 50 + 70 * np.exp(-t / 0.03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12) * vel


def snare(vel=0.16):
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    noise = noise - np.convolve(noise, np.ones(8) / 8, "same")  # brighten
    return (noise * np.exp(-t / 0.06) + 0.4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.04)) * vel


def hat(vel=0.05):
    n = int(0.06 * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    noise = noise - np.convolve(noise, np.ones(4) / 4, "same")
    return noise * np.exp(-t / 0.015) * vel


# ii–V–I–vi in C, lo-fi voicings (bass root, chord tones).
PROG = [
    (38, [62, 65, 69, 72]),  # Dm9-ish
    (43, [62, 65, 67, 71]),  # G7
    (36, [60, 64, 67, 71]),  # Cmaj7
    (45, [60, 64, 67, 69]),  # Am7
]
BAR = 4 * BEAT


def in_any(t, spans):
    return any(a <= t < b for a, b in spans)


# --- opener: a short brand sting under the dot + title ---
for i, (note, dt) in enumerate([(67, 0.15), (72, 0.3), (76, 0.45), (79, 0.75)]):
    add(pluck(note, 0.8, 0.2), dt, pan=-0.3 + 0.2 * i)
add(pad([60, 64, 67, 74], INTRO + 0.3, 0.035), 0.0)

# --- hook: a curious question motif (rises, doesn't resolve) ---
for i, (note, dt) in enumerate([(72, 0.3), (74, 0.6), (76, 0.9), (79, 1.5), (77, 2.2), (81, 2.8)]):
    add(pluck(note, 0.6, 0.2), HOOK + dt, pan=0.3 if i % 2 else -0.3)
add(pad([62, 65, 69, 74], HTTP - HOOK + 0.4, 0.035), HOOK)

# --- grooves ---
t = HTTP
bar = 0
quiet = [(TAMPER, TAMPER + BAR * 0.75), (REJECT - 0.1, REJECT + 0.9), (FAKE - 0.1, FAKE + 0.9), (TWIST, END)]
while t < END:
    root, chord = PROG[bar % 4]
    section_pin = PIN <= t < TWIST
    # chords: two hits per bar, lazy lo-fi timing
    if not in_any(t, [(TWIST, END)]):
        for hit, off in ((0, 0.0), (1, 2.5 * BEAT)):
            for k, n in enumerate(chord):
                add(keys(n, 1.6 if hit == 0 else 1.0, 0.07 if hit else 0.09),
                    t + off + k * 0.012, pan=-0.2 + 0.13 * k)
        add(bass(root, BEAT * 1.8), t)
        add(bass(root + 7, BEAT * 0.9, 0.22), t + 2.5 * BEAT)
    if section_pin:
        add(pad([n + 12 for n in chord[1:]], BAR + 0.3, 0.03), t)
    # drums
    for b in range(4):
        tb = t + b * BEAT
        if in_any(tb, quiet):
            continue
        if b in (0, 2) or (b == 3 and bar % 2):
            add(kick(0.5 if b == 0 else 0.4), tb + (0.0 if b != 3 else BEAT / 2))
        if b in (1, 3):
            add(snare(), tb)
        for s in range(2):
            add(hat(0.045 if s == 0 else 0.03), tb + s * BEAT / 2 + (0.02 if s else 0), pan=0.4)
    # build: 16th-note arpeggio, the "terminal printing" texture
    if BUILD <= t < TWIST:
        arp = chord + [chord[1] + 12, chord[2] + 12]
        for s in range(16):
            add(pluck(arp[s % len(arp)] + 12, 0.25, 0.07), t + s * BEAT / 4, pan=0.5 if s % 2 else -0.5)
    # melody fragments in the pin section (warm, answering the hook)
    if section_pin and bar % 2 == 0:
        mel = [(76, 0), (79, 1), (81, 1.5), (79, 2.5)] if bar % 4 == 0 else [(77, 0), (76, 1), (72, 2), (74, 3)]
        for n, b in mel:
            if not in_any(t + b * BEAT, quiet):
                add(pluck(n, 0.7, 0.12), t + b * BEAT, pan=0.15)
    t += BAR
    bar += 1

# tamper "uh-oh": two falling notes
add(pluck(70, 0.6, 0.2), TAMPER + 0.05)
add(pluck(66, 0.9, 0.2), TAMPER + 0.4)
# tampered letter caught, impostor rejected: short low stings
add(bass(37, 0.6, 0.3), REJECT)
add(bass(37, 0.6, 0.3), FAKE)

# --- twist: held suspense (Fm add9 over C), slow pulse ---
add(pad([60, 63, 67, 74], END - TWIST + 0.5, 0.06), TWIST)
add(bass(36, END - TWIST, 0.2), TWIST)
for k in range(int((END - TWIST) / BEAT)):
    add(pluck(84 if k % 2 == 0 else 79, 0.4, 0.05), TWIST + k * BEAT, pan=0.4)

# --- end: resolve to Cmaj9 and fade ---
for k, n in enumerate([48, 60, 64, 67, 71, 74]):
    add(keys(n, DUR - END, 0.09), END + k * 0.03, pan=-0.3 + 0.12 * k)
for i, (n, dt) in enumerate([(79, 0.2), (76, 0.5), (74, 0.8), (72, 1.3)]):
    add(pluck(n, 1.0, 0.16), END + dt)

# master: gentle fade out, normalize to -1 dBFS peak
fade_out = np.ones(N)
fo = int(2.5 * SR)
fade_out[-fo:] = np.linspace(1, 0, fo)
mix = np.stack([L, R], axis=1) * fade_out[:, None]
mix = np.tanh(mix * 1.2)  # soft saturation, glues the mix
mix *= 0.89 / np.max(np.abs(mix))

out = sys.argv[1] if len(sys.argv) > 1 else "public/music/dns-bgm.wav"
raw = out + ".dry.wav"
with wave.open(raw, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())

# A little room reverb + a mellow top end (lo-fi), via ffmpeg.
subprocess.run(
    ["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af",
     "aecho=0.8:0.5:60|110:0.25|0.15,lowpass=f=9000,alimiter=limit=0.9",
     out],
    check=True,
)
subprocess.run(["rm", raw], check=True)
print("wrote", out)
