// Chapter 4: how two sides end up with the same key, without sending it.
import React from "react";
import { COLORS } from "../../brand/tokens";
import { startOf } from "./act1";
import { Bars, BLUE, Box, fade, FG, HOME, KeyIcon, kf, Letter, ORANGE, pop, prog, Show, SITE, Source, Svg, T, Tag, useChapter, Watch, World } from "./kit";
import { clock, LAPS } from "./laps";
import { MS } from "./measured";

const MOD = 19;
// Where you stand after each jump: 1, then times `by`, going round at 19.
export const jumps = (by: number, times: number) => {
  const seq = [1];
  for (let i = 0; i < times; i++) seq.push((seq[i] * by) % MOD);
  return seq;
};

// The ring with 19 places. `p` counts jumps made so far, and may be between two.
const Ring: React.FC<{ x: number; y: number; r: number; by: number; times: number; p: number; color?: string; big?: boolean }> = ({ x, y, r, by, times, p, color = ORANGE, big = false }) => {
  const seq = jumps(by, times);
  const spot = (n: number, rr = r) => {
    const a = (n / MOD) * Math.PI * 2 - Math.PI / 2;
    return [x + rr * Math.cos(a), y + rr * Math.sin(a)];
  };
  const i = Math.min(times - 1, Math.floor(Math.max(0, p)));
  const u = times ? Math.min(1, Math.max(0, p) - i) : 0;
  const [x0, y0] = spot(seq[i] ?? 1);
  const [x1, y1] = spot(seq[Math.min(times, i + 1)] ?? 1);
  const at = u >= 1 ? seq[i + 1] : u === 0 ? seq[i] : -1;
  const pull = 1 - 0.5 * Math.sin(u * Math.PI); // jumps cut through the middle
  const [mx, my] = [x + (x0 + (x1 - x0) * u - x) * pull, y + (y0 + (y1 - y0) * u - y) * pull];
  const size = big ? 40 : 32;
  return (
    <>
      <Svg>
        <circle cx={x} cy={y} r={r} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={6} />
        {Array.from({ length: MOD }, (_, n) => {
          const [cx, cy] = spot(n);
          return <circle key={n} cx={cx} cy={cy} r={size * 0.72} fill={n === at ? color : COLORS.bg2} stroke={n === at ? color : "rgba(157,176,196,0.45)"} strokeWidth={3} />;
        })}
        {u > 0 && u < 1 && <circle cx={mx} cy={my} r={size * 0.62} fill={color} />}
      </Svg>
      {Array.from({ length: MOD }, (_, n) => {
        const [cx, cy] = spot(n);
        return <T key={n} x={cx} y={cy - size * 0.55} size={size * 0.76} mono align="center" color={n === at ? COLORS.bg : FG}>{String(n)}</T>;
      })}
    </>
  );
};

const Secret: React.FC<{ x: number; y: number; text: string; locked?: boolean; scale?: number }> = ({ x, y, text, locked = true, scale = 1 }) => (
  <div style={{ position: "absolute", left: x - 130, top: y - 70, width: 260, height: 140, boxSizing: "border-box", borderRadius: 20, backgroundColor: COLORS.bg2, border: `5px dashed ${ORANGE}`, transform: `scale(${scale})` }}>
    <T x={125} y={8} size={28} align="center" color={ORANGE}>{locked ? "秘密，不說" : "秘密"}</T>
    <T x={125} y={50} size={46} align="center">{text}</T>
  </div>
);

const Watchers: React.FC<{ y?: number; o?: number; face?: string }> = ({ y = 760, o = 1, face = "(¬_¬)" }) => (
  <div style={{ position: "absolute", inset: 0, opacity: o }}>
    <div style={{ position: "absolute", left: 890, top: y, width: 140, height: 140, borderRadius: 70, backgroundColor: "#7C93AB" }} />
    <T x={960} y={y + 38} size={36} align="center" color={COLORS.bg}>{face}</T>
    <T x={1050} y={y + 44} size={32} color={BLUE}>路上的人</T>
  </div>
);

export const Key: React.FC = () => {
  const { f, on, off, part, len } = useChapter("key");
  const at = f + startOf("key");
  const swap = prog(f, [part(4, 1) + 45, off(4)]);
  const mix = on(5);
  const cross = prog(f, [on(13) + 20, off(13) - 20]);
  const ring = on(8);
  const hop3 = kf(f, [[part(10, 1), 0], [part(10, 1) + 30, 1], [part(10, 1) + 45, 1], [part(10, 1) + 75, 2]]) + prog(f, [on(11) + 6, on(11) + 40]);
  const hop5 = 5 * fade(f, on(12, 0.35), on(12, 0.9));
  const again = on(14) + 6;
  return (
    <>
      <Show f={f} a={on(1) - 4} b={on(4)}>
        <World faces={["(・o・)", "(・ω・)"]}>
          <Letter x={960} y={530} w={130} opacity={1 - fade(f, on(2), on(2) + 10)} />
          <Watchers o={fade(f, part(1, 2), part(1, 2) + 10)} face={f > part(2, 2) && f < on(3) ? "(¬‿¬)" : "(¬_¬)"} />
          <Svg>
            <KeyIcon x={960} y={520} opacity={fade(f, part(2, 1), part(2, 1) + 8) * (1 - fade(f, on(3) - 6, on(3)))} />
            <KeyIcon x={960} y={740} s={0.8} opacity={fade(f, part(2, 2), part(2, 2) + 8) * (1 - fade(f, on(3) - 6, on(3)))} />
            <KeyIcon x={HOME} y={400} opacity={fade(f, part(3, 1), part(3, 1) + 10)} />
            <KeyIcon x={SITE} y={400} opacity={fade(f, part(3, 1), part(3, 1) + 10)} />
          </Svg>
          <T x={960} y={180} size={60} align="center" color={ORANGE} opacity={fade(f, part(2, 2), part(2, 2) + 8) * (1 - fade(f, on(3) - 6, on(3)))}>路上的人也拿到了</T>
          <T x={960} y={180} size={76} align="center" opacity={fade(f, on(3), on(3) + 8)}>鑰匙不寄，各自做</T>
        </World>
      </Show>
      <Show f={f} a={on(4)} b={on(7)}>
        <World faces={["(・ω・)", "(・ω・)"]}>
          <Secret x={HOME} y={330} text="？" scale={pop(f, on(4) + 10)} />
          <Secret x={SITE} y={330} text="？" scale={pop(f, on(4) + 20)} />
          {f < mix + 40 && (
            <>
              <Tag x={kf(swap, [[0, 480], [1, 1400]])} y={500} text="半成品 A" opacity={fade(f, part(4, 1), part(4, 1) + 10)} />
              <Tag x={kf(swap, [[0, 1440], [1, 520]])} y={580} text="半成品 B" opacity={fade(f, part(4, 1), part(4, 1) + 10)} />
            </>
          )}
          <T x={960} y={200} size={54} align="center" opacity={fade(f, mix, mix + 10) * (1 - fade(f, on(6) - 8, on(6)))}>對方的半成品 ＋ 自己的秘密</T>
          <Svg>
            <KeyIcon x={HOME + 260} y={400} s={1.2 * pop(f, part(5, 1))} opacity={f >= part(5, 1) ? 1 : 0} />
            <KeyIcon x={SITE - 260} y={400} s={1.2 * pop(f, part(5, 1))} opacity={f >= part(5, 1) ? 1 : 0} />
          </Svg>
          <div style={{ opacity: fade(f, on(6), on(6) + 10) }}>
            <Watchers face={f > part(6, 1) ? "(；_；)" : "(¬_¬)"} />
            <Tag x={860} y={690} text="A" size={32} /><Tag x={960} y={690} text="B" size={32} />
            <T x={960} y={200} size={54} align="center" color={ORANGE} opacity={fade(f, part(6, 1), part(6, 1) + 10)}>少了秘密，做不出鑰匙</T>
          </div>
        </World>
      </Show>
      <Show f={f} a={on(7)} b={ring}>
        <T x={960} y={300} size={92} align="center">親手做一次</T>
        <T x={960} y={470} size={50} align="center" color={BLUE}>只需要乘法和減法</T>
      </Show>
      <Show f={f} a={ring} b={on(12)}>
        <Ring x={620} y={490} r={310} by={3} times={3} p={hop3} big />
        <T x={620} y={452} size={46} align="center" color={BLUE}>19 格</T>
        <div style={{ opacity: fade(f, on(9), on(9) + 10) }}>
          <T x={1100} y={170} size={40} color={BLUE}>規則</T>
          <T x={1100} y={220} size={60}>從 1 開始，每次乘以 3</T>
        </div>
        <T x={1100} y={340} size={44} color={ORANGE} opacity={fade(f, on(10), on(10) + 10)}>你的電腦：偷偷跳 3 次</T>
        {["1 × 3 = 3", "3 × 3 = 9", "9 × 3 = 27"].map((s, i) => <T key={s} x={1100} y={420 + i * 84} size={56} mono opacity={fade(f, part(10, 1) + 10 + i * 45, part(10, 1) + 18 + i * 45)}>{s}</T>)}
        <T x={1100} y={690} size={56} mono color={ORANGE} opacity={fade(f, on(11) + 30, on(11) + 40)}>27 − 19 = 8</T>
      </Show>
      <Show f={f} a={on(12)} b={on(16)}>
        {f < on(14) ? (
          <>
            <Ring x={440} y={500} r={230} by={3} times={3} p={3} />
            <Ring x={1480} y={500} r={230} by={3} times={5} p={hop5} color={BLUE} />
          </>
        ) : (
          <>
            <Ring x={440} y={500} r={230} by={15} times={3} p={3 * fade(f, part(14, 2) - 30, off(14) - 10)} />
            <Ring x={1480} y={500} r={230} by={8} times={5} p={5 * fade(f, on(15) + 10, on(15, 0.75))} color={BLUE} />
          </>
        )}
        <T x={440} y={136} size={42} align="center" color={ORANGE}>你的電腦</T>
        <T x={1480} y={136} size={42} align="center">網站</T>
        <T x={440} y={448} size={44} align="center">{f < on(14) ? "每次 × 3" : "每次 × 15"}</T>
        <T x={1480} y={448} size={44} align="center">{f < on(14) ? "每次 × 3" : "每次 × 8"}</T>
        <T x={440} y={506} size={40} align="center" color={ORANGE}>跳 3 次</T>
        <T x={1480} y={506} size={40} align="center" color={BLUE}>跳 5 次</T>
        {f >= on(13) && f < on(14) + 20 && (
          <>
            <Tag x={kf(cross, [[0, 780], [1, 1130]])} y={400} text="8" mono hot size={64} />
            <Tag x={kf(cross, [[0, 1140], [1, 790]])} y={560} text="15" mono size={64} />
            <T x={960} y={650} size={38} align="center" color={BLUE}>半成品，可以被看到</T>
          </>
        )}
        {f >= again && (
          <>
            <T x={960} y={330} size={40} align="center" color={BLUE} opacity={fade(f, on(15, 0.75), on(15, 0.8))}>兩邊都停在</T>
            <T x={840} y={400} size={120} mono align="center" color={ORANGE} opacity={fade(f, off(14) - 10, off(14))}>12</T>
            <T x={1080} y={400} size={120} mono align="center" color={BLUE} opacity={fade(f, on(15, 0.75), on(15, 0.8))}>12</T>
            <Svg><KeyIcon x={960} y={640} s={1.5 * pop(f, on(15, 0.85))} opacity={f >= on(15, 0.85) ? 1 : 0} /></Svg>
          </>
        )}
      </Show>
      <Show f={f} a={on(16)} b={on(17)}>
        <T x={960} y={160} size={56} align="center">兩邊都把 3 乘了 15 次</T>
        {([[3, 5, "你的電腦", HOME + 260, ORANGE, "跳 3 次，每次裡面有 5 個"], [5, 3, "網站", SITE - 260, BLUE, "跳 5 次，每次裡面有 3 個"]] as const).map(([rows, cols, name, x, c, note], k) => (
          <React.Fragment key={name}>
            <T x={x} y={270} size={42} align="center" color={c}>{name}</T>
            {Array.from({ length: rows * cols }, (_, i) => {
              const [r, q] = [Math.floor(i / cols), i % cols];
              const o = fade(f, part(16, 1) + i * 5, part(16, 1) + i * 5 + 6);
              return (
                <div key={i} style={{ position: "absolute", left: x + (q - (cols - 1) / 2) * 82 - 34, top: 350 + (r + (5 - rows) / 2) * 74, width: 68, height: 60, borderRadius: 12, backgroundColor: c, opacity: o, color: COLORS.bg, textAlign: "center", fontFamily: "'JetBrains Mono','Noto Sans TC'", fontWeight: 700, fontSize: 34, lineHeight: "60px" }}>×3</div>
              );
            })}
            <T x={x} y={740} size={36} align="center" color={BLUE} opacity={fade(f, part(16, 1) + 60 + k * 10, part(16, 1) + 70 + k * 10)}>{note}</T>
          </React.Fragment>
        ))}
        <T x={960} y={480} size={64} mono align="center" opacity={fade(f, part(16, 2), part(16, 2) + 10)}>15 = 15</T>
      </Show>
      <Show f={f} a={on(17)} b={on(18)}>
        <Watchers y={230} face={f > part(17, 1) + 50 ? "(・﹏・)" : "(¬_¬)"} />
        <Tag x={800} y={500} text="8" mono hot size={76} /><Tag x={1120} y={500} text="15" mono size={76} />
        <T x={960} y={600} size={42} align="center" color={BLUE} opacity={1 - fade(f, part(17, 1), part(17, 1) + 8)}>各跳了幾次？不知道</T>
        <T x={960} y={452} size={64} mono align="center" opacity={fade(f, part(17, 1), part(17, 1) + 8)}>×</T>
        <T x={960} y={620} size={72} mono align="center" opacity={fade(f, on(17, 0.72), on(17, 0.78))}>停在 6，不是 12</T>
      </Show>
      <Show f={f} a={on(18)} b={on(19)}>
        <T x={960} y={190} size={50} align="center" color={BLUE}>這裡的圈</T>
        <T x={960} y={255} size={96} mono align="center">19 格</T>
        <div style={{ opacity: fade(f, part(18, 1), part(18, 1) + 10) }}>
          <T x={960} y={440} size={50} align="center" color={ORANGE}>真的在用的圈，格數有 76 位數那麼長</T>
          <div style={{ position: "absolute", left: 230, width: 1460, top: 545, textAlign: "center", fontFamily: "'JetBrains Mono'", fontWeight: 700, fontSize: 62, lineHeight: 1.4, color: ORANGE, wordBreak: "break-all" }}>{"7".padEnd(76, "0").slice(0, Math.round(76 * prog(f, [part(18, 1) + 6, part(18, 2)])))}</div>
        </div>
        <Source>X25519，約 2 的 252 次方。只列出位數，不是準確的數字</Source>
      </Show>
      <Show f={f} a={on(19)} b={on(22)}>
        <World faces={["(・o・)", f > on(21) ? "(¬‿¬)" : "(・ω・)"]} labels={["你的電腦", f > on(21) ? "假網站也做得到" : "網站"]}>
          <T x={960} y={180} size={64} align="center" opacity={1 - fade(f, on(20) - 8, on(20))}>你真的是 page.test？</T>
          {f >= on(20) && (
            <div style={{ position: "absolute", left: kf(f, [[on(20), 1110], [part(20, 2), 730]]), top: 210, transform: `scale(${pop(f, on(20) + 6)})` }}>
              <Box x={0} y={0} w={460} h={290} hot fill={FG}>
                <T x={34} y={24} size={34} color="#B04900">憑證</T>
                <T x={34} y={84} size={42} mono color={COLORS.bg}>{f > on(21, 0.4) ? "pagge.test" : "page.test"}</T>
                <T x={34} y={170} size={32} color="#5A6473">有人擔保這個名字</T>
                <div style={{ position: "absolute", right: 30, top: 24, width: 84, height: 84, borderRadius: 42, border: "6px solid #B04900", boxSizing: "border-box", textAlign: "center", lineHeight: "72px", color: "#B04900", fontWeight: 700, fontSize: 40 }}>✓</div>
              </Box>
            </div>
          )}
          <T x={960} y={700} size={50} align="center" color={ORANGE} opacity={fade(f, on(21), on(21) + 10)}>證明名字，不證明是好人</T>
        </World>
      </Show>
      <Show f={f} a={on(22)} b={on(23)}>
        <World>
          <Watch ms={clock(LAPS.key, at)} />
          <T x={960} y={180} size={54} align="center" opacity={fade(f, on(22) + 6, on(22) + 16)}>又一趟來回</T>
        </World>
      </Show>
      <Show f={f} a={on(23)} b={on(24)}>
        <Bars f={f} max={300} y={300} rows={[{ name: "不加密", v: MS.http, at: on(23) }, { name: "加密", v: MS.base, at: on(23, 0.4), hot: true }]} />
        <T x={960} y={680} size={54} align="center" color={ORANGE} opacity={fade(f, part(23, 1), part(23, 1) + 10)}>安全的代價：大約一趟來回</T>
        <Source>整個過程，單位毫秒。60 KB 的網頁</Source>
      </Show>
      <Show f={f} a={on(24)} b={len}>
        {([["這支影片量的", ["確認", "做鑰匙"], on(24)], ["HTTP/3", ["確認＋做鑰匙"], part(24, 1)]] as const).map(([name, steps, s], i) => (
          <div key={name} style={{ position: "absolute", inset: 0, opacity: fade(f, s, s + 10) }}>
            <T x={560} y={336 + i * 190} size={46} align="right">{name}</T>
            {steps.map((t, k) => (
              <div key={t} style={{ position: "absolute", left: 610 + k * 460, top: 310 + i * 190, width: 440, height: 120, borderRadius: 18, backgroundColor: i ? ORANGE : BLUE, color: COLORS.bg, fontFamily: "'Noto Sans TC'", fontWeight: 700, fontSize: 46, textAlign: "center", lineHeight: "120px" }}>{t}</div>
            ))}
          </div>
        ))}
        <T x={960} y={710} size={42} align="center" color={BLUE} opacity={fade(f, part(24, 2), part(24, 2) + 8)}>這次沒有量 HTTP/3</T>
      </Show>
    </>
  );
};
