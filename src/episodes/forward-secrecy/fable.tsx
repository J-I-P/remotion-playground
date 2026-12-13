// Scenes 1–2: the hook and the fable (燈塔上的抄寫員).
import { AbsoluteFill, Easing } from "remotion";
import { BrandBackground } from "../../brand/BrandBackground";
import { COLORS, FONTS } from "../../brand/tokens";
import {
  Box,
  Boat,
  Bucket,
  Candle,
  CopperKey,
  DrawerFront,
  Drop,
  GoldSeal,
  HarbourMaster,
  IronKey,
  Jar,
  Laocheng,
  Lighthouse,
  MIX,
  NoticeBoard,
  PALETTE,
  Padlock,
  Raven,
  Ripple,
  Sea,
  Shop,
  Xiaoyun,
} from "./art";
import type { Shot } from "./types";
import { Caption, lerp, MonoLabel, PartLabel, ramp, Stage, usePop, useSec } from "./ui";

// The partner across the bay: a plain silhouette, never named.
const Partner: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: "drop-shadow(0 6px 0 rgba(0,0,0,0.28))" }}>
    <rect x={-55} y={-260} width={110} height={260} rx={40} fill={PALETTE.slate} />
    <circle cx={0} cy={-310} r={50} fill={PALETTE.slate} />
  </g>
);

const Desk: React.FC = () => (
  <g>
    <rect x={560} y={820} width={900} height={36} rx={6} fill={PALETTE.wood} />
    <rect x={600} y={856} width={30} height={224} fill={PALETTE.woodDark} />
    <rect x={1390} y={856} width={30} height={224} fill={PALETTE.woodDark} />
  </g>
);

// Faint drawer wall behind the cellar shots.
const CellarWall: React.FC<{ dim?: number }> = ({ dim = 0.35 }) => (
  <g opacity={dim}>
    {Array.from({ length: 5 }).map((_, r) =>
      Array.from({ length: 9 }).map((__, c) => (
        <DrawerFront key={`${r}-${c}`} x={160 + c * 200} y={110 + r * 130} label="" w={180} h={110} />
      )),
    )}
  </g>
);

const YEARS = Array.from({ length: 11 }, (_, i) => 2015 + i);

// ---------------------------------------------------------------------------
// Scene 1 — hook
// ---------------------------------------------------------------------------
const S1_1: React.FC = () => {
  const t = useSec();
  return (
    <Stage>
      <Sea y={780} t={t} />
      <Lighthouse x={960} y={800} s={1.1} beam={160 + t * 30} lit={ramp(t, 0.3, 1.5)} />
    </Stage>
  );
};

const S1_2: React.FC = () => {
  const t = useSec();
  const draw = ramp(t, 1, 6.5, Easing.linear);
  return (
    <Stage bg={PALETTE.night2} camera={{ x: 1000, y: 620, zoom: lerp(1, 1.12, ramp(t, 0, 8)) }}>
      <CellarWall />
      <Desk />
      <Raven x={760} y={820} s={1.25} />
      <Box x={1260} y={770} s={0.9} />
      {/* the tracing on paper */}
      <rect x={900} y={730} width={240} height={86} fill={PALETTE.paper} />
      <rect
        x={940}
        y={748}
        width={160}
        height={56}
        fill="none"
        stroke={PALETTE.iron}
        strokeWidth={4}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - draw}
      />
    </Stage>
  );
};

const S1_3: React.FC = () => {
  const t = useSec();
  const zoom = lerp(1.6, 1, ramp(t, 0, 5));
  return (
    <Stage bg={PALETTE.night2} camera={{ x: 960, y: 520, zoom }}>
      {YEARS.map((year, c) =>
        Array.from({ length: 6 }).map((_, r) => {
          const lit = ramp(t, 1 + c * 0.45, 1.6 + c * 0.45);
          return (
            <DrawerFront
              key={`${year}-${r}`}
              x={160 + c * 160}
              y={150 + r * 130}
              w={146}
              h={112}
              label={r === 0 ? String(year) : ""}
              glow={lit * 0.8}
            />
          );
        }),
      )}
    </Stage>
  );
};

const S1_4: React.FC = () => {
  const t = useSec();
  const glint = ramp(t, 1.6, 2.0) - ramp(t, 2.2, 2.8);
  return (
    <Stage bg={PALETTE.night2} camera={{ x: 960, y: 560, zoom: lerp(1, 1.06, ramp(t, 0, 5)) }}>
      <CellarWall dim={0.2} />
      <Raven x={960} y={1260} s={2.6} turn={ramp(t, 0.2, 1.2)} glint={glint} quill={false} />
    </Stage>
  );
};

const S1_5: React.FC = () => {
  const t = useSec();
  const k = ramp(t, 0.1, 0.8);
  return (
    <AbsoluteFill>
      <BrandBackground />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: k }}>
        <div style={{ fontFamily: FONTS.display, fontWeight: 700, fontSize: 120, color: COLORS.fg }}>
          燈塔上的抄寫員
        </div>
        <MonoLabel size={28} style={{ marginTop: 30 }}>
          Ask why. Pin it down. Build it.
        </MonoLabel>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 2A — 老秤的鐵鑰
// ---------------------------------------------------------------------------
const Bay: React.FC<{ t: number; leftSign?: string; rightSign?: string; beam?: number; children?: React.ReactNode }> = ({
  t,
  leftSign = "西岸商行",
  rightSign = "東岸商行",
  beam,
  children,
}) => (
  <>
    <Sea y={660} t={t} />
    <rect x={0} y={600} width={420} height={70} fill={PALETTE.woodDark} />
    <rect x={1500} y={600} width={420} height={70} fill={PALETTE.woodDark} />
    <Shop x={230} y={610} s={0.9} sign={leftSign} />
    <Shop x={1690} y={610} s={0.9} sign={rightSign} />
    <ellipse cx={960} cy={720} rx={120} ry={30} fill={PALETTE.iron} />
    <Lighthouse x={960} y={720} s={0.7} beam={beam ?? 200 + t * 25} lit={0.8} />
    {children}
  </>
);

const S2_1: React.FC = () => {
  const t = useSec();
  return (
    <>
      <Stage camera={{ x: 960, y: 560, zoom: lerp(1.1, 1, ramp(t, 0, 6)) }}>
        <Bay t={t}>
          <Boat x={lerp(500, 1400, (t / 10) % 1)} y={830} s={0.6} />
          <Boat x={lerp(1450, 450, ((t + 3) / 10) % 1)} y={950} s={0.6} />
        </Bay>
      </Stage>
      <Caption text="長堤港" pos="tl" at={0.5} />
    </>
  );
};

const S2_2: React.FC = () => {
  const t = useSec();
  const count = 1 + Math.floor(ramp(t, 3, 9, Easing.in(Easing.quad)) * 47);
  return (
    <>
      <Stage bg={PALETTE.night2}>
        <Laocheng x={460} y={900} s={1.3} holdKey />
        {Array.from({ length: count }).map((_, i) => (
          <Padlock key={i} x={980 + (i % 8) * 110} y={260 + Math.floor(i / 8) * 120} s={0.7} open={1} />
        ))}
      </Stage>
      <PartLabel code="2A" title="老秤的鐵鑰" />
    </>
  );
};

const S2_3: React.FC = () => {
  const t = useSec();
  const close = ramp(t, 1.6, 2.0, Easing.in(Easing.cubic));
  const pop = usePop(2.0);
  return (
    <Stage bg={PALETTE.night2}>
      <Padlock x={960} y={560} s={3.2 + 0.15 * Math.sin(pop * Math.PI)} open={1 - close} mark={t > 3.4} />
      <g opacity={ramp(t, 3.4, 4)}>
        <IronKey x={1380} y={420} s={0.8} color="rgba(237,235,230,0.25)" />
      </g>
    </Stage>
  );
};

const S2_4: React.FC = () => {
  const t = useSec();
  const keyIn = ramp(t, 0.8, 2.4);
  const lidShut = ramp(t, 2.4, 3.0);
  const travel = ramp(t, 3.4, 10.2, Easing.inOut(Easing.sin));
  const boatX = lerp(420, 1500, travel);
  const scan = Math.max(0, 1 - Math.abs(boatX - 960) / 140);
  const atShore = t > 10.2;
  const open = ramp(t, 11, 12.2);
  const keyUp = ramp(t, 12.2, 13.6);
  return (
    <Stage>
      <Bay t={t} beam={atShore ? 90 : 90 - 40 * scan}>
        <Partner x={160} y={640} s={0.7} />
        <Laocheng x={1770} y={650} s={0.6} />
        {!atShore && (
          <Boat
            x={t < 3.4 ? 420 : boatX}
            y={820}
            s={0.7}
            cargo={<Box x={0} y={-10} s={0.8} lid={1 - lidShut} locked={lidShut > 0.9} />}
          />
        )}
        {!atShore && t < 2.6 && <CopperKey x={lerp(250, 420, keyIn)} y={lerp(560, 760, keyIn)} s={0.9} />}
        {!atShore && scan > 0 && (
          <rect x={boatX - 90} y={700} width={180} height={150} fill={PALETTE.candle} opacity={scan * 0.45} />
        )}
        {atShore && (
          <>
            <Box x={1620} y={640} s={0.8} lid={open} locked={open < 0.2} />
            <CopperKey x={1600} y={lerp(620, 460, keyUp)} s={1.1} o={keyUp} />
          </>
        )}
      </Bay>
    </Stage>
  );
};

const S2_5: React.FC = () => {
  const t = useSec();
  const n = Math.floor(ramp(t, 0.5, 11, Easing.in(Easing.quad)) * 3000);
  return (
    <>
      <Stage bg={PALETTE.night2} camera={{ x: 960, y: 540, zoom: lerp(1, 1.08, ramp(t, 0, 15)) }}>
        <CellarWall dim={0.25} />
        <DrawerFront x={960} y={600} w={760} h={360} label="老秤" />
        {Array.from({ length: 6 }).map((_, i) => {
          const k = ((t * 1.3 + i / 6) % 1);
          return (
            <g key={i} opacity={1 - k} transform={`translate(${720 + i * 80} ${lerp(200, 520, k)})`}>
              <rect x={-50} y={-34} width={100} height={68} fill={PALETTE.paper} />
              <rect x={-30} y={-18} width={60} height={36} fill="none" stroke={PALETTE.iron} strokeWidth={3} />
            </g>
          );
        })}
      </Stage>
      <div
        style={{
          position: "absolute",
          top: 70,
          right: 90,
          fontFamily: FONTS.mono,
          fontWeight: 700,
          fontSize: 72,
          color: COLORS.fg,
        }}
      >
        {t > 11.5 ? "3,000+" : n.toLocaleString("en-US")}
      </div>
    </>
  );
};

// ---------------------------------------------------------------------------
// 2B — 小芸的染缸
// ---------------------------------------------------------------------------
const S2_6: React.FC = () => {
  const t = useSec();
  const flash = ramp(t, 1.4, 1.8) - ramp(t, 1.9, 2.8);
  return (
    <>
      <Stage bg={PALETTE.night2}>
        <circle cx={1020} cy={490} r={60 + flash * 160} fill={PALETTE.gold} opacity={flash * 0.35} />
        <Xiaoyun x={900} y={930} s={1.3} holdSeal />
      </Stage>
      <PartLabel code="2B" title="小芸的染缸" />
    </>
  );
};

const S2_7: React.FC = () => {
  const t = useSec();
  const pulse = 1 + 0.04 * Math.sin(t * 4) * ramp(t, 3, 4);
  return (
    <>
      <Stage>
        <Bay t={t} leftSign="西岸・小芸" rightSign="對岸夥伴">
          <Bucket x={420} y={650} s={0.8 * pulse} />
          <Bucket x={1500} y={650} s={0.8 * pulse} />
          <Raven x={1040} y={330} s={0.38} o={ramp(t, 4, 5)} />
        </Bay>
      </Stage>
      <Caption text="底色：公開" pos="tl" at={2} />
    </>
  );
};

// One side of the split screen: a person, a jar and a falling drop.
const MixSide: React.FC<{
  t: number;
  side: "left" | "right";
  from: string;
  dye: string;
  to: string;
  dropAt: number;
  note?: string;
}> = ({ t, side, from, dye, to, dropAt, note }) => {
  const jarX = side === "left" ? 620 : 1300;
  const fall = ramp(t, dropAt, dropAt + 0.8, Easing.in(Easing.quad));
  const mix = ramp(t, dropAt + 0.8, dropAt + 2);
  return (
    <>
      {side === "left" ? <Xiaoyun x={260} y={900} s={0.95} /> : <Partner x={1680} y={900} s={0.95} />}
      <Jar x={jarX} y={900} s={1.3} fill={mix > 0.5 ? to : from} level={0.7} />
      {fall < 1 && t > dropAt - 0.2 && <Drop x={jarX} y={lerp(260, 640, fall)} s={1.4} fill={dye} />}
      {note && (
        <text x={jarX} y={200} textAnchor="middle" fontSize={30} fontFamily="'Noto Sans TC', sans-serif" fill={PALETTE.slate} opacity={ramp(t, dropAt - 1, dropAt)}>
          {note}
        </text>
      )}
    </>
  );
};

const Split: React.FC = () => <rect x={958} y={0} width={4} height={1080} fill={PALETTE.ironLight} />;

const S2_8: React.FC = () => {
  const t = useSec();
  return (
    <Stage bg={PALETTE.night2}>
      <Split />
      <MixSide t={t} side="left" from={PALETTE.base} dye={PALETTE.dyeA} to={MIX.a} dropAt={3} note="只有小芸知道" />
      <MixSide t={t} side="right" from={PALETTE.base} dye={PALETTE.dyeB} to={MIX.b} dropAt={5.5} note="只有夥伴知道" />
    </Stage>
  );
};

const S2_9: React.FC = () => {
  const t = useSec();
  const seal = usePop(1);
  const go = ramp(t, 2.6, 9.5, Easing.inOut(Easing.sin));
  return (
    <Stage>
      <Bay t={t} leftSign="西岸・小芸" rightSign="對岸夥伴" beam={100}>
        <Boat x={lerp(420, 1500, go)} y={800} s={0.7} cargo={<Jar x={0} y={0} s={0.7} fill={MIX.a} sealed={seal} />} />
        <Boat x={lerp(1500, 420, go)} y={960} s={0.7} cargo={<Jar x={0} y={0} s={0.7} fill={MIX.b} />} />
      </Bay>
    </Stage>
  );
};

const S2_10: React.FC = () => {
  const t = useSec();
  const merge = ramp(t, 8.5, 10);
  return (
    <>
      <Stage bg={PALETTE.night2}>
        <g opacity={1 - merge}>
          <Split />
          <MixSide t={t} side="left" from={MIX.b} dye={PALETTE.dyeA} to={MIX.final} dropAt={2.5} />
          <MixSide t={t} side="right" from={MIX.a} dye={PALETTE.dyeB} to={MIX.final} dropAt={4.5} />
        </g>
        {merge > 0 && (
          <>
            <Jar x={lerp(620, 860, merge)} y={800} s={1.3} fill={MIX.final} />
            <Jar x={lerp(1300, 1060, merge)} y={800} s={1.3} fill={MIX.final} />
          </>
        )}
      </Stage>
      {t > 9 && <Caption text="同一個顏色" pos="top" at={9.2} />}
    </>
  );
};

const S2_11: React.FC = () => {
  const t = useSec();
  const q = usePop(2);
  return (
    <Stage bg={PALETTE.night2}>
      <CellarWall dim={0.2} />
      <Desk />
      <Raven x={760} y={820} s={1.25} frown />
      <Jar x={1040} y={815} s={0.55} fill={MIX.a} sealed={1} />
      <Jar x={1200} y={815} s={0.55} fill={MIX.b} />
      <text x={880} y={360} fontSize={160} fontWeight={700} fill={COLORS.accent} fontFamily="'Space Grotesk'" transform={`translate(880 360) scale(${q}) translate(-880 -360)`}>
        ?
      </text>
    </Stage>
  );
};

const S2_12: React.FC = () => {
  const t = useSec();
  const tilt = ramp(t, 0.6, 1.4) - ramp(t, 3.6, 4.2);
  return (
    <Stage bg="#1A2232">
      <Sea y={640} t={t} />
      <rect x={0} y={560} width={640} height={90} fill={PALETTE.woodDark} />
      <Xiaoyun x={200} y={570} s={0.8} />
      <Jar x={420} y={500} s={0.8} r={tilt * 120} fill={PALETTE.dyeA} level={1 - ramp(t, 1.2, 3) * 0.9} />
      <Ripple x={560} y={720} t={ramp(t, 1.3, 4.5)} color={PALETTE.dyeA} />
      <Laocheng x={1500} y={900} s={0.9} shake={Math.sin(t * 9) * ramp(t, 2.5, 3) * (1 - ramp(t, 5, 5.5))} />
    </Stage>
  );
};

// ---------------------------------------------------------------------------
// 2C — 那一夜
// ---------------------------------------------------------------------------
const S2_13: React.FC = () => {
  const t = useSec();
  const crack = ramp(t, 0.5, 4, Easing.linear);
  const reach = ramp(t, 5, 6.5);
  const pull = ramp(t, 7, 10);
  return (
    <>
      <Stage bg="#121A24">
        {Array.from({ length: 8 }).map((_, r) =>
          Array.from({ length: 10 }).map((__, c) => (
            <rect key={`${r}-${c}`} x={c * 200 - (r % 2) * 100} y={r * 140} width={192} height={132} fill="#26303D" />
          )),
        )}
        <path
          d="M980 60 L940 260 L1010 380 L950 540 L1000 700 L960 1080"
          stroke="#05080C"
          strokeWidth={14}
          fill="none"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - crack}
        />
        <g opacity={reach}>
          <path d={`M${lerp(1060, 990, reach)} 560 l-60 -10 l-40 20 l-10 30 l40 10 l60 -10 Z`} fill="#05080C" />
        </g>
        <IronKey x={lerp(980, 1240, pull)} y={lerp(560, 380, pull)} s={0.6} o={ramp(t, 6.5, 7.2)} />
        <GoldSeal x={lerp(980, 1320, pull)} y={lerp(620, 520, pull)} s={0.6} o={ramp(t, 6.5, 7.2)} />
      </Stage>
      <Caption text="第十一年" pos="tl" at={0.5} />
    </>
  );
};

const S2_14: React.FC = () => {
  const t = useSec();
  return (
    <Stage bg={PALETTE.night2} camera={{ x: 960, y: 640, zoom: lerp(1, 1.1, ramp(t, 0, 8)) }}>
      <CellarWall dim={0.2} />
      <Desk />
      <Raven x={720} y={820} s={1.2} />
      <IronKey x={980} y={790} s={0.5} />
      <GoldSeal x={1200} y={820} s={0.7} />
      <Candle x={1340} y={820} flicker={Math.sin(t * 11)} />
    </Stage>
  );
};

const DrawerWall: React.FC<{
  t: number;
  name: string;
  openAt?: (c: number) => number;
}> = ({ t, name, openAt }) => (
  <>
    {YEARS.map((year, c) =>
      Array.from({ length: 4 }).map((_, r) => {
        const at = openAt ? openAt(c * 4 + r) : Infinity;
        const opened = t > at;
        return (
          <DrawerFront
            key={`${year}-${r}`}
            x={160 + c * 160}
            y={250 + r * 140}
            w={146}
            h={120}
            label={r === 0 ? String(year) : ""}
            state={openAt ? (opened ? "open" : "plain") : "locked"}
            glow={opened ? 1 - ramp(t, at, at + 0.6) : 0}
          />
        );
      }),
    )}
    <text x={960} y={150} textAnchor="middle" fontSize={44} fontWeight={700} fill={PALETTE.paper} fontFamily="'Noto Sans TC', sans-serif">
      {name}
    </text>
  </>
);

const S2_15: React.FC = () => {
  const t = useSec();
  // 44 drawers; they start slow and speed up.
  const openAt = (i: number) => 1 + 12 * Math.pow(i / 44, 0.6);
  return (
    <>
      <Stage bg={PALETTE.night2}>
        <DrawerWall t={t} name="老秤" openAt={openAt} />
        {Array.from({ length: 14 }).map((_, i) => {
          const k = ((t * 0.7 + i / 14) % 1) * ramp(t, 3, 4);
          return (
            <rect
              key={i}
              x={150 + ((i * 137) % 1600)}
              y={lerp(900, 80, k)}
              width={70}
              height={48}
              fill={PALETTE.paper}
              opacity={(1 - k) * ramp(t, 3, 4)}
              transform={`rotate(${i * 23 + t * 40} ${185 + ((i * 137) % 1600)} ${lerp(900, 80, k)})`}
            />
          );
        })}
      </Stage>
      {t > 13 && <Caption text="2015–2025 全部解開" pos="top" at={13.2} mono size={46} />}
    </>
  );
};

const S2_16: React.FC = () => {
  const t = useSec();
  const jars = [0, 1, 2, 3, 4, 5];
  const step = (t - 1.5) / 2.6;
  const idx = Math.max(0, Math.min(5, Math.floor(step)));
  const within = step - Math.floor(step);
  return (
    <Stage bg={PALETTE.night2}>
      <rect x={140} y={760} width={1640} height={26} fill={PALETTE.wood} />
      <text x={960} y={160} textAnchor="middle" fontSize={44} fontWeight={700} fill={PALETTE.paper} fontFamily="'Noto Sans TC', sans-serif">
        小芸
      </text>
      {jars.map((j) => {
        const done = step > j + 0.7;
        return (
          <g key={j}>
            <Jar x={300 + j * 264} y={760} s={0.9} fill={[MIX.a, MIX.b][j % 2]} sealed={1} />
            {done && <Padlock x={300 + j * 264} y={480} s={0.55} />}
            <text x={300 + j * 264} y={840} textAnchor="middle" fontSize={26} fill={PALETTE.slate} fontFamily="'JetBrains Mono'">
              {2015 + j * 2}
            </text>
          </g>
        );
      })}
      {t > 1.2 && step < 6 && (
        <GoldSeal x={300 + idx * 264} y={lerp(360, 520, Math.sin(Math.min(1, within / 0.5) * Math.PI))} s={0.8} />
      )}
    </Stage>
  );
};

const S2_17: React.FC = () => {
  const t = useSec();
  const year = 2015 + Math.min(10, Math.floor(t / 0.85));
  const k = (t % 0.85) / 0.85;
  return (
    <>
      <Stage bg="#1A2232">
        <Sea y={600} t={t * 4} />
        <Jar x={760} y={460} s={0.8} r={Math.sin(k * Math.PI) * 120} fill={year % 2 ? PALETTE.dyeA : PALETTE.dyeB} />
        <Ripple x={960} y={720} t={k} color={year % 2 ? PALETTE.dyeA : PALETTE.dyeB} />
      </Stage>
      <div style={{ position: "absolute", top: 70, right: 90, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 64, color: COLORS.muted }}>
        {year}
      </div>
    </>
  );
};

// ---------------------------------------------------------------------------
// 2D — 港務長的一句話
// ---------------------------------------------------------------------------
const S2_18: React.FC = () => {
  const t = useSec();
  const stamp = usePop(2);
  const board = usePop(8);
  return (
    <Stage>
      <Sea y={640} t={t} />
      <ellipse cx={700} cy={700} rx={200} ry={44} fill={PALETTE.iron} />
      <Raven x={620} y={700} s={0.9} quill={false} />
      <Jar x={820} y={690} s={0.8} fill={MIX.final} sealed={stamp} />
      <NoticeBoard x={1440} y={lerp(1300, 560, board)}>
        <text x={0} y={-160} textAnchor="middle" fontSize={44} fontWeight={700} fill={PALETTE.night} fontFamily="'Noto Sans TC', sans-serif">
          公告
        </text>
        <text x={0} y={-90} textAnchor="middle" fontSize={36} fill={PALETTE.night} fontFamily="'Noto Sans TC', sans-serif">
          小芸即日起改用新印
        </text>
        <text x={0} y={-36} textAnchor="middle" fontSize={36} fill={PALETTE.danger} fontFamily="'Noto Sans TC', sans-serif">
          舊印作廢
        </text>
      </NoticeBoard>
    </Stage>
  );
};

const Panel: React.FC<{ x: number; w: number; label: string; children: React.ReactNode; o?: number }> = ({
  x,
  w,
  label,
  children,
  o = 1,
}) => (
  <g opacity={o}>
    <rect x={x} y={180} width={w} height={620} rx={22} fill={COLORS.surface} stroke={COLORS.border} strokeWidth={2} />
    {children}
    <text x={x + w / 2} y={760} textAnchor="middle" fontSize={40} fontWeight={700} fill={PALETTE.paper} fontFamily="'Noto Sans TC', sans-serif">
      {label}
    </text>
  </g>
);

const S2_19: React.FC = () => {
  const t = useSec();
  const split = ramp(t, 8, 9.2);
  return (
    <>
      <Stage bg={PALETTE.night2}>
        <HarbourMaster x={360} y={560} s={1.4} talk={Math.abs(Math.sin(t * 7)) * (t < 16 ? 1 : 0)} />
        <Panel x={760} w={1000} label="證明身分 + 保管秘密" o={1 - split}>
          <IronKey x={1150} y={460} s={1.2} />
        </Panel>
        {split > 0 && (
          <>
            <Panel x={lerp(1010, 720, split)} w={500} label="證明身分" o={split}>
              <GoldSeal x={lerp(1260, 970, split)} y={560} s={1.1} />
            </Panel>
            <Panel x={lerp(1010, 1270, split)} w={500} label="保管秘密" o={split}>
              <Drop x={lerp(1260, 1520, split)} y={460} s={2.6} fill={PALETTE.dyeA} />
            </Panel>
          </>
        )}
      </Stage>
      {t > 9.5 && <Caption text="證明身分 / 保管秘密" pos="tl" at={9.6} />}
    </>
  );
};

const S2_20: React.FC = () => {
  const t = useSec();
  const nail = usePop(1);
  return (
    <>
      <Stage bg={PALETTE.night2}>
        <NoticeBoard x={960} y={700} s={1.35}>
          <text x={0} y={-160} textAnchor="middle" fontSize={44} fontWeight={700} fill={PALETTE.night} fontFamily="'Noto Sans TC', sans-serif">
            長堤港新規矩
          </text>
          <text x={0} y={-90} textAnchor="middle" fontSize={32} fill={PALETTE.night} fontFamily="'Noto Sans TC', sans-serif">
            每一天的秘密
          </text>
          <text x={0} y={-40} textAnchor="middle" fontSize={32} fill={PALETTE.night} fontFamily="'Noto Sans TC', sans-serif">
            都必須用「用完即丟」的染料調出來
          </text>
          <circle cx={-300} cy={-210} r={12 * nail} fill={PALETTE.iron} />
          <circle cx={300} cy={-210} r={12 * nail} fill={PALETTE.iron} />
        </NoticeBoard>
      </Stage>
      <Caption text="新規矩" pos="tl" at={0.6} />
    </>
  );
};

export const SCENE_1: Shot[] = [
  { id: "1-1", sec: 6, V: S1_1 },
  { id: "1-2", sec: 8, say: "有一種人，從不搶你的東西，只是把它抄下來。", V: S1_2 },
  { id: "1-3", sec: 8, say: "一抄，就是十年。", V: S1_3 },
  { id: "1-4", sec: 5, say: "「今天打不開，不代表永遠打不開。我等得起。」", V: S1_4 },
  { id: "1-5", sec: 3, V: S1_5 },
];

export const SCENE_2: Shot[] = [
  { id: "2-1", sec: 10, say: "長堤港的海灣兩岸，住著兩家做了很多年生意的商行。", V: S2_1 },
  { id: "2-2", sec: 12, say: "東岸的掌櫃叫老秤。他家傳了一把黑鐵鑰匙，世上只有這一把。他照著它打了上千把掛鎖，送給所有想跟他通信的人。", V: S2_2 },
  { id: "2-3", sec: 8, say: "誰都能把鎖扣上，但扣上之後，只有老秤打得開。", V: S2_3 },
  { id: "2-4", sec: 15, say: "每天早上，對岸會打一把新的小銅鑰匙，鎖在老秤的盒子裡送過來。老秤打開盒子，這一整天的信就都用這把小銅鑰匙鎖。", V: S2_4 },
  { id: "2-5", sec: 15, say: "十年來，渡鴉抄下了老秤三千多個盒子，一個也沒打開過。", V: S2_5 },
  { id: "2-6", sec: 10, say: "西岸的新掌櫃叫小芸。她也有一件傳家寶：一枚誰也仿不了的金印。", V: S2_6 },
  { id: "2-7", sec: 12, say: "每天早上，她和對岸先約好一種公開的底色，連渡鴉都知道。", V: S2_7 },
  { id: "2-8", sec: 13, say: "接著兩人各自偷偷挑一滴只有自己知道的染料，滴進底色裡。", V: S2_8 },
  { id: "2-9", sec: 10, say: "再把混好的罐子送過海。小芸送出的罐子，罐口蓋著金印，證明是她調的。", V: S2_9 },
  { id: "2-10", sec: 13, say: "收到對方的罐子，再加入自己那一滴。神奇的是，兩邊調出來的顏色一模一樣。這就是當天信箱的密碼。", V: S2_10 },
  { id: "2-11", sec: 6, say: "渡鴉抄下了兩個罐子，卻分不出裡面各加了哪一滴。", V: S2_11 },
  { id: "2-12", sec: 6, say: "每天傍晚，兩人把當天的染料倒進海裡。老秤說：「多麻煩。」小芸說：「我不是怕今天，我是怕以後。」", V: S2_12 },
  { id: "2-13", sec: 12, say: "第十一年的冬天，金庫牆上出現一道細縫。一夜之間，老秤的鑰匙和小芸的金印都不見了。", V: S2_13 },
  { id: "2-14", sec: 8, say: "隔天，兩件東西都出現在燈塔的地窖。", V: S2_14 },
  { id: "2-15", sec: 20, say: "渡鴉先拿起黑鐵鑰匙。十年份的盒子，一個接一個彈開。一整夜，他讀完了老秤十年來所有的秘密。", V: S2_15 },
  { id: "2-16", sec: 20, say: "接著他拿起金印。每一個罐子的印紋都對得上，可是一點用也沒有。金印只能證明罐子是小芸送的，說不出裡面加了哪一滴。", V: S2_16 },
  { id: "2-17", sec: 10, say: "那些染料，早在十年來的每一個傍晚，就倒進海裡了。連小芸自己都調不回來。", V: S2_17 },
  { id: "2-18", sec: 15, say: "金印不是全無用處：從明天起，他可以假裝成小芸。但他得每天親自站在海中間，而且小芸一換新印，這招就失效了。", V: S2_18 },
  { id: "2-19", sec: 17, say: "「老秤，你的鑰匙同時負責證明你是你，還有保管所有的秘密，所以它一丟，過去就全丟了。小芸把這兩件事拆開了。」", V: S2_19 },
  { id: "2-20", sec: 8, say: "從那天起，長堤港所有商行，每天的秘密都必須用「用完即丟」的染料調出來。", V: S2_20 },
];
