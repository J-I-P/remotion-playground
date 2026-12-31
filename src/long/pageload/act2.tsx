// Chapter 2, the numbered doors, and chapter 3, making sure both sides are there.
import React from "react";
import { COLORS } from "../../brand/tokens";
import { Carried, startOf } from "./act1";
import { BLUE, Box, Bubble, fade, FG, HOME, kf, Lane, Letter, Machine, ORANGE, pop, prog, ROAD_Y, Show, Source, Svg, T, useChapter, Watch, Word, World } from "./kit";
import { clock, LAPS } from "./laps";

// A door with its number. `open` swings it, `peek` slides the little window.
const Door: React.FC<{ x: number; y: number; n: string; s?: number; open?: number; name?: string; hot?: boolean; face?: string; peek?: number }> = ({ x, y, n, s = 1, open = 0, name, hot = false, face = "(・ω・)", peek = 0 }) => (
  <div style={{ position: "absolute", left: x - 90 * s, top: y - 270 * s, width: 180, height: 270, transform: `scale(${s})`, transformOrigin: "0 0" }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: "18px 18px 0 0", backgroundColor: "#0A1522", border: `6px solid ${hot ? ORANGE : BLUE}`, boxSizing: "border-box", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 30, right: 0, top: 110, textAlign: "center", color: FG, fontWeight: 700, fontSize: 30, whiteSpace: "nowrap", fontFamily: "'Noto Sans JP'", opacity: open }}>{face}</div>
      <div style={{ position: "absolute", inset: 0, transformOrigin: "0 50%", transform: `scaleX(${1 - 0.82 * open})`, backgroundColor: hot ? ORANGE : COLORS.surface }}>
        <T x={84} y={30} opacity={1 - open} size={n.length > 3 ? 50 : 58} mono align="center" color={hot ? COLORS.bg : FG}>{n}</T>
        <div style={{ position: "absolute", left: 24, right: 24, top: 126, height: 54 * peek, borderRadius: 8, backgroundColor: "#0A1522", overflow: "hidden", textAlign: "center", color: FG, fontWeight: 700, fontSize: 28, lineHeight: "54px", fontFamily: "'Noto Sans JP'" }}>(・﹏・)</div>
        <div style={{ position: "absolute", right: 18, top: 196, width: 18, height: 18, borderRadius: 9, backgroundColor: hot ? COLORS.bg : BLUE }} />
      </div>
    </div>
    {name && <T x={90} y={280} size={34} align="center" color={hot ? ORANGE : FG}>{name}</T>}
  </div>
);

export const Port: React.FC = () => {
  const { f, on, part, len } = useChapter("port");
  const at = f + startOf("port");
  const doors = part(1, 1);
  const [open, shut] = [LAPS.open, LAPS.shut];
  const half = (l: typeof open) => (l.a + l.b) / 2;
  const opened = fade(at, half(open) - 6, half(open) + 6);
  const peek = fade(at, half(shut) - 6, half(shut) + 6);
  const knock = f >= on(7);
  const wait = on(9);
  return (
    <>
      <Show f={f} a={on(1) - 4} b={on(4)}>
        <Box x={420} y={300} w={1080} h={480} r={22} fill="rgba(22,40,59,0.7)">
          <T x={540} y={24} size={42} mono align="center" color={ORANGE}>203.0.113.10</T>
        </Box>
        {[["網站", "443"], ["收信", "993"], ["檔案", "22"]].map(([name, n], i) => (
          <div key={name} style={{ position: "absolute", inset: 0, opacity: fade(f, doors + 30 + i * 14, doors + 40 + i * 14) }}>
            <Door x={640 + i * 320} y={715} n={f >= on(3) + 10 ? n : ""} name={name} hot={f > on(3, 0.35) && i === 0} />
          </div>
        ))}
        <Letter x={200} y={560 + 6 * Math.sin(f / 8)} w={150} text="交給誰？" opacity={fade(f, part(2, 1), part(2, 1) + 8)} />
        <T x={960} y={165} size={52} align="center" opacity={fade(f, on(2), on(2) + 10) * (1 - fade(f, on(3) - 8, on(3)))}>同一個地址</T>
        <Word f={f} at={part(3, 1)} word="連接埠" means="英文是 port，門的號碼" y={136} />
      </Show>
      <Show f={f} a={on(4)} b={on(5)}>
        <Box x={260} y={240} w={1400} h={130} r={65}>
          <T x={60} y={30} size={52} mono>https://page.test</T>
          <T x={596} y={30} size={52} mono color={ORANGE} opacity={fade(f, on(4, 0.35), on(4, 0.45))}>:443</T>
        </Box>
        <T x={960} y={390} size={36} align="center" color={BLUE} opacity={fade(f, on(4, 0.35), on(4, 0.45))}>瀏覽器自己補上的</T>
        <Door x={960} y={800} n="443" s={1.15} hot={f > part(4, 1) + 40} open={0} />
      </Show>
      <Show f={f} a={on(5)} b={wait}>
        <Lane x2={1360} />
        <Machine x={HOME} y={ROAD_Y} label="你的電腦" face="(・o・)" hot />
        <Door x={1530} y={ROAD_Y + 14} n="443" hot={!knock} open={opened} name="有人" />
        <Door x={1760} y={ROAD_Y + 14} n="3000" hot={knock} peek={peek} name="沒人" />
        <T x={960} y={170} size={92} mono align="center" color={ORANGE} opacity={fade(f, on(6), on(6) + 8)}>{`${Math.round(knock ? clock(shut, at) : clock(open, at))} 毫秒`}</T>
        {at >= half(open) && !knock && <Bubble x={1450} y={236} text="在！" hot f={at} a={half(open)} b={open.b + 10} />}
        {knock && f < on(8) && <Bubble x={1860} y={236} right text="這裡沒有人" f={at} a={half(shut)} b={on(8) + startOf("port")} />}
        <T x={700} y={760} size={46} align="center" color={BLUE} opacity={fade(at, open.b, open.b + 10)}>443：連上，41 毫秒</T>
        <T x={1220} y={760} size={46} align="center" color={ORANGE} opacity={fade(at, shut.b, shut.b + 10)}>3000：沒有人，41 毫秒</T>
        <Source>各敲 15 次，取中間的數字</Source>
      </Show>
      <Show f={f} a={wait} b={on(10)}>
        <Lane x2={1360} />
        <Machine x={HOME} y={ROAD_Y} label="你的電腦" face="(・﹏・)" hot />
        <Door x={1620} y={ROAD_Y + 14} n="？" name="完全不回答" />
        <Letter x={kf(f, [[wait, 480], [wait + 50, 1400]])} y={540} text="有人嗎？" />
        <T x={960} y={190} size={80} align="center" color={ORANGE} opacity={fade(f, part(9, 1), part(9, 1) + 8)}>{`一直等${"．".repeat(1 + (Math.floor(f / 12) % 3))}`}</T>
      </Show>
      <Show f={f} a={on(10)} b={on(11)}>
        {[["馬上說連不上", "有回答：這裡沒有人", on(10)], ["轉很久才說連不上", "沒有回答，等到放棄", part(10, 1)]].map(([a, b, s], i) => (
          <div key={a} style={{ position: "absolute", inset: 0, opacity: fade(f, Number(s), Number(s) + 10) }}>
            <Box x={200 + i * 780} y={230} w={740} h={480} hot={i === 1}>
              <T x={370} y={50} size={58} align="center" color={i ? ORANGE : FG}>{a}</T>
              <T x={370} y={390} size={40} align="center" color={BLUE}>{b}</T>
            </Box>
            <Svg>
              {i === 0 ? (
                <path d="M500 420 L640 560 M640 420 L500 560" stroke={FG} strokeWidth={24} strokeLinecap="round" />
              ) : (
                <g transform={`translate(1350 490) rotate(${f * 6})`}>
                  <circle r={74} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={20} />
                  <path d="M0 -74 A74 74 0 0 1 74 0" fill="none" stroke={ORANGE} strokeWidth={20} strokeLinecap="round" />
                </g>
              )}
            </Svg>
          </div>
        ))}
      </Show>
      <Show f={f} a={on(11)} b={len}>
        <div style={{ position: "absolute", inset: 0, transformOrigin: "960px 460px", transform: `scale(${pop(f, on(11))})` }}>
          <Letter x={960} y={440} w={560} />
          <T x={960} y={680} size={50} mono align="center" color={ORANGE} opacity={fade(f, part(11, 1), part(11, 1) + 8)}>203.0.113.10 : 443</T>
          <T x={960} y={760} size={40} align="center" color={BLUE} opacity={fade(f, part(11, 1) + 20, part(11, 1) + 30)}>地址和門號，寫在同一個信封上</T>
        </div>
      </Show>
    </>
  );
};

// ------------------------------------------------------------ 3. three letters
const THREE = ["在嗎？", "在，你聽得到嗎？", "聽得到，開始吧"];
export const Tcp: React.FC = () => {
  const { f, on, off, part, len } = useChapter("tcp");
  const at = f + startOf("tcp");
  const third = prog(f, [part(5, 1), off(5)]);
  const old = on(8);
  const ghost = prog(f, [part(8, 1) - 20, off(8)]);
  return (
    <>
      <Show f={f} a={on(1) - 4} b={on(3)}>
        <World faces={["(・o・)", "(・ω・)"]}>
          <Letter x={kf(f, [[on(2) + 6, 520], [part(2, 1), 960]])} y={540 + 240 * prog(f, [part(2, 1), part(2, 1) + 26])} turn={120 * prog(f, [part(2, 1), part(2, 1) + 26])} opacity={fade(f, on(2), on(2) + 8) * (1 - fade(f, part(2, 1) + 14, part(2, 1) + 28))} />
          <T x={960} y={190} size={66} align="center" color={ORANGE} opacity={fade(f, part(1, 1), part(1, 1) + 8) * (1 - fade(f, on(2) - 8, on(2)))}>還不行</T>
          <T x={960} y={190} size={54} align="center" opacity={fade(f, part(2, 1), part(2, 1) + 10)}>信可能不會到，先確認</T>
        </World>
      </Show>
      <Show f={f} a={on(3)} b={on(6)}>
        <World faces={["(・o・)", f > on(4) ? "(・ω・)" : "(－ω－)"]}>
          <Carried l={LAPS.tcp} f={at} out="1　在嗎？" back="2　在，你聽得到嗎？" />
          {f >= part(5, 1) - 4 && <Letter x={600 + 700 * third} y={540} text="3　聽得到，開始吧" />}
          <Watch ms={clock(LAPS.tcp, at)} />
        </World>
      </Show>
      <Show f={f} a={on(6)} b={on(8)}>
        {THREE.map((s, i) => {
          const gone = i === 2 ? fade(f, on(7), on(7) + 12) : 0;
          return (
            <div key={s} style={{ position: "absolute", inset: 0, opacity: 1 - 0.8 * gone }}>
              <Svg>
                <path d={i === 1 ? `M1400 ${440 + i * 130} H520 M548 ${418 + i * 130} L516 ${440 + i * 130} L548 ${462 + i * 130}` : `M520 ${440 + i * 130} H1400 M1372 ${418 + i * 130} L1404 ${440 + i * 130} L1372 ${462 + i * 130}`} fill="none" stroke={i === 1 ? ORANGE : FG} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
              <T x={960} y={376 + i * 130} size={42} align="center" color={i === 1 ? ORANGE : FG}>{`${i + 1}　${s}`}</T>
            </div>
          );
        })}
        <T x={400} y={530} size={44} align="center" color={ORANGE}>你的電腦</T>
        <T x={1530} y={530} size={44} align="center">網站</T>
        <Word f={f} at={on(6, 0.12)} until={on(7)} word="三次握手" means="確認兩邊都在" y={150} />
        <T x={960} y={190} size={84} align="center" opacity={fade(f, on(7), on(7) + 10)}>兩次不夠嗎？</T>
        <T x={960} y={770} size={42} align="center" color={BLUE} opacity={fade(f, part(6, 1) + 50, part(6, 1) + 60) * (1 - fade(f, on(7) - 8, on(7)))}>先確認、再送東西的規則：TCP</T>
      </Show>
      <Show f={f} a={old} b={on(12)}>
        <World faces={[f > on(11) ? "(・o・)" : "(・ω・)", f < on(9) ? "(－ω－)" : f < on(10) ? "(・ω・)" : f < on(11, 0.8) ? "(・﹏・)" : "(・∀・)"]}>
          {f < on(9, 0.4) && <Letter x={660 + 600 * ghost} y={545 + 14 * Math.sin(f / 10)} color="#8C97A3" turn={8 * Math.sin(f / 13)} text="很久以前的「在嗎？」" />}
          <Bubble x={1760} y={330} right text="在！" f={f} a={part(9, 1)} b={on(10)} />
          <Bubble x={1760} y={330} right text="人呢……" f={f} a={on(10) + 10} b={on(11, 0.7)} />
          <T x={960} y={180} size={54} align="center" opacity={fade(f, old + 8, old + 18) * (1 - fade(f, on(10) - 8, on(10)))}>一封遲到的舊信</T>
          <T x={960} y={180} size={54} align="center" color={ORANGE} opacity={fade(f, on(10), on(10) + 10) * (1 - fade(f, on(11) - 8, on(11)))}>兩次就算數：一直等一個不會來的人</T>
          <T x={960} y={180} size={54} align="center" opacity={fade(f, on(11), on(11) + 10)}>有第三次，才能說不是</T>
          {f >= part(11, 1) && <Letter x={kf(f, [[part(11, 1), 660], [part(11, 1) + 45, 1270]])} y={540} color={ORANGE} text="不是現在要的，取消" />}
        </World>
      </Show>
      <Show f={f} a={on(12)} b={len}>
        <World faces={["(・ω・)", "(・ω・)"]}>
          {[0, 1].map((i) => <Letter key={i} x={kf(f, [[on(12) + 10 + i * 16, 560], [part(12, 2) + i * 16, i ? 1190 : 1400]])} y={540} color={i ? ORANGE : FG} text={i ? "後面的東西" : "3"} opacity={fade(f, on(12) + 8 + i * 16, on(12) + 16 + i * 16)} />)}
          <T x={960} y={180} size={54} align="center" opacity={fade(f, part(12, 2), part(12, 2) + 8) * (1 - fade(f, on(13) - 8, on(13)))}>握手三次，只多等一趟來回</T>
          <T x={960} y={170} size={72} align="center" color={ORANGE} opacity={fade(f, part(13, 1), part(13, 1) + 8)}>網頁：一個字都還沒要</T>
          <Watch ms={83} />
        </World>
      </Show>
    </>
  );
};
