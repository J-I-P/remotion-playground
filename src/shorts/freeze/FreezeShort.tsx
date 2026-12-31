// "網路只慢半秒，畫面為什麼停住？" — Ask why #14, a story Short about the buffer.
// A call is pictures shown one after another. The hero (the viewer's own computer)
// keeps a few next to him, so a picture that comes a little late is not noticed.
// Ask why (pictures, the road is uneven, a few spare ones) → Pin it down (half a
// second late: the spare ones run out, so the last picture stays; keeping more
// means seeing everything later) → Build it (real Chrome) → end card.
// All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see the PR):
// - slowed down a lot: a call changes about 30 pictures a second, and the half
//   second is drawn longer.
// - one packet is one picture. A real picture is often cut into several, and most
//   only store what changed since the one before.
// - no sound. The computer keeps a buffer for sound as well, and can stretch it.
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
import { REPLAY, Replay } from "./Replay";
import { Shot } from "./shot";

// Beats inside the stage (frames from the start of the stage scene).
const T = {
  send: 120, // every picture comes from the friend
  uneven: 235, // some quick, some slow
  spare: 345, // keep a few next to you
  cover: 475, // one is late, nobody notices
  slow: 595, // the road slows by half a second
  empty: 705, // nothing left to show
  more: 825, // keep more then?
  trade: 940, // a call can't
  movie: 1055, // a film can
  summary: 1175,
};
const KEY_POINT = holdFor(T.more);
const LEN = {
  intro: HERO_OPENER_FRAMES,
  hook: 215 + LENS_IN,
  stage: T.summary + KEY_POINT.len + 235,
  build: REPLAY.len,
  end: 180,
};
const { at: AT, total } = timeline(["intro", "hook", "stage", "build", "end"] as const, LEN);
export const FREEZE_FRAMES = total;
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
  hk(0, 105, ASK, "跟朋友視訊到一半\n畫面突然「停住」"),
  hk(105, 215, ASK, "網路只是慢了「半秒」\n畫面為什麼就不動了？"),
  st(0, T.send, ASK, "影片其實是一張張圖\n換得夠快，看起來就「會動」"),
  st(T.send, T.uneven, ASK, "視訊的時候，每一張\n都從朋友那邊「送過來」"),
  st(T.uneven, T.spare, ASK, "路上忽快忽慢\n畫面就跟著「一頓一頓」"),
  st(T.spare, T.cover, ASK, "所以電腦會先等一下\n手邊「留幾張備用」"),
  st(T.cover, T.slow, ASK, "有一張晚到\n先放手邊的，「看不出來」"),
  st(T.slow, T.empty, PIN, "這次路上塞住\n後面的都「晚了半秒」"),
  st(T.empty, T.more, PIN, "手邊的一下就用完\n只好「停在最後一張」"),
  st(T.more, T.trade, PIN, "那多留一點不就好了？\n留越多，看到的就「越晚」"),
  st(T.trade, T.movie, PIN, "視訊要你一句我一句\n晚太多，就會「搶話」"),
  st(T.movie, T.summary, PIN, "看影片沒有人等你回話\n可以先留「好幾秒」"),
  ...REPLAY.captions.map((c) => ({ ...c, from: B0 + c.from, to: B0 + c.to })),
];

// ---------------------------------------------------------------------------
// The pictures on their way: when each one leaves, arrives and is shown
// ---------------------------------------------------------------------------
const EVERY = 18; // a picture is shown for this long
const TRAVEL = 40;
type Call = { start: number; end: number; first: number; keep: number; late: (n: number, leaves: number) => number };
const run = (c: Call) => {
  const list: { n: number; out: number; wait: number; here: number; show: number }[] = [];
  for (let i = 0; c.start + i * EVERY < c.end; i++) {
    const out = c.start + i * EVERY;
    const before = list[i - 1];
    const here = Math.max(out + TRAVEL + c.late(i, out), before ? before.here + 5 : 0);
    const show = before ? Math.max(before.show + EVERY, here) : here + c.keep * EVERY;
    list.push({ n: c.first + i, out, wait: here - out - TRAVEL, here, show });
  }
  return list;
};
const BUMPY = [0, 14, 2, 24, 4, 0, 26, 6, 18, 0, 22, 4];
const PLAIN = run({ start: T.send - 36, end: T.spare, first: 1, keep: 0, late: (i) => BUMPY[i % 12] * (i > 4 ? 1 : 0) });
const HALF = 235; // the half second, drawn long
const SPARE = run({ start: T.spare - 36, end: T.more, first: 13, keep: 3, late: (i, out) => (out > T.slow - 34 ? HALF : i === 9 ? 34 : 0) });
type Ride = (typeof PLAIN)[number];
const shownOf = (list: Ride[], f: number) => list.filter((p) => p.show <= f).pop();
const stockOf = (list: Ride[], f: number) => list.filter((p) => p.here <= f && p.show > f);
const last = SPARE.filter((p) => p.out <= T.slow - 34).pop() as Ride;
const DRY = last.show; // the tray is empty from here
const STUCK = DRY + EVERY; // and the next picture should have been up

// ---------------------------------------------------------------------------
// Pieces
// ---------------------------------------------------------------------------
const ROAD = { y: 545, from: 250, to: 940 };
const SLOT = { x: 460, y: 850, gap: 150 };
const SCREEN = { x: 540, y: 1330, w: 660 };

const Card: React.FC<{ n: number; width?: number; hot?: boolean }> = ({ n, width = 124, hot = false }) => (
  <div style={{ padding: 5, borderRadius: 10, backgroundColor: hot ? COLORS.accent : BRAND.paper, boxShadow: "0 6px 16px rgba(0,0,0,0.35)" }}>
    <Shot n={n} width={width} label />
  </div>
);
const Screen: React.FC<{ n: number; stuck?: boolean; x?: number; y?: number; w?: number; label?: boolean; dim?: boolean; movie?: boolean; children?: React.ReactNode }> = ({ n, stuck = false, x = SCREEN.x, y = SCREEN.y, w = SCREEN.w, label = true, dim = false, movie = false, children }) => (
  <At x={x} y={y}>
    <div style={{ position: "relative", padding: w * 0.022, borderRadius: w * 0.05, backgroundColor: COLORS.surface, border: `5px solid ${stuck ? COLORS.accent : BRAND.slateLight}` }}>
      <div style={{ borderRadius: w * 0.03, overflow: "hidden", opacity: stuck || dim ? 0.5 : 1 }}>
        <Shot n={n} width={w} label={label} movie={movie} />
      </div>
      {children}
    </div>
  </At>
);
const Words: React.FC<{ y: number; size?: number; color?: string; x?: number; children: string }> = ({ y, size = 40, color = COLORS.fg, x = 540, children }) => (
  <At x={x} y={y}>
    <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: size, color, whiteSpace: "nowrap" }}>{children}</div>
  </At>
);

// Pictures on the road. Late ones stop halfway and pile up.
const Riders: React.FC<{ list: Ride[]; f: number }> = ({ list, f }) => {
  const half = TRAVEL / 2;
  const held = list.filter((p) => p.wait > 60 && f >= p.out + half && f < p.here - half);
  return (
    <>
      <div style={{ position: "absolute", left: ROAD.from - 40, top: ROAD.y - 7, width: ROAD.to - ROAD.from + 40, height: 14, borderRadius: 7, backgroundColor: COLORS.border }} />
      {[...list].reverse().map((p) => {
        if (f < p.out || f >= p.here) return null;
        const long = p.wait > 60;
        const t = long ? fade(f, p.out, p.out + half) / 2 + fade(f, p.here - half, p.here) / 2 : fade(f, p.out, p.here);
        const pile = held.includes(p) ? held.indexOf(p) * 21 : 0;
        return (
          <At key={p.n} x={ROAD.from + (ROAD.to - ROAD.from) * t - pile} y={ROAD.y} scale={pop(f, p.out)}>
            <Card n={p.n} hot={!long && p.wait > 10 && f > p.out + TRAVEL * 0.6} />
          </At>
        );
      })}
    </>
  );
};

const Friend: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: 70, top: ROAD.y - 95, width: 170, height: 190, borderRadius: 26, backgroundColor: COLORS.surface, border: `5px solid ${BRAND.slateLight}`, boxSizing: "border-box", overflow: "hidden" }}>
      <div style={{ marginTop: 14, marginLeft: -4 }}>
        <Shot n={3} width={168} />
      </div>
      <div style={{ marginTop: 4, textAlign: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 36, color: COLORS.fg }}>朋友</div>
    </div>
  </>
);

const HERO = { x: 205, y: 855 };
const MOODS: [number, Mood][] = [
  [0, "calm"], [T.send, "plain"], [T.uneven + 20, "worried"], [T.spare + 20, "calm"], [T.cover - 30, "happy"], [T.cover + 40, "wonder"], [T.cover + 90, "sure"], [T.slow + 30, "worried"], [STUCK, "alarmed"],
];

const Story: React.FC<{ f: number; heroOpacity: number }> = ({ f, heroOpacity }) => {
  const spare = f >= T.spare;
  const list = spare ? SPARE : PLAIN;
  const on = shownOf(list, f);
  const stock = spare ? stockOf(list, f) : [];
  const stuck = f >= STUCK;
  const flip = f < T.send ? Math.floor(f < 62 ? f / 15 : 4 + (f - 62) / 3) : 0;
  const late = SPARE[9];
  return (
    <>
      {f < T.send && (
        <div style={{ opacity: 1 - fade(f, T.send - 10, T.send) }}>
          {Array.from({ length: 6 }, (_, i) => (
            <At key={i} x={165 + i * 150} y={620} scale={pop(f, 2 + i * 3)}>
              <Card n={i + 1} hot={flip % 6 === i} />
            </At>
          ))}
          <Words y={735} color={COLORS.muted}>一張一張換</Words>
        </div>
      )}
      {f >= T.send - 36 && (
        <div style={{ opacity: fade(f, T.send - 8, T.send + 4) }}>
          <Friend />
          <Riders list={list} f={f} />
        </div>
      )}
      {spare && (
        <div style={{ position: "absolute", left: 365, top: 720, width: 640, height: 220, boxSizing: "border-box", borderRadius: 26, border: `5px ${f >= DRY ? `solid ${COLORS.accent}` : `dashed ${BRAND.slateLight}`}`, backgroundColor: COLORS.surface, opacity: fade(f, T.spare, T.spare + 10) }}>
          <div style={{ marginTop: 6, textAlign: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 36, color: f >= DRY ? COLORS.accent : COLORS.fg }}>{f >= DRY ? "備用的用完了" : "手邊的備用（緩衝）"}</div>
        </div>
      )}
      {stock.map((p, i) => {
        const moved = on && p.here < on.show ? 1 - fade(f, on.show, on.show + 7) : 0; // one place up after each picture
        const at = lerp({ x: ROAD.to, y: ROAD.y }, { x: SLOT.x + (i + moved) * SLOT.gap, y: SLOT.y }, prog(f, [p.here, p.here + 10]));
        return (
          <At key={p.n} {...at}>
            <Card n={p.n} width={118} />
          </At>
        );
      })}
      <Screen n={f < T.send ? (flip % 6) + 1 : (on ?? shownOf(PLAIN, T.spare) ?? PLAIN[0]).n} stuck={stuck} dim={spare && !on} label>
        {stuck && (
          <At x={SCREEN.w / 2 + 14} y={SCREEN.w * 0.33} scale={pop(f, STUCK)}>
            <Tag text="停住了…" accent size={64} />
          </At>
        )}
        {spare && !on && (
          <At x={SCREEN.w / 2 + 14} y={SCREEN.w * 0.33} scale={pop(f, T.spare + 8)}>
            <Tag text="先等一下" size={56} />
          </At>
        )}
      </Screen>
      {inside(f, T.uneven + 10, T.spare) && (
        <At x={540} y={820} scale={pop(f, T.uneven + 10)}>
          <Tag text="來了才能換下一張" size={44} />
        </At>
      )}
      {inside(f, late.out + TRAVEL, T.slow) && (
        <At x={540} y={1610} scale={pop(f, late.out + TRAVEL)}>
          <Tag text={`${late.n} 號晚到，畫面照樣在動`} size={42} />
        </At>
      )}
      <Hero3D x={f < T.spare ? 860 : HERO.x} y={HERO.y} size={120} beats={MOODS} tricks={[[T.spare + 24, T.cover - 40, "loading"]]} opacity={heroOpacity * (f < T.spare ? 1 - fade(f, T.spare - 8, T.spare) : fade(f, T.spare, T.spare + 8))} />
    </>
  );
};

// ---------------------------------------------------------------------------
// Keep more? What the friend does now, what is kept, what you see
// ---------------------------------------------------------------------------
const PACE = 5;
const Keep: React.FC<{ f: number }> = ({ f }) => {
  const kept = 1 + Math.round(5 * prog(f, [T.more + 25, T.more + 85]));
  const now = 20 + Math.floor((f - T.more) / PACE);
  const talk = f >= T.trade;
  return (
    <>
      <Words x={290} y={490} size={42}>朋友現在</Words>
      <Words x={790} y={490} size={42} color={kept > 3 ? COLORS.accent : COLORS.fg}>你看到的</Words>
      <Screen n={now} x={290} y={650} w={390} />
      <Screen n={now - kept} x={790} y={650} w={390} />
      <div style={{ position: "absolute", left: 80, top: 860, width: 920, height: 220, boxSizing: "border-box", borderRadius: 26, backgroundColor: COLORS.surface, border: `5px dashed ${BRAND.slateLight}` }}>
        <div style={{ marginTop: 6, textAlign: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 36, color: COLORS.fg }}>手邊的備用</div>
      </div>
      {Array.from({ length: kept }, (_, i) => (
        <At key={i} x={165 + i * 150} y={990} scale={pop(f, T.more + 20 + i * 11)}>
          <Card n={now - kept + 1 + i} width={118} />
        </At>
      ))}
      {!talk && (
        <At x={540} y={1190} scale={pop(f, T.more + 85)}>
          <Tag text="備用越多，你慢越多張" accent size={48} />
        </At>
      )}
      {talk && (
        <>
          <At x={290} y={1200} scale={pop(f, T.trade + 10)}><Tag text="週六可以嗎？" size={46} /></At>
          <At x={290} y={1300} scale={pop(f, T.trade + 44)}><Tag text="還是週日？" size={46} /></At>
          <At x={790} y={1300} scale={pop(f, T.trade + 48)}><Tag text="可以！" accent size={46} /></At>
          <At x={290} y={1400} scale={pop(f, T.trade + 76)}><Tag text="…哪一天？" size={46} /></At>
          <Words x={290} y={1120} size={34} color={COLORS.muted}>朋友</Words>
          <Words x={790} y={1120} size={34} color={COLORS.muted}>你</Words>
        </>
      )}
    </>
  );
};

const Movie: React.FC<{ f: number }> = ({ f }) => {
  const t = f - T.movie;
  const played = 0.18 + t / 2600;
  const loaded = 0.24 + 0.4 * prog(t, [14, 56]);
  return (
    <>
      <Words y={490} size={46}>看影片</Words>
      <Screen n={Math.floor(f / 3)} x={540} y={810} w={820} label={false} movie />
      <div style={{ position: "absolute", left: 110, top: 1130, width: 860, height: 22, borderRadius: 11, backgroundColor: COLORS.border, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${loaded * 100}%`, backgroundColor: BRAND.paper, opacity: 0.6 }} />
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${played * 100}%`, backgroundColor: COLORS.accent }} />
      </div>
      <At x={110 + 860 * 0.45} y={1240} scale={pop(t, 50)}>
        <Tag text="淺色這段，就是先留好的" size={46} />
      </At>
    </>
  );
};

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = KEY_POINT.beatAt(frame);
  return (
    <AbsoluteFill>
      {f < T.more && <Story f={f} heroOpacity={KEY_POINT.heroOpacity(frame)} />}
      {f >= T.more && (
        <AbsoluteFill style={{ opacity: 1 - fade(f, T.summary, T.summary + 14) }}>
          {f < T.movie + 8 && <AbsoluteFill style={{ opacity: 1 - fade(f, T.movie - 2, T.movie + 8) }}><Keep f={f} /></AbsoluteFill>}
          {f >= T.movie && <AbsoluteFill style={{ opacity: fade(f, T.movie, T.movie + 10) }}><Movie f={f} /></AbsoluteFill>}
          <Hero3D x={540} y={1560} size={130} beats={[[KEY_POINT.on(T.more), "wonder"], [KEY_POINT.on(T.more + 80), "worried"], [KEY_POINT.on(T.trade + 48), "alarmed"], [KEY_POINT.on(T.movie + 6), "happy"]]} />
        </AbsoluteFill>
      )}
      {f >= T.summary && <SummaryList frame={f - T.summary} title="畫面為什麼停住？" rows={SUMMARY} until={LEN.stage - BLOCKS_CUT - KEY_POINT.on(T.summary)} />}
      <KeyPoint hold={KEY_POINT} text={"停住，是因為\n手邊的「用完了」"} act="look" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { title: "影片是「一張接一張」", detail: "每一刻都要有下一張可以換" },
  { title: "手邊會「留幾張備用」", detail: "這叫緩衝，用來撐過忽快忽慢" },
  { title: "慢得比備用久，就「停住」", detail: "沒有下一張，只好停在最後一張" },
  { title: "留多少，看「等不等得起」", detail: "視訊只留一點，看影片能留好幾秒" },
];

// ---------------------------------------------------------------------------
// Hook: the friend is about to say something, and the picture stops
// ---------------------------------------------------------------------------
const STOP = 62;
const Hook: React.FC = () => {
  const f = Math.max(0, useCurrentFrame() - LENS_IN);
  const stuck = f >= STOP;
  return (
    <Scene duration={LEN.hook + XFADE}>
      <Screen n={Math.floor(Math.min(f, STOP) / 2.5) + 3} x={540} y={790} w={780} stuck={stuck} label={false}>
        <At x={405} y={260} scale={stuck ? pop(f, STOP + 6) : 0}>
          <Tag text="停住了…" accent size={68} />
        </At>
      </Screen>
      <Hero3D x={540} y={1310} size={160} beats={[[0, "happy"], [LENS_IN + STOP + 4, "alarmed"], [LENS_IN + 112, "wonder"]]} />
      <At x={540} y={1500} scale={pop(f, 118)}>
        <Tag text="才半秒，也會停？" size={50} />
      </At>
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const stageAt = (t: number) => S0 + Math.round(KEY_POINT.on(t));
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.hook, point: S0 + KEY_POINT.at, build: AT.build, end: AT.end }),
  { file: "alert.wav", at: H0 + STOP, volume: 0.35 },
  { file: "pop.wav", at: H0 + 118, volume: 0.4 },
  { file: "click.wav", at: stageAt(62), volume: 0.35 },
  { file: "pop.wav", at: stageAt(T.uneven + 10), volume: 0.4 },
  { file: "click.wav", at: stageAt(T.spare + 8), volume: 0.4 },
  { file: "confirm.wav", at: stageAt(SPARE[0].show), volume: 0.4 },
  { file: "pop.wav", at: stageAt(SPARE[9].out + TRAVEL), volume: 0.4 },
  { file: "alert.wav", at: stageAt(T.slow + 6), volume: 0.3 },
  { file: "alert.wav", at: stageAt(STUCK), volume: 0.4 },
  { file: "click.wav", at: stageAt(T.more + 25), volume: 0.4 },
  { file: "pop.wav", at: stageAt(T.more + 85), volume: 0.4 },
  { file: "pop.wav", at: stageAt(T.trade + 10), volume: 0.35 },
  { file: "pop.wav", at: stageAt(T.trade + 48), volume: 0.35 },
  { file: "pop.wav", at: stageAt(T.trade + 76), volume: 0.35 },
  { file: "confirm.wav", at: stageAt(T.movie + 50), volume: 0.4 },
  { file: "success.wav", at: stageAt(T.summary + 10), volume: 0.4 },
  ...REPLAY.sfx.map((s) => ({ ...s, at: B0 + s.at })),
];

export const FreezeShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.slow, build: AT.build, end: AT.end }}
    captions={CAPTIONS}
    music="freeze-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.hook} build={AT.build} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={14} title={"網路只慢半秒\n畫面為什麼「停住」？"} />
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
        title="停住，是備用的用完了"
        titleSize={76}
        subtitle="家人一上傳檔案，開網頁為什麼也變慢？"
        chips={["一張接一張", "留幾張備用", "用完就停"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
