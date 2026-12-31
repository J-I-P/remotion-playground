// "開了無痕，網站名字照樣露出來" — Ask why #19, a story Short about what private browsing
// does not hide. The hero is you, looking for a birthday present.
// Opener (the result first: the name is on the outside) → Ask why (incognito wipes this
// computer, so he feels safe; then the Wi-Fi owner names the site) → Pin it down (the
// letter passes others; its text is locked, the name is not; the site sees everything)
// → end card.
// All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see the PR):
// - the name is the server name in the first message of HTTPS (SNI). Newer sites and
//   browsers can lock it too (ECH), and a VPN moves who gets to see it.
// - the name can also leak through the DNS question before it. Not shown.
// - "看不到" for the next person holds for the browser's own notes: downloads and
//   bookmarks stay, and so does anything a school or company has installed.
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
import { Bubble, History, Letter, Road, type Seen, SeenTable, SITE, YOU } from "./road";

// Beats inside the stage (frames from the start of the stage scene).
const T = {
  safe: LENS_IN, // incognito wipes this computer's notes, so he feels safe
  found: 135, // the Wi-Fi owner names the site
  road: 255, // the letter travels past others
  lock: 365, // its text is locked
  name: 480, // the name on the outside is not
  site: 610, // the site sees it all
  summary: 735,
};
const KEY_POINT = holdFor(T.site);
const LEN = { intro: HERO_OPENER_FRAMES, stage: T.summary + KEY_POINT.len + 270, end: 180 };
const { at: AT, total } = timeline(["intro", "stage", "end"] as const, LEN);
export const PRIVATE_FRAMES = total;

// ---------------------------------------------------------------------------
// Captions
// ---------------------------------------------------------------------------
const S0 = AT.stage;
const ASK = "// Ask why";
const PIN = "// Pin it down";
const st = (from: number, to: number, label: string, text: string): Caption => ({ from: S0 + KEY_POINT.on(from), to: S0 + KEY_POINT.until(to), label, text });
const CAPTIONS: Caption[] = [
  st(T.safe, T.found, ASK, "偷偷挑生日禮物，開了「無痕」\n電腦裡的紀錄會清掉"),
  st(T.found, T.road, ASK, "一回頭，Wi-Fi 的主人\n「看得到」你去了哪個網站"),
  st(T.road, T.lock, PIN, "因為要看網站，信就得寄出去\n「一路經過」別人的手"),
  st(T.lock, T.name, PIN, "信的內容「有上鎖」\n路上的人看不到你在看什麼"),
  st(T.name, T.site, PIN, "但第一封信的外面\n多半寫著「網站的名字」"),
  st(T.site, T.summary, PIN, "網站當然也知道你來過\n「登入」了，還知道你是誰"),
];

// ---------------------------------------------------------------------------
// The stage
// ---------------------------------------------------------------------------
const SEEN_AT = T.found + 34; // he looks around and freezes
const MOODS: [number, Mood][] = [
  [0, "sure"], [T.safe + 66, "happy"], [T.found, "calm"], [SEEN_AT, "alarmed"], [T.found + 80, "worried"],
  [T.road, "wonder"], [T.lock + 14, "sure"], [T.name + 14, "alarmed"], [T.name + 60, "worried"], [T.site, "calm"],
];

const SEEN: Seen[] = [
  { at: T.lock + 24, who: "下一個用電腦的人", name: false, nameAt: T.lock + 32, page: false, pageAt: T.lock + 40 },
  { at: T.lock + 52, who: "Wi-Fi 主人、電信公司", name: true, nameAt: T.name + 40, page: false, pageAt: T.lock + 62 },
  { at: T.site + 8, who: "網站自己", name: true, nameAt: T.site + 18, page: true, pageAt: T.site + 28 },
];

// He walks from the computer to the start of the road, and gets smaller on the way.
const WALK = [T.found + 2, T.found + 30] as const;
const You: React.FC<{ f: number; opacity: number }> = ({ f, opacity }) => {
  const now = moodAt(f, MOODS);
  const act = acting(now.mood, f - now.since);
  const p = prog(f, WALK);
  const step = inside(f, ...WALK) ? walk(f - WALK[0], 5) : undefined;
  const energy = step ? 0 : 0.5;
  return (
    <HeroPose
      x={540 + (YOU.x - 540) * p}
      y={1250 + (YOU.y - 1250) * p}
      size={Math.round(190 + (125 - 190) * p)}
      opacity={opacity}
      mood={now.mood}
      from={now.from}
      turn={now.turn}
      hop={step ? step.hop : act.hop * energy}
      lean={step ? step.lean : act.lean * energy}
      squash={act.squash * energy}
      pitch={act.pitch * energy}
      roll={act.roll * energy}
      // walks off whistling, then turns around
      yaw={kf(f, [[WALK[0], 0.25], [WALK[0] + 6, -0.9], [SEEN_AT - 4, -0.9], [SEEN_AT + 3, 0.7], [T.road, 0.4]]) + act.yaw * energy}
      sway={Math.sin(f / 6) * 0.05}
      {...(step ? { legs: step.legs, arms: step.arms } : {})}
    />
  );
};

// Where the letter is: out of you, past the first two, then on to the website.
const LANE = 610;
const letterAt = (f: number) => {
  const out = prog(f, [T.road + 14, T.road + 34]);
  let x = YOU.x + (250 - YOU.x) * out;
  const y = YOU.y + (LANE - YOU.y) * out;
  for (const [a, b, to] of [[T.road + 44, T.road + 66, 400], [T.road + 78, T.road + 100, 530], [T.site + 6, T.site + 30, 820]]) x += (to - x) * prog(f, [a, b]);
  return { x, y, scale: 0.3 + 0.7 * out };
};

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = KEY_POINT.beatAt(frame);
  const hot = (i: number) =>
    i < 2 ? (i === 0 && inside(f, SEEN_AT - 8, T.road)) || inside(f, T.name + 30, T.site) || inside(f, T.road + (i ? 88 : 54), T.road + (i ? 116 : 80)) : f >= T.site + 24;
  return (
    <AbsoluteFill>
      {f < T.summary + 14 && (
        <AbsoluteFill style={{ opacity: 1 - fade(f, T.summary, T.summary + 14) }}>
          {f < T.found + 12 && (
            <AbsoluteFill style={{ opacity: 1 - fade(f, T.found, T.found + 12) }}>
              <History f={f} at={4} wipe={T.safe + 40} />
              <At x={540} y={1475} scale={pop(f, T.safe + 70)}><Tag text="這樣就沒人知道了！" size={50} /></At>
            </AbsoluteFill>
          )}
          {f >= T.found + 10 && <Road hot={hot} shown={fade(f, T.found + 10, T.found + 24)} />}
          {inside(f, SEEN_AT - 8, T.road) && <At x={590} y={690} scale={pop(f, SEEN_AT - 8)}><Bubble text={`你剛剛去了 ${SITE}？`} /></At>}
          {inside(f, SEEN_AT + 26, T.road) && <At x={540} y={1260} scale={pop(f, SEEN_AT + 26)}><Tag text="不是清掉了嗎？" size={50} /></At>}
          {inside(f, T.road + 24, T.lock) && <At x={540} y={1260} scale={pop(f, T.road + 24)}><Tag text="無痕管不到這段路" accent size={48} /></At>}
          {f >= T.lock && <SeenTable f={f} at={T.lock + 14} rows={SEEN} />}
          {inside(f, T.name + 20, T.site) && <At x={540} y={1560} scale={pop(f, T.name + 20)}><Tag text="要先說找誰，對方才知道怎麼回" size={44} /></At>}
          <You f={f} opacity={KEY_POINT.heroOpacity(frame)} />
          {f >= WALK[1] && <At x={YOU.x} y={1028}><div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 38, color: COLORS.fg, opacity: fade(f, WALK[1], WALK[1] + 10) }}>你</div></At>}
          {f >= T.road + 14 && <Letter {...letterAt(f)} f={f} lockAt={T.lock + 8} nameAt={T.name + 14} />}
        </AbsoluteFill>
      )}
      {f >= T.summary && (
        <>
          <SummaryList frame={f - T.summary} title="無痕模式藏了什麼？" rows={SUMMARY} until={LEN.stage - BLOCKS_CUT - KEY_POINT.on(T.summary)} />
          <div style={{ position: "absolute", top: 1360, left: 90, right: 90, fontFamily: FONTS.body, fontSize: 34, lineHeight: 1.5, color: BRAND.slateLight, opacity: fade(f, T.summary + 86, T.summary + 98) }}>
            實測條件：Chrome 連到同一台電腦上的測試網站。<br />有些網站已經能把名字也鎖起來。
          </div>
        </>
      )}
      <KeyPoint hold={KEY_POINT} text={"無痕藏的是「電腦裡」\n不是「路上」"} act="look" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { title: "電腦裡的紀錄「會清掉」", detail: "無痕視窗全部關掉之後" },
  { title: "信的內容「有上鎖」", detail: "網址是 https 開頭的時候" },
  { title: "網站的名字「多半沒鎖」", detail: "用 Chrome 實測，第一封信就看得到" },
  { title: "網站「知道你來過」", detail: "登入之後，還知道是誰" },
];

// ---------------------------------------------------------------------------
// The opener's result: what is on the outside of the first letter
// ---------------------------------------------------------------------------
const Proof: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <At x={540} y={1276} scale={pop(f, 14)}>
      <div style={{ display: "flex", alignItems: "center", gap: 28, whiteSpace: "nowrap", fontFamily: FONTS.body }}>
        <div style={{ padding: "16px 34px", borderRadius: 18, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 60, backgroundColor: f >= 30 ? COLORS.accent : BRAND.slateLight, color: f >= 30 ? COLORS.onAccent : BRAND.navy, transform: `scale(${1 + 0.12 * (pop(f, 30) - fade(f, 40, 48))})` }}>{SITE}</div>
        <div style={{ fontWeight: 700, fontSize: 38, lineHeight: 1.35, color: COLORS.fg }}>
          第一封信
          <div style={{ fontWeight: 400, color: COLORS.muted }}>Chrome 實測</div>
        </div>
      </div>
    </At>
  );
};

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const stageAt = (t: number) => S0 + Math.round(KEY_POINT.on(t));
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.stage, point: S0 + KEY_POINT.at, blocks: AT.end, end: AT.end }),
  { file: "click.wav", at: 30, volume: 0.45 },
  { file: "confirm.wav", at: stageAt(T.safe + 78), volume: 0.35 },
  { file: "alert.wav", at: stageAt(SEEN_AT - 8), volume: 0.35 },
  { file: "pop.wav", at: stageAt(SEEN_AT + 26), volume: 0.4 },
  { file: "pop.wav", at: stageAt(T.road + 24), volume: 0.4 },
  { file: "click.wav", at: stageAt(T.road + 54), volume: 0.4 },
  { file: "click.wav", at: stageAt(T.road + 88), volume: 0.4 },
  { file: "click.wav", at: stageAt(T.lock + 12), volume: 0.5 },
  { file: "alert.wav", at: stageAt(T.name + 14), volume: 0.35 },
  { file: "pop.wav", at: stageAt(T.name + 40), volume: 0.4 },
  { file: "pop.wav", at: stageAt(T.site + 18), volume: 0.4 },
  { file: "pop.wav", at: stageAt(T.site + 28), volume: 0.4 },
  { file: "success.wav", at: stageAt(T.summary + 10), volume: 0.4 },
];

export const PrivateShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.stage, pin: S0 + T.road, end: AT.end }}
    captions={CAPTIONS}
    music="private-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.stage} blocks={AT.end} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={19} title={"開了無痕\n「網站名字」照樣露出來"} />
      <Proof />
    </Sequence>
    <Sequence from={AT.stage} durationInFrames={LEN.stage}>
      <Scene duration={LEN.stage} fadeOut={false}>
        <Stage />
      </Scene>
    </Sequence>
    <Sequence from={AT.end}>
      <EndCard
        duration={LEN.end}
        title="無痕，不是隱形"
        titleSize={84}
        subtitle="那網站的名字，也能鎖起來嗎？"
        chips={["電腦清掉", "內容上鎖", "名字露出"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
