// "家人在上傳，你開網頁為什麼變慢？" — Ask why #15, a story Short about the queue
// at home's way out. Uploading goes out, a web page comes in, so why do they get in
// each other's way? The hero (the viewer's own computer) has to ask for the page, and
// every ask goes out through the same crossing, behind the upload.
// Ask why (you have to ask, the ask goes out, it joins the back of the queue) → Pin it
// down (a page takes several trips, each one queues again) → Build it (measured on a
// simulated road) → end card. All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see the PR):
// - four trips is what the measured page takes: one 60 KB file, no encryption. A real
//   page usually needs more.
// - a trip carries one small packet out. In reality there are several, one after another.
// - the crossing is where home meets the outside line. Which box holds the queue differs.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { fade, inside, lerp, pop, prog, timeline } from "../../story/anim";
import { type Caption } from "../../story/Captions";
import { SummaryList, Tag } from "../../story/cards";
import { At } from "../../story/cast";
import { EndCard } from "../../story/EndCard";
import { BLOCKS_CUT, HeroCuts, heroSounds, holdFor, KeyPoint, LENS_IN } from "../../story/hero3d/episode";
import { Hero3D } from "../../story/hero3d/Hero3D";
import type { Mood } from "../../story/hero3d/model";
import { HERO_OPENER_FRAMES, HeroOpener } from "../../story/hero3d/opener";
import { type Sfx, StoryShort } from "../../story/StoryShort";
import { Scene } from "../parts";
import { MEASURED } from "./measured";
import { REPLAY, Replay } from "./Replay";
import { Browser } from "./site";

// Beats inside the stage (frames from the start of the stage scene).
const T = {
  same: 110, // the ask goes out too
  queue: 220, // the upload has filled the way out
  wait: 330, // the small one waits behind the big ones
  back: 440, // the way in is empty
  trips: 550, // but a page takes several trips
  each: 660, // hello, ask, got it, got it
  sum: 795, // half a second more, four times
  big: 910, // the page did not get bigger
  summary: 1020,
};
const KEY_POINT = holdFor(T.sum);
const LEN = {
  intro: HERO_OPENER_FRAMES,
  hook: 215 + LENS_IN,
  stage: T.summary + KEY_POINT.len + 235,
  build: REPLAY.len,
  end: 180,
};
const { at: AT, total } = timeline(["intro", "hook", "stage", "build", "end"] as const, LEN);
export const PAGE_FRAMES = total;
const XFADE = 10;

// ---------------------------------------------------------------------------
// Captions
// ---------------------------------------------------------------------------
const H0 = AT.hook + LENS_IN;
const S0 = AT.stage;
const B0 = AT.build;
const ASK = "// Ask why";
const PIN = "// Pin it down";
const cap = (base: number) => (from: number, to: number, label: string, text: string): Caption => ({ from: base + from, to: base + to, label, text });
const hk = cap(H0);
const st = (from: number, to: number, label: string, text: string) => cap(S0)(KEY_POINT.on(from), KEY_POINT.until(to), label, text);
const CAPTIONS: Caption[] = [
  hk(0, 105, ASK, "家人在上傳旅行影片\n你的網頁就一直「轉圈圈」"),
  hk(105, 215, ASK, "一個往外送，一個往裡拿\n怎麼會「互相卡住」？"),
  st(0, T.same, ASK, "網頁不會自己跑來\n你的電腦要先「開口要」"),
  st(T.same, T.queue, ASK, "要說的每一句話\n走的也是「往外的路」"),
  st(T.queue, T.wait, ASK, "出門的路口，一次過一個\n上傳的資料已經「排滿了」"),
  st(T.wait, T.back, ASK, "小小一句話\n也得從「最後面」排起"),
  st(T.back, T.trips, PIN, "好不容易輪到它\n回來的路很空，「一下就到」"),
  st(T.trips, T.each, PIN, "可是開一個網頁\n要這樣來回「好幾趟」"),
  st(T.each, T.sum, PIN, "先打招呼，再要網頁\n收到了，還要「回報」才有下一批"),
  st(T.sum, T.big, PIN, "每一趟都多等半秒\n四趟就多了「兩秒」"),
  st(T.big, T.summary, PIN, "網頁沒有變大\n是你的話「卡在門口」"),
  ...REPLAY.captions.map((c) => ({ ...c, from: B0 + c.from, to: B0 + c.to })),
];

// ---------------------------------------------------------------------------
// The queue. One place forward per tick; the story decides how fast ticks go.
// ---------------------------------------------------------------------------
const PLACES = 8;
const SLOW = 34;
const QUICK = 5.5;
const tickAt = (f: number) => Math.min(f, T.trips) / SLOW + Math.max(0, f - T.trips) / QUICK;
const frameOf = (t: number) => (t <= T.trips / SLOW ? t * SLOW : T.trips + (t - T.trips / SLOW) * QUICK);

const SAYS = ["你好", "要網頁", "收到了", "收到了"];
const GETS = ["你好", "第一批", "第二批", "剩下的"];
const PARTS = [0, 0.25, 0.7, 1];
const TRIPS = (() => {
  const list: { out: number; k: number; gate: number; site: number; home: number }[] = [];
  let out = T.same + 24;
  for (let i = 0; i < 4; i++) {
    const k = Math.ceil(tickAt(out + (i ? 5 : 30))) + PLACES;
    const gate = frameOf(k);
    const site = gate + (i ? 8 : 22);
    const home = site + (i ? 12 : 34);
    list.push({ out, k, gate, site, home });
    out = Math.max(home + 4, i === 0 ? T.trips + 4 : 0);
  }
  return list;
})();
const DONE = TRIPS[3].home;

const LANE = { y: 610, gate: 690, step: 62 };
const SITE = { x: 910, y: 690 };
const HERO = { x: 160, y: 900 };
const RETURN = 840;

const Bit: React.FC<{ size?: number; mine?: boolean }> = ({ size = 50, mine = false }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.2, backgroundColor: mine ? COLORS.accent : BRAND.slateLight, border: `3px solid ${BRAND.navy}`, boxSizing: "border-box" }} />
);
const slotX = (s: number) => LANE.gate - 32 - s * LANE.step;

const Queue: React.FC<{ f: number }> = ({ f }) => {
  const now = tickAt(f);
  const mine = TRIPS.map((t) => t.k);
  const items: React.ReactNode[] = [];
  for (let k = Math.floor(now) - 1; k <= now + PLACES + 1; k++) {
    if (mine.includes(k)) continue;
    const s = k - now;
    const x = s < 0 ? LANE.gate - 32 + 190 * -s : slotX(s);
    items.push(
      <At key={k} x={x} y={LANE.y}>
        <div style={{ opacity: s < 0 ? 1 + s : 1 - fade(s, PLACES, PLACES + 1) }}><Bit /></div>
      </At>,
    );
  }
  return <>{items}</>;
};

// The hero's own words: to the back of the queue, along it, out, and the answer home.
const Trip: React.FC<{ f: number; i: number }> = ({ f, i }) => {
  const t = TRIPS[i];
  if (f < t.out || f >= t.home) return null;
  const join = i ? 5 : 30;
  if (f >= t.site) {
    const p = lerp({ x: SITE.x - 60, y: RETURN }, { x: HERO.x + 70, y: RETURN }, fade(f, t.site, t.home));
    return <At {...p}><Tag text={GETS[i]} accent size={36} /></At>;
  }
  const s = t.k - tickAt(f);
  const spot = f < t.gate ? { x: slotX(Math.min(s, PLACES - 0.9)), y: LANE.y } : { x: LANE.gate - 32 + (SITE.x - LANE.gate - 40) * fade(f, t.gate, t.site), y: LANE.y };
  const p = lerp({ x: HERO.x + 60, y: HERO.y - 60 }, spot, prog(f, [t.out, t.out + join]));
  return (
    <>
      <At {...p}><Bit size={38} mine /></At>
      <At x={Math.max(p.x, 250)} y={p.y + 76}><Tag text={SAYS[i]} accent size={34} /></At>
    </>
  );
};

const MOODS: [number, Mood][] = [
  [0, "calm"], [T.same + 10, "happy"], [T.queue, "wonder"], [T.wait, "worried"], [TRIPS[0].home, "happy"], [T.trips + 10, "worried"], [T.each + 10, "worried"], [DONE, "sure"],
];

const Story: React.FC<{ f: number; heroOpacity: number }> = ({ f, heroOpacity }) => {
  const got = TRIPS.filter((t) => f >= t.home).length;
  const p = got ? PARTS[got - 1] : 0;
  const full = inside(f, T.queue, T.back);
  return (
    <>
      {/* the way out, and the empty way back */}
      <div style={{ position: "absolute", left: 150, top: LANE.y - 42, width: 650, height: 84, borderRadius: 20, backgroundColor: COLORS.surface }} />
      <div style={{ position: "absolute", left: 230, top: RETURN - 5, width: 560, height: 10, borderRadius: 5, backgroundColor: COLORS.border }} />
      <Queue f={f} />
      <div style={{ position: "absolute", left: LANE.gate, top: LANE.y - 66, width: 12, height: 132, borderRadius: 6, backgroundColor: full ? COLORS.accent : COLORS.fg }} />
      <At x={LANE.gate - 10} y={LANE.y - 104}><div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 34, color: full ? COLORS.accent : COLORS.fg, whiteSpace: "nowrap" }}>{full ? "出門的路口・排滿了" : "出門的路口"}</div></At>
      <At x={560} y={RETURN + 62}><div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 32, color: COLORS.muted, whiteSpace: "nowrap" }}>回來的路</div></At>
      <div style={{ position: "absolute", left: 60, top: LANE.y - 62, width: 136, height: 124, boxSizing: "border-box", borderRadius: 22, backgroundColor: BRAND.slateLight, textAlign: "center", paddingTop: 14, fontFamily: FONTS.body, fontWeight: 700, fontSize: 36, lineHeight: 1.3, color: BRAND.navy }}>
        家人
        <br />
        上傳中
      </div>
      <div style={{ position: "absolute", left: SITE.x - 110, top: LANE.y - 60, width: 220, height: 330, boxSizing: "border-box", borderRadius: 26, backgroundColor: COLORS.surface, border: `5px solid ${BRAND.slateLight}`, textAlign: "center", paddingTop: 120, fontFamily: FONTS.body, fontWeight: 700, fontSize: 44, color: COLORS.fg }}>網站</div>
      {TRIPS.map((_, i) => <Trip key={i} f={f} i={i} />)}
      <Hero3D x={HERO.x} y={HERO.y} size={120} beats={MOODS} opacity={heroOpacity} />
      <At x={400} y={1290}><Browser p={p} f={f} width={620} hot={f >= DONE} /></At>
      <div style={{ position: "absolute", left: 750, top: 1100, width: 270 }}>
        {SAYS.map((_, i) => {
          const done = f >= TRIPS[i].home;
          const on = f >= TRIPS[i].out && !done;
          return (
            <div key={i} style={{ marginBottom: 14, padding: "14px 20px", borderRadius: 18, backgroundColor: COLORS.surface, border: `4px solid ${on ? COLORS.accent : COLORS.border}`, fontFamily: FONTS.body, fontWeight: 700, fontSize: 36, color: done || on ? COLORS.fg : COLORS.muted, opacity: i === 0 ? fade(f, T.same, T.same + 10) : fade(f, T.trips, T.trips + 10) }}>
              {`第 ${i + 1} 趟${done ? " ✓" : ""}`}
            </div>
          );
        })}
      </div>
      {f >= T.trips && f < DONE && <At x={540} y={1610} scale={pop(f, T.trips)}><Tag text="快轉" size={38} /></At>}
      {f < T.same && <At x={330} y={980} scale={pop(f, 30)}><Tag text="我要看蛋糕店" accent size={42} /></At>}
    </>
  );
};

// Four trips, side by side: nobody uploading, and somebody uploading.
const K = 860 / MEASURED.busy.all;
const legs = (m: { connect: number; first: number; all: number }) => {
  const rest = (m.all - m.first) / 2; // the last two trips are timed together
  return [m.connect, m.first - m.connect, rest, rest];
};
const Lengths: React.FC<{ f: number }> = ({ f }) => (
  <>
    {([["沒有人上傳", MEASURED.quiet, 500], ["家人在上傳", MEASURED.busy, 780]] as const).map(([name, m, y], row) => {
      let x = 110;
      return (
        <div key={name}>
          <div style={{ position: "absolute", left: 110, top: y, fontFamily: FONTS.body, fontWeight: 700, fontSize: 48, color: COLORS.fg }}>{name}</div>
          {legs(m).map((ms, i) => {
            const at = T.sum + 12 + row * 22 + i * 16;
            const w = ms * K;
            const left = x;
            x += w;
            return (
              <div key={i} style={{ position: "absolute", left, top: y + 86, width: Math.max(4, w * prog(f, [at, at + 16]) - 4), height: 96, borderRadius: row ? 14 : 5, backgroundColor: row ? COLORS.accent : BRAND.slateLight, opacity: fade(f, at, at + 3), display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", fontFamily: FONTS.body, fontWeight: 700, fontSize: 36, color: COLORS.onAccent, whiteSpace: "nowrap" }}>
                {row ? `第 ${i + 1} 趟` : ""}
              </div>
            );
          })}
        </div>
      );
    })}
    <div style={{ position: "absolute", left: 206, top: 604 }}><div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 44, color: COLORS.fg, whiteSpace: "nowrap", opacity: fade(f, T.sum + 50, T.sum + 60) }}>四趟，0.16 秒</div></div>
    <At x={540} y={1040} scale={pop(f, T.sum + 90)}><Tag text="四趟，2.1 秒" accent size={56} /></At>
    <At x={540} y={1180} scale={pop(f, T.big + 20)}><Tag text="同一個網頁，一樣大" size={44} /></At>
  </>
);

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = KEY_POINT.beatAt(frame);
  return (
    <AbsoluteFill>
      {f < T.sum && <Story f={f} heroOpacity={KEY_POINT.heroOpacity(frame)} />}
      {f >= T.sum && (
        <AbsoluteFill style={{ opacity: 1 - fade(f, T.summary, T.summary + 14) }}>
          <Lengths f={f} />
          <Hero3D x={540} y={1460} size={150} beats={[[KEY_POINT.on(T.sum), "wonder"], [KEY_POINT.on(T.sum + 90), "alarmed"], [KEY_POINT.on(T.big + 20), "sure"]]} />
        </AbsoluteFill>
      )}
      {f >= T.summary && <SummaryList frame={f - T.summary} title="開網頁為什麼變慢？" rows={SUMMARY} until={LEN.stage - BLOCKS_CUT - KEY_POINT.on(T.summary)} />}
      <KeyPoint hold={KEY_POINT} text={"每一趟\n都要「重新排隊」"} act="warn" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { title: "開網頁要先「開口要」", detail: "這句話，走的是往外的路" },
  { title: "上傳把路口「排滿了」", detail: "再小的一句話，也要排在後面" },
  { title: "一個網頁要來回「好幾趟」", detail: "打招呼、要網頁、回報收到了" },
  { title: "每趟都「重新排隊」", detail: "一趟多等一點，加起來就很久" },
];

// ---------------------------------------------------------------------------
// Hook: the upload goes on, the page does not come
// ---------------------------------------------------------------------------
const Hook: React.FC = () => {
  const f = Math.max(0, useCurrentFrame() - LENS_IN);
  return (
    <Scene duration={LEN.hook + XFADE}>
      <div style={{ position: "absolute", left: 90, top: 450, width: 900, height: 230, boxSizing: "border-box", borderRadius: 30, backgroundColor: COLORS.surface, border: `5px solid ${BRAND.slateLight}`, padding: "30px 40px", fontFamily: FONTS.body, fontWeight: 700 }}>
        <div style={{ fontSize: 36, color: COLORS.muted }}>家人的電腦</div>
        <div style={{ marginTop: 4, fontSize: 48, color: COLORS.fg }}>旅行影片.mp4</div>
        <div style={{ marginTop: 18, height: 24, borderRadius: 12, backgroundColor: COLORS.border, overflow: "hidden" }}>
          <div style={{ width: `${34 + f / 14}%`, height: "100%", backgroundColor: BRAND.slateLight }} />
        </div>
        <div style={{ position: "absolute", right: 40, top: 60, fontSize: 48, color: COLORS.fg }}>往外送 ↑</div>
      </div>
      <At x={540} y={960}><Browser p={0} f={f} width={760} hot={f > 105} /></At>
      <At x={820} y={1262} scale={pop(f, 112)}><Tag text="往裡拿 ↓" accent size={48} /></At>
      <Hero3D x={540} y={1480} size={150} beats={[[0, "calm"], [LENS_IN + 40, "worried"], [LENS_IN + 112, "wonder"]]} tricks={[[LENS_IN + 6, LENS_IN + 100, "loading"]]} />
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const stageAt = (t: number) => S0 + Math.round(KEY_POINT.on(t));
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.hook, point: S0 + KEY_POINT.at, build: AT.build, end: AT.end }),
  { file: "pop.wav", at: H0 + 112, volume: 0.4 },
  { file: "pop.wav", at: stageAt(30), volume: 0.4 },
  { file: "click.wav", at: stageAt(TRIPS[0].out), volume: 0.4 },
  { file: "alert.wav", at: stageAt(T.queue + 4), volume: 0.3 },
  ...TRIPS.map((t) => ({ file: "pop.wav", at: stageAt(t.site), volume: 0.35 })),
  ...TRIPS.slice(1).map((t) => ({ file: "click.wav", at: stageAt(t.out), volume: 0.35 })),
  { file: "confirm.wav", at: stageAt(DONE), volume: 0.4 },
  { file: "alert.wav", at: stageAt(T.sum + 90), volume: 0.35 },
  { file: "pop.wav", at: stageAt(T.big + 20), volume: 0.4 },
  { file: "success.wav", at: stageAt(T.summary + 10), volume: 0.4 },
  ...REPLAY.sfx.map((s) => ({ ...s, at: B0 + s.at })),
];

export const PageShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.back, build: AT.build, end: AT.end }}
    captions={CAPTIONS}
    music="page-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.hook} build={AT.build} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={15} title={"家人在上傳\n你開網頁為什麼「變慢」？"} />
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
      <Scene duration={LEN.build + XFADE}>
        <Replay />
      </Scene>
    </Sequence>
    <Sequence from={AT.end}>
      <EndCard
        duration={LEN.end}
        title="每一趟，都要重新排隊"
        titleSize={76}
        subtitle="路口要怎麼決定，讓誰先走？"
        chips={["開口要", "排在後面", "來回好幾趟"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
