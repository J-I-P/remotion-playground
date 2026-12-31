// Chapter 5: the page comes in pieces, a batch at a time, and what a lost piece costs.
import React from "react";
import { COLORS } from "../../brand/tokens";
import { Carried, startOf } from "./act1";
import { BLUE, Box, fade, FG, kf, ORANGE, Page, pop, prog, Show, Source, Svg, T, Tag, TRACK, useChapter, Watch, Word, World } from "./kit";
import { clock, LAPS } from "./laps";
import { MS } from "./measured";

const PIECES = 42; // 60 KB in pieces of about 1.4 KB
const GROUPS = [10, 20, 12]; // the first batch, twice that, and what is left

// The page as numbered pieces. `got` arrived; `lost` leaves a hole until `back`.
const Tray: React.FC<{ x: number; y: number; got: (i: number) => number; lost?: number; s?: number; cols?: number }> = ({ x, y, got, lost, s = 58, cols = 14 }) => (
  <>
    {Array.from({ length: PIECES }, (_, i) => {
      const v = got(i);
      const gap = i === lost;
      return (
        <div key={i} style={{ position: "absolute", left: x + (i % cols) * (s + 8), top: y + Math.floor(i / cols) * (s + 8), width: s, height: s, boxSizing: "border-box", borderRadius: 10, border: `3px ${gap ? "dashed" : "solid"} ${gap ? ORANGE : "rgba(157,176,196,0.35)"}` }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 7, backgroundColor: gap ? ORANGE : BLUE, opacity: v, transform: `scale(${0.6 + 0.4 * v})`, color: COLORS.bg, fontFamily: "'JetBrains Mono'", fontWeight: 700, fontSize: s * 0.42, textAlign: "center", lineHeight: `${s - 6}px` }}>{i + 1}</div>
        </div>
      );
    })}
  </>
);

// A batch on its way from the website to you, and the receipt going back.
const Batch: React.FC<{ f: number; a: number; b: number; n: number; y?: number }> = ({ f, a, b, n, y = 545 }) => {
  if (f < a || f > b) return null;
  const mid = a + (b - a) * 0.55;
  const p = prog(f, [a, mid]);
  const r = prog(f, [mid, b]);
  const cols = Math.ceil(n / 2);
  return (
    <>
      {p < 1 && Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: 1400 - 880 * p + ((i % cols) - cols / 2) * 40, top: y - 34 + Math.floor(i / cols) * 40, width: 34, height: 34, borderRadius: 7, backgroundColor: BLUE, opacity: Math.min(fade(p, 0, 0.08), 1 - fade(p, 0.92, 1)) }} />
      ))}
      {p < 1 && <T x={1400 - 880 * p} y={y - 100} size={40} align="center">{`${n} 塊`}</T>}
      {p >= 1 && <Tag x={520 + 880 * r} y={y - 6} text="收到了" hot size={34} />}
    </>
  );
};

export const Data: React.FC = () => {
  const { f, on, part, len } = useChapter("data");
  const at = f + startOf("data");
  const all = on(9);
  const seg = (k: number) => [on(8), on(9) + 6, part(9, 2)][k];
  const done = on(10, 0.35);
  const ends = [seg(1) - 5, seg(2) - 5, done];
  const midLoss = on(13);
  const hole = 19; // piece 20
  const mid = (i: number) => (i === hole ? fade(f, part(13, 2) + 30, part(13, 2) + 40) : fade(f, midLoss + 20 + i * 4, midLoss + 26 + i * 4));
  const tail = on(15);
  const last = PIECES - 1;
  const slow = kf(f, [[tail, 0], [part(15, 1) + 20, 172], [on(16) - 8, 262]]) + 288 * fade(f, on(16) - 8, part(16, 1) - 6);
  const lastBack = fade(f, part(18, 1) + 20, part(18, 1) + 34);
  return (
    <>
      <Show f={f} a={on(1) - 4} b={on(3)}>
        <World faces={["(・∀・)", "(・ω・)"]}>
          <T x={960} y={180} size={60} align="center" opacity={fade(f, part(1, 1), part(1, 1) + 8) * (1 - fade(f, on(2) - 8, on(2)))}>終於：要網頁</T>
          <Carried l={LAPS.ask} f={at} out="請給我這一頁" back="第一批內容" />
          <Watch ms={clock(LAPS.ask, at)} />
        </World>
      </Show>
      <Show f={f} a={on(3)} b={on(4)}>
        <T x={960} y={190} size={60} align="center">內容才剛要到</T>
        <T x={960} y={320} size={190} mono align="center" color={ORANGE}>{`${Math.round(65 * prog(f, [part(3, 1), part(3, 1) + 40]))}%`}</T>
        <T x={960} y={600} size={44} align="center" color={BLUE} opacity={fade(f, part(3, 1) + 30, part(3, 1) + 40)}>的時間已經用掉了</T>
        <Watch ms={172} rest />
        <Source>172 ÷ 266，小網頁的模擬結果</Source>
      </Show>
      <Show f={f} a={on(4)} b={on(5)}>
        {[["窄的路", 26, 260], ["寬十倍的路", 200, 480]].map(([name, h, y], i) => {
          const o = i ? fade(f, part(4, 1), part(4, 1) + 10) : 1;
          const p = (f - on(4)) / 90;
          const x = 560 + 1000 * (p % 1);
          const cy = Number(y) + Number(h) / 2;
          return (
            <div key={name} style={{ position: "absolute", inset: 0, opacity: o }}>
              <T x={480} y={cy - 30} size={44} align="right" color={i ? ORANGE : FG}>{name}</T>
              <div style={{ position: "absolute", left: 540, top: y, width: 1140, height: h, borderRadius: 13, backgroundColor: "rgba(255,255,255,0.14)" }} />
              <div style={{ position: "absolute", left: x - 32, top: cy - 22, width: 64, height: 44, borderRadius: 8, backgroundColor: ORANGE }} />
            </div>
          );
        })}
        <T x={960} y={740} size={52} align="center" opacity={fade(f, part(4, 2), part(4, 2) + 10)}>小信：同時到</T>
      </Show>
      <Show f={f} a={on(5)} b={on(6)}>
        <T x={960} y={330} size={84} align="center" color={ORANGE} opacity={fade(f, part(5, 1), part(5, 1) + 8)}>總該輪到網速了吧？</T>
        <Watch ms={172} rest />
      </Show>
      <Show f={f} a={on(6)} b={on(7)}>
        {f < part(6, 0) + 70 ? (
          <Page x={620} y={210} w={680} h={520} show={1} />
        ) : (
          <Tray x={499} y={360} got={(i) => fade(f, part(6, 0) + 70 + i, part(6, 0) + 78 + i)} />
        )}
        <Word f={f} at={part(6, 1)} word="封包" means="網頁切成的一小塊" y={150} />
        <T x={960} y={640} size={60} align="center" opacity={fade(f, part(6, 2), part(6, 2) + 8)}>大約四十幾塊</T>
      </Show>
      <Show f={f} a={on(7)} b={on(12)}>
        <World faces={[f > part(8, 1) ? "(・∀・)" : "(・ω・)", f < on(8) ? "(・﹏・)" : "(・ω・)"]}>
          <T x={960} y={150} size={50} align="center" color={ORANGE} opacity={fade(f, part(7, 0) + 30, part(7, 0) + 40) * (1 - fade(f, part(7, 1), part(7, 1) + 8))}>這條路有多寬？不知道</T>
          {f < all && <Batch f={f} a={part(7, 1) + 14} b={part(8, 1) + 34} n={GROUPS[0]} />}
          {f < all && f > part(7, 2) && f < on(8) - 20 && <T x={960} y={150} size={50} align="center">先送十塊，等回條</T>}
          {[1, 2].map((k) => <Batch key={k} f={f} a={seg(k)} b={ends[k]} n={GROUPS[k]} />)}
          {GROUPS.map((n, k) => (
            <div key={k} style={{ position: "absolute", left: 590 + k * 260, top: 245, opacity: fade(f, k ? seg(k) : part(7, 1), (k ? seg(k) : part(7, 1)) + 10) * (1 - fade(f, on(11) - 8, on(11))) }}>
              <Box x={0} y={0} w={230} h={84} hot={k === 1}>
                <T x={112} y={8} size={42} align="center" color={k === 1 ? ORANGE : FG}>{k === 2 ? "剩下的" : `${n} 塊`}</T>
              </Box>
            </div>
          ))}
          <T x={960} y={355} size={52} align="center" color={ORANGE} opacity={fade(f, part(10, 1), part(10, 1) + 8) * (1 - fade(f, on(11) - 8, on(11)))}>等回條，不是等路</T>
          <T x={960} y={170} size={62} align="center" opacity={fade(f, on(11), on(11) + 8)}>網速快十倍</T>
          <T x={960} y={270} size={80} align="center" color={ORANGE} opacity={fade(f, part(11, 1) + 30, part(11, 1) + 40)}>回條不會快十倍</T>
          <Watch ms={kf(f, [[on(7), 172], [seg(1), 176], [seg(2), 222], [done, 266]])} />
        </World>
      </Show>
      <Show f={f} a={on(12)} b={midLoss}>
        <T x={960} y={190} size={70} align="center">掉了一塊，怎麼辦？</T>
        <Svg><path d="M300 520 H820 M1100 520 H1620" stroke="rgba(255,255,255,0.18)" strokeWidth={16} strokeLinecap="round" /><path d="M820 520 V680 H1100 V520" fill="none" stroke={BLUE} strokeWidth={8} strokeLinejoin="round" /></Svg>
        {(() => {
          const p = fade(f, part(12, 1), part(12, 1) + 36);
          const d = fade(f, part(12, 1) + 36, part(12, 1) + 52);
          return <div style={{ position: "absolute", left: 340 + 580 * p, top: 440 + 170 * d * d, width: 66, height: 66, borderRadius: 12, backgroundColor: ORANGE, transform: `rotate(${95 * d}deg)` }} />;
        })()}
      </Show>
      <Show f={f} a={midLoss} b={tail}>
        <T x={960} y={150} size={52} align="center" color={ORANGE}>掉中間的一塊</T>
        <Tray x={499} y={260} got={mid} lost={hole} />
        <Tag x={960} y={540} text={f < part(13, 2) ? "回條：第 20 塊沒看到" : "網站：馬上補寄"} hot={f >= part(13, 2)} size={42} opacity={fade(f, part(13, 1), part(13, 1) + 8) * (1 - fade(f, on(14) - 8, on(14)))} />
        <div style={{ opacity: fade(f, on(14), on(14) + 8) }}>
          <T x={960} y={510} size={110} mono align="center" color={ORANGE}>+6 毫秒</T>
          <T x={960} y={690} size={42} align="center" color={BLUE}>{`${MS.base} → ${MS.lossMiddle}`}</T>
        </div>
      </Show>
      <Show f={f} a={tail} b={on(19)}>
        <T x={960} y={150} size={52} align="center" color={ORANGE}>掉最後一塊</T>
        <Tray x={499} y={245} got={(i) => (i === last ? lastBack : fade(f, tail + 20 + i * 2, tail + 26 + i * 2))} lost={last} />
        <T x={960} y={480} size={120} mono align="center" color={slow > 268 ? ORANGE : FG} opacity={1 - fade(f, on(17) - 8, on(17))}>{String(Math.round(slow))}</T>
        <T x={1090} y={540} size={40} color={BLUE} opacity={1 - fade(f, on(17) - 8, on(17))}>毫秒</T>
        <div style={{ position: "absolute", left: 220, top: 700, width: 1480 * (Math.min(slow, MS.base) / 550), height: 60, borderRadius: 12, backgroundColor: BLUE }} />
        <div style={{ position: "absolute", left: 226 + 1480 * (MS.base / 550), top: 700, width: Math.max(0, (1480 * (slow - MS.base)) / 550 - 6), height: 60, borderRadius: 12, backgroundColor: ORANGE }} />
        <T x={240} y={770} size={36} color={BLUE}>原本的整個過程：266</T>
        <T x={960} y={770} size={36} color={ORANGE} opacity={fade(f, part(16, 0) + 40, part(16, 0) + 50)}>多等的：約 285</T>
        <T x={960} y={500} size={54} align="center" opacity={fade(f, on(17), on(17) + 10) * (1 - fade(f, on(18) - 8, on(18)))}>後面沒有東西了，沒人能告訴網站</T>
        <T x={960} y={500} size={54} align="center" opacity={fade(f, on(18), on(18) + 10)}>{f < part(18, 1) ? `網站：等回條${"．".repeat(1 + (Math.floor(f / 12) % 3))}` : "等夠久了，再寄一次"}</T>
        <Source>{f >= on(17) ? "這段是推論，沒有另外驗證" : "15 次，取中間的數字"}</Source>
      </Show>
      <Show f={f} a={on(19)} b={len}>
        <Page x={560} y={180} w={800} h={560} show={0.8 + 0.2 * fade(f, len - 40, len - 30)}>
          <div style={{ position: "absolute", left: 40, right: 40, bottom: 24, height: 14, borderRadius: 7, backgroundColor: TRACK }}>
            <div style={{ width: `${96 + 4 * fade(f, len - 40, len - 30)}%`, height: "100%", borderRadius: 7, backgroundColor: ORANGE }} />
          </div>
        </Page>
        <T x={960} y={770} size={44} align="center" color={BLUE} opacity={fade(f, part(19, 2), part(19, 2) + 10)}>其中一種可能</T>
        <div style={{ position: "absolute", left: 1400, top: 300, transform: `scale(${pop(f, part(19, 1))})` }}><T x={0} y={0} size={60} color={ORANGE}>就差一點</T></div>
      </Show>
    </>
  );
};
