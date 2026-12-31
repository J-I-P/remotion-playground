// The three tricks under harder conditions, with a real call. The numbers are
// the medians of five rounds in docs/evidence/UploadCallLong/LIMITS.md.
import React from "react";
import { COLORS } from "../../brand/tokens";
import { Face } from "./act-real";
import { BLUE, Box, fade, ORANGE, prog, Show, Source, Svg, T, useChapter } from "./kit";

const FG = COLORS.fg;
const SOFT = "rgba(255,255,255,0.18)";

// [packets that may wait, upload Mb/s, video Mb/s, how late in seconds, did it stop]
const LENGTHS: [number, number, number, string, boolean][] = [
  [5, 1.8, 0.9, "0.40", false], [10, 4.0, 2.2, "0.10", false], [20, 6.8, 2.3, "0.11", false], [50, 7.9, 1.6, "0.17", false],
  [100, 8.3, 1.3, "0.27", false], [200, 9.0, 0.6, "0.43", false], [500, 9.3, 0.08, "0.78", true],
];
const K = 40; // px for one Mb
const BASE = 670;

const Lengths: React.FC<{ show: (i: number) => number; hot: (i: number) => boolean; empty?: number; good?: number }> = ({ show, hot, empty = 0, good = 0 }) => (
  <>
    <T x={330} y={BASE - 10 * K - 50} size={30} color={BLUE}>這條路最多 10 Mb</T>
    <Svg>
      <path d={`M320 ${BASE - 10 * K} H1800`} stroke={FG} strokeWidth={3} strokeDasharray="14 12" opacity={0.6} />
      <path d={`M320 ${BASE} H1800`} stroke={BLUE} strokeWidth={4} />
      <rect x={333 + 3 * 210} y={BASE - 10 * K - 8} width={404} height={10 * K + 170} rx={18} fill="none" stroke={ORANGE} strokeWidth={5} opacity={good} />
    </Svg>
    {LENGTHS.map(([n, up, vid, late, stop], i) => {
      const x = 350 + i * 210;
      const p = show(i);
      return (
        <div key={n} style={{ opacity: 0.35 + 0.65 * (hot(i) ? 1 : 0) }}>
          <div style={{ position: "absolute", left: x, top: BASE - up * K * p, width: 160, height: up * K * p, backgroundColor: BLUE }} />
          <div style={{ position: "absolute", left: x, top: BASE - (up + vid) * K * p, width: 160, height: Math.max(vid * K * p - 3, 0), backgroundColor: ORANGE }} />
          {i === 0 && <div style={{ position: "absolute", left: x, top: BASE - 10 * K, width: 160, height: (10 - up - vid) * K, boxSizing: "border-box", border: `4px dashed ${FG}`, opacity: empty }}><T x={76} y={100} size={36} align="center">空的</T></div>}
          <T x={x + 80} y={BASE + 8} size={38} mono align="center">{String(n)}</T>
          <T x={x + 80} y={BASE + 62} size={32} align="center" color={Number(late) > 0.4 || stop ? ORANGE : BLUE} opacity={fade(p, 0.7, 1)}>{`晚 ${late}`}</T>
          {stop && <T x={x + 80} y={BASE + 104} size={32} align="center" color={ORANGE} opacity={fade(p, 0.7, 1)}>會停住</T>}
        </div>
      );
    })}
    <T x={300} y={BASE + 12} size={30} align="right" color={BLUE}>最多排幾個</T>
    <T x={300} y={BASE + 64} size={30} align="right" color={BLUE}>畫面晚幾秒</T>
    <div style={{ position: "absolute", left: 100, top: 400 }}>
      {[[ORANGE, "視訊"], [BLUE, "上傳"]].map(([c, n], i) => <div key={n} style={{ position: "absolute", top: i * 60, width: 34, height: 34, borderRadius: 8, backgroundColor: c }}><T x={50} y={-9} size={34}>{n}</T></div>)}
    </div>
    <Source>實測五輪的中間值，真的 Chrome 視訊</Source>
  </>
);

// A road drawn as a bar: what each side wants, against what fits.
const Width: React.FC<{ y: number; road: number; up: number; vid: number; name: string; verdict: string; bad?: boolean; mark?: number; o?: number }> = ({ y, road, up, vid, name, verdict, bad = false, mark, o = 1 }) => {
  const k = 125;
  return (
    <div style={{ opacity: o }}>
      <T x={260} y={y - 66} size={40} color={bad ? ORANGE : FG}>{name}</T>
      <T x={1760} y={y - 66} size={40} align="right" color={bad ? ORANGE : FG}>{verdict}</T>
      <Box x={260} y={y} w={road * k} h={130} r={16}>{null}</Box>
      <div style={{ position: "absolute", left: 260, top: y + 14, width: up * k, height: 102, borderRadius: 12, backgroundColor: BLUE }}><T x={24} y={22} size={40} color={COLORS.bg}>{`上傳 ${up.toFixed(1)}`}</T></div>
      <div style={{ position: "absolute", left: 264 + up * k, top: y + 14, width: vid * k, height: 102, borderRadius: 12, backgroundColor: ORANGE }}><T x={vid * k / 2} y={22} size={40} align="center" color={COLORS.bg}>{`視訊 ${vid.toFixed(1)}`}</T></div>
      <Svg><path d={`M${260 + road * k} ${y - 2} v150`} stroke={FG} strokeWidth={10} strokeLinecap="round" />{mark && <path d={`M${260 + mark * k} ${y - 10} v150`} stroke={ORANGE} strokeWidth={6} strokeDasharray="12 9" />}</Svg>
      <T x={260 + road * k} y={y + 150} size={32} align="center" color={BLUE}>{`路寬 ${road.toFixed(0)} Mb`}</T>
    </div>
  );
};

// n uploads and one call, each in a lane, let through in turn.
const Lanes: React.FC<{ f: number; n: number; own?: boolean }> = ({ f, n, own = false }) => {
  const rows = own ? 2 : n + 1;
  const h = Math.min(74, 490 / rows);
  const top = 450 - (rows * h) / 2;
  const turn = Math.floor(f / 5) % rows;
  return (
    <Svg>
      {Array.from({ length: rows }, (_, i) => {
        const y = top + i * h;
        const mine = i === 0;
        const s = h * 0.62;
        const tall = own && !mine;
        return (
          <g key={i}>
            <rect x={180} y={y + 2} width={620} height={h - 4} rx={Math.min(14, h / 4)} fill={mine ? "rgba(255,106,0,0.14)" : "rgba(255,255,255,0.06)"} />
            {Array.from({ length: mine ? 2 : Math.floor(560 / (s + 6)) }, (_, k) => (
              <rect key={k} x={780 - s - k * (s + (mine ? 60 : 6))} y={y + (h - s * (mine ? 0.7 : 1)) / 2} width={s * (mine ? 0.7 : 1)} height={s * (mine ? 0.7 : 1)} rx={s / 5} fill={mine ? ORANGE : BLUE} opacity={tall ? 0.9 : 1} />
            ))}
            <path d={`M800 ${y + h / 2} C880 ${y + h / 2} 870 450 950 450`} fill="none" stroke={i === turn ? (mine ? ORANGE : FG) : SOFT} strokeWidth={i === turn ? 8 : 3} />
          </g>
        );
      })}
      <circle cx={960} cy={450} r={20} fill={FG} />
      <path d="M980 450 H1090" stroke={FG} strokeWidth={12} strokeLinecap="round" />
    </Svg>
  );
};
const CROWD = [
  { n: 1, fps: 28, late: 0.1, note: "晚 0.1 秒，每秒 28 張", bad: false, blur: 0 },
  { n: 4, fps: 28, late: 0.3, note: "晚 0.3 秒，速率剩一半多", bad: false, blur: 1.5 },
  { n: 8, fps: 28, late: 0.93, note: "晚 0.9 秒", bad: true, blur: 3 },
  { n: 16, fps: 2, late: 3.1, note: "每秒約 2 張", bad: true, blur: 5 },
];

export const Limits: React.FC = () => {
  const { f, on, part, len } = useChapter("limits");
  const grow = (a: number, d = 22) => prog(f, [a, a + d]);
  const names = ["縮短隊伍", "分開排", "上傳限速"];
  const show = (i: number) => (i === 6 ? grow(on(4)) : i === 5 ? grow(part(4, 1)) : i === 0 ? grow(on(5) + 10) : grow(on(8) + i * 5));
  const hot = (i: number) => (f < on(4) ? true : f < part(4, 1) ? i === 6 : f < on(5) ? i === 5 : f < on(8) ? i === 0 : f < on(8, 0.75) || i === 3 || i === 4);
  const road = 10 - 4 * prog(f, [part(12, 1), part(12, 1) + 24]);
  const c = CROWD[f < on(16) ? 0 : f < part(16, 1) ? 1 : f < part(16, 2) ? 2 : 3];
  const held = c.fps < 10 ? Math.floor(f / 15) * 15 : f;
  return (
    <>
      <Show f={f} a={on(1) - 4} b={on(3)}>
        {names.map((n, i) => (
          <div key={n} style={{ opacity: fade(f, on(1) + i * 8, on(1) + i * 8 + 8) }}>
            <Box x={200 + i * 520} y={290} w={480} h={240} hot={f >= on(2)}>
              <T x={240} y={30} size={54} align="center">{n}</T>
              <T x={240} y={126} size={64} align="center" color={ORANGE}>{f < on(2) ? "✓" : "？"}</T>
            </Box>
          </div>
        ))}
        <T x={960} y={160} size={56} align="center">{f < on(2) ? "看起來都贏了" : "換成真的視訊，再弄難一點"}</T>
      </Show>
      <Show f={f} a={on(3)} b={on(9)}>
        <T x={960} y={140} size={50} align="center">{f < on(5) ? "第 1 招：隊伍要多短？" : f < on(8) ? "太短，路就空著" : "50 到 100 個比較平衡"}</T>
        <Lengths show={show} hot={hot} empty={fade(f, on(6), on(6) + 12) * (1 - fade(f, on(8) - 8, on(8)))} good={fade(f, on(8, 0.3), on(8, 0.36))} />
      </Show>
      <Show f={f} a={on(9)} b={on(12)}>
        <T x={960} y={140} size={50} align="center">第 3 招：要留多少空間？</T>
        <Width y={330} road={10} up={8.5} vid={1.7} name="限在 85%" verdict={f < on(10) ? "" : "又排隊了，晚 0.34 秒"} bad={f >= on(10)} />
        <Width y={620} road={10} up={7.5} vid={1.7} name="限在 75%" verdict="沒有排隊，晚 0.09 秒" o={fade(f, on(11), on(11) + 10)} />
        <Source>單位是每秒幾 Mb。晚多少是實測五輪的中間值</Source>
      </Show>
      <Show f={f} a={on(12)} b={on(14)}>
        <T x={960} y={140} size={50} align="center">如果路突然變窄呢？</T>
        <Width y={330} road={road} up={7.5} vid={1.7} name="限速，停在舊的數字" verdict={f < on(13) ? "" : "五輪都出現停住"} bad={f >= on(13)} mark={7.5} />
        <Width y={620} road={road} up={Math.max(4, Math.min(7.5, road - 2))} vid={1.7} name="分開排" verdict="五輪都沒有停住" o={fade(f, part(13, 2), part(13, 2) + 10)} />
        <Source>單位是每秒幾 Mb。上面畫的是想送多少，超出的就要排隊</Source>
      </Show>
      <Show f={f} a={on(14)} b={on(17)}>
        <T x={960} y={110} size={50} align="center">{f < on(15) ? "第 2 招：上傳的不只一個呢？" : `${c.n} 個上傳，加上你的視訊`}</T>
        <Lanes f={f} n={c.n} />
        <div style={{ opacity: fade(f, on(14, 0.55), on(14, 0.65)) }}>
          <Face x={1150} y={220} w={620} n={held - c.late * 30} title="對方看到的你" hot={c.bad} blur={c.blur} />
          <T x={1460} y={690} size={48} align="center" color={c.bad ? ORANGE : FG} opacity={fade(f, on(15), on(15) + 10)}>{c.note}</T>
        </div>
        <Source>實測五輪的中間值，人像是示意</Source>
      </Show>
      <Show f={f} a={on(17)} b={on(18)}>
        <T x={960} y={110} size={50} align="center">輪流很公平</T>
        <Lanes f={f} n={16} />
        <T x={1450} y={330} size={150} mono align="center" color={ORANGE} opacity={fade(f, part(17, 1), part(17, 1) + 10)}>1 / 17</T>
        <T x={1450} y={560} size={48} align="center" opacity={fade(f, part(17, 1), part(17, 1) + 10)}>視訊只是其中一條</T>
      </Show>
      <Show f={f} a={on(18)} b={on(19)}>
        <T x={960} y={110} size={50} align="center">視訊自己一條，其他的排在一起</T>
        <Lanes f={f} n={16} own />
        <Face x={1150} y={220} w={620} n={f - 3} title="對方看到的你" />
        <T x={1460} y={690} size={48} align="center">16 個上傳，每秒還是 28 張</T>
        <T x={490} y={570} size={40} align="center" color={BLUE}>16 個上傳排同一條</T>
        <Source>實測五輪的中間值，人像是示意</Source>
      </Show>
      <Show f={f} a={on(19)} b={on(20)}>
        <T x={960} y={170} size={54} align="center">真正的設備會更細</T>
        {([["送得少的先走", "視訊送得比上傳少\n比較不用等", part(19, 1)], ["先照裝置分", "一台電腦開再多條\n也只算一台", part(19, 2)]] as const).map(([a, b, s], i) => (
          <div key={a} style={{ opacity: fade(f, s, s + 10) }}>
            <Box x={200 + i * 780} y={310} w={740} h={370}>
              <T x={370} y={40} size={60} align="center" color={ORANGE}>{a}</T>
              <T x={370} y={160} size={46} align="center">{b}</T>
            </Box>
          </div>
        ))}
        <Source>RFC 8290（FQ-CoDel）、tc-cake 說明文件。這部分沒有實測</Source>
      </Show>
      <Show f={f} a={on(20)} b={len}>
        <T x={960} y={170} size={60} align="center">每一招都有條件</T>
        {([["縮短隊伍", "要抓對\n長度", part(20, 0) + 20], ["上傳限速", "要知道\n路有多寬", part(20, 1)], ["分開排", "要看\n怎麼分", part(20, 2)]] as const).map(([a, b, s], i) => (
          <div key={a} style={{ opacity: fade(f, s, s + 10) }}>
            <Box x={200 + i * 520} y={310} w={480} h={380} hot>
              <T x={240} y={36} size={46} align="center" color={BLUE}>{a}</T>
              <T x={240} y={130} size={68} align="center">{b}</T>
            </Box>
          </div>
        ))}
      </Show>
    </>
  );
};
