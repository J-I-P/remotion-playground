// "走出家門換了網路，連線為什麼可以不斷？" — Ask why #11, a story Short about
// QUIC connection migration. The hero (the viewer's own phone) gets letters from
// a site, then leaves home: Wi-Fi becomes the mobile network, and the address changes.
// Ask why (a site that knows you by address has to start over) → Pin it down (a
// number tag that stays the same) → Build it (a real connection changes address)
// → end card. All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see the PR):
// - "address" stands for IP address and port. TCP knows a connection by both ends' (RFC 9293).
// - one tag for the whole visit. A real phone that moves on purpose switches to a spare
//   connection ID the site gave it earlier, so it is harder to follow (RFC 9000 section 9.5).
// - the check on the new address is one question and one answer (RFC 9000 section 8.2).
// - both ends have to support it, and only the visitor may move, not the site.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { fade, inside, lerp, pop, prog, timeline, type XY } from "../../story/anim";
import { type Caption, Highlighted } from "../../story/Captions";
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

// ---------------------------------------------------------------------------
// Timing
// ---------------------------------------------------------------------------
const T = {
  move: 120, // out of the house: another network, another address
  who: 235, // the site looks the new address up: nobody
  redo: 350, // start over
  pin: 480, // a number tag instead
  move2: 600, // same move, same tag
  check: 720, // is it really you? then it goes on
  name: 870, // what it is called
  limit: 1000, // not every app
  summary: 1125,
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
export const MIGRATE_FRAMES = total;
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
  hk(0, 105, ASK, "檔案傳到一半走出家門\nWi-Fi 換成「行動網路」"),
  hk(105, 215, ASK, "網路換了，卻「接著傳」\n怎麼辦到的？"),
  st(0, T.move, ASK, "網站要寄東西給你\n得先記住「你是誰」"),
  st(T.move, T.who, ASK, "走出家門，換了網路\n你的「地址」也跟著換"),
  st(T.who, T.redo, ASK, "如果網站「只認地址」\n新地址來的，它不認得"),
  st(T.redo, T.pin, ASK, "原本的連線就「斷了」\n只能從頭再連一次"),
  st(T.pin, T.move2, PIN, "換個做法：不記地址\n改發一張「號碼牌」"),
  st(T.move2, T.check, PIN, "地址又換了\n「號碼牌」還是同一張"),
  st(T.check, T.name, PIN, "網站先確認「你在那裡」\n就接著寄到新地址"),
  st(T.name, T.limit, PIN, "號碼牌叫「連線 ID」\n這種連線叫 QUIC"),
  st(T.limit, T.summary, PIN, "不是「每個 App」都有\n有的是斷了再偷偷重連"),
  ...REPLAY.captions.map((c) => ({ ...c, from: B0 + c.from, to: B0 + c.to })),
];

// ---------------------------------------------------------------------------
// Pieces
// ---------------------------------------------------------------------------
const NUMBER = "27";
const HOME = { name: "家裡 Wi-Fi", address: "家裡路 5 號" };
const OUT = { name: "行動網路", address: "手機路 8 號" };

const Letter: React.FC<{ width?: number; tag?: string; text?: string }> = ({ width = 100, tag, text }) => (
  <div style={{ position: "relative" }}>
    <svg width={width} height={width * 0.68} viewBox="0 0 100 68" style={{ display: "block" }}>
      <rect x={2} y={2} width={96} height={64} rx={8} fill={BRAND.paper} stroke={BRAND.slateLight} strokeWidth={3} />
      <path d="M6 8 L50 40 L94 8" fill="none" stroke={BRAND.slateLight} strokeWidth={4} />
    </svg>
    {(tag || text) && (
      <div style={{ position: "absolute", left: "50%", top: -34, transform: "translateX(-50%)" }}>{tag ? <Plate n={tag} size={40} /> : <Tag text={text ?? ""} size={32} />}</div>
    )}
  </div>
);

// The number tag.
const Plate: React.FC<{ n?: string; size?: number }> = ({ n = NUMBER, size = 64 }) => (
  <div style={{ padding: `${size * 0.06}px ${size * 0.32}px`, borderRadius: size * 0.28, backgroundColor: COLORS.accent, color: COLORS.onAccent, border: `${Math.round(size * 0.07)}px solid ${BRAND.paper}`, fontFamily: FONTS.mono, fontWeight: 700, fontSize: size, lineHeight: 1.1, whiteSpace: "nowrap" }}>{n}</div>
);

const NetIcon: React.FC<{ wifi: boolean; size?: number; color?: string }> = ({ wifi, size = 64, color = COLORS.fg }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" style={{ display: "block" }}>
    {wifi ? (
      <g fill="none" stroke={color} strokeWidth={7} strokeLinecap="round">
        <path d="M8 26 a34 34 0 0 1 48 0 M18 38 a20 20 0 0 1 28 0" />
        <circle cx={32} cy={50} r={3} fill={color} />
      </g>
    ) : (
      [0, 1, 2, 3].map((i) => <rect key={i} x={6 + i * 14} y={44 - i * 11} width={9} height={12 + i * 11} rx={3} fill={color} />)
    )}
  </svg>
);

const Place: React.FC<{ y: number; wifi: boolean; on: boolean }> = ({ y, wifi, on }) => {
  const p = wifi ? HOME : OUT;
  return (
    <div style={{ position: "absolute", left: 60, top: y - 120, width: 270, height: 240, boxSizing: "border-box", borderRadius: 26, backgroundColor: COLORS.surface, border: `5px solid ${on ? COLORS.accent : COLORS.border}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, opacity: on ? 1 : 0.55 }}>
      <NetIcon wifi={wifi} color={on ? COLORS.accent : COLORS.muted} />
      <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 38, color: COLORS.fg }}>{p.name}</div>
      <div style={{ padding: "4px 14px", borderRadius: 10, backgroundColor: on ? BRAND.paper : COLORS.border, color: on ? BRAND.navy : COLORS.muted, fontFamily: FONTS.body, fontWeight: 700, fontSize: 32 }}>{p.address}</div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Hook: a file goes on while the network changes
// ---------------------------------------------------------------------------
const SWITCH = 56;
const Hook: React.FC = () => {
  const f = Math.max(0, useCurrentFrame() - LENS_IN);
  const out = f >= SWITCH;
  const sentPct = Math.round(31 + (f - 8 * fade(f, SWITCH, SWITCH + 8)) * 0.22); // made up, just to show it goes on
  return (
    <Scene duration={LEN.hook + XFADE}>
      <div style={{ position: "absolute", left: 290, top: 470, width: 500, height: 640, boxSizing: "border-box", borderRadius: 60, backgroundColor: COLORS.surface, border: `8px solid ${BRAND.slateLight}`, overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 26, left: 40, right: 40, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 34, color: COLORS.muted }}>傳送中</span>
          <div style={{ transform: `scale(${out ? pop(f, SWITCH) : 1})` }}>
            <NetIcon wifi={!out} size={58} color={out ? COLORS.accent : COLORS.fg} />
          </div>
        </div>
        <svg width={190} height={230} viewBox="0 0 95 115" style={{ position: "absolute", left: 147, top: 130 }}>
          <path d="M6 4 H62 L90 32 V111 H6 Z" fill={BRAND.paper} />
          <path d="M62 4 V32 H90 Z" fill={BRAND.slateLight} />
          <path d="M22 52 H74 M22 68 H74 M22 84 H56" stroke={BRAND.slateLight} strokeWidth={6} strokeLinecap="round" />
        </svg>
        <div style={{ position: "absolute", left: 50, right: 50, top: 400, height: 34, borderRadius: 17, backgroundColor: COLORS.border, overflow: "hidden" }}>
          <div style={{ width: `${sentPct}%`, height: "100%", borderRadius: 17, backgroundColor: COLORS.accent }} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 446, textAlign: "center", fontFamily: FONTS.mono, fontWeight: 700, fontSize: 50, color: COLORS.fg }}>{sentPct}%</div>
      </div>
      <At x={540} y={1052} scale={out ? pop(f, SWITCH) : pop(f, 4)}>
        <Tag text={out ? "行動網路" : "家裡 Wi-Fi"} accent={out} size={46} />
      </At>
      <Hero3D x={540} y={1370} size={160} beats={[[0, "happy"], [LENS_IN + SWITCH + 4, "alarmed"], [LENS_IN + 108, "wonder"]]} />
      <At x={540} y={1550} scale={pop(f, 112)}>
        <Tag text="沒有斷，也不用從頭來" size={44} />
      </At>
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// The stage: two places on the left, the site on the right, its notebook below
// ---------------------------------------------------------------------------
const TOP = 620;
const LOW = 1080;
const SITE: XY = { x: 890, y: 850 };
const STAND = (y: number): XY => ({ x: 430, y: y + 20 });
const MOVE1 = [T.move + 14, T.move + 64] as const;
const MOVE2 = [T.move2 + 10, T.move2 + 60] as const;
const TRAVEL = 34;

// Where the hero is: down, back up before the second try, down again.
const heroAt = (f: number): XY => {
  if (f < T.pin) return lerp(STAND(TOP), STAND(LOW), prog(f, MOVE1), 0);
  return lerp(STAND(TOP), STAND(LOW), prog(f, MOVE2), 0);
};
const outside = (f: number) => (f < T.pin ? f >= MOVE1[1] - 10 : f >= MOVE2[1] - 10);

const PORT = { x: 780, y: 850 };
const Fly: React.FC<{ f: number; at: number; y: number; toSite?: boolean; lost?: boolean; children: React.ReactNode }> = ({ f, at, y, toSite = false, lost = false, children }) => {
  if (!inside(f, at, at + TRAVEL + (lost ? 16 : 0))) return null;
  const mine = { x: 570, y };
  const [a, b] = toSite ? [mine, PORT] : [PORT, mine];
  const p = lerp(a, b, prog(f, [at, at + TRAVEL]), 30);
  return (
    <At x={p.x} y={p.y} scale={pop(f, at)} opacity={lost ? 1 - fade(f, at + TRAVEL, at + TRAVEL + 14) : 1}>
      {children}
    </At>
  );
};

const HELLO1 = T.who + 8; // from the new address
const REDO = T.redo + 14;
const GIVE = T.pin + 34; // the site hands out the tag
const HELLO2 = T.move2 + 72;
const ASKS = T.check + 6;
const REPLY = ASKS + 38;
const GO_ON = [0, 1, 2].map((i) => REPLY + 40 + i * 18);

const Letters: React.FC<{ f: number }> = ({ f }) => (
  <>
    {[34, 58, 82].map((at) => (
      <Fly key={at} f={f} at={at} y={TOP}><Letter /></Fly>
    ))}
    {/* still sent to the old place */}
    <Fly f={f} at={T.move + 66} y={TOP} lost><Letter /></Fly>
    <Fly f={f} at={HELLO1} y={LOW} toSite><Letter text="是我" /></Fly>
    <Fly f={f} at={REDO} y={LOW} toSite><Letter text="重新連" /></Fly>
    <Fly f={f} at={REDO + 42} y={LOW}><Letter /></Fly>
    <Fly f={f} at={REDO + 62} y={LOW}><Letter /></Fly>
    <Fly f={f} at={GIVE} y={TOP}><Plate size={58} /></Fly>
    <Fly f={f} at={GIVE + 40} y={TOP}><Letter tag={NUMBER} /></Fly>
    <Fly f={f} at={HELLO2} y={LOW} toSite><Letter tag={NUMBER} /></Fly>
    <Fly f={f} at={ASKS} y={LOW}><Tag text="你在這裡嗎？" size={34} /></Fly>
    <Fly f={f} at={REPLY} y={LOW} toSite><Tag text="在" size={34} /></Fly>
    {GO_ON.map((at) => (
      <Fly key={at} f={f} at={at} y={LOW}><Letter tag={NUMBER} /></Fly>
    ))}
  </>
);

// What the site has written down, and what it makes of the last letter.
type Note = { at: number; known: string; plate?: boolean; crossed?: boolean; says?: string; good?: boolean };
const NOTES: Note[] = [
  { at: 12, known: HOME.address },
  { at: HELLO1 + TRAVEL, known: HOME.address, says: `「${OUT.address}」？不認得` },
  { at: REDO + TRAVEL, known: OUT.address, says: "當成新的客人", crossed: true },
  { at: GIVE - 14, known: NUMBER, plate: true },
  { at: HELLO2 + TRAVEL, known: NUMBER, plate: true, says: "27 號，有這個人", good: true },
  { at: REPLY + TRAVEL, known: NUMBER, plate: true, says: "確認過了，接著寄", good: true },
];
const Notebook: React.FC<{ f: number }> = ({ f }) => {
  const now = [...NOTES].reverse().find((n) => f >= n.at);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1290, height: 330, boxSizing: "border-box", borderRadius: 26, padding: "26px 40px", backgroundColor: COLORS.surface, border: `4px solid ${now?.says && !now.good ? COLORS.accent : BRAND.slateLight}` }}>
      <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 36, color: COLORS.muted }}>網站的紀錄本</div>
      {now && (
        <>
          <div style={{ marginTop: 20, height: 92, display: "flex", alignItems: "center", gap: 28, fontFamily: FONTS.body, fontWeight: 700, fontSize: 52, color: COLORS.fg }}>
            <span style={{ color: COLORS.muted, fontSize: 42 }}>這位客人：</span>
            {now.plate ? <Plate size={64} /> : (
              <>
                {now.crossed && <span style={{ color: COLORS.muted, fontSize: 40, textDecoration: "line-through" }}>{HOME.address}</span>}
                <span>{now.known}</span>
              </>
            )}
          </div>
          <div style={{ marginTop: 14, fontFamily: FONTS.body, fontWeight: 700, fontSize: 46, color: now.good ? COLORS.fg : COLORS.accent, opacity: fade(f, now.at, now.at + 8) }}>{now.says}</div>
        </>
      )}
    </div>
  );
};

const Site: React.FC<{ f: number }> = ({ f }) => {
  const puzzled = inside(f, HELLO1 + TRAVEL, REDO + TRAVEL);
  return (
    <>
      <div style={{ position: "absolute", left: SITE.x - 100, top: SITE.y - 110, width: 220, height: 220, boxSizing: "border-box", borderRadius: 26, backgroundColor: COLORS.surface, border: `5px solid ${puzzled ? COLORS.accent : BRAND.slateLight}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 54, color: COLORS.fg }}>
        網站
      </div>
      {puzzled && (
        <At x={SITE.x + 10} y={SITE.y - 160} scale={pop(f, HELLO1 + TRAVEL)}>
          <Tag text="你是誰？" accent size={42} />
        </At>
      )}
    </>
  );
};

const WAYS = [
  { title: "TCP 認「地址」", detail: "地址一換，就是另一條連線", at: T.name + 6 },
  { title: "QUIC 認「連線 ID」", detail: "地址換了，還是同一條連線", at: T.name + 40 },
];
const Ways: React.FC<{ f: number }> = ({ f }) => (
  <>
    {WAYS.map((w, i) => (
      <div key={w.title} style={{ position: "absolute", left: 90, right: 90, top: 480 + i * 350, height: 326, boxSizing: "border-box", padding: "28px 40px", borderRadius: 26, backgroundColor: COLORS.surface, border: `4px solid ${i ? COLORS.accent : COLORS.border}`, opacity: fade(f, w.at, w.at + 10) }}>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 52, color: COLORS.fg }}>
          <Highlighted text={w.title} />
        </div>
        <div style={{ marginTop: 22, height: 96, display: "flex", alignItems: "center", gap: 26 }}>
          {[HOME, OUT].map((p, k) => (
            <React.Fragment key={p.name}>
              {k === 1 && <span style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 46, color: COLORS.accent }}>&gt;&gt;</span>}
              {i ? <Plate size={58} /> : <Tag text={p.address} size={42} />}
              {i === 1 && <span style={{ fontFamily: FONTS.body, fontSize: 34, color: COLORS.muted }}>{p.name}</span>}
            </React.Fragment>
          ))}
        </div>
        <div style={{ marginTop: 18, fontFamily: FONTS.body, fontSize: 38, color: COLORS.muted }}>{w.detail}</div>
      </div>
    ))}
  </>
);

const MOODS: [number, Mood][] = [
  [0, "happy"], [MOVE1[1], "calm"], [HELLO1 + TRAVEL + 4, "worried"], [REDO + 70, "plain"], [T.pin, "wonder"], [GIVE + TRAVEL, "happy"], [MOVE2[1], "calm"], [REPLY, "sure"], [GO_ON[0] + 20, "happy"],
];

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = KEY_POINT.beatAt(frame);
  const hero = heroAt(f);
  const span = f < T.pin ? MOVE1 : MOVE2;
  const walking = inside(f, span[0], span[1]);
  const step = walking ? Math.abs(Math.sin(((f - span[0]) / 10) * Math.PI)) * 16 : 0;
  return (
    <AbsoluteFill>
      {f < T.name && (
        <AbsoluteFill style={{ opacity: 1 - fade(f, T.name - 1, T.name) }}>
          <Place y={TOP} wifi on={!outside(f)} />
          <Place y={LOW} wifi={false} on={outside(f)} />
          <Site f={f} />
          <Notebook f={f} />
          <div style={{ opacity: 1 - fade(f, T.pin - 8, T.pin - 1) + fade(f, T.pin, T.pin + 8) }}>
            <Hero3D x={hero.x} y={hero.y - step} size={110} yaw={walking ? 0 : 0.35} beats={MOODS} tricks={[[MOVE1[0], MOVE1[1] + 10, "signal"], [MOVE2[0], MOVE2[1] + 10, "signal"]]} opacity={KEY_POINT.heroOpacity(frame)} />
            {f >= GIVE + TRAVEL && (
              <At x={hero.x} y={hero.y - step + 100} scale={pop(f, GIVE + TRAVEL)}>
                <Plate size={46} />
              </At>
            )}
          </div>
          <Letters f={f} />
        </AbsoluteFill>
      )}
      {f >= T.name && (
        <AbsoluteFill style={{ opacity: 1 - fade(f, T.summary, T.summary + 14) }}>
          <Ways f={f} />
          <Hero3D x={540} y={1380} size={150} beats={[[KEY_POINT.on(T.name), "calm"], [KEY_POINT.on(T.name + 46), "sure"], [KEY_POINT.on(T.limit), "plain"]]} />
          <At x={540} y={1550} scale={pop(f, T.limit + 8)}>
            <Tag text="App 和網站兩邊都要支援" size={42} />
          </At>
        </AbsoluteFill>
      )}
      {f >= T.summary && <SummaryList frame={f - T.summary} title="換網路，不換連線" rows={SUMMARY} until={LEN.stage - BLOCKS_CUT - KEY_POINT.on(T.summary)} />}
      <KeyPoint hold={KEY_POINT} text={"不認地址，認「號碼牌」\n換了網路也接得上"} act="look" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { title: "換網路，「地址」就換", detail: "Wi-Fi 和行動網路各給一個地址" },
  { title: "只認地址，得「重新連」", detail: "TCP 就是這樣認連線" },
  { title: "認號碼牌，「接著用」", detail: "QUIC 用連線 ID 認連線" },
  { title: "這裡簡化：只有一張牌", detail: "真的會換上備用的牌，較難被追蹤" },
];

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const stageAt = (t: number) => S0 + Math.round(KEY_POINT.on(t));
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.hook, point: S0 + KEY_POINT.at, blocks: AT.build, end: AT.end }),
  { file: "click.wav", at: H0 + SWITCH, volume: 0.5 },
  { file: "pop.wav", at: H0 + 112, volume: 0.45 },
  ...[34, 58, 82, T.move + 66, HELLO1, REDO, REDO + 42, REDO + 62, GIVE + 40, HELLO2, ASKS, REPLY, ...GO_ON].map((t) => ({ file: "click.wav", at: stageAt(t), volume: 0.28 })),
  { file: "alert.wav", at: stageAt(HELLO1 + TRAVEL), volume: 0.35 },
  { file: "pop.wav", at: stageAt(GIVE + TRAVEL), volume: 0.5 },
  { file: "confirm.wav", at: stageAt(REPLY + TRAVEL), volume: 0.45 },
  { file: "pop.wav", at: stageAt(WAYS[0].at), volume: 0.35 },
  { file: "pop.wav", at: stageAt(WAYS[1].at), volume: 0.35 },
  { file: "success.wav", at: stageAt(T.summary + 10), volume: 0.4 },
  ...REPLAY.sfx.map((s) => ({ ...s, at: B0 + s.at })),
];

export const MigrateShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.pin, build: AT.build, end: AT.end }}
    captions={CAPTIONS}
    music="migrate-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.hook} blocks={AT.build} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={11} title={"走出家門換了網路\n連線為什麼「沒斷」？"} />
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
        title="認號碼牌，換網路也不斷"
        titleSize={72}
        subtitle="網站怎麼知道，號碼牌不是別人偷來的？"
        chips={["換了地址", "同一張牌", "接著用"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
