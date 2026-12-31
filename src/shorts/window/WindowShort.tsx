// "資料要來回確認，為什麼不會很慢？" — Ask why #06, a story Short about the TCP
// send window. The hero (the viewer's own
// computer, never named on screen) sends a photo to an album server as numbered letters.
// Ask why (one letter, wait for its receipt, next letter: mostly waiting)
// → Pin it down (send a batch first; the amount allowed on the way is the
//   window; every receipt slides it; its size is the smaller of two limits)
// → Build it (two real transfers replayed at real speed)
// → end card. All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see the PR):
// - the window is counted in letters; real TCP counts bytes.
// - the window stays at 4 while it slides; real TCP starts around 10 packets
//   and grows it as receipts come back (slow start).
// - one receipt per letter; real receipts are cumulative and may cover several.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { MonoLabel, Scene } from "../parts";
import { Building, type BuildingSpec, Clerk, windowXY } from "../port/props";
import { fade, inside, kf, lerp, pop, timeline, type XY } from "../../story/anim";
import { type Caption, Highlighted } from "../../story/Captions";
import { At } from "../../story/cast";
import { EndCard } from "../../story/EndCard";
import { BLOCKS_CUT, HeroCuts, heroSounds, holdFor, KeyPoint, LENS_IN } from "../../story/hero3d/episode";
import { Hero3D } from "../../story/hero3d/Hero3D";
import { HeroSitting } from "../../story/hero3d/kit";
import type { Mood } from "../../story/hero3d/model";
import { HERO_OPENER_FRAMES, HeroOpener } from "../../story/hero3d/opener";
import { type Sfx, StoryShort } from "../../story/StoryShort";
import { ONE_AT_A_TIME, WINDOWED } from "./measured";

export const FPS = 30;

// ---------------------------------------------------------------------------
// Timing
// ---------------------------------------------------------------------------

const LETTERS = 8;
const WINDOW = 4;

// Beats inside the stage (frames from the start of the stage scene).
const T = {
  split: 20, // the photo becomes numbered letters
  one: 130, // one at a time starts
  pin: 480, // queue refills, send a batch instead
  name: 580, // the batch gets its name: the window
  slide: 690, // first receipt is back, the window slides
  flow: 820,
  size: 940, // how big is the window?
  smaller: 1060, // take the smaller limit
  summary: 1180,
};

// The story holds still here while the key point card plays over it.
const KEY_POINT = holdFor(T.size);

const LEN = {
  intro: HERO_OPENER_FRAMES,
  hook: 200 + LENS_IN,
  stage: T.summary + KEY_POINT.len + 230,
  build: 655,
  end: 180,
};
const { at: AT, total } = timeline(["intro", "hook", "stage", "build", "end"] as const, LEN);
export const WINDOW_FRAMES = total;
const XFADE = 10;

// A letter's trip: leaves, arrives, and its receipt is back.
type Trip = { n: number; out: number; there: number; back: number };
const trip = (n: number, out: number, oneWay: number): Trip => ({ n, out, there: out + oneWay, back: out + 2 * oneWay });

const ONE_WAY = 48;
const ONE_TRIPS = [0, 1, 2].map((i) => trip(i + 1, T.one + 10 + i * (2 * ONE_WAY + 14), ONE_WAY));

// Letters 1-4 leave back to back; each receipt lets exactly one more go.
const BATCH_WAY = 90;
const BATCH_TRIPS = Array.from({ length: LETTERS }, (_, i) =>
  trip(i + 1, T.pin + 30 + Math.floor(i / WINDOW) * 2 * BATCH_WAY + (i % WINDOW) * 22, BATCH_WAY),
);

// ---------------------------------------------------------------------------
// Captions
// ---------------------------------------------------------------------------
const H0 = AT.hook + LENS_IN;
const S0 = AT.stage;
const B0 = AT.build;
const ASK = "// Ask why";
const PIN = "// Pin it down";
const BUILD = "// Build it";
const cap = (base: number) => (from: number, to: number, label: string, text: string): Caption => ({
  from: base + from,
  to: base + to,
  label,
  text,
});
const hk = cap(H0);
const st = (from: number, to: number, label: string, text: string) => cap(S0)(KEY_POINT.on(from), KEY_POINT.until(to), label, text);
const bd = cap(B0);
const RACE = 135; // the two transfers start (frames into build)
const raceEnd = RACE + Math.round(ONE_AT_A_TIME[99] * FPS);
const CAPTIONS: Caption[] = [
  hk(0, 95, ASK, "怕資料弄丟\n就請對方回報一聲「收到」"),
  hk(95, 200, ASK, "但每寄一份都停下來等\n不是很慢嗎？"),
  st(0, T.one, ASK, "你傳出一張照片\n它會拆成一封封編號的小信"),
  st(T.one, 300, ASK, "最單純的寄法：寄一封\n等「回條」回來，再寄下一封"),
  st(300, T.pin, ASK, "信和回條在路上時\n你的電腦只能「乾等」"),
  st(T.pin, T.name, PIN, "其實不用等\n先連續寄出「一批」"),
  st(T.name, T.slide, PIN, "還沒等到回條，最多能先寄幾封\n這個範圍叫「視窗」"),
  st(T.slide, T.flow, PIN, "每回來一張回條\n視窗往前滑，再寄一封"),
  st(T.flow, T.size, PIN, "路上一直有信在跑\n就不會白白空等"),
  st(T.size, T.smaller, PIN, "視窗能開多大？看兩件事\n對方收得下，路上也不塞"),
  st(T.smaller, T.summary, PIN, "兩個上限\n取「比較小」的那個"),
  bd(0, RACE, BUILD, "真的測一次\n同樣 100 封，看誰先寄完"),
  bd(RACE, RACE + 110, BUILD, "一次寄一批的\n不到半秒就全部確認了"),
  bd(RACE + 110, raceEnd + 10, BUILD, "一次一封的\n還在等下一張回條"),
  bd(raceEnd + 10, LEN.build, BUILD, "寄的東西一樣多\n差在有沒有「空等」"),
];

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------
const Tag: React.FC<{ text: string; accent?: boolean; size?: number }> = ({ text, accent = false, size = 32 }) => (
  <div
    style={{
      padding: "10px 22px",
      borderRadius: 14,
      backgroundColor: accent ? COLORS.accent : BRAND.paper,
      color: accent ? COLORS.onAccent : BRAND.navy,
      fontFamily: FONTS.body,
      fontWeight: 700,
      fontSize: size,
      whiteSpace: "nowrap",
      boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
    }}
  >
    {text}
  </div>
);

// A small numbered envelope.
const ENV = { w: 92, h: 66 };
const Envelope: React.FC<{ n: number; state?: "wait" | "sent" | "done" }> = ({ n, state = "wait" }) => (
  <svg width={ENV.w} height={ENV.h} viewBox={`0 0 ${ENV.w} ${ENV.h}`} style={{ display: "block", opacity: state === "sent" ? 0.45 : 1 }}>
    <rect
      x={2}
      y={2}
      width={ENV.w - 4}
      height={ENV.h - 4}
      rx={9}
      fill={state === "wait" ? BRAND.paper : COLORS.surface}
      stroke={state === "wait" ? BRAND.paper : state === "done" ? COLORS.accent : COLORS.muted}
      strokeWidth={3}
      strokeDasharray={state === "sent" ? "8 6" : undefined}
    />
    {state === "wait" && <path d={`M5 7 L${ENV.w / 2} 30 L${ENV.w - 5} 7`} fill="none" stroke={BRAND.slateLight} strokeWidth={3} />}
    <text
      x={ENV.w / 2}
      y={state === "wait" ? 55 : 46}
      textAnchor="middle"
      fontFamily={FONTS.mono}
      fontWeight={700}
      fontSize={state === "wait" ? 28 : 34}
      fill={state === "wait" ? BRAND.navy : state === "done" ? COLORS.accent : COLORS.muted}
    >
      {state === "done" ? "✓" : n}
    </text>
  </svg>
);

const Receipt: React.FC<{ n: number }> = ({ n }) => (
  <div
    style={{
      width: 84,
      height: 50,
      borderRadius: 25,
      backgroundColor: COLORS.accent,
      color: COLORS.onAccent,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: FONTS.mono,
      fontWeight: 700,
      fontSize: 28,
    }}
  >
    {`${n}✓`}
  </div>
);

const Photo: React.FC = () => (
  <svg width={260} height={200} viewBox="0 0 260 200" style={{ display: "block" }}>
    <rect width={260} height={200} rx={16} fill={BRAND.paper} />
    <rect x={14} y={14} width={232} height={172} rx={8} fill={BRAND.slateLight} />
    <circle cx={190} cy={62} r={22} fill={COLORS.accent} />
    <path d="M14 178 L92 84 L146 146 L178 112 L246 178 Q246 186 238 186 L22 186 Q14 186 14 178 Z" fill={BRAND.navy800} />
  </svg>
);

// ---------------------------------------------------------------------------
// The road between the dot and the server
// ---------------------------------------------------------------------------
const HERO = { x: 150, y: 720 };
const HERO_SIZE = 120;
const SERVER: BuildingSpec = { x: 880, y: 720, width: 280, ports: ["收件"] };
const ROAD = { from: 270, to: 690, out: 660, back: 790 };

const Server: React.FC<{ face: string; glow?: number }> = ({ face, glow = 0 }) => {
  const win = windowXY(SERVER, 0);
  return (
    <>
      <Building {...SERVER} name="相簿" plate="伺服器" open={[true]} glow={[glow]} />
      <Clerk x={win.x} y={win.y} face={face} />
    </>
  );
};

const Road: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity }}>
    {[ROAD.out, ROAD.back].map((y) => (
      <line key={y} x1={ROAD.from - 40} x2={ROAD.to + 30} y1={y} y2={y} stroke={COLORS.border} strokeWidth={4} strokeDasharray="10 14" />
    ))}
  </svg>
);

const Trips: React.FC<{ f: number; trips: Trip[] }> = ({ f, trips }) => (
  <>
    {trips.map((t) => {
      const going = inside(f, t.out, t.there);
      if (!going && !inside(f, t.there, t.back)) return null;
      const p = going ? fade(f, t.out, t.there) : fade(f, t.there, t.back);
      const x = going ? ROAD.from + (ROAD.to - ROAD.from) * p : ROAD.to - (ROAD.to - ROAD.from) * p;
      return (
        <At key={t.n} x={x} y={going ? ROAD.out : ROAD.back} scale={pop(f, going ? t.out : t.there)}>
          {going ? <Envelope n={t.n} /> : <Receipt n={t.n} />}
        </At>
      );
    })}
  </>
);

// ---------------------------------------------------------------------------
// Hook: letter out, receipt back, and a lot of waiting
// ---------------------------------------------------------------------------
const Hook: React.FC = () => {
  const f = Math.max(0, useCurrentFrame() - LENS_IN);
  const trips = [trip(1, 14, 38), trip(2, 104, 38)];
  return (
    <Scene duration={LEN.hook + XFADE}>
      <Road />
      <Server face="(・ω・)" />
      <Trips f={f} trips={trips} />
      <Hero3D {...HERO} size={HERO_SIZE} beats={[[0, "calm"], [LENS_IN + 100, "worried"]]} />
      <At x={540} y={1150} scale={pop(f, 108)}>
        <Tag text="寄 → 等 → 寄 → 等 → …" accent size={52} />
      </At>
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// The stage
// ---------------------------------------------------------------------------
const QUEUE = { y: 1110, step: 112 };
const slot = (i: number): XY => ({ x: 540 + (i - (LETTERS - 1) / 2) * QUEUE.step, y: QUEUE.y });

const Queue: React.FC<{ f: number; trips: Trip[] }> = ({ f, trips }) => (
  <>
    {Array.from({ length: LETTERS }, (_, i) => {
      const s = slot(i);
      const home = lerp({ x: 540, y: QUEUE.y }, s, fade(f, T.split + 30, T.split + 55));
      const t = trips[i];
      const state = !t || f < t.out ? "wait" : f < t.back ? "sent" : "done";
      return (
        <At key={i} x={home.x} y={home.y} scale={t && f >= t.back ? 0.85 + 0.15 * pop(f, t.back) : 1}>
          <Envelope n={i + 1} state={state} />
        </At>
      );
    })}
  </>
);

// One-at-a-time as a time strip: tiny bits of sending, long stretches of waiting.
const STRIP = { left: 92, width: 896, y: 1290 };
const WaitStrip: React.FC<{ f: number }> = ({ f }) => {
  const start = ONE_TRIPS[0].out;
  const px = STRIP.width / (T.pin - 10 - start);
  return (
    <div style={{ position: "absolute", top: STRIP.y, left: STRIP.left, width: STRIP.width }}>
      <div style={{ position: "relative", height: 76, borderRadius: 14, backgroundColor: COLORS.surface, overflow: "hidden" }}>
        {ONE_TRIPS.map((t) => {
          const send = 10;
          const w = Math.max(0, Math.min(f, t.back) - t.out - send) * px;
          return (
            <React.Fragment key={t.n}>
              <div style={{ position: "absolute", left: (t.out - start) * px, width: f >= t.out ? send * px : 0, top: 0, bottom: 0, backgroundColor: COLORS.accent }} />
              <div
                style={{
                  position: "absolute",
                  left: (t.out - start + send) * px,
                  width: w,
                  top: 0,
                  bottom: 0,
                  backgroundColor: "rgba(157,176,196,0.28)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                  fontFamily: FONTS.body,
                  fontWeight: 700,
                  fontSize: 34,
                  color: COLORS.fg,
                  whiteSpace: "nowrap",
                }}
              >
                {w > 90 ? "等…" : ""}
              </div>
            </React.Fragment>
          );
        })}
      </div>
      <div style={{ marginTop: 18, display: "flex", gap: 36, fontFamily: FONTS.body, fontSize: 32, color: COLORS.muted }}>
        <span>
          <span style={{ color: COLORS.accent }}>■</span> 在寄信
        </span>
        <span>■ 在等回條</span>
      </div>
    </div>
  );
};

// The frame around the letters that may be on the way right now.
const WindowFrame: React.FC<{ f: number }> = ({ f }) => {
  const pad = 14;
  const edge = BATCH_TRIPS.slice(0, LETTERS - WINDOW).reduce((a, t) => a + fade(f, t.back - 4, t.back + 6), 0);
  const x = slot(0).x - ENV.w / 2 - pad + edge * QUEUE.step;
  const w = (WINDOW - 1) * QUEUE.step + ENV.w + pad * 2;
  const named = fade(f, T.name, T.name + 12);
  return (
    <div style={{ position: "absolute", left: x, top: QUEUE.y - 62, width: w, height: 124, opacity: fade(f, T.pin + 8, T.pin + 20) }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 22,
          border: `6px solid ${COLORS.accent}`,
          boxSizing: "border-box",
          backgroundColor: "rgba(255,106,0,0.10)",
        }}
      />
      <div style={{ position: "absolute", top: 146, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: named }}>
        <Tag text="視窗：最多 4 封在路上" accent size={34} />
      </div>
    </div>
  );
};

// Two limits as bars; the smaller one sets the window.
const LIMITS = [
  { title: "對方還收得下", n: 8, at: T.size + 10 },
  { title: "路上不會塞", n: 4, at: T.size + 40 },
];
const Limits: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", top: 1010, left: 90, right: 90, display: "flex", flexDirection: "column", gap: 30, opacity: fade(f, T.size, T.size + 10) }}>
    {LIMITS.map((l, k) => {
      const picked = k === 1 && f >= T.smaller;
      const faded = k === 0 && f >= T.smaller;
      return (
        <div
          key={l.title}
          style={{
            opacity: fade(f, l.at, l.at + 10) * (faded ? 0.5 : 1),
            padding: "26px 34px",
            borderRadius: 24,
            backgroundColor: COLORS.surface,
            border: `4px solid ${picked ? COLORS.accent : COLORS.border}`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONTS.body, fontWeight: 700, fontSize: 42, color: COLORS.fg }}>
            <span>{l.title}</span>
            <span style={{ color: picked ? COLORS.accent : COLORS.muted }}>{`${l.n} 封`}</span>
          </div>
          <div style={{ marginTop: 20, display: "flex", gap: 14 }}>
            {Array.from({ length: LETTERS }, (_, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: 44,
                  borderRadius: 8,
                  backgroundColor: i < l.n && f >= l.at + 6 + i * 3 ? (picked ? COLORS.accent : BRAND.paper) : "rgba(255,255,255,0.08)",
                }}
              />
            ))}
          </div>
        </div>
      );
    })}
    <div style={{ alignSelf: "center", transform: `scale(${pop(f, T.smaller + 12)})` }}>
      <Tag text="→ 視窗開 4 封" accent size={44} />
    </div>
  </div>
);

// What he feels, by story beat.
const MOODS: [number, Mood][] = [
  [0, "calm"], [300, "worried"], [T.pin, "wonder"], [T.pin + 28, "calm"], [T.name + 6, "sure"], [T.slide, "happy"], [T.size, "wonder"], [T.smaller, "sure"],
];

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = KEY_POINT.beatAt(frame);
  const batch = f >= T.pin;
  const sizing = f >= T.size;
  const trips = batch ? BATCH_TRIPS : ONE_TRIPS;
  const arrived = trips.reduce((a, t) => Math.max(a, inside(f, t.there, t.there + 14) ? 1 - fade(f, t.there, t.there + 14) : 0), 0);
  const queueIn = fade(f, T.split + 26, T.split + 34);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 - fade(f, T.summary, T.summary + 14) }}>
        <Road opacity={fade(f, 60, 80)} />
        <Server face="(・ω・)" glow={arrived} />
        <Hero3D
          {...HERO}
          size={HERO_SIZE}
          beats={MOODS.map(([t, mood]) => [KEY_POINT.on(t), mood] as const)}
          tricks={ONE_TRIPS.map((t) => [t.out + 16, t.back, "loading"] as const)} // waits for each receipt
          opacity={KEY_POINT.heroOpacity(frame)}
        />
        <Trips f={f} trips={trips} />

        {f < T.split + 34 && (
          <At x={540} y={QUEUE.y} scale={pop(f, 4) * kf(f, [[T.split + 14, 1], [T.split + 32, 0.35]])} opacity={1 - queueIn}>
            <Photo />
          </At>
        )}
        {f >= T.split + 26 && (
          <AbsoluteFill style={{ opacity: queueIn * (1 - fade(f, T.size - 14, T.size)) }}>
            <Queue f={f} trips={trips} />
            {batch && <WindowFrame f={f} />}
          </AbsoluteFill>
        )}
        {inside(f, T.one, T.pin) && (
          <AbsoluteFill style={{ opacity: fade(f, T.one, T.one + 12) * (1 - fade(f, T.pin - 12, T.pin)) }}>
            <WaitStrip f={f} />
          </AbsoluteFill>
        )}
        {sizing && <Limits f={f} />}
      </AbsoluteFill>
      {f >= T.summary && <Summary frame={f - T.summary} />}

      {/* the answer in one line, before how big the window gets */}
      <KeyPoint hold={KEY_POINT} text={"不用每封都等回條\n先寄「一批」，邊收邊寄"} act="cheer" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { title: "不用等回條，先寄一批", detail: "把等待的時間拿來寄信" },
  { title: "能先寄的範圍，叫「視窗」", detail: "回條回來，視窗就往前滑" },
  { title: "大小看對方，也看路況", detail: "兩個上限，取比較小的" },
  { title: "這裡簡化：用「封」來數", detail: "真正的 TCP 算位元組，大小會調整" },
];

const Summary: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", top: 210, left: 90, right: 90 }}>
    <div style={{ opacity: fade(frame, 4, 14) }}>
      <MonoLabel>// Pin it down</MonoLabel>
      <div style={{ marginTop: 20, fontFamily: FONTS.body, fontWeight: 700, fontSize: 72, color: COLORS.fg }}>視窗，讓路上不空著</div>
    </div>
    <HeroSitting x={810} ground={232} at={20} from={frame} until={LEN.stage - BLOCKS_CUT - KEY_POINT.on(T.summary)} />
    <div style={{ marginTop: 70, display: "flex", flexDirection: "column", gap: 32 }}>
      {SUMMARY.map((row, i) => (
        <div
          key={row.title}
          style={{
            opacity: fade(frame, 14 + i * 18, 26 + i * 18),
            display: "flex",
            alignItems: "center",
            gap: 34,
            padding: "36px 40px",
            borderRadius: 24,
            backgroundColor: COLORS.surface,
            border: `2px solid ${COLORS.border}`,
          }}
        >
          <div
            style={{
              width: 76,
              height: 76,
              borderRadius: "50%",
              backgroundColor: COLORS.accent,
              color: COLORS.onAccent,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONTS.mono,
              fontWeight: 700,
              fontSize: 40,
              flexShrink: 0,
            }}
          >
            {i + 1}
          </div>
          <div>
            <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 46, color: COLORS.fg }}>
              <Highlighted text={row.title} />
            </div>
            <div style={{ marginTop: 8, fontFamily: FONTS.body, fontSize: 34, color: COLORS.muted }}>{row.detail}</div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// ---------------------------------------------------------------------------
// Build it: two real transfers, replayed at real speed from the captures in
// docs/evidence/WindowShort/ (Linux 6.18, real kernel TCP on both ends, 100
// packets of 1448 bytes, 50 ms each way, no loss). "One" caps the kernel at a
// single packet in flight; "normal" is the kernel default.
// ---------------------------------------------------------------------------
const LANES = [
  { title: "一次寄一批", acks: WINDOWED },
  { title: "一次一封", acks: ONE_AT_A_TIME },
];

const Race: React.FC = () => {
  const f = useCurrentFrame();
  const t = Math.max(0, (f - RACE) / FPS);
  const over = f >= raceEnd + 10;
  return (
    <Scene duration={LEN.build + XFADE}>
      <div style={{ position: "absolute", top: 440, left: 80, right: 80, display: "flex", flexDirection: "column", gap: 34 }}>
        {LANES.map((lane, k) => {
          const end = lane.acks[99];
          const done = lane.acks.filter((a) => a <= t).length;
          const finished = t >= end;
          const lit = finished && k === 0;
          return (
            <div
              key={lane.title}
              style={{
                opacity: fade(f, 8 + k * 14, 20 + k * 14),
                padding: "30px 36px 34px",
                borderRadius: 26,
                backgroundColor: COLORS.surface,
                border: `4px solid ${lit ? COLORS.accent : COLORS.border}`,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 46, color: COLORS.fg }}>{lane.title}</span>
                <span style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 60, color: finished ? COLORS.accent : COLORS.fg }}>
                  {Math.min(t, end).toFixed(2)}
                  <span style={{ fontFamily: FONTS.body, fontSize: 36 }}> 秒</span>
                </span>
              </div>
              <div style={{ marginTop: 22, display: "grid", gridTemplateColumns: "repeat(20, 1fr)", gap: 9 }}>
                {Array.from({ length: 100 }, (_, i) => (
                  <div key={i} style={{ height: 30, borderRadius: 6, backgroundColor: i < done ? COLORS.accent : "rgba(255,255,255,0.10)" }} />
                ))}
              </div>
              <div style={{ marginTop: 20, fontFamily: FONTS.body, fontSize: 34, color: COLORS.muted }}>
                {`已確認 ${done} / 100 封`}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 1345, left: 80, right: 80, textAlign: "center", opacity: fade(f, 40, 54) }}>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 38, color: COLORS.fg }}>實測紀錄，原速重播</div>
        <div style={{ marginTop: 12, fontFamily: FONTS.body, fontSize: 32, lineHeight: 1.5, color: COLORS.muted }}>
          電腦上模擬的網路：來回約 0.1 秒，不掉信
          <br />
          你的網路不同，差距也會不同
        </div>
      </div>
      {over && (
        <At x={540} y={1610} scale={pop(f, raceEnd + 14)}>
          <Tag text={`${WINDOWED[99].toFixed(2)} 秒 vs ${ONE_AT_A_TIME[99].toFixed(2)} 秒`} accent size={58} />
        </At>
      )}
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.hook, point: S0 + KEY_POINT.at, blocks: AT.build, end: AT.end }),
  { file: "click.wav", at: H0 + 14, volume: 0.5 },
  { file: "pop.wav", at: H0 + 108, volume: 0.4 },
  { file: "pop.wav", at: S0 + 4, volume: 0.35 },
  { file: "click.wav", at: S0 + KEY_POINT.on(T.split + 28), volume: 0.45 },
  ...ONE_TRIPS.flatMap((t) => [
    { file: "click.wav", at: S0 + KEY_POINT.on(t.out), volume: 0.5 },
    { file: "pop.wav", at: S0 + KEY_POINT.on(t.back), volume: 0.35 },
  ]),
  ...BATCH_TRIPS.slice(0, WINDOW).map((t) => ({ file: "click.wav", at: S0 + KEY_POINT.on(t.out), volume: 0.45 })),
  { file: "confirm.wav", at: S0 + KEY_POINT.on(T.name), volume: 0.35 },
  ...BATCH_TRIPS.slice(0, WINDOW).map((t) => ({ file: "pop.wav", at: S0 + KEY_POINT.on(t.back), volume: 0.4 })),
  { file: "pop.wav", at: S0 + KEY_POINT.on(LIMITS[0].at), volume: 0.35 },
  { file: "pop.wav", at: S0 + KEY_POINT.on(LIMITS[1].at), volume: 0.35 },
  { file: "confirm.wav", at: S0 + KEY_POINT.on(T.smaller + 12), volume: 0.4 },
  { file: "success.wav", at: S0 + KEY_POINT.on(T.summary + 10), volume: 0.4 },
  { file: "click.wav", at: B0 + RACE, volume: 0.6 },
  { file: "success.wav", at: B0 + RACE + Math.round(WINDOWED[99] * FPS), volume: 0.45 },
  { file: "confirm.wav", at: B0 + raceEnd, volume: 0.45 },
];

export const WindowShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.pin, build: AT.build, end: AT.end }}
    captions={CAPTIONS}
    music="window-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.hook} blocks={AT.build} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={6} title={"資料要來回確認\n為什麼不會「很慢」？"} />
    </Sequence>
    <Sequence from={AT.hook} durationInFrames={LEN.hook + XFADE}>
      <Hook />
    </Sequence>
    <Sequence from={AT.stage} durationInFrames={LEN.stage}>
      <Scene duration={LEN.stage} fadeOut={false}>
        <Stage />
      </Scene>
    </Sequence>
    <Sequence from={AT.build} durationInFrames={LEN.build + XFADE}>
      <Race />
    </Sequence>
    <Sequence from={AT.end}>
      <EndCard
        duration={LEN.end}
        title="不用封封等，一次寄一批"
        titleSize={76}
        subtitle="路上突然塞車，寄信的人怎麼知道要慢下來？"
        chips={["先寄一批", "收回條", "視窗往前滑"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
