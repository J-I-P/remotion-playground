// Two chapters: the real call that gives way, and the web page that waits too.
import React from "react";
import { COLORS } from "../../brand/tokens";
import { KAOMOJI_FONT } from "../../story/cast";
import { BLUE, Box, fade, type Frame, kf, ORANGE, Plot, pop, prog, px, py, Show, Source, Svg, T, useChapter } from "./kit";
import { CALL_FRAMES, CALL_WANTS } from "./measured";
import { at, Machine, Road, simulate } from "./road";

const FG = COLORS.fg;

// A person on camera, drawn at video frame n. `blur` in px, `stuck` dims it.
export const Face: React.FC<{ x: number; y: number; w: number; n: number; title: string; hot?: boolean; blur?: number; stuck?: boolean; note?: string }> = ({ x, y, w, n, title, hot = false, blur = 0, stuck = false, note }) => {
  const k = w / 760;
  const bob = 9 * Math.sin(n / 7);
  const way = 34 * Math.sin(n / 19);
  return (
    <Box x={x} y={y} w={w} h={470 * k + 64} hot={hot} r={22} fill="#0A1522">
      <T x={24} y={8} size={32} color={hot ? ORANGE : BLUE}>{title}</T>
      {note && <T x={w - 28} y={8} size={32} align="right" color={hot ? ORANGE : FG}>{note}</T>}
      <div style={{ position: "absolute", left: 14, right: 14, top: 62, bottom: 14, borderRadius: 14, overflow: "hidden", backgroundColor: COLORS.bg2 }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 726, height: 440, transform: `scale(${k})`, transformOrigin: "0 0", filter: blur ? `blur(${blur}px)` : undefined, opacity: stuck ? 0.55 : 1 }}>
          <div style={{ position: "absolute", left: 243 + way, top: 40 + bob, width: 240, height: 240, borderRadius: "50%", backgroundColor: BLUE }} />
          <div style={{ position: "absolute", left: 123 + way * 0.6, top: 305 + bob * 0.6, width: 480, height: 300, borderRadius: 140, backgroundColor: BLUE }} />
          <div style={{ position: "absolute", left: 163 + way, width: 400, top: 112 + bob, textAlign: "center", fontFamily: KAOMOJI_FONT, fontSize: 66, color: COLORS.bg }}>{Math.floor(n / 9) % 2 ? "・∀・" : "・o・"}</div>
        </div>
      </div>
    </Box>
  );
};

// What was on the other side's screen at `t` seconds of the measured round.
const sent = (t: number) => 9 + t * 30.3;
const shown = (t: number) => {
  let i = 0;
  while (i + 1 < CALL_FRAMES.length && CALL_FRAMES[i + 1][0] <= t * 1000) i++;
  return { n: CALL_FRAMES[i][1], held: t * 1000 - CALL_FRAMES[i][0] };
};
const blurAt = (t: number) => (t < 25.5 ? 0 : t < 30.5 ? 2.5 : 5); // the picture went from 360 to 270 to 180 lines

const Replay: React.FC<{ t: number }> = ({ t }) => {
  const s = shown(t);
  const stuck = s.held >= 500;
  return (
    <>
      <Face x={130} y={150} w={800} n={sent(t)} title="你的鏡頭" />
      <Face x={990} y={150} w={800} n={s.n} blur={blurAt(t)} stuck={stuck} hot={stuck} title="對方看到的你" note={stuck ? `停住 ${(s.held / 1000).toFixed(1)} 秒` : undefined} />
      <T x={130} y={735} size={44} color={t < 15 ? BLUE : ORANGE}>{t < 15 ? "還沒有人上傳" : t < 45 ? `上傳開始後 ${(t - 15).toFixed(1)} 秒` : `上傳停止後 ${(t - 45).toFixed(1)} 秒`}</T>
      <Source>換畫面的時間照實測第 3 輪重播，人像是示意</Source>
    </>
  );
};

const WANT: Frame = { x: 230, y: 250, w: 900, h: 480, xr: [-3, 20], yr: [0, 2] };
const STOPS = [["沒有人上傳", [0, 0, 0, 0, 0]], ["有人上傳", [7, 10, 7, 12, 10]]] as const;

export const Yield: React.FC = () => {
  const { f, on, off, part, len } = useChapter("yield");
  const t = kf(f, [[on(4), 15 - (on(5) - on(4)) / 30], [on(5), 15], [on(6), 26], [on(7), 35.4]]);
  const w = kf(f, [[on(9), -3], [off(9), 0], [off(10), 6], [off(11), 20]]); // seconds since the upload began
  const give = fade(f, on(12), off(14));
  const mine = 1.7 - 1.63 * give;
  const after = 45 + (f - on(16)) / 30;
  const calm = simulate({ frames: 500, upload: 0, every: 17, serve: 14 });
  return (
    <>
      <Show f={f} a={on(1) - 4} b={on(2)}>
        {([["慢半拍", "有到，只是晚一點", on(1)], ["停住", "好一陣子沒有新畫面", part(1, 1)]] as const).map(([a, b, s], i) => (
          <div key={a} style={{ opacity: fade(f, s, s + 10) }}>
            <Face x={200 + i * 800} y={190} w={720} n={i ? 40 : f - 14} title={a} hot={i === 1} stuck={i === 1} />
            <T x={560 + i * 800} y={720} size={44} align="center" color={i ? ORANGE : BLUE}>{b}</T>
          </div>
        ))}
      </Show>
      <Show f={f} a={on(2)} b={on(3)}>
        {([["剛剛的假視訊", "不管路上怎樣", on(2)], ["真的視訊", "一邊送，一邊看路況", part(2, 2)]] as const).map(([a, b, s], i) => (
          <div key={a} style={{ opacity: fade(f, s, s + 10) }}>
            <T x={200} y={190 + i * 320} size={56} color={i ? ORANGE : FG}>{a}</T>
            <T x={200} y={280 + i * 320} size={42} color={BLUE}>{b}</T>
            <Svg>
              <path d={`M800 ${280 + i * 320} H1760`} stroke="rgba(255,255,255,0.1)" strokeWidth={90} strokeLinecap="round" />
              {Array.from({ length: i ? 7 : 9 }, (_, k) => {
                const u = i ? (f / 190 + (k / 7) ** 1.5) % 1 : (f / 190 + k / 9) % 1;
                return <rect key={k} x={800 + u * 940} y={262 + i * 320} width={36} height={36} rx={8} fill={ORANGE} opacity={fade(u, 0, 0.05) * (1 - fade(u, 0.95, 1))} />;
              })}
            </Svg>
          </div>
        ))}
      </Show>
      <Show f={f} a={on(3)} b={on(4)}>
        <Road shot={at(calm, f - on(3) + 40)} gateLabel="路口" faces={["Chrome", "", "Chrome"]}>
          <T x={960} y={200} size={56} align="center">視訊換成真的，路不變</T>
          <Source>電腦模擬的路，每秒 10 Mb，隊伍最多 500 個封包</Source>
        </Road>
      </Show>
      <Show f={f} a={on(4)} b={on(7)}>
        <Replay t={t} />
        <T x={1790} y={735} size={44} align="right" color={ORANGE} opacity={fade(f, part(6, 1), part(6, 1) + 8)}>最久停 2 秒</T>
        <T x={1790} y={735} size={44} align="right" opacity={fade(f, part(4, 1), part(4, 1) + 8) * (1 - fade(f, on(5) - 8, on(5)))}>每秒約 28 張</T>
      </Show>
      <Show f={f} a={on(7)} b={on(8)}>
        <T x={960} y={180} size={54} align="center">畫面停半秒以上，有幾次？</T>
        {STOPS.map(([name, ns], r) => (
          <div key={name} style={{ opacity: fade(f, r ? on(7) : part(7, 1), (r ? on(7) : part(7, 1)) + 10) }}>
            <T x={560} y={400 + (r ? 0 : 200)} size={48} align="right" color={r ? ORANGE : FG}>{name}</T>
            {ns.map((n, i) => {
              const a = (r ? on(7) : part(7, 1)) + 8 + i * 6;
              return (
                <div key={i} style={{ position: "absolute", inset: 0, opacity: fade(f, a, a + 6) }}>
                  <Box x={630 + i * 220} y={360 + (r ? 0 : 200)} w={196} h={150} hot={r === 1}><T x={98} y={14} size={84} mono align="center" color={r ? ORANGE : BLUE}>{String(n)}</T></Box>
                </div>
              );
            })}
          </div>
        ))}
        {[1, 2, 3, 4, 5].map((n) => <T key={n} x={728 + (n - 1) * 220} y={295} size={32} align="center" color={BLUE}>{`第 ${n} 輪`}</T>)}
        <Source>實測，每輪 30 秒上傳</Source>
      </Show>
      <Show f={f} a={on(8)} b={on(9)}>
        <Svg>
          {Array.from({ length: 100 }, (_, i) => <rect key={i} x={420 + (i % 20) * 54} y={280 + Math.floor(i / 20) * 54} width={42} height={42} rx={9} fill={ORANGE} opacity={(i === 67 ? 1 - 0.85 * fade(f, part(8, 1), part(8, 1) + 10) : 1) * fade(f, on(8) + i * 0.3, on(8) + i * 0.3 + 5)} />)}
        </Svg>
        <T x={960} y={590} size={48} align="center" color={BLUE}>100 個封包，約掉 1 個</T>
        <T x={960} y={690} size={76} align="center" opacity={fade(f, on(8, 0.7), on(8, 0.78))}>那畫面去哪裡了？</T>
      </Show>
      <Show f={f} a={on(9)} b={on(12)}>
        <Plot frame={WANT} xt={[0, 5, 10, 15, 20]} yt={[0, 0.5, 1, 1.5, 2]} xl="上傳開始後幾秒" yl="視訊自己想送多少（每秒幾 Mb）" series={[{ pts: CALL_WANTS.map(([s, v]) => [s - 15, v] as [number, number]).filter(([s]) => s >= -3 && s <= 20), color: ORANGE, width: 8, to: w }]}>
          <path d={`M${px(WANT, 0)} ${WANT.y} V${WANT.y + WANT.h}`} stroke={BLUE} strokeWidth={3} strokeDasharray="12 10" />
          <circle cx={px(WANT, w)} cy={py(WANT, CALL_WANTS[Math.min(CALL_WANTS.length - 1, Math.max(0, Math.round((w + 15 - 9) * 2)))][1])} r={13} fill={FG} />
        </Plot>
        <T x={px(WANT, 0) + 14} y={WANT.y - 6} size={30} color={BLUE}>上傳開始</T>
        <Face x={1220} y={230} w={600} n={shown(w + 15).n} blur={blurAt(w + 15)} title="對方看到的你" />
        <T x={1520} y={690} size={52} align="center" color={ORANGE} opacity={fade(f, part(10, 2 - 1), part(10, 1) + 10) * (1 - fade(f, part(11, 1) - 8, part(11, 1)))}>塞車了？少送一點</T>
        <T x={1520} y={690} size={52} align="center" color={ORANGE} opacity={fade(f, part(11, 1), part(11, 1) + 10)}>每秒約 4 張</T>
        <Source>實測第 3 輪，瀏覽器回報的目標速率</Source>
      </Show>
      <Show f={f} a={on(12)} b={on(15)}>
        <T x={960} y={160} size={52} align="center">這條路每秒 10 Mb，誰用掉了？</T>
        <Box x={260} y={270} w={1400} h={150} r={20}>{null}</Box>
        <div style={{ position: "absolute", left: 260, top: 270, width: 140 * mine, height: 150, borderRadius: 20, backgroundColor: ORANGE }} />
        <div style={{ position: "absolute", left: 266 + 140 * mine, top: 270, width: 140 * (7.8 + 1.5 * give) - 6, height: 150, borderRadius: 20, backgroundColor: BLUE }} />
        <T x={1000} y={308} size={50} align="center" color={COLORS.bg}>{`上傳 ${(7.8 + 1.5 * give).toFixed(1)} Mb`}</T>
        <T x={262} y={430} size={42} color={ORANGE}>{`視訊 ${mine.toFixed(1).replace("0.1", "不到 0.1")} Mb`}</T>
        {([["視訊", "看到變晚，就讓", on(12), true], ["上傳", "封包掉了，才退", on(13), false]] as const).map(([a, b, s, hot], i) => (
          <div key={a} style={{ opacity: fade(f, s, s + 10) }}>
            <Box x={260 + i * 720} y={540} w={680} h={240} hot={hot}>
              <T x={340} y={28} size={38} align="center" color={hot ? ORANGE : BLUE}>{a}</T>
              <T x={340} y={100} size={62} align="center">{b}</T>
            </Box>
          </div>
        ))}
        <Source>最後的數字是實測，前面的變化是示意</Source>
      </Show>
      <Show f={f} a={on(15)} b={on(16)}>
        <T x={960} y={190} size={68} align="center" color={BLUE} opacity={fade(f, on(15), on(15) + 10)}>不只是因為排隊</T>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${0.85 + 0.15 * pop(f, part(15, 1))})`, opacity: fade(f, part(15, 1), part(15, 1) + 8) }}>
          <T x={960} y={330} size={128} align="center" color={ORANGE}>視訊自己讓了路</T>
        </div>
      </Show>
      <Show f={f} a={on(16)} b={on(18)}>
        <Replay t={Math.min(54.9, after)} />
        <T x={1790} y={735} size={44} align="right" color={FG} opacity={fade(f, part(16, 1), part(16, 1) + 8)}>{f < on(17) ? "封包：約 20 毫秒，正常了" : "畫面：每秒還是約 4 張"}</T>
      </Show>
      <Show f={f} a={on(18)} b={len}>
        {([["只測了 Chrome", "別的視訊軟體\n可能不同", on(18)], ["隊伍故意很長", "最多 500 個\n讓你看得清楚", part(18, 1)]] as const).map(([a, b, s], i) => (
          <div key={a} style={{ opacity: fade(f, s, s + 10) }}>
            <Box x={200 + i * 780} y={280} w={740} h={380}>
              <T x={370} y={40} size={58} align="center">{a}</T>
              <T x={370} y={160} size={46} align="center" color={BLUE}>{b}</T>
            </Box>
          </div>
        ))}
      </Show>
    </>
  );
};

// ------------------------------------------------------------ the web page
const Page: React.FC<{ x: number; y: number; w: number; p: number; title: string; time: string; hot?: boolean }> = ({ x, y, w, p, title, time, hot = false }) => (
  <Box x={x} y={y} w={w} h={470} hot={hot} r={22} fill="#0A1522">
    <T x={26} y={10} size={34} color={hot ? ORANGE : BLUE}>{title}</T>
    <div style={{ position: "absolute", left: 20, right: 20, top: 76, height: 10, borderRadius: 5, backgroundColor: "rgba(255,255,255,0.14)" }}><div style={{ width: `${p * 100}%`, height: "100%", borderRadius: 5, backgroundColor: ORANGE }} /></div>
    <div style={{ position: "absolute", left: 20, right: 20, top: 104, bottom: 20, borderRadius: 12, backgroundColor: p >= 1 ? FG : COLORS.bg2 }}>
      {p >= 1 && [[30, 30, 0.5, 40], [30, 96, 0.9, 20], [30, 130, 0.84, 20], [30, 180, 0.42, 130]].map(([a, b, c, h], i) => <div key={i} style={{ position: "absolute", left: a, top: b, width: `${c * 100}%`, height: h, borderRadius: 8, backgroundColor: i === 3 ? ORANGE : COLORS.bg2, opacity: i ? 0.8 : 1 }} />)}
      {p < 1 && <T x={(w - 40) / 2} y={130} size={42} align="center" color={BLUE}>等待中</T>}
    </div>
    <T x={w / 2} y={490} size={76} mono align="center" color={hot ? ORANGE : FG} opacity={p >= 1 ? 1 : 0.35}>{time}</T>
  </Box>
);

export const Web: React.FC = () => {
  const { f, on, part, len } = useChapter("web");
  const L = 420;
  const R = 1500;
  const ask = (a: number, d: number) => prog(f, [a, a + d]);
  // One small request waits behind the uploads, then the page comes back at once.
  const trip = (s: number, d: number) => {
    const u = ((f - s) % d) / d;
    return u < 0.72 ? { back: false, u: u / 0.72 } : { back: true, u: (u - 0.72) / 0.28 };
  };
  const loop = trip(on(5), 80);
  const go = part(6, 1);
  const go2 = part(6, 2);
  return (
    <>
      <Show f={f} a={on(1) - 4} b={on(2)}>
        <Page x={560} y={180} w={800} p={0.12 + 0.3 * fade(f, on(1), on(2))} title="想看的網頁" time="" hot />
      </Show>
      <Show f={f} a={on(2)} b={on(6)}>
        <Machine x={240} y={450} w={230} label="" hot face="(・ω・)" />
        <Machine x={1690} y={450} w={230} label="" face="網站" />
        <T x={240} y={560} size={40} align="center" color={ORANGE}>你的瀏覽器</T>
        <T x={1690} y={560} size={40} align="center">網站</T>
        <Svg>
          <path d={`M${L} 370 H${R}`} stroke="rgba(255,255,255,0.1)" strokeWidth={96} strokeLinecap="round" />
          <path d={`M${L} 600 H${R}`} stroke="rgba(255,255,255,0.1)" strokeWidth={96} strokeLinecap="round" />
          <path d="M1290 308 V346 M1290 394 V432" stroke={ORANGE} strokeWidth={12} strokeLinecap="round" />
          {Array.from({ length: 11 }, (_, i) => <rect key={i} x={1222 - i * 62 + ((f * 1.5) % 62)} y={343} width={54} height={54} rx={10} fill={BLUE} opacity={i === 0 ? 1 - ((f * 1.5) % 62) / 62 : i === 10 ? ((f * 1.5) % 62) / 62 : 1} />)}
          {f >= part(3, 1) && f < on(5) && <rect x={L + 20 + 110 * ask(part(3, 1), 50)} y={356} width={28} height={28} rx={7} fill={ORANGE} />}
          {f >= on(5) && (loop.back
            ? <rect x={R - (R - L) * loop.u - 40} y={572} width={70} height={56} rx={10} fill={FG} />
            : <g transform={`translate(${L + 20 + (R - L - 60) * loop.u ** 1.8} 370)`}><rect x={-10} y={-31} width={48} height={62} fill={COLORS.bg2} /><rect y={-14} width={28} height={28} rx={7} fill={ORANGE} /></g>)}
        </Svg>
        <T x={960} y={235} size={42} align="center" color={ORANGE}>出去的路：塞住</T>
        <T x={960} y={665} size={42} align="center" color={BLUE}>進來的路：很空</T>
        <T x={L + 10} y={430} size={36} color={ORANGE} opacity={fade(f, part(3, 1) + 20, part(3, 1) + 30) * (1 - fade(f, on(5) - 8, on(5)))}>「請給我這一頁」</T>
        <T x={960} y={760} size={50} align="center" color={ORANGE} opacity={fade(f, on(4, 0.5), on(4, 0.58)) * (1 - fade(f, on(5) - 8, on(5)))}>這句話也要排隊</T>
        <T x={960} y={760} size={50} align="center" color={ORANGE} opacity={fade(f, part(5, 1), part(5, 1) + 10)}>每一趟，都要再排一次</T>
      </Show>
      <Show f={f} a={on(6)} b={on(8)}>
        <Page x={200} y={150} w={720} p={f < go ? 0 : Math.min(1, (f - go) / 4.8)} title="沒有人上傳" time="0.16 秒" />
        <Page x={1000} y={150} w={720} p={f < go2 ? 0 : Math.min(1, (f - go2) / 63)} title="有人上傳" time="2.1 秒" hot />
        <T x={960} y={790} size={50} align="center" color={ORANGE} opacity={fade(f, on(7), on(7) + 10)}>超過十倍</T>
        <Source>實測三輪的中間值，載入一個 60 KB 的檔案</Source>
      </Show>
      <Show f={f} a={on(8)} b={len}>
        <T x={960} y={280} size={70} align="center" color={BLUE}>看起來：整個網路都壞了</T>
        <T x={960} y={450} size={100} align="center" color={ORANGE} opacity={fade(f, part(8, 1), part(8, 1) + 10)}>塞住的，只有出去的路口</T>
      </Show>
    </>
  );
};
