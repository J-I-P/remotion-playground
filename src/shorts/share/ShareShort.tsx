// "全家共用一個地址，回信怎麼找到你？" — Ask why #18, a story Short about address sharing
// in home routers (NAPT, RFC 3022). The hero is your computer; the TV shares the router.
// Ask why (home addresses only work at home, so the router rewrites the sender) → Pin it
// down (a number per conversation, kept in a table; the reply is looked up; a stranger's
// letter has no row) → end card. All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see the PR):
// - "號碼" is the port. The letter had one before the router too; it may be replaced so
//   that two devices never use the same one. Only the new one is shown.
// - a row belongs to a conversation, not a device: one computer has many rows.
// - IPv6 needs no sharing, some providers share one address between many homes, and a
//   router can be told to let certain numbers in.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BRAND, FONTS } from "../../brand/tokens";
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
import { HOME, Letter, type Mail, Name, Router, ROUTER, STOP, Table, Tv, TV, Web, WEB, YOU } from "./home";

// Beats inside the stage (frames from the start of the stage scene).
const T = {
  send: 110, // the letter carries a home address: nobody outside can answer it
  swap: 220, // the router rewrites the sender
  num: 330, // and gives it a number, kept in a table
  tv: 450, // same address, another number
  back: 570, // the website answers to the address and the number
  look: 675, // look it up, change it back, hand it over
  stranger: 795, // no row: nobody to give it to
  summary: 920,
};
const KEY_POINT = holdFor(T.stranger);
const LEN = {
  intro: HERO_OPENER_FRAMES,
  hook: 200 + LENS_IN,
  stage: T.summary + KEY_POINT.len + 235,
  end: 180,
};
const { at: AT, total } = timeline(["intro", "hook", "stage", "end"] as const, LEN);
export const SHARE_FRAMES = total;
const XFADE = 10;

const N1 = "50001";
const N2 = "50002";
const FROM = "寄件地址";
const TO = "收件地址";
const you = { x: YOU.x, y: YOU.y - 20 };
const MAILS: Mail[] = [
  { id: "out", from: T.send + 6, to: T.tv - 6, start: you, lane: STOP.home, moves: [[T.swap + 4, T.swap + 32, STOP.router], [T.num + 78, T.num + 104, STOP.web]], label: FROM, reads: [[0, HOME.you], [T.swap + 46, HOME.shared]], number: N1, numberAt: T.num + 12 },
  { id: "tv", from: T.tv + 4, to: T.back - 2, start: TV, lane: STOP.home, moves: [[T.tv + 24, T.tv + 46, STOP.router], [T.tv + 88, T.tv + 110, STOP.web]], label: FROM, reads: [[0, HOME.tv], [T.tv + 54, HOME.shared]], number: N2, numberAt: T.tv + 60 },
  { id: "back", from: T.back + 8, to: T.look + 98, start: WEB, lane: STOP.web, moves: [[T.back + 62, T.back + 92, STOP.router], [T.look + 52, T.look + 74, STOP.home]], end: { at: T.look + 76, ...you }, label: TO, reads: [[0, HOME.shared], [T.look + 36, HOME.you]], number: N1, numberAt: 0 },
  { id: "stranger", from: T.stranger + 6, to: T.summary + 14, start: { x: 960, y: 550 }, lane: STOP.web, moves: [[T.stranger + 26, T.stranger + 52, STOP.router]], drop: T.stranger + 78, label: TO, reads: [[0, HOME.shared]], number: "61234", numberAt: 0 },
];
const ROWS = [
  { at: T.num + 34, number: N1, who: "你", address: HOME.you },
  { at: T.tv + 66, number: N2, who: "電視", address: HOME.tv },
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
  hk(0, 95, ASK, "你開網頁，電視看影片\n從網站看，「地址一樣」"),
  hk(95, 200, ASK, "那網站把資料寄回來\n怎麼知道「要給誰」？"),
  st(0, T.send, ASK, "家裡每台都有自己的地址\n但「只在家裡」有用"),
  st(T.send, T.swap, ASK, "直接寫這個地址寄出去\n網站「沒辦法回信」"),
  st(T.swap, T.num, ASK, "所以路由器會「改掉」它\n換成全家共用的地址"),
  st(T.num, T.tv, PIN, "再配「一個號碼」\n記下這封信是誰寄的"),
  st(T.tv, T.back, PIN, "電視寄信，也換成同一個地址\n但「號碼不同」"),
  st(T.back, T.look, PIN, "網站照著寄件的地方回\n「號碼」也跟著回來"),
  st(T.look, T.stranger, PIN, "路由器查號碼，找到是你\n再把地址「改回來」"),
  st(T.stranger, T.summary, PIN, "沒寄過信，表上就沒有\n陌生的信多半「進不了門」"),
];

// ---------------------------------------------------------------------------
// The stage
// ---------------------------------------------------------------------------
const MOODS: [number, Mood][] = [
  [0, "calm"], [T.send + 40, "worried"], [T.swap + 40, "wonder"], [T.num + 30, "happy"], [T.tv, "calm"], [T.back, "wonder"], [T.look + 30, "happy"], [T.stranger, "calm"], [T.stranger + 78, "sure"],
].map(([at, mood]) => [KEY_POINT.on(at as number), mood as Mood]);

const NOTES: { from: number; to: number; text: string; accent?: boolean }[] = [
  { from: 44, to: T.send, text: "別人家也可能有一樣的" },
  { from: T.send + 44, to: T.swap, text: "這個地址，外面找不到", accent: true },
  { from: T.swap + 46, to: T.num, text: "地址換掉了", accent: true },
];

const Family: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Tv {...TV} />
    <Name x={YOU.x} y={YOU.y + 125} name="你" address={HOME.you} scale={pop(f, 14)} />
    <Name x={TV.x} y={TV.y + 105} name="電視" address={HOME.tv} scale={pop(f, 24)} />
  </>
);

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = KEY_POINT.beatAt(frame);
  return (
    <AbsoluteFill>
      {f < T.summary + 14 && (
        <AbsoluteFill style={{ opacity: 1 - fade(f, T.summary, T.summary + 14) }}>
          <Family f={f} />
          <Router />
          <Name x={ROUTER.x} y={ROUTER.y + 125} name="路由器" address={f >= T.swap ? HOME.shared : undefined} scale={pop(f, T.swap + 20)} accent />
          <Web />
          <Name x={WEB.x} y={WEB.y + 110} name="網站" />
          {f >= T.num && <Table f={f} at={T.num + 20} rows={ROWS} hot={inside(f, T.look + 12, T.stranger) ? N1 : undefined} />}
          {NOTES.map((n) => inside(f, n.from, n.to) && <At key={n.text} x={540} y={1330} scale={pop(f, n.from)}><Tag text={n.text} accent={n.accent} size={48} /></At>)}
          {inside(f, T.stranger + 60, T.summary + 14) && <At x={540} y={1570} scale={pop(f, T.stranger + 60)}><Tag text="61234？表上沒有" accent size={48} /></At>}
          <Hero3D x={YOU.x} y={YOU.y} size={120} beats={MOODS} opacity={KEY_POINT.heroOpacity(frame)} />
          {MAILS.map((m) => <Letter key={m.id} f={f} mail={m} />)}
        </AbsoluteFill>
      )}
      {f >= T.summary && <SummaryList frame={f - T.summary} title="回信怎麼找到你？" rows={SUMMARY} until={LEN.stage - BLOCKS_CUT - KEY_POINT.on(T.summary)} />}
      <KeyPoint hold={KEY_POINT} text={"網站只看到同一個地址\n「路由器」才記得是你"} act="thumb" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { title: "家裡的地址「只在家裡用」", detail: "外面的網站找不到它" },
  { title: "出門前「換成共用的」", detail: "路由器改掉寄件地址" },
  { title: "再配「一個號碼」", detail: "就是連接埠（port），記在表上" },
  { title: "回信「照號碼查」", detail: "太久沒用，那一行就會清掉" },
];

// ---------------------------------------------------------------------------
// Hook: three screens, one address
// ---------------------------------------------------------------------------
const Hook: React.FC = () => {
  const f = Math.max(0, useCurrentFrame() - LENS_IN);
  return (
    <Scene duration={LEN.hook + XFADE}>
      <Tv {...TV} />
      <Name x={YOU.x} y={YOU.y + 105} name="你" />
      <Name x={TV.x} y={TV.y + 90} name="電視" />
      <Router />
      <Name x={ROUTER.x} y={ROUTER.y + 105} name="路由器" />
      <Web />
      <Name x={WEB.x} y={WEB.y + 110} name="網站" />
      <At x={WEB.x - 20} y={680} scale={pop(f, 30)} opacity={1 - fade(f, 90, 98)}><Tag text="都是同一家？" size={44} /></At>
      {f >= 100 && (
        <At x={WEB.x + (ROUTER.x - WEB.x) * prog(f, [108, 140])} y={ROUTER.y - 190} scale={pop(f, 100)}>
          <div style={{ width: 130, height: 92, borderRadius: 14, backgroundColor: BRAND.paper, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 60, color: BRAND.navy }}>?</div>
        </At>
      )}
      <At x={540} y={1330} scale={pop(f, 142)}><Tag text="給你，還是給電視？" accent size={52} /></At>
      <Hero3D x={YOU.x} y={YOU.y} size={120} beats={[[0, "happy"], [LENS_IN + 100, "wonder"]]} />
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const stageAt = (t: number) => S0 + Math.round(KEY_POINT.on(t));
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.hook, point: S0 + KEY_POINT.at, blocks: AT.end, end: AT.end }),
  { file: "pop.wav", at: H0 + 30, volume: 0.4 },
  { file: "pop.wav", at: H0 + 142, volume: 0.4 },
  { file: "pop.wav", at: stageAt(14), volume: 0.35 },
  { file: "pop.wav", at: stageAt(24), volume: 0.35 },
  { file: "alert.wav", at: stageAt(T.send + 44), volume: 0.3 },
  { file: "click.wav", at: stageAt(T.swap + 46), volume: 0.45 },
  { file: "pop.wav", at: stageAt(T.num + 12), volume: 0.4 },
  { file: "click.wav", at: stageAt(T.num + 34), volume: 0.45 },
  { file: "click.wav", at: stageAt(T.tv + 54), volume: 0.45 },
  { file: "click.wav", at: stageAt(T.tv + 66), volume: 0.4 },
  { file: "pop.wav", at: stageAt(T.back + 8), volume: 0.4 },
  { file: "click.wav", at: stageAt(T.look + 12), volume: 0.45 },
  { file: "confirm.wav", at: stageAt(T.look + 90), volume: 0.4 },
  { file: "alert.wav", at: stageAt(T.stranger + 78), volume: 0.35 },
  { file: "success.wav", at: stageAt(T.summary + 10), volume: 0.4 },
];

export const ShareShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.num, end: AT.end }}
    captions={CAPTIONS}
    music="share-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.hook} blocks={AT.end} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={18} title={"全家共用一個地址\n回信「怎麼找到你」？"} />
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
        title="記得你的，是路由器"
        titleSize={80}
        subtitle="那朋友要怎麼連進你家的電腦？"
        chips={["換地址", "配號碼", "查表轉交"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
