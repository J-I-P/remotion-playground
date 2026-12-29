// Cards that explain one word each. script.ts has a line keyed with the same
// name; the card covers the scene while that line is spoken.
import React from "react";
import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../brand/tokens";
import { BLUE, Box, fade, ORANGE, pop, prog, Svg, T } from "./kit";
import { cues, sections } from "./script";

const FG = COLORS.fg;
type Art = React.FC<{ f: number }>; // drawn between x 160 and 940, y 200 and 820

const Packet: Art = ({ f }) => {
  const apart = prog(f, [50, 80]);
  return (
    <Svg>
      {Array.from({ length: 12 }, (_, i) => {
        const [c, r] = [i % 4, Math.floor(i / 4)];
        return <rect key={i} x={550 + (c - 1.5) * (120 + 38 * apart) - 60} y={500 + (r - 1) * (120 + 38 * apart) - 60} width={121 - apart} height={121 - apart} rx={20 * apart} fill={i === 5 && f > 95 ? ORANGE : FG} />;
      })}
    </Svg>
  );
};

const Tcp: Art = ({ f: t }) => {
  const f = t % 150; // three packets, again and again
  return (
  <>
    {["寄", "收"].map((n, i) => <Box key={n} x={170 + i * 620} y={400} w={150} h={210}><T x={72} y={62} size={56} align="center">{n}</T></Box>)}
    <Svg>
      {[0, 1, 2].map((i) => {
        const go = prog(f, [15 + i * 32, 45 + i * 32]);
        const back = prog(f, [45 + i * 32, 75 + i * 32]);
        return (
          <g key={i}>
            {go > 0 && go < 1 && <rect x={350 + 380 * go} y={430} width={54} height={54} rx={10} fill={FG} />}
            {back > 0 && back < 1 && <circle cx={755 - 380 * back} cy={560} r={17} fill={ORANGE} />}
          </g>
        );
      })}
      <path d="M345 510 H770" stroke="rgba(255,255,255,0.15)" strokeWidth={3} />
    </Svg>
    <T x={556} y={350} size={34} align="center" color={BLUE}>編好號碼的封包</T>
    <T x={556} y={610} size={34} align="center" color={ORANGE}>收到了</T>
  </>
  );
};

const Udp: Art = ({ f }) => (
  <>
    {["寄", "收"].map((n, i) => <Box key={n} x={170 + i * 620} y={400} w={150} h={210}><T x={72} y={62} size={56} align="center">{n}</T></Box>)}
    <Svg>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const go = prog(f, [15 + i * 18, 50 + i * 18]);
        const lost = i === 2;
        if (go <= 0 || go >= 1) return null;
        return <rect key={i} x={350 + 380 * go} y={478} width={54} height={54} rx={10} fill={lost ? ORANGE : FG} opacity={lost ? 1 - fade(go, 0.45, 0.6) : 1} />;
      })}
      <path d="M535 482 l46 46 m0 -46 l-46 46" stroke={ORANGE} strokeWidth={10} opacity={fade(f, 68, 74)} />
    </Svg>
    <T x={556} y={570} size={34} align="center" color={ORANGE} opacity={fade(f, 70, 80)}>掉了就掉了</T>
  </>
);

const Stream: Art = ({ f }) => (
  <>
    {([["文字", FG], ["版面", BLUE], ["圖片", "#FFB27A"]] as const).map(([n, c], r) => (
      <React.Fragment key={n}>
        <T x={270} y={300 + r * 150} size={44} align="right" color={c}>{n}</T>
        <Svg>
          <path d={`M300 ${390 + r * 150} H930`} stroke="rgba(255,255,255,0.15)" strokeWidth={3} />
          {Array.from({ length: 5 }, (_, i) => <rect key={i} x={310 + i * 122 - (1 - pop(f, 10 + r * 14 + i * 4)) * 60} y={290 + r * 150} width={104} height={84} rx={14} fill={c} opacity={fade(f, 10 + r * 14 + i * 4, 18 + r * 14 + i * 4)} />)}
        </Svg>
      </React.Fragment>
    ))}
  </>
);

const CARDS: Record<string, { word: string; means: string; Art: Art }> = {
  "open-packet": { word: "封包", means: "資料切成的一小塊。\n網路一次寄一塊。", Art: Packet },
  "open-tcp": { word: "TCP", means: "一套寄送規則：\n一個不少，順序不亂。", Art: Tcp },
  "blocking-udp": { word: "UDP", means: "更簡單的寄送規則：\n寄出去就不管了。", Art: Udp },
  "quic-stream": { word: "串流", means: "一份自己排隊的資料。\n英文是 stream。", Art: Stream },
};
const SPANS = sections.flatMap((s) => Object.values(s.at)).filter((c) => CARDS[c.id]).map((c) => ({ ...CARDS[c.id], from: c.from, to: c.to + 6 }));

// How much a card covers the scene at a film frame, 0 to 1.
export const covered = (f: number) => Math.max(0, ...SPANS.map((s) => Math.min(fade(f, s.from - 8, s.from), 1 - fade(f, s.to, s.to + 8))));

export const Cards: React.FC<{ f: number }> = ({ f }) => (
  <>
    {SPANS.filter((s) => f >= s.from - 8 && f < s.to + 8).map(({ word, means, Art, from, to }) => (
      <AbsoluteFill key={word} style={{ opacity: Math.min(fade(f, from, from + 8), 1 - fade(f, to - 8, to)) }}>
        <Art f={f - from} />
        <T x={1080} y={300} size={150} color={ORANGE}>{word}</T>
        <T x={1086} y={540} size={52} width={760}>{means}</T>
      </AbsoluteFill>
    ))}
  </>
);

// The word the film is using now, kept at the top so nobody has to remember it.
// [line, word, meaning]; each stays until the next one or the end of its chapter.
const TERMS: [string, number, string, string][] = [
  ["setup-02", 0.3, "IP", "電腦在網路上的地址"],
  ["setup-05", 0, "RTT", "一趟來回的時間"],
  ["setup-08", 0.5, "Port", "電腦裡的哪個程式"],
  ["setup-10", 0, "TLS", "加密，網址列的鎖頭"],
  ["setup-12", 0, "RTT", "一趟來回的時間"],
  ["number-03", 0.1, "ACK", "確認，表示收到了"],
  ["number-06", 0, "SACK", "補充說後面哪些到了"],
  ["number-10", 0, "RTT", "一趟來回的時間"],
  ["window-04", 0, "視窗", "寄出、還沒確認的上限"],
  ["window-08", 0, "頻寬", "每秒能通過多少資料"],
  ["window-10", 0, "視窗", "寄出、還沒確認的上限"],
  ["window-11", 0, "RTT", "一趟來回的時間"],
  ["window-18", 0.7, "bufferbloat", "隊伍太長，人人都慢"],
  ["window-20", 0, "視窗", "寄出、還沒確認的上限"],
  ["congestion-02", 0, "壅塞視窗", "TCP 自己猜的上限"],
  ["congestion-07", 0, "Reno、CUBIC", "決定退多少的公式"],
  ["congestion-14", 0, "緩衝區", "路口可以排隊的空間"],
  ["congestion-15", 0, "BBR", "先量路有多寬的公式"],
  ["blocking-03", 0, "隊頭阻塞", "前面卡住，後面全等"],
  ["blocking-10", 0, "UDP", "寄出去就不管的規則"],
  ["quic-01", 0.5, "HTTP/2", "多個檔案共用一條連線"],
  ["quic-05", 0, "QUIC", "蓋在 UDP 上的可靠規則"],
  ["quic-07", 0, "串流", "一份自己排隊的資料"],
];
const TAGS = TERMS.map(([id, share, word, means]) => {
  const s = sections.find((x) => x.at[id]);
  if (!s) throw new Error(id);
  const c = s.at[id];
  return { word, means, from: c.from + share * (c.to - c.from), end: s.to };
});

export const TermTag: React.FC<{ f: number }> = ({ f }) => {
  const i = TAGS.findIndex((t, k) => f >= t.from && f < Math.min(t.end, TAGS[k + 1]?.from ?? Infinity));
  if (i < 0) return null;
  const { word, means, from, end } = TAGS[i];
  const to = Math.min(end, TAGS[i + 1]?.from ?? Infinity);
  return (
    <div style={{ position: "absolute", left: 380, top: 44, opacity: Math.min(fade(f, from, from + 8), 1 - fade(f, to - 8, to)) * (1 - covered(f)) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, height: 50, padding: "0 20px", borderRadius: 25, backgroundColor: COLORS.surface, whiteSpace: "nowrap", fontFamily: FONTS.body, fontSize: 28, fontWeight: 700 }}>
        <span style={{ color: ORANGE }}>{word}</span>
        <span style={{ color: BLUE }}>{means}</span>
      </div>
    </div>
  );
};
