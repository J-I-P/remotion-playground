// Chapters 1-4: the opening, connecting, numbering, the window.
import React from "react";
import { ONE_AT_A_TIME, WINDOWED } from "../../shorts/window/measured";
import { ARRIVED } from "../../shorts/order/measured";
import { COLORS } from "../../brand/tokens";
import { BLUE, Box, fade, type Frame, kf, Ladder, Legend, type Msg, ORANGE, Plot, pop, prog, px, py, Show, Source, Stat, Svg, T, useChapter } from "./kit";
import { CUBIC100, CUBIC20, FIRST_BYTE, type Run } from "./measured";

const FG = COLORS.fg;
const NAGLE_MS = 450; // docs/evidence/ReliabilityLong/streams/result.json, round 1
export const rtt = (r: Run): [number, number][] => r.pts.map((p) => [p[0], p[2]]);
export const cwnd = (r: Run): [number, number][] => r.pts.map((p) => [p[0], p[1]]);
const mean = (r: Run, a: number, b: number, i: 1 | 2) => {
  const v = r.pts.filter((p) => p[0] >= a && p[0] < b).map((p) => p[i]);
  return v.reduce((x, y) => x + y, 0) / v.length;
};

// ---------------------------------------------------------------- 1. opening
const Tray: React.FC<{ x: number; name: string; note: string; times: number[]; t: number; hot?: boolean; named: number }> = ({ x, name, note, times, t, hot, named }) => {
  const n = t < 0 ? 0 : times.filter((v) => v <= t).length;
  const end = times[times.length - 1];
  return (
    <>
      <T x={x + 330} y={170} size={44} align="center">{name}</T>
      <Svg>
        {times.map((_, i) => (
          <rect key={i} x={x + (i % 10) * 45} y={260 + Math.floor(i / 10) * 45} width={37} height={37} rx={8} fill={i < n ? (hot ? ORANGE : FG) : "rgba(255,255,255,0.1)"} />
        ))}
      </Svg>
      <T x={x + 490} y={270} size={34} bold={false} color={BLUE}>已確認</T>
      <T x={x + 490} y={312} size={76} mono>{String(n)}</T>
      <T x={x + 490} y={470} size={34} bold={false} color={BLUE}>經過</T>
      <T x={x + 490} y={512} size={76} mono color={hot ? ORANGE : FG}>{`${Math.min(end, Math.max(0, t)).toFixed(2)} s`}</T>
      <T x={x + 330} y={740} size={36} align="center" color={hot ? ORANGE : BLUE} opacity={named}>{note}</T>
    </>
  );
};

export const Opening: React.FC = () => {
  const { f, on, off, len } = useChapter("open");
  const start = Math.max(on(1, 0.6), on(3, 0.8) - 10.052 * 30);
  const t = (f - start) / 30;
  const costs = [["建立連線", "還沒傳資料，就在等"], ["視窗", "放太少，路是空的"], ["排隊", "放太多，大家一起等"], ["隊頭阻塞", "一個掉了，後面全部等"]];
  return (
    <>
      <Show f={f} a={-10} b={on(6)}>
        <Tray x={130} name="左邊" note="先寄一批，邊收確認邊寄" times={WINDOWED} t={t} named={fade(f, on(5), on(5) + 10)} />
        <Tray x={1040} name="右邊" note="寄 1 個，等 1 個" times={ONE_AT_A_TIME} t={t} hot named={fade(f, on(5), on(5) + 10)} />
        <Svg><line x1={960} x2={960} y1={190} y2={800} stroke="rgba(255,255,255,0.15)" strokeWidth={3} /></Svg>
        <Source>實測：Linux TCP，單程 50 毫秒，各 100 個封包</Source>
      </Show>
      <Show f={f} a={on(6)} b={on(8)}>
        <T x={960} y={330} size={120} align="center">等待，就是可靠的代價</T>
        <T x={960} y={560} size={48} align="center" color={BLUE} opacity={fade(f, on(7), on(7) + 12)}>送到、不缺、不亂，每一項都用時間換</T>
      </Show>
      <Show f={f} a={on(8)} b={len}>
        <T x={960} y={210} size={56} align="center">時間花在哪裡？</T>
        {costs.map(([a, b], i) => {
          const at = on(8) + 12 + i * Math.min(24, (off(8) - on(8)) / 6);
          return (
            <div key={a} style={{ opacity: fade(f, at, at + 8), transform: `translateY(${(1 - pop(f, at)) * 30}px)` }}>
              <Box x={180 + i * 395} y={360} w={375} h={330}>
                <T x={36} y={26} size={34} mono color={ORANGE}>{String(i + 1)}</T>
                <T x={36} y={92} size={54}>{a}</T>
                <T x={36} y={196} size={30} bold={false} color={BLUE} width={300}>{b}</T>
              </Box>
            </div>
          );
        })}
      </Show>
    </>
  );
};

// -------------------------------------------------------------- 2. connecting
const Trip: React.FC<{ y: number; h: number; text: string; o: number; hot?: boolean }> = ({ y, h, text, o, hot }) => (
  <div style={{ opacity: o }}>
    <Svg><path d={`M1480 ${y} h26 v${h} h-26`} fill="none" stroke={hot ? ORANGE : BLUE} strokeWidth={4} /></Svg>
    <T x={1530} y={y + h / 2 - 24} size={34} color={hot ? ORANGE : FG}>{text}</T>
  </div>
);

const Bars: React.FC<{ f: number; rows: [string, number, boolean, number][]; max: number }> = ({ f, rows, max }) => (
  <>
    {rows.map(([name, v, hot, at], i) => {
      const p = prog(f, [at, at + 30]);
      const y = 250 + i * 148;
      return p > 0 && (
        <div key={name}>
          <T x={590} y={y + 18} size={38} align="right">{name}</T>
          <div style={{ position: "absolute", left: 620, top: y, width: ((960 * v) / max) * p, height: 92, borderRadius: 14, backgroundColor: hot ? ORANGE : BLUE }} />
          <T x={640 + ((960 * v) / max) * p} y={y + 10} size={50} mono opacity={p}>{`${Math.round(v)} ms`}</T>
        </div>
      );
    })}
  </>
);

export const Setup: React.FC = () => {
  const { f, on, part, len } = useChapter("setup");
  const early = f < on(6);
  const t0 = early ? 0 : -9999; // the second time, the first messages are already there
  const msgs: Msg[] = [
    { at: on(2) + t0, row: 0, right: true, text: "DNS 查詢：example.com？" },
    { at: on(2, 0.5) + t0, row: 1, right: false, text: "DNS 回應：IP 位址" },
    { at: on(3, 0.15) + t0, row: 2, right: true, text: "SYN　seq = x", hot: true },
    { at: on(3, 0.6) + t0, row: 3, right: false, text: "SYN-ACK　seq = y, ack = x+1", hot: true },
    { at: on(10, 0.1), row: 4, right: true, text: "ACK ＋ ClientHello" },
    { at: on(10, 0.5), row: 5, right: false, text: "ServerHello … 憑證 … Finished" },
    { at: on(11, 0.1), row: 6, right: true, text: "Finished ＋ GET /", hot: true },
    { at: on(11, 0.5), row: 7, right: false, text: "回應的第一個位元組", hot: true },
  ];
  const step = 80;
  const top = 215;
  const br = (n: number) => fade(f, n, n + 10);
  return (
    <>
      <Show f={f} a={on(1) - 6} b={on(6)}>
        <Ladder f={f} x={[520, 1430]} top={top} step={step} rows={8.2} names={["你的電腦", "DNS／伺服器"]} msgs={msgs} />
        <Trip y={top} h={2 * step - 14} text="DNS：1 趟" o={br(on(2, 0.8))} />
        <Trip y={top + 2 * step} h={2 * step - 14} text="TCP：1 趟" o={br(on(4, 0.6))} hot />
        <T x={975} y={top + 2.2 * step} size={56} align="center" color={BLUE} opacity={1 - br(on(2) - 12)}>已送出的網頁資料：0</T>
        <T x={960} y={top + 5 * step} size={56} align="center" opacity={br(on(5))}>一趟來回 = 1 RTT</T>
      </Show>
      <Show f={f} a={on(6)} b={on(8)}>
        <T x={960} y={190} size={46} align="center">SYN 帶的就是「我的位元組從幾號開始」</T>
        <Svg>
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x={270 + i * 116} y={350} width={104} height={104} rx={14} fill={i === 0 ? ORANGE : COLORS.surface} stroke="rgba(255,255,255,0.2)" strokeWidth={3} opacity={fade(f, on(6) + 6 + i * 3, on(6) + 14 + i * 3)} />
          ))}
        </Svg>
        {Array.from({ length: 12 }, (_, i) => (
          <T key={i} x={322 + i * 116} y={378} size={32} mono align="center" color={i === 0 ? COLORS.bg : FG} opacity={fade(f, on(6) + 6 + i * 3, on(6) + 14 + i * 3)}>{i === 0 ? "x" : `x+${i}`}</T>
        ))}
        <T x={322} y={470} size={32} align="center" color={ORANGE}>起始序號</T>
        <div style={{ opacity: br(on(7)) }}>
          <Box x={270} y={600} w={650} h={200}>
            <T x={40} y={26} size={36} color={BLUE}>每次都從 0 開始</T>
            <T x={40} y={96} size={40}>外人猜得到，能偽造封包</T>
          </Box>
          <Box x={1000} y={600} w={650} h={200} hot>
            <T x={40} y={26} size={36} color={ORANGE}>每條連線各不相同</T>
            <T x={40} y={96} size={40}>沒看過封包，很難猜中</T>
          </Box>
        </div>
      </Show>
      <Show f={f} a={on(8)} b={on(10)}>
        {[["你的電腦", "10.0.0.8 : 52814", "93.184.215.14 : 443", 240], ["伺服器", "93.184.215.14 : 443", "10.0.0.8 : 52814", 1130]].map(([n, a, b, x]) => (
          <Box key={n as string} x={x as number} y={260} w={550} h={430}>
            <T x={40} y={26} size={42}>{n}</T>
            <T x={40} y={120} size={30} bold={false} color={BLUE}>自己</T>
            <T x={40} y={160} size={36} mono>{a}</T>
            <T x={40} y={240} size={30} bold={false} color={BLUE}>對方</T>
            <T x={40} y={280} size={36} mono>{b}</T>
            <T x={40} y={358} size={30} mono color={ORANGE}>ESTABLISHED</T>
          </Box>
        ))}
        <Svg><line x1={810} x2={1110} y1={470} y2={470} stroke={BLUE} strokeWidth={5} strokeDasharray="4 18" strokeLinecap="round" /></Svg>
        <T x={960} y={390} size={34} align="center" color={BLUE}>只有封包經過</T>
        <T x={960} y={750} size={48} align="center" color={ORANGE} opacity={br(on(9))}>連線 = 兩端各自記著的狀態</T>
        <Source>位址為示意</Source>
      </Show>
      <Show f={f} a={on(10)} b={on(12)}>
        <Ladder f={f} x={[520, 1430]} top={top} step={step} rows={8.2} names={["你的電腦", "DNS／伺服器"]} msgs={msgs} />
        <Trip y={top} h={2 * step - 14} text="DNS" o={0.5} />
        <Trip y={top + 2 * step} h={2 * step - 14} text="第 1 趟：TCP" o={1} />
        <Trip y={top + 4 * step} h={2 * step - 14} text="第 2 趟：TLS 1.3" o={br(on(10, 0.8))} />
        <Trip y={top + 6 * step} h={2 * step - 14} text="第 3 趟：請求" o={br(on(11, 0.7))} hot />
      </Show>
      <Show f={f} a={on(12)} b={on(13)}>
        {FIRST_BYTE ? (
          <>
            <T x={960} y={160} size={42} align="center">從開始連線，到收到第一個位元組</T>
            <Bars f={f} max={450} rows={[["只有 TCP", FIRST_BYTE.tcp, false, part(12, 0)], ["TCP ＋ TLS 1.3", FIRST_BYTE.tcp_tls, true, part(12, 1)], ["QUIC", FIRST_BYTE.quic, false, part(12, 2)], ["TLS，沒關 Nagle", NAGLE_MS, false, part(12, 4)]]} />
            <Source>實測：單程 50 毫秒，不含 DNS</Source>
          </>
        ) : null}
      </Show>
      <Show f={f} a={on(13)} b={on(14)}>
        {[["每次重新連線", 3], ["重複使用連線", 1]].map(([name, n], r) => (
          <div key={name}>
            <T x={260} y={250 + r * 250} size={44}>{name}</T>
            {Array.from({ length: n as number }, (_, i) => (
              <Box key={i} x={680 + i * 320} y={225 + r * 250} w={300} h={130} hot={i === (n as number) - 1} opacity={fade(f, on(13) + i * 8 + r * 20, on(13) + 10 + i * 8 + r * 20)}>
                <T x={150} y={32} size={40} align="center" color={i === (n as number) - 1 ? ORANGE : BLUE}>{n === 1 ? "請求" : ["TCP", "TLS", "請求"][i]}</T>
              </Box>
            ))}
          </div>
        ))}
      </Show>
      <Show f={f} a={on(14)} b={len}>
        <T x={960} y={400} size={96} align="center">怎麼知道東西到了？</T>
      </Show>
    </>
  );
};

// --------------------------------------------------------------- 3. numbering
const SEG = [1, 1449, 2897, 4345, 5793];
const Segments: React.FC<{ y: number; name: string; state: (i: number) => "on" | "off" | "gap"; label?: boolean }> = ({ y, name, state }) => (
  <>
    <T x={330} y={y + 30} size={36} align="right" color={BLUE}>{name}</T>
    {SEG.map((s, i) => {
      const k = state(i);
      return (
        <Box key={s} x={370 + i * 260} y={y} w={248} h={110} hot={k === "gap"} dashed={k !== "on"} fill={k === "on" ? COLORS.surface : "transparent"} opacity={k === "off" ? 0.75 : 1}>
          <T x={122} y={28} size={34} mono align="center" color={k === "gap" ? ORANGE : FG}>{k === "gap" ? "缺" : k === "off" ? "" : `${s}–${s + 1447}`}</T>
        </Box>
      );
    })}
  </>
);
const Ack: React.FC<{ y: number; text: string; note: string; o: number; dead?: boolean }> = ({ y, text, note, o, dead }) => (
  <div style={{ opacity: o * (dead ? 0.45 : 1) }}>
    <T x={370} y={y} size={46} mono color={dead ? BLUE : ORANGE}>{text}</T>
    <T x={1010} y={y + 4} size={38} bold={false}>{note}</T>
  </div>
);

export const Numbering: React.FC = () => {
  const { f, on, len } = useChapter("number");
  const br = (n: number) => fade(f, n, n + 10);
  const gap = f >= on(5);
  const got = gap ? 5 : f >= on(4) ? 2 : f >= on(3) - 10 ? 1 : 0;
  const wait: Msg[] = [
    { at: on(11), row: 0, right: true, text: "1" },
    { at: on(11) + 14, row: 1, right: true, text: "2", lost: true },
    { at: on(11) + 28, row: 2, right: true, text: "3" },
    { at: on(11) + 42, row: 3, right: true, text: "4" },
    { at: on(11) + 56, row: 4, right: true, text: "5" },
    { at: on(12), row: 5, right: false, text: "收到 3、4、5，還在等 2" },
    { at: on(12, 0.45), row: 6, right: true, text: "2（重寄）", hot: true },
  ];
  const axis: Frame = { x: 330, y: 300, w: 1300, h: 330, xr: [0, 0.3], yr: [0, 1] };
  const now = f < on(10) ? fade(f, on(9, 0.4), on(9, 0.95)) * 0.22 : 0.22;
  const dots: Frame = { x: 330, y: 230, w: 800, h: 560, xr: [0.04, 0.46], yr: [0, 100] };
  let top = 0;
  const late = ARRIVED.map(([, n]) => { const l = n < top; top = Math.max(top, n); return l; });
  const shown = f < on(15) ? prog(f, [on(14), on(14, 0.9)]) : 1;
  return (
    <>
      <Show f={f} a={on(1) - 6} b={on(7)}>
        <Segments y={200} name="寄出" state={(i) => (f >= on(1) + 8 + i * 6 ? "on" : "off")} />
        <Segments y={400} name="對方收到" state={(i) => (gap && i === 2 ? "gap" : i < got ? "on" : "off")} />
        {!gap && <Ack y={600} text="ACK 1449" note="1449 以前都有了，下一個要 1449" o={br(on(3))} dead={f >= on(4, 0.4)} />}
        {!gap && <Ack y={690} text="ACK 2897" note="前一個掉了也沒關係，這個就夠" o={br(on(4, 0.4))} />}
        {gap && [0, 1, 2].map((i) => <Ack key={i} y={560 + i * 66} text="ACK 2897" note={i === 0 ? "還在等 2897 這一塊" : i === 1 ? "還在等" : "還在等…"} o={br(on(5, 0.35 + i * 0.2)) * (f >= on(6) && i < 2 ? 0.35 : 1)} />)}
        {gap && <Ack y={770} text="＋ SACK 4345–7240" note="後面這兩塊其實到了" o={br(on(6, 0.45))} />}
      </Show>
      <Show f={f} a={on(7)} b={on(8)}>
        {[["等", "時間到了沒確認，就重寄"], ["推測", "後面的都到了，它大概掉了"]].map(([a, b], i) => (
          <Box key={a} x={300 + i * 690} y={320} w={630} h={320} hot={false} opacity={br(on(7, 0.5) + i * 12)}>
            <T x={315} y={50} size={84} align="center">{a}</T>
            <T x={315} y={208} size={38} align="center" bold={false} color={BLUE}>{b}</T>
          </Box>
        ))}
      </Show>
      <Show f={f} a={on(8)} b={on(11)}>
        <T x={960} y={160} size={46} align="center">重傳計時器（RTO）</T>
        <Svg>
          <line x1={axis.x} x2={axis.x + axis.w} y1={470} y2={470} stroke={BLUE} strokeWidth={4} />
          <rect x={axis.x} y={450} width={px(axis, Math.min(now, 0.205)) - axis.x} height={40} rx={8} fill="rgba(255,106,0,0.35)" />
          <circle cx={axis.x} cy={470} r={18} fill={FG} />
          <path d={`M${axis.x + 60} 356 l40 40 m0 -40 l-40 40`} stroke={ORANGE} strokeWidth={8} opacity={br(on(9))} />
          {now >= 0.205 && <circle cx={px(axis, 0.205)} cy={470} r={18} fill={ORANGE} />}
        </Svg>
        <T x={axis.x} y={510} size={34} align="center">寄出</T>
        <T x={axis.x + 120} y={350} size={34} color={ORANGE} opacity={br(on(9))}>路上丟掉</T>
        {now >= 0.205 && <T x={px(axis, 0.205)} y={510} size={34} align="center" color={ORANGE}>重寄</T>}
        <T x={960} y={600} size={92} mono align="center" color={now >= 0.205 ? ORANGE : FG} opacity={br(on(9))}>{`${Math.min(now, 0.205).toFixed(3)} s`}</T>
        <T x={960} y={760} size={36} align="center" color={BLUE} opacity={br(on(10))}>RFC 6298 建議至少 1 秒　｜　Linux：RTT ＋ 至少 0.2 秒</T>
        <Source>實測：3 次都是 0.205 秒</Source>
      </Show>
      <Show f={f} a={on(11)} b={on(13)}>
        <Ladder f={f} x={[560, 1360]} top={220} step={88} rows={7.2} names={["寄件端", "收件端"]} msgs={wait} />
        <T x={1420} y={600} size={36} color={BLUE} opacity={br(on(12, 0.5))} width={420}>{"不必等計時器，\n大約一趟來回就補上"}</T>
      </Show>
      <Show f={f} a={on(13)} b={on(14)}>
        <T x={960} y={400} size={100} align="center">但推測會猜錯</T>
      </Show>
      <Show f={f} a={on(14)} b={on(17)}>
        <Plot frame={dots} xt={[0.05, 0.1, 0.2, 0.3, 0.4]} yt={[0, 50, 100]} xl="到達的時間（秒）" yl="資料的編號" series={[]} xf={(v) => v.toFixed(2)}>
          {ARRIVED.map(([t, n], i) => i < shown * ARRIVED.length && (
            <circle key={i} cx={px(dots, t)} cy={py(dots, n)} r={late[i] && f >= on(15) ? 10 : 7} fill={late[i] && f >= on(15) ? ORANGE : BLUE} />
          ))}
        </Plot>
        {[["0", "路上丟掉", on(14)], ["24", "比後面的還晚到", on(15)], ["2", "TCP 還是重寄了", on(16)]].map(([v, n, at], i) => (
          <Stat key={n} x={1480} y={210 + i * 205} value={v as string} note={n as string} hot={i > 0} size={88} opacity={br(at as number)} />
        ))}
        <Source>實測：100 塊，三成走 65 毫秒，其他走 50 毫秒</Source>
      </Show>
      <Show f={f} a={on(17)} b={len}>
        {[["等久一點", "不容易猜錯", "真的掉了，補得更慢"], ["等短一點", "掉了很快補上", "容易把晚到當成掉了"]].map(([a, b, c], i) => (
          <Box key={a} x={270 + i * 710} y={250} w={670} h={400} opacity={br(on(17, i * 0.7))}>
            <T x={50} y={40} size={60}>{a}</T>
            <T x={50} y={170} size={42}>{`＋ ${b}`}</T>
            <T x={50} y={260} size={42} color={ORANGE}>{`－ ${c}`}</T>
          </Box>
        ))}
        <T x={960} y={720} size={48} align="center" color={ORANGE} opacity={br(on(18))}>沒有標準答案，只有取捨</T>
      </Show>
    </>
  );
};

// ------------------------------------------------------------------ 4. window
// The road as a pipe: `cap` packets fit in it, the rest wait at the mouth.
const Pipe: React.FC<{ f: number; cap: number; out: number; thick: number; y: number }> = ({ f, cap, out, thick, y }) => {
  const x0 = 760;
  const w = 950;
  const inPipe = Math.min(cap, out);
  const queue = Math.max(0, Math.round(out - cap));
  const lanes = Math.max(1, Math.round(thick / 44));
  const per = Math.ceil(cap / lanes);
  return (
    <>
      <Svg>
        <rect x={x0} y={y - thick / 2} width={w} height={thick} fill={COLORS.surface} stroke={BLUE} strokeWidth={4} rx={10} />
        {Array.from({ length: Math.round(inPipe) }, (_, i) => {
          const u = ((Math.floor(i / lanes) + (f / 9)) % per) / per;
          return <rect key={i} x={x0 + 10 + u * (w - 44)} y={y - thick / 2 + ((i % lanes) + 0.5) * (thick / lanes) - 12} width={24} height={24} rx={6} fill={FG} />;
        })}
        {Array.from({ length: queue }, (_, i) => (
          <rect key={i} x={x0 - 50 - Math.floor(i / 5) * 40} y={y - 96 + (i % 5) * 40} width={30} height={30} rx={7} fill={ORANGE} />
        ))}
      </Svg>
      {queue > 0 && <T x={x0 - 40} y={y + 120} size={34} align="right" color={ORANGE}>{`路口排隊 ${queue} 個`}</T>}
    </>
  );
};
const RttBar: React.FC<{ y: number; q: number; o: number }> = ({ y, q, o }) => {
  const k = 4.2;
  return (
    <div style={{ opacity: o }}>
      <T x={420} y={y + 14} size={38} mono align="right">{`RTT ${100 + q} ms`}</T>
      <div style={{ position: "absolute", left: 450, top: y, width: 100 * k, height: 80, backgroundColor: BLUE, borderRadius: "12px 0 0 12px" }} />
      <div style={{ position: "absolute", left: 450 + 100 * k, top: y, width: q * k, height: 80, backgroundColor: ORANGE, borderRadius: "0 12px 12px 0" }} />
      <T x={450 + 50 * k} y={y + 14} size={34} align="center" color={COLORS.bg}>路上 100</T>
      <T x={450 + (100 + q) * k + 20} y={y + 14} size={36} color={ORANGE}>{`排隊 ${q}`}</T>
    </div>
  );
};

export const Window: React.FC = () => {
  const { f, on, part, len } = useChapter("window");
  const br = (n: number) => fade(f, n, n + 10);
  const zoom = prog(f, [on(5), on(5) + 40]);
  const xmax = 10.2 - zoom * 9.65;
  const p: Frame = { x: 330, y: 230, w: 1300, h: 540, xr: [0, xmax], yr: [0, 100] };
  const stair = (v: number[]): [number, number][] => v.flatMap((t, i): [number, number][] => [[t, i], [t, i + 1]]).filter(([t]) => t <= xmax);
  const narrow = f >= on(14, 0.3);
  const compare = f >= on(20);
  return (
    <>
      <Show f={f} a={on(1) - 6} b={on(6)}>
        <Plot
          frame={p} xt={zoom < 0.5 ? [0, 2, 4, 6, 8, 10] : [0, 0.1, 0.2, 0.3, 0.4, 0.5]} yt={[0, 50, 100]} xl="時間（秒）" yl="已確認的封包數"
          series={[
            { pts: [[0, 0], ...stair(ONE_AT_A_TIME)], color: ORANGE, to: f < on(3) ? 10.2 * prog(f, [on(1), on(2, 0.8)]) : xmax },
            ...(f >= on(3) ? [{ pts: [[0, 0], ...stair(WINDOWED), [Math.max(xmax, 0.461), 100]].filter(([t]) => t <= xmax) as [number, number][], color: FG, to: xmax * prog(f, [on(3), on(3) + 30]) }] : []),
          ]}
        />
        <Legend x={930} y={150} items={[[ORANGE, "寄 1 個，等 1 個"], ...(f >= on(3) ? [[FG, "一次寄一批"] as [string, string]] : [])]} />
        <div style={{ opacity: br(on(4)) }}>
          <Box x={1130} y={575} w={490} h={150} hot>
            <T x={245} y={18} size={48} align="center" color={ORANGE}>視窗</T>
            <T x={245} y={88} size={32} align="center">已寄出、還沒確認的上限</T>
          </Box>
        </div>
        <Source>實測：RTT 100 毫秒</Source>
      </Show>
      <Show f={f} a={on(6)} b={on(9)}>
        <T x={960} y={170} size={56} align="center">路上裝得下多少？</T>
        <Pipe f={f} cap={66} out={66} thick={220} y={480} />
        <Svg>
          <path d="M760 640 h950 m-950 -14 v28 m950 -28 v28" stroke={ORANGE} strokeWidth={5} fill="none" opacity={br(on(7, 0.75))} />
          <path d="M720 370 v220 m-14 -220 h28 m-28 220 h28" stroke={ORANGE} strokeWidth={5} fill="none" opacity={br(on(7, 0.5))} />
        </Svg>
        <T x={690} y={450} size={40} align="right" color={ORANGE} opacity={br(on(7, 0.5))}>{f < on(8) ? "多粗" : "頻寬"}</T>
        <T x={1235} y={660} size={40} align="center" color={ORANGE} opacity={br(on(7, 0.75))}>{f < on(8) ? "多長" : "來回時間（RTT）"}</T>
        <T x={960} y={770} size={54} align="center" opacity={br(on(8, 0.5))}>頻寬 × RTT = 頻寬延遲積（BDP）</T>
      </Show>
      <Show f={f} a={on(9)} b={on(11)}>
        <T x={960} y={190} size={42} align="center" color={BLUE}>算出來</T>
        <T x={960} y={260} size={52} mono align="center">8,000,000 bit/s × 0.118 s ÷ 8 ÷ 1500</T>
        <T x={960} y={350} size={104} mono align="center" color={ORANGE} opacity={br(on(9, 0.75))}>78.8 個封包</T>
        <T x={960} y={570} size={42} align="center" color={BLUE} opacity={br(on(10))}>核心記錄的壅塞視窗，1 秒平均</T>
        <T x={960} y={640} size={104} mono align="center" opacity={br(on(10, 0.3))}>78.9 個封包</T>
        <Source>實測：CUBIC，第 3 到 4 秒</Source>
      </Show>
      <Show f={f} a={on(11)} b={on(17)}>
        <T x={960} y={150} size={44} align="center">{narrow ? "1.5 Mbps：裝得下 12.5 個，放了 33 個" : "8 Mbps：裝得下 66.7 個，放了 79 個"}</T>
        <Pipe f={narrow ? f * 0.3 : f} cap={narrow ? 13 : 67} out={narrow ? (f >= on(15, 0.6) ? 33 : 13) : f >= on(13) - 20 ? 79 : 67} thick={narrow ? 54 : 220} y={370} />
        <RttBar y={600} q={18} o={br(on(12)) * (narrow ? 0.4 : 1)} />
        <RttBar y={720} q={160} o={br(on(16))} />
      </Show>
      <Show f={f} a={on(17)} b={on(19)}>
        {f < on(18) ? (
          <>
            <Stat x={400} y={330} value="0" note="這段時間掉的封包" size={104} />
            <Stat x={960} y={330} value="1.5 Mbps" note="路一直是滿載的" size={104} opacity={br(on(17, 0.3))} />
            <Stat x={1520} y={330} value="+160 ms" note="經過的人都要多等" size={104} hot opacity={br(on(17, 0.6))} />
          </>
        ) : (
          <>
            <Box x={240} y={260} w={520} h={150}><T x={260} y={42} size={44} align="center">上傳大檔案</T></Box>
            <Box x={240} y={510} w={520} h={150} hot><T x={260} y={42} size={44} align="center" color={ORANGE}>視訊通話</T></Box>
            <Svg>
              <path d="M770 335 L980 450 M770 585 L980 470" stroke={BLUE} strokeWidth={5} />
              {Array.from({ length: 12 }, (_, i) => <rect key={i} x={1000 + i * 46} y={440} width={36} height={36} rx={8} fill={i % 5 === 4 ? ORANGE : FG} />)}
            </Svg>
            <T x={1270} y={500} size={36} align="center" color={BLUE}>同一個路口，排同一條隊</T>
            <T x={960} y={730} size={72} align="center" color={ORANGE} opacity={br(on(18, 0.7))}>bufferbloat</T>
          </>
        )}
      </Show>
      <Show f={f} a={on(19)} b={on(20)}>
        {CUBIC100 && CUBIC20 ? (
          <>
            <Plot
              frame={{ x: 330, y: 230, w: 1300, h: 540, xr: [0, 18], yr: [0, 1000] }} xt={[0, 4, 10, 18]} yt={[0, 500, 1000]} xl="時間（秒）" yl="RTT（毫秒）"
              series={[{ pts: rtt(CUBIC20), color: FG, to: 18 * prog(f, [on(19), part(19, 1)]) }, { pts: rtt(CUBIC100), color: ORANGE, to: 18 * prog(f, [part(19, 1), part(19, 2) + 20]) }]}
            />
            <Legend x={800} y={150} items={[[FG, "隊伍最多 20 個"], [ORANGE, "隊伍最多 100 個"]]} />
            <Source>{`實測：CUBIC，第 4 到 10 秒變窄；第 7 到 9 秒平均 ${Math.round(mean(CUBIC20, 7, 9, 2))} 與 ${Math.round(mean(CUBIC100, 7, 9, 2))} 毫秒`}</Source>
          </>
        ) : null}
      </Show>
      <Show f={f} a={on(20)} b={len}>
        {compare && [["視窗太小", "路是空的"], ["視窗太大", "大家一起排隊"]].map(([a, b], i) => (
          <Box key={a} x={270 + i * 710} y={260} w={670} h={280} opacity={br(on(20, i * 0.3))}>
            <T x={335} y={46} size={62} align="center">{a}</T>
            <T x={335} y={160} size={46} align="center" color={ORANGE}>{b}</T>
          </Box>
        ))}
        <T x={960} y={640} size={60} align="center" opacity={br(on(20, 0.62))}>沒有人會告訴你，路有多寬</T>
      </Show>
    </>
  );
};
