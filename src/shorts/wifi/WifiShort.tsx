// "Wi-Fi 滿格，為什麼還是慢？" — Ask why #17, a story Short about shared airtime and the
// 802.11 performance anomaly. The hero (you) stands right beside the router; a phone in
// the far corner shares the same channel.
// Ask why (bars only say how well you hear; one talks at a time; two at once crash; so
// everyone counts down first) → Pin it down (a turn is one piece each, but the far one
// has to talk slowly, so everybody waits for it; move it closer) → end card.
// All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see the PR):
// - both talk to the router here. For a download the router does the talking, one piece
//   for each phone in turn, and the slow phone costs the same long time.
// - turns alternate; really they are random and only even out over time.
// - newer routers may share by time instead (airtime fairness), or talk to several
//   devices at once (Wi-Fi 6). Not every device on every router does.
// - a far turn is 58 frames, a near one 14: the airtime ratio of the simulation.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { fade, inside, pop, prog, timeline } from "../../story/anim";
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
import { Air, Bars, CORNER, Count, HERO, Phone, Router, type Talk, Wall, Words } from "./room";

// Beats inside the stage (frames from the start of the stage scene).
const T = {
  one: 120, // one at a time
  crash: 240, // two at once: nobody is heard
  count: 355, // so everyone counts down first
  fair: 482, // a turn is one piece each
  slow: 590, // the far one talks slowly
  wait: 715, // and everybody waits
  move: 850, // bring it closer
  summary: 1015,
};
const KEY_POINT = holdFor(T.move);
const LEN = {
  intro: HERO_OPENER_FRAMES,
  hook: 200 + LENS_IN,
  stage: T.summary + KEY_POINT.len + 235,
  end: 180,
};
const { at: AT, total } = timeline(["intro", "hook", "stage", "end"] as const, LEN);
export const WIFI_FRAMES = total;
const XFADE = 10;

const NEAR_TURN = 14;
const FAR_TURN = 58;
const you = (from: number): Talk => ({ who: "you", from, to: from + NEAR_TURN });
const far = (from: number, len = FAR_TURN): Talk => ({ who: "far", from, to: from + len });
const TICK = 14; // frames for one step of the countdown
const COUNT = { at: T.count + 8, start: T.count + 22, you: 3, far: 7 };
const YOU_GO = COUNT.start + COUNT.you * TICK;
const FAR_GO = YOU_GO + NEAR_TURN + 4 + (COUNT.far - COUNT.you) * TICK;
const CRASH = T.crash + 22;
const TALKS: Talk[] = [
  you(T.one + 12), you(T.one + 46), you(T.one + 80),
  { ...you(CRASH), to: CRASH + 24, crash: true }, { ...far(CRASH), to: CRASH + 24, crash: true },
  you(YOU_GO), far(FAR_GO),
  you(FAR_GO + 70), far(FAR_GO + 94), you(FAR_GO + 164), far(FAR_GO + 188), you(FAR_GO + 258), far(FAR_GO + 282),
  ...[0, 1, 2].flatMap((i) => [you(T.move + 48 + i * 40), far(T.move + 68 + i * 40, NEAR_TURN)]),
];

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
  hk(0, 95, ASK, "就坐在路由器旁邊\nWi-Fi 訊號「滿格」"),
  hk(95, 200, ASK, "影片卻一直轉圈圈\n滿格了「怎麼還是慢」？"),
  st(0, T.one, ASK, "格數只告訴你\n路由器的聲音「清不清楚」"),
  st(T.one, T.crash, ASK, "可是同一個 Wi-Fi 像一個房間\n一次只能「一個人講話」"),
  st(T.crash, T.count, ASK, "兩個人同時開口\n就「撞在一起」，都要重講"),
  st(T.count, T.fair, ASK, "所以開口前，各自「倒數」\n先數完的先講"),
  st(T.fair, T.slow, PIN, "輪到一次，只講「一份」\n聽起來很公平"),
  st(T.slow, T.wait, PIN, "但角落那支收訊差\n怕聽錯，只能「講很慢」"),
  st(T.wait, T.move, PIN, "同樣是一份，它要講很久\n「大家都得等」它講完"),
  st(T.move, T.summary, PIN, "把它「移近一點」\n它講得快，你也少等"),
];

// ---------------------------------------------------------------------------
// The stage
// ---------------------------------------------------------------------------
const MOODS: [number, Mood][] = [
  [0, "calm"], [T.one, "happy"], [CRASH + 20, "alarmed"], [T.count, "calm"], [T.fair, "sure"], [T.slow, "wonder"], [T.wait, "worried"], [T.move, "calm"], [T.move + 50, "happy"],
].map(([at, mood]) => [KEY_POINT.on(at as number), mood as Mood]);

const NOTES: { from: number; to: number; text: string; accent?: boolean }[] = [
  { from: 22, to: T.one, text: "滿格 = 聽得清楚" },
  { from: T.one + 12, to: T.crash, text: "一次一個", accent: true },
  { from: CRASH + 24, to: T.count, text: "兩邊都聽不清楚" },
  { from: T.fair + 14, to: T.slow, text: "你一份，它一份" },
  { from: T.slow + 14, to: T.wait, text: "講慢一點，才聽得懂" },
  { from: T.wait + 14, to: T.move, text: "你大部分時間都在等", accent: true },
  { from: T.move + 50, to: T.summary + 20, text: "兩邊都講得快", accent: true },
];

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = KEY_POINT.beatAt(frame);
  const moved = prog(f, [T.move + 10, T.move + 42]);
  const farX = CORNER.x - 290 * moved;
  const left = (from: number) => Math.max(0, from - Math.max(0, Math.floor((f - COUNT.start) / TICK)));
  const farLeft = f < YOU_GO + NEAR_TURN + 4 ? Math.max(COUNT.far - COUNT.you, left(COUNT.far)) : Math.max(0, COUNT.far - COUNT.you - Math.floor((f - YOU_GO - NEAR_TURN - 4) / TICK));
  const slow = TALKS.some((t) => t.who === "far" && !t.crash && inside(f, t.from, t.to));
  return (
    <AbsoluteFill>
      {f < T.summary + 14 && (
        <AbsoluteFill style={{ opacity: 1 - fade(f, T.summary, T.summary + 14) }}>
          <Router />
          <Wall opacity={1 - moved} />
          <Phone x={farX} y={CORNER.y} bars={moved > 0.6 ? 4 : 1} name={moved > 0.6 ? "移近了" : "角落的手機"} hot={slow} />
          <At x={HERO.x} y={515} scale={pop(f, 8)} opacity={1 - fade(f, T.count - 8, T.count)}><Bars n={4} size={120} /></At>
          {inside(f, COUNT.at, FAR_GO + 12) && (
            <>
              <Count x={HERO.x} n={left(COUNT.you)} f={f} at={COUNT.at} until={YOU_GO + 10} />
              <Count x={farX} n={farLeft} f={f} at={COUNT.at + 4} until={FAR_GO + 4} />
            </>
          )}
          <Words f={f} talks={TALKS} farX={farX} />
          {f >= T.one && (
            <AbsoluteFill style={{ opacity: fade(f, T.one, T.one + 10) }}>
              <Air f={f} from={f < T.count ? T.one : f < T.move ? YOU_GO - 6 : T.move + 40} talks={TALKS} farName={moved > 0.6 ? "移近的手機" : "角落的手機"} />
            </AbsoluteFill>
          )}
          {NOTES.map((n) => inside(f, n.from, n.to) && <At key={n.text} x={540} y={f < T.one ? 1200 : 1410} scale={pop(f, n.from)}><Tag text={n.text} accent={n.accent} size={48} /></At>)}
          <Hero3D x={HERO.x} y={HERO.y} size={HERO.size} beats={MOODS} opacity={KEY_POINT.heroOpacity(frame)} />
        </AbsoluteFill>
      )}
      {f >= T.summary && <SummaryList frame={f - T.summary} title="滿格為什麼還是慢？" rows={SUMMARY} until={LEN.stage - BLOCKS_CUT - KEY_POINT.on(T.summary)} />}
      <KeyPoint hold={KEY_POINT} text={"離得遠的那一支\n會「拖慢所有人」"} act="warn" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { title: "滿格，只是「聽得清楚」", detail: "不代表現在輪得到你" },
  { title: "一次只能「一個人講」", detail: "大家倒數，先數完的先講" },
  { title: "離得遠，「講得慢」", detail: "模擬：遠的加入，近的每秒 30 變 4 Mb" },
  { title: "移近一點，「大家都快」", detail: "也有路由器會改成平分時間" },
];

// ---------------------------------------------------------------------------
// Hook: full bars, and still waiting
// ---------------------------------------------------------------------------
const Hook: React.FC = () => {
  const f = Math.max(0, useCurrentFrame() - LENS_IN);
  return (
    <Scene duration={LEN.hook + XFADE}>
      <Router />
      <At x={760} y={800} scale={pop(f, 6)}><Bars n={Math.min(4, Math.floor(Math.max(0, f - 14) / 8))} size={330} /></At>
      <At x={540} y={1230} scale={pop(f, 102)}><Tag text="影片載入中…" size={52} /></At>
      <Hero3D x={HERO.x} y={HERO.y} size={HERO.size} beats={[[0, "happy"], [LENS_IN + 96, "worried"]]} tricks={[[LENS_IN + 100, LEN.hook + XFADE, "loading"]]} />
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const stageAt = (t: number) => S0 + Math.round(KEY_POINT.on(t));
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.hook, point: S0 + KEY_POINT.at, blocks: AT.end, end: AT.end }),
  { file: "confirm.wav", at: H0 + 40, volume: 0.35 },
  { file: "pop.wav", at: H0 + 102, volume: 0.4 },
  { file: "pop.wav", at: stageAt(22), volume: 0.4 },
  ...TALKS.filter((t) => !t.crash).map((t) => ({ file: "click.wav", at: stageAt(t.from), volume: 0.35 })),
  { file: "alert.wav", at: stageAt(CRASH + 24), volume: 0.35 },
  { file: "pop.wav", at: stageAt(COUNT.at), volume: 0.4 },
  { file: "pop.wav", at: stageAt(T.slow + 14), volume: 0.4 },
  { file: "pop.wav", at: stageAt(T.wait + 14), volume: 0.4 },
  { file: "confirm.wav", at: stageAt(T.move + 42), volume: 0.4 },
  { file: "success.wav", at: stageAt(T.summary + 10), volume: 0.4 },
];

export const WifiShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.fair, end: AT.end }}
    captions={CAPTIONS}
    music="wifi-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.hook} blocks={AT.end} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={17} title={"Wi-Fi 訊號滿格\n為什麼「還是慢」？"} />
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
        title="滿格，也要排隊講話"
        titleSize={80}
        subtitle="隔壁鄰居的 Wi-Fi，也會跟你搶著講話嗎？"
        chips={["一次一個", "遠的講得慢", "移近一點"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
