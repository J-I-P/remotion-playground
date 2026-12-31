// "你沒做壞事，卻一起被擋" — Ask why #18, a story Short about what sharing one address costs.
// The hero is you, behind an address shared with strangers (NAT, carrier-grade NAT).
// Opener (the result first: shared addresses are limited three times as often) → Ask why
// (blocked for nothing; the website sees the shared address, not you) → Pin it down (many
// strangers share it, one misbehaves, all are shut out; there are other ways) → end card.
// All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see docs/evidence/ShareShort):
// - the answer finds its way back by a number the router remembers. Only said in the copy.
// - sharing at the provider is a second router; one is drawn. Not every provider does it.
// - "擋" stands for blocking and for limiting how often. The study counted limiting.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { fade, inside, pop, timeline } from "../../story/anim";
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
import { Bubble, Crowd, Flood, HOME, Letter, type Mail, Name, Router, ROUTER, STOP, Web, WEB, YOU } from "./home";

// Beats inside the stage (frames from the start of the stage scene).
const T = {
  shut: LENS_IN, // he only wants a page, and is turned away
  seen: 140, // the website sees the shared address, not him
  crowd: 265, // strangers share it too
  bad: 380, // one of them never stops, so all are shut out
  fix: 510, // other ways to do it
  summary: 650,
};
const KEY_POINT = holdFor(T.fix);
const LEN = { intro: HERO_OPENER_FRAMES, stage: T.summary + KEY_POINT.len + 270, end: 180 };
const { at: AT, total } = timeline(["intro", "stage", "end"] as const, LEN);
export const SHARE_FRAMES = total;

const NO = T.shut + 62; // turned away
const ALL = T.bad + 58; // everyone is shut out
const FROM = "寄件地址";
const you = { x: YOU.x, y: YOU.y - 20 };
const MAILS: Mail[] = [
  { id: "first", from: T.shut + 8, to: T.seen - 2, start: you, lane: STOP.home, moves: [[T.shut + 26, T.shut + 40, STOP.router], [T.shut + 44, T.shut + 58, STOP.web]], drop: NO, label: FROM, reads: [[0, HOME.you], [T.shut + 42, HOME.shared]] },
  { id: "slow", from: T.seen + 4, to: T.crowd - 2, start: you, lane: STOP.home, moves: [[T.seen + 24, T.seen + 40, STOP.router], [T.seen + 76, T.seen + 96, STOP.web]], label: FROM, reads: [[0, HOME.you], [T.seen + 48, HOME.shared]] },
  { id: "again", from: T.fix + 6, to: T.summary + 14, start: you, lane: STOP.home, moves: [[T.fix + 24, T.fix + 38, STOP.router], [T.fix + 42, T.fix + 56, STOP.web]], label: FROM, reads: [[0, HOME.you], [T.fix + 40, HOME.shared]] },
];

// ---------------------------------------------------------------------------
// Captions
// ---------------------------------------------------------------------------
const S0 = AT.stage;
const ASK = "// Ask why";
const PIN = "// Pin it down";
const st = (from: number, to: number, label: string, text: string): Caption => ({ from: S0 + KEY_POINT.on(from), to: S0 + KEY_POINT.until(to), label, text });
const CAPTIONS: Caption[] = [
  st(T.shut, T.seen, ASK, "你只是想開個網頁\n網站卻「不讓你進」"),
  st(T.seen, T.crowd, ASK, "因為信出門時，地址會被換掉\n網站只看到「共用的地址」"),
  st(T.crowd, T.bad, PIN, "有些電信公司，還讓上百個\n「不認識的人」共用一個"),
  st(T.bad, T.fix, PIN, "只要一個人一直搗亂\n網站就可能「整個地址」一起擋"),
  st(T.fix, T.summary, PIN, "也有別的做法：先請可疑的人\n證明「不是機器人」"),
];

// ---------------------------------------------------------------------------
// The opener's number, from Cloudflare's study
// ---------------------------------------------------------------------------
const Times: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <At x={540} y={1570} scale={pop(f, 14)}>
      <div style={{ display: "flex", alignItems: "center", gap: 28, whiteSpace: "nowrap", fontFamily: FONTS.body, fontWeight: 700, color: COLORS.fg }}>
        <div style={{ fontSize: 124, lineHeight: 1, color: COLORS.accent, transform: `scale(${1 + 0.2 * (pop(f, 30) - fade(f, 40, 48))})` }}>3 倍</div>
        <div style={{ fontSize: 38, lineHeight: 1.35 }}>
          共用的地址，更常被限制
          <div style={{ fontWeight: 400, color: COLORS.muted }}>Cloudflare 2025 年的研究</div>
        </div>
      </div>
    </At>
  );
};

// ---------------------------------------------------------------------------
// The stage
// ---------------------------------------------------------------------------
const MOODS: [number, Mood][] = [
  [0, "calm"], [T.shut + 30, "happy"], [NO, "alarmed"], [NO + 34, "worried"], [T.seen, "wonder"], [T.crowd + 20, "alarmed"], [T.crowd + 60, "calm"], [T.bad + 10, "wonder"], [ALL, "worried"], [T.fix, "calm"], [T.fix + 84, "happy"],
].map(([at, mood]) => [KEY_POINT.on(at as number), mood as Mood]);

const NOTES: { from: number; to: number; text: string; accent?: boolean }[] = [
  { from: NO + 26, to: T.seen, text: "什麼都沒做啊？" },
  { from: T.seen + 56, to: T.crowd, text: "實測：地址真的被換掉了", accent: true },
  { from: T.crowd + 50, to: T.bad, text: "對網站來說，都是同一個" },
  { from: ALL + 22, to: T.fix, text: "連你也進不去", accent: true },
  { from: T.fix + 92, to: T.summary + 14, text: "或在同一個地址裡，分辨不同的人", accent: true },
];
const SAYS = [
  { from: NO, to: T.seen, text: "這個地址，不行" },
  { from: ALL, to: T.fix, text: "整個地址，都不行" },
  { from: T.fix + 58, to: T.fix + 82, text: "你是真人嗎？" },
  { from: T.fix + 84, to: T.summary + 14, text: "請進" },
];

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = KEY_POINT.beatAt(frame);
  return (
    <AbsoluteFill>
      {f < T.summary + 14 && (
        <AbsoluteFill style={{ opacity: 1 - fade(f, T.summary, T.summary + 14) }}>
          <Name x={YOU.x} y={YOU.y + 105} name="你" />
          <Router />
          <Name x={ROUTER.x} y={ROUTER.y + 125} name="共用的地址" address={HOME.shared} scale={pop(f, 8)} accent />
          <Web />
          <Name x={WEB.x} y={WEB.y + 110} name="網站" />
          {f >= T.crowd && <Crowd f={f} at={T.crowd + 8} badAt={T.bad + 4} blocked={inside(f, ALL, T.fix)} />}
          <Flood f={f} from={T.bad + 12} to={T.fix - 30} />
          {NOTES.map((n) => inside(f, n.from, n.to) && <At key={n.text} x={540} y={1400} scale={pop(f, n.from)}><Tag text={n.text} accent={n.accent} size={48} /></At>)}
          <Hero3D x={YOU.x} y={YOU.y} size={120} beats={MOODS} opacity={KEY_POINT.heroOpacity(frame)} />
          {MAILS.map((m) => <Letter key={m.id} f={f} mail={m} />)}
          {SAYS.map((n) => inside(f, n.from, n.to) && <At key={n.text} x={810} y={735} scale={pop(f, n.from)}><Bubble text={n.text} /></At>)}
        </AbsoluteFill>
      )}
      {f >= T.summary && (
        <>
          <SummaryList frame={f - T.summary} title="為什麼會一起被擋？" rows={SUMMARY} until={LEN.stage - BLOCKS_CUT - KEY_POINT.on(T.summary)} />
          <div style={{ position: "absolute", top: 1360, left: 90, right: 90, fontFamily: FONTS.body, fontSize: 34, lineHeight: 1.5, color: BRAND.slateLight, opacity: fade(f, T.summary + 86, T.summary + 98) }}>
            研究比較的是很多人共用的地址，和一般的地址。<br />實測用一台電腦、一個網路，每家的結果可能不同。
          </div>
        </>
      )}
      <KeyPoint hold={KEY_POINT} text={"搗亂的是「一個人」\n被擋的是「整個地址」"} act="warn" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { title: "信出門會「換地址」", detail: "家裡的地址，外面的網站找不到" },
  { title: "很多人「共用一個」", detail: "全家，有時是上百個不認識的人" },
  { title: "一人搗亂，「一起被擋」", detail: "網站看地址，分不出是誰" },
  { title: "可以「不用全擋」", detail: "先證明是真人，或分辨不同的人" },
];

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const stageAt = (t: number) => S0 + Math.round(KEY_POINT.on(t));
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.stage, point: S0 + KEY_POINT.at, blocks: AT.end, end: AT.end }),
  { file: "click.wav", at: 30, volume: 0.45 },
  { file: "alert.wav", at: stageAt(NO), volume: 0.4 },
  { file: "pop.wav", at: stageAt(NO + 26), volume: 0.4 },
  { file: "click.wav", at: stageAt(T.seen + 48), volume: 0.5 },
  { file: "pop.wav", at: stageAt(T.seen + 56), volume: 0.35 },
  ...[0, 2, 4].map((i) => ({ file: "pop.wav", at: stageAt(T.crowd + 8 + i * 5), volume: 0.35 })),
  ...[0, 1, 2, 3].map((i) => ({ file: "click.wav", at: stageAt(T.bad + 14 + i * 10), volume: 0.35 })),
  { file: "alert.wav", at: stageAt(ALL), volume: 0.4 },
  { file: "pop.wav", at: stageAt(T.fix + 58), volume: 0.4 },
  { file: "confirm.wav", at: stageAt(T.fix + 84), volume: 0.4 },
  { file: "success.wav", at: stageAt(T.summary + 10), volume: 0.4 },
];

export const ShareShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.stage, pin: S0 + T.crowd, end: AT.end }}
    captions={CAPTIONS}
    music="share-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.stage} blocks={AT.end} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={18} title={"你沒做壞事\n卻「一起被擋」"} />
      <Times />
    </Sequence>
    <Sequence from={AT.stage} durationInFrames={LEN.stage}>
      <Scene duration={LEN.stage} fadeOut={false}>
        <Stage />
      </Scene>
    </Sequence>
    <Sequence from={AT.end}>
      <EndCard
        duration={LEN.end}
        title="整個一起擋，不公平"
        titleSize={80}
        subtitle="換成你是網站，會怎麼做？"
        chips={["共用地址", "一人搗亂", "全部被擋"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
