// "下載到一半網路抖了一下，檔案為什麼沒缺一塊？" — Ask why #05, a story Short about
// TCP acknowledgements (ACK) and retransmission. Same world as #03/#04: the orange
// dot, a computer as a building, a port as a numbered window, a program as a clerk.
// Ask why (one letter lost on the way — how does the sender know?)
// → Pin it down (the window stamps a receipt; no receipt before the timer
//   runs out = send the same letter again)
// → Build it (a real tcpdump: same seq 1:101 sent twice, then ack 101)
// → end card. All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see the PR):
// - one letter at a time; real TCP may have many segments in flight and uses
//   cumulative ACKs ("I have everything before byte N").
// - the retransmission timer is drawn as a clock; its length is not a number
//   in the story (RFC 6298 allows 1 s minimum, Linux uses a smaller floor, the
//   demo saw ~0.2 s on loopback).
// - the letter, stamp and receipt are the story; a real ACK is a packet header.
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
  bgEnd: 150, // background: connection is ready, data goes as letters
  send1: [150, 205], // letter ① goes to the window
  stamp1: 215, // the window stamps a receipt
  rcpt1: [225, 280], // receipt flies back
  got1: 285,
  askEnd: 330, // Ask why → Pin it down
  send2: [340, 395], // letter ② goes... and falls on the way
  lost: 372,
  noRcpt: 410, // nobody got it: no receipt
  waitFrom: 420, // sender waits, clock runs
  timeout: 540, // clock rings
  resend: [555, 610], // same letter again
  stamp2: 620,
  rcpt2: [630, 685],
  got2: 690,
  summary: 760,
};

const LEN = {
  intro: OPENER_FRAMES,
  hook: 150,
  stage: 1010,
  build: 600,
  end: 180,
};
// Build it, one screen per step: [name, length in frames].
const BUILD = [
  ["drop", 150], // terminal A: make arriving data packets vanish for a moment
  ["send", 130], // terminal B: send 100 bytes
  ["packets", 230], // terminal C: the same seq twice, then ack 101
  ["result", 90], // the server got all 100 bytes
] as const;
const BUILD_AT = BUILD.reduce<Record<string, number>>((acc, [name], i) => {
  acc[name] = i === 0 ? 0 : acc[BUILD[i - 1][0]] + BUILD[i - 1][1];
  return acc;
}, {});
const ORDER = ["intro", "hook", "stage", "build", "end"] as const;
const { at: AT, total } = timeline(ORDER, LEN);
export const ACK_FRAMES = total;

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
  { from: H0, to: H0 + 70, label: ASK, text: "下載到一半\n網路抖了一下" },
  { from: H0 + 70, to: S0, label: ASK, text: "有一封信掉了\n檔案為什麼沒缺一塊？" },
  st(0, T.send1[0], ASK, "兩台電腦先連好線\n資料會切成一封封小信寄出"),
  st(T.send1[0], T.stamp1, ASK, "第一封信\n送到窗口了"),
  st(T.stamp1, T.askEnd, PIN, "窗口收到就蓋章\n寄回一張「回條」（ACK）"),
  st(T.askEnd, T.lost, PIN, "第二封信\n在路上掉了"),
  st(T.lost, T.waitFrom, PIN, "窗口沒收到\n當然也沒有回條"),
  st(T.waitFrom, T.timeout, PIN, "小點開始計時\n等不到回條"),
  st(T.timeout, T.resend[1], PIN, "時間到\n同一封信再寄一次"),
  st(T.resend[1], T.summary, PIN, "這次到了，回條也回來了\n所以檔案不會缺一塊"),
  ...BUILD_CAPTIONS(),
];

function BUILD_CAPTIONS(): Caption[] {
  const b = (name: string, len: number, text: string): Caption => ({
    from: AT.build + BUILD_AT[name],
    to: AT.build + BUILD_AT[name] + len,
    label: "// Build it",
    text,
  });
  return [
    b("drop", 150, "Linux 本機實測\n先讓收到的資料包消失一下"),
    b("send", 130, "另一個終端機\n寄出 100 位元組的資料"),
    b("packets", 230, "抓到的封包：同一封信\nseq 1:101 寄了兩次"),
    b("result", 90, "第二次到了，對方回 ack 101\n資料一個位元組都沒少"),
  ];
}

// ---------------------------------------------------------------------------
// Hook: the letter falls off halfway
// ---------------------------------------------------------------------------
const HOOK_HERO = { x: 220, y: 1080 };
const HOOK_SHOP: BuildingSpec = { x: 760, y: 1080, width: 440, ports: ["443"] };

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const win = windowXY(HOOK_SHOP, 0);
  const send = prog(f, [24, 80]);
  const from: XY = { x: HOOK_HERO.x + 60, y: HOOK_HERO.y + 130 };
  const to: XY = { x: win.x - 40, y: win.y + 330 };
  const lostAt = 0.5;
  const t = Math.min(send, lostAt);
  const drop = fade(f, 56, 100);
  const pos = lerp(from, to, t, 60);
  const wonder = f >= 90;
  return (
    <Scene duration={LEN.hook + XFADE}>
      <Building {...HOOK_SHOP} name="shop.example" plate="203.0.113.10" open={[true]} />
      <Clerk x={win.x} y={win.y} face="(・ω・)" tag="443" />
      {f >= 22 && f < 140 && (
        <At x={pos.x} y={pos.y + drop * 260} scale={pop(f, 22) * 0.8} opacity={1 - fade(f, 100, 130)} rotate={drop * 50}>
          <PortLetter to="shop.example" ip="203.0.113.10" port="443" />
        </At>
      )}
      {f >= 70 && (
        <At x={(from.x + to.x) / 2} y={(from.y + to.y) / 2 + 80} scale={pop(f, 70)} opacity={1 - fade(f, 120, 140)}>
          <Cross size={110} color={COLORS.accent} />
        </At>
      )}
      {wonder && (
        <At x={HOOK_SHOP.x} y={HOOK_SHOP.y + 290} scale={pop(f, 90)}>
          <Tag text="信掉了，怎麼補？" accent />
        </At>
      )}
      <Hero x={HOOK_HERO.x} y={HOOK_HERO.y} face={wonder ? "(・_・;)" : "(・ω・)"} tilt={wonder ? 8 : 0} />
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// The stage
// ---------------------------------------------------------------------------
const HERO = { x: 240, y: 800 };
const SHOP: BuildingSpec = { x: 740, y: 800, width: 440, ports: ["443"] };
const SHOP_IP = "203.0.113.10";

// A round clock that fills while the sender waits.
const Timer: React.FC<{ p: number; ring: boolean }> = ({ p, ring }) => {
  const R = 54;
  const C = 2 * Math.PI * R;
  return (
    <svg width={150} height={150} viewBox="-75 -75 150 150" style={{ transform: ring ? `rotate(${Math.sin(p * 90) * 8}deg)` : undefined }}>
      <circle r={R} fill={COLORS.surface} stroke={COLORS.border} strokeWidth={8} />
      <circle
        r={R}
        fill="none"
        stroke={COLORS.accent}
        strokeWidth={10}
        strokeLinecap="round"
        strokeDasharray={C}
        strokeDashoffset={C * (1 - p)}
        transform="rotate(-90)"
      />
      <text textAnchor="middle" y={16} fontSize={44} fill={COLORS.fg} fontFamily={FONTS.body} fontWeight={700}>
        {ring ? "!" : "⏱"}
      </text>
    </svg>
  );
};

const Stage: React.FC = () => {
  const f = useCurrentFrame();
  const r = (a: number, b: number) => inside(f, a, b);
  const dim = 1 - fade(f, T.summary, T.summary + 15);
  const win = windowXY(SHOP, 0);
  const wave = (a: number) => Math.sin(fade(f, a - 8, a + 22) * Math.PI);

  const from: XY = { x: HERO.x + 40, y: HERO.y + 150 };
  const to: XY = { x: win.x - 20, y: win.y + 330 };
  const back: XY = { x: HERO.x + 120, y: HERO.y + 330 };

  // ① arrives
  const l1 = lerp(from, to, prog(f, T.send1), 50);
  // ② falls half way: stops at 55% and drops
  const p2 = Math.min(prog(f, T.send2), 0.55);
  const fall = fade(f, T.lost, T.lost + 36);
  const l2 = lerp(from, to, p2, 50);
  // the same ② again
  const l3 = lerp(from, to, prog(f, T.resend), 50);
  // receipts
  const rc1 = lerp(to, back, prog(f, T.rcpt1), 40);
  const rc2 = lerp(to, back, prog(f, T.rcpt2), 40);

  const waitP = fade(f, T.waitFrom, T.timeout);
  const clerkFace = f < T.stamp1 ? "(・ω・)" : f < T.askEnd ? "(・ω・)b" : f < T.resend[1] ? "(・ω・)?" : "(・ω・)b";
  const heroFace =
    f < T.send1[0]
      ? "(・ω・)"
      : f < T.got1
        ? "(・ω・)?"
        : f < T.askEnd
          ? "(＾▽＾)"
          : f < T.noRcpt
            ? "(・_・;)"
            : f < T.timeout
              ? "(・_・?)"
              : f < T.got2
                ? "(・ω・)"
                : "(＾▽＾)";

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: dim }}>
        <div style={{ opacity: fade(f, 4, 18) }}>
          <Building
            {...SHOP}
            name="shop.example"
            plate={SHOP_IP}
            open={[true]}
            glow={[Math.max(wave(T.stamp1), wave(T.stamp2))]}
          />
          <Clerk x={win.x} y={win.y} face={clerkFace} tag="443" />
        </div>

        {/* background: a connection is ready; data goes as letters */}
        {r(20, T.send1[0]) && (
          <At x={SHOP.x + 10} y={SHOP.y + 290} scale={pop(f, 24)} opacity={1 - fade(f, T.send1[0] - 12, T.send1[0])}>
            <Tag text="連線已建立 → 資料切成小信" />
          </At>
        )}

        {/* ① goes through */}
        {r(T.send1[0] - 8, T.stamp1) && (
          <At x={l1.x} y={l1.y} scale={pop(f, T.send1[0] - 8) * 0.8}>
            <PortLetter to="shop.example" ip={SHOP_IP} port="443" />
          </At>
        )}
        {r(T.send1[0] - 8, T.send1[0] + 30) && (
          <At x={HERO.x + 60} y={HERO.y - 150} scale={pop(f, T.send1[0] - 8)} opacity={1 - fade(f, T.send1[0] + 18, T.send1[0] + 30)}>
            <Tag text="第 1 封" />
          </At>
        )}

        {/* the stamp and the receipt that flies back */}
        {r(T.stamp1, T.got1 + 10) && (
          <At x={win.x - 10} y={win.y + 330} scale={pop(f, T.stamp1) * 0.8} opacity={1 - fade(f, T.rcpt1[0] - 5, T.rcpt1[0])}>
            <PortLetter to="shop.example" ip={SHOP_IP} port="443" />
          </At>
        )}
        {r(T.rcpt1[0] - 6, T.got1 + 20) && (
          <At x={rc1.x} y={rc1.y} scale={pop(f, T.rcpt1[0] - 6)} opacity={1 - fade(f, T.got1, T.got1 + 20)}>
            <Tag text="回條 ACK ✓" accent size={34} />
          </At>
        )}

        {/* ② falls */}
        {r(T.send2[0] - 8, T.lost + 60) && (
          <At
            x={l2.x}
            y={l2.y + fall * 260}
            scale={pop(f, T.send2[0] - 8) * 0.8}
            opacity={1 - fade(f, T.lost + 28, T.lost + 58)}
            rotate={fall * 50}
          >
            <PortLetter to="shop.example" ip={SHOP_IP} port="443" />
          </At>
        )}
        {r(T.send2[0] - 8, T.send2[0] + 30) && (
          <At x={HERO.x + 60} y={HERO.y - 150} scale={pop(f, T.send2[0] - 8)} opacity={1 - fade(f, T.send2[0] + 18, T.send2[0] + 30)}>
            <Tag text="第 2 封" />
          </At>
        )}
        {r(T.lost, T.waitFrom + 40) && (
          <At x={(from.x + to.x) / 2 + 40} y={(from.y + to.y) / 2 + 30} scale={pop(f, T.lost)} opacity={1 - fade(f, T.waitFrom + 20, T.waitFrom + 40)}>
            <Cross size={110} color={COLORS.accent} />
          </At>
        )}
        {r(T.noRcpt, T.waitFrom + 40) && (
          <At x={SHOP.x} y={SHOP.y + 420} scale={pop(f, T.noRcpt)} opacity={1 - fade(f, T.waitFrom + 20, T.waitFrom + 40)}>
            <Tag text="沒有回條" accent />
          </At>
        )}

        {/* the timer */}
        {r(T.waitFrom, T.resend[0] + 20) && (
          <At x={HERO.x + 20} y={HERO.y + 420} scale={pop(f, T.waitFrom)} opacity={1 - fade(f, T.resend[0], T.resend[0] + 20)}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <Timer p={waitP} ring={f >= T.timeout} />
              <Tag text={f >= T.timeout ? "時間到！" : "等回條…"} accent={f >= T.timeout} />
            </div>
          </At>
        )}

        {/* the same letter again */}
        {r(T.resend[0] - 8, T.stamp2) && (
          <At x={l3.x} y={l3.y} scale={pop(f, T.resend[0] - 8) * 0.8}>
            <PortLetter to="shop.example" ip={SHOP_IP} port="443" />
          </At>
        )}
        {r(T.resend[0] - 8, T.resend[0] + 30) && (
          <At x={HERO.x + 60} y={HERO.y - 150} scale={pop(f, T.resend[0] - 8)} opacity={1 - fade(f, T.resend[0] + 18, T.resend[0] + 30)}>
            <Tag text="第 2 封（再寄）" accent />
          </At>
        )}
        {r(T.stamp2, T.got2 + 10) && (
          <At x={win.x - 10} y={win.y + 330} scale={pop(f, T.stamp2) * 0.8} opacity={1 - fade(f, T.rcpt2[0] - 5, T.rcpt2[0])}>
            <PortLetter to="shop.example" ip={SHOP_IP} port="443" />
          </At>
        )}
        {r(T.rcpt2[0] - 6, T.got2 + 20) && (
          <At x={rc2.x} y={rc2.y} scale={pop(f, T.rcpt2[0] - 6)} opacity={1 - fade(f, T.got2, T.got2 + 20)}>
            <Tag text="回條 ACK ✓" accent size={34} />
          </At>
        )}

        <Hero {...HERO} face={heroFace} tilt={heroFace === "(・_・?)" ? 8 : 0} />
      </AbsoluteFill>

      {f >= T.summary && <Summary frame={f - T.summary} />}
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { n: "1", title: "收到信，就回「回條」（ACK）", detail: "回條告訴寄信的人：這部分我收到了" },
  { n: "2", title: "計時器到了還沒回條 → 重寄", detail: "同一封信再寄一次，不是寄新的" },
  { n: "3", title: "所以檔案不會缺一塊", detail: "掉了的信會被補上" },
  { n: "4", title: "這集簡化：一次只寄一封", detail: "實際 TCP 可以一次寄很多封" },
];

const Summary: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", top: 210, left: 90, right: 90 }}>
    <div style={{ opacity: fade(frame, 4, 14) }}>
      <MonoLabel>// Pin it down</MonoLabel>
      <div style={{ marginTop: 20, fontFamily: FONTS.body, fontWeight: 700, fontSize: 72, color: COLORS.fg }}>
        回條與重寄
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
            <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: i === 1 ? 40 : 44, color: COLORS.fg }}>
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
// Build it. Real run (Linux, kernel 7.0.0-1021-aws, tcpdump 4.99.6, Python 3.14),
// with a small TCP server on 127.0.0.1:4000 and a client that connects, then
//   sudo iptables -I INPUT -i lo -p tcp --dport 4000 -m length --length 120: -j DROP
// sends 100 bytes, and removes the rule 0.1 s later. tcpdump runs on lo and sees
// the packet leave (before the INPUT rule drops it), so it shows both the first
// send and the retransmission. Shown trimmed: timestamps are relative to the
// first send, IP prefixes, ports and TCP options are dropped; seq/ack numbers are
// tcpdump's relative numbers. Raw lines: seq 1:101 at +0.000 s and +0.201 s,
// then ack 101 at +0.201 s (see the PR). The video shows a simplified log with
// the commands left out; the sender/receiver/receipt labels replace the raw
// tcpdump columns. The rerun with scripts and raw output belongs in
// docs/evidence/AckShort/ (not yet done, see the PR).
// Terminal text is ASCII only: the mono font has no Chinese glyphs.
// ---------------------------------------------------------------------------
type Step = {
  cmd: string;
  output: string[];
  callouts: { line: number; at: number; tag: string; text: string }[];
};
const STEPS: Record<(typeof BUILD)[number][0], Step> = {
  drop: {
    cmd: "# Simplified log (commands left out)",
    output: ["receiver: drop incoming data for a moment", "# like a letter lost on the way"],
    callouts: [
      { line: 0, at: 60, tag: "簡化", text: "實測紀錄，已省略指令" },
      { line: 1, at: 90, tag: "DROP", text: "收信端先讓資料掉一下" },
    ],
  },
  send: {
    cmd: "# Simplified log (commands left out)",
    output: ["sender: send 100 bytes", "receiver: stop dropping after 0.1 s"],
    callouts: [
      { line: 0, at: 55, tag: "簡化", text: "只留下寄出、重寄、回條" },
      { line: 1, at: 90, tag: "100", text: "寄出 100 位元組" },
    ],
  },
  packets: {
    cmd: "# Simplified log (commands left out)",
    output: [
      "# Trimmed. Time is relative to the first send",
      "+0.000 send     seq 1:101 (100 bytes)",
      "+0.201 send     seq 1:101 (100 bytes)",
      "+0.201 receipt  ack 101",
    ],
    callouts: [
      { line: 1, at: 60, tag: "send", text: "第一次寄出：seq 1:101，掉了" },
      { line: 2, at: 110, tag: "again", text: "約 0.2 秒後同一封再寄，序號不變" },
      { line: 3, at: 165, tag: "ack 101", text: "對方回條：1 到 100 都收到了" },
    ],
  },
  result: {
    cmd: "# Simplified log (commands left out)",
    output: ["receiver got 100 bytes"],
    callouts: [{ line: 0, at: 40, tag: "100", text: "100 位元組一個不少" }],
  },
};

// ---------------------------------------------------------------------------
// Sound (existing sound effects and the #03 track; no new audio assets)
// ---------------------------------------------------------------------------
const SFX = [
  { file: "pop.wav", at: AT.intro + 4, volume: 0.45 },
  { file: "confirm.wav", at: AT.intro + 22, volume: 0.35 },
  { file: "click.wav", at: AT.hook + 24, volume: 0.6 }, // send
  { file: "alert.wav", at: AT.hook + 70, volume: 0.35 }, // lost
  { file: "pop.wav", at: S0 + 24, volume: 0.3 },
  { file: "click.wav", at: S0 + T.send1[0], volume: 0.5 }, // ①
  { file: "pop.wav", at: S0 + T.stamp1, volume: 0.4 }, // stamp
  { file: "confirm.wav", at: S0 + T.got1, volume: 0.4 }, // receipt back
  { file: "click.wav", at: S0 + T.send2[0], volume: 0.5 }, // ②
  { file: "alert.wav", at: S0 + T.lost, volume: 0.4 }, // lost
  { file: "pop.wav", at: S0 + T.waitFrom, volume: 0.3 },
  { file: "alert.wav", at: S0 + T.timeout, volume: 0.4 }, // timer rings
  { file: "click.wav", at: S0 + T.resend[0], volume: 0.5 }, // again
  { file: "pop.wav", at: S0 + T.stamp2, volume: 0.4 },
  { file: "success.wav", at: S0 + T.got2, volume: 0.45 },
  { file: "success.wav", at: S0 + T.summary + 10, volume: 0.4 },
  { file: "confirm.wav", at: AT.build + BUILD_AT.packets + 110, volume: 0.45 },
  { file: "pop.wav", at: AT.end, volume: 0.4 },
];

export const AckShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.askEnd, build: AT.build, end: AT.end }}
    captions={CAPTIONS}
    music="port-bgm.wav" // reused from #03 (scripts/make-port-bgm.py, synthesized, free to use)
    sfx={SFX}
  >
    <Sequence durationInFrames={LEN.intro + XFADE}>
      <EpisodeOpener episode={5} title={"網路抖了一下\n檔案為什麼沒缺一塊？"} duration={LEN.intro + XFADE} />
    </Sequence>
    <Sequence from={AT.hook} durationInFrames={LEN.hook + XFADE}>
      <Hook />
    </Sequence>
    <Sequence from={AT.stage} durationInFrames={LEN.stage + XFADE}>
      <Scene duration={LEN.stage + XFADE}>
        <Stage />
      </Scene>
    </Sequence>
    {BUILD.map(([name, len]) => (
      <Sequence key={name} from={AT.build + BUILD_AT[name]} durationInFrames={len + XFADE}>
        <TerminalCallouts
          duration={len + XFADE}
          cmd={STEPS[name].cmd}
          output={STEPS[name].output}
          callouts={STEPS[name].callouts}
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
    ))}
    <Sequence from={AT.end}>
      <EndCard
        duration={LEN.end}
        title="收到就回條，沒回條就重寄"
        titleSize={68}
        subtitle="每封信都要等回條，不是很慢嗎？"
        chips={["ACK", "計時器", "重寄"]}
      />
    </Sequence>
  </StoryShort>
);
