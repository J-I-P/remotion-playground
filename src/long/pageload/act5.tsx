// Chapter 6, three ways to make it faster and where each one stops working, and the end.
import React from "react";
import { COLORS } from "../../brand/tokens";
import { Logo } from "../../brand/Logo";
import { MonoLabel } from "../../shorts/parts";
import { startOf } from "./act1";
import { type Bar, Bars, BLUE, Box, fade, FG, HOME, kf, Lane, Machine, ORANGE, Page, pop, prog, ROAD_Y, Show, SITE, Source, Svg, T, useChapter, Watch, World } from "./kit";
import { clock, REPLAY } from "./laps";
import { MS } from "./measured";

const TRIPS = ["查地址", "確認", "做鑰匙", "開口要", "送內容", "送內容"];
const Trips: React.FC<{ x: number; y: number; w: number; n?: number; lit: (i: number) => number; h?: number; names?: boolean; gone?: (i: number) => number }> = ({ x, y, w, n = 6, lit, h = 110, names = true, gone = () => 0 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const step = w / 6;
      const o = lit(i) * (1 - 0.88 * gone(i));
      return (
        <div key={i} style={{ position: "absolute", left: x + i * step, top: y, width: step - 12, height: h, borderRadius: 16, backgroundColor: i > 3 ? ORANGE : BLUE, opacity: o }}>
          {names && <div style={{ textAlign: "center", lineHeight: `${h}px`, fontFamily: "'Noto Sans TC'", fontWeight: 700, fontSize: 38, color: COLORS.bg, whiteSpace: "nowrap" }}>{TRIPS[i]}</div>}
        </div>
      );
    })}
  </>
);

const Head: React.FC<{ n: string; text: string }> = ({ n, text }) => (
  <>
    <T x={200} y={140} size={40} color={ORANGE}>{n}</T>
    <T x={200} y={190} size={64}>{text}</T>
  </>
);

export const Fast: React.FC = () => {
  const { f, on, part, len } = useChapter("fast");
  const rows = (list: [string, number, number, string?][]): Bar[] => list.map(([name, v, at, note], i) => ({ name, v, at, note, hot: i > 0 }));
  const near = prog(f, [on(4) + 10, part(4, 1) + 20]);
  const siteX = SITE - 700 * near;
  const big = on(10);
  return (
    <>
      <Show f={f} a={on(1) - 4} b={on(3)}>
        <T x={960} y={190} size={60} align="center">一次 Enter</T>
        <Trips x={210} y={380} w={1512} lit={(i) => (i < 4 ? fade(f, part(1, 1) + i * 16, part(1, 1) + i * 16 + 8) : fade(f, part(1, 2) + (i - 4) * 14, part(1, 2) + (i - 4) * 14 + 8))} />
        <T x={960} y={560} size={80} align="center" color={ORANGE} opacity={fade(f, on(1, 0.85), on(1, 0.9))}>大約六趟來回</T>
        {["網速加快", "搬近一點", "再開一次"].map((s, i) => (
          <div key={s} style={{ position: "absolute", inset: 0, opacity: fade(f, part(2, 1) + i * 12, part(2, 1) + i * 12 + 8) }}>
            <Box x={330 + i * 430} y={710} w={400} h={110} hot><T x={196} y={20} size={46} align="center">{`${i + 1}　${s}`}</T></Box>
          </div>
        ))}
      </Show>
      <Show f={f} a={on(3)} b={on(4)}>
        <Head n="第一招" text="網速加快十倍" />
        <Bars f={f} max={300} y={370} rows={rows([["原本", MS.base, on(3) + 8], ["網速 ×10", MS.wide, part(3, 1), "幾乎沒差"]])} />
        <Source>小網頁 60 KB，單位毫秒</Source>
      </Show>
      <Show f={f} a={on(4)} b={on(6)}>
        <Head n="第二招" text="把網站搬近" />
        {f < on(5) ? (
          <>
            <Lane y={ROAD_Y} x2={siteX - 140} />
            <Machine x={HOME} y={ROAD_Y} label="你的電腦" face="(・ω・)" hot />
            <Machine x={siteX} y={ROAD_Y} label="網站" face="(・ω・)" />
            <T x={(HOME + siteX) / 2} y={310} size={84} mono align="center" color={ORANGE}>{`${Math.round(40 - 30 * near)} 毫秒`}</T>
            <T x={(HOME + siteX) / 2} y={660} size={38} align="center" color={BLUE}>一趟來回</T>
          </>
        ) : (
          <>
            <Bars f={f} max={300} y={330} rows={rows([["原本", MS.base, on(5) - 30], ["搬近", MS.near, on(5) + 4, "少了大約七成"]])} />
            {[1, 0.25].map((k, r) => <Trips key={k} x={570} y={650 + r * 62} w={870 * (r ? 0.312 : 1)} h={44} names={false} lit={(i) => fade(f, part(5, 1) + i * 5, part(5, 1) + i * 5 + 8)} />)}
            <T x={530} y={664} size={40} align="right" opacity={fade(f, part(5, 1), part(5, 1) + 8)}>六趟，每趟變短</T>
          </>
        )}
      </Show>
      <Show f={f} a={on(6)} b={on(7)}>
        <Svg>
          <circle cx={960} cy={490} r={300} fill={COLORS.surface} stroke={BLUE} strokeWidth={6} />
          {[0.35, 0.72].map((k) => <ellipse key={k} cx={960} cy={490} rx={300 * k} ry={300} fill="none" stroke="rgba(157,176,196,0.25)" strokeWidth={4} />)}
          {[-150, 0, 150].map((d) => <path key={d} d={`M${960 - Math.sqrt(90000 - d * d)} ${490 + d} H${960 + Math.sqrt(90000 - d * d)}`} stroke="rgba(157,176,196,0.25)" strokeWidth={4} />)}
          {[[760, 400], [900, 310], [1110, 370], [830, 610], [1060, 640], [1170, 520]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={26 * pop(f, on(6, 0.35) + i * 7)} fill={i === 2 ? ORANGE : BLUE} />)}
          <path d="M1500 300 L1150 362" stroke={ORANGE} strokeWidth={10} strokeLinecap="round" strokeDasharray="4 22" opacity={fade(f, part(6, 1), part(6, 1) + 12)} />
        </Svg>
        <T x={1540} y={262} size={48} color={ORANGE} opacity={fade(f, part(6, 1), part(6, 1) + 12)}>你，就近拿</T>
      </Show>
      <Show f={f} a={on(7)} b={on(9)}>
        <Head n="第三招" text="馬上再開一次" />
        <Trips x={210} y={350} w={1512} lit={() => 1} gone={(i) => (i < 3 ? fade(f, part(8, 1) + i * 22, part(8, 1) + i * 22 + 12) : i === 5 ? fade(f, part(8, 2), part(8, 2) + 10) : 0)} />
        <T x={960} y={490} size={40} align="center" color={BLUE} opacity={fade(f, on(8, 0.12), on(8, 0.18))}>連線還開著，前三步不用重來</T>
        <T x={960} y={570} size={150} mono align="center" color={ORANGE} opacity={fade(f, on(8), on(8) + 8)}>{String(MS.again)}</T>
        <T x={1120} y={666} size={42} color={BLUE} opacity={fade(f, on(8), on(8) + 8)}>毫秒</T>
        <Source>第一次是 266 毫秒</Source>
      </Show>
      <Show f={f} a={on(9)} b={on(11)}>
        <T x={960} y={170} size={60} align="center" opacity={1 - fade(f, big - 8, big)}>升級網速，沒用嗎？</T>
        <Page x={kf(f, [[big, 760], [big + 20, 420]])} y={360} w={kf(f, [[big, 400], [big + 20, 190]])} h={kf(f, [[big, 320], [big + 20, 170]])} show={1} url="60 KB" />
        {f >= big && (
          <div style={{ position: "absolute", inset: 0, transformOrigin: "1150px 460px", transform: `scale(${pop(f, big + 14)})` }}>
            <Page x={760} y={170} w={820} h={620} show={1} url="2 MB" />
          </div>
        )}
        <T x={515} y={560} size={50} align="center" color={ORANGE} opacity={fade(f, part(10, 1), part(10, 1) + 8)}>大約 33 倍</T>
      </Show>
      <Show f={f} a={on(11)} b={on(13)}>
        <T x={960} y={160} size={56} align="center">大網頁 2 MB</T>
        <Bars f={f} max={1220} y={290} rows={rows([["原本", MS.big, on(11)], ["網速 ×10", MS.bigWide, part(11, 1), "少一半以上"], ["搬近", MS.bigNear, on(12) + 6]])} />
        <T x={960} y={760} size={46} align="center" color={BLUE} opacity={fade(f, on(12, 0.8), on(12, 0.85))}>搬近只少不到兩成</T>
        <Source>單位毫秒，15 次取中間的數字</Source>
      </Show>
      <Show f={f} a={on(13)} b={on(15)}>
        {[["東西小", "等的是來回", "距離近才有用", on(13)], ["東西大", "等的是送完", "路寬才有用", on(14)]].map(([a, b, c, s], i) => (
          <div key={a} style={{ position: "absolute", inset: 0, opacity: fade(f, Number(s), Number(s) + 10) }}>
            <Box x={200 + i * 780} y={170} w={740} h={620} hot={i === 1}>
              <T x={370} y={32} size={66} align="center" color={i ? ORANGE : FG}>{a}</T>
              <T x={370} y={420} size={46} align="center">{b}</T>
              <T x={370} y={500} size={50} align="center" color={ORANGE}>{c}</T>
            </Box>
            <Svg>
              {i === 0 ? (
                <>
                  <path d="M300 470 H840" stroke="rgba(255,255,255,0.18)" strokeWidth={14} strokeLinecap="round" />
                  <rect x={300 + 500 * Math.abs(1 - ((f / 28) % 2))} y={430} width={44} height={30} rx={6} fill={ORANGE} />
                </>
              ) : (
                <>
                  <path d="M1080 440 H1620" stroke="rgba(255,255,255,0.18)" strokeWidth={96} />
                  {Array.from({ length: 24 }, (_, k) => <rect key={k} x={1086 + ((f * 5 + k * 66) % 520)} y={400 + (k % 3) * 28} width={40} height={22} rx={5} fill={BLUE} />)}
                </>
              )}
            </Svg>
          </div>
        ))}
      </Show>
      <Show f={f} a={on(15)} b={len}>
        <T x={960} y={150} size={56} align="center">網速快不快，看兩個數字</T>
        <Box x={300} y={270} w={620} h={440}>
          <T x={310} y={40} size={48} align="center">頻寬</T>
          <T x={310} y={130} size={120} mono align="center">200</T>
          <T x={310} y={290} size={40} align="center" color={BLUE}>每秒多少 Mb</T>
          <T x={310} y={350} size={40} align="center" opacity={fade(f, part(15, 1), part(15, 1) + 8)}>下載大檔案看它</T>
        </Box>
        <div style={{ opacity: 0.25 + 0.75 * fade(f, on(16), on(16) + 10) }}>
          <Box x={1000} y={270} w={620} h={440} hot={f > on(16)}>
            <T x={310} y={40} size={48} align="center" color={ORANGE}>{f > part(17, 1) ? "延遲（ping）" : "延遲"}</T>
            <T x={310} y={130} size={120} mono align="center" color={ORANGE}>40</T>
            <T x={310} y={290} size={40} align="center" color={BLUE}>毫秒，一趟來回</T>
            <T x={310} y={350} size={40} align="center" opacity={fade(f, on(16, 0.2), on(16, 0.3))}>點開小頁面，更看它</T>
          </Box>
        </div>
        <Source>數字只是例子</Source>
      </Show>
    </>
  );
};

export const End: React.FC = () => {
  const { f, on, off, part, len } = useChapter("end");
  const at = f + startOf("end");
  const lap = REPLAY.filter((l) => at >= l.a).pop() ?? REPLAY[0];
  const ms = at < REPLAY[3].b ? clock(lap, at) : 172 + 94 * fade(f, on(3), off(3));
  const LIMITS: [string, number][] = [["很多檔案", part(5, 1)], ["畫出來的時間", part(5, 1) + 40], ["網站準備內容的時間", on(6)], ["路上塞車", part(6, 1)]];
  return (
    <>
      <Show f={f} a={0} b={on(5)}>
        <World faces={["(・∀・)", "(・ω・)"]}>
          {f < on(4) && f > on(1) + 20 && at < REPLAY[3].b && <T x={960} y={190} size={72} align="center" color={ORANGE}>{["先問地址", "確認彼此都在", "做出同一把鑰匙", "開口要網頁"][REPLAY.indexOf(lap)]}</T>}
          {f >= on(3) && f < on(4) && <T x={960} y={190} size={72} align="center" color={ORANGE}>一塊一塊收</T>}
          {f >= on(3) && Array.from({ length: 14 }, (_, i) => {
            const p = fade(f, on(3) + i * 3, on(3) + i * 3 + 34);
            return p > 0 && p < 1 ? <div key={i} style={{ position: "absolute", left: 1420 - 900 * p, top: 520 + (i % 2) * 42, width: 36, height: 36, borderRadius: 7, backgroundColor: BLUE }} /> : null;
          })}
          <T x={960} y={180} size={64} align="center" opacity={fade(f, on(4), on(4) + 10)}>不只看路有多寬</T>
          <T x={960} y={290} size={76} align="center" color={ORANGE} opacity={fade(f, part(4, 1), part(4, 1) + 10)}>跑幾趟 × 每趟多遠</T>
          <Watch ms={ms} />
        </World>
      </Show>
      <Show f={f} a={on(5)} b={on(7)}>
        <T x={960} y={170} size={60} align="center">這次沒算到的</T>
        {LIMITS.map(([s, a], i) => (
          <div key={s} style={{ position: "absolute", inset: 0, opacity: fade(f, a, a + 10), transform: `translateY(${(1 - pop(f, a)) * 24}px)` }}>
            <Box x={280 + (i % 2) * 700} y={320 + Math.floor(i / 2) * 200} w={660} h={160}><T x={327} y={42} size={50} align="center">{s}</T></Box>
          </div>
        ))}
      </Show>
      <Show f={f} a={on(7)} b={on(8)}>
        <T x={960} y={200} size={56} align="center" color={BLUE}>不是你家的速度</T>
        <T x={960} y={310} size={80} align="center" color={ORANGE} opacity={fade(f, part(7, 1), part(7, 1) + 10)}>是時間躲在哪裡</T>
        <Watch ms={266} y={640} />
      </Show>
      <Show f={f} a={on(8)} b={on(9)}>
        <Box x={360} y={210} w={1200} h={520} r={26} fill="#0A1522">
          <T x={50} y={36} size={34} color={BLUE}>說明欄</T>
          {[["實驗程式", "run_experiment.py"], ["完整數字", "result.json"], ["條件和限制", "README.md"]].map(([a, b], i) => (
            <div key={a} style={{ position: "absolute", inset: 0, opacity: fade(f, on(8) + 14 + i * 12, on(8) + 24 + i * 12) }}>
              <T x={50} y={120 + i * 118} size={48}>{a}</T>
              <T x={1140} y={126 + i * 118} size={40} mono align="right" color={ORANGE}>{b}</T>
            </div>
          ))}
        </Box>
      </Show>
      <Show f={f} a={on(9)} b={len + 1}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center" }}><Logo variant="stacked" height={210} /></div>
        <T x={960} y={450} size={124} align="center">小網頁，看要跑<span style={{ color: ORANGE }}>幾趟</span>。</T>
        <div style={{ position: "absolute", left: 0, right: 0, top: 730, textAlign: "center", opacity: fade(f, on(9) + 30, on(9) + 45) }}>
          <MonoLabel size={30}>Ask why. Pin it down. Build it.</MonoLabel>
          <T x={960} y={56} size={46} align="center">歡迎留言，說說你遇過最慢的網頁</T>
        </div>
      </Show>
    </>
  );
};
