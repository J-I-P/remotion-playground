// "一張圖卡住，為什麼其他圖也要跟著等？" — Ask why #12, a story Short about
// head-of-line blocking. A site sends three photos, cut into boxes, to the hero
// (the viewer's own computer). One box falls off the road.
// Ask why (all boxes share one numbered queue, so everything behind it waits) →
// Pin it down (one queue per photo) → Build it (six photos over a real QUIC
// connection, both ways) → end card. All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see the PR):
// - three photos, three boxes each, taking strict turns. A real page mixes far more.
// - "one queue" is HTTP/2 over TCP (RFC 9114 section 1.1). HTTP/1.1 opened several
//   TCP connections instead, each with a queue of its own.
// - one box carries one photo's data. A real packet can hold data from several
//   streams, and then losing it holds all of those (RFC 9000 section 13).
// - the belts are three queues on one road: a loss still slows the whole connection.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { fade, inside, kf, pop, prog, timeline } from "../../story/anim";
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
import { Photo, Strips } from "./photos";
import { REPLAY, Replay } from "./Replay";

// ---------------------------------------------------------------------------
// Timing
// ---------------------------------------------------------------------------
const T = {
  lost: 125, // box 5 falls
  wait: 235, // everything behind it is here, and waits
  again: 345, // box 5 is sent again
  pin: 540, // one belt per photo
  lost2: 665, // the same box falls
  solve: 800, // the other two photos are done
  name: 960, // what each way is called
  road: 1090, // what this does not fix
  summary: 1210,
};
const KEY_POINT = holdFor(T.name);
const LEN = {
  intro: HERO_OPENER_FRAMES,
  hook: 215 + LENS_IN,
  stage: T.summary + KEY_POINT.len + 235,
  build: REPLAY.len,
  end: 180,
};
const { at: AT, total } = timeline(["intro", "hook", "stage", "build", "end"] as const, LEN);
export const QUEUE_FRAMES = total;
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
  hk(0, 105, ASK, "網頁開到一半\n三張圖一起「卡住」"),
  hk(105, 215, ASK, "其實只有一張「少一塊」\n其他兩張為什麼也在等？"),
  st(0, T.lost, ASK, "每張圖都切成好幾箱\n共用「一條」輸送帶"),
  st(T.lost, T.wait, ASK, "第 5 箱\n在路上「掉了」"),
  st(T.wait, T.again, ASK, "後面的箱子都到了\n但得照號碼拆，「只能等」"),
  st(T.again, T.pin, ASK, "等第 5 箱重寄到了\n後面的才能「接著拆」"),
  st(T.pin, T.lost2, PIN, "換個做法\n每張圖「各排一條」"),
  st(T.lost2, T.solve, PIN, "同一箱又掉了\n但只擋住「自己那條」"),
  st(T.solve, T.name, PIN, "另外兩張圖\n不用等，「先看到了」"),
  st(T.name, T.road, PIN, "新的做法叫「HTTP/3」\n底下靠 QUIC 分開排"),
  st(T.road, T.summary, PIN, "但走的還是同一條路\n路塞住，「全部都會慢」"),
  ...REPLAY.captions.map((c) => ({ ...c, from: B0 + c.from, to: B0 + c.to })),
];

// ---------------------------------------------------------------------------
// Boxes: 9 of them, the photos take turns. Box 5 is the middle of the cup.
// ---------------------------------------------------------------------------
const PHOTOS = [0, 1, 2];
const BOXES = Array.from({ length: 9 }, (_, i) => ({ i, photo: i % 3, strip: Math.floor(i / 3) }));
const LOST = 4;
const TRAVEL = 60;
const FALL = 26;
const GATE = 760; // where boxes stop until they may be opened
const ROAD = { from: 250, y: 690 };
const HERO = { x: 925, y: 700 };
const LANE = [540, 690, 840]; // one belt per photo

const OUT1 = BOXES.map(({ i }) => 30 + i * 18);
const RESEND1 = T.again + 62;
const BACK1 = RESEND1 + TRAVEL; // box 5 is here, the rest follows
const OPEN1 = BOXES.map(({ i }) => (i < LOST ? OUT1[i] + TRAVEL : BACK1 + (i - LOST) * 9));

const OUT2 = BOXES.map(({ i }) => T.pin + 34 + i * 18);
const RESEND2 = T.solve + 40;
const BACK2 = RESEND2 + TRAVEL;
const OPEN2 = BOXES.map(({ i, photo, strip }) => (photo === 1 && strip >= 1 ? BACK2 + (strip - 1) * 9 : OUT2[i] + TRAVEL));

const Box: React.FC<{ photo: number; n: number; hot?: boolean }> = ({ photo, n, hot = false }) => (
  <div style={{ width: 92, height: 106, borderRadius: 12, overflow: "hidden", backgroundColor: BRAND.paper, border: `5px solid ${hot ? COLORS.accent : BRAND.paper}`, boxSizing: "border-box", boxShadow: "0 6px 16px rgba(0,0,0,0.35)" }}>
    <Photo k={photo} width={82} />
    <div style={{ textAlign: "center", fontFamily: FONTS.mono, fontWeight: 700, fontSize: 34, lineHeight: "36px", color: BRAND.navy }}>{n}</div>
  </div>
);

// One box from the site to the gate. It opens at `open`; `place` is how many
// boxes stand in front of it at the gate while it waits.
const Rider: React.FC<{ f: number; out: number; open: number; y: number; stop: number; falls?: boolean; again?: number; children: React.ReactNode }> = ({ f, out, open, y, stop, falls = false, again = 0, children }) => {
  const half = out + TRAVEL / 2;
  if (falls && inside(f, out, half + FALL)) {
    const down = fade(f, half, half + FALL);
    return (
      <div style={{ position: "absolute", left: ROAD.from + (GATE - ROAD.from) * fade(f, out, out + TRAVEL), top: y + 230 * down * down, transform: `translate(-50%, -50%) rotate(${40 * down}deg) scale(${pop(f, out)})`, opacity: 1 - fade(down, 0.6, 1) }}>
        {children}
      </div>
    );
  }
  const start = falls ? again : out;
  if (f < start || f >= open + 8) return null;
  const x = Math.min(stop, ROAD.from + (GATE - ROAD.from) * fade(f, start, start + TRAVEL)) + (GATE - stop + 90) * fade(f, open, open + 8);
  // sent again: it goes over the ones already waiting
  const over = falls ? kf(f, [[start + 10, 0], [start + 24, -118], [start + TRAVEL - 6, -118], [start + TRAVEL, 0]]) : 0;
  return (
    <At x={x} y={y + over} scale={pop(f, start) * (1 - 0.5 * fade(f, open, open + 8))} opacity={1 - fade(f, open + 2, open + 8)}>
      {children}
    </At>
  );
};

const Belt: React.FC<{ y: number; opacity?: number }> = ({ y, opacity = 1 }) => (
  <div style={{ position: "absolute", left: 230, top: y + 56, width: GATE - 170, height: 12, borderRadius: 6, backgroundColor: COLORS.border, opacity }} />
);

const Site: React.FC<{ own: boolean }> = ({ own }) => (
  <div style={{ position: "absolute", left: 40, top: own ? 480 : 610, width: 170, height: own ? 430 : 160, boxSizing: "border-box", borderRadius: 22, backgroundColor: COLORS.surface, border: `5px solid ${BRAND.slateLight}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 44, color: COLORS.fg }}>
    網站
  </div>
);

// The page on the hero's screen: three photos, three strips each.
const Page: React.FC<{ f: number; open: number[]; waits: (photo: number) => boolean; top?: number }> = ({ f, open, waits, top = 1080 }) => (
  <>
    <div style={{ position: "absolute", left: 90, top: top - 58, fontFamily: FONTS.body, fontWeight: 700, fontSize: 36, color: COLORS.muted }}>你看到的網頁</div>
    <div style={{ position: "absolute", left: 80, top, width: 920, height: 300, boxSizing: "border-box", borderRadius: 26, backgroundColor: COLORS.surface, border: `4px solid ${BRAND.slateLight}` }} />
    {PHOTOS.map((k) => {
      const mine = BOXES.filter((b) => b.photo === k).map((b) => open[b.i]);
      const done = Math.max(...mine) + 8;
      const stuck = waits(k);
      return (
        <React.Fragment key={k}>
          <div style={{ position: "absolute", left: 106 + k * 294, top: top + 44, borderRadius: 12, overflow: "hidden", outline: stuck ? `6px solid ${COLORS.accent}` : "none" }}>
            <Strips k={k} width={280} have={mine.map((o) => fade(f, o + 4, o + 10))} />
          </div>
          {stuck && (
            <At x={246 + k * 294} y={top + 268}>
              <Tag text="等…" accent size={40} />
            </At>
          )}
          {f >= done && (
            <At x={246 + k * 294} y={top + 268} scale={pop(f, done)}>
              <Tag text="看到了" size={36} />
            </At>
          )}
        </React.Fragment>
      );
    })}
  </>
);

// ---------------------------------------------------------------------------
// Hook: the page is stuck with all three photos half done
// ---------------------------------------------------------------------------
const Hook: React.FC = () => {
  const f = Math.max(0, useCurrentFrame() - LENS_IN);
  const have = [[1, 0, 0], [1, 0, 0], [1, 0, 0]];
  return (
    <Scene duration={LEN.hook + XFADE}>
      <div style={{ position: "absolute", left: 80, top: 520, width: 920, height: 560, boxSizing: "border-box", borderRadius: 34, backgroundColor: COLORS.surface, border: `5px solid ${BRAND.slateLight}` }}>
        <div style={{ position: "absolute", left: 36, top: 34, width: 520, height: 34, borderRadius: 17, backgroundColor: COLORS.border }} />
        <div style={{ position: "absolute", left: 36, top: 92, width: 700, height: 22, borderRadius: 11, backgroundColor: COLORS.border }} />
        <div style={{ position: "absolute", left: 36, top: 456, width: 620, height: 22, borderRadius: 11, backgroundColor: COLORS.border }} />
      </div>
      {PHOTOS.map((k) => {
        const guilty = k === 1 && f >= 112;
        return (
          <React.Fragment key={k}>
            <div style={{ position: "absolute", left: 114 + k * 288, top: 670, borderRadius: 14, overflow: "hidden", outline: guilty ? `8px solid ${COLORS.accent}` : "none" }}>
              <Strips k={k} width={274} have={have[k]} />
            </div>
            <At x={251 + k * 288} y={918} scale={k === 1 ? pop(f, f < 112 ? 40 : 112) : pop(f, 34 + k * 6)}>
              <Tag text={guilty ? "少一塊" : f >= 112 ? "也在等？" : "等…"} accent={guilty} size={40} />
            </At>
          </React.Fragment>
        );
      })}
      <Hero3D x={540} y={1360} size={160} beats={[[0, "calm"], [LENS_IN + 40, "worried"], [LENS_IN + 112, "wonder"]]} tricks={[[LENS_IN + 46, LENS_IN + 104, "loading"]]} />
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// The stage
// ---------------------------------------------------------------------------
const Shared: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ opacity: 1 - fade(f, T.pin - 10, T.pin) }}>
    <Belt y={ROAD.y} />
    {BOXES.map(({ i, photo }) => (
      <Rider key={i} f={f} out={OUT1[i]} open={OPEN1[i]} y={ROAD.y} falls={i === LOST} again={RESEND1} stop={i > LOST ? GATE - (i - LOST) * 100 : GATE}>
        <Box photo={photo} n={i + 1} hot={i === LOST} />
      </Rider>
    ))}
    {inside(f, OUT1[LOST] + TRAVEL + 4, BACK1) && (
      <At x={GATE} y={ROAD.y - 2} scale={pop(f, OUT1[LOST] + TRAVEL + 4)}>
        <div style={{ width: 92, height: 106, boxSizing: "border-box", borderRadius: 12, border: `5px dashed ${COLORS.accent}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTS.mono, fontWeight: 700, fontSize: 50, color: COLORS.accent }}>5</div>
      </At>
    )}
    {inside(f, T.again + 10, RESEND1) && (
      <At x={GATE - 60 - 430 * prog(f, [T.again + 14, RESEND1 - 4])} y={ROAD.y - 130} scale={pop(f, T.again + 10)}>
        <Tag text="第 5 箱沒到" size={36} />
      </At>
    )}
    <Page f={f} open={OPEN1} waits={(k) => f >= T.wait - 20 && f < Math.max(...BOXES.filter((b) => b.photo === k).map((b) => OPEN1[b.i]))} />
  </AbsoluteFill>
);

const Own: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ opacity: fade(f, T.pin, T.pin + 10) }}>
    {LANE.map((y, k) => (
      <Belt key={k} y={y} opacity={fade(f, T.pin + 4 + k * 6, T.pin + 14 + k * 6)} />
    ))}
    {BOXES.map(({ i, photo, strip }) => (
      <Rider key={i} f={f} out={OUT2[i]} open={OPEN2[i]} y={LANE[photo]} falls={i === LOST} again={RESEND2} stop={photo === 1 && strip === 2 ? GATE - 100 : GATE}>
        <Box photo={photo} n={strip + 1} hot={i === LOST} />
      </Rider>
    ))}
    {inside(f, OUT2[LOST] + TRAVEL + 4, BACK2) && (
      <At x={GATE} y={LANE[1] - 2} scale={pop(f, OUT2[LOST] + TRAVEL + 4)}>
        <div style={{ width: 92, height: 106, boxSizing: "border-box", borderRadius: 12, border: `5px dashed ${COLORS.accent}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTS.mono, fontWeight: 700, fontSize: 50, color: COLORS.accent }}>2</div>
      </At>
    )}
    <Page f={f} open={OPEN2} waits={(k) => k === 1 && f >= OUT2[7] + TRAVEL && f < OPEN2[7]} />
  </AbsoluteFill>
);

// Three thin belts or one, drawn small.
const Mini: React.FC<{ own: boolean }> = ({ own }) => (
  <div style={{ position: "relative", height: 150 }}>
    {(own ? PHOTOS : [1]).map((row) => (
      <div key={row} style={{ position: "absolute", left: 0, right: 0, top: own ? row * 50 : 50, height: 40, borderRadius: 10, backgroundColor: COLORS.border }} />
    ))}
    {BOXES.map(({ i, photo }) => (
      <div key={i} style={{ position: "absolute", left: 24 + i * 88, top: own ? photo * 50 - 4 : 46, borderRadius: 6, overflow: "hidden", border: `3px solid ${BRAND.paper}` }}>
        <Photo k={photo} width={56} />
      </div>
    ))}
  </div>
);
const WAYS = [
  { title: "HTTP/2，走 TCP", detail: "全部排成一條，照順序交貨", own: false, at: T.name + 6 },
  { title: "HTTP/3，走 QUIC", detail: "每張圖一條，各自照順序", own: true, at: T.name + 40 },
];
const Ways: React.FC<{ f: number }> = ({ f }) => (
  <>
    {WAYS.map((w, i) => (
      <div key={w.title} style={{ position: "absolute", left: 90, right: 90, top: 470 + i * 400, height: 366, boxSizing: "border-box", padding: "30px 40px", borderRadius: 26, backgroundColor: COLORS.surface, border: `4px solid ${i ? COLORS.accent : COLORS.border}`, opacity: fade(f, w.at, w.at + 10) }}>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 50, color: COLORS.fg }}>{w.title}</div>
        <div style={{ marginTop: 20 }}>
          <Mini own={w.own} />
        </div>
        <div style={{ marginTop: 12, fontFamily: FONTS.body, fontSize: 38, color: COLORS.muted }}>{w.detail}</div>
      </div>
    ))}
  </>
);

const MOODS: [number, Mood][] = [
  [0, "happy"], [T.lost + 14, "alarmed"], [T.wait, "worried"], [BACK1, "calm"], [T.pin, "wonder"], [T.pin + 40, "calm"], [T.lost2 + 16, "alarmed"], [T.solve, "happy"],
];

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = KEY_POINT.beatAt(frame);
  return (
    <AbsoluteFill>
      {f < T.name && (
        <AbsoluteFill style={{ opacity: 1 - fade(f, T.name - 1, T.name) }}>
          {f < T.pin ? <Shared f={f} /> : <Own f={f} />}
          <Site own={f >= T.pin} />
          <Hero3D {...HERO} size={120} yaw={-0.35} beats={MOODS} tricks={[[T.wait + 20, RESEND1 + 30, "loading"]]} opacity={KEY_POINT.heroOpacity(frame)} />
        </AbsoluteFill>
      )}
      {f >= T.name && (
        <AbsoluteFill style={{ opacity: 1 - fade(f, T.summary, T.summary + 14) }}>
          <Ways f={f} />
          <Hero3D x={540} y={1450} size={140} beats={[[KEY_POINT.on(T.name), "calm"], [KEY_POINT.on(T.name + 46), "sure"], [KEY_POINT.on(T.road), "worried"]]} />
          <At x={540} y={1610} scale={pop(f, T.road + 8)}>
            <Tag text="隊伍分開了，路沒有變寬" size={42} />
          </At>
        </AbsoluteFill>
      )}
      {f >= T.summary && <SummaryList frame={f - T.summary} title="分開排，少等一點" rows={SUMMARY} until={LEN.stage - BLOCKS_CUT - KEY_POINT.on(T.summary)} />}
      <KeyPoint hold={KEY_POINT} text={"每張圖「各排各的」\n一張卡住，不拖累別張"} act="cheer" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { title: "共用一條，「照號碼」拆", detail: "少一箱，後面的到了也得等" },
  { title: "分開排，只等「那一張」", detail: "其他圖照樣先顯示" },
  { title: "走的還是同一條路", detail: "路塞住時，每張圖都會變慢" },
  { title: "不是每個網站都有", detail: "網站和瀏覽器都要支援 HTTP/3" },
];

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const stageAt = (t: number) => S0 + Math.round(KEY_POINT.on(t));
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.hook, point: S0 + KEY_POINT.at, blocks: AT.build, end: AT.end }),
  { file: "alert.wav", at: H0 + 40, volume: 0.3 },
  { file: "pop.wav", at: H0 + 112, volume: 0.45 },
  ...OUT1.map((out) => ({ file: "click.wav", at: stageAt(out), volume: 0.25 })),
  { file: "alert.wav", at: stageAt(OUT1[LOST] + TRAVEL / 2), volume: 0.35 },
  { file: "click.wav", at: stageAt(RESEND1), volume: 0.4 },
  { file: "confirm.wav", at: stageAt(BACK1), volume: 0.4 },
  ...OUT2.map((out) => ({ file: "click.wav", at: stageAt(out), volume: 0.25 })),
  { file: "alert.wav", at: stageAt(OUT2[LOST] + TRAVEL / 2), volume: 0.35 },
  { file: "pop.wav", at: stageAt(OPEN2[6] + 8), volume: 0.45 },
  { file: "pop.wav", at: stageAt(OPEN2[8] + 8), volume: 0.45 },
  { file: "confirm.wav", at: stageAt(BACK2), volume: 0.4 },
  { file: "pop.wav", at: stageAt(WAYS[0].at), volume: 0.35 },
  { file: "pop.wav", at: stageAt(WAYS[1].at), volume: 0.35 },
  { file: "success.wav", at: stageAt(T.summary + 10), volume: 0.4 },
  ...REPLAY.sfx.map((s) => ({ ...s, at: B0 + s.at })),
];

export const QueueShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.pin, build: AT.build, end: AT.end }}
    captions={CAPTIONS}
    music="queue-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.hook} blocks={AT.build} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={12} title={"一張圖卡住\n其他圖為什麼「也要等」？"} />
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
        title="分開排，就不用一起等"
        titleSize={72}
        subtitle="同一個網頁，為什麼第二次開比較快？"
        chips={["共用一條", "各排各的", "先到先看"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
