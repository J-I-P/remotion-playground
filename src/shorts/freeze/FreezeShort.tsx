// "網路一不穩，視訊為什麼慢半拍？" — Ask why #14, a story Short about the buffer.
// A call is pictures shown one after another. The hero (the viewer's own computer)
// holds a few back on purpose, so a picture that comes late is not noticed.
// Opener (the result first: part of the delay is on purpose) → Ask why (pictures, the road is uneven) → Pin it down (he holds some back; he looks
// at how late they come to decide how many; a rough road means a longer wait; when
// the whole road stops, he does not play what was missed but jumps to now, and
// then lets go of the extra ones slowly) → end card.
// All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see the PR):
// - slowed down a lot: a call changes about 30 pictures a second.
// - "as many as the latest one was late" stands for a statistical estimate of how
//   much the delay varies.
// - one packet is one picture. A real picture is often cut into several.
// - no sound. The computer keeps a buffer for sound as well, and can stretch it.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { fade, inside, lerp, pop, prog, timeline } from "../../story/anim";
import type { Caption } from "../../story/Captions";
import { SummaryList, Tag } from "../../story/cards";
import { At } from "../../story/cast";
import { EndCard } from "../../story/EndCard";
import { BLOCKS_CUT, HeroCuts, heroSounds, holdFor, KeyPoint, LENS_IN } from "../../story/hero3d/episode";
import { Hero3D } from "../../story/hero3d/Hero3D";
import type { Mood } from "../../story/hero3d/model";
import { HERO_OPENER_FRAMES, HeroOpener } from "../../story/hero3d/opener";
import { NUMBER_DROP, OpenerNumber } from "../../story/hero3d/OpenerNumber";
import { type Sfx, StoryShort } from "../../story/StoryShort";
import { Scene } from "../parts";
import { Shot } from "./shot";

// Beats inside the stage (frames from the start of the stage scene).
const T = {
  uneven: 110, // some quick, some slow
  hold: 225, // keep a few back on purpose
  how: 350, // how many? look at how late they come
  grow: 480, // a rougher road, more of them
  late: 600, // so you see everything later
  stall: 735, // the whole road stops
  skip: 850, // it opens again: jump to now
  ease: 985, // and let go of the extra ones slowly
  summary: 1115,
};
const KEY_POINT = holdFor(T.late);
const LEN = {
  intro: HERO_OPENER_FRAMES,
  hook: 215 + LENS_IN,
  stage: T.summary + KEY_POINT.len + 235,
  end: 180,
};
const { at: AT, total } = timeline(["intro", "hook", "stage", "end"] as const, LEN);
export const FREEZE_FRAMES = total;
const XFADE = 10;

// ---------------------------------------------------------------------------
// Captions
// ---------------------------------------------------------------------------
const H0 = AT.hook + LENS_IN;
const S0 = AT.stage;
const ASK = "// Ask why";
const PIN = "// Pin it down";
const cap = (base: number) => (from: number, to: number, label: string, text: string): Caption => ({ from: base + from, to: base + to, label, text });
const hk = cap(H0);
const st = (from: number, to: number, label: string, text: string) => cap(S0)(KEY_POINT.on(from), KEY_POINT.until(to), label, text);
const CAPTIONS: Caption[] = [
  hk(0, 105, ASK, "網路不太穩的時候\n視訊講話老是「搶話」"),
  hk(105, 215, ASK, "你看到的朋友\n為什麼總是「慢半拍」？"),
  st(0, T.uneven, ASK, "視訊是一張張圖\n從朋友那邊「送過來」"),
  st(T.uneven, T.hold, ASK, "路上忽快忽慢\n來一張換一張，會「一頓一頓」"),
  st(T.hold, T.how, PIN, "所以圖到了，電腦不急著放\n「故意」先扣著幾張"),
  st(T.how, T.grow, PIN, "要扣幾張？\n看最近的圖「晚到多少」"),
  st(T.grow, T.late, PIN, "路越亂，晚到越多\n它就「扣越多」"),
  st(T.late, T.stall, PIN, "扣越多，你看到的就越晚\n「慢半拍」有一部分是這樣來的"),
  st(T.stall, T.skip, PIN, "萬一整條路都停住\n扣著的用完，畫面就「不動」"),
  st(T.skip, T.ease, PIN, "路通了，漏掉的一次到齊\n它不補播，直接「跳到現在」"),
  st(T.ease, T.summary, PIN, "怕路又停，它先「多扣一點」\n順了，再慢慢放掉"),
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
const PLAIN = run({ start: -36, end: T.hold, first: 1, keep: 0, late: (i, out) => (out > T.uneven - 40 ? BUMPY[i % 12] : 0) });
const HOLD = run({ start: T.hold - 36, end: T.how, first: 15, keep: 2, late: (i) => (i === 3 ? 26 : 0) });
// The road stops: nothing arrives from STOPPED until OPEN, then all of it at once.
const STOPPED = T.stall + 14;
const OPEN = T.skip + 18;
const JUMP = OPEN + 26;
const EXTRA = 3; // held back after the stop, 1 before it
const STALL = (() => {
  const list = run({ start: T.stall - 100, end: T.summary, first: 41, keep: 1, late: () => 0 });
  const held = list.filter((p) => p.here >= STOPPED && p.here < OPEN);
  held.forEach((p, i) => Object.assign(p, { here: OPEN + i * 3, wait: 99 }));
  const next = list.indexOf(held[held.length - 1]) - EXTRA + 1; // the oldest one still worth showing
  let show = JUMP;
  list.forEach((p, i) => {
    if (held.includes(p) && i < next) p.show = Infinity; // out of date, never shown
    if (i >= next) {
      p.show = Math.max(show, p.here);
      show = p.show + (show > T.ease + 20 && p.show - p.here > EVERY ? EVERY - 5 : EVERY); // catch up a little each time
    }
  });
  return list;
})();
const MISSED = STALL.filter((p) => p.show === Infinity);
type Ride = (typeof PLAIN)[number];
const shownOf = (list: Ride[], f: number) => list.filter((p) => p.show <= f).pop();
const stockOf = (list: Ride[], f: number) => list.filter((p) => p.here <= f && p.show > f && p.show !== Infinity);
const STUCK = Math.max(...STALL.filter((p) => p.show < STOPPED + 60).map((p) => p.show)) + EVERY;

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
  [0, "calm"], [T.uneven + 20, "worried"], [T.hold + 20, "calm"], [T.hold + 80, "happy"], [T.stall, "plain"], [STUCK, "alarmed"], [T.skip + 10, "wonder"], [JUMP, "happy"], [T.ease + 8, "plain"], [T.ease + 80, "calm"],
];

// The road, what is held back and the screen
const Road: React.FC<{ f: number; list: Ride[] }> = ({ f, list }) => {
  const tray = f >= T.hold;
  const on = shownOf(list, f);
  const stock = tray ? stockOf(list, f) : [];
  const stuck = f >= STUCK && f < JUMP;
  const bump = HOLD[3];
  return (
    <>
      <Friend />
      <Riders list={list} f={f} />
      {tray && (
        <div style={{ position: "absolute", left: 365, top: 720, width: 640, height: 220, boxSizing: "border-box", borderRadius: 26, border: `5px ${stuck ? `solid ${COLORS.accent}` : `dashed ${BRAND.slateLight}`}`, backgroundColor: COLORS.surface, opacity: fade(f, T.hold, T.hold + 10) }}>
          <div style={{ marginTop: 6, textAlign: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 36, color: stuck ? COLORS.accent : COLORS.fg }}>{stuck && f < OPEN ? "扣著的用完了" : "先扣著（緩衝）"}</div>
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
      <Screen n={(on ?? shownOf(PLAIN, T.hold) ?? PLAIN[0]).n} stuck={stuck} dim={!on}>
        {stuck && (
          <At x={SCREEN.w / 2 + 14} y={SCREEN.w * 0.33} scale={pop(f, STUCK)}>
            <Tag text="停住了…" accent size={64} />
          </At>
        )}
        {inside(f, JUMP, T.ease) && (
          <At x={SCREEN.w / 2 + 14} y={SCREEN.w * 0.52} scale={pop(f, JUMP + 4)}>
            <Tag text="跳到現在" accent size={56} />
          </At>
        )}
        {f < T.how && f >= T.hold && !on && (
          <At x={SCREEN.w / 2 + 14} y={SCREEN.w * 0.33} scale={pop(f, T.hold + 8)}>
            <Tag text="等一下再放" size={56} />
          </At>
        )}
      </Screen>
      {/* the ones that came too late drop away */}
      {MISSED.map((p, i) => {
        const t = f - p.here;
        if (t < 0 || t > 62) return null;
        const y = 1020 + 800 * prog(t, [34 + i * 3, 60]) ** 2;
        return (
          <At key={p.n} x={430 + i * 150} y={y} scale={pop(t, 0)}>
            <div style={{ opacity: 0.6 * (1 - fade(t, 50, 62)) }}><Card n={p.n} width={112} /></div>
          </At>
        );
      })}
      {inside(f, OPEN + 8, OPEN + 48) && (
        <At x={910} y={1020} scale={pop(f, OPEN + 8)}>
          <Tag text="過期了" size={40} />
        </At>
      )}
      {inside(f, JUMP + 14, T.ease) && (
        <At x={540} y={1610} scale={pop(f, JUMP + 14)}>
          <Tag text="補播的話，會一直比現在慢" size={42} />
        </At>
      )}
      {f >= T.ease + 18 && f < T.summary && (
        <At x={540} y={1610} scale={pop(f, T.ease + 18)}>
          <Tag text="多扣的，一點一點放掉" size={42} />
        </At>
      )}
      {inside(f, T.uneven + 10, T.hold) && (
        <At x={540} y={820} scale={pop(f, T.uneven + 10)}>
          <Tag text="來了才能換下一張" size={44} />
        </At>
      )}
      {inside(f, bump.out + TRAVEL, T.how) && (
        <At x={540} y={1610} scale={pop(f, bump.out + TRAVEL)}>
          <Tag text={`${bump.n} 號晚到，也接得上`} size={42} />
        </At>
      )}
    </>
  );
};

// ---------------------------------------------------------------------------
// How many? One bar for each of the last pictures: how late it came
// ---------------------------------------------------------------------------
const LATE = [0.5, 1.2, 0.4, 1.9, 0.8, 1.4, 0.6, 1.7, 1.1, 0.7, 3.1, 1.6, 4.2, 2.4, 4.9, 1.9, 3.6, 4.7, 2.2, 4.4, 3.3];
const SEEN = 8;
const UNIT = 62; // pixels per picture of lateness
const BASE = 850;
const Gauge: React.FC<{ f: number }> = ({ f }) => {
  const t = f - T.how;
  const rough = f - T.grow;
  // 8 bars rise at first, then new ones come in from the right
  const at = SEEN - 1 + (rough < 0 ? 2 * prog(t, [70, 125]) : 2 + 11 * prog(rough, [0, 92]));
  const worst = Math.max(...LATE.filter((_, i) => i > at - SEEN && i <= at)) * prog(t, [14, 40]);
  const kept = Math.max(1, Math.ceil(worst));
  return (
    <>
      <Words y={468} size={36} color={COLORS.muted}>一根是一張圖，越高越晚到</Words>
      <div style={{ position: "absolute", left: 110, top: 480, width: 860, height: BASE - 480, overflow: "hidden" }}>
        {LATE.map((v, i) => {
          const x = 60 + (i - (at - SEEN + 1)) * 105;
          if (x < -90 || x > 870) return null;
          const h = v * UNIT * prog(t, [6 + Math.min(i, 8) * 3, 26 + Math.min(i, 8) * 3]);
          return <div key={i} style={{ position: "absolute", left: x - 32, bottom: 0, width: 64, height: h, borderRadius: "12px 12px 0 0", backgroundColor: v > worst - 0.01 ? COLORS.accent : BRAND.slateLight }} />;
        })}
      </div>
      <div style={{ position: "absolute", left: 110, top: BASE, width: 860, height: 6, backgroundColor: COLORS.border }} />
      <div style={{ position: "absolute", left: 110, top: BASE - worst * UNIT - 4, width: 860, borderTop: `6px dashed ${COLORS.accent}`, opacity: fade(t, 30, 42) }} />
      <div style={{ position: "absolute", left: 80, top: 930, width: 920, height: 220, boxSizing: "border-box", borderRadius: 26, backgroundColor: COLORS.surface, border: `5px dashed ${BRAND.slateLight}` }}>
        <div style={{ marginTop: 6, textAlign: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 36, color: COLORS.fg }}>先扣著</div>
      </div>
      {t > 44 && Array.from({ length: kept }, (_, i) => (
        <At key={i} x={210 + i * 165} y={1060} scale={pop(t, 48 + i * 9)}>
          <Card n={i + 31} width={128} />
        </At>
      ))}
      <At x={540} y={1240} scale={pop(t, 66)}>
        <Tag text={rough < 0 ? "最久晚 2 張，就扣 2 張" : "晚到越久，扣得越多"} accent size={48} />
      </At>
    </>
  );
};

// ---------------------------------------------------------------------------
// What the friend does now, what is held back, what you see
// ---------------------------------------------------------------------------
const PACE = 5;
const KEPT = 5;
const Behind: React.FC<{ f: number }> = ({ f }) => {
  const now = 50 + Math.floor((f - T.late) / PACE);
  return (
    <>
      <Words x={290} y={472} size={42}>朋友現在</Words>
      <Words x={790} y={472} size={42} color={COLORS.accent}>你看到的</Words>
      <Screen n={now} x={290} y={650} w={390} />
      <Screen n={now - KEPT} x={790} y={650} w={390} />
      <div style={{ position: "absolute", left: 80, top: 860, width: 920, height: 220, boxSizing: "border-box", borderRadius: 26, backgroundColor: COLORS.surface, border: `5px dashed ${BRAND.slateLight}` }}>
        <div style={{ marginTop: 6, textAlign: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 36, color: COLORS.fg }}>模擬實測：路一亂，多扣到約 0.3 秒</div>
      </div>
      {Array.from({ length: KEPT }, (_, i) => (
        <At key={i} x={210 + i * 165} y={990}>
          <Card n={now - KEPT + 1 + i} width={128} />
        </At>
      ))}
      <At x={290} y={1200} scale={pop(f, T.late + 14)}><Tag text="週六可以嗎？" size={46} /></At>
      <At x={290} y={1300} scale={pop(f, T.late + 50)}><Tag text="還是週日？" size={46} /></At>
      <At x={790} y={1300} scale={pop(f, T.late + 54)}><Tag text="可以！" accent size={46} /></At>
      <At x={290} y={1400} scale={pop(f, T.late + 84)}><Tag text="…哪一天？" size={46} /></At>
      <Words x={290} y={1120} size={34} color={COLORS.muted}>朋友</Words>
      <Words x={790} y={1120} size={34} color={COLORS.muted}>你</Words>
    </>
  );
};

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = KEY_POINT.beatAt(frame);
  const on = KEY_POINT.on;
  const part = (from: number, to: number, el: React.ReactNode) =>
    f >= from && f < to + 8 && <AbsoluteFill style={{ opacity: (from ? fade(f, from, from + 8) : 1) * (1 - fade(f, to, to + 8)) }}>{el}</AbsoluteFill>;
  const road = f < T.how || f >= T.stall;
  return (
    <AbsoluteFill>
      {part(0, T.how, <Road f={f} list={f < T.hold ? PLAIN : HOLD} />)}
      {part(T.how, T.late, <Gauge f={f} />)}
      {part(T.late, T.stall, <Behind f={f} />)}
      {part(T.stall, T.summary, <Road f={f} list={STALL} />)}
      {f < T.summary + 8 &&
        (road ? (
          <Hero3D x={f < T.hold ? 860 : HERO.x} y={HERO.y} size={120} beats={MOODS.map(([t, m]) => [on(t), m])} opacity={(1 - fade(f, T.summary, T.summary + 8)) * (f < T.hold ? 1 - fade(f, T.hold - 8, T.hold) : fade(f, T.hold, T.hold + 8))} />
        ) : (
          <Hero3D x={540} y={1560} size={130} opacity={KEY_POINT.heroOpacity(frame)} beats={[[T.how, "wonder"], [T.how + 66, "sure"], [T.grow + 30, "worried"], [on(T.late), "plain"], [on(T.late + 54), "alarmed"]]} />
        ))}
      {f >= T.summary && <SummaryList frame={f - T.summary} title="為什麼慢半拍？" rows={SUMMARY} until={LEN.stage - BLOCKS_CUT - on(T.summary)} />}
      {f >= T.summary && (
        <div style={{ position: "absolute", top: 1345, left: 90, right: 90, fontFamily: FONTS.body, fontSize: 34, lineHeight: 1.5, color: BRAND.slateLight, opacity: fade(f, T.summary + 86, T.summary + 98) }}>0.3 秒是在同一台電腦上模擬的結果。慢半拍的另一部分，是資料在路上花的時間。</div>
      )}
      <KeyPoint hold={KEY_POINT} text={"路越亂，它越「故意」\n讓你晚一點看到"} act="look" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { title: "電腦會「故意扣著」幾張", detail: "這叫緩衝，用來撐過忽快忽慢" },
  { title: "路越亂，「扣越多」", detail: "看最近的圖晚到多少，一直在調" },
  { title: "停住之後，「跳到現在」", detail: "漏掉的不補播，不然會一直落後" },
  { title: "每家軟體不太一樣", detail: "片中是瀏覽器的做法，只看畫面" },
];

// ---------------------------------------------------------------------------
// Hook: two people keep talking at the same time
// ---------------------------------------------------------------------------
const Hook: React.FC = () => {
  const f = Math.max(0, useCurrentFrame() - LENS_IN);
  return (
    <Scene duration={LEN.hook + XFADE}>
      <Screen n={Math.floor(f / 2.5) + 3} x={540} y={770} w={760} label={false}>
        <At x={180} y={60} scale={pop(f, 14)}><Tag text="週六可以嗎？" size={50} /></At>
        <At x={160} y={160} scale={pop(f, 58)}><Tag text="還是週日？" size={50} /></At>
      </Screen>
      <At x={760} y={1190} scale={pop(f, 61)}><Tag text="可以！" accent size={56} /></At>
      <Hero3D x={540} y={1370} size={160} beats={[[0, "happy"], [LENS_IN + 66, "alarmed"], [LENS_IN + 112, "wonder"]]} />
      <At x={540} y={1560} scale={pop(f, 118)}>
        <Tag text="只是網路慢嗎？" size={50} />
      </At>
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const stageAt = (t: number) => S0 + Math.round(KEY_POINT.on(t));
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.hook, point: S0 + KEY_POINT.at, blocks: AT.end, end: AT.end }),
  { file: "alert.wav", at: NUMBER_DROP + 4, volume: 0.35 },
  { file: "pop.wav", at: H0 + 14, volume: 0.35 },
  { file: "pop.wav", at: H0 + 58, volume: 0.35 },
  { file: "alert.wav", at: H0 + 64, volume: 0.3 },
  { file: "pop.wav", at: H0 + 118, volume: 0.4 },
  { file: "pop.wav", at: stageAt(T.uneven + 10), volume: 0.4 },
  { file: "click.wav", at: stageAt(T.hold + 8), volume: 0.4 },
  { file: "confirm.wav", at: stageAt(HOLD[0].show), volume: 0.4 },
  { file: "click.wav", at: stageAt(T.how + 34), volume: 0.4 },
  { file: "pop.wav", at: stageAt(T.how + 66), volume: 0.4 },
  { file: "alert.wav", at: stageAt(T.grow + 24), volume: 0.3 },
  { file: "pop.wav", at: stageAt(T.late + 14), volume: 0.35 },
  { file: "pop.wav", at: stageAt(T.late + 50), volume: 0.35 },
  { file: "pop.wav", at: stageAt(T.late + 84), volume: 0.35 },
  { file: "alert.wav", at: stageAt(STUCK), volume: 0.4 },
  { file: "click.wav", at: stageAt(OPEN), volume: 0.45 },
  { file: "success.wav", at: stageAt(JUMP), volume: 0.4 },
  { file: "pop.wav", at: stageAt(T.ease + 18), volume: 0.4 },
  { file: "success.wav", at: stageAt(T.summary + 10), volume: 0.4 },
];

export const FreezeShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.hold, end: AT.end }}
    captions={CAPTIONS}
    music="freeze-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.hook} blocks={AT.end} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={14} title={"視訊老是慢半拍\n有一部分是「電腦故意的」"} />
      <OpenerNumber from={0} to={0.3} digits={1} unit="秒" what="路一亂，大約多扣" note="模擬結果" />
    </Sequence>
    <Sequence from={AT.hook} durationInFrames={LEN.hook + XFADE}>
      <Hook />
    </Sequence>
    <Sequence from={AT.stage} durationInFrames={LEN.stage}>
      <Scene duration={LEN.stage} fadeOut={false}>
        <Stage />
      </Scene>
    </Sequence>
    <Sequence from={AT.end}>
      <EndCard
        duration={LEN.end}
        title="慢半拍，有一部分是故意的"
        titleSize={70}
        subtitle="家人一上傳檔案，開網頁為什麼也變慢？"
        chips={["看晚到多少", "先扣幾張", "跳回現在"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
