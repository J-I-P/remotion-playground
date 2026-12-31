// "大家搶著用網路，路由器怎麼決定誰先走？" — Ask why #16, a story Short about fair
// queueing (fq_codel, RFC 8290). The hero is the router's gatekeeper: it lets one
// packet out at a time and cannot tell which one is urgent.
// Ask why (one line, first come first served; nothing says who is urgent; only the
// addresses show) → Pin it down (a line per conversation, take turns, the short line
// is served at once, the line that waits too long loses one) → Build it (measured with
// the Linux kernel's fq_codel) → end card. All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see the PR):
// - one line per app here. The real one sorts by addresses, ports and protocol, so one
//   app may have several lines, and two may share one by chance.
// - turns are counted in bytes, not packets, so small packets are not at a disadvantage.
// - the sender can also be told to slow down with a mark (ECN) instead of a drop.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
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
import { REPLAY, Replay } from "./Replay";
import { Bit, KINDS, Router, simulate } from "./router";

// Beats inside the stage (frames from the start of the stage scene).
const T = {
  one: 110, // first come, first served: the upload fills the line
  look: 220, // who is urgent? it cannot tell
  label: 330, // only where from and where to
  sort: 440, // a line each
  turns: 550, // one from each line in turn
  short: 660, // the short line is served at once
  fresh: 780, // just arrived, goes ahead
  drop: 890, // waited too long: lose one, slow down
  summary: 1005,
};
const TICK = 20;
const HOLD = 11; // ticks done when the line stops to be looked at (T.look)
const tickAt = (f: number) => (f < T.sort ? Math.min(f / TICK, HOLD) : HOLD + (f - T.sort) / TICK);
const DROP = Math.round(tickAt(T.drop + 30));
const SIM = simulate(HOLD + 1, DROP, Math.ceil(tickAt(T.summary + 40)) + 2);

const KEY_POINT = holdFor(T.fresh);
const LEN = {
  intro: HERO_OPENER_FRAMES,
  hook: 215 + LENS_IN,
  stage: T.summary + KEY_POINT.len + 235,
  build: REPLAY.len,
  end: 180,
};
const { at: AT, total } = timeline(["intro", "hook", "stage", "build", "end"] as const, LEN);
export const TURN_FRAMES = total;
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
  hk(0, 105, ASK, "有人視訊，有人開網頁\n還有人在「上傳影片」"),
  hk(105, 215, ASK, "出門的路只有一條\n到底「誰先走」？"),
  st(0, T.one, ASK, "資料都要經過路由器\n一次只能「放一個」出門"),
  st(T.one, T.look, ASK, "最簡單的是先到先走\n可是上傳會「佔滿隊伍」"),
  st(T.look, T.label, ASK, "想讓急的先走\n路由器卻「看不出」誰最急"),
  st(T.label, T.sort, ASK, "它看得到的\n是「從哪裡來、要去哪裡」"),
  st(T.sort, T.turns, PIN, "那就照這個分\n不同的對話，「分開排」"),
  st(T.turns, T.short, PIN, "每一條隊伍\n「輪流」放一份出去"),
  st(T.short, T.fresh, PIN, "上傳那條長，要慢慢等\n視訊那條短，「很快輪到」"),
  st(T.fresh, T.drop, PIN, "剛來、前面又沒人的\n還可以「先走一步」"),
  st(T.drop, T.summary, PIN, "一直排太久的，就「丟掉一個」\n傳的人發現了，會自己慢下來"),
  ...REPLAY.captions.map((c) => ({ ...c, from: B0 + c.from, to: B0 + c.to })),
];

// ---------------------------------------------------------------------------
// The stage
// ---------------------------------------------------------------------------
const MOODS: [number, Mood][] = [
  [0, "calm"], [T.one + 20, "worried"], [T.look, "wonder"], [T.sort, "happy"], [T.short + 10, "happy"], [T.fresh, "happy"], [T.drop + 20, "alarmed"], [T.drop + 70, "sure"],
].map(([at, mood]) => [KEY_POINT.on(at as number), mood as Mood]);

// What the router can and cannot read on a packet.
const Letter: React.FC<{ f: number }> = ({ f }) => {
  const label = fade(f, T.label, T.label + 12);
  const row = (name: string, value: string) => (
    <div style={{ display: "flex", gap: 24, fontSize: 46, lineHeight: 1.5 }}>
      <span style={{ color: BRAND.slate }}>{name}</span>
      <span>{value}</span>
    </div>
  );
  return (
    <At x={690} y={1330} scale={pop(f, T.look + 8)}>
      <div style={{ width: 540, height: 290, boxSizing: "border-box", borderRadius: 26, backgroundColor: BRAND.paper, border: `8px solid ${label > 0.5 ? COLORS.accent : BRAND.slateLight}`, padding: "26px 36px", fontFamily: FONTS.body, fontWeight: 700, color: BRAND.navy }}>
        <div style={{ position: "absolute", left: 36, top: 58, fontSize: 52, opacity: 1 - label }}>急不急？多半沒寫</div>
        <div style={{ opacity: label }}>
          {row("從", "你的電腦")}
          {row("到", "視訊網站")}
        </div>
        <div style={{ position: "absolute", left: 28, right: 28, bottom: 26, height: 72, borderRadius: 14, backgroundColor: BRAND.slateLight, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38 }}>裡面是什麼？看不出來</div>
      </div>
    </At>
  );
};

const NOTES: { from: number; to: number; text: string; accent?: boolean }[] = [
  { from: T.one + 16, to: T.look, text: "前面都是上傳", accent: true },
  { from: T.turns + 10, to: T.short, text: "一條放一份" },
  { from: T.short + 10, to: T.fresh, text: "視訊不用等長隊伍", accent: true },
  { from: T.fresh + 10, to: T.drop, text: "剛來的先走", accent: true },
  { from: T.drop + 34, to: T.summary + 20, text: "上傳的隊伍變短了" },
];

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = KEY_POINT.beatAt(frame);
  return (
    <AbsoluteFill>
      {f < T.summary + 14 && (
        <AbsoluteFill style={{ opacity: 1 - fade(f, T.summary, T.summary + 14) }}>
          <Router sim={SIM} tick={tickAt(f)} sorted={prog(f, [T.sort, T.sort + 16])} hot={inside(f, T.short + 10, T.drop) ? "video" : undefined} />
          {inside(f, T.look, T.sort) && <Letter f={f} />}
          {NOTES.map((n) => inside(f, n.from, n.to) && <At key={n.text} x={680} y={1310} scale={pop(f, n.from)}><Tag text={n.text} accent={n.accent} size={48} /></At>)}
          <Hero3D x={230} y={1350} size={150} beats={MOODS} opacity={KEY_POINT.heroOpacity(frame)} />
        </AbsoluteFill>
      )}
      {f >= T.summary && <SummaryList frame={f - T.summary} title="怎麼決定誰先走？" rows={SUMMARY} until={LEN.stage - BLOCKS_CUT - KEY_POINT.on(T.summary)} />}
      <KeyPoint hold={KEY_POINT} text={"不用知道誰最急\n「輪流」就好"} act="cheer" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { title: "排同一條，上傳會「佔滿」", detail: "其他人只好等在後面" },
  { title: "不同的對話「分開排」", detail: "看從哪裡來、要去哪裡" },
  { title: "每一條「輪流走」", detail: "隊伍短的，很快就輪到" },
  { title: "排太久就「丟掉一個」", detail: "讓傳的人自己慢下來" },
];

// ---------------------------------------------------------------------------
// Hook: three kinds of data, one door
// ---------------------------------------------------------------------------
const Hook: React.FC = () => {
  const f = Math.max(0, useCurrentFrame() - LENS_IN);
  return (
    <Scene duration={LEN.hook + XFADE}>
      {KINDS.map((k, i) => {
        const y = 540 + i * 190;
        return (
          <React.Fragment key={k.kind}>
            <div style={{ position: "absolute", left: 90, top: y - 65, width: 300, height: 130, boxSizing: "border-box", borderRadius: 26, backgroundColor: COLORS.surface, border: `5px solid ${k.color}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 56, color: COLORS.fg }}>{k.name}</div>
            {Array.from({ length: k.kind === "upload" ? 6 : 1 }, (_, n) => (
              <At key={n} x={430 + prog(f, [8 + i * 6, 70 + i * 6]) * (300 - n * 58)} y={y}>
                <div style={{ opacity: fade(f, 8 + i * 6 + n * 5, 14 + i * 6 + n * 5) }}><Bit kind={k.kind} /></div>
              </At>
            ))}
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 790, top: 470, width: 16, height: 520, borderRadius: 8, backgroundColor: COLORS.border }} />
      <div style={{ position: "absolute", left: 790, top: 680, width: 16, height: 100, backgroundColor: BRAND.navy }} />
      <At x={910} y={730}><div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 48, color: COLORS.fg, whiteSpace: "nowrap" }}>出門</div></At>
      <At x={740} y={1230} scale={pop(f, 112)}><Tag text="一次過一個" accent size={48} /></At>
      <Hero3D x={420} y={1330} size={170} beats={[[0, "calm"], [LENS_IN + 60, "alarmed"], [LENS_IN + 112, "wonder"]]} />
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
  { file: "alert.wav", at: stageAt(T.one + 16), volume: 0.3 },
  { file: "pop.wav", at: stageAt(T.look + 8), volume: 0.4 },
  { file: "click.wav", at: stageAt(T.label + 4), volume: 0.45 },
  { file: "confirm.wav", at: stageAt(T.sort + 6), volume: 0.4 },
  { file: "pop.wav", at: stageAt(T.turns + 10), volume: 0.4 },
  { file: "pop.wav", at: stageAt(T.short + 10), volume: 0.4 },
  { file: "pop.wav", at: stageAt(T.fresh + 10), volume: 0.4 },
  { file: "alert.wav", at: stageAt(T.drop + 20), volume: 0.35 },
  { file: "success.wav", at: stageAt(T.summary + 10), volume: 0.4 },
  ...REPLAY.sfx.map((s) => ({ ...s, at: B0 + s.at })),
];

export const TurnShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.sort, build: AT.build, end: AT.end }}
    captions={CAPTIONS}
    music="turn-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.hook} build={AT.build} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={16} title={"大家搶著用網路\n路由器讓「誰先走」？"} />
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
        title="不用搶，輪流就好"
        titleSize={80}
        subtitle="故意丟掉一個，為什麼反而更順？"
        chips={["分開排", "輪流走", "太久就提醒"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
