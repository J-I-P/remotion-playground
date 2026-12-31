// "網站換了新圖，你為什麼還看到舊的？" — Ask why #13, a story Short about the
// browser cache. A shop's site shows one photo. The hero (the viewer's own
// computer) keeps a copy in a cabinet, with a use-by note from the site.
// Ask why (within the time limit he never asks, so he can't know) → Pin it down
// (past it, he asks; unchanged means "keep using it") → Build it (real Chrome,
// five ways to open the page) → end card. All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see the PR):
// - the site gives a clear time limit (Cache-Control: max-age). Without one, a
//   browser may guess one (RFC 9111 section 4.2.2). no-cache and no-store sites
//   are asked every time.
// - only the browser's own copy. A CDN or proxy on the way can keep one too.
// - "這張還能用嗎？" is a conditional request with an ETag or a date, and "照用" is
//   304 Not Modified (RFC 9111 section 4.3).
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { fade, inside, lerp, pop, prog, timeline, type XY } from "../../story/anim";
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
import { Pic, type Which } from "./pics";
import { REPLAY, Replay } from "./Replay";

// Beats inside the stage (frames from the start of the stage scene).
const T = {
  keep: 115, // a copy goes into the cabinet
  again: 250, // opened again: straight from the cabinet
  swap: 375, // the site changes its photo
  stale: 490, // opened again: the old copy
  expire: 640, // the time limit is up, so he asks
  fresh: 775, // the site sends the new one
  ways: 900, // changed or not, side by side
  rename: 1035, // how a site can hurry it
  summary: 1165,
};
const KEY_POINT = holdFor(T.ways);
const LEN = {
  intro: HERO_OPENER_FRAMES,
  hook: 215 + LENS_IN,
  stage: T.summary + KEY_POINT.len + 235,
  build: REPLAY.len,
  end: 180,
};
const { at: AT, total } = timeline(["intro", "hook", "stage", "build", "end"] as const, LEN);
export const CACHE_FRAMES = total;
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
  hk(0, 105, ASK, "咖啡店的網站換了新圖\n朋友「看到了」"),
  hk(105, 215, ASK, "你打開同一個網站\n為什麼還是「舊的」？"),
  st(0, T.keep, ASK, "第一次打開網頁\n圖要從網站「送過來」"),
  st(T.keep, T.again, ASK, "電腦會順手「留一份」\n網站說，這張可以放 1 天"),
  st(T.again, T.swap, ASK, "下次打開，直接拿這份\n不用再送，「比較快」"),
  st(T.swap, T.stale, ASK, "後來網站換了新圖\n但「沒人通知」你的電腦"),
  st(T.stale, T.expire, ASK, "期限還沒到，它就照用\n所以你看到「舊圖」"),
  st(T.expire, T.fresh, PIN, "期限過了再打開\n電腦才會「問一聲」"),
  st(T.fresh, T.ways, PIN, "圖已經換過\n網站就把「新圖」送來"),
  st(T.ways, T.rename, PIN, "要是沒換過\n網站只回一句「照用」"),
  st(T.rename, T.summary, PIN, "網站急著換圖\n就幫新圖「換個檔名」"),
  ...REPLAY.captions.map((c) => ({ ...c, from: B0 + c.from, to: B0 + c.to })),
];

// ---------------------------------------------------------------------------
// Pieces
// ---------------------------------------------------------------------------
const SITE: XY = { x: 215, y: 670 };
const BOX: XY = { x: 865, y: 670 }; // the cabinet
const HERO = { x: 540, y: 740 };
const PAGE: XY = { x: 540, y: 1330 };
const [SMALL, BIG] = [220, 460];

const Framed: React.FC<{ k: Which; width: number }> = ({ k, width }) => (
  <div style={{ borderRadius: width * 0.05, overflow: "hidden", border: `${Math.max(4, width * 0.014)}px solid ${BRAND.paper}`, boxShadow: "0 8px 22px rgba(0,0,0,0.35)" }}>
    <Pic k={k} width={width} />
  </div>
);
const Place: React.FC<{ at: XY; name: string; hot?: boolean; children?: React.ReactNode }> = ({ at, name, hot = false, children }) => (
  <div style={{ position: "absolute", left: at.x - 150, top: at.y - 170, width: 300, height: 340, boxSizing: "border-box", borderRadius: 26, backgroundColor: COLORS.surface, border: `5px solid ${hot ? COLORS.accent : BRAND.slateLight}` }}>
    <div style={{ marginTop: 14, textAlign: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 40, color: COLORS.fg }}>{name}</div>
    {children}
  </div>
);

// A photo on its way: from p to q, changing size.
const Fly: React.FC<{ f: number; at: number; len?: number; p: XY; q: XY; k: Which; from: number; to: number; arc?: number }> = ({ f, at, len = 40, p, q, k, from, to, arc = 90 }) => {
  if (!inside(f, at, at + len)) return null;
  const t = prog(f, [at, at + len]);
  const xy = lerp(p, q, t, arc);
  return (
    <At x={xy.x} y={xy.y}>
      <Framed k={k} width={from + (to - from) * t} />
    </At>
  );
};
const PIC_SITE = { x: SITE.x, y: SITE.y + 15 };
const PIC_BOX = { x: BOX.x, y: BOX.y + 5 };
const PIC_PAGE = { x: PAGE.x, y: PAGE.y + 26 };

// What the page shows: [from, until, photo]
const SHOWN: [number, number, Which][] = [
  [60, T.again - 6, "old"],
  [T.again + 62, T.stale - 6, "old"],
  [T.stale + 62, T.expire - 6, "old"],
  [T.fresh + 60, T.ways, "new"],
];
const LOADS = [0, T.again, T.stale, T.expire]; // the page is opened

const Page: React.FC<{ f: number }> = ({ f }) => {
  const shown = SHOWN.find(([a, b]) => inside(f, a, b));
  const old = shown?.[2] === "old";
  return (
    <>
      <div style={{ position: "absolute", left: 180, top: PAGE.y - 238, width: 720, height: 490, boxSizing: "border-box", borderRadius: 28, backgroundColor: COLORS.surface, border: `5px solid ${BRAND.slateLight}` }}>
        <div style={{ position: "absolute", left: 28, top: 18, right: 28, height: 50, borderRadius: 25, backgroundColor: COLORS.border, display: "flex", alignItems: "center", paddingLeft: 26, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 30, color: COLORS.muted }}>cafe.example</div>
      </div>
      {shown ? (
        <At {...PIC_PAGE}>
          <Framed k={shown[2]} width={BIG} />
        </At>
      ) : (
        <At {...PIC_PAGE}>
          <div style={{ width: BIG, height: BIG * 0.75, borderRadius: 22, border: `5px dashed ${COLORS.border}` }} />
        </At>
      )}
      {LOADS.map((t, i) => inside(f, t + 4, t + 60) && (
        <At key={t} x={PAGE.x} y={PAGE.y + 26} scale={pop(f, t + 4)}>
          <Tag text={i ? "再打開一次" : "第一次打開"} size={40} />
        </At>
      ))}
      {f >= T.stale + 72 && shown && (
        <At x={PIC_PAGE.x + 235} y={PIC_PAGE.y + 172} scale={pop(f, old ? T.stale + 72 : T.fresh + 66)}>
          <Tag text={old ? "還是舊圖" : "新圖"} accent={!old} size={40} />
        </At>
      )}
    </>
  );
};

const ASK_AT = [T.expire + 44, T.expire + 84];
const MOODS: [number, Mood][] = [
  [0, "calm"], [62, "happy"], [T.keep, "calm"], [T.again + 60, "happy"], [T.swap + 20, "plain"], [T.stale + 60, "calm"], [T.expire, "wonder"], [T.fresh + 50, "happy"],
];

const Story: React.FC<{ f: number; heroOpacity: number }> = ({ f, heroOpacity }) => {
  const swapped = f >= T.swap + 26;
  const kept = f >= T.keep + 50;
  const renewed = f >= T.fresh + 100;
  const over = inside(f, T.expire + 6, T.fresh + 100);
  const flip = Math.abs(1 - 2 * fade(f, T.swap + 18, T.swap + 34));
  return (
    <>
      <Place at={SITE} name="網站" hot={inside(f, T.swap + 14, T.stale - 10)}>
        <div style={{ position: "absolute", left: 35, top: 88, transform: `scaleX(${flip})` }}>
          <Framed k={swapped ? "new" : "old"} width={SMALL - 8} />
        </div>
        {swapped && <div style={{ position: "absolute", left: 0, right: 0, bottom: 16, textAlign: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 34, color: COLORS.accent }}>換了新圖</div>}
      </Place>
      <Place at={BOX} name="電腦留的" hot={inside(f, T.keep, T.again)}>
        {kept ? (
          <div style={{ position: "absolute", left: 35, top: 78 }}>
            <Framed k={renewed ? "new" : "old"} width={SMALL - 8} />
          </div>
        ) : (
          <div style={{ position: "absolute", left: 35, top: 78, width: SMALL, height: SMALL * 0.75, boxSizing: "border-box", borderRadius: 12, border: `4px dashed ${COLORS.border}` }} />
        )}
      </Place>
      {kept && (
        <At x={BOX.x} y={BOX.y + 134} scale={pop(f, f < T.expire ? T.keep + 62 : renewed ? T.fresh + 100 : T.expire + 6)}>
          <Tag text={over ? "過期了" : "可以放 1 天"} accent={over} size={34} />
        </At>
      )}
      <Page f={f} />
      {/* site → page, page → cabinet, cabinet → page, then the new one */}
      <Fly f={f} at={20} p={PIC_SITE} q={PIC_PAGE} k={"old"} from={SMALL} to={BIG} arc={0} />
      <Fly f={f} at={T.keep + 10} p={PIC_PAGE} q={PIC_BOX} k={"old"} from={BIG} to={SMALL} arc={0} />
      <Fly f={f} at={T.again + 22} p={PIC_BOX} q={PIC_PAGE} k={"old"} from={SMALL} to={BIG} arc={0} />
      <Fly f={f} at={T.stale + 22} p={PIC_BOX} q={PIC_PAGE} k={"old"} from={SMALL} to={BIG} arc={0} />
      <Fly f={f} at={T.fresh + 20} p={PIC_SITE} q={PIC_PAGE} k="new" from={SMALL} to={BIG} arc={0} />
      <Fly f={f} at={T.fresh + 66} len={34} p={PIC_PAGE} q={PIC_BOX} k="new" from={BIG} to={SMALL} arc={0} />
      <Hero3D {...HERO} size={120} beats={MOODS} tricks={[[T.expire + 90, T.fresh + 16, "loading"]]} opacity={heroOpacity} />
      {inside(f, T.expire + 20, T.fresh + 10) && (
        <At {...lerp({ x: 540, y: 960 }, { x: 260, y: 960 }, prog(f, ASK_AT))} scale={pop(f, T.expire + 20)}>
          <Tag text="這張還能用嗎？" size={38} />
        </At>
      )}
      {inside(f, T.fresh + 10, T.fresh + 66) && (
        <At {...lerp({ x: 260, y: 960 }, { x: 540, y: 960 }, prog(f, [T.fresh + 14, T.fresh + 40]))} scale={pop(f, T.fresh + 10)}>
          <Tag text="換了，新的給你" accent size={38} />
        </At>
      )}
    </>
  );
};

// Changed or not: what travels back.
const ANSWERS = [
  { title: "沒換過", at: T.ways + 6, detail: "只傳一句話，圖用原本那份" },
  { title: "換過了", at: T.ways + 44, detail: "整張新圖重新送一次" },
];
const Answers: React.FC<{ f: number }> = ({ f }) => (
  <>
    {ANSWERS.map((a, i) => {
      const x = 210 + 500 * prog(f, [a.at + 16, a.at + 50]);
      return (
        <div key={a.title} style={{ position: "absolute", left: 90, right: 90, top: 450 + i * 350, height: 320, boxSizing: "border-box", borderRadius: 26, backgroundColor: COLORS.surface, border: `4px solid ${i ? COLORS.border : COLORS.accent}`, opacity: fade(f, a.at, a.at + 10) }}>
          <div style={{ position: "absolute", left: 40, top: 26, fontFamily: FONTS.body, fontWeight: 700, fontSize: 50, color: COLORS.fg }}>{a.title}</div>
          <div style={{ position: "absolute", left: 40, right: 40, top: 168, height: 8, borderRadius: 4, backgroundColor: COLORS.border }} />
          <At x={x} y={172}>{i ? <Framed k="new" width={150} /> : <Tag text="照用" accent size={42} />}</At>
          <div style={{ position: "absolute", left: 40, bottom: 20, fontFamily: FONTS.body, fontSize: 38, color: COLORS.muted }}>{a.detail}</div>
        </div>
      );
    })}
    <div style={{ position: "absolute", left: 90, right: 90, top: 1160, display: "flex", justifyContent: "center", alignItems: "center", gap: 26, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 46, color: COLORS.fg, opacity: fade(f, T.rename, T.rename + 10) }}>
      <span style={{ color: COLORS.muted }}>menu.png</span>
      <span style={{ color: COLORS.accent }}>→</span>
      <span style={{ opacity: fade(f, T.rename + 22, T.rename + 30) }}>menu-2.png</span>
    </div>
  </>
);

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = KEY_POINT.beatAt(frame);
  return (
    <AbsoluteFill>
      {f < T.ways && (
        <AbsoluteFill style={{ opacity: 1 - fade(f, T.ways - 1, T.ways) }}>
          <Story f={f} heroOpacity={KEY_POINT.heroOpacity(frame)} />
        </AbsoluteFill>
      )}
      {f >= T.ways && (
        <AbsoluteFill style={{ opacity: 1 - fade(f, T.summary, T.summary + 14) }}>
          <Answers f={f} />
          <Hero3D x={540} y={1440} size={140} beats={[[KEY_POINT.on(T.ways), "calm"], [KEY_POINT.on(T.ways + 50), "sure"], [KEY_POINT.on(T.rename), "wonder"], [KEY_POINT.on(T.rename + 50), "happy"]]} />
          <At x={540} y={1605} scale={pop(f, T.rename + 50)}>
            <Tag text="沒留過這個檔名，只好去拿" size={42} />
          </At>
        </AbsoluteFill>
      )}
      {f >= T.summary && <SummaryList frame={f - T.summary} title="為什麼還是舊圖？" rows={SUMMARY} until={LEN.stage - BLOCKS_CUT - KEY_POINT.on(T.summary)} />}
      <KeyPoint hold={KEY_POINT} text={"期限內「直接用」\n過期了才問一聲"} act="look" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { title: "看過的圖「留一份」", detail: "下次不用再送，開得比較快" },
  { title: "期限內「不問網站」", detail: "網站換了圖，電腦也不知道" },
  { title: "過期才「問一聲」", detail: "沒換過就照用，換過才重送" },
  { title: "等不及？強制重新整理", detail: "Chrome：Ctrl（Mac 按 Cmd）+ Shift + R" },
];

// ---------------------------------------------------------------------------
// Hook: the same site on two screens
// ---------------------------------------------------------------------------
const Screen: React.FC<{ x: number; name: string; k: Which; note: string; accent: boolean; at: number; noteAt: number; f: number }> = ({ x, name, k, note, accent, at, noteAt, f }) => (
  <At x={x} y={790} scale={pop(f, at)}>
    <div style={{ position: "relative", width: 430, height: 620, boxSizing: "border-box", borderRadius: 44, backgroundColor: COLORS.surface, border: `7px solid ${BRAND.slateLight}` }}>
      <div style={{ marginTop: 26, textAlign: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 44, color: COLORS.fg }}>{name}</div>
      <div style={{ margin: "18px 28px 0", height: 46, borderRadius: 23, backgroundColor: COLORS.border, textAlign: "center", lineHeight: "46px", fontFamily: FONTS.mono, fontWeight: 700, fontSize: 28, color: COLORS.muted }}>cafe.example</div>
      <div style={{ position: "absolute", left: 28, top: 180 }}>
        <Framed k={k} width={350} />
      </div>
      <At x={208} y={530} scale={pop(f, noteAt)}>
        <Tag text={note} accent={accent} size={44} />
      </At>
    </div>
  </At>
);
const Hook: React.FC = () => {
  const f = Math.max(0, useCurrentFrame() - LENS_IN);
  return (
    <Scene duration={LEN.hook + XFADE}>
      <Screen f={f} x={300} name="朋友" k="new" note="新圖" accent={false} at={0} noteAt={34} />
      <Screen f={f} x={780} name="你" k={"old"} note="舊圖？" accent at={100} noteAt={128} />
      <Hero3D x={540} y={1370} size={160} beats={[[0, "calm"], [LENS_IN + 30, "happy"], [LENS_IN + 118, "wonder"]]} />
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const stageAt = (t: number) => S0 + Math.round(KEY_POINT.on(t));
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.hook, point: S0 + KEY_POINT.at, build: AT.build, end: AT.end }),
  { file: "pop.wav", at: H0 + 34, volume: 0.4 },
  { file: "alert.wav", at: H0 + 128, volume: 0.35 },
  { file: "click.wav", at: stageAt(20), volume: 0.4 },
  { file: "pop.wav", at: stageAt(60), volume: 0.4 },
  { file: "click.wav", at: stageAt(T.keep + 50), volume: 0.4 },
  { file: "pop.wav", at: stageAt(T.keep + 62), volume: 0.4 },
  { file: "click.wav", at: stageAt(T.again + 22), volume: 0.4 },
  { file: "confirm.wav", at: stageAt(T.again + 62), volume: 0.4 },
  { file: "pop.wav", at: stageAt(T.swap + 26), volume: 0.45 },
  { file: "click.wav", at: stageAt(T.stale + 22), volume: 0.4 },
  { file: "alert.wav", at: stageAt(T.stale + 72), volume: 0.35 },
  { file: "alert.wav", at: stageAt(T.expire + 6), volume: 0.3 },
  { file: "pop.wav", at: stageAt(T.expire + 20), volume: 0.4 },
  { file: "confirm.wav", at: stageAt(T.fresh + 60), volume: 0.4 },
  { file: "pop.wav", at: stageAt(ANSWERS[0].at), volume: 0.35 },
  { file: "pop.wav", at: stageAt(ANSWERS[1].at), volume: 0.35 },
  { file: "click.wav", at: stageAt(T.rename + 22), volume: 0.4 },
  { file: "success.wav", at: stageAt(T.summary + 10), volume: 0.4 },
  ...REPLAY.sfx.map((s) => ({ ...s, at: B0 + s.at })),
];

export const CacheShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.expire, build: AT.build, end: AT.end }}
    captions={CAPTIONS}
    music="cache-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.hook} build={AT.build} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={13} title={"網站換了新圖\n為什麼還看到「舊的」？"} />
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
        title="你看到的，是留著的那份"
        titleSize={72}
        subtitle="網站在國外，圖為什麼還是來得很快？"
        chips={["留一份", "看期限", "過期才問"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
