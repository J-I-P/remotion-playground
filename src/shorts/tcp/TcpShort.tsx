// "傳資料前，為什麼要先「握手」？" — Ask why #04, a story Short about the TCP
// three-way handshake. Same world as #03: the orange dot, a computer as a
// building, a port as a numbered window, a program listening on it as a clerk.
// Ask why (window found — but is anyone ready behind it?) → Pin it down
// (three messages: SYN, SYN-ACK, ACK; then data; nobody listening = refused)
// → Build it (a real tcpdump of the three packets + a real refused curl)
// → end card. All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see the PR): the sequence numbers the
// three messages also exchange are only mentioned in the terminal; the
// third message may carry data in real TCP; a refusal is really a reset (RST).
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { MonoLabel, Scene } from "../parts";
import { Cross } from "../https-lock/props";
import { Building, type BuildingSpec, Clerk, PortLetter, windowXY } from "../port/props";
import { fade, inside, lerp, pop, prog, timeline, type XY } from "../../story/anim";
import { type Caption, Highlighted } from "../../story/Captions";
import { At, Hero } from "../../story/cast";
import { EndCard } from "../../story/EndCard";
import { EpisodeOpener, OPENER_FRAMES } from "../../story/EpisodeOpener";
import { StoryShort } from "../../story/StoryShort";
import { TerminalCallouts } from "../../story/TerminalCallouts";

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
  recapGlow: [40, 70], // recap: house number → window 443
  letterIn: 150, // a letter is brought to the window
  asleep: 160, // ...but is anyone ready behind it?
  askEnd: 330, // Ask why → Pin it down
  ladderIn: 340, // the two lifelines appear
  m1: [400, 460], // ① SYN        hero → window
  note1: 470,
  m2: [540, 600], // ② SYN-ACK    window → hero
  note2: 610,
  m3: [680, 740], // ③ ACK        hero → window
  note3: 750,
  done: 800, // connection established
  data: [880, 950], // now the letter goes through
  dataGot: 955,
  why: 1010, // why the third message?
  refuseIn: 1130, // second try, nobody at the window
  refuseSend: [1170, 1230],
  refuse: 1235,
  summary: 1390,
};

const LEN = {
  intro: OPENER_FRAMES, // channel opener
  hook: 180, // the letter flies off before the other side is ready
  stage: 1700, // the story (ask + pin it down + summary)
  build: 500, // tcpdump + curl
  end: 180,
};
const ORDER = ["intro", "hook", "stage", "build", "end"] as const;
const { at: AT, total } = timeline(ORDER, LEN);
export const TCP_FRAMES = total;

const XFADE = 10;

// ---------------------------------------------------------------------------
// Captions
// ---------------------------------------------------------------------------
const H0 = AT.hook;
const S0 = AT.stage;
const st = (from: number, to: number, label: string, text: string): Caption => ({
  from: S0 + from,
  to: S0 + to,
  label,
  text,
});
const ASK = "// Ask why";
const PIN = "// Pin it down";
const CAPTIONS: Caption[] = [
  { from: H0, to: H0 + 90, label: ASK, text: "你按下「送出」\n資料立刻飛出去" },
  { from: H0 + 90, to: S0, label: ASK, text: "對方還沒準備好\n會怎麼樣？" },
  st(0, T.letterIn, ASK, "上一集：「門牌」（IP）找到這台電腦\n「窗口」（port）找到哪個程式"),
  st(T.letterIn, T.askEnd, ASK, "信送到窗口了\n可是窗口後面的人「準備好」了嗎？"),
  st(T.askEnd, T.m1[0], PIN, "所以資料送出前，先「打招呼」\n這叫「三次握手」：一共三個訊息"),
  st(T.m1[0], T.m2[0], PIN, "①「小點」先說：SYN\n意思是「我想連線，你在嗎？」"),
  st(T.m2[0], T.m3[0], PIN, "②「窗口」回：SYN-ACK\n意思是「聽到了，我也準備好了」"),
  st(T.m3[0], T.done, PIN, "③「小點」再回：ACK\n意思是「收到，那我開始了」"),
  st(T.done, T.data[0], PIN, "三個訊息交換完\n「連線建立」"),
  st(T.data[0], T.why, PIN, "這時候，信才真的遞進窗口"),
  st(T.why, T.refuseIn, PIN, "第③個訊息很重要\n窗口要確定「小點也聽得到它」"),
  st(T.refuseIn, T.refuse, PIN, "要是窗口沒人顧呢？\n（沒有程式在「監聽」）"),
  st(T.refuse, T.summary, PIN, "連第一個 SYN 都沒人接\n握不成手 →「拒絕連線」"),
  { from: AT.build, to: AT.build + 170, label: "// Build it", text: "打開終端機試試看\n用 tcpdump 看真的封包" },
  { from: AT.build + 170, to: AT.end, label: "// Build it", text: "Linux 網卡用「lo」\nmacOS 用「lo0」" },
];

// ---------------------------------------------------------------------------
// Hook: the letter flies at a window that isn't ready
// ---------------------------------------------------------------------------
const HOOK_HERO = { x: 220, y: 1080 };
const HOOK_SHOP: BuildingSpec = { x: 760, y: 1080, width: 440, ports: ["443"] };

const Hook: React.FC = () => {
  const f = useCurrentFrame();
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
      <Hero
        x={HOOK_HERO.x}
        y={HOOK_HERO.y}
        face={wonder ? "(・_・;)" : "(・ω・)"}
        tilt={wonder ? 8 : 0}
        squash={fade(f, 95, 99) - fade(f, 99, 108)}
      />
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// The stage
// ---------------------------------------------------------------------------
const HERO = { x: 240, y: 800 };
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
  { at: T.note1, side: "s" as const, row: 0, text: "收到 SYN\n我聽得到小點" },
  { at: T.note2, side: "c" as const, row: 1, text: "收到 SYN-ACK\n雙向都通了" },
  { at: T.note3, side: "s" as const, row: 2, text: "收到 ACK\n小點也聽得到我" },
];

const Stage: React.FC = () => {
  const f = useCurrentFrame();
  const r = (a: number, b: number) => inside(f, a, b);
  const dim = 1 - fade(f, T.summary, T.summary + 15);
  const win = windowXY(SHOP, 0);
  const wave = (a: number) => Math.sin(fade(f, a - 8, a + 22) * Math.PI);
  const ladderO = fade(f, T.ladderIn, T.ladderIn + 20) * (1 - fade(f, T.refuseIn - 20, T.refuseIn));
  const established = f >= T.done && f < T.refuseIn - 10;

  // Window: shuttered (nobody ready) until the SYN is heard; the second try has nobody at all.
  const secondTry = f >= T.refuseIn;
  const clerkHere = !secondTry || f < T.refuseIn + 20;
  const open = [f >= T.m1[1] && !secondTry];

  // The data letter, after the handshake.
  const from: XY = { x: HERO.x + 40, y: HERO.y + 150 };
  const to: XY = { x: win.x - 20, y: win.y + 330 };
  const dataXY = lerp(from, to, prog(f, T.data), 50);

  // Second try: a SYN goes to the empty window and bounces.
  const refXY = lerp(from, to, prog(f, T.refuseSend), 40);
  const refBack = fade(f, T.refuse + 70, T.refuse + 100);

  const heroFace =
    f < T.letterIn
      ? "(・ω・)"
      : f < T.askEnd
        ? "(・_・?)"
        : f < T.m2[1]
          ? "(・ω・)"
          : f < T.dataGot
            ? "(＾▽＾)"
            : f < T.refuseIn
              ? "(・ω・)b"
              : f < T.refuse
                ? "(・ω・)"
                : "(・_・;)";
  const clerkFace = !open[0] ? "(－_－)zzz" : f < T.m2[1] ? "(・ω・)?" : f < T.dataGot ? "(・ω・)b" : "(・ω・)";
  const heroSquash = fade(f, T.done, T.done + 4) - fade(f, T.done + 4, T.done + 13);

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
            glow={[Math.max(wave(T.recapGlow[1]), wave(T.m1[1]), wave(T.done + 5), wave(T.dataGot))]}
            plateGlow={Math.sin(fade(f, T.recapGlow[0], T.recapGlow[1]) * Math.PI)}
          />
          {clerkHere && (
            <Clerk x={win.x} y={win.y} face={clerkFace} tag="443" opacity={secondTry ? 1 - fade(f, T.refuseIn, T.refuseIn + 20) : 1} />
          )}
        </div>

        {/* recap: the house number brought us here, the window is next */}
        {r(T.recapGlow[0], T.letterIn) && (
          <At x={SHOP.x + 10} y={SHOP.y + 290} scale={pop(f, T.recapGlow[0] + 10)} opacity={1 - fade(f, T.letterIn - 12, T.letterIn)}>
            <Tag text="門牌找到電腦 → 窗口找到程式" />
          </At>
        )}

        {/* ask: is anyone ready behind the window? */}
        {r(T.letterIn, T.askEnd) && (
          <>
            <At
              x={win.x - 20 + Math.sin(f / 6) * 4}
              y={win.y + 250}
              scale={pop(f, T.letterIn) * 0.8}
              opacity={1 - fade(f, T.askEnd - 12, T.askEnd)}
            >
              <PortLetter to="shop.example" ip={SHOP_IP} port="443" />
            </At>
            {f >= T.asleep && (
              <At x={SHOP.x} y={SHOP.y + 400} scale={pop(f, T.asleep)} opacity={1 - fade(f, T.askEnd - 12, T.askEnd)}>
                <Tag text="他準備好了嗎？" accent />
              </At>
            )}
          </>
        )}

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

        {/* connection established */}
        {established && (
          <At x={(LANE.c + LANE.s) / 2} y={LIFE.bottom - 10} scale={pop(f, T.done)} opacity={1 - fade(f, T.refuseIn - 30, T.refuseIn - 10)}>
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
        {r(T.why, T.refuseIn - 10) && (
          <At
            x={LANE.s + 110}
            y={ROW0 + 2 * ROW_STEP - 80}
            scale={pop(f, T.why)}
            opacity={1 - fade(f, T.refuseIn - 30, T.refuseIn - 10)}
          >
            <Tag text="窗口也要確認" />
          </At>
        )}

        {/* second try: empty window */}
        {r(T.refuseIn, T.summary) && (
          <At x={SHOP.x} y={SHOP.y + 540} scale={pop(f, T.refuseIn)} opacity={1 - fade(f, T.refuse + 80, T.refuse + 100)}>
            <Tag text="窗口沒人顧" />
          </At>
        )}
        {r(T.refuseSend[0] - 8, T.refuse + 100) && (
          <At
            x={refXY.x}
            y={refXY.y + refBack * 80}
            scale={pop(f, T.refuseSend[0] - 8) * 0.8}
            opacity={1 - refBack}
          >
            <div style={{ position: "relative" }}>
              <Tag text="SYN" accent size={34} />
              {f >= T.refuse && (
                <div style={{ position: "absolute", left: 30, top: -30, transform: `scale(${pop(f, T.refuse)})` }}>
                  <Cross size={80} color={COLORS.accent} />
                </div>
              )}
            </div>
          </At>
        )}
        {r(T.refuse, T.summary) && (
          <At x={LANE.c + 120} y={SHOP.y + 480} scale={pop(f, T.refuse)} opacity={1 - fade(f, T.refuse + 80, T.refuse + 100)}>
            <Tag text="拒絕連線" accent size={34} />
          </At>
        )}

        <Hero {...HERO} face={heroFace} squash={heroSquash} tilt={heroFace === "(・_・?)" ? 8 : 0} />
      </AbsoluteFill>

      {f >= T.summary && <Summary frame={f - T.summary} />}
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { n: "1", title: "傳資料前，先「握手」", detail: "確認雙方都準備好了" },
  { n: "2", title: "三個訊息：SYN → SYN-ACK → ACK", detail: "小點→窗口、窗口→小點、小點→窗口" },
  { n: "3", title: "沒人在聽 →「拒絕連線」", detail: "窗口沒程式，連第一步都握不成" },
  { n: "4", title: "HTTPS 的鎖頭在握手之後", detail: "先連上線，再談加密（EP01）" },
];

const Summary: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", top: 210, left: 90, right: 90 }}>
    <div style={{ opacity: fade(frame, 4, 14) }}>
      <MonoLabel>// Pin it down</MonoLabel>
      <div style={{ marginTop: 20, fontFamily: FONTS.body, fontWeight: 700, fontSize: 72, color: COLORS.fg }}>
        三次握手
      </div>
    </div>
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
            <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: i === 1 ? 40 : 48, color: COLORS.fg }}>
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
// Build it. These lines are real: captured on Linux loopback with
//   sudo tcpdump -i lo -n -c 3 'tcp port 3000'
// while `curl http://127.0.0.1:3000` talked to `python3 -m http.server 3000`,
// then curl again after the server was stopped. Shown trimmed: timestamps,
// IP prefixes and TCP options are dropped; `ack 1` is tcpdump's relative number.
// ---------------------------------------------------------------------------
const CMD = "$ sudo tcpdump -i lo -n -c 3 'tcp port 3000'";
const OUTPUT = [
  "# in another terminal: curl http://127.0.0.1:3000",
  "44840 > 3000: Flags [S], seq 370682858",
  "3000 > 44840: Flags [S.], seq 1591878715, ack 370682859",
  "44840 > 3000: Flags [.], ack 1",
  " ",
  "$ curl http://127.0.0.1:3000   # server stopped",
  "curl: (7) Failed to connect to 127.0.0.1 port 3000",
  "      after 0 ms: Could not connect to server",
];
const CALLOUTS = [
  { line: 1, at: 150, tag: "[S]", text: "第①個：小點 → 窗口，「SYN」" },
  { line: 2, at: 230, tag: "[S.]", text: "第②個：窗口 → 小點，「SYN-ACK」" },
  { line: 3, at: 310, tag: "[.]", text: "第③個：小點 → 窗口，只有「ACK」" },
  { line: 6, at: 390, tag: "(7)", text: "沒人在聽，握不成手 →「拒絕連線」" },
];

// ---------------------------------------------------------------------------
// Sound (existing sound effects and the #03 track; no new audio assets)
// ---------------------------------------------------------------------------
const SFX = [
  { file: "pop.wav", at: AT.intro + 4, volume: 0.45 },
  { file: "confirm.wav", at: AT.intro + 22, volume: 0.35 },
  { file: "click.wav", at: AT.hook + 28, volume: 0.6 }, // send
  { file: "alert.wav", at: AT.hook + 98, volume: 0.35 }, // nobody there
  { file: "pop.wav", at: S0 + T.recapGlow[0], volume: 0.3 },
  { file: "pop.wav", at: S0 + T.letterIn, volume: 0.4 },
  { file: "alert.wav", at: S0 + T.asleep, volume: 0.3 },
  { file: "click.wav", at: S0 + T.m1[0], volume: 0.5 }, // ① SYN
  { file: "pop.wav", at: S0 + T.note1, volume: 0.3 },
  { file: "click.wav", at: S0 + T.m2[0], volume: 0.5 }, // ② SYN-ACK
  { file: "pop.wav", at: S0 + T.note2, volume: 0.3 },
  { file: "click.wav", at: S0 + T.m3[0], volume: 0.5 }, // ③ ACK
  { file: "pop.wav", at: S0 + T.note3, volume: 0.3 },
  { file: "success.wav", at: S0 + T.done, volume: 0.45 }, // established
  { file: "confirm.wav", at: S0 + T.dataGot, volume: 0.4 },
  { file: "pop.wav", at: S0 + T.why, volume: 0.35 },
  { file: "pop.wav", at: S0 + T.refuseIn, volume: 0.4 },
  { file: "alert.wav", at: S0 + T.refuse, volume: 0.4 }, // refused
  { file: "success.wav", at: S0 + T.summary + 10, volume: 0.4 },
  { file: "confirm.wav", at: AT.build + 150, volume: 0.45 },
  { file: "pop.wav", at: AT.end, volume: 0.4 },
];

export const TcpShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.askEnd, build: AT.build, end: AT.end }}
    captions={CAPTIONS}
    music="port-bgm.wav" // reused from #03 (scripts/make-port-bgm.py, synthesized, free to use)
    sfx={SFX}
  >
    <Sequence durationInFrames={LEN.intro + XFADE}>
      <EpisodeOpener episode={4} title={"傳資料前\n為什麼要先「握手」？"} duration={LEN.intro + XFADE} />
    </Sequence>
    <Sequence from={AT.hook} durationInFrames={LEN.hook + XFADE}>
      <Hook />
    </Sequence>
    <Sequence from={AT.stage} durationInFrames={LEN.stage + XFADE}>
      <Scene duration={LEN.stage + XFADE}>
        <Stage />
      </Scene>
    </Sequence>
    <Sequence from={AT.build} durationInFrames={LEN.build + XFADE}>
      <TerminalCallouts
        duration={LEN.build + XFADE}
        cmd={CMD}
        output={OUTPUT}
        callouts={CALLOUTS}
        layout={{
          inset: 40,
          fontSize: 23,
          lineHeight: 1.7,
          pad: 26,
          padY: [24, 30],
          calloutTop: 1150,
          calloutGap: 18,
          calloutPadY: 22,
          tagWidth: 150,
          dimComments: false,
        }}
      />
    </Sequence>
    <Sequence from={AT.end}>
      <EndCard
        duration={LEN.end}
        title="傳資料前，先握手"
        titleSize={80}
        subtitle="SYN → SYN-ACK → ACK。下一問：信掉了怎麼辦？"
        chips={["SYN", "SYN-ACK", "ACK"]}
      />
    </Sequence>
  </StoryShort>
);
