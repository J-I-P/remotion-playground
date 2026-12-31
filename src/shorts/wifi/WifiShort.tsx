// "Wi-Fi 滿格還是慢？可能是角落那支手機" — Ask why #17, a story Short about shared airtime
// and the 802.11 performance anomaly. The hero (you) sits right beside the router; a phone
// in the far corner is busy on the same Wi-Fi.
// Opener (the result first: 30 drops to 4) → Ask why (full bars and still stuck; moving
// closer does nothing; there is a phone in the corner) → Pin it down (one talks at a time,
// one piece each, but the far one has to talk slowly; bring it closer) → end card.
// All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see docs/evidence/WifiShort):
// - both talk to the router here. For a download the router does the talking, one piece
//   for each phone in turn, and the slow phone costs the same long time.
// - turns alternate; really they are random and only even out over time.
// - newer routers may share by time instead (airtime fairness), or talk to several
//   devices at once (Wi-Fi 6). Not every device on every router does.
// - a far turn is 58 frames, a near one 14: the airtime ratio of the simulation.
// - moved closer, each gets about 15 of the 30, so never say he is back to full speed.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { fade, inside, kf, pop, prog, timeline } from "../../story/anim";
import { type Caption } from "../../story/Captions";
import { SummaryList, Tag } from "../../story/cards";
import { At } from "../../story/cast";
import { EndCard } from "../../story/EndCard";
import { acting, walk } from "../../story/hero3d/acting";
import { BLOCKS_CUT, HeroCuts, heroSounds, holdFor, KeyPoint, LENS_IN } from "../../story/hero3d/episode";
import { HeroPose } from "../../story/hero3d/Hero3D";
import { moodAt } from "../../story/hero3d/MarkHero";
import type { Mood } from "../../story/hero3d/model";
import { HERO_OPENER_FRAMES, HeroOpener } from "../../story/hero3d/opener";
import { type Sfx, StoryShort } from "../../story/StoryShort";
import { Scene } from "../parts";
import { Air, Bars, Bubble, CORNER, HERO, Phone, Router, type Talk, Video, Wall, Words } from "./room";

// Beats inside the stage (frames from the start of the stage scene).
const T = {
  full: LENS_IN, // full bars, and the video stops
  near: 128, // even closer: still slow
  found: 250, // the phone in the corner
  one: 365, // one at a time
  fair: 495, // a turn is one piece each
  slow: 610, // the far one talks slowly
  move: 765, // bring it closer
  summary: 945,
};
const KEY_POINT = holdFor(T.move);
const LEN = { intro: HERO_OPENER_FRAMES, stage: T.summary + KEY_POINT.len + 270, end: 180 };
const { at: AT, total } = timeline(["intro", "stage", "end"] as const, LEN);
export const WIFI_FRAMES = total;

const STALL = T.full + 48; // the video stops
const SEEN = T.found + 22; // he turns around and sees it
const NEAR_TURN = 14;
const FAR_TURN = 58;
const GAP = 4;
const you = (from: number): Talk => ({ who: "you", from, to: from + NEAR_TURN });
const far = (from: number, len = FAR_TURN): Talk => ({ who: "far", from, to: from + len });
const FIRST = T.one + 6;
const ROUND = NEAR_TURN + FAR_TURN + 2 * GAP;
const CLOSE = T.move + 100; // both are near and start again
const TALKS: Talk[] = [
  far(SEEN + 16, 70),
  ...[0, 1, 2, 3].flatMap((i) => [far(FIRST + i * ROUND), you(FIRST + FAR_TURN + GAP + i * ROUND)]),
  far(FIRST + 4 * ROUND),
  ...[0, 1].flatMap((i) => [you(CLOSE + i * 36), far(CLOSE + NEAR_TURN + GAP + i * 36, NEAR_TURN)]),
];

// Where he is: up against the router, back again, then over to fetch the phone.
const HUG = 292;
const walks = [
  [T.near + 12, T.near + 34, HERO.x, HUG],
  [T.found - 2, T.found + 16, HUG, HERO.x],
  [T.move + 8, T.move + 40, HERO.x, 760],
  [T.move + 48, T.move + 88, 760, HERO.x],
] as const;
const heroX = (f: number) => walks.reduce<number>((x, [a, b, from, to]) => (f < a ? x : from + (to - from) * prog(f, [a, b])), HERO.x);

// ---------------------------------------------------------------------------
// Captions
// ---------------------------------------------------------------------------
const S0 = AT.stage;
const ASK = "// Ask why";
const PIN = "// Pin it down";
const st = (from: number, to: number, label: string, text: string): Caption => ({ from: S0 + KEY_POINT.on(from), to: S0 + KEY_POINT.until(to), label, text });
const CAPTIONS: Caption[] = [
  st(T.full, T.near, ASK, "坐在路由器旁邊，Wi-Fi「滿格」\n影片卻一直轉圈圈"),
  st(T.near, T.found, ASK, "是不是「離路由器不夠近」？\n再靠近一點……還是慢"),
  st(T.found, T.one, ASK, "原來角落有支手機\n也「正在用」Wi-Fi"),
  st(T.one, T.fair, PIN, "同一個 Wi-Fi 像一個房間\n一次只能「一個人講話」"),
  st(T.fair, T.slow, PIN, "輪到一次，都只講「一份」\n聽起來很公平"),
  st(T.slow, T.move, PIN, "但它收訊差，怕聽錯\n只能「講很慢」"),
  st(T.move, T.summary, PIN, "把它「移近一點」\n它講得快，你也少等"),
];

// ---------------------------------------------------------------------------
// The opener's number: alone he gets 30, with the far phone 4
// ---------------------------------------------------------------------------
const DROP = 30;
const Speed: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.round(kf(f, [[DROP, 30], [DROP + 6, 4]]));
  const low = f >= DROP + 6;
  return (
    <At x={540} y={1276} scale={pop(f, 14)}>
      <div style={{ display: "flex", alignItems: "center", gap: 26, whiteSpace: "nowrap" }}>
        <div style={{ width: 170, textAlign: "right", fontFamily: FONTS.mono, fontWeight: 700, fontSize: 136, lineHeight: 1, color: low ? COLORS.accent : COLORS.fg, transform: `scale(${1 + 0.25 * (pop(f, DROP + 4) - fade(f, DROP + 14, DROP + 22))})`, transformOrigin: "100% 50%" }}>{n}</div>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 38, lineHeight: 1.35, color: COLORS.fg }}>
          每秒 Mb
          <div style={{ fontWeight: 400, color: COLORS.muted }}>模擬結果</div>
        </div>
      </div>
    </At>
  );
};

// ---------------------------------------------------------------------------
// The stage
// ---------------------------------------------------------------------------
const MOODS: [number, Mood][] = [
  [0, "happy"], [STALL + 8, "worried"], [T.near, "wonder"], [T.near + 36, "calm"], [T.near + 76, "worried"], [T.found, "calm"], [SEEN, "alarmed"],
  [T.one, "wonder"], [T.fair, "plain"], [T.slow, "wonder"], [T.slow + 55, "worried"], [T.move, "calm"], [T.move + 92, "happy"],
];

const You: React.FC<{ f: number; opacity: number }> = ({ f, opacity }) => {
  const now = moodAt(f, MOODS);
  const act = acting(now.mood, f - now.since);
  const going = walks.find(([a, b]) => inside(f, a, b));
  const hugging = fade(f, T.near + 32, T.near + 38) * (1 - fade(f, T.found - 6, T.found));
  const push = hugging * Math.sin(f / 3); // leans in again and again
  const step = going && walk(f - going[0], 5);
  const energy = going ? 0 : 0.5;
  // He faces the router until he looks around at the phone.
  const face = kf(f, [[T.near, 0.25], [T.near + 10, -0.8], [SEEN - 8, -0.8], [SEEN, 0.5], [T.one, 0.5], [T.one + 10, 0.25], [T.move + 4, 0.25], [T.move + 8, 0.9], [T.move + 41, 0.9], [T.move + 48, -0.8], [T.move + 88, -0.8], [T.move + 94, 0.25]]);
  const ring = inside(f, T.slow + 62, T.move);
  return (
    <HeroPose
      x={heroX(f) + act.x * energy * (HERO.size / 2) + push * 5}
      y={HERO.y}
      size={HERO.size}
      opacity={opacity}
      mood={now.mood}
      from={now.from}
      turn={now.turn}
      hop={step ? step.hop : act.hop * energy}
      lean={step ? step.lean : act.lean * energy * (1 - hugging) - 0.12 * hugging - 0.06 * push}
      squash={act.squash * energy - 0.35 * hugging}
      pitch={act.pitch * energy}
      roll={act.roll * energy}
      yaw={face + act.yaw * energy}
      sway={Math.sin(f / 6) * 0.05}
      trick={ring ? "loading" : undefined}
      morph={ring ? pop(f, T.slow + 62) : 0}
      spin={(f - T.slow) * 0.2}
      {...(step ? { legs: step.legs, arms: step.arms } : {})}
    />
  );
};

const NOTES: { from: number; to: number; text: string; accent?: boolean }[] = [
  { from: T.one + 12, to: T.fair, text: "一次一個", accent: true },
  { from: T.fair + 14, to: T.slow, text: "它一份，你一份" },
  { from: T.slow + 14, to: T.move, text: "一樣是一份，它要講很久", accent: true },
  { from: CLOSE, to: T.summary + 20, text: "兩支都講得快", accent: true },
];
const LINES = [
  { from: T.one + 24, to: FIRST + FAR_TURN + GAP, text: "可以換我了嗎？" },
  { from: T.slow + 70, to: T.move, text: "還沒講完嗎……" },
];

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = KEY_POINT.beatAt(frame);
  const x = heroX(f);
  // He carries it back in front of him.
  const farX = f < T.move + 46 ? CORNER.x : Math.min(CORNER.x, x + 165);
  const close = f >= T.move + 88;
  const busy = TALKS.some((t) => t.who === "far" && inside(f, t.from, t.to));
  const watching = 1 - fade(f, T.found - 8, T.found + 4);
  return (
    <AbsoluteFill>
      {f < T.summary + 14 && (
        <AbsoluteFill style={{ opacity: 1 - fade(f, T.summary, T.summary + 14) }}>
          <Router />
          {f >= T.found && (
            <>
              <AbsoluteFill style={{ opacity: fade(f, T.found, T.found + 10) }}>
                <Wall opacity={1 - fade(f, T.move + 2, T.move + 14)} />
              </AbsoluteFill>
              {f >= SEEN - 6 && (
                <AbsoluteFill style={{ transform: `scale(${pop(f, SEEN - 6)})`, transformOrigin: `${CORNER.x}px ${CORNER.y}px` }}>
                  <Phone x={farX} y={CORNER.y} bars={close ? 4 : 1} name={close ? "移近了" : "角落的手機"} hot={busy} />
                </AbsoluteFill>
              )}
            </>
          )}
          {watching > 0 && (
            <>
              <At x={x} y={515} scale={pop(f, 6)} opacity={watching}><Bars n={4} size={120} /></At>
              <At x={540} y={1240} scale={pop(f, 2)} opacity={watching}><Video f={f} stall={STALL} /></At>
            </>
          )}
          {inside(f, SEEN + 12, T.one) && <At x={CORNER.x} y={625} scale={pop(f, SEEN + 12)}><Tag text="正在用" accent size={44} /></At>}
          <Words f={f} talks={TALKS} farX={farX} />
          {f >= T.one && !inside(f, T.move, CLOSE - 10) && (
            <AbsoluteFill style={{ opacity: fade(f, T.one, T.one + 10) * (f < T.move ? 1 : fade(f, CLOSE - 10, CLOSE)) }}>
              <Air f={f} from={f < T.move ? T.one : CLOSE - 6} talks={TALKS} farName={close ? "移近的手機" : "角落的手機"} />
            </AbsoluteFill>
          )}
          {NOTES.map((n) => inside(f, n.from, n.to) && <At key={n.text} x={540} y={1410} scale={pop(f, n.from)}><Tag text={n.text} accent={n.accent} size={48} /></At>)}
          <You f={f} opacity={KEY_POINT.heroOpacity(frame)} />
          {LINES.map((n) => inside(f, n.from, n.to) && <At key={n.text} x={HERO.x} y={532} scale={pop(f, n.from)}><Bubble text={n.text} /></At>)}
        </AbsoluteFill>
      )}
      {f >= T.summary && (
        <>
          <SummaryList frame={f - T.summary} title="滿格為什麼還是慢？" rows={SUMMARY} until={LEN.stage - BLOCKS_CUT - KEY_POINT.on(T.summary)} />
          <div style={{ position: "absolute", top: 1345, left: 90, right: 90, fontFamily: FONTS.body, fontSize: 34, lineHeight: 1.5, color: BRAND.slateLight, opacity: fade(f, T.summary + 86, T.summary + 98) }}>
            模擬條件：舊規格 Wi-Fi（802.11g），兩支手機都一直在傳資料。較新的 Wi-Fi，影響會小一些。
          </div>
        </>
      )}
      <KeyPoint hold={KEY_POINT} text={"滿格的你\n也要等「講得慢的它」"} act="sit" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { title: "滿格，只是「聽得清楚」", detail: "不代表現在輪得到你" },
  { title: "一次只能「一個人講話」", detail: "輪到一次，都只講一份" },
  { title: "收訊差的，「講得慢」", detail: "大家都要等它講完" },
  { title: "移近一點，「你也少等」", detail: "它講得快，就早點輪到你" },
];

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const stageAt = (t: number) => S0 + Math.round(KEY_POINT.on(t));
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.stage, point: S0 + KEY_POINT.at, blocks: AT.end, end: AT.end }),
  { file: "alert.wav", at: DROP + 4, volume: 0.35 },
  { file: "alert.wav", at: stageAt(STALL), volume: 0.3 },
  { file: "pop.wav", at: stageAt(T.near + 36), volume: 0.4 },
  { file: "pop.wav", at: stageAt(SEEN - 6), volume: 0.45 },
  ...TALKS.map((t) => ({ file: "click.wav", at: stageAt(t.from), volume: 0.35 })),
  ...LINES.map((n) => ({ file: "pop.wav", at: stageAt(n.from), volume: 0.35 })),
  { file: "pop.wav", at: stageAt(T.slow + 14), volume: 0.4 },
  { file: "confirm.wav", at: stageAt(T.move + 88), volume: 0.4 },
  { file: "success.wav", at: stageAt(T.summary + 10), volume: 0.4 },
];

export const WifiShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.stage, pin: S0 + T.one, end: AT.end }}
    captions={CAPTIONS}
    music="wifi-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.stage} blocks={AT.end} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={17} title={"角落多一支手機\n你的 Wi-Fi「剩 1/7」"} />
      <Speed />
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
