// "連線要握手三次，「兩次」為什麼不夠？" — Ask why #04, a story Short about the TCP
// three-way handshake. Same world as #03: the hero (the viewer's own computer,
// never named on screen), a computer as a building, a port as a numbered window,
// a program listening on it as a clerk.
// Ask why (one question, one answer: why not stop there? A SYN from long ago turns
// up late, and the window would wait for a guest who does not exist)
// → Pin it down (the third message tells real from old: a RST for the old one, an
// ACK for the real one, then data) → end card. All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see the PR): stopping old duplicate SYNs is the
// main reason RFC 9293 section 3.5 gives; the three messages also agree on both
// starting sequence numbers, which is how an answer to an old SYN is recognised.
// The third message may carry data in real TCP.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { MonoLabel, Scene } from "../parts";
import { Building, type BuildingSpec, Clerk, PortLetter, windowXY } from "../port/props";
import { fade, inside, lerp, pop, prog, timeline, type XY } from "../../story/anim";
import { type Caption, Highlighted } from "../../story/Captions";
import { At } from "../../story/cast";
import { EndCard } from "../../story/EndCard";
import { BLOCKS_CUT, HeroCuts, heroSounds, holdFor, KeyPoint, LENS_IN } from "../../story/hero3d/episode";
import { Hero3D } from "../../story/hero3d/Hero3D";
import { HeroSitting } from "../../story/hero3d/kit";
import type { Mood } from "../../story/hero3d/model";
import { HERO_OPENER_FRAMES, HeroOpener } from "../../story/hero3d/opener";
import { type Sfx, StoryShort } from "../../story/StoryShort";

export const FPS = 30;

// A small label card. Uses the body font, which has the Chinese glyphs the
// mono font used by dns/props' Card lacks.
const Tag: React.FC<{ text: string; accent?: boolean; size?: number }> = ({ text, accent = false, size = 28 }) => (
  <div
    style={{
      padding: "10px 22px",
      borderRadius: 14,
      backgroundColor: accent ? COLORS.accent : BRAND.paper,
      color: accent ? COLORS.onAccent : BRAND.navy,
      fontFamily: FONTS.body,
      fontWeight: 700,
      fontSize: size,
      whiteSpace: "nowrap",
      boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
    }}
  >
    {text}
  </div>
);

// Beats inside the stage (frames from the start of the stage scene).
const T = {
  ladderIn: 6, // the two lifelines appear
  m1: [40, 100], // ① SYN        hero → window
  note1: 108,
  answer: 140,
  m2: [150, 210], // ② SYN-ACK    window → hero
  note2: 218,
  two: 265, // is that not enough?
  old: 385, // a SYN from long ago wanders in
  oldRide: [400, 505],
  fooled: 520, // the window cannot tell, answers and waits
  stuck: 650, // two messages: waits for nobody
  askEnd: 780, // Ask why → Pin it down
  reply: [790, 850], // the answer to the old SYN reaches the hero
  cancel: 895, // "I never asked": RST
  rst: [905, 965],
  closed: 970,
  real: 1020, // the real one: ①② are there, now ③
  m3: [1050, 1110],
  note3: 1118,
  done: 1150, // connection established
  data: [1190, 1250], // now the letter goes through
  dataGot: 1255,
  summary: 1300,
};

// The story holds still here while the key point card plays over it.
const KEY_POINT = holdFor(T.askEnd);

const LEN = {
  intro: HERO_OPENER_FRAMES, // channel opener
  hook: 180 + LENS_IN, // the letter flies off before the other side is ready
  stage: T.summary + 290 + KEY_POINT.len, // the story (ask + pin it down + summary)
  end: 180,
};
const ORDER = ["intro", "hook", "stage", "end"] as const;
const { at: AT, total } = timeline(ORDER, LEN);
export const TCP_FRAMES = total;

const XFADE = 10;

// ---------------------------------------------------------------------------
// Captions
// ---------------------------------------------------------------------------
const H0 = AT.hook + LENS_IN;
const S0 = AT.stage;
const st = (from: number, to: number, label: string, text: string): Caption => ({
  from: S0 + KEY_POINT.on(from),
  to: S0 + KEY_POINT.until(to),
  label,
  text,
});
const ASK = "// Ask why";
const PIN = "// Pin it down";
const CAPTIONS: Caption[] = [
  { from: H0, to: H0 + 90, label: ASK, text: "資料直接飛出去\n對方可能「還沒準備好」" },
  { from: H0 + 90, to: S0, label: ASK, text: "所以要先打招呼\n但為什麼要「三次」？" },
  st(0, T.answer, ASK, "①「你的電腦」說：SYN\n意思是「想連線，你在嗎？」"),
  st(T.answer, T.two, ASK, "②「窗口」回：SYN-ACK\n意思是「聽到了，準備好了」"),
  st(T.two, T.old, ASK, "一問一答，都有回應\n「兩次」不就夠了嗎？"),
  st(T.old, T.fooled, ASK, "可是有一封「很久以前」的 SYN\n在路上迷路，現在才到"),
  st(T.fooled, T.stuck, ASK, "窗口「分不出新舊」\n照樣回話，開著窗等"),
  st(T.stuck, T.askEnd, ASK, "如果兩次就算連上\n它會「白等」一個不存在的客人"),
  st(T.askEnd, T.cancel, PIN, "所以窗口要等「第三句」\n它回的話，送到你的電腦"),
  st(T.cancel, T.real, PIN, "你的電腦沒有要連線\n就回一句「取消」，窗口收工"),
  st(T.real, T.done, PIN, "真的要連線，才會回 ③ ACK\n意思是「收到，那我開始了」"),
  st(T.done, T.summary, PIN, "三句都對上，「連線建立」\n信這時才遞進窗口"),
];

// ---------------------------------------------------------------------------
// Hook: the letter flies at a window that isn't ready
// ---------------------------------------------------------------------------
const HOOK_HERO = { x: 220, y: 1080 };
const HOOK_SHOP: BuildingSpec = { x: 760, y: 1080, width: 440, ports: ["443"] };

const Hook: React.FC = () => {
  const f = Math.max(0, useCurrentFrame() - LENS_IN);
  const win = windowXY(HOOK_SHOP, 0);
  const send = prog(f, [30, 85]);
  const from: XY = { x: HOOK_HERO.x + 60, y: HOOK_HERO.y + 130 };
  const to: XY = { x: win.x - 40, y: win.y + 330 };
  const drop = fade(f, 95, 135);
  const pos = lerp(from, to, send, 60);
  const shown = f >= 28 && f < 150;
  const wonder = f >= 95;
  return (
    <Scene duration={LEN.hook + XFADE}>
      <Building {...HOOK_SHOP} name="shop.example" plate="203.0.113.10" open={[false]} glow={[wonder ? 0.5 : 0]} />
      {shown && (
        <At x={pos.x} y={pos.y + drop * 140} scale={pop(f, 28) * 0.8} opacity={1 - fade(f, 120, 148)} rotate={drop * 40}>
          <PortLetter to="shop.example" ip="203.0.113.10" port="443" />
        </At>
      )}
      {wonder && (
        <At x={HOOK_SHOP.x} y={HOOK_SHOP.y + 290} scale={pop(f, 95)}>
          <Tag text="窗口沒人，信掉了？" accent />
        </At>
      )}
      {/* walks off to his place on the stage */}
      <Hero3D
        {...lerp(HOOK_HERO, HERO, prog(f, [152, 178]))}
        size={160 + (HERO_SIZE - 160) * prog(f, [152, 178])}
        beats={[[0, "calm"], [LENS_IN + 95, "worried"]]}
      />
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// The stage
// ---------------------------------------------------------------------------
const HERO = { x: 240, y: 800 };
const HERO_SIZE = 130;
// What he feels, by story beat.
const MOODS: [number, Mood][] = [
  [0, "calm"], [T.note2, "happy"], [T.two, "wonder"], [T.old, "calm"], [T.reply[1], "wonder"], [T.cancel, "sure"], [T.real, "calm"], [T.done, "happy"],
];
const SHOP: BuildingSpec = { x: 740, y: 800, width: 440, ports: ["443"] };
const SHOP_IP = "203.0.113.10";
const LANE = { c: 240, s: 740 }; // x of the client / server lifelines
const LIFE = { top: 1010, bottom: 1660 };
const ROW0 = 1140; // y of the first arrow; each next one is ROW_STEP lower
const ROW_STEP = 170;
const SLOPE = 50;

type Msg = {
  n: number;
  name: string;
  meaning: string;
  span: readonly number[];
  dir: 1 | -1; // 1: client → server, -1: server → client
};
const MSGS: Msg[] = [
  { n: 1, name: "SYN", meaning: "我想連線，你在嗎？", span: T.m1, dir: 1 },
  { n: 2, name: "SYN-ACK", meaning: "聽到了，我也準備好了", span: T.m2, dir: -1 },
  { n: 3, name: "ACK", meaning: "收到，那我開始了", span: T.m3, dir: 1 },
];
const arrowEnds = (i: number, dir: 1 | -1): { a: XY; b: XY } => {
  const y = ROW0 + i * ROW_STEP;
  return dir === 1
    ? { a: { x: LANE.c, y }, b: { x: LANE.s, y: y + SLOPE } }
    : { a: { x: LANE.s, y }, b: { x: LANE.c, y: y + SLOPE } };
};

// What each side has learned once a message arrives (shown beside the lifeline).
const NOTES = [
  { at: T.note1, side: "s" as const, row: 0, text: "收到 SYN\n我聽得到你" },
  { at: T.note2, side: "c" as const, row: 1, text: "收到 SYN-ACK\n雙向都通了" },
  { at: T.note3, side: "s" as const, row: 2, text: "收到 ACK\n是真的要連" },
];

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = KEY_POINT.beatAt(frame);
  const r = (a: number, b: number) => inside(f, a, b);
  const dim = 1 - fade(f, T.summary, T.summary + 15);
  const win = windowXY(SHOP, 0);
  const wave = (a: number) => Math.sin(fade(f, a - 8, a + 22) * Math.PI);
  // the ladder makes room for the old SYN, then comes back with ①② still on it
  const ladderO = f < T.old ? fade(f, T.ladderIn, T.ladderIn + 14) * (1 - fade(f, T.old - 14, T.old)) : fade(f, T.real, T.real + 14);
  const open = [(f >= T.m1[1] && f < T.old) || (f >= T.fooled - 6 && f < T.closed) || f >= T.real];

  // Letters go in at the window and answers come back to the hero.
  const from: XY = { x: HERO.x + 40, y: HERO.y + 150 };
  const to: XY = { x: win.x - 20, y: win.y + 330 };
  const dataXY = lerp(from, to, prog(f, T.data), 50);
  const rideP = prog(f, T.oldRide);
  const oldXY = lerp({ x: 150, y: 1640 }, to, rideP, 0);
  const lost = Math.sin(rideP * Math.PI * 3) * 110 * (1 - rideP); // it has been wandering about
  const replyXY = lerp(to, from, prog(f, T.reply), 50);
  const rstXY = lerp(from, to, prog(f, T.rst), 50);

  const clerkFace = !open[0]
    ? "(－_－)zzz"
    : inside(f, T.stuck, T.closed)
      ? "(・_・;)"
      : f < T.m2[1] || inside(f, T.fooled, T.stuck) || inside(f, T.real, T.m3[1])
        ? "(・ω・)?"
        : "(・ω・)b";

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: dim }}>
        {/* the shop's computer: a building with window 443 */}
        <div style={{ opacity: fade(f, 4, 18) }}>
          <Building
            {...SHOP}
            name="shop.example"
            plate={SHOP_IP}
            open={open}
            glow={[Math.max(wave(T.m1[1]), wave(T.fooled), wave(T.done + 5), wave(T.dataGot))]}
          />
          <Clerk x={win.x} y={win.y} face={clerkFace} tag="443" />
        </div>

        {/* the ladder: two lifelines and three arrows */}
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: ladderO }}>
          <defs>
            <marker id="tcp-head" markerUnits="userSpaceOnUse" markerWidth="30" markerHeight="30" refX="14" refY="15" orient="auto">
              <path d="M0,0 L30,15 L0,30 z" fill={COLORS.accent} />
            </marker>
          </defs>
          {[LANE.c, LANE.s].map((x) => (
            <line
              key={x}
              x1={x}
              x2={x}
              y1={x === LANE.c ? 920 : LIFE.top}
              y2={LIFE.bottom}
              stroke="rgba(255,255,255,0.35)"
              strokeWidth={4}
              strokeDasharray="4 14"
              strokeLinecap="round"
            />
          ))}
          {MSGS.map((m, i) => {
            const { a, b } = arrowEnds(i, m.dir);
            const p = lerp(a, b, prog(f, m.span));
            if (f < m.span[0]) return null;
            return (
              <line
                key={m.n}
                x1={a.x}
                y1={a.y}
                x2={p.x}
                y2={p.y}
                stroke={COLORS.accent}
                strokeWidth={8}
                strokeLinecap="round"
                markerEnd={prog(f, m.span) > 0.97 ? "url(#tcp-head)" : undefined}
              />
            );
          })}
        </svg>
        <AbsoluteFill style={{ opacity: ladderO }}>
          {MSGS.map((m, i) => {
            if (f < m.span[0] - 4) return null;
            const { a, b } = arrowEnds(i, m.dir);
            const mid = lerp(a, b, 0.5);
            return (
              <React.Fragment key={m.n}>
                <At x={mid.x} y={mid.y - 52} scale={pop(f, m.span[0] - 4)}>
                  <Tag text={`${"①②③"[i]} ${m.name}`} accent size={34} />
                </At>
                <At x={mid.x} y={mid.y + 62} opacity={fade(f, m.span[1] - 10, m.span[1] + 6)}>
                  <div style={{ fontFamily: FONTS.body, fontWeight: 500, fontSize: 28, color: COLORS.muted, whiteSpace: "nowrap" }}>
                    {m.meaning}
                  </div>
                </At>
              </React.Fragment>
            );
          })}
          {NOTES.map((n) => {
            if (f < n.at) return null;
            const y = ROW0 + n.row * ROW_STEP + SLOPE + 4;
            const x = n.side === "s" ? LANE.s + 150 : LANE.c - 100;
            return (
              <At key={n.at} x={x} y={y} scale={pop(f, n.at)}>
                <div
                  style={{
                    padding: "8px 16px",
                    borderRadius: 12,
                    backgroundColor: COLORS.surface,
                    border: `2px solid ${COLORS.accent}`,
                    fontFamily: FONTS.body,
                    fontWeight: 700,
                    fontSize: 24,
                    lineHeight: 1.3,
                    color: COLORS.fg,
                    whiteSpace: "pre",
                    textAlign: "center",
                  }}
                >
                  {n.text}
                </div>
              </At>
            );
          })}
        </AbsoluteFill>

        {/* two messages: enough? */}
        {r(T.two, T.old) && (
          <At x={(LANE.c + LANE.s) / 2} y={ROW0 + 2 * ROW_STEP + 40} scale={pop(f, T.two)} opacity={1 - fade(f, T.old - 14, T.old)}>
            <Tag text="兩次就夠了？" accent size={44} />
          </At>
        )}

        {/* a SYN from long ago arrives */}
        {r(T.oldRide[0], T.fooled + 6) && (
          <At x={oldXY.x + lost} y={oldXY.y} scale={pop(f, T.oldRide[0])} opacity={1 - fade(f, T.fooled - 4, T.fooled + 6)} rotate={lost / 8}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <div style={{ filter: "grayscale(1)" }}>
                <Tag text="SYN" accent size={44} />
              </div>
              <Tag text="很久以前寄的" size={32} />
            </div>
          </At>
        )}
        {/* ...and the window waits for its sender */}
        {r(T.fooled, T.closed) && (
          <At x={SHOP.x} y={SHOP.y + 420} scale={pop(f, f < T.stuck ? T.fooled : T.stuck)}>
            <Tag text={f < T.stuck ? `準備好了，等你${"．".repeat(1 + (Math.floor(f / 14) % 3))}` : "客人呢？"} accent={f >= T.stuck} size={40} />
          </At>
        )}
        {r(T.stuck, T.askEnd) && (
          <At x={HERO.x + 30} y={SHOP.y + 420} scale={pop(f, T.stuck + 40)}>
            <Tag text="沒有人要連線" size={36} />
          </At>
        )}
        {/* the third message is a no */}
        {r(T.reply[0], T.cancel) && (
          <At x={replyXY.x} y={replyXY.y} scale={pop(f, T.reply[0])} opacity={1 - fade(f, T.cancel - 10, T.cancel)}>
            <Tag text="SYN-ACK" accent size={40} />
          </At>
        )}
        {r(T.reply[1], T.real) && (
          <At x={HERO.x + 30} y={SHOP.y + 420} scale={pop(f, T.reply[1])} opacity={1 - fade(f, T.real - 12, T.real)}>
            <Tag text={f < T.cancel ? "這是回誰的？" : "不是要連線喔"} size={36} />
          </At>
        )}
        {r(T.rst[0], T.closed + 10) && (
          <At x={rstXY.x} y={rstXY.y} scale={pop(f, T.rst[0])} opacity={1 - fade(f, T.closed, T.closed + 10)}>
            <Tag text="取消 RST" accent size={40} />
          </At>
        )}

        {/* connection established */}
        {r(T.done, T.summary) && (
          <At x={(LANE.c + LANE.s) / 2} y={LIFE.bottom - 10} scale={pop(f, T.done)}>
            <Tag text="連線建立 ✓" accent size={38} />
          </At>
        )}

        {/* the data letter goes through only after the handshake */}
        {r(T.data[0] - 8, T.dataGot + 12) && (
          <At
            x={dataXY.x}
            y={dataXY.y}
            scale={pop(f, T.data[0] - 8) * 0.8}
            opacity={1 - fade(f, T.dataGot, T.dataGot + 12)}
          >
            <PortLetter to="shop.example" ip={SHOP_IP} port="443" />
          </At>
        )}
        <Hero3D
          {...HERO}
          size={HERO_SIZE}
          beats={MOODS.map(([t, mood]) => [KEY_POINT.on(t), mood] as const)}
          tricks={[
            [T.m1[0], T.m1[1], "signal"], // calls out
            [T.note1, T.m2[1], "loading"], // waits for the answer
            [T.rst[0], T.rst[1], "signal"], // "no, not me"
          ]}
          opacity={KEY_POINT.heroOpacity(frame)}
        />
      </AbsoluteFill>

      {f >= T.summary && <Summary frame={f - T.summary} />}

      {/* the answer in one line, before the third message */}
      <KeyPoint hold={KEY_POINT} text={"第三次，是在確認\n這次「真的要連」"} act="thumb" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { n: "1", title: "傳資料前，先「握手」", detail: "你問、窗口答、你再確認" },
  { n: "2", title: "三個訊息：SYN → SYN-ACK → ACK", detail: "電腦→窗口、窗口→電腦、電腦→窗口" },
  { n: "3", title: "只有兩次，「分不出新舊」", detail: "遲到的舊 SYN，會讓窗口白等" },
  { n: "4", title: "第三次，才算「真的要連」", detail: "不是的話，就回一句取消（RST）" },
];

const Summary: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", top: 210, left: 90, right: 90 }}>
    <div style={{ opacity: fade(frame, 4, 14) }}>
      <MonoLabel>// Pin it down</MonoLabel>
      <div style={{ marginTop: 20, fontFamily: FONTS.body, fontWeight: 700, fontSize: 72, color: COLORS.fg }}>
        三次握手
      </div>
    </div>
    <HeroSitting x={770} ground={232} at={20} from={frame} until={LEN.stage - BLOCKS_CUT - KEY_POINT.on(T.summary)} />
    <div style={{ marginTop: 70, display: "flex", flexDirection: "column", gap: 32 }}>
      {SUMMARY.map((row, i) => (
        <div
          key={row.n}
          style={{
            opacity: fade(frame, 16 + i * 20, 28 + i * 20),
            display: "flex",
            alignItems: "center",
            gap: 34,
            padding: "32px 40px",
            borderRadius: 24,
            backgroundColor: COLORS.surface,
            border: `2px solid ${COLORS.border}`,
          }}
        >
          <div
            style={{
              width: 76,
              height: 76,
              borderRadius: "50%",
              backgroundColor: COLORS.accent,
              color: COLORS.onAccent,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONTS.mono,
              fontWeight: 700,
              fontSize: 40,
              flexShrink: 0,
            }}
          >
            {row.n}
          </div>
          <div>
            <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: i === 1 ? 40 : 46, color: COLORS.fg }}>
              <Highlighted text={row.title} />
            </div>
            <div style={{ marginTop: 6, fontFamily: FONTS.body, fontSize: 30, color: COLORS.muted }}>{row.detail}</div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.hook, point: S0 + KEY_POINT.at, blocks: AT.end, end: AT.end }),
  { file: "click.wav", at: H0 + 28, volume: 0.6 }, // send
  { file: "alert.wav", at: H0 + 98, volume: 0.35 }, // nobody there
  ...([
    ["click.wav", T.m1[0], 0.5], // ① SYN
    ["pop.wav", T.note1, 0.3],
    ["click.wav", T.m2[0], 0.5], // ② SYN-ACK
    ["pop.wav", T.note2, 0.3],
    ["pop.wav", T.two, 0.35],
    ["click.wav", T.oldRide[0], 0.4], // the old SYN
    ["pop.wav", T.fooled, 0.35],
    ["alert.wav", T.stuck, 0.35], // waits for nobody
    ["click.wav", T.reply[0], 0.45],
    ["click.wav", T.rst[0], 0.5], // RST
    ["confirm.wav", T.closed, 0.4],
    ["click.wav", T.m3[0], 0.5], // ③ ACK
    ["pop.wav", T.note3, 0.3],
    ["success.wav", T.done, 0.45], // established
    ["confirm.wav", T.dataGot, 0.4],
  ] as const).map(([file, t, volume]) => ({ file, at: S0 + KEY_POINT.on(t), volume })),
  { file: "success.wav", at: S0 + KEY_POINT.on(T.summary) + 10, volume: 0.4 },
];

export const TcpShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.askEnd, end: AT.end }}
    captions={CAPTIONS}
    music="tcp-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.hook} blocks={AT.end} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={4} title={"連線要握手三次\n「兩次」為什麼不夠？"} />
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
        title="第三次，確認真的要連"
        titleSize={76}
        subtitle="連上之後，資料在路上掉了怎麼辦？"
        chips={["SYN", "SYN-ACK", "ACK"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
