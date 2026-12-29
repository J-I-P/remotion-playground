// Chapters 2 and 3: why the queue gets long, and three ways to fix it, measured.
import React from "react";
import { COLORS } from "../../brand/tokens";
import { BLUE, Box, fade, type Frame, kf, Legend, ORANGE, Plot, pop, prog, Show, Source, Svg, T, useChapter, Word } from "./kit";
import { QUEUE100, QUEUE500 } from "./measured";
import { at, Machine, Mini, Road, ROAD, type Rules, simulate } from "./road";

const FG = COLORS.fg;
const SOFT = "rgba(255,255,255,0.18)";

// How fast the upload sends: up a step at a time, down after every loss. Shape only.
const SAW: [number, number][] = [];
for (let x = 0, v = 1; x <= 40; x++) {
  SAW.push([x, v]);
  v = v >= 9 ? 5.4 : v + 0.7;
}
const Saw: React.FC<{ n: number; o?: number }> = ({ n, o = 1 }) => {
  const X = (x: number) => 740 + x * 26;
  const Y = (v: number) => 740 - v * 45;
  const seen = SAW.filter(([x]) => x <= n);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <Svg>
        <path d={`M720 260 V760 H1800`} fill="none" stroke={BLUE} strokeWidth={4} />
        <path d={`M720 ${Y(9.25)} H1800`} stroke={SOFT} strokeWidth={4} strokeDasharray="14 12" />
        <polyline points={seen.map(([x, v]) => `${X(x)},${Y(v)}`).join(" ")} fill="none" stroke={FG} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
        {seen.filter(([, v]) => v >= 9).map(([x, v]) => <path key={x} d={`M${X(x) - 16} ${Y(v) - 16} l32 32 m0 -32 l-32 32`} stroke={ORANGE} strokeWidth={9} strokeLinecap="round" />)}
      </Svg>
      <T x={720} y={196} size={34} color={BLUE}>一次放多少出去</T>
      <T x={1800} y={772} size={30} align="right" color={BLUE}>時間（示意）</T>
      {seen.some(([, v]) => v >= 9) && <T x={1800} y={262} size={36} align="right" color={ORANGE}>✕ 有封包掉了</T>}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; who: string; says: string; hot?: boolean; o?: number; size?: number }> = ({ x, y, w, h, who, says, hot = false, o = 1, size = 48 }) => (
  <Box x={x} y={y} w={w} h={h} hot={hot} opacity={o}>
    <T x={w / 2} y={30} size={36} align="center" color={hot ? ORANGE : BLUE}>{who}</T>
    <T x={30} y={100} width={w - 60} size={size} align="center">{says}</T>
  </Box>
);

const Bar: React.FC<{ y: number; x?: number; from?: number; to: number; k: number; h?: number; hot?: boolean; p: number; text: string }> = ({ y, x = 560, from = 0, to, k, h = 84, hot = false, p, text }) => (
  <>
    <div style={{ position: "absolute", left: x + from * k, top: y, width: Math.max(10, (to - from) * k * p), height: h, borderRadius: Math.min(14, h / 5), backgroundColor: hot ? ORANGE : BLUE }} />
    <T x={x + (from + (to - from) * p) * k + 22} y={y + h / 2 - 34} size={46} mono opacity={fade(p, 0.6, 1)} color={hot ? ORANGE : FG}>{text}</T>
  </>
);

export const Why: React.FC = () => {
  const { f, on, off, part, len } = useChapter("why");
  const full = simulate({ frames: 900, upload: 0, every: 8, serve: 14 });
  const grow = simulate({ frames: 900, upload: 0, every: 9, serve: 14 });
  const burst = [30, 130, 230];
  const none = simulate({ frames: 400, video: 0, bursts: burst, cap: 1, drop: true, serve: 9 });
  const some = simulate({ frames: 400, video: 0, bursts: burst, serve: 9 });
  const slow = simulate({ frames: 600, video: 0, bursts: [0, 1], serve: 24 });
  const quick = simulate({ frames: 600, video: 0, bursts: [0, 1], serve: 7 });
  const saw = 0.01 + 11 * fade(f, on(8), off(8)) + 19 * fade(f, on(9), on(10, 0.9));
  const sum = on(16);
  const wide: Frame = { x: 250, y: 250, w: 1080, h: 500, xr: [0, 22], yr: [0, 600] };
  const t = 22 * fade(f, part(18, 0) + 10, on(18, 0.85));
  const mbps = (a: number) => fade(f, a, a + 10);
  return (
    <>
      <Show f={f} a={on(1) - 4} b={on(2)}>
        <Road shot={at(full, f - on(1) + 330)} hot={1} queue="為什麼讓它排這麼長？" />
      </Show>
      <Show f={f} a={on(2)} b={on(4)}>
        <Road shot={at(grow, f - on(2))} hot={fade(f, on(3), on(3) + 12)}>
          <T x={570} y={700} size={46} align="center" color={BLUE} opacity={fade(f, part(2, 0) + 30, part(2, 0) + 40)}>家裡：進來得快</T>
          <T x={1440} y={700} size={46} align="center" color={ORANGE} opacity={fade(f, part(2, 1), part(2, 1) + 10)}>出去：比較窄，走得慢</T>
          <Word f={f} at={on(3, 0.3)} word="緩衝區" means="路口讓封包先等著的地方" y={170} />
        </Road>
      </Show>
      <Show f={f} a={on(4)} b={on(5)}>
        {([["沒有地方等", none, true], ["有地方等", some, false]] as const).map(([name, sim, hot], i) => (
          <React.Fragment key={name}>
            <Mini x={330} y={i * 350 - 110} scale={0.72}>
              <Road names={false} gateLabel="" shot={at(sim, f - on(4))} room={hot ? 74 : undefined} faces={["", "", ""]} />
            </Mini>
            <T x={90} y={210 + i * 350} size={48} color={hot ? ORANGE : FG}>{name}</T>
            <T x={90} y={280 + i * 350} size={36} color={BLUE} opacity={mbps(part(4, 2) - 20)}>{hot ? "後面的只能丟掉" : "等一下，全部過去"}</T>
          </React.Fragment>
        ))}
        <Svg><path d="M90 510 H1830" stroke={SOFT} strokeWidth={3} /></Svg>
      </Show>
      <Show f={f} a={on(5)} b={on(7)}>
        <T x={960} y={190} size={64} align="center">緩衝區要留多大？</T>
        {[3, 6, 12].map((n, i) => {
          const a = on(5, 0.15) + i * 9;
          return (
            <div key={n} style={{ position: "absolute", inset: 0, opacity: fade(f, a, a + 8) }}>
              <Box x={560} y={340 + i * 130} w={n * 66 + 24} h={96} hot={i === 2 && f > part(6, 0)}>{null}</Box>
              <Svg>{Array.from({ length: Math.floor(n * fade(f, on(6), on(6, 0.45))) }, (_, k) => <rect key={k} x={577 + k * 66} y={361 + i * 130} width={54} height={54} rx={10} fill={BLUE} />)}</Svg>
              <T x={530} y={358 + i * 130} size={40} align="right" color={BLUE}>{["小", "中", "大"][i]}</T>
            </div>
          );
        })}
        <T x={1430} y={620} size={46} color={ORANGE} opacity={fade(f, on(6, 0.2), on(6, 0.3))}>越大越好？</T>
      </Show>
      <Show f={f} a={on(7)} b={on(8)}>
        <Road shot={at(full, f - on(7) + 330)} faces={["(・ω・)", "(・o・)?", "(・ω・)"]} />
        <div style={{ position: "absolute", left: 470, top: 340, width: 1410, height: 400, borderRadius: 40, backgroundColor: COLORS.bg2, border: "3px dashed rgba(255,255,255,0.3)", opacity: 0.97 * fade(f, part(7, 1), part(7, 1) + 14) }} />
        <T x={1175} y={420} size={62} align="center" opacity={mbps(part(7, 1) + 24)}>路有多寬？</T>
        <T x={1175} y={560} size={62} align="center" opacity={mbps(part(7, 2))}>路口排了多少？</T>
        <T x={960} y={210} size={48} align="center" color={BLUE}>上傳的電腦看出去</T>
      </Show>
      <Show f={f} a={on(8)} b={on(12)}>
        <Machine x={330} y={430} w={280} label="" face={f < on(9) ? "(・ω・)" : f < on(9, 0.5) ? "(；・∀・)" : "(・ω・)"} />
        <T x={330} y={560} size={40} align="center">{f < on(9) ? "沒事，再多送一點" : f < on(10) ? "掉了？退一點" : f < on(11) ? "再往上加" : "大家都這樣讓"}</T>
        <Saw n={saw} />
        <Word f={f} at={on(10, 0.25)} until={on(11)} word="壅塞控制" means="邊試邊調整，要送多快" y={140} />
        {f >= on(11) && (
          <div style={{ opacity: fade(f, on(11), on(11) + 10) }}>
            <Box x={760} y={400} w={1000} h={190} hot fill={COLORS.bg2}>
              <T x={500} y={24} size={42} align="center" color={BLUE}>沒有它</T>
              <T x={500} y={90} size={52} align="center" color={ORANGE}>大家都拚命送，路就癱瘓</T>
            </Box>
          </div>
        )}
      </Show>
      <Show f={f} a={on(12)} b={on(14)}>
        <T x={960} y={190} size={60} align="center">把兩件事放在一起</T>
        <Card x={170} y={350} w={740} h={330} who="上傳的電腦" says={f < part(13, 0) ? "先送，再看" : "有封包掉了\n我才會退"} size={60} />
        <Card x={1010} y={350} w={740} h={330} who="路口" says={f < part(13, 1) ? "先讓它們等" : "排滿了\n我才會丟"} hot={f >= part(13, 1)} size={60} />
      </Show>
      <Show f={f} a={on(14)} b={on(16)}>
        <Road shot={at(grow, f - on(14) + 40)} hot={fade(f, on(14), off(14))} queue={f > part(15, 1) ? undefined : "一直往上堆"}>
          <T x={620} y={700} size={48} align="center" color={ORANGE} opacity={fade(f, part(15, 1), part(15, 1) + 10)}>你的視訊排在最後面</T>
          <Svg><path d="M620 690 V600 m-22 24 l22 -24 l22 24" fill="none" stroke={ORANGE} strokeWidth={9} strokeLinecap="round" opacity={fade(f, part(15, 1), part(15, 1) + 10)} /></Svg>
        </Road>
      </Show>
      <Show f={f} a={sum} b={on(18)}>
        <T x={960} y={190} size={56} align="center">一個大封包要 1.2 毫秒</T>
        <div style={{ opacity: 1 - fade(f, part(17, 0) - 8, part(17, 0)) }}>
          <Svg>
            <path d="M400 500 H1520" stroke="rgba(255,255,255,0.12)" strokeWidth={150} strokeLinecap="round" />
            <rect x={360 + 1060 * prog(f, [part(16, 1) - 10, part(16, 1) + 50])} y={440} width={120} height={120} rx={20} fill={BLUE} />
            <path d="M960 390 V420 M960 580 V610" stroke={FG} strokeWidth={14} strokeLinecap="round" />
          </Svg>
          <T x={960} y={640} size={44} align="center" color={BLUE}>通過路口</T>
        </div>
        {([[100, part(17, 0)], [500, part(17, 1)]] as const).map(([n, a], i) => (
          <div key={n} style={{ opacity: fade(f, a, a + 8) }}>
            <T x={530} y={378 + i * 190} size={46} align="right">{`排 ${n} 個`}</T>
            <Bar y={360 + i * 190} h={110} to={n * 1.2} k={1.65} hot={i === 1} p={prog(f, [a + 6, a + 34])} text={`${n * 1.2}`} />
          </div>
        ))}
        <T x={1840} y={740} size={34} align="right" color={BLUE}>單位：毫秒</T>
        <Source>10 Mbps 的路，一個封包 1,500 位元組</Source>
      </Show>
      <Show f={f} a={on(18)} b={on(20)}>
        <Plot
          frame={wide} xt={[0, 5, 10, 15, 20]} yt={[0, 200, 400, 600]} xl="經過幾秒" yl="視訊的單程時間（毫秒）"
          series={[{ pts: QUEUE100.map((p) => [p[0], p[1]]), color: BLUE, to: t }, { pts: QUEUE500.map((p) => [p[0], p[1]]), color: ORANGE, to: f > part(18, 2) ? 22 * fade(f, part(18, 2), on(18, 0.95)) : -1 }]}
        />
        <Legend x={720} y={176} items={[[BLUE, "最多排 100 個"], [ORANGE, "最多排 500 個"]]} />
        {([["約 113", BLUE, part(18, 1), "8.9"], ["約 490", ORANGE, part(18, 3), "8.9"]] as const).map(([v, c, a, up], i) => (
          <React.Fragment key={v}>
            <T x={1610} y={260 + i * 270} size={34} align="center" color={BLUE} opacity={mbps(a)}>{i ? "最多排 500 個" : "最多排 100 個"}</T>
            <T x={1610} y={300 + i * 270} size={76} align="center" color={c} opacity={mbps(a)}>{`${v} 毫秒`}</T>
            <T x={1610} y={415 + i * 270} size={42} align="center" opacity={mbps(on(19) + 8)}>{`上傳 ${up} Mb`}</T>
          </React.Fragment>
        ))}
        <Source>實測第 1 輪。大字是三輪的中間值</Source>
      </Show>
      <Show f={f} a={on(20)} b={on(22)}>
        <T x={960} y={270} size={72} align="center">沒有人變快</T>
        <T x={960} y={400} size={100} align="center" color={ORANGE} opacity={mbps(part(20, 1))}>只是等得更久</T>
        <div style={{ opacity: mbps(on(21)) }}>
          <Box x={460} y={620} w={1000} h={150}><T x={500} y={20} size={38} align="center" color={BLUE}>{"500 個是實驗設定，故意排很長\n不代表你家就是這樣"}</T></Box>
        </div>
      </Show>
      <Show f={f} a={on(22)} b={on(25)}>
        <T x={960} y={160} size={46} align="center">美國家庭網路，來回一趟要多久</T>
        {([
          ["平常", 7, 34, on(23, 0.05), "7 到 34", false], ["電話線，上傳塞滿", 0, 600, part(23, 1), "四家有三家超過 600", true],
          ["有線電視，上傳塞滿", 90, 250, part(23, 2), "約 90 到 250", true], ["光纖，上傳塞滿", 0, 50, on(24), "三家都在 50 以內", false],
        ] as const).map(([name, a, b, s, text, hot], i) => (
          <div key={name} style={{ opacity: fade(f, s, s + 8) }}>
            <T x={600} y={284 + i * 138} size={40} align="right">{name}</T>
            <Bar x={640} y={270 + i * 138} h={80} from={a} to={b} k={1.15} hot={hot} p={prog(f, [s, s + 22])} text={text} />
          </div>
        ))}
        {f < on(23) && <T x={960} y={440} size={84} align="center" color={BLUE} opacity={fade(f, part(22, 1), part(22, 1) + 10) * (1 - fade(f, on(23) - 8, on(23)))}>FCC，2022 年實測</T>}
        <Source>來回時間，單位毫秒。FCC 第 13 次寬頻報告，塞滿時的數字讀自圖 7，為約略值</Source>
      </Show>
      <Show f={f} a={on(25)} b={on(26)}>
        {([["路寬", quick, true], ["路窄", slow, false]] as const).map(([name, sim, big], i) => (
          <React.Fragment key={name}>
            <Mini x={330} y={i * 350 - 110} scale={0.72}><Road names={false} gateLabel="" wide={big} shot={at(sim, f - on(25) + 40)} faces={["", "", ""]} /></Mini>
            <T x={90} y={240 + i * 350} size={56} color={i ? ORANGE : FG}>{name}</T>
          </React.Fragment>
        ))}
        <T x={960} y={478} size={42} align="center" color={BLUE}>同樣長的隊伍</T>
      </Show>
      <Show f={f} a={on(26)} b={len}>
        {([["路口", "怕東西掉\n所以留了空間", part(26, 1), 170], ["上傳", "想要快\n所以把它填滿", part(26, 2), 1010]] as const).map(([who, says, a, x]) => (
          <div key={who} style={{ position: "absolute", inset: 0, transform: `translateY(${-90 * prog(f, [on(27), on(27) + 20])}px)` }}>
            <Card x={x} y={290} w={740} h={300} who={who} says={says} o={fade(f, a, a + 10)} size={54} />
          </div>
        ))}
        <T x={960} y={190} size={64} align="center" opacity={fade(f, on(26), on(26) + 10) * (1 - fade(f, part(26, 1) - 8, part(26, 1)))}>沒有人做錯事</T>
        <T x={960} y={600} size={84} align="center" color={ORANGE} opacity={mbps(part(27, 1))}>結果：你的視訊在排隊</T>
      </Show>
    </>
  );
};

// ------------------------------------------------------------ 3. three ways
const BASE: Rules = { frames: 1500, upload: 0, every: 8, serve: 14 };
const WARM = 330; // the queue is already full when a comparison starts

const Versus: React.FC<{ f: number; since: number; name: string; rules: Rules; wide?: boolean; split?: boolean; room?: number; wait: string; up: string; a: number; b: number; hot?: boolean; big?: string }> = ({ f, since, name, rules, wide, split, room, wait, up, a, b, hot = false }) => (
  <>
    {([["什麼都不做", BASE, "約 490", "8.9", -1, -1], [name, rules, wait, up, a, b]] as const).map(([title, r, w, u, s1, s2], i) => (
      <React.Fragment key={title}>
        <T x={170} y={130 + i * 350} size={42} color={i ? ORANGE : BLUE}>{title}</T>
        <Mini x={110} y={i * 350 + 6} scale={0.66}>
          <Road names={false} gateLabel="" shot={at(simulate(r), f - since + WARM)} wide={i === 1 && wide} split={i === 1 && split} room={i === 1 ? room : undefined} hot={i === 0 || hot ? 0.8 : 0} />
        </Mini>
        <div style={{ opacity: s1 < 0 ? 1 : fade(f, s1, s1 + 10) }}>
          <T x={1610} y={170 + i * 350} size={34} align="center" color={BLUE}>視訊單程（毫秒）</T>
          <T x={1610} y={206 + i * 350} size={96} align="center" color={i && !hot ? FG : ORANGE}>{w}</T>
        </div>
        <T x={1610} y={362 + i * 350} size={42} align="center" color={i && u === "8.5" ? ORANGE : BLUE} opacity={s2 < 0 ? 1 : fade(f, s2, s2 + 10)}>{`上傳 ${u} Mb`}</T>
      </React.Fragment>
    ))}
    <Svg><path d="M170 474 H1830" stroke={SOFT} strokeWidth={3} /></Svg>
  </>
);

const Cart: React.FC<{ x: number; y: number; full?: boolean; face?: string }> = ({ x, y, full = false, face = "・ω・" }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle cx={-86} cy={-20} r={46} fill={full ? BLUE : ORANGE} />
    <text x={-86} y={-10} textAnchor="middle" fontSize={34} fontFamily="'Noto Sans JP'" fill={COLORS.bg}>{face}</text>
    {full ? (
      <>
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-30 + (i % 3) * 38} y={-26 - Math.floor(i / 3) * 36} width={34} height={32} rx={5} fill={i % 2 ? BLUE : FG} />)}
        <path d="M-44 -30 L-34 20 H88 L98 -30" fill="none" stroke={FG} strokeWidth={8} strokeLinejoin="round" />
        <circle cx={-14} cy={40} r={11} fill={FG} /><circle cx={68} cy={40} r={11} fill={FG} />
      </>
    ) : (
      <path d="M-22 26 V-14 Q-22 -26 -12 -30 V-46 H8 V-30 Q18 -26 18 -14 V26 Z" fill={FG} />
    )}
  </g>
);

export const Tricks: React.FC = () => {
  const { f, on, part, len } = useChapter("tricks");
  const names = ["把隊伍縮短", "分開排", "讓上傳慢一點"];
  const pass = simulate({ frames: 700, video: 0, bursts: [20, 130, 240, 350, 460, 570], cap: 2, drop: true, serve: 9 });
  const conn = simulate({ frames: 900, upload: 0, every: 8, serve: 14, split: true, video: 24 });
  const open = prog(f, [on(11) + 6, on(11) + 26]);
  const go = (a: number, d = 40) => prog(f, [a, a + d]);
  const rows: [string, number, string, string][] = [["什麼都不做", 490, "約 490", "8.9"], ["1 縮短隊伍", 35, "約 35", "8.9"], ["2 分開排", 22, "約 22", "8.9"], ["3 上傳限速", 22, "約 22", "8.5"]];
  return (
    <>
      <Show f={f} a={on(1) - 4} b={on(3)}>
        <T x={960} y={190} size={56} align="center">同一條路，同一個上傳</T>
        {names.map((n, i) => {
          const a = part(1, 1) + 14 + i * 12;
          return (
            <div key={n} style={{ position: "absolute", inset: 0, opacity: fade(f, a, a + 8), transform: `translateY(${(1 - pop(f, a)) * 40}px)` }}>
              <Box x={200 + i * 520} y={330} w={480} h={220}>
                <T x={240} y={22} size={40} mono align="center" color={ORANGE}>{`第 ${i + 1} 招`}</T>
                <T x={240} y={100} size={54} align="center">{n}</T>
              </Box>
            </div>
          );
        })}
        <T x={700} y={650} size={46} align="center" color={ORANGE} opacity={fade(f, part(2, 1), part(2, 1) + 8)}>視訊等多久</T>
        <T x={1220} y={650} size={46} align="center" color={BLUE} opacity={fade(f, on(2, 0.65), on(2, 0.72))}>上傳付出什麼</T>
      </Show>
      <Show f={f} a={on(3)} b={on(4)}>
        <Road shot={at(simulate(BASE), f - on(3) + WARM)} hot={1} queue="什麼都不做" />
        <T x={960} y={170} size={110} align="center" color={ORANGE} opacity={fade(f, on(3, 0.6), on(3, 0.7))}>約 490 毫秒</T>
      </Show>
      <Show f={f} a={on(4)} b={on(6)}>
        <Versus f={f} since={on(4)} name="第 1 招：最多排 20 個" rules={{ ...BASE, cap: 2, drop: true, every: 12, back: 18 }} room={150} wait="約 35" up="8.9" a={on(5)} b={part(5, 1)} />
        <Source>實測：每種設定三輪的中間值。路的畫面是示意</Source>
      </Show>
      <Show f={f} a={on(6)} b={on(7)}>
        <T x={960} y={170} size={52} align="center" opacity={1 - fade(f, part(6, 1) - 8, part(6, 1))}>隊伍短，看起來都是好處？</T>
        <T x={960} y={170} size={52} align="center" opacity={fade(f, part(6, 1), part(6, 1) + 8)}>隊伍太短，一次來一大群就會掉</T>
        <Mini x={150} y={-20} scale={0.85}><Road names={false} gateLabel="" room={170} shot={at(pass, f - on(6))} faces={["", "", ""]} /></Mini>
        <T x={960} y={700} size={72} align="center" color={ORANGE} opacity={fade(f, part(6, 3), part(6, 3) + 10)}>不是越短越好，要剛剛好</T>
      </Show>
      <Show f={f} a={on(7)} b={on(9)}>
        <T x={960} y={170} size={50} align="center" opacity={fade(f, part(7, 2), part(7, 2) + 10)}>兩款幾乎一樣的數據機，上傳塞滿時</T>
        <T x={960} y={400} size={76} align="center" opacity={1 - fade(f, part(7, 1) - 8, part(7, 1))}>有些設備會自己管隊伍</T>
        <T x={960} y={400} size={76} align="center" color={BLUE} opacity={fade(f, part(7, 1), part(7, 1) + 8) * (1 - fade(f, part(7, 2) - 8, part(7, 2)))}>Comcast，2020 年的比較</T>
        {([["不會管理隊伍", 0, 250, on(8), "平均約 250", true], ["會管理隊伍", 15, 30, part(8, 2), "大多 15 到 30", false]] as const).map(([n, a, b, s, text, hot], i) => (
          <React.Fragment key={n}>
            <T x={560} y={352 + i * 200} size={46} align="right" opacity={fade(f, part(7, 2) + 14, part(7, 2) + 24)}>{n}</T>
            {f >= s && <Bar x={610} y={330 + i * 200} h={110} from={a} to={b} k={3.2} hot={hot} p={go(s, 26)} text={text} />}
          </React.Fragment>
        ))}
        <T x={960} y={730} size={38} align="center" color={BLUE} opacity={fade(f, part(8, 3), part(8, 3) + 10)}>業者自己做的測試，超過 26,000 次</T>
        <Source>來回時間，單位毫秒。Comcast，2020 年資料，自行發表（arXiv 2107.13968）</Source>
      </Show>
      <Show f={f} a={on(9)} b={on(11)}>
        <Versus f={f} since={on(9)} name="第 2 招：分開排" rules={{ ...BASE, split: true }} split wait="約 22" up="8.9" a={part(10, 1)} b={on(10, 0.86)} />
        <Source>實測：每種設定三輪的中間值。路的畫面是示意</Source>
      </Show>
      <Show f={f} a={on(11)} b={on(12)}>
        <div style={{ position: "absolute", inset: 0, transformOrigin: "1060px 480px", transform: "scale(1.2)" }}>
        <Svg>
          <rect x={1330} y={300} width={300} height={110} rx={16} fill={COLORS.surface} stroke={BLUE} strokeWidth={5} />
          <g opacity={open}><rect x={1330} y={600} width={300} height={110} rx={16} fill={COLORS.surface} stroke={ORANGE} strokeWidth={5} /></g>
          <Cart x={1180} y={370} full face="-ω-" />
          <Cart x={890} y={370} full />
          <g transform={`translate(${kf(f, [[on(11, 0.4), 0], [on(11, 0.55), 560], [on(11, 0.9), 560], [on(11), 0]].sort((p, q) => p[0] - q[0]) as [number, number][])} ${300 * prog(f, [on(11, 0.4), on(11, 0.52)])})`}><Cart x={640} y={370} face={f > on(11, 0.55) ? "・∀・" : "・﹏・"} /><text x={620} y={480} textAnchor="middle" fontSize={40} fontWeight={700} fontFamily="'Noto Sans TC'" fill={ORANGE} opacity={fade(f, part(11, 1), part(11, 1) + 10)}>只買一瓶水</text></g>
        </Svg>
        <T x={1480} y={326} size={40} align="center">結帳</T>
        <T x={1480} y={626} size={40} align="center" color={ORANGE} opacity={open}>結帳</T>
        <T x={1130} y={190} size={40} align="center" color={BLUE}>堆滿的推車</T>
        </div>
      </Show>
      <Show f={f} a={on(12)} b={on(13)}>
        <Road split shot={at(conn, f - on(12) + WARM)} gateLabel="輪流放行">
          <T x={960} y={190} size={48} align="center" opacity={fade(f, part(12, 1), part(12, 1) + 10)}>不用知道誰是視訊</T>
          <T x={960} y={690} size={56} align="center" color={ORANGE} opacity={fade(f, part(12, 2), part(12, 2) + 10)}>不同的連線，分開排</T>
        </Road>
      </Show>
      <Show f={f} a={on(13)} b={on(16)}>
        <Versus f={f} since={on(13)} name="第 3 招：上傳限速 85%" rules={{ ...BASE, every: 21 }} wait="約 22" up="8.5" a={part(14, 1)} b={part(14, 2)} />
        {f < on(15) && <Source>實測：每種設定三輪的中間值。路的畫面是示意</Source>}
        <T x={760} y={812} size={42} align="center" color={ORANGE} opacity={fade(f, part(15, 1), part(15, 1) + 10)}>要先知道路有多寬，才知道限多少</T>
      </Show>
      <Show f={f} a={on(16)} b={on(17)}>
        <T x={960} y={190} size={110} align="center">直接升級呢？</T>
        <T x={960} y={370} size={56} align="center" color={BLUE}>頻寬加倍，10 Mb 變成 20 Mb</T>
      </Show>
      <Show f={f} a={on(17)} b={on(19)}>
        <Versus f={f} since={on(17)} name="頻寬加倍" rules={{ ...BASE, serve: 7, every: 4 }} wide wait="約 260" up="18.5" a={part(17, 2)} b={part(17, 2) + 20} hot />
        <Source>實測：隊伍都最多 500 個，三輪的中間值。路的畫面是示意</Source>
      </Show>
      <Show f={f} a={on(19)} b={len}>
        <T x={960} y={150} size={48} align="center">三招放在一起</T>
        {rows.map(([n, v, text, up], i) => {
          const a = on(19) + 8 + i * 10;
          return (
            <div key={n} style={{ opacity: fade(f, a, a + 8) }}>
              <T x={500} y={264 + i * 122} size={42} align="right" color={i ? FG : BLUE}>{n}</T>
              <Bar x={540} y={252 + i * 122} h={80} to={v} k={1.45} hot={i > 0} p={go(a, 24)} text={text} />
              <T x={1790} y={264 + i * 122} size={42} align="right" color={i === 3 ? ORANGE : BLUE}>{`上傳 ${up} Mb`}</T>
            </div>
          );
        })}
        <T x={960} y={756} size={58} align="center" color={ORANGE} opacity={fade(f, part(19, 2), part(19, 2) + 10)}>不要讓視訊排在長隊伍後面</T>
        <Source>視訊單程，單位毫秒。實測三輪的中間值</Source>
      </Show>
    </>
  );
};
