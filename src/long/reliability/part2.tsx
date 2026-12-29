// Chapters 5-8: congestion control, head-of-line blocking, QUIC, the summary.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Logo } from "../../brand/Logo";
import { COLORS } from "../../brand/tokens";
import { TCP, UDP } from "../../shorts/udp/measured";
import { BLUE, Box, fade, type Frame, kf, Ladder, Legend, ORANGE, Plot, prog, px, py, Show, Source, Stat, Svg, T, useChapter } from "./kit";
import { BBR100, CUBIC100, CUBIC20, ONE_TCP, QUIC, RENO20, type Run } from "./measured";
import { cwnd, rtt } from "./part1";

const FG = COLORS.fg;
const WAITING = "#FFB37D"; // held back by somebody else's loss

// ------------------------------------------------------- 5. congestion control
export const Congestion: React.FC = () => {
  const { f, on, part, len } = useChapter("congestion");
  const br = (n: number) => fade(f, n, n + 10);
  const main = CUBIC20 as Run;
  const reno = RENO20 as Run;
  const start: Frame = { x: 330, y: 230, w: 1300, h: 540, xr: [0, 0.7], yr: [0, 90] };
  const whole: Frame = { x: 330, y: 230, w: 1300, h: 540, xr: [0, 18], yr: [0, 100] };
  const saw: Frame = { x: 330, y: 230, w: 1300, h: 500, xr: [0, 10], yr: [0, 130] };
  const cubicAt = (t: number) => 100 + 0.4 * (t - 4.2) ** 3; // RFC 9438's shape: 70% at the loss, back at 100 on the plateau
  const sawEnd = f < on(8) ? 10 * prog(f, [on(7), on(7, 0.95)]) : 10;
  const drawn = f < on(10) ? 18 * prog(f, [on(9), on(9, 0.95)]) : 18;
  return (
    <>
      <Show f={f} a={on(1) - 6} b={on(3)}>
        <Box x={220} y={330} w={380} h={260} hot><T x={190} y={96} size={46} align="center">寄件端</T></Box>
        <Box x={1320} y={330} w={380} h={260}><T x={190} y={96} size={46} align="center">收件端</T></Box>
        <Svg>
          <line x1={600} x2={1320} y1={410} y2={410} stroke={BLUE} strokeWidth={5} />
          <line x1={600} x2={1320} y1={520} y2={520} stroke={ORANGE} strokeWidth={5} />
          <rect x={730} y={260} width={460} height={330} rx={24} fill={COLORS.bg2} />
          {[0, 1, 2].map((i) => <circle key={i} cx={1320 - ((f * 5 + i * 240) % 720)} cy={520} r={12} fill={ORANGE} />)}
          <rect x={730} y={260} width={460} height={330} rx={24} fill={COLORS.bg2} opacity={0.9} />
        </Svg>
        <T x={960} y={330} size={120} align="center" color={BLUE}>？</T>
        <T x={960} y={606} size={36} align="center" color={ORANGE}>看得到的只有確認（ACK）</T>
        <T x={960} y={740} size={54} align="center" opacity={br(on(2))}>壅塞視窗（cwnd）：自己猜的上限</T>
      </Show>
      <Show f={f} a={on(3)} b={on(6)}>
        <Plot
          frame={start} xt={[0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6]} yt={[0, 20, 40, 60, 80]} xl="時間（秒）" yl="壅塞視窗（封包）"
          series={[{ pts: cwnd(main).filter(([t]) => t <= 0.7), color: FG, to: f < on(4) ? 0.22 * prog(f, [on(3), on(3, 0.8)]) : 0.22 + 0.5 * prog(f, [on(4), on(4, 0.6)]) }]}
        >
          {f >= on(4, 0.4) && main.drops.filter((d) => d < 1).map((d, i) => (
            <path key={i} d={`M${px(start, d) - 9 + (i % 5) * 3} ${280 + (i % 7) * 26} l18 18 m0 -18 l-18 18`} stroke={ORANGE} strokeWidth={5} opacity={fade(f, on(4, 0.4) + i, on(4, 0.4) + i + 4)} />
          ))}
        </Plot>
        <T x={px(start, 0.44)} y={236} size={46} color={ORANGE} opacity={br(on(4, 0.7))}>21 個被丟掉</T>
        {[["10", 0.06], ["20", 0.16], ["40", 0.27]].map(([v, t]) => <T key={v} x={px(start, t as number)} y={py(start, Number(v)) - 66} size={40} mono align="center" opacity={br(v === "40" ? on(4, 0.1) : on(3, Number(t) * 3))}>{v as string}</T>)}
        <div style={{ opacity: br(on(5)) }}>
          <Box x={1010} y={560} w={600} h={150} hot><T x={300} y={44} size={40} align="center">知道滿了，已經晚了一趟</T></Box>
        </div>
        <Source>實測：CUBIC，路口最多排 20 個</Source>
      </Show>
      <Show f={f} a={on(6)} b={on(9)}>
        <Plot
          frame={saw} xt={[]} yt={[]} xl="時間" yl="壅塞視窗"
          series={[
            { pts: Array.from({ length: 101 }, (_, i): [number, number] => { const t = i / 10; return [t, t < 2 ? 80 + t * 10 : t < 7 ? 50 + (t - 2) * 10 : 50 + (t - 7) * 10]; }), color: BLUE, to: sawEnd },
            ...(f >= on(8) ? [{ pts: Array.from({ length: 101 }, (_, i): [number, number] => { const t = i / 10; return [t, t < 2 ? 80 + t * 10 : Math.min(118, cubicAt(t - 2))]; }), color: ORANGE, width: 8, to: 10 * prog(f, [on(8), on(8, 0.9)]) }] : []),
          ]}
        >
          <line x1={saw.x} x2={saw.x + saw.w} y1={py(saw, 100)} y2={py(saw, 100)} stroke={FG} strokeWidth={3} strokeDasharray="10 12" />
        </Plot>
        <T x={saw.x + 20} y={py(saw, 100) - 56} size={32}>上次掉包的地方</T>
        <Legend x={1000} y={150} items={[[BLUE, "Reno：減半，每趟加 1"], ...(f >= on(8) ? [[ORANGE, "CUBIC：減到 70%"] as [string, string]] : [])]} />
        <Source>示意圖</Source>
      </Show>
      <Show f={f} a={on(9)} b={on(12)}>
        <Plot
          frame={whole} xt={[0, 4, 10, 18]} yt={[0, 50, 100]} xl="時間（秒）" yl="壅塞視窗（封包）"
          series={[{ pts: cwnd(reno), color: BLUE, to: drawn }, { pts: cwnd(main), color: ORANGE, to: drawn }]}
        >
          <rect x={px(whole, 4)} y={whole.y} width={px(whole, 10) - px(whole, 4)} height={whole.h} fill="rgba(255,255,255,0.07)" />
          {f >= on(11) && <rect x={px(whole, 10)} y={whole.y} width={px(whole, 18) - px(whole, 10)} height={whole.h} fill="none" stroke={FG} strokeWidth={4} strokeDasharray="12 12" opacity={br(on(11))} />}
        </Plot>
        <T x={px(whole, 7)} y={240} size={34} align="center">1.5 Mbps</T>
        <T x={px(whole, 2)} y={690} size={34} align="center" color={BLUE}>8 Mbps</T>
        <T x={px(whole, 14)} y={690} size={34} align="center" color={BLUE}>8 Mbps</T>
        <Legend x={1130} y={150} items={[[BLUE, "Reno"], [ORANGE, "CUBIC"]]} />
        <Source>實測：路口最多排 20 個</Source>
      </Show>
      <Show f={f} a={on(12)} b={on(15)}>
        <T x={960} y={170} size={54} align="center">{f < on(14) ? "掉包 = 隊伍已經滿了" : "緩衝區越大，等得越久"}</T>
        <Svg>
          {Array.from({ length: f < on(14) ? 14 : 14 + Math.round(9 * prog(f, [on(14), on(14, 0.6)])) }, (_, i) => (
            <rect key={i} x={1240 - i * 44} y={400} width={34} height={90} rx={8} fill={FG} opacity={fade(f, on(12) + i * 3, on(12) + i * 3 + 5)} />
          ))}
          <path d="M1290 360 v60 h340 m-340 110 v-60 h340" stroke={BLUE} strokeWidth={6} fill="none" />
          <g opacity={br(on(13)) * (1 - br(on(14)))}><path d="M520 405 l80 80 m0 -80 l-80 80" stroke={ORANGE} strokeWidth={12} /></g>
        </Svg>
        <T x={560} y={520} size={36} align="center" color={ORANGE} opacity={br(on(13)) * (1 - br(on(14)))}>放不下，丟掉</T>
        <T x={960} y={680} size={44} align="center" color={BLUE} opacity={br(on(13, 0.5))}>先塞滿，再退一步，再塞滿</T>
      </Show>
      <Show f={f} a={on(15)} b={on(17)}>
        <T x={960} y={160} size={64} align="center" color={ORANGE}>BBR</T>
        <Box x={260} y={300} w={560} h={220} opacity={br(on(15, 0.3))}><T x={280} y={34} size={38} align="center" color={BLUE}>最近量到最快的速度</T><T x={280} y={106} size={56} align="center">頻寬</T></Box>
        <Box x={1100} y={300} w={560} h={220} opacity={br(on(15, 0.55))}><T x={280} y={34} size={38} align="center" color={BLUE}>最近量到最短的來回</T><T x={280} y={106} size={56} align="center">RTT</T></Box>
        <T x={960} y={360} size={80} align="center" opacity={br(on(16))}>×</T>
        <T x={960} y={620} size={64} align="center" opacity={br(on(16, 0.4))}>= 路上裝得下的量</T>
        <Source>draft-ietf-ccwg-bbr：BBR.bdp = BBR.bw × BBR.min_rtt</Source>
      </Show>
      <Show f={f} a={on(17)} b={on(18)}>
        {BBR100 && CUBIC100 && (
          <Show f={f} a={0} b={part(17, 3)}>
            <Plot
              frame={{ ...whole, yr: [0, 1000] }} xt={[0, 4, 10, 18]} yt={[0, 500, 1000]} xl="時間（秒）" yl="RTT（毫秒）"
              series={[CUBIC100, BBR100].map((r, i) => ({ pts: rtt(r), color: i ? ORANGE : BLUE, to: kf(f, [[on(17), 0], [part(17, 1), 4], [part(17, 2), 4], [part(17, 3) - 30, 18]]) }))}
            >
              <rect x={px(whole, 4)} y={whole.y} width={px(whole, 10) - px(whole, 4)} height={whole.h} fill="rgba(255,255,255,0.07)" />
            </Plot>
            <T x={px(whole, 7)} y={440} size={34} align="center">1.5 Mbps</T>
            <Legend x={1130} y={150} items={[[BLUE, "CUBIC"], [ORANGE, "BBR"]]} />
            <Source>實測：路口最多排 100 個，第 4 到 10 秒變窄</Source>
          </Show>
        )}
        <Show f={f} a={part(17, 3)} b={part(17, 5)}>
          <T x={960} y={190} size={48} align="center">BBR 記得的頻寬 = 最近 10 趟裡最快的一次</T>
          {[["變窄以前", 10, FG, "還記得 8 Mbps"], ["變窄以後，每趟變長", 4, ORANGE, "忘得更慢"]].map(([n, k, c, note], r) => (
            <div key={n as string}>
              <T x={260} y={330 + r * 230} size={38} color={c as string}>{n}</T>
              <Svg>{Array.from({ length: k as number }, (_, i) => { const w = 1400 / (k as number); return <rect key={i} x={260 + i * w} y={395 + r * 230} width={w - 10} height={70} rx={10} fill={c as string} opacity={0.9 * fade(f, part(17, 3 + r) + i * 3, part(17, 3 + r) + i * 3 + 6)} />; })}</Svg>
              <T x={1660} y={330 + r * 230} size={38} align="right" color={BLUE}>{note}</T>
            </div>
          ))}
          <Source>示意圖。10 趟：Linux 6.18 tcp_bbr.c 的 bbr_bw_rtts</Source>
        </Show>
        <Show f={f} a={part(17, 5)}>
          <T x={960} y={170} size={46} align="center">路口最多排 20 個時，丟掉的封包</T>
          <Stat x={620} y={320} value="78" note="CUBIC" size={170} />
          <Stat x={1300} y={320} value="651" note="BBR" size={170} hot />
          <T x={960} y={730} size={48} align="center" color={BLUE} opacity={br(part(17, 6))}>沒有標準答案，只是換了一種猜法</T>
          <Source>實測：18 秒，單一連線</Source>
        </Show>
      </Show>
      <Show f={f} a={on(18)} b={len}>
        <T x={960} y={330} size={64} align="center">寄多少：只能用猜的</T>
        <T x={960} y={500} size={64} align="center" color={ORANGE} opacity={br(on(18, 0.5))}>還有一種等待，跟路寬無關</T>
      </Show>
    </>
  );
};

// ---------------------------------------------------- 6. head-of-line blocking
const LOST = new Set(UDP.flatMap((r, i) => (r ? [] : [i])));
const Late: React.FC<{ rows: typeof TCP; view: [number, number]; y: number; h: number; hot: number; name: string }> = ({ rows, view, y, h, hot, name }) => {
  const x0 = 260;
  const w = 1420;
  const bw = w / (view[1] - view[0]);
  return (
    <>
      <T x={x0} y={y - 58} size={34}>{name}</T>
      <Svg>
        <clipPath id={`c${y}`}><rect x={x0} y={y - 10} width={w} height={h + 60} /></clipPath>
        <line x1={x0} x2={x0 + w} y1={y + h} y2={y + h} stroke={BLUE} strokeWidth={3} />
        <g clipPath={`url(#c${y})`}>
          {rows.map((r, i) => {
            const x = x0 + (i - view[0]) * bw;
            if (x < x0 - bw || x > x0 + w) return null;
            const pad = Math.min(8, bw * 0.12);
            if (!r) return <path key={i} d={`M${x + bw / 2 - 7} ${y + h - 24} l14 14 m0 -14 l-14 14`} stroke={ORANGE} strokeWidth={4} />;
            const bh = (r[1] / 360) * h;
            const c = LOST.has(i) ? ORANGE : r[1] > 100 && hot > 0 ? WAITING : BLUE;
            return <rect key={i} x={x + pad} y={y + h - bh} width={bw - pad * 2} height={bh} fill={c} opacity={LOST.has(i) || r[1] > 100 ? 1 : 0.65} />;
          })}
        </g>
      </Svg>
    </>
  );
};

export const Blocking: React.FC = () => {
  const { f, on, len } = useChapter("blocking");
  const br = (n: number) => fade(f, n, n + 10);
  const mix = (keys: [number, number][]) => kf(f, keys);
  const a = mix([[on(5) - 20, 0], [on(5) + 10, 12], [on(8) - 15, 12], [on(8) + 25, 0], [on(9), 0], [on(9) + 30, 142], [on(10) - 15, 142], [on(10) + 20, 0]]);
  const b = mix([[on(5) - 20, 250], [on(5) + 10, 30], [on(8) - 15, 30], [on(8) + 25, 250], [on(9), 250], [on(9) + 30, 172], [on(10) - 15, 172], [on(10) + 20, 250]]);
  const both = prog(f, [on(10), on(10) + 24]);
  const h = 540 - 290 * both;
  const val = (i: number) => 260 + (i + 0.5 - a) * (1420 / (b - a));
  const box = (i: number) => 420 + i * 220;
  return (
    <>
      <Show f={f} a={on(1) - 6} b={on(4)}>
        <T x={960} y={170} size={44} align="center" color={BLUE}>核心收到的資料</T>
        {[1, 2, 3, 4, 5].map((n, i) => {
          const missing = n === 2 && f >= on(2) - 8;
          const given = f < on(2) - 8 || n === 1;
          return (
            <Box key={n} x={box(i)} y={270} w={196} h={150} hot={missing} dashed={missing} fill={missing ? "transparent" : COLORS.surface}>
              <T x={98} y={30} size={56} mono align="center" color={missing ? ORANGE : given ? FG : WAITING}>{missing ? "缺" : String(n)}</T>
            </Box>
          );
        })}
        <Svg><path d="M420 520 H1500" stroke={BLUE} strokeWidth={4} strokeDasharray="10 12" /></Svg>
        <T x={960} y={600} size={44} align="center" color={BLUE}>程式讀得到的資料</T>
        {[1, 2, 3, 4, 5].map((n, i) => (f < on(2) - 8 || n === 1) && (
          <Box key={n} x={box(i)} y={690} w={196} h={130}><T x={98} y={22} size={56} mono align="center">{String(n)}</T></Box>
        ))}
        <T x={1190} y={440} size={44} align="center" color={WAITING} opacity={br(on(2, 0.4))}>到了，但不能交出去</T>
        <T x={1190} y={700} size={72} align="center" color={ORANGE} opacity={br(on(3))}>隊頭阻塞</T>
      </Show>
      <Show f={f} a={on(4)} b={on(13)}>
        <Late rows={TCP} view={[a, b]} y={230} h={h} hot={f >= on(7) ? 1 : 0} name="TCP：每一格晚多久才讀到" />
        {f >= on(5) + 14 && f < on(8) - 15 && (
          <>
            <T x={val(14)} y={230 + h * (1 - 50 / 360) - 56} size={36} mono align="center" opacity={br(on(6))}>50 ms</T>
            <T x={val(19)} y={230 + h * (1 - 190 / 360) - 58} size={40} mono align="center" color={ORANGE} opacity={br(on(6, 0.4))}>190 ms</T>
            <T x={val(20.6)} y={230 + h * (1 - 150 / 360) - 70} size={40} color={WAITING} opacity={br(on(7))}>沒掉，也被扣住</T>
          </>
        )}
        {f >= on(8) && f < on(9) && (
          <>
            <T x={330} y={270} size={50} opacity={br(on(8, 0.2))}>37 格晚超過 100 毫秒</T>
            <T x={330} y={345} size={50} color={WAITING} opacity={br(on(8, 0.55))}>其中 24 格沒掉</T>
          </>
        )}
        {f >= on(9) + 30 && f < on(10) - 10 && <T x={val(153)} y={236} size={44} mono opacity={br(on(9, 0.4))}>最慢 351 ms</T>}
        {both > 0 && (
          <div style={{ opacity: both }}>
            <Late rows={UDP} view={[a, b]} y={570} h={250} hot={1} name="UDP：掉了就掉了" />
            <T x={1680} y={600} size={40} align="right" color={ORANGE} opacity={br(on(11))}>少 13 格，其他準時</T>
          </div>
        )}
        <Source>實測：250 格，每 40 毫秒一格，單程 50 毫秒</Source>
      </Show>
      <Show f={f} a={on(13)} b={len}>
        <Stat x={600} y={300} value="視訊" note="缺一點可以，慢了沒用" size={110} />
        <Stat x={1320} y={300} value="網頁" note="缺一塊都不行，也不想一起等" size={110} hot opacity={br(on(13, 0.2))} />
      </Show>
    </>
  );
};

// -------------------------------------------------------------------- 7. QUIC
const FILES = [["網頁", FG], ["樣式表", BLUE], ["圖片", WAITING]] as const;
const Chunks: React.FC<{ f: number; at: number; rows: NonNullable<typeof QUIC>; y: number; name: string }> = ({ f, at, rows, y, name }) => {
  const x0 = 420;
  const w = 1330;
  const p = prog(f, [at, at + 60]);
  return (
    <>
      <T x={390} y={y + 100} size={38} align="right">{name}</T>
      <Svg>
        {[0, 1, 2, 3, 4].map((s) => <line key={s} x1={x0} x2={x0 + w} y1={y + s * 56 + 44} y2={y + s * 56 + 44} stroke="rgba(255,255,255,0.15)" strokeWidth={2} />)}
        {rows.map(([s, t, ms, lost], i) => {
          if (i > p * rows.length) return null;
          const h = Math.max(4, Math.min(44, (ms / 170) * 44));
          return <rect key={i} x={x0 + (t / 3) * w} y={y + (s - 1) * 56 + 44 - h} width={11} height={h} rx={2} fill={lost ? ORANGE : ms > 70 ? WAITING : BLUE} />;
        })}
      </Svg>
      {[1, 2, 3, 4, 5].map((s) => <T key={s} x={x0 + w + 20} y={y + (s - 1) * 56 + 8} size={26} mono color={BLUE}>{`串流 ${s}`}</T>)}
    </>
  );
};

export const Quic: React.FC = () => {
  const { f, on, part, len } = useChapter("quic");
  const br = (n: number) => fade(f, n, n + 10);
  const plain = f >= on(2, 0.4);
  const cut = f >= on(3);
  const stack = (x: number, rows: [string, string, boolean][], at: number) => rows.map(([n, note, hot], i) => (
    <Box key={n} x={x} y={270 + i * 140} w={620} h={124} hot={hot} opacity={fade(f, at + i * 5, at + i * 5 + 8)}>
      <T x={36} y={28} size={44}>{n}</T>
      <T x={584} y={36} size={30} bold={false} align="right" color={hot ? ORANGE : BLUE}>{note}</T>
    </Box>
  ));
  return (
    <>
      <Show f={f} a={on(1) - 6} b={on(4)}>
        {FILES.map(([n, c], i) => (
          <div key={n}>
            <T x={360} y={196 + i * 90} size={38} align="right" color={c}>{n}</T>
            <Svg>{Array.from({ length: 4 }, (_, k) => <rect key={k} x={400 + k * 92} y={196 + i * 90} width={78} height={60} rx={10} fill={c} opacity={cut && i === 2 && k === 1 ? 0.2 : 1} />)}</Svg>
          </div>
        ))}
        <T x={260} y={560} size={38} color={BLUE}>{plain ? "TCP 看到的：一長串位元組" : "同一條 TCP 連線"}</T>
        <Svg>
          {Array.from({ length: 12 }, (_, i) => {
            const lost = cut && i === 5;
            const held = cut && i > 5;
            const c = plain ? (held ? WAITING : BLUE) : FILES[i % 3][1];
            return <rect key={i} x={260 + i * 118} y={640} width={104} height={96} rx={12} fill={lost ? "none" : c} stroke={lost ? ORANGE : "none"} strokeWidth={5} strokeDasharray="12 10" opacity={fade(f, on(1, 0.4) + i * 4, on(1, 0.4) + i * 4 + 6)} />;
          })}
        </Svg>
        <T x={902} y={655} size={44} align="center" color={ORANGE} opacity={br(on(3))}>缺</T>
        <T x={1320} y={760} size={40} align="center" color={WAITING} opacity={br(on(3, 0.4))}>別的檔案也一起等</T>
      </Show>
      <Show f={f} a={on(4)} b={on(7)}>
        <T x={530} y={180} size={42} align="center" color={BLUE}>走 TCP</T>
        {stack(220, [["HTTP/2", "", false], ["TLS 1.3", "加密", false], ["TCP", "在作業系統核心裡", true], ["IP", "", false]], on(4))}
        {f >= on(5) && (
          <>
            <T x={1390} y={180} size={42} align="center" color={BLUE} opacity={br(on(5))}>走 QUIC</T>
            {stack(1080, [["HTTP/3", "", false], ["QUIC", f >= on(6) ? "確認、重寄、壅塞控制、加密" : "可靠傳輸", true], ["UDP", "只負責送", false], ["IP", "", false]], on(5))}
          </>
        )}
      </Show>
      <Show f={f} a={on(7)} b={on(8)}>
        <T x={960} y={170} size={46} align="center">QUIC：每條串流各自排序</T>
        {FILES.map(([n, c], i) => (
          <div key={n}>
            <T x={440} y={300 + i * 170} size={42} align="right" color={c}>{n}</T>
            <Svg>
              {Array.from({ length: 5 }, (_, k) => {
                const lost = i === 2 && k === 1;
                return <rect key={k} x={490 + k * 150} y={280 + i * 170} width={130} height={110} rx={14} fill={lost ? "none" : c} stroke={lost ? ORANGE : "none"} strokeWidth={5} strokeDasharray="12 10" opacity={i === 2 && k > 1 && f >= on(7, 0.4) ? 0.45 : 1} />;
              })}
            </Svg>
            <T x={1300} y={300 + i * 170} size={40} color={i === 2 ? ORANGE : FG} opacity={br(on(7, 0.5))}>{i === 2 ? "只有它要等" : "照常交出去"}</T>
          </div>
        ))}
      </Show>
      <Show f={f} a={on(8)} b={on(9)}>
        {ONE_TCP && QUIC ? (
          <>
            <Chunks f={f} at={on(8)} rows={ONE_TCP} y={205} name={"共用\n一條 TCP"} />
            <Chunks f={f} at={part(8, 3)} rows={QUIC} y={560} name="QUIC" />
            <div style={{ opacity: 1 }}><Legend x={420} y={112} items={[[ORANGE, "路上丟掉"], [WAITING, "沒掉，但遲到"], [BLUE, "準時"]]} /></div>
            <Source>實測：每條高度是晚了多久，兩邊丟同樣的 3 塊</Source>
          </>
        ) : null}
      </Show>
      <Show f={f} a={on(9)} b={on(11)}>
        <Ladder
          f={f} x={[260, 860]} top={270} step={92} rows={6.2} names={["TCP ＋ TLS 1.3", ""]}
          msgs={[
            { at: on(9), row: 0, right: true, text: "SYN" }, { at: on(9) + 8, row: 1, right: false, text: "SYN-ACK" },
            { at: on(9) + 16, row: 2, right: true, text: "ClientHello" }, { at: on(9) + 24, row: 3, right: false, text: "Finished" },
            { at: on(9) + 32, row: 4, right: true, text: "請求" }, { at: on(9) + 40, row: 5, right: false, text: "回應" },
          ]}
        />
        <Ladder
          f={f} x={[1060, 1660]} top={270} step={92} rows={6.2} names={["QUIC", ""]}
          msgs={[
            { at: on(10), row: 0, right: true, text: "連線＋ClientHello", hot: true }, { at: on(10) + 16, row: 1, right: false, text: "連線＋Finished", hot: true },
            { at: on(10) + 32, row: 2, right: true, text: "請求" }, { at: on(10) + 48, row: 3, right: false, text: "回應" },
          ]}
        />
        <T x={1360} y={710} size={48} align="center" color={ORANGE} opacity={br(on(10, 0.7))}>少一趟來回</T>
      </Show>
      <Show f={f} a={on(11)} b={on(12)}>
        {[["TCP", "seq 1449", "seq 1449", "是第一次，還是重寄的那次？", 250], ["QUIC", "封包 7", "封包 12", "號碼不同，不會弄混", 1010]].map(([n, p, q, note, x], i) => (
          <Box key={n as string} x={x as number} y={220} w={660} h={560} hot={i === 1} opacity={br(on(11, i * 0.3))}>
            <T x={330} y={30} size={48} align="center">{n}</T>
            <T x={60} y={140} size={34} color={BLUE}>第一次寄</T><T x={600} y={132} size={46} mono align="right">{p}</T>
            <T x={60} y={250} size={34} color={BLUE}>重寄</T><T x={600} y={242} size={46} mono align="right" color={i === 1 ? ORANGE : FG}>{q}</T>
            <T x={330} y={420} size={38} align="center" color={i === 1 ? ORANGE : WAITING}>{note}</T>
          </Box>
        ))}
        <Source>號碼為示意</Source>
      </Show>
      <Show f={f} a={on(12)} b={len}>
        <T x={960} y={180} size={64} align="center">{f < on(14) ? "但它不是免費的" : "代價還在，只是不必一起付"}</T>
        {["同一條串流裡，掉了還是要等", "所有串流共用同一個壅塞視窗"].map((s, i) => (
          <Box key={s} x={380} y={340 + i * 190} w={1160} h={150} opacity={br(on(13, i * 0.45))}><T x={580} y={42} size={46} align="center" color={ORANGE}>{s}</T></Box>
        ))}
      </Show>
    </>
  );
};

// ----------------------------------------------------------------- 8. summary
const ROWS = [
  ["連線慢", "來回幾趟", "重複使用連線、伺服器放近一點"],
  ["路很寬，但傳得慢", "視窗", "還沒長大，或一直在掉包"],
  ["沒掉包，延遲卻變高", "隊伍", "有人把路口塞滿了"],
  ["平常很順，偶爾頓一下", "隊頭阻塞", "這些資料真的要排在一起嗎？"],
];
export const Ending: React.FC = () => {
  const { f, on } = useChapter("end");
  const br = (n: number) => fade(f, n, n + 10);
  return (
    <>
      <Show f={f} a={on(1) - 6} b={on(6)}>
        {["你看到的", "先看", "可能是"].map((s, i) => <T key={s} x={[200, 800, 1130][i]} y={160} size={34} color={BLUE}>{s}</T>)}
        {ROWS.map((r, i) => {
          const live = f >= on(i + 2) && (i === 3 || f < on(i + 3));
          return (
            <div key={r[0]} style={{ opacity: fade(f, on(1) + i * 6, on(1) + i * 6 + 10) }}>
              <Box x={160} y={230 + i * 150} w={1600} h={130} hot={live}>
                <T x={40} y={34} size={42}>{r[0]}</T>
                <T x={640} y={34} size={42} color={ORANGE} opacity={br(on(i + 2))}>{r[1]}</T>
                <T x={970} y={38} size={36} bold={false} opacity={br(on(i + 2, 0.4))}>{r[2]}</T>
              </Box>
            </div>
          );
        })}
      </Show>
      <Show f={f} a={on(6)}>
        <T x={960} y={280} size={92} align="center">可靠從來不是免費的</T>
        <T x={960} y={450} size={60} align="center" color={ORANGE} opacity={br(on(6, 0.45))}>你選擇在哪裡付？</T>
        <AbsoluteFill style={{ opacity: br(on(6, 0.8)) }}><div style={{ position: "absolute", left: 0, right: 0, top: 680, display: "flex", justifyContent: "center" }}><Logo variant="horizontal" height={110} /></div></AbsoluteFill>
      </Show>
    </>
  );
};
