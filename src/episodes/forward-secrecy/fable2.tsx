// EP01 fable in watercolor collage: scene 1 (hook), scene 2 (2A–2E) and the
// two collage ending shots. Shot ids and timings follow the storyboard doc.
import { AbsoluteFill, Img } from "remotion";
import { BrandBackground } from "../../brand/BrandBackground";
import { COLORS, FONTS } from "../../brand/tokens";
import {
  Beam, BG, Chapter, Chip, Divider, Dust, fadeIn, G, Glow, Mark, Panel, Phase, pop, Rain, Ripple, S, Scene, Sprite, Tag,
} from "./collage";
import type { Shot } from "./types";
import { lerp, MonoLabel, ramp, useSec } from "./ui";

const CANDLE = { x: 1800, y: 650 };
const CellarLight = () => (
  <>
    <Glow x={CANDLE.x} y={CANDLE.y} r={900} o={0.4} />
    <Dust />
  </>
);
const bob = (t: number, a = 4, s = 2.2) => Math.sin(t * s) * a;

// Drawer-wall labels: grid over the cellar cabinet (x 640–1840, y 140–740).
const DrawerLabels: React.FC<{ text: string; at: number; step?: number; cols?: number; rows?: number }> = ({
  text,
  at,
  step = 0.08,
  cols = 7,
  rows = 6,
}) => {
  const t = useSec();
  return (
    <>
      {Array.from({ length: cols * rows }).map((_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const k = pop(t, at + i * step);
        return <Tag key={i} x={700 + c * 168} y={190 + r * 95} text={text} size={22} o={Math.min(1, k)} r={(i % 3) - 1} />;
      })}
    </>
  );
};

// ---------------------------------------------------------------------------
// 第 1 場：開場鉤子
// ---------------------------------------------------------------------------
const F1_1 = () => {
  const t = useSec();
  return (
    <Scene bg={BG.bay} dur={6} z={[1, 1.03]} at={[880, 250]}>
      <Beam cx={880} cy={240} period={5} />
      <Glow x={880} y={240} r={260} color="255,220,150" o={0.6} />
      <AbsoluteFill style={{ background: "#000", opacity: 1 - ramp(t, 0, 1.8) }} />
    </Scene>
  );
};

const F1_2 = () => {
  const t = useSec();
  const x = lerp(250, 1250, ramp(t, 0, 8, (n) => n));
  return (
    <Scene bg={BG.bay} dur={8} z={[1, 1.35]} at={[880, 300]}>
      <Sprite n="rowboat" x={x} y={930 + bob(t, 6, 1.6)} h={130} f={G.night} shadow={false} />
      <Sprite n="keybox" x={x + 10} y={880 + bob(t, 6, 1.6)} h={70} f={G.night} shadow={false} />
      <Beam cx={880} cy={240} period={6} o={0.35} />
      <Glow x={880} y={240} r={260} color="255,220,150" o={0.6} />
    </Scene>
  );
};

const F1_3 = () => {
  const t = useSec();
  const fly = ramp(t, 4.5, 6.8);
  return (
    <Scene bg={BG.cellar} dur={8} z={[1, 1.08]} at={[760, 700]}>
      <Sprite n="box" x={1130} y={880} h={170} />
      <Sprite n="raven-writing" x={680} y={905 + bob(t)} h={470} r={Math.sin(t * 9) * 1.2 * (t < 4.4 ? 1 : 0)} />
      <Sprite n="parchment" x={lerp(900, 1250, fly)} y={lerp(860, 330, fly)} h={lerp(110, 50, fly)} r={fly * 200} o={t < 4.5 ? 0 : 1 - ramp(t, 6.6, 6.9)} shadow={false} />
      <CellarLight />
    </Scene>
  );
};

const F1_4 = () => {
  const t = useSec();
  return (
    <>
      <Phase from={0} to={3.4} fade={0}>
        <Scene bg={BG.cellar} dur={3.4} z={[1.15, 1.2]} at={[300, 700]}>
          <Sprite n="xy-kid-peek" x={lerp(200, 330, ramp(t, 0.2, 1.4))} y={790} h={300} shadow={false} />
          <CellarLight />
        </Scene>
      </Phase>
      <Phase from={3.2} to={8} fade={0.3}>
        <Scene bg={BG.cellar} dur={4.8} z={[1.05, 1.3]} at={[1240, 450]} pan={[0, 120, 0, -20]}>
          <DrawerLabels text="老秤" at={0.3} step={0.05} />
          <CellarLight />
        </Scene>
      </Phase>
      <Mark x={1500} y={160} text="?" at={1.6} />
    </>
  );
};

const F1_5 = () => {
  const t = useSec();
  const glint = Math.max(0, 1 - Math.abs(t - 2.2) * 2.2);
  return (
    <Scene bg={BG.cellar} dur={6} z={[1.25, 1.35]} at={[960, 600]}>
      <Sprite n="raven-front" x={960} y={1200} h={950} shadow={false} r={Math.sin(t * 1.3) * 1.5} />
      <div
        style={{
          position: "absolute", left: 1090, top: 600, width: 160, height: 160, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,240,200,0.95) 0, rgba(255,200,120,0) 70%)",
          opacity: glint, transform: `scale(${0.6 + glint})`,
        }}
      />
      <CellarLight />
    </Scene>
  );
};

const F1_6 = () => {
  const t = useSec();
  const k = ramp(t, 0.1, 0.8);
  return (
    <AbsoluteFill>
      <BrandBackground />
      <Beam cx={-200} cy={540} period={4} o={0.25} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: k }}>
        <div style={{ fontFamily: FONTS.display, fontWeight: 700, fontSize: 120, color: COLORS.fg }}>燈塔上的抄寫員</div>
        <MonoLabel size={28} style={{ marginTop: 30 }}>
          Ask why. Pin it down. Build it.
        </MonoLabel>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 2A 老秤的鐵鑰
// ---------------------------------------------------------------------------
const F2_1 = () => {
  const t = useSec();
  const flags: [number, number, string, number][] = [
    [300, 420, "東岸・老秤", 2],
    [1720, 470, "西岸", 2.6],
    [880, 90, "燈塔", 3.2],
    [1520, 120, "北島", 3.8],
  ];
  return (
    <Scene bg={BG.bay} dur={8} z={[1.25, 1]} at={[960, 300]} grade="brightness(1.15) saturate(1.05)">
      <Glow x={880} y={240} r={260} color="255,220,150" o={0.6} />
      {flags.map(([x, y, s, at]) => (
        <Tag key={s} x={x} y={y} text={s} size={34} o={Math.min(1, pop(t, at))} />
      ))}
      <Chapter text="二、老秤的鐵鑰" hold={6} />
    </Scene>
  );
};

const F2_2 = () => {
  const t = useSec();
  const lift = ramp(t, 2, 3);
  return (
    <Scene bg={BG.east} dur={10} z={[1, 1.06]} at={[960, 700]}>
      <Sprite n="hm-tea" x={560} y={1040} h={400} r={Math.sin(t * 1.5) * 1.5} />
      <Sprite n="lc-key" x={1260} y={1060 - lift * 20} h={540} />
      <Mark x={1080} y={360} text="✦" at={3} size={70} />
      <Glow x={900} y={320} r={800} o={0.25} />
    </Scene>
  );
};

const F2_3 = () => {
  const t = useSec();
  const n = Math.min(24, Math.floor(Math.pow(2, t * 1.1)));
  return (
    <Scene bg={BG.east} dur={10} z={[1.05, 1]} at={[960, 800]}>
      {Array.from({ length: n }).map((_, i) => (
        <Sprite key={i} n="padlock-open" x={260 + (i % 12) * 125} y={820 + Math.floor(i / 12) * 110} h={100} o={Math.min(1, pop(t, Math.log2(i + 1) / 1.1))} shadow={false} />
      ))}
      {[0, 1, 2].map((i) => (
        <Sprite key={i} n="ow-walk" x={lerp(2150, -250, ramp(t, 4 + i * 1.1, 9 + i * 0.6, (k) => k))} y={1075} h={360} f={G.lamp} />
      ))}
      <Chip text="×1,000" at={2.5} y={120} />
    </Scene>
  );
};

const F2_4 = () => {
  const t = useSec();
  const k = pop(t, 1.2);
  return (
    <Scene bg={BG.east} dur={6} z={[1.9, 2]} at={[1000, 600]} grade="blur(6px) brightness(0.8)">
      <Sprite n="ow-lock" x={960} y={760} h={430} extra={`scale(${t < 1.2 ? 1 : 0.97 + 0.03 * k})`} />
      <Img src={S("key-iron")} style={{ position: "absolute", left: 1090, top: 360, height: 160, opacity: 0.45 * fadeIn(t, 2), filter: "brightness(0)" }} />
      <Mark x={1150} y={470} text="喀" at={1.2} size={60} />
    </Scene>
  );
};

const F2_5 = () => (
  <>
    <Phase from={0} to={4.2} fade={0.2}>
      <Scene bg={BG.east} dur={4} z={[1.6, 1.7]} at={[960, 640]} grade="blur(5px) brightness(0.8)">
        <Sprite n="ow-copper" x={960} y={780} h={460} />
      </Scene>
    </Phase>
    <Phase from={4} to={8.2}>
      <BoatAcross />
    </Phase>
    <Phase from={8} to={12} fade={0.25}>
      <OpenBox />
    </Phase>
  </>
);
const BoatAcross = () => {
  const t = useSec();
  const x = lerp(200, 1750, ramp(t, 0, 4.2, (k) => k));
  const flash = Math.max(0, 1 - Math.abs(x - 1200) / 160);
  return (
    <Scene bg={BG.sea} dur={4.2} z={[1, 1.02]}>
      <Sprite n="rowboat" x={x} y={880 + bob(t, 6, 2)} h={170} f={G.dusk} shadow={false} />
      <Sprite n="keybox" x={x + 10} y={820 + bob(t, 6, 2)} h={90} f={G.dusk} shadow={false} />
      <Beam cx={1200} cy={370} period={4} o={0.3} />
      <AbsoluteFill style={{ background: "rgba(255,235,190,1)", opacity: flash * 0.25, mixBlendMode: "screen" }} />
    </Scene>
  );
};
const OpenBox = () => {
  const t = useSec();
  const k = pop(t, 1.5);
  return (
    <Scene bg={BG.east} dur={4} z={[1, 1.04]}>
      <Sprite n="lc-openbox" x={900} y={1050} h={520} />
      <Sprite n="key-copper" x={1240} y={lerp(640, 520, ramp(t, 1.5, 2.2))} h={150 * k} shadow={false} />
      <Glow x={1240} y={460} r={300} o={0.35 * k} color="255,190,110" />
    </Scene>
  );
};

const Counter: React.FC<{ to: number; from?: number; at: number; dur: number }> = ({ to, from = 1, at, dur }) => {
  const t = useSec();
  const v = Math.round(lerp(from, to, ramp(t, at, at + dur, (k) => k * k)));
  return (
    <div
      style={{
        position: "absolute", right: 80, top: 70, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 64,
        color: COLORS.accent, textShadow: "0 3px 12px rgba(0,0,0,0.8)", opacity: fadeIn(t, at - 0.3),
      }}
    >
      {v >= to ? `${to.toLocaleString()}+` : v.toLocaleString()}
    </div>
  );
};

const F2_6 = () => {
  const t = useSec();
  return (
    <Scene bg={BG.cellar} dur={8} z={[1, 1.06]} at={[1100, 500]}>
      <Tag x={1180} y={380} text="老秤" size={28} />
      {Array.from({ length: 7 }).map((_, i) => {
        const k = ramp(t, 0.8 + i * 0.8, 1.6 + i * 0.8);
        return (
          <Sprite key={i} n="parchment" x={lerp(860, 1180, k)} y={lerp(860, 430, k)} h={lerp(100, 30, k)} r={k * 180} o={k > 0 && k < 1 ? 1 : 0} shadow={false} />
        );
      })}
      <Sprite n="rv-drawer" x={1000} y={905 + bob(t)} h={430} />
      <Counter to={3000} at={1} dur={6} />
      <CellarLight />
    </Scene>
  );
};

const F2_7 = () => (
  <>
    <Phase from={0} to={3.8} fade={0.2}>
      <RunToVault />
    </Phase>
    <Phase from={3.6} to={8} fade={0.3}>
      <Lesson />
    </Phase>
  </>
);
const RunToVault = () => {
  const t = useSec();
  return (
    <Scene bg={BG.east} dur={3.8} z={[1, 1.03]} grade="sepia(0.25) brightness(0.95)">
      <Sprite n="ms-run" x={lerp(1500, -250, ramp(t, 0, 3.6, (k) => k))} y={1060 + Math.abs(Math.sin(t * 9)) * -14} h={330} f={G.dusk} />
    </Scene>
  );
};
const Lesson = () => {
  const t = useSec();
  return (
    <Scene bg={BG.east} dur={4.4} z={[1.02, 1.08]} at={[1100, 800]} grade="sepia(0.25) brightness(0.95)">
      <Sprite n="lc-openbox" x={1250} y={1060} h={500} f={G.dusk} />
      <Sprite n="xy-kid-ask" x={720} y={930 + bob(t, 6, 4)} h={250} f={G.dusk} />
    </Scene>
  );
};

const F2_8 = () => (
  <>
    <Phase from={0} to={5.2} fade={0.2}>
      <Caught />
    </Phase>
    <Phase from={5} to={6.6} fade={0.2}>
      <Scene bg={BG.east} dur={1.6} z={[1, 1.03]} grade="brightness(0.6) saturate(0.8)">
        <Sprite n="ms-lookback" x={420} y={1070} h={420} f={G.night} />
      </Scene>
    </Phase>
    <Phase from={6.4} to={8} fade={0.25}>
      <Scene bg={BG.wall} dur={1.6} z={[1.4, 1.55]} at={[500, 860]} grade="brightness(0.85)">
        <Rain />
      </Scene>
    </Phase>
  </>
);
const Caught = () => {
  const t = useSec();
  const push = ramp(t, 3.2, 4.4);
  return (
    <Scene bg={BG.east} dur={5.2} z={[1.05, 1.1]} grade="brightness(0.6) saturate(0.8)">
      <Sprite n="ms-steal" x={lerp(860, -200, push)} y={1060} h={440} f={G.night} r={push * -20} />
      <Sprite n="lc-angry" x={lerp(1700, 1300, ramp(t, 1.6, 2.4))} y={1060} h={520} f={G.night} />
      {[0, 1, 2, 3].map((i) => (
        <Sprite key={i} n="coin" x={900 + i * 50} y={lerp(860, 1060, ramp(t, 2.2 + i * 0.1, 2.7 + i * 0.1, (k) => k * k))} h={50} f={G.night} shadow={false} o={t > 2.2 ? 1 : 0} />
      ))}
      <Mark x={1300} y={420} text="!" at={1.8} />
      <Glow x={960} y={300} r={700} o={0.25} />
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// 2B 小芸的染缸
// ---------------------------------------------------------------------------
const F2_9 = () => {
  const t = useSec();
  return (
  <>
    <Phase from={0} to={6.2} fade={0}>
      <GrowUp />
    </Phase>
    <Phase from={6} to={8} fade={0.25}>
      <Scene bg={BG.sea} dur={2} z={[1, 1.02]}>
        <Sprite n="rowboat" x={lerp(900, 1600, ramp(t, 6, 8, (k) => k))} y={880} h={170} f={G.dusk} shadow={false} />
      </Scene>
    </Phase>
  </>
  );
};
const GrowUp = () => {
  const t = useSec();
  const stage = (a: number, b: number) => Math.min(ramp(t, a, a + 0.4), 1 - ramp(t, b, b + 0.4));
  return (
    <Scene bg={BG.east} dur={6.2} z={[1, 1.04]}>
      <Sprite n="xy-kid-ask" x={760} y={960} h={250} o={stage(-1, 1.4)} />
      <Sprite n="xy-smile" x={760} y={1010} h={340} o={stage(1.4, 2.8)} />
      <Sprite n="xy-smile" x={760} y={1060} h={440} o={stage(2.8, 99)} />
      <Sprite n="lc-key" x={1300} y={1060} h={500} o={fadeIn(t, 3.6)} />
      <Sprite n="keybox" x={1030} y={lerp(760, 820, ramp(t, 4.5, 5.4))} h={90} o={fadeIn(t, 4.3)} shadow={false} />
      <Chapter text="三、小芸的染缸" note="十年後" hold={5.4} />
    </Scene>
  );
};

const F2_10 = () => {
  const t = useSec();
  const stamp = pop(t, 4);
  return (
    <Scene bg={BG.west} dur={8} z={[1, 1.12]} at={[1200, 600]}>
      <Sprite n="xy-seal" x={1200} y={980} h={540} />
      <div
        style={{
          position: "absolute", left: 520, top: 760, width: 130 * stamp, height: 130 * stamp,
          transform: "translate(-50%, -50%)", borderRadius: "50%", border: `10px solid ${COLORS.accent}`,
          background: "rgba(255,106,0,0.2)", opacity: stamp > 0 ? 0.85 : 0,
        }}
      />
      <Glow x={1300} y={460} r={360} o={0.5 * Math.max(0, 1 - Math.abs(t - 2) )} color="255,220,140" flicker={false} />
      <Glow x={300} y={600} r={800} o={0.25} />
    </Scene>
  );
};

const F2_11 = () => {
  const t = useSec();
  const back = ramp(t, 2.4, 3.4);
  const shake = t > 1.4 && t < 2.8 ? Math.sin(t * 18) * 6 : 0;
  return (
    <Scene bg={BG.west} dur={8} z={[1, 1.04]}>
      <Sprite n="ow-padlock" x={lerp(1450, 1700, back)} y={980} h={380} />
      <Sprite n="ow-walk" x={lerp(1150, 1450, back)} y={1000} h={360} flip />
      <Sprite n="xy-smile-eyes" x={760} y={990} h={460} r={shake} />
      {(["bucket-yellow", "dye-red", "dye-yellow"] as const).map((n, i) => (
        <Sprite key={n} n={n} x={250 + i * 150} y={860} h={i === 0 ? 170 : 130} o={Math.min(1, pop(t, 4 + i * 0.3))} />
      ))}
    </Scene>
  );
};

// Shared split helpers: Xiaoyun (left) and the ship owner (right) in the dye shop.
const Left: React.FC<{ children: React.ReactNode; dur: number }> = ({ children, dur }) => (
  <Panel x={0} w={956} sx={480}>
    <Scene bg={BG.west} dur={dur} z={[1, 1.04]}>{children}</Scene>
  </Panel>
);
const Right: React.FC<{ children: React.ReactNode; dur: number }> = ({ children, dur }) => (
  <Panel x={964} w={956} sx={480}>
    <Scene bg={BG.west} dur={dur} z={[1, 1.04]} flipBg grade="hue-rotate(-12deg)">{children}</Scene>
  </Panel>
);

const F2_12 = () => {
  const t = useSec();
  const k = (i: number) => Math.min(1, pop(t, 0.6 + i * 0.6));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Panel x={0} w={636} sx={500}>
        <Scene bg={BG.west} dur={10}>
          <Sprite n="xy-smile" x={700} y={990} h={400} />
          <Sprite n="bucket-yellow" x={960} y={1000} h={200} o={k(0)} extra={`scale(${k(0)})`} />
        </Scene>
      </Panel>
      <Panel x={642} w={636} sx={1000}>
        <Scene bg={BG.cellar} dur={10} z={[1, 1]}>
          <Sprite n="raven-side" x={1250} y={905} h={420} />
          <Sprite n="bucket-yellow" x={1460} y={890} h={170} o={k(1)} extra={`scale(${k(1)})`} />
          <CellarLight />
        </Scene>
      </Panel>
      <Panel x={1284} w={636} sx={500}>
        <Scene bg={BG.west} dur={10} flipBg grade="hue-rotate(-12deg)">
          <Sprite n="ow-padlock" x={830} y={990} h={380} flip />
          <Sprite n="bucket-yellow" x={590} y={1000} h={200} o={k(2)} extra={`scale(${k(2)})`} />
        </Scene>
      </Panel>
      <Divider x={639} />
      <Divider x={1281} />
      <Chip text="底色＝公開" at={2.6} y={110} />
    </AbsoluteFill>
  );
};

// A jar whose colour is shifted from the pale-yellow base.
const ColourJar: React.FC<{ x: number; y: number; h: number; tint: number; sealed?: boolean; o?: number }> = ({ x, y, h, tint, sealed, o = 1 }) => (
  <Sprite
    n={sealed ? "jar-orange-sealed" : "jar-yellow"}
    x={x}
    y={y}
    h={h}
    o={o}
    f={`hue-rotate(${tint}deg) saturate(${1 + Math.abs(tint) / 25})`}
  />
);

const F2_13 = () => {
  const t = useSec();
  const mixL = ramp(t, 3, 6);
  const mixR = ramp(t, 3.4, 6.4);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Left dur={12}>
        <Sprite n="xy-drop" x={760} y={990} h={480} o={1 - ramp(t, 6.5, 7)} />
        <ColourJar x={900} y={1000} h={220} tint={lerp(0, -22, mixL)} o={fadeIn(t, 6.5)} />
      </Left>
      <Right dur={12}>
        <Sprite n="ow-drop" x={760} y={990} h={420} flip o={1 - ramp(t, 6.5, 7)} />
        <ColourJar x={960} y={1000} h={220} tint={lerp(0, -10, mixR)} o={fadeIn(t, 6.5)} />
      </Right>
      <Divider x={960} />
      <Mark x={560} y={330} text="咚" at={2} size={60} />
      <Mark x={1470} y={330} text="咚" at={2.6} size={60} />
    </AbsoluteFill>
  );
};

const F2_14 = () => {
  const t = useSec();
  const a = ramp(t, 0, 8, (k) => k);
  const xa = lerp(150, 1800, a);
  const xb = lerp(1800, 150, a);
  const flash = Math.max(0, 1 - Math.abs(xa - 1200) / 140);
  return (
    <Scene bg={BG.sea} dur={8} z={[1, 1.03]}>
      <Sprite n="rowboat" x={xb} y={800 + bob(t, 5, 1.8)} h={120} f={G.dusk} shadow={false} flip />
      <ColourJar x={xb} y={760 + bob(t, 5, 1.8)} h={70} tint={-10} />
      <Sprite n="rowboat" x={xa} y={960 + bob(t, 6, 2)} h={170} f={G.dusk} shadow={false} />
      <ColourJar x={xa} y={900 + bob(t, 6, 2)} h={100} tint={-22} sealed />
      <Glow x={xa} y={830} r={200} o={flash * 0.9} color="255,230,170" flicker={false} />
      <Beam cx={1200} cy={370} period={4} o={0.3} />
    </Scene>
  );
};

const F2_15 = () => {
  const t = useSec();
  const add = ramp(t, 1.5, 4);
  const meet = ramp(t, 5, 7);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Left dur={10}>
        <Sprite n="xy-smile" x={600} y={990} h={420} o={1 - meet} />
        <ColourJar x={lerp(950, 1370, meet)} y={1000} h={240} tint={lerp(-10, -18, add)} />
      </Left>
      <Right dur={10}>
        <Sprite n="ow-jar" x={930} y={990} h={400} flip o={1 - meet} />
        <ColourJar x={lerp(700, 560, meet)} y={1000} h={240} tint={lerp(-22, -18, add)} />
      </Right>
      <Divider x={960} />
      <Chip text="同一個顏色" at={6.5} y={130} />
    </AbsoluteFill>
  );
};

const F2_16 = () => {
  const t = useSec();
  return (
    <Scene bg={BG.cellar} dur={6} z={[1, 1.06]} at={[1100, 500]}>
      {[1180, 1440].map((x, i) => (
        <div key={x} style={{ position: "absolute", left: x - 110, top: 250, width: 220, height: 260, background: "#EFE2C4", border: "2px solid #B89B6A", transform: `rotate(${i ? 3 : -2}deg)`, opacity: Math.min(1, pop(t, 0.4 + i * 0.4)), boxShadow: "0 6px 14px rgba(0,0,0,0.4)" }}>
          <div style={{ margin: "40px auto", width: 120, height: 150, borderRadius: 20, background: i ? "hsl(28 90% 55%)" : "hsl(20 85% 52%)", opacity: 0.85 }} />
        </div>
      ))}
      <Sprite n="raven-side" x={860} y={905 + bob(t)} h={450} r={Math.sin(t * 2) * 3} />
      <Mark x={880} y={380} text="?" at={2.4} />
      <Tag x={1310} y={600} text="小芸" size={26} o={fadeIn(t, 3.6)} />
      <CellarLight />
    </Scene>
  );
};

const F2_17 = () => (
  <Scene bg={BG.west} dur={6} z={[1.15, 1.22]} at={[1650, 800]} grade="sepia(0.3) brightness(0.92)">
    <Sprite n="xy-pour" x={1560} y={900} h={420} f={G.dusk} />
    <Ripple x={1650} y={980} at={1.6} />
    <Ripple x={1650} y={980} at={3.1} />
  </Scene>
);

const F2_18 = () => (
  <>
    <Phase from={0} to={6.2} fade={0}>
      <Scene bg={BG.west} dur={6.2} z={[1, 1.05]} at={[700, 700]}>
        <Sprite n="lc-frown" x={720} y={1000} h={500} />
        <Sprite n="xy-smile" x={1320} y={990} h={440} o={0.95} />
      </Scene>
    </Phase>
    <Phase from={6} to={7.4} fade={0.15}>
      <Scene bg={BG.west} dur={1.4} z={[1.3, 1.36]} at={[1300, 300]}>
        <Sprite n="xy-window" x={1300} y={980} h={520} />
      </Scene>
    </Phase>
    <Phase from={7.3} to={8.1} fade={0.1}>
      <Scene bg={BG.cellar} dur={0.8} z={[1.2, 1.25]} at={[1240, 450]} grade="sepia(0.6) brightness(0.8)">
        <DrawerLabels text="老秤" at={-5} />
      </Scene>
    </Phase>
    <Phase from={8} to={14} fade={0.2}>
      <Scene bg={BG.west} dur={6} z={[1.1, 1.2]} at={[1300, 600]}>
        <Sprite n="lc-frown" x={600} y={1000} h={480} />
        <Sprite n="xy-smile" x={1300} y={990} h={480} />
      </Scene>
    </Phase>
  </>
);

// ---------------------------------------------------------------------------
// 2C 金庫的裂縫
// ---------------------------------------------------------------------------
const F2_19 = () => {
  const t = useSec();
  return (
    <Scene bg={BG.wall} dur={8} z={[1, 1.1]} at={[700, 850]}>
      <Sprite n="ms-lookback" x={lerp(1700, 760, ramp(t, 0.5, 7, (k) => k))} y={980} h={260} f={G.rain} flip />
      <Rain />
      <Chapter text="四、金庫的裂縫" note="某個雨夜" hold={5.5} />
    </Scene>
  );
};

const F2_20 = () => {
  const t = useSec();
  const crack = ramp(t, 0.5, 3.5);
  const keyK = pop(t, 4.4);
  const sealK = pop(t, 5.6);
  return (
    <Scene bg={BG.wall} dur={8} z={[1.5, 1.6]} at={[520, 760]}>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d="M 380 560 L 400 620 L 385 690 L 410 760 L 395 830" stroke="#0a0a0a" strokeWidth={7} fill="none" strokeDasharray={300} strokeDashoffset={300 * (1 - crack)} />
      </svg>
      <Sprite n="ms-chisel" x={560} y={900} h={360} f={G.rain} r={t < 3.6 ? Math.sin(t * 14) * 2 : 0} />
      <Sprite n="key-iron" x={lerp(400, 500, ramp(t, 4.4, 5))} y={760} h={130 * keyK} f={G.night} r={30} shadow={false} />
      <Sprite n="seal" x={lerp(400, 620, ramp(t, 5.6, 6.2))} y={780} h={90 * sealK} f={G.night} shadow={false} />
      <Glow x={480} y={700} r={160} o={0.8 * Math.max(0, 1 - Math.abs(t - 4.6) * 2)} color="255,240,200" flicker={false} />
      <Glow x={620} y={730} r={160} o={0.8 * Math.max(0, 1 - Math.abs(t - 5.8) * 2)} color="255,220,140" flicker={false} />
      <Rain />
    </Scene>
  );
};

const F2_21 = () => {
  const t = useSec();
  return (
    <Scene bg={BG.sea} dur={8} z={[1, 1.04]} grade="hue-rotate(-12deg) brightness(0.75) saturate(0.7)">
      <Sprite n="ms-row" x={lerp(250, 1000, ramp(t, 0, 8, (k) => k))} y={930 + bob(t, 6, 1.8)} h={280} f={G.dawn} shadow={false} />
      <Glow x={1200} y={370} r={240} o={0.6} color="255,220,150" />
    </Scene>
  );
};

const F2_22 = () => {
  const t = useSec();
  const bag = ramp(t, 6, 7.2);
  return (
    <Scene bg={BG.cellar} dur={16} z={[1, 1.06]} at={[960, 750]}>
      <Sprite n="raven-front" x={600} y={905 + bob(t)} h={470} />
      <Sprite n="ms-bundle" x={1420} y={930} h={430} />
      <Sprite n="key-iron" x={1040} y={880} h={180} r={30} flat shadow={false} o={fadeIn(t, 1)} />
      <Sprite n="seal" x={1170} y={875} h={90} o={fadeIn(t, 1.4)} />
      <Sprite n="coinbag" x={lerp(780, 980, bag)} y={890} h={230} o={fadeIn(t, 5.8, 0.3)} />
      {[0, 1, 2].map((i) => (
        <Sprite key={i} n="coin" x={1150 + i * 55} y={890} h={55} o={Math.min(1, pop(t, 11 + i * 0.4))} shadow={false} />
      ))}
      <Mark x={600} y={360} text="……" at={3} size={70} />
      <CellarLight />
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// 2D 那一夜
// ---------------------------------------------------------------------------
const F2_23 = () => {
  const t = useSec();
  return (
    <Scene bg={BG.cellar} dur={8} z={[1.05, 1.2]} at={[1100, 600]}>
      <Tag x={1180} y={380} text="老秤" size={30} />
      <Sprite n="rv-drawer" x={1060} y={905} h={480} />
      <Sprite n="key-iron" x={lerp(700, 980, ramp(t, 2, 4))} y={lerp(780, 600, ramp(t, 2, 4))} h={140} r={-60} shadow={false} o={fadeIn(t, 1.6)} />
      <CellarLight />
      <Chapter text="五、那一夜" hold={5.5} />
    </Scene>
  );
};

const F2_24 = () => {
  const t = useSec();
  const n = 42;
  const when = (i: number) => 0.8 + 9 * Math.pow(i / n, 0.55);
  return (
    <Scene bg={BG.cellar} dur={16} z={[1.1, 1]} at={[1240, 450]}>
      {Array.from({ length: n }).map((_, i) => {
        const c = i % 7;
        const r = Math.floor(i / 7);
        const open = t > when(i);
        return (
          <div key={i}>
            <Sprite n="box" x={700 + c * 168} y={240 + r * 95} h={70} shadow={false} o={open ? 0.55 : 1} />
            <Sprite n="key-copper" x={700 + c * 168} y={lerp(230, 200, ramp(t, when(i), when(i) + 0.4)) + r * 95} h={46 * pop(t, when(i))} shadow={false} r={-30} />
          </div>
        );
      })}
      {Array.from({ length: 26 }).map((_, i) => {
        const k = ramp(t, 11 + (i % 6) * 0.15, 15);
        return (
          <Sprite key={`l${i}`} n="letter" x={1240 + Math.cos(i * 1.7) * 1100 * k} y={500 + Math.sin(i * 2.3) * 600 * k + 300 * k * k} h={90} r={i * 40 + k * 300} o={t > 11 ? 1 - ramp(t, 14.5, 16) : 0} shadow={false} f="none" />
        );
      })}
      <Chip text="2015–2025 全部解開" at={10.5} y={110} />
      <CellarLight />
    </Scene>
  );
};

const F2_25 = () => {
  const t = useSec();
  const dim = ramp(t, 0, 6);
  return (
    <Scene bg={BG.cellar} dur={6} z={[1.05, 1.1]} at={[900, 700]} grade={`brightness(${1 - dim * 0.3})`}>
      <Sprite n="ledgers" x={1250} y={890} h={200} />
      <Sprite n="letter" x={1050} y={885} h={80} r={-8} />
      <Sprite n="rv-read" x={760} y={920} h={480} />
      <Glow x={CANDLE.x} y={CANDLE.y + dim * 60} r={900 - dim * 300} o={0.4} />
    </Scene>
  );
};

const F2_26 = () => {
  const t = useSec();
  const xs = [1080, 1260, 1440];
  const hit = (i: number) => Math.max(0, 1 - Math.abs(t - (3 + i * 2.2)) * 2.5);
  return (
    <Scene bg={BG.cellar} dur={12} z={[1, 1.05]} at={[1100, 760]}>
      <Tag x={1180} y={380} text="小芸" size={28} />
      {xs.map((x, i) => (
        <div key={x}>
          <ColourJar x={x} y={890} h={170} tint={[-22, -10, -16][i]} sealed />
          <div style={{ position: "absolute", left: x - 90, top: 640, width: 180, height: 180, borderRadius: "50%", border: "4px solid rgba(255,230,180,0.9)", opacity: hit(i), transform: `scale(${1.4 - hit(i) * 0.4})` }} />
        </div>
      ))}
      <Sprite n="rv-seal" x={720} y={920} h={480} />
      <Mark x={1260} y={560} text="叩" at={3.2} size={50} />
      <CellarLight />
    </Scene>
  );
};

const F2_27 = () => {
  const t = useSec();
  const cycles = [0, 1.7, 3.4, 5.1];
  return (
    <>
      <Phase from={0} to={6.8} fade={0}>
        <Scene bg={BG.west} dur={6.8} z={[1.15, 1.25]} at={[1650, 800]} grade={`sepia(${0.3 + 0.1 * Math.sin(t * 4)}) brightness(0.9)`}>
          <Sprite n="xy-pour" x={1560} y={900} h={420} f={G.dusk} o={0.85} />
          {cycles.map((c) => (
            <Ripple key={c} x={1650} y={980} at={c + 0.4} dur={1.4} />
          ))}
        </Scene>
      </Phase>
      <Phase from={6.6} to={8}>
        <Scene bg={BG.sea} dur={1.4} z={[1, 1.01]} />
      </Phase>
    </>
  );
};

const F2_28 = () => {
  const t = useSec();
  const open = ramp(t, 3, 3.8);
  const burst = ramp(t, 8.6, 9.2);
  const r = 420 * open * (1 + burst * 0.3);
  return (
    <Scene bg={BG.cellar} dur={10} z={[1, 1.05]}>
      <Sprite n="rv-seal" x={520} y={920} h={470} />
      <div
        style={{
          position: "absolute", left: 1220 - r, top: 470 - r * 0.8, width: r * 2, height: r * 1.6, borderRadius: "50%",
          overflow: "hidden", border: "6px solid #F3E6CF", opacity: 1 - burst, boxShadow: "0 0 30px rgba(0,0,0,0.6)",
        }}
      >
        <div style={{ position: "absolute", left: -(1220 - r) - 0, top: -(470 - r * 0.8), width: 1920, height: 1080 }}>
          <Img src={BG.sea} style={{ width: 1920, height: 1080, filter: "brightness(0.8)" }} />
          <Sprite n="rowboat" x={1220} y={760} h={160} f={G.dusk} shadow={false} />
          <Sprite n="raven-front" x={1200} y={720} h={200} f={G.dusk} shadow={false} />
          <ColourJar x={1310} y={720} h={80} tint={-16} sealed />
          <div style={{ position: "absolute", left: 1220, top: 470, transform: `translate(-50%, ${(1 - pop(t, 6)) * -400 - 50}%)` }}>
            <Tag x={0} y={0} text="小芸改用新印" size={44} />
          </div>
        </div>
      </div>
      <Mark x={1220} y={470} text="啵" at={8.6} size={70} />
      <CellarLight />
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// 2E 港務長的一句話
// ---------------------------------------------------------------------------
const F2_29 = () => {
  const t = useSec();
  const walk = ramp(t, 0.3, 3);
  return (
    <Scene bg={BG.vault} dur={8} z={[1, 1.05]} at={[680, 700]}>
      <Sprite n="lc-frown" x={lerp(-100, 470, walk)} y={1000} h={420} f={G.dawn} />
      <Sprite n="xy-kid-ask" x={lerp(2000, 920, walk)} y={1000} h={380} f={G.dawn} />
      <Chapter text="六、港務長的一句話" hold={5.5} />
    </Scene>
  );
};

const F2_30 = () => {
  const t = useSec();
  return (
    <Scene bg={BG.vault} dur={8} z={[1.3, 1.4]} at={[1150, 550]}>
      <Glow x={1110} y={380} r={300} o={0.5} color="220,235,255" flicker={false} />
      <Sprite n="hm-wall" x={1260} y={980} h={500} f={G.dawn} o={1 - ramp(t, 4, 4.5)} />
      <Sprite n="hm-look" x={1260} y={980} h={500} f={G.dawn} o={ramp(t, 4, 4.5)} />
    </Scene>
  );
};

const F2_31 = () => (
  <Scene bg={BG.vault} dur={6} z={[1.25, 1.3]} at={[800, 750]}>
    <Sprite n="lc-frown" x={720} y={1040} h={620} f="brightness(0.8) saturate(0.6)" />
    <Sprite n="xy-kid-ask" x={1300} y={1000} h={380} f={G.dawn} />
  </Scene>
);

const F2_32 = () => {
  const t = useSec();
  const lines = ramp(t, 3.5, 5);
  const split = ramp(t, 9, 10);
  return (
    <Scene bg={BG.vault} dur={14} z={[1, 1.03]}>
      <Sprite n="lc-frown" x={380} y={1000} h={400} f={G.dawn} />
      <Sprite n="hm-talk" x={960} y={1010} h={480} f={G.dawn} />
      <Sprite n="xy-smile" x={1540} y={1000} h={400} f={G.dawn} />
      <AbsoluteFill style={{ opacity: lines }}>
        <Sprite n="key-iron" x={380} y={460} h={150} shadow={false} f="none" />
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <path d="M 380 420 L 240 300 M 380 420 L 520 300" stroke="#FFE2B8" strokeWidth={5} />
        </svg>
        <Tag x={240} y={270} text="身分" size={34} dark />
        <Tag x={520} y={270} text="秘密" size={34} dark />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: split }}>
        <div style={{ position: "absolute", left: 1538, top: 160, width: 4, height: 300, background: "#FFE2B8" }} />
        <Sprite n="seal" x={1430} y={420} h={110} shadow={false} f="none" />
        <ColourJar x={1660} y={430} h={140} tint={-16} />
        <Tag x={1430} y={150} text="證明身分" size={30} dark />
        <Tag x={1660} y={150} text="保管秘密" size={30} dark />
      </AbsoluteFill>
      <Mark x={960} y={480} text="喀" at={9} size={50} />
    </Scene>
  );
};

const F2_33 = () => (
  <>
    <Phase from={0} to={3.6} fade={0}>
      <Scene bg={BG.wall} dur={3.6} z={[1.2, 1.25]} at={[500, 800]} grade="brightness(1.25) saturate(0.9)">
        <Sprite n="hm-trowel" x={620} y={980} h={420} f="none" />
      </Scene>
    </Phase>
    <Phase from={3.4} to={8} fade={0.25}>
      <BoardRule />
    </Phase>
  </>
);
const BoardRule = () => {
  const t = useSec();
  const k = fadeIn(t, 1.4, 0.6);
  return (
    <Scene bg={BG.board} dur={4.6} z={[1, 1.04]}>
      <div style={{ position: "absolute", left: 640, top: 200, width: 620, textAlign: "center", fontFamily: FONTS.display, fontWeight: 700, color: "#3A2A1A", opacity: k }}>
        <div style={{ fontSize: 76 }}>新規矩</div>
        <div style={{ fontSize: 40, marginTop: 30, lineHeight: 1.5 }}>每一天的秘密<br />都必須用<br />用完即丟的染料調</div>
      </div>
      <Sprite n="hm-hammer" x={1480} y={1070} h={500} f="none" r={t < 1.2 ? Math.sin(t * 20) * 3 : 0} />
      <Mark x={1300} y={420} text="咚咚" at={0.4} size={50} />
    </Scene>
  );
};

const F2_34 = () => {
  const t = useSec();
  return (
  <>
    <Phase from={0} to={3.2} fade={0}>
      <Scene bg={BG.sea} dur={3.2} z={[1, 1.02]}>
        <Sprite n="lc-row" x={lerp(300, 1000, ramp(t, 0, 3.2, (k) => k))} y={950} h={300} f={G.dusk} shadow={false} />
      </Scene>
    </Phase>
    <Phase from={3} to={8} fade={0.3}>
      <Scene bg={BG.west} dur={5} z={[1, 1.08]} at={[1000, 700]}>
        <Sprite n="lc-drop" x={760} y={990} h={480} />
        <Sprite n="xy-smile-eyes" x={1260} y={990} h={460} />
        <Glow x={1000} y={600} r={900} o={0.35} />
        <Beam cx={1720} cy={300} period={5} o={0.2} />
      </Scene>
    </Phase>
  </>
  );
};

// ---------------------------------------------------------------------------
// 第 6 場：拼貼結尾
// ---------------------------------------------------------------------------
export const F6A_1 = () => {
  const t = useSec();
  const tear = ramp(t, 3, 4);
  const label = pop(t, 6);
  return (
    <Scene bg={BG.cellar} dur={12} z={[1, 1.1]} at={[1180, 500]}>
      <Tag x={1180} y={380} text="小芸" size={30} o={1 - tear} r={tear * 40} />
      {label > 0 && <Tag x={1180} y={380} text="等量子" size={44} o={Math.min(1, label)} />}
      <Sprite n="rv-label" x={980} y={905} h={480} />
      <CellarLight />
    </Scene>
  );
};

export const F6B_1 = () => {
  const t = useSec();
  const out = ramp(t, 3, 3.6);
  return (
    <>
      <Phase from={0} to={6.2} fade={0}>
        <Scene bg={BG.cellar} dur={6.2} z={[1, 1.05]} grade={`brightness(${1 - out * 0.45})`}>
          <Sprite n="rv-candle" x={lerp(1500, 1200, ramp(t, 0, 1))} y={905} h={440} />
          <Glow x={CANDLE.x} y={CANDLE.y} r={900} o={0.4 * (1 - out)} />
        </Scene>
      </Phase>
      <Phase from={6} to={12}>
        <Scene bg={BG.bay} dur={6} z={[1.1, 1]} at={[1700, 560]}>
          <Beam cx={880} cy={240} period={5} />
          <Glow x={1750} y={600} r={220} o={0.5} />
        </Scene>
      </Phase>
    </>
  );
};

// ---------------------------------------------------------------------------
export const SCENE_1: Shot[] = [
  { id: "1-1", sec: 6, V: F1_1 },
  { id: "1-2", sec: 8, say: "長堤港每一艘出港的船，都得經過這座燈塔。", V: F1_2 },
  { id: "1-3", sec: 8, say: "塔上住著一個守塔人。他從不攔船，也從不碰箱子，只是把經過的每個箱子都描下來。", V: F1_3 },
  { id: "1-4", sec: 8, say: [[1.2, "小芸：「這些箱子你又打不開，抄來做什麼？」"]], V: F1_4 },
  { id: "1-5", sec: 6, say: "渡鴉：「今天打不開，不代表永遠打不開。我等得起。」", V: F1_5 },
  { id: "1-6", sec: 4, V: F1_6 },
];

export const SCENE_2: Shot[] = [
  { id: "2-1", sec: 8, say: "長堤港的海灣東岸，是老秤的商行。", V: F2_1 },
  { id: "2-2", sec: 10, say: "老秤是港務長幾十年的老朋友。他家傳一把黑鐵鑰匙，世上只有這一把。", V: F2_2 },
  { id: "2-3", sec: 10, say: "他照著鑰匙打了上千把敞開的掛鎖，送給每一位想跟他通信的北島船東。", V: F2_3 },
  { id: "2-4", sec: 6, say: "誰都能把鎖扣上，但扣上之後，只有黑鐵鑰匙打得開。", V: F2_4 },
  { id: "2-5", sec: 12, say: "每天早上，船東打一把新的小銅鑰匙，鎖在盒子裡送過來。老秤開盒取鑰，這一整天的信，就都用它來鎖。", V: F2_5 },
  { id: "2-6", sec: 8, say: "每個盒子經過燈塔時，渡鴉都描下一份。", V: F2_6 },
  { id: "2-7", sec: 8, say: "每天收工，鑰匙都送進港務長的金庫。跑腿的是夥計阿鼠；在旁邊學的，是小學徒小芸。", V: F2_7 },
  { id: "2-8", sec: 8, say: "後來阿鼠偷了櫃檯的銀幣，被老秤趕出門。他走的時候，回頭看了金庫一眼。", V: F2_8 },
  { id: "2-9", sec: 8, say: "十年後，小芸出師，接下西岸一家老商行，從此和師父隔著海灣做生意。", V: F2_9 },
  { id: "2-10", sec: 8, say: "她也有一件傳家寶：一枚誰也仿不了的金印。照港口的規矩，金印同樣寄在港務長的金庫裡。", V: F2_10 },
  { id: "2-11", sec: 8, say: "所有人都以為，她會照師父教的方法做。她沒有。", V: F2_11 },
  { id: "2-12", sec: 10, say: "每天早上，她和船東先約好一種公開的底色，比方說淡黃，連渡鴉都知道。", V: F2_12 },
  { id: "2-13", sec: 12, say: "接著兩人各自偷偷滴進一滴只有自己知道的染料，再把混好的罐子送過海。", V: F2_13 },
  { id: "2-14", sec: 8, say: "小芸送出的罐子，罐口會蓋上金印，讓船東知道這罐真是她調的。金印從不碰染料。", V: F2_14 },
  { id: "2-15", sec: 10, say: "收到對方的罐子，再加入自己那一滴。兩邊調出的顏色一模一樣，就是當天信箱的密碼。", V: F2_15 },
  { id: "2-16", sec: 6, say: "渡鴉照樣描下兩個罐子，卻分不出裡面各加了哪一滴。", V: F2_16 },
  { id: "2-17", sec: 6, say: "每天傍晚，她和船東把當天的染料倒進海裡，把罐子刷乾淨。", V: F2_17 },
  {
    id: "2-18",
    sec: 14,
    say: [
      [0.3, "老秤：「我教你的方法哪裡不好？一把鑰匙用十年，不也好好的？」"],
      [8.2, "小芸：「師父，我不是怕今天，我是怕以後。」"],
    ],
    V: F2_18,
  },
  { id: "2-19", sec: 8, say: "被趕走的阿鼠知道一件事：金庫背牆靠著舊排水溝，石灰早就鬆了。", V: F2_19 },
  { id: "2-20", sec: 8, say: "他鑿開一道細縫，勾出兩樣東西：老秤的黑鐵鑰匙，和放在旁邊的小芸的金印。", V: F2_20 },
  { id: "2-21", sec: 8, say: "他沒去當鋪。他記得燈塔上的守塔人，以前私下問過他要不要賣店裡的舊信。", V: F2_21 },
  { id: "2-22", sec: 16, say: [[0.5, "天亮前，阿鼠敲開了燈塔的門。"], [5.5, "渡鴉看見黑鐵鑰匙，沉默了一會兒，推出一大袋金幣。看見金印，他只多加了幾枚。"]], V: F2_22 },
  { id: "2-23", sec: 8, say: "渡鴉拉開了貼著「老秤」的第一個抽屜。", V: F2_23 },
  { id: "2-24", sec: 16, say: "十年份、三千多個盒子，一個接一個彈開。每個盒子裡都有一把小銅鑰匙，每一把都打得開那一天的信。", V: F2_24 },
  { id: "2-25", sec: 6, say: "一整夜，他讀完了老秤十年來所有以為早就安全的秘密。", V: F2_25 },
  { id: "2-26", sec: 12, say: "接著他拿起金印。每個罐子的印紋都對得上，可是一點用也沒有。金印只能證明罐子是誰送的，說不出裡面加了哪一滴。", V: F2_26 },
  { id: "2-27", sec: 8, say: "那些染料，早在十年來的每一個傍晚倒進海裡了。連小芸自己都調不回來。", V: F2_27 },
  { id: "2-28", sec: 10, say: "金印也不是全無用處：他可以從明天起冒充小芸。但他得每天守在海中間攔船掉包，而小芸一換新印，這招就沒了。", V: F2_28 },
  { id: "2-29", sec: 8, say: "隔天清晨，師徒倆在金庫空空的抽屜前碰了面。", V: F2_29 },
  { id: "2-30", sec: 8, say: [[3.5, "港務長：「渡鴉那裡，存著你十年來的每一個盒子。」"]], V: F2_30 },
  { id: "2-31", sec: 6, say: "老秤：「那小芸呢？她的金印也丟了。」", V: F2_31 },
  {
    id: "2-32",
    sec: 14,
    say: [
      [0.3, "港務長：「你的鑰匙同時負責兩件事：證明你是你，還有保管所有的秘密。所以它一丟，過去就全丟了。」"],
      [8.4, "「小芸把這兩件事拆開了。她的金印丟了，最多只丟掉未來。」"],
    ],
    V: F2_32,
  },
  { id: "2-33", sec: 8, say: "港務長補好了牆，立了一條新規矩：長堤港每一天的秘密，都必須用用完即丟的染料來調。", V: F2_33 },
  { id: "2-34", sec: 8, say: "第一個照新規矩換掉掛鎖的，是老秤。他過了海，請徒弟教他調色。", V: F2_34 },
];
