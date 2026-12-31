// Chapter 4 and the ending: measure it at home, fix it, and back to the call.
import React from "react";
import { interpolate } from "remotion";
import { Logo } from "../../brand/Logo";
import { COLORS, FONTS } from "../../brand/tokens";
import { MonoLabel } from "../../shorts/parts";
import { Bubble, Call, Gauge, SelfView, Uploading } from "./act1";
import { BLUE, Box, fade, ORANGE, prog, Show, Source, Svg, T, useChapter } from "./kit";
import { at, Road, simulate } from "./road";

const FG = COLORS.fg;

// A terminal. The output is made up for the picture, and says so.
const Terminal: React.FC<{ f: number; start: number; cmd: string; out: { text: string; at: number; hot?: boolean }[]; rows?: number }> = ({ f, start, cmd, out, rows = 9 }) => {
  const typed = Math.floor(interpolate(f, [start + 6, start + 36], [0, cmd.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const shown = out.filter((l) => f >= l.at).slice(-rows);
  return (
    <Box x={150} y={160} w={1120} h={640} r={24} fill="#0A1522">
      <div style={{ height: 52, display: "flex", alignItems: "center", gap: 14, padding: "0 26px", backgroundColor: COLORS.surface, borderRadius: "20px 20px 0 0" }}>
        {[0, 1, 2].map((i) => <div key={i} style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: "rgba(255,255,255,0.22)" }} />)}
        <span style={{ marginLeft: "auto", fontFamily: FONTS.body, fontSize: 26, color: BLUE }}>示意輸出</span>
      </div>
      <div style={{ padding: "26px 34px", fontFamily: FONTS.mono, fontSize: 31, lineHeight: 1.65, color: BLUE, whiteSpace: "pre" }}>
        <div style={{ color: FG, fontWeight: 700, fontSize: 38 }}>{`$ ${cmd.slice(0, typed)}`}{f < start + 44 || Math.floor(f / 12) % 2 ? "▌" : ""}</div>
        {shown.map((l) => <div key={l.at} style={{ color: l.hot ? ORANGE : undefined, fontWeight: l.hot ? 700 : 400 }}>{l.text}</div>)}
      </div>
    </Box>
  );
};

const Curve: React.FC<{ x: number; f: number; a: number; title: string; high: number; hot?: boolean; verdict: string; sub: string }> = ({ x, f, a, title, high, hot = false, verdict, sub }) => {
  const p = prog(f, [a + 6, a + 60]);
  const pts = Array.from({ length: 61 }, (_, i) => {
    const u = i / 60;
    const up = fade(u, 0.28, 0.42) - fade(u, 0.74, 0.8);
    return [x + 50 + u * 620, 560 - 30 - up * high - 5 * Math.sin(i * 2.1)] as const;
  }).slice(0, 1 + Math.floor(p * 60));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: fade(f, a, a + 10) }}>
      <Box x={x} y={170} w={720} h={640} hot={hot}>
        <T x={360} y={24} size={44} align="center" color={hot ? ORANGE : FG}>{title}</T>
        <T x={360} y={462} size={52} align="center" color={hot ? ORANGE : FG} opacity={fade(p, 0.85, 1)}>{verdict}</T>
        <T x={360} y={546} size={36} align="center" color={BLUE} opacity={fade(p, 0.85, 1)}>{sub}</T>
      </Box>
      <Svg>
        <rect x={x + 50 + 0.28 * 620} y={270} width={0.46 * 620} height={290} fill="rgba(157,176,196,0.14)" />
        <path d={`M${x + 50} 560 h620`} stroke={BLUE} strokeWidth={3} />
        <polyline points={pts.map((q) => q.join(",")).join(" ")} fill="none" stroke={hot ? ORANGE : FG} strokeWidth={7} strokeLinejoin="round" />
      </Svg>
      <T x={x + 50 + 0.51 * 620} y={565} size={28} align="center" color={BLUE}>上傳中</T>
    </div>
  );
};

export const Home: React.FC = () => {
  const { f, on, part, len } = useChapter("home");
  const nq = on(3, 0.45);
  const ping = Array.from({ length: 40 }, (_, i) => {
    const a = on(4, 0.18) + i * 24;
    const busy = a > part(5, 1) + 30;
    const ms = busy ? [148, 236, 317, 402, 388, 431, 419, 440, 397, 425][i % 10] : [12, 14, 11, 13, 12, 15][i % 6];
    return { text: `icmp_seq=${i}  time=${ms} ms`, at: a, hot: busy };
  });
  return (
    <>
      <Show f={f} a={on(1) - 4} b={on(3)}>
        {([["有多快", 0.8, false, on(2)], ["忙的時候，要等多久", 0, true, part(2, 1)]] as const).map(([n, v, hot, a], i) => (
          <div key={n} style={{ position: "absolute", inset: 0, opacity: fade(f, a, a + 10) * (i === 0 ? 1 - 0.55 * fade(f, part(2, 1), part(2, 1) + 10) : 1) }}>
            <Box x={200 + i * 780} y={270} w={740} h={440} hot={hot}><T x={370} y={320} size={56} align="center" color={hot ? ORANGE : FG}>{n}</T></Box>
            {i === 0 ? <Gauge x={570} y={540} r={170} v={v} /> : (
              <Svg>
                <circle cx={1350} cy={440} r={110} fill="none" stroke={FG} strokeWidth={14} />
                <path d={`M1350 440 L${1350 + 80 * Math.sin(f / 14)} ${440 - 80 * Math.cos(f / 14)}`} stroke={ORANGE} strokeWidth={12} strokeLinecap="round" />
                <path d="M1350 330 V306 M1322 304 H1378" stroke={FG} strokeWidth={14} strokeLinecap="round" />
              </Svg>
            )}
          </div>
        ))}
        <T x={960} y={160} size={56} align="center">自己量量看</T>
      </Show>
      <Show f={f} a={on(3)} b={on(4)}>
        <Terminal
          f={f} start={on(3, 0.3)} cmd="networkQuality"
          out={[
            { text: "==== SUMMARY ====", at: nq + 60 }, { text: "Uplink capacity: 9.1 Mbps", at: nq + 66 }, { text: "Downlink capacity: 94.2 Mbps", at: nq + 72 },
            { text: "Responsiveness: Low\n  (480.000 milliseconds | 125 RPM)", at: nq + 78, hot: true }, { text: "Idle Latency:\n  21.000 milliseconds | 2857 RPM", at: nq + 86, hot: true },
          ]}
        />
        <div style={{ opacity: fade(f, nq + 78, nq + 88) }}>
          <T x={1320} y={420} size={34} color={BLUE}>塞滿的時候</T>
          <T x={1320} y={462} size={64} color={ORANGE}>480 毫秒</T>
          <T x={1320} y={590} size={34} color={BLUE}>平常</T>
          <T x={1320} y={632} size={64}>21 毫秒</T>
        </div>
        <Source>macOS 內建的指令，格式會因版本不同</Source>
      </Show>
      <Show f={f} a={on(4)} b={on(6)}>
        <Terminal f={f} start={on(4)} cmd="ping example.com" out={ping} rows={9} />
        <T x={1320} y={200} size={40} color={BLUE} opacity={1 - fade(f, on(5) - 8, on(5))}>{"「你在嗎？」\n「在！」"}</T>
        <T x={1320} y={350} size={34} color={BLUE} opacity={fade(f, on(5, 0.2), on(5, 0.28))}>平常</T>
        <T x={1320} y={392} size={64} opacity={fade(f, on(5, 0.2), on(5, 0.28))}>約 12 毫秒</T>
        <T x={1320} y={540} size={34} color={BLUE} opacity={fade(f, on(5, 0.8), on(5, 0.86))}>開始上傳之後</T>
        <T x={1320} y={582} size={64} color={ORANGE} opacity={fade(f, on(5, 0.8), on(5, 0.86))}>約 400 毫秒</T>
      </Show>
      <Show f={f} a={on(6)} b={on(8)}>
        <Curve x={200} f={f} a={on(6)} title="只多一點點" high={22} verdict="可能是別的原因" sub="例如 Wi-Fi 訊號" />
        <Curve x={1000} f={f} a={on(7)} title="一上傳就跳高好幾倍" high={215} hot verdict="很可能在排隊" sub="上傳停了就恢復" />
      </Show>
      <Show f={f} a={on(8)} b={len}>
        {([["先試這個", "在上傳的軟體裡\n限制上傳速度", "不要用滿，留一點空間", on(8)], ["再看路由器", "有沒有 SQM\n智慧佇列管理", "它會管隊伍，也會分開排", part(8, 1)]] as const).map(([a, b, c, s], i) => (
          <div key={a} style={{ opacity: fade(f, s, s + 10) }}>
            <Box x={200 + i * 780} y={210} w={740} h={530} hot={i === 1}>
              <T x={370} y={36} size={44} align="center" color={i ? ORANGE : BLUE}>{a}</T>
              <T x={370} y={140} size={64} align="center">{b}</T>
              <T x={370} y={400} size={40} align="center" color={BLUE}>{c}</T>
            </Box>
          </div>
        ))}
      </Show>
    </>
  );
};

export const Ending: React.FC = () => {
  const { f, on, part } = useChapter("end");
  const flow = simulate({ frames: 900, upload: 0, every: 8, serve: 14, split: true });
  return (
    <>
      <Show f={f} a={-10} b={on(2)}>
        <Call stuck={false} face={Math.floor(f / 9) % 2 ? "・∀・" : "・o・"} bob={6 * Math.sin(f / 7)} />
        <Uploading x={1330} y={150} share={0.62 + f / 9000} />
        <SelfView f={f} />
        <Bubble x={230} y={250} text="看得到你了！" hot f={f} a={on(1, 0.35)} b={on(2)} size={52} />
      </Show>
      <Show f={f} a={on(2)} b={on(4)}>
        <Road split shot={at(flow, f + 330)}>
          <T x={960} y={190} size={56} align="center" color={ORANGE}>視訊有自己的隊伍</T>
          <T x={560} y={700} size={46} align="center" color={BLUE} opacity={fade(f, on(3), on(3) + 10)}>路一樣寬</T>
          <T x={960} y={700} size={46} align="center" color={BLUE} opacity={fade(f, on(3, 0.35), on(3, 0.42))}>上傳還在跑</T>
          <T x={1400} y={700} size={46} align="center" color={ORANGE} opacity={fade(f, part(3, 1), part(3, 1) + 10)}>排隊的方式變了</T>
        </Road>
      </Show>
      <Show f={f} a={on(4)} b={on(5)}>
        <T x={960} y={150} size={64} align="center" color={BLUE}>不要只問：它有多快？</T>
        <T x={960} y={265} size={110} align="center" color={ORANGE} opacity={fade(f, part(4, 2), part(4, 2) + 10)}>前面排了誰？</T>
      </Show>
      <Show f={f} a={on(5)}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center" }}><Logo variant="stacked" height={210} /></div>
        <T x={960} y={450} size={136} align="center" color={FG}>塞車時，慢在<span style={{ color: ORANGE }}>排隊</span>。</T>
        <div style={{ position: "absolute", left: 0, right: 0, top: 730, textAlign: "center", opacity: fade(f, on(5) + 40, on(5) + 55) }}>
          <MonoLabel size={30}>Ask why. Pin it down. Build it.</MonoLabel>
          <T x={960} y={56} size={46} align="center">你最近好奇的「為什麼」是什麼？歡迎留言</T>
        </div>
      </Show>
    </>
  );
};
