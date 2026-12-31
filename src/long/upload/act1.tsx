// The scene before the opener, and chapter 1: what is slow?
import React from "react";
import { useCurrentFrame } from "remotion";
import { COLORS } from "../../brand/tokens";
import { KAOMOJI_FONT } from "../../story/cast";
import { BLUE, Box, fade, type Frame, kf, ORANGE, Plot, pop, prog, px, py, Show, Source, Svg, T, useChapter, Word } from "./kit";
import { QUEUE500 } from "./measured";
import { at, Machine, Road, ROAD, simulate } from "./road";

const FG = COLORS.fg;
export const Bubble: React.FC<{ x: number; y: number; text: string; f: number; a: number; b: number; hot?: boolean; right?: boolean; size?: number }> = ({ x, y, text, f, a, b, hot = false, right = false, size = 42 }) =>
  f < a || f >= b ? null : (
    <div
      style={{
        position: "absolute", left: x, top: y, padding: "12px 30px", borderRadius: 30, whiteSpace: "nowrap", fontSize: size, fontWeight: 700, fontFamily: "'Noto Sans TC'", lineHeight: 1.4,
        backgroundColor: hot ? ORANGE : COLORS.fg, color: COLORS.bg, transform: `${right ? "translateX(-100%) " : ""}scale(${pop(f, a)})`, transformOrigin: right ? "100% 100%" : "0% 100%", opacity: 1 - fade(b === Infinity ? 0 : f, b - 6, b),
      }}
    >
      {text}
    </div>
  );

// The call on the laptop. `stuck`: the picture stands still.
export const Call: React.FC<{ stuck: boolean; face: string; bob: number }> = ({ stuck, face, bob }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Box x={150} y={150} w={920} h={560} r={26} fill="#0A1522">
        <T x={36} y={18} size={30} color={BLUE}>視訊會議</T>
        <div style={{ position: "absolute", right: 36, top: 22, fontSize: 28, fontFamily: "'Noto Sans TC'", fontWeight: 700, color: stuck ? ORANGE : BLUE }}>{stuck ? "畫面停住了" : "通話中"}</div>
        <div style={{ position: "absolute", left: 30, top: 78, right: 30, bottom: 30, borderRadius: 18, overflow: "hidden", backgroundColor: COLORS.bg2 }}>
          <div style={{ position: "absolute", left: 290, top: 60 + bob, width: 274, height: 274, borderRadius: "50%", backgroundColor: BLUE }} />
          <div style={{ position: "absolute", left: 160, top: 365 + bob * 0.6, width: 534, height: 300, borderRadius: 150, backgroundColor: BLUE }} />
          <div style={{ position: "absolute", left: 227, width: 400, top: 150 + bob, textAlign: "center", fontFamily: KAOMOJI_FONT, fontSize: 74, color: COLORS.bg }}>{face}</div>
          {stuck && (
            <>
              <div style={{ position: "absolute", inset: 0, backgroundColor: "rgba(14,28,44,0.45)" }} />
              <svg width={120} height={120} viewBox="-60 -60 120 120" style={{ position: "absolute", left: 367, top: 322, transform: `rotate(${f * 9}deg)` }}>
                <circle r={44} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={12} />
                <path d="M0 -44 A44 44 0 0 1 44 0" fill="none" stroke={ORANGE} strokeWidth={12} strokeLinecap="round" />
              </svg>
            </>
          )}
        </div>
      </Box>
      <div style={{ position: "absolute", left: 90, top: 716, width: 1040, height: 26, borderRadius: 13, backgroundColor: BLUE }} />
      <Svg><path d="M60 850 H1860" stroke="rgba(255,255,255,0.18)" strokeWidth={6} strokeLinecap="round" /></Svg>
      <Svg><path d="M520 745 L480 848 M700 745 L740 848" stroke="rgba(157,176,196,0.4)" strokeWidth={14} /></Svg>
    </>
  );
};

export const Uploading: React.FC<{ x: number; y: number; share: number }> = ({ x, y, share }) => (
  <Box x={x} y={y} w={500} h={210}>
    <T x={32} y={20} size={30} color={BLUE}>家人的電腦</T>
    <T x={32} y={66} size={38}>旅行影片.mp4</T>
    <div style={{ position: "absolute", left: 32, top: 138, width: 262, height: 22, borderRadius: 11, backgroundColor: "rgba(255,255,255,0.15)" }}>
      <div style={{ width: `${share * 100}%`, height: "100%", borderRadius: 11, backgroundColor: ORANGE }} />
    </div>
    <T x={318} y={124} size={30} color={ORANGE}>{`上傳 ${Math.floor(share * 100)}%`}</T>
  </Box>
);

export const Gauge: React.FC<{ x: number; y: number; r: number; v: number; color?: string }> = ({ x, y, r, v, color = FG }) => {
  const a = Math.PI * (1 - v);
  return (
    <Svg>
      <path d={`M${x - r} ${y} A${r} ${r} 0 0 1 ${x + r} ${y}`} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={r * 0.17} strokeLinecap="round" />
      <path d={`M${x - r} ${y} A${r} ${r} 0 0 1 ${x + r * Math.cos(a)} ${y - r * Math.sin(a)}`} fill="none" stroke={color} strokeWidth={r * 0.17} strokeLinecap="round" />
      <path d={`M${x} ${y} L${x + r * 0.66 * Math.cos(a)} ${y - r * 0.66 * Math.sin(a)}`} stroke={FG} strokeWidth={r * 0.07} strokeLinecap="round" />
      <circle cx={x} cy={y} r={r * 0.09} fill={FG} />
    </Svg>
  );
};

// Your own camera, in the corner of the call. It comes straight from your computer, so it never stops.
export const SelfView: React.FC<{ f: number }> = ({ f }) => (
  <Box x={800} y={500} w={230} h={170} r={16} fill={COLORS.bg2}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 13, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 72, top: 26 + 4 * Math.sin(f / 6), width: 82, height: 82, borderRadius: "50%", backgroundColor: ORANGE }} />
      <div style={{ position: "absolute", left: 32, top: 118 + 2 * Math.sin(f / 6), width: 162, height: 90, borderRadius: 50, backgroundColor: ORANGE }} />
      <div style={{ position: "absolute", left: 63, width: 100, top: 48 + 4 * Math.sin(f / 6), textAlign: "center", fontFamily: KAOMOJI_FONT, fontSize: 26, color: COLORS.bg }}>{Math.floor(f / 8) % 2 ? "・o・" : "・∀・"}</div>
    </div>
    <T x={10} y={0} size={24} color={BLUE}>你</T>
  </Box>
);

const Frozen: React.FC<{ f: number }> = ({ f }) => (
  <Box x={1230} y={110} w={600} h={460} r={22} hot fill="#0A1522">
    <T x={26} y={12} size={34} color={ORANGE}>對方看到的你</T>
    <div style={{ position: "absolute", left: 18, right: 18, top: 72, bottom: 18, borderRadius: 14, overflow: "hidden", backgroundColor: COLORS.bg2 }}>
      <div style={{ position: "absolute", inset: 0, opacity: 0.6 }}>
        <div style={{ position: "absolute", left: 180, top: 34, width: 200, height: 200, borderRadius: "50%", backgroundColor: ORANGE }} />
        <div style={{ position: "absolute", left: 90, top: 250, width: 380, height: 220, borderRadius: 110, backgroundColor: ORANGE }} />
        <div style={{ position: "absolute", left: 180, width: 200, top: 92, textAlign: "center", fontFamily: KAOMOJI_FONT, fontSize: 54, color: COLORS.bg }}>・o・</div>
      </div>
      <svg width={90} height={90} viewBox="-60 -60 120 120" style={{ position: "absolute", left: 235, top: 238, transform: `rotate(${f * 9}deg)` }}>
        <circle r={44} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth={12} />
        <path d="M0 -44 A44 44 0 0 1 44 0" fill="none" stroke={FG} strokeWidth={12} strokeLinecap="round" />
      </svg>
    </div>
  </Box>
);

export const Cold: React.FC = () => {
  const { f, on, part, len } = useChapter("cold");
  const stop = part(1, 1);
  const ask = on(5);
  const other = on(2, 0.45); // the other side's screen appears
  return (
    <>
      <div style={{ opacity: fade(f, 0, 14) * (1 - 0.8 * fade(f, ask, ask + 14)) }}>
        <Call stuck={false} face={f < stop ? (Math.floor(f / 9) % 2 ? "・∀・" : "・o・") : f < on(2) ? "・o・？" : "・﹏・"} bob={6 * Math.sin(f / 7)} />
        <SelfView f={f} />
        <Bubble x={230} y={250} text="你的畫面停住了！" hot f={f} a={stop + 14} b={on(2)} size={52} />
        {f >= other && f < on(3) && (
          <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - pop(f, other)) * 640}px)` }}>
            <Frozen f={f} />
          </div>
        )}
        {f >= on(3) && (
          <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - pop(f, on(3))) * 640}px)` }}>
            <Uploading x={1330} y={150} share={0.31 + (f - on(3)) / 9000} />
          </div>
        )}
        {f >= on(4) && (
          <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - pop(f, on(4))) * 640}px)` }}>
            <Box x={1330} y={390} w={500} h={300}>
              <T x={32} y={18} size={30} color={BLUE}>測速</T>
              <T x={250} y={226} size={34} align="center" opacity={fade(f, part(4, 1) - 8, part(4, 1))}>正常，跟平常一樣快</T>
            </Box>
            <Gauge x={1580} y={598} r={118} v={0.8 * prog(f, [on(4) + 8, on(4) + 40]) + 0.012 * Math.sin(f / 3)} />
          </div>
        )}
      </div>
      <div style={{ opacity: 1 - fade(f, len - 8, len) }}>
        <T x={960} y={120} size={60} align="center" color={BLUE} opacity={fade(f, ask + 6, ask + 16)}>網路沒有變慢</T>
        <T x={960} y={215} size={110} align="center" opacity={fade(f, part(5, 1), part(5, 1) + 8)}>你的畫面卡在哪裡？</T>
      </div>
    </>
  );
};

// ------------------------------------------------------------ 1. the case
const SUSPECTS = ["路太窄", "路上弄丟了", "到得很晚"];
const Suspects: React.FC<{ f: number; y?: number; seen: number[]; out: number[]; found?: number }> = ({ f, y = 150, seen, out, found = Infinity }) => (
  <>
    {SUSPECTS.map((name, i) => {
      const x = 230 + i * 500;
      const gone = fade(f, out[i], out[i] + 10);
      const hot = i === 2 && f >= found;
      return (
        <div key={name} style={{ position: "absolute", inset: 0, opacity: 1 - 0.55 * gone }}>
          <Box x={x} y={y} w={460} h={150} hot={hot || (f >= seen[i] && f < out[i])}>
            <T x={30} y={14} size={28} color={hot ? ORANGE : BLUE}>{`嫌疑犯 ${i + 1}`}</T>
            <T x={230} y={56} size={52} align="center" color={hot ? ORANGE : FG}>{f >= seen[i] ? name : "？"}</T>
          </Box>
          <Svg><path d={`M${x + 30} ${y + 118} L${x + 30 + 400 * gone} ${y + 118 - 84 * gone}`} stroke={ORANGE} strokeWidth={10} strokeLinecap="round" opacity={gone > 0 ? 1 : 0} /></Svg>
        </div>
      );
    })}
  </>
);

const PLOT: Frame = { x: 250, y: 270, w: 1080, h: 480, xr: [0, 22], yr: [0, 600] };
const PACKED = { frames: 700, upload: 0, every: 8, serve: 14 };

export const Cause: React.FC = () => {
  const { f, on, off, part, len } = useChapter("cause");
  const some = simulate({ frames: 400, upload: 0, every: 46, serve: 6 });
  const fill = simulate({ frames: 900, upload: part(7, 2) - on(7), every: 9 });
  const full = simulate(PACKED);
  const trip = prog(f, [part(4, 1), off(4) - 10]);
  const apart = prog(f, [part(2, 0) + 30, part(2, 1) + 30]);
  // The replay follows the words: before, the climb, then the rest.
  const t = kf(f, [[on(13), 0], [off(13), 3], [on(14), 3.1]]) + (f > on(14) ? fade(f, on(14), off(14)) * 9.9 + fade(f, on(15), on(15, 0.6)) * 4.8 : 0);
  const now = QUEUE500[Math.min(QUEUE500.length - 1, Math.floor(t * 10))][1];
  const say = on(16);
  return (
    <>
      <Show f={f} a={on(1) - 4} b={on(2)}>
        <T x={960} y={190} size={66} align="center">視訊為什麼會卡？</T>
        <Suspects f={f} y={360} seen={[9e9, 9e9, 9e9]} out={[9e9, 9e9, 9e9]} />
      </Show>
      <Show f={f} a={on(2)} b={on(3)}>
        <Svg>
          {Array.from({ length: 24 }, (_, i) => {
            const [c, r] = [i % 8, Math.floor(i / 8)];
            const s = 88;
            return <rect key={i} x={960 + (c - 3.5) * (s + 46 * apart) - s / 2} y={580 + (r - 1) * (s + 40 * apart) - s / 2} width={s + 1 - apart} height={s + 1 - apart} rx={14 * apart} fill={i === 11 && f > part(2, 1) + 40 ? ORANGE : BLUE} />;
          })}
        </Svg>
        <T x={960} y={780} size={36} align="center" color={BLUE} opacity={1 - fade(f, part(2, 1), part(2, 1) + 10)}>一份檔案</T>
        <Word f={f} at={part(2, 1) + 50} word="封包" means="資料切成的一小塊" y={190} />
      </Show>
      <Show f={f} a={on(3)} b={on(4)}>
        <Road shot={at(some, f - on(3) + 20)} gateLabel="">
          <Svg>
            <rect x={620} y={250} width={28} height={28} rx={7} fill={ORANGE} />
            <rect x={607} y={320} width={54} height={54} rx={10} fill={BLUE} opacity={fade(f, part(3, 1), part(3, 1) + 8)} />
          </Svg>
          <T x={690} y={238} size={38}>你的畫面和聲音</T>
          <T x={690} y={320} size={38} opacity={fade(f, part(3, 1), part(3, 1) + 8)}>家人上傳的影片</T>
          <T x={960} y={680} size={44} align="center" color={ORANGE} opacity={fade(f, part(3, 2), part(3, 2) + 8)}>同一條路出去</T>
        </Road>
      </Show>
      <Show f={f} a={on(4)} b={on(5)}>
        <Road gateLabel="">
          <T x={960} y={235} size={48} align="center" opacity={fade(f, on(4, 0.25), on(4, 0.3))}>每秒可以送 10 Mb</T>
          <Svg>
            <rect x={ROAD.src + (ROAD.dst - ROAD.src) * trip - 27} y={ROAD.up + (ROAD.y - ROAD.up) * fade(trip, 0, 0.16) - 27} width={54} height={54} rx={12} fill={ORANGE} opacity={f >= part(4, 1) - 6 ? 1 : 0} />
            <path d={`M${ROAD.src} 640 v30 H${ROAD.dst} v-30`} fill="none" stroke={BLUE} strokeWidth={4} opacity={fade(f, part(4, 1), part(4, 1) + 8)} />
          </Svg>
          <T x={975} y={690} size={96} mono align="center" color={ORANGE} opacity={fade(f, part(4, 1), part(4, 1) + 8)}>{`${Math.round(21 * trip)} 毫秒`}</T>
          <Source>電腦模擬的路，不是某一家的網路</Source>
        </Road>
      </Show>
      <Show f={f} a={on(5)} b={on(6)}>
        <T x={960} y={280} size={56} align="center">1 秒 = 1000 毫秒</T>
        <Svg>
          <rect x={260} y={440} width={1400} height={110} rx={20} fill={COLORS.surface} stroke="rgba(255,255,255,0.25)" strokeWidth={3} />
          <rect x={260} y={440} width={29.4 * prog(f, [part(5, 1), part(5, 1) + 16])} height={110} rx={8} fill={ORANGE} />
        </Svg>
        <T x={262} y={580} size={64} mono color={ORANGE} opacity={fade(f, part(5, 1), part(5, 1) + 10)}>21 毫秒</T>
        <T x={262} y={680} size={38} color={BLUE} opacity={fade(f, part(5, 1) + 20, part(5, 1) + 30)}>短到你感覺不到</T>
      </Show>
      <Show f={f} a={on(6)} b={on(7)}>
        <Road gateLabel="" shot={at(simulate({ frames: 300 }), f - on(6) + 60)}>
          <Word f={f} at={on(6, 0.3)} word="單程時間" means="一個封包從這頭走到那頭要多久" y={170} />
        </Road>
      </Show>
      <Show f={f} a={on(7)} b={on(8)}>
        <Road shot={at(fill, f - on(7) + 30)}>
          <T x={960} y={220} size={44} align="center" color={ORANGE}>視訊：固定送小封包</T>
          <T x={960} y={290} size={44} align="center" color={BLUE} opacity={fade(f, part(7, 2), part(7, 2) + 8)}>上傳：開始送大封包</T>
        </Road>
      </Show>
      <Show f={f} a={on(8)} b={on(13)}>
        <Suspects f={f} seen={[on(8), on(10), on(12)]} out={[on(9, 0.6), on(11, 0.85), 9e9]} found={on(12)} />
        <Show f={f} a={on(8) + 6} b={on(9)}>
          <Svg>
            <path d="M260 430 H820 L980 520 H1660 M260 690 H820 L980 600 H1660" fill="none" stroke={BLUE} strokeWidth={8} strokeLinejoin="round" />
            {[0, 1, 2, 3].map((i) => <rect key={i} x={800 - i * 130 + 6 * Math.sin(f / 3 + i)} y={510} width={100} height={100} rx={18} fill={ORANGE} />)}
          </Svg>
          <T x={1320} y={620} size={44} align="center" color={BLUE}>擠不過去？</T>
        </Show>
        <Show f={f} a={on(10) + 6} b={on(11)}>
          <Svg>
            <path d="M260 560 H1660" stroke="rgba(255,255,255,0.12)" strokeWidth={90} strokeLinecap="round" />
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const x = 240 + ((f * 9 + i * 240) % 1440);
              const drop = i % 3 === 1 ? Math.max(0, x - 960) : 0;
              return <rect key={i} x={x} y={532 + drop * drop * 0.005} width={56} height={56} rx={12} fill={ORANGE} opacity={fade(x, 240, 300) * (1 - fade(x, 1600, 1670)) * (1 - fade(drop, 140, 240))} />;
            })}
          </Svg>
          <T x={1130} y={730} size={44} align="center" color={BLUE}>半路不見了？</T>
        </Show>
        <Show f={f} a={on(9)} b={on(10)}>
          <T x={260} y={400} size={40} color={BLUE}>這條路：每秒 10 Mb</T>
          <Svg>
            <rect x={260} y={470} width={1400} height={150} rx={20} fill={COLORS.surface} stroke="rgba(255,255,255,0.25)" strokeWidth={3} />
            <rect x={260} y={470} width={112 * prog(f, [on(9, 0.3), on(9, 0.45)])} height={150} rx={16} fill={ORANGE} />
          </Svg>
          <T x={260} y={650} size={56} color={ORANGE} opacity={fade(f, on(9, 0.3), on(9, 0.4))}>視訊只要 0.8 Mb</T>
        </Show>
        <Show f={f} a={on(11)} b={on(12)}>
          <Svg>
            <defs><pattern id="sent" width={10} height={10} patternUnits="userSpaceOnUse"><rect x={1.5} y={1.5} width={7} height={7} rx={1.5} fill={BLUE} /></pattern></defs>
            <rect x={260} y={380} width={1100 * prog(f, [on(11), on(11, 0.55)])} height={600 * 0.65} fill="url(#sent)" />
            {[[31, 8], [57, 29], [82, 17], [101, 33]].map(([c, r]) => (
              <rect key={c} x={260 + c * 10 - 8} y={380 + r * 10 - 8} width={26} height={26} rx={5} fill={ORANGE} stroke={COLORS.bg} strokeWidth={4} opacity={fade(f, part(11, 1), part(11, 1) + 8)} />
            ))}
          </Svg>
          <T x={1420} y={400} size={34} color={BLUE}>三輪共送出</T>
          <T x={1420} y={440} size={84} mono>6,600</T>
          <T x={1420} y={600} size={34} color={BLUE} opacity={fade(f, on(11, 0.7), on(11, 0.76))}>掉了</T>
          <T x={1420} y={640} size={84} mono color={ORANGE} opacity={fade(f, on(11, 0.7), on(11, 0.76))}>4</T>
          <Source>實測：上傳中，隊伍最多 500 個封包。圖為示意，沒有照順序畫</Source>
        </Show>
        <Show f={f} a={on(12)} b={on(13)}>
          <T x={960} y={440} size={92} align="center">有到，只是很晚</T>
          <T x={960} y={600} size={44} align="center" color={BLUE}>那就看單程時間</T>
        </Show>
      </Show>
      <Show f={f} a={on(13)} b={on(16)}>
        <Plot frame={PLOT} xt={[0, 5, 10, 15, 20]} yt={[0, 200, 400, 600]} xl="經過幾秒" yl="視訊的單程時間（毫秒）" series={[{ pts: QUEUE500.map((p) => [p[0], p[1]]), color: ORANGE, to: t }]}>
          <rect x={px(PLOT, 3)} y={PLOT.y} width={px(PLOT, Math.min(18, Math.max(3, t))) - px(PLOT, 3)} height={PLOT.h} fill="rgba(157,176,196,0.13)" />
          <line x1={PLOT.x} x2={PLOT.x + PLOT.w} y1={py(PLOT, 487)} y2={py(PLOT, 487)} stroke={FG} strokeWidth={4} strokeDasharray="16 12" opacity={fade(f, part(15, 1), part(15, 1) + 10)} />
          <circle cx={px(PLOT, t)} cy={py(PLOT, now)} r={14} fill={FG} />
        </Plot>
        <T x={px(PLOT, 3) + 16} y={PLOT.y + 8} size={32} color={BLUE} opacity={fade(f, on(14), on(14) + 10)}>上傳中</T>
        <T x={1610} y={280} size={36} align="center" color={BLUE}>現在的單程時間</T>
        <T x={1610} y={340} size={130} mono align="center" color={now > 100 ? ORANGE : FG}>{String(now)}</T>
        <T x={1610} y={520} size={40} align="center" color={BLUE}>毫秒</T>
        <T x={1610} y={620} size={46} align="center" opacity={fade(f, part(15, 1), part(15, 1) + 10)}>中間值約 490 毫秒</T>
        <Source>實測第 1 輪，隊伍最多 500 個封包</Source>
      </Show>
      <Show f={f} a={on(16)} b={on(17)}>
        <Machine x={330} y={480} w={260} label="" hot face="(・ω・)" />
        <Machine x={1590} y={480} w={260} label="" face={f > on(16, 0.62) ? "(・o・)" : "(・ω・)"} />
        <T x={330} y={600} size={40} align="center" color={ORANGE}>你</T>
        <T x={1590} y={600} size={40} align="center">對方</T>
        <Svg>
          <path d="M520 420 H1400" stroke="rgba(255,255,255,0.12)" strokeWidth={50} strokeLinecap="round" />
          <path d="M520 560 H1400" stroke="rgba(255,255,255,0.12)" strokeWidth={50} strokeLinecap="round" />
          <circle cx={520 + 880 * prog(f, [part(16, 1), on(16, 0.62)])} cy={420} r={22} fill={ORANGE} opacity={f > part(16, 1) ? 1 : 0} />
          <circle cx={1400 - 880 * prog(f, [part(16, 2), off(16)])} cy={560} r={22} fill={FG} opacity={f > part(16, 2) ? 1 : 0} />
        </Svg>
        <Bubble x={250} y={250} text="聽得到嗎？" hot f={f} a={say + 20} b={on(17)} />
        <Bubble x={1660} y={250} right text="聽得到！" f={f} a={on(16, 0.66)} b={on(17)} />
        <T x={960} y={310} size={48} align="center" color={ORANGE} opacity={fade(f, part(16, 1), part(16, 1) + 10)}>將近半秒後才聽到</T>
        <T x={960} y={620} size={48} align="center" opacity={fade(f, part(16, 2), part(16, 2) + 10)}>回答還要走回來</T>
      </Show>
      <Show f={f} a={on(17)} b={on(18)}>
        <T x={960} y={190} size={48} align="center">國際電信聯盟的規劃建議</T>
        {([["規劃網路的上限", 400, false, part(17, 1)], ["剛剛的實測", 490, true, on(17, 0.42)]] as const).map(([name, v, hot, a], i) => (
          <React.Fragment key={name}>
            <T x={600} y={344 + i * 190} size={44} align="right">{name}</T>
            <div style={{ position: "absolute", left: 640, top: 320 + i * 190, width: v * 1.7 * prog(f, [a, a + 24]), height: 110, borderRadius: 18, backgroundColor: hot ? ORANGE : BLUE }} />
            <T x={665 + v * 1.7 * prog(f, [a, a + 24])} y={332 + i * 190} size={54} mono opacity={fade(f, a + 10, a + 20)}>{hot ? "約 490" : "400"}</T>
          </React.Fragment>
        ))}
        <T x={960} y={730} size={44} align="center" color={ORANGE} opacity={fade(f, part(17, 2), part(17, 2) + 10)}>視訊一來一往，更短的延遲就可能受影響</T>
        <Source>單程，單位毫秒。ITU-T G.114（2003）</Source>
      </Show>
      <Show f={f} a={on(18)} b={on(19)}>
        <T x={960} y={210} size={52} align="center">這 490 毫秒花在哪裡？</T>
        <Svg>
          <rect x={260} y={400} width={60} height={160} rx={10} fill={BLUE} />
          <rect x={328} y={400} width={1332 * prog(f, [part(18, 1), part(18, 1) + 30])} height={160} rx={16} fill={ORANGE} />
        </Svg>
        <T x={262} y={590} size={40} color={BLUE}>{"走路\n21"}</T>
        <T x={994} y={434} size={64} align="center" color={COLORS.bg} opacity={fade(f, part(18, 1) + 20, part(18, 1) + 30)}>多出來的四百多毫秒</T>
        {["封包沒有掉", "路也夠寬"].map((s, i) => <T key={s} x={700 + i * 520} y={300} size={44} align="center" color={BLUE} opacity={fade(f, on(18, 0.2 + i * 0.12), on(18, 0.25 + i * 0.12))}>{`✓ ${s}`}</T>)}
        <T x={994} y={600} size={54} align="center" opacity={fade(f, on(18, 0.8), on(18, 0.85))}>全部花在同一個地方</T>
      </Show>
      <Show f={f} a={on(19)} b={on(21)}>
        <div style={{ position: "absolute", inset: 0, transformOrigin: "960px 520px", transform: `scale(${1 + 0.07 * prog(f, [on(19), on(19) + 24])})` }}>
          <Road shot={at(full, f - on(19) + 330)} hot={fade(f, on(19) + 10, on(19) + 22)} names={false} queue={f > part(20, 1) ? "前面排了幾百個" : undefined} />
        </div>
        <T x={960} y={170} size={72} align="center" color={ORANGE} opacity={fade(f, on(19) + 14, on(19) + 24)}>它們在排隊</T>
      </Show>
      <Show f={f} a={on(21)} b={len}>
        {([["路有多寬", "一秒能過多少", "測速主要看這個", on(21)], ["隊伍有多長", "要等多久", "測速不一定會告訴你", part(21, 2)]] as const).map(([a, b, c, s], i) => (
          <div key={a} style={{ position: "absolute", inset: 0, opacity: fade(f, s, s + 10) }}>
            <Box x={200 + i * 780} y={190} w={740} h={590} hot={i === 1}>
              <T x={370} y={36} size={68} align="center" color={i ? ORANGE : FG}>{a}</T>
              <T x={370} y={420} size={46} align="center">{b}</T>
              <T x={370} y={500} size={36} align="center" color={BLUE}>{c}</T>
            </Box>
            {i === 0 ? (
              <Gauge x={570} y={565} r={150} v={0.8 * prog(f, [s, s + 26])} />
            ) : (
              <Svg>{Array.from({ length: 9 }, (_, k) => <rect key={k} x={1590 - k * 62} y={k === 8 ? 480 : 466} width={k === 8 ? 28 : 54} height={k === 8 ? 28 : 54} rx={9} fill={k === 8 ? ORANGE : BLUE} opacity={fade(f, s + k * 4, s + k * 4 + 6)} />)}<path d="M1660 420 V560" stroke={FG} strokeWidth={12} strokeLinecap="round" /></Svg>
            )}
          </div>
        ))}
        <T x={960} y={440} size={120} mono align="center" color={ORANGE} opacity={fade(f, on(22), on(22) + 8)}>≠</T>
      </Show>
    </>
  );
};
