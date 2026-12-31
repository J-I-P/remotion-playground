// "開了無痕，網站名字照樣露出來" — Ask why #19, a story Short about what private browsing
// does not hide. The hero is you, looking for a birthday present.
// Opener (the result first: the name is on the outside) → Ask why (incognito wipes this
// computer, so he feels safe; then the Wi-Fi owner names the site; the text is locked, the
// name is not, and it gives the secret away) → Pin it down (why not: one address holds many sites, and without a name the
// door stays shut; ECH locks the name with the building's own lock) → end card.
// All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see docs/evidence/PrivateShort):
// - the name is the server name in the first message of HTTPS (SNI). It can also leak
//   through the DNS question before it. Not shown.
// - some servers answer with a default site when no name is given. The one measured refuses.
// - with ECH the outside still names the provider ("the building"), RFC 9849.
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
import { Bubble, Building, History, Letter, Road, SITE, YOU } from "./road";

// Beats inside the stage (frames from the start of the stage scene).
const T = {
  safe: LENS_IN, // incognito wipes this computer's notes, so he feels safe
  found: 125, // the Wi-Fi owner names the site
  open: 240, // the text is locked, the name is not
  guess: 355, // the name alone is enough to guess the secret
  why: 465, // one address, many sites
  shut: 590, // no name: refused
  ech: 715, // the building's lock hides the name
  summary: 865,
};
const KEY_POINT = holdFor(T.ech);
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
  st(T.found, T.open, ASK, "一回頭，Wi-Fi 的主人\n「看得到」你去了哪個網站"),
  st(T.open, T.guess, ASK, "信會經過他的手，內容有上鎖\n「網站的名字」卻沒鎖"),
  st(T.guess, T.why, ASK, "看不到內容，但光看名字\n就猜得到「你在挑禮物」"),
  st(T.why, T.shut, PIN, "為什麼不一起鎖？一個地址\n像一棟大樓，住了「很多網站」"),
  st(T.shut, T.ech, PIN, "不寫名字，寄寄看\n真的網站「直接拒絕」"),
  st(T.ech, T.summary, PIN, "新做法：先用「大樓的鎖」\n把網站的名字也鎖進去"),
];

// ---------------------------------------------------------------------------
// The stage
// ---------------------------------------------------------------------------
const SEEN_AT = T.found + 34; // he looks around and freezes
const HIT = T.shut + 50; // the letter with no name bounces off the door
const MOODS: [number, Mood][] = [
  [0, "sure"], [T.safe + 66, "happy"], [T.found, "calm"], [SEEN_AT, "alarmed"], [T.found + 80, "worried"],
  [T.open, "sure"], [T.open + 62, "alarmed"], [T.guess + 34, "worried"], [T.why, "wonder"], [T.shut, "sure"], [HIT, "alarmed"], [HIT + 40, "worried"], [T.ech, "calm"], [T.ech + 60, "happy"],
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
      yaw={kf(f, [[WALK[0], 0.25], [WALK[0] + 6, -0.9], [SEEN_AT - 4, -0.9], [SEEN_AT + 3, 0.7], [T.open, 0.4]]) + act.yaw * energy}
      sway={Math.sin(f / 6) * 0.05}
      {...(step ? { legs: step.legs, arms: step.arms } : {})}
    />
  );
};

// The letter hangs over the Wi-Fi owner. Without a name it runs at the building and bounces.
const LANE = 610;
const letterAt = (f: number) => {
  const out = prog(f, [T.open + 6, T.open + 28]);
  const rush = kf(f, [[HIT - 14, 0], [HIT, 1], [HIT + 14, 0]]);
  const shake = inside(f, HIT, HIT + 20) ? 8 * Math.sin(f * 2.4) : 0;
  const aside = prog(f, [T.guess, T.guess + 16]) - prog(f, [T.why - 12, T.why + 2]); // room for what the owner says
  return { x: YOU.x + (400 - YOU.x) * out + 95 * rush + shake + 450 * aside, y: YOU.y + (LANE - YOU.y) * out, scale: 0.3 + 0.7 * out };
};

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = KEY_POINT.beatAt(frame);
  const hot = (i: number) => i === 0 && (inside(f, SEEN_AT - 8, T.open) || inside(f, T.open + 62, T.why));
  const rest = 1 - fade(f, T.why, T.why + 12); // the others on the road make room for the building
  const noName = inside(f, T.shut + 10, T.ech);
  const wrapped = f >= T.ech + 26;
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
          {f >= T.found + 10 && <Road hot={hot} shown={fade(f, T.found + 10, T.found + 24)} rest={rest} />}
          {inside(f, SEEN_AT - 8, T.open) && <At x={590} y={690} scale={pop(f, SEEN_AT - 8)}><Bubble text={`你剛剛去了 ${SITE}？`} /></At>}
          {inside(f, SEEN_AT + 26, T.open) && <At x={540} y={1260} scale={pop(f, SEEN_AT + 26)}><Tag text="不是清掉了嗎？" size={50} /></At>}
          {inside(f, T.open + 66, T.guess) && <At x={540} y={1260} scale={pop(f, T.open + 66)}><Tag text="去了哪裡，寫在外面" accent size={50} /></At>}
          {inside(f, T.guess + 18, T.why - 8) && <At x={465} y={690} scale={pop(f, T.guess + 18)}><Bubble text="要送我的嗎？" /></At>}
          {inside(f, T.guess + 48, T.why) && <At x={540} y={1260} scale={pop(f, T.guess + 48)}><Tag text="驚喜沒了……" size={50} /></At>}
          {f >= T.why && <Building f={f} at={T.why + 6} lit={inside(f, T.shut, T.ech) ? "none" : "all"} />}
          {inside(f, T.why + 60, T.shut) && <At x={540} y={1440} scale={pop(f, T.why + 60)}><Tag text="要先說找誰，才知道該誰回信" size={48} /></At>}
          {inside(f, HIT, T.ech) && <At x={790} y={610} scale={pop(f, HIT)}><Bubble text="你要找誰？" /></At>}
          {inside(f, HIT + 22, T.ech) && <At x={540} y={1440} scale={pop(f, HIT + 22)}><Tag text="實測 example.com：3 次都不接" accent size={48} /></At>}
          {inside(f, T.ech + 60, T.summary + 14) && <At x={540} y={1440} scale={pop(f, T.ech + 60)}><Tag text="外面只看得到是哪棟大樓" accent size={48} /></At>}
          <You f={f} opacity={KEY_POINT.heroOpacity(frame)} />
          {f >= WALK[1] && <At x={YOU.x} y={1028}><div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 38, color: COLORS.fg, opacity: fade(f, WALK[1], WALK[1] + 10) }}>你</div></At>}
          {f >= T.open + 6 && (
            <Letter
              {...letterAt(f)}
              f={f}
              lockAt={T.open + 36}
              nameAt={f >= T.ech ? T.ech + 26 : T.open + 62}
              name={noName ? "" : wrapped ? "這棟大樓" : SITE}
              inside={wrapped ? "名字和內容" : undefined}
            />
          )}
        </AbsoluteFill>
      )}
      {f >= T.summary && (
        <>
          <SummaryList frame={f - T.summary} title="無痕模式藏了什麼？" rows={SUMMARY} until={LEN.stage - BLOCKS_CUT - KEY_POINT.on(T.summary)} />
          <div style={{ position: "absolute", top: 1360, left: 90, right: 90, fontFamily: FONTS.body, fontSize: 34, lineHeight: 1.5, color: BRAND.slateLight, opacity: fade(f, T.summary + 86, T.summary + 98) }}>
            露出名字，是用 Chrome 連自己電腦上的測試網站測的。<br />不說名字，有些網站不會拒絕，會給預設的那一家。
          </div>
        </>
      )}
      <KeyPoint hold={KEY_POINT} text={"要先說「找誰」\n才能開始「上鎖」"} act="look" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { title: "電腦裡的紀錄「會清掉」", detail: "無痕視窗全部關掉之後" },
  { title: "內容有鎖，「名字沒鎖」", detail: "光看名字，常常就猜得到你在做什麼" },
  { title: "要先說「找誰」", detail: "一個地址，常常住了很多網站" },
  { title: "名字「也能鎖」了", detail: "叫 ECH，瀏覽器和網站都要支援" },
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
  { file: "click.wav", at: stageAt(T.open + 40), volume: 0.5 },
  { file: "alert.wav", at: stageAt(T.open + 62), volume: 0.35 },
  { file: "pop.wav", at: stageAt(T.guess + 18), volume: 0.45 },
  { file: "pop.wav", at: stageAt(T.why + 6), volume: 0.4 },
  { file: "pop.wav", at: stageAt(T.why + 60), volume: 0.4 },
  { file: "alert.wav", at: stageAt(HIT), volume: 0.4 },
  { file: "pop.wav", at: stageAt(HIT + 22), volume: 0.4 },
  { file: "click.wav", at: stageAt(T.ech + 26), volume: 0.5 },
  { file: "confirm.wav", at: stageAt(T.ech + 60), volume: 0.35 },
  { file: "success.wav", at: stageAt(T.summary + 10), volume: 0.4 },
];

export const PrivateShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.stage, pin: S0 + T.why, end: AT.end }}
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
        title="只藏內容，不算隱私"
        titleSize={84}
        subtitle="看不到內容，但看得到你去哪。你覺得算嗎？"
        chips={["內容上鎖", "名字沒鎖", "一猜就中"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
