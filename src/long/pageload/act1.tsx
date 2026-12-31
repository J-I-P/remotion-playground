// The scene before the opener, the rules, and chapter 1: looking up the address.
import React from "react";
import { COLORS } from "../../brand/tokens";
import { BLUE, Box, Bubble, fade, FG, HOME, kf, Lane, Letter, Machine, ORANGE, Page, pop, prog, Show, SITE, Source, Svg, T, useChapter, Watch, WAY, Word, World } from "./kit";
import { clock, DNS_Y, type Lap, LAPS, walked } from "./laps";
import { MS } from "./measured";
import { sections } from "./script";

export const startOf = (id: string) => sections.find((s) => s.id === id)?.from ?? 0;

// Two computers open the same page. Both clocks run at one speed.
const Side: React.FC<{ x: number; name: string; ms: number; end: number; hot?: boolean; road: number }> = ({ x, name, ms, end, hot = false, road }) => (
  <>
    <T x={x + 330} y={140} size={46} align="center" color={hot ? ORANGE : FG}>{name}</T>
    <Svg><path d={`M${x + 40} 236 H${x + 620}`} stroke={hot ? ORANGE : BLUE} strokeWidth={road} strokeLinecap="round" opacity={0.85} /></Svg>
    <Page x={x} y={300} w={660} h={390} show={fade(ms, 172, end)} />
    <T x={x + 330} y={712} size={104} mono align="center" color={ms >= end ? ORANGE : FG}>{String(Math.round(Math.min(ms, end)))}</T>
    <T x={x + 470} y={772} size={38} color={BLUE}>毫秒</T>
  </>
);

export const Cold: React.FC = () => {
  const { f, on, part, len } = useChapter("cold");
  const ms = 270 * fade(f, part(1, 1) + 14, on(3) + 6);
  const ask = on(6);
  const near = on(4);
  return (
    <>
      <Show f={f} a={-20} b={near}>
        <div style={{ opacity: fade(f, 0, 14) }}>
          <Side x={170} name="一般網速" ms={ms} end={MS.base} road={14} />
          <Side x={1090} name="網速快十倍" ms={ms} end={MS.wide} hot={f >= on(2)} road={14 + 40 * pop(f, on(2))} />
          <Bubble x={960} y={150} text="Enter！" hot f={f} a={part(1, 1)} b={on(2)} />
          <Source>電腦模擬的網路，開啟 60 KB 的網頁</Source>
        </div>
      </Show>
      <Show f={f} a={near} b={ask}>
        <T x={960} y={170} size={54} align="center">打開同一個小網頁</T>
        {[["一般網速", MS.base, BLUE], ["快十倍", MS.wide, ORANGE]].map(([name, v, c], i) => (
          <React.Fragment key={name}>
            <T x={440} y={330 + i * 160} size={48} align="right">{name}</T>
            <div style={{ position: "absolute", left: 480, top: 314 + i * 160, width: Number(v) * 3.6 * prog(f, [near, near + 24]), height: 110, borderRadius: 18, backgroundColor: String(c) }} />
            <T x={510 + Number(v) * 3.6} y={326 + i * 160} size={60} mono opacity={fade(f, near + 18, near + 28)}>{String(v)}</T>
          </React.Fragment>
        ))}
        <T x={960} y={660} size={56} align="center" color={ORANGE} opacity={fade(f, on(4, 0.35), on(4, 0.45)) * (1 - fade(f, on(5) - 8, on(5)))}>只差 1 毫秒</T>
        <T x={960} y={660} size={56} align="center" opacity={fade(f, on(5, 0.3), on(5, 0.4))}>各量 15 次，取中間的數字</T>
        <Source>單位毫秒。電腦模擬的網路，60 KB 的網頁</Source>
      </Show>
      <div style={{ opacity: 1 - fade(f, len - 8, len) }}>
        <T x={960} y={130} size={60} align="center" color={BLUE} opacity={fade(f, ask + 6, ask + 16)}>按下 Enter 之後</T>
        <T x={960} y={225} size={110} align="center" opacity={fade(f, part(6, 1), part(6, 1) + 8)}>時間花在哪裡？</T>
      </div>
    </>
  );
};

export const Rules: React.FC = () => {
  const { f, on, part, len } = useChapter("rules");
  const at = f + startOf("rules");
  return (
    <>
      <World faces={["(・ω・)", f > part(3, 1) + 60 ? "(・∀・)" : "(・ω・)"]}>
        <Show f={f} a={on(1) + 20} b={on(2)}>
          <T x={960} y={170} size={58} align="center">一次 Enter，從頭走到尾</T>
          <Watch ms={0} rest />
        </Show>
        <Show f={f} a={on(2)} b={on(3)}>
          <T x={960} y={170} size={58} align="center" opacity={fade(f, on(2, 0.3), on(2, 0.4))}>電腦模擬的網路</T>
          <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "1620px 400px", transform: `scale(${pop(f, part(2, 1))})` }}>
            <Page x={1480} y={210} w={280} h={230} show={1} url="60 KB" />
          </div>
        </Show>
        <Show f={f} a={on(3)} b={len}>
          <T x={960} y={170} size={58} align="center" opacity={1 - fade(f, on(4), on(4) + 8)}>每秒可以送 20 Mb</T>
          <T x={960} y={740} size={92} mono align="center" color={ORANGE} opacity={fade(f, part(3, 1), part(3, 1) + 8)}>{`${Math.round(clock(LAPS.rules, at))} 毫秒`}</T>
        </Show>
        <Word f={f} at={on(4) + 6} word="來回" means="走過去，再走回來" y={160} />
      </World>
    </>
  );
};

// ------------------------------------------------------------ 1. the address
const IP = "203.0.113.10"; // an address set aside for examples
const Book: React.FC<{ x: number; y: number; hot?: boolean }> = ({ x, y, hot = false }) => (
  <Box x={x} y={y} w={520} h={330} r={22}>
    {[["news.test", "198.51.100.7"], ["page.test", IP], ["shop.test", "192.0.2.44"]].map(([n, ip], i) => (
      <div key={n} style={{ position: "absolute", left: 18, right: 18, top: 24 + i * 96, height: 84, borderRadius: 14, backgroundColor: hot && i === 1 ? ORANGE : "transparent" }}>
        <T x={24} y={18} size={32} mono color={hot && i === 1 ? COLORS.bg : FG}>{n}</T>
        <T x={460} y={18} size={32} mono align="right" color={hot && i === 1 ? COLORS.bg : BLUE}>{ip}</T>
      </div>
    ))}
  </Box>
);

// The letter in his hands while he walks. The road is flat, so x is enough.
export const Carried: React.FC<{ l: Lap; f: number; out: string; back: string }> = ({ l, f, out, back }) => {
  if (f < l.a || f > l.b) return null;
  const w = walked(l, f);
  const going = f < (l.a + l.b) / 2;
  // He holds it in front of him, and hands it over at each end.
  const x = WAY.from + (WAY.to - WAY.from) * w + (going ? 118 : -118);
  const o = going ? 1 - fade(w, 0.9, 0.98) : fade(1 - w, 0.02, 0.1);
  const color = going ? FG : ORANGE;
  return (
    <>
      <Letter x={x} y={l.y - 62} w={96} color={color} opacity={o} />
      <T x={Math.max(660, Math.min(1260, x))} y={l.y + 34} size={40} align="center" color={color} opacity={o}>{going ? out : back}</T>
    </>
  );
};

export const Dns: React.FC = () => {
  const { f, on, part, len } = useChapter("dns");
  const at = f + startOf("dns");
  const walk = on(7);
  return (
    <>
      <Show f={f} a={on(1) - 4} b={on(3)}>
        <Box x={260} y={250} w={1400} h={120} r={60}>
          <T x={60} y={26} size={52} mono color={ORANGE}>page.test</T>
          <T x={1330} y={36} size={38} align="right" color={BLUE}>名字</T>
        </Box>
        <Svg><path d="M960 395 V505 M930 478 L960 510 L990 478" fill="none" stroke={BLUE} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={fade(f, part(1, 1), part(1, 1) + 10)} /></Svg>
        <div style={{ opacity: fade(f, part(1, 1), part(1, 1) + 10) }}>
          <Box x={260} y={540} w={1400} h={120} r={60} hot={f > on(1, 0.75)}>
            <T x={60} y={26} size={52} mono>{IP}</T>
            <T x={1330} y={36} size={38} align="right" color={BLUE}>地址（IP）</T>
          </Box>
        </div>
        <T x={960} y={160} size={44} align="center" opacity={fade(f, on(2), on(2) + 10)}>給人記的</T>
        <T x={960} y={690} size={44} align="center" opacity={fade(f, on(2, 0.5), on(2, 0.5) + 10)}>給電腦用的</T>
      </Show>
      <Show f={f} a={on(3)} b={on(4)}>
        <Lane />
        <Machine x={HOME} y={620} label="你的電腦" face="(・o・)" hot />
        <Machine x={SITE} y={620} label="網站" face="？" dim />
        <Letter x={620} y={500} w={170} text="page.test 收" />
        <T x={960} y={170} size={84} align="center" color={ORANGE} opacity={fade(f, part(3, 1), part(3, 1) + 8)}>它住在哪裡？</T>
      </Show>
      <Show f={f} a={on(4)} b={on(5)}>
        <Word f={f} at={on(4, 0.3)} word="DNS" means="問名字，得到地址" y={170} />
        <div style={{ opacity: fade(f, part(4, 1), part(4, 1) + 10) }}>
          <Book x={700} y={370} hot={f > on(4, 0.75)} />
          <T x={960} y={720} size={44} align="center" color={BLUE}>網路的電話簿</T>
        </div>
      </Show>
      <Show f={f} a={on(5)} b={on(6)}>
        <Lane />
        <Machine x={HOME} y={620} label="你的電腦" face="(・o・)" hot />
        <Machine x={SITE} y={620} label="幫忙查的伺服器" face="(・ω・)" />
        <Letter x={kf(f, [[part(5, 1), 560], [part(5, 2), 1370]])} y={540} text="page.test？" opacity={fade(f, part(5, 1) - 4, part(5, 1) + 6) * (1 - fade(f, part(5, 2), part(5, 2) + 6))} />
        <Bubble x={1760} y={330} right text="記得！" hot f={f} a={part(5, 2) + 10} />
        <Letter x={kf(f, [[part(5, 2) + 20, 1330], [on(6) - 14, 620]])} y={540} color={ORANGE} text={IP} opacity={fade(f, part(5, 2) + 18, part(5, 2) + 26)} />
      </Show>
      <Show f={f} a={on(6)} b={on(7)}>
        <Machine x={380} y={560} w={230} label="幫忙查的伺服器" face="(・﹏・)" />
        {[["先問", "誰管 .com？", on(6, 0.36)], ["再問", "誰管這個名字？", part(6, 1) + 60], ["最後", "地址！", part(6, 2)]].map(([a, b, s], i) => (
          <div key={a} style={{ position: "absolute", inset: 0, opacity: fade(f, Number(s), Number(s) + 10) }}>
            <Svg>
              <path d={`M560 500 C700 500 700 ${265 + i * 200} 830 ${265 + i * 200}`} fill="none" stroke={i === 2 ? ORANGE : BLUE} strokeWidth={8} strokeLinecap="round" />
            </Svg>
            <Box x={850} y={195 + i * 200} w={760} h={140} hot={i === 2}>
              <T x={40} y={42} size={36} color={BLUE}>{a}</T>
              <T x={160} y={34} size={48} color={i === 2 ? ORANGE : FG}>{b}</T>
            </Box>
          </div>
        ))}
        <T x={380} y={250} size={50} align="center" color={ORANGE} opacity={fade(f, on(6, 0.85), on(6, 0.9))}>會更久</T>
      </Show>
      <Show f={f} a={walk} b={on(10)}>
        <Lane y={DNS_Y} />
        <Lane y={620} dim />
        <Machine x={HOME} y={520} label="你的電腦" face={f > on(8, 0.95) ? "(・∀・)" : "(・o・)"} hot />
        <Machine x={SITE} y={DNS_Y} w={180} label="幫忙查的伺服器" face="(・ω・)" />
        <Machine x={SITE} y={625} w={180} label={f > on(9) ? "網站：還沒到" : "網站"} dim={f < on(9)} />
        <Carried l={LAPS.dns} f={at} out="page.test？" back={IP} />
        <Watch ms={clock(LAPS.dns, at)} y={800} opacity={fade(f, on(8) - 10, on(8))} />
        <T x={960} y={520} size={44} align="center" color={ORANGE} opacity={fade(f, part(8, 2) + 20, part(8, 2) + 30)}>一趟來回</T>
        <T x={960} y={220} size={44} align="center" color={BLUE} opacity={fade(f, part(7, 1), part(7, 1) + 8) * (1 - fade(f, on(8) - 8, on(8)))}>這次：它已經知道答案</T>
      </Show>
      <Show f={f} a={on(10)} b={len}>
        <Machine x={480} y={620} w={320} label="你的電腦" face="(・ω・)b" hot />
        <Box x={860} y={270} w={760} h={330} hot r={26}>
          <T x={44} y={32} size={36} color={BLUE}>先記著</T>
          <T x={44} y={96} size={46} mono>page.test</T>
          <T x={44} y={164} size={46} mono color={ORANGE}>{IP}</T>
          <div style={{ position: "absolute", left: 44, top: 262, width: 470, height: 22, borderRadius: 11, backgroundColor: TRACK_BG }}>
            <div style={{ width: `${100 * (1 - prog(f, [part(10, 1), len - 24]))}%`, height: "100%", borderRadius: 11, backgroundColor: ORANGE }} />
          </div>
          <T x={544} y={246} size={34} color={BLUE}>可以記多久</T>
        </Box>
        <T x={1240} y={640} size={46} align="center" color={ORANGE} opacity={fade(f, len - 34, len - 24)}>時間到了，再問一次</T>
      </Show>
    </>
  );
};
const TRACK_BG = "rgba(255,255,255,0.15)";
