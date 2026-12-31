// "開了無痕模式，誰還看得到？" — Ask why #19, a story Short about what private browsing
// does not hide. The hero is you, looking for a birthday present.
// Ask why (incognito wipes this computer's notes; the letter still has to travel) →
// Pin it down (the text is locked, the site's name on the first message is not, so the
// Wi-Fi owner and the phone company see where; the site sees everything) → end card.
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
import { History, Letter, Road, type Seen, SeenTable, YOU } from "./road";

// Beats inside the stage (frames from the start of the stage scene).
const T = {
  wipe: 0, // incognito wipes this computer's notes
  next: 105, // the next person finds nothing
  road: 210, // but the letter still travels past everyone
  lock: 330, // its text is locked
  name: 440, // the name on the outside is not
  owner: 555, // so they know which site
  site: 675, // the site sees it all
  summary: 795,
};
const KEY_POINT = holdFor(T.site);
const LEN = {
  intro: HERO_OPENER_FRAMES,
  hook: 200 + LENS_IN,
  stage: T.summary + KEY_POINT.len + 235,
  end: 180,
};
const { at: AT, total } = timeline(["intro", "hook", "stage", "end"] as const, LEN);
export const PRIVATE_FRAMES = total;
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
  hk(0, 95, ASK, "想偷偷挑生日禮物\n於是開了「無痕模式」"),
  hk(95, 200, ASK, "這樣就真的\n「沒有人知道」了嗎？"),
  st(T.wipe, T.next, ASK, "無痕會清掉的\n是「這台電腦」上的紀錄"),
  st(T.next, T.road, ASK, "所以下一個用電腦的人\n「看不到」你去過哪裡"),
  st(T.road, T.lock, ASK, "可是要看網站，信還是得寄出去\n「一路經過」好幾個人"),
  st(T.lock, T.name, PIN, "信的內容有「上鎖」\n路上的人看不到你在看什麼"),
  st(T.name, T.owner, PIN, "但第一封信的外面\n多半寫著「網站的名字」"),
  st(T.owner, T.site, PIN, "Wi-Fi 的主人和電信公司\n看得到你「去了哪裡」"),
  st(T.site, T.summary, PIN, "網站本來就看得到你來過\n「登入」了，還知道你是誰"),
];

// ---------------------------------------------------------------------------
// The stage
// ---------------------------------------------------------------------------
const MOODS: [number, Mood][] = [
  [0, "calm"], [T.wipe + 60, "happy"], [T.road, "wonder"], [T.lock + 14, "sure"], [T.name + 14, "alarmed"], [T.owner, "worried"], [T.site, "calm"],
].map(([at, mood]) => [KEY_POINT.on(at as number), mood as Mood]);

const SEEN: Seen[] = [
  { at: T.lock + 24, who: "下一個用電腦的人", name: false, nameAt: T.lock + 32, page: false, pageAt: T.lock + 40 },
  { at: T.lock + 52, who: "Wi-Fi 主人、電信公司", name: true, nameAt: T.owner + 14, page: false, pageAt: T.lock + 62 },
  { at: T.site + 8, who: "網站自己", name: true, nameAt: T.site + 18, page: true, pageAt: T.site + 28 },
];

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
  const hot = (i: number) => (i < 2 ? inside(f, T.owner, T.site) || inside(f, T.road + (i ? 88 : 54), T.road + (i ? 116 : 80)) : f >= T.site + 24);
  return (
    <AbsoluteFill>
      {f < T.summary + 14 && (
        <AbsoluteFill style={{ opacity: 1 - fade(f, T.summary, T.summary + 14) }}>
          {f < T.road + 10 && (
            <AbsoluteFill style={{ opacity: 1 - fade(f, T.road, T.road + 10) }}>
              <History f={f} at={8} wipe={T.wipe + 50} />
              {f >= T.next + 12 && <At x={600} y={1130} scale={pop(f, T.next + 12)}><Tag text="沒有紀錄，也猜不到禮物" accent size={48} /></At>}
            </AbsoluteFill>
          )}
          {f >= T.road && <Road hot={hot} shown={fade(f, T.road, T.road + 12)} />}
          {inside(f, T.road + 24, T.lock) && <At x={540} y={1260} scale={pop(f, T.road + 24)}><Tag text="無痕管不到這段路" accent size={48} /></At>}
          {f >= T.lock && <SeenTable f={f} at={T.lock + 14} rows={SEEN} />}
          {inside(f, T.name + 20, T.owner) && <At x={540} y={1560} scale={pop(f, T.name + 20)}><Tag text="要先說找誰，對方才知道怎麼回" size={44} /></At>}
          <Hero3D x={YOU.x} y={YOU.y} size={125} beats={MOODS} opacity={KEY_POINT.heroOpacity(frame)} />
          {f >= T.road && <At x={YOU.x} y={1028}><div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 38, color: COLORS.fg, opacity: fade(f, T.road, T.road + 12) }}>你</div></At>}
          {f >= T.road + 14 && <Letter {...letterAt(f)} f={f} lockAt={T.lock + 8} nameAt={T.name + 14} />}
        </AbsoluteFill>
      )}
      {f >= T.summary && <SummaryList frame={f - T.summary} title="無痕模式藏了什麼？" rows={SUMMARY} until={LEN.stage - BLOCKS_CUT - KEY_POINT.on(T.summary)} />}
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
// Hook: a dark window, and a secret
// ---------------------------------------------------------------------------
const Hook: React.FC = () => {
  const f = Math.max(0, useCurrentFrame() - LENS_IN);
  const dark = prog(f, [30, 48]);
  return (
    <Scene duration={LEN.hook + XFADE}>
      <At x={540} y={740}>
        <div style={{ position: "relative", width: 860, height: 500, borderRadius: 30, overflow: "hidden", border: `7px solid ${BRAND.slateLight}`, backgroundColor: BRAND.paper, fontFamily: FONTS.body }}>
          <div style={{ position: "absolute", inset: 0, backgroundColor: "#060C14", clipPath: `circle(${dark * 110}% at 50% 0%)` }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 74, borderBottom: `6px solid ${BRAND.slateLight}`, display: "flex", alignItems: "center", gap: 16, paddingLeft: 28 }}>
            {[0, 1, 2].map((i) => <div key={i} style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: COLORS.accent }} />)}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center", fontWeight: 700, fontSize: 76, color: dark > 0.5 ? BRAND.paper : BRAND.navy }}>{dark > 0.5 ? "無痕模式" : "生日禮物"}</div>
        </div>
      </At>
      <Hero3D x={540} y={1245} size={170} beats={[[0, "calm"], [LENS_IN + 44, "sure"], [LENS_IN + 100, "wonder"]]} />
      <At x={540} y={1465} scale={pop(f, 104)}><Tag text="真的沒有人？" accent size={50} /></At>
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const stageAt = (t: number) => S0 + Math.round(KEY_POINT.on(t));
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.hook, point: S0 + KEY_POINT.at, blocks: AT.end, end: AT.end }),
  { file: "click.wav", at: H0 + 30, volume: 0.45 },
  { file: "pop.wav", at: H0 + 104, volume: 0.4 },
  { file: "pop.wav", at: stageAt(8), volume: 0.4 },
  { file: "confirm.wav", at: stageAt(T.wipe + 88), volume: 0.35 },
  { file: "pop.wav", at: stageAt(T.next + 12), volume: 0.4 },
  { file: "pop.wav", at: stageAt(T.road + 24), volume: 0.4 },
  { file: "click.wav", at: stageAt(T.road + 54), volume: 0.4 },
  { file: "click.wav", at: stageAt(T.road + 88), volume: 0.4 },
  { file: "click.wav", at: stageAt(T.lock + 12), volume: 0.5 },
  { file: "alert.wav", at: stageAt(T.name + 14), volume: 0.35 },
  { file: "pop.wav", at: stageAt(T.owner + 14), volume: 0.4 },
  { file: "pop.wav", at: stageAt(T.site + 18), volume: 0.4 },
  { file: "pop.wav", at: stageAt(T.site + 28), volume: 0.4 },
  { file: "success.wav", at: stageAt(T.summary + 10), volume: 0.4 },
];

export const PrivateShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.lock, end: AT.end }}
    captions={CAPTIONS}
    music="private-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.hook} blocks={AT.end} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={19} title={"開了無痕模式\n「誰還看得到」你？"} />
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
        title="無痕，不是隱形"
        titleSize={84}
        subtitle="那網站的名字，也能鎖起來嗎？"
        chips={["電腦清掉", "內容上鎖", "名字露出"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
