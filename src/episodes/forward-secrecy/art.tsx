// Paper-cutout art for the fable. Every piece is a plain SVG <g> drawn
// around its own origin, so a shot places it with x / y / scale. Colors for
// the props live in PALETTE; brand colors come from the brand module.
import { BRAND } from "../../brand/tokens";

export const PALETTE = {
  night: BRAND.navy,
  night2: BRAND.navy800,
  sea: "#14304A",
  seaLine: "rgba(157, 176, 196, 0.35)",
  paper: BRAND.paper,
  line: BRAND.line,
  slate: BRAND.slateLight,
  iron: "#2B3038",
  ironLight: "#4A515C",
  copper: "#C27A3E",
  gold: "#D9A93A",
  goldDark: "#9C7420",
  laocheng: "#8C7A68", // 老秤: grey-brown
  xiaoyun: "#E9E1D2", // 小芸: off-white
  base: "#F2DE9B", // the public pale-yellow base
  dyeA: BRAND.orange, // 小芸's secret drop
  dyeB: "#FFB347", // the partner's secret drop
  wood: "#6B4F3A",
  woodDark: "#4A3727",
  candle: "#FFD27A",
  danger: "#E5484D",
};

// Mixing is drawn, not simulated: these are the four colors the story needs.
export const MIX = {
  a: "#F7A15A", // base + 小芸's drop
  b: "#F5C877", // base + partner's drop
  final: "#F08A3C", // base + both drops: the shared color
};

const shadow = "drop-shadow(0 6px 0 rgba(0,0,0,0.28))";

type G = { x?: number; y?: number; s?: number; r?: number; o?: number };
const tf = ({ x = 0, y = 0, s = 1, r = 0 }: G) =>
  `translate(${x} ${y}) rotate(${r}) scale(${s})`;

// ---------------------------------------------------------------------------
// Characters
// ---------------------------------------------------------------------------

// 渡鴉: black bird with a monocle and a quill. Origin = feet.
export const Raven: React.FC<
  G & { glint?: number; quill?: boolean; frown?: boolean; turn?: number }
> = ({ glint = 0, quill = true, frown = false, turn = 0, o = 1, ...g }) => (
  <g transform={tf(g)} opacity={o} style={{ filter: shadow }}>
    {/* tail */}
    <path d="M-70 -60 L-150 -10 L-60 -30 Z" fill="#05090F" />
    {/* body */}
    <ellipse cx={0} cy={-90} rx={85} ry={95} fill="#0A0F16" stroke={PALETTE.paper} strokeWidth={4} />
    {/* wing */}
    <path d="M-60 -130 Q-10 -40 50 -40 Q0 -90 -60 -130 Z" fill="#1B2430" />
    {/* legs */}
    <path d="M-20 0 L-20 -8 M20 0 L20 -8" stroke={PALETTE.slate} strokeWidth={6} />
    <g transform={`translate(${turn * 14} 0)`}>
      {/* head */}
      <circle cx={10} cy={-205} r={58} fill="#0A0F16" stroke={PALETTE.paper} strokeWidth={4} />
      {/* beak */}
      <path d="M55 -215 L125 -195 L55 -180 Z" fill={PALETTE.ironLight} />
      {/* eye + monocle */}
      <circle cx={30} cy={-215} r={8} fill={PALETTE.paper} />
      <circle cx={30} cy={-215} r={22} fill={`rgba(255,255,255,${0.08 + glint * 0.6})`} stroke={PALETTE.gold} strokeWidth={4} />
      <path d="M30 -193 Q35 -160 20 -140" stroke={PALETTE.gold} strokeWidth={2} fill="none" />
      {frown && <path d="M5 -248 L48 -236" stroke={PALETTE.paper} strokeWidth={5} strokeLinecap="round" />}
    </g>
    {quill && (
      <g transform="translate(70 -70) rotate(-35)">
        <path d="M0 0 Q10 -70 0 -120 Q-12 -60 0 0 Z" fill={PALETTE.paper} />
        <path d="M0 0 L0 -115" stroke={PALETTE.slate} strokeWidth={2} />
      </g>
    )}
  </g>
);

// 老秤: round merchant with an iron key on his belt. Origin = feet.
export const Laocheng: React.FC<G & { holdKey?: boolean; shake?: number }> = ({
  holdKey = false,
  shake = 0,
  o = 1,
  ...g
}) => (
  <g transform={tf(g)} opacity={o} style={{ filter: shadow }}>
    <ellipse cx={0} cy={-110} rx={100} ry={110} fill={PALETTE.laocheng} />
    <rect x={-100} y={-120} width={200} height={22} fill={PALETTE.woodDark} />
    <g transform={`rotate(${shake * 8} 0 -250)`}>
      <circle cx={0} cy={-260} r={62} fill={PALETTE.line} />
      <rect x={-50} y={-330} width={100} height={30} rx={6} fill={PALETTE.woodDark} />
      <circle cx={-20} cy={-262} r={6} fill={PALETTE.iron} />
      <circle cx={20} cy={-262} r={6} fill={PALETTE.iron} />
      <path d="M-22 -232 Q0 -222 22 -232" stroke={PALETTE.iron} strokeWidth={5} fill="none" />
    </g>
    {holdKey ? (
      <IronKey x={130} y={-230} s={0.9} r={-30} />
    ) : (
      <IronKey x={40} y={-95} s={0.45} r={90} />
    )}
  </g>
);

// 小芸: tall merchant, apron spotted with dye. Origin = feet.
export const Xiaoyun: React.FC<G & { holdSeal?: boolean }> = ({
  holdSeal = false,
  o = 1,
  ...g
}) => (
  <g transform={tf(g)} opacity={o} style={{ filter: shadow }}>
    <rect x={-60} y={-300} width={120} height={300} rx={40} fill={PALETTE.xiaoyun} />
    <rect x={-42} y={-200} width={84} height={170} rx={14} fill={PALETTE.line} />
    <circle cx={-15} cy={-150} r={9} fill={PALETTE.dyeA} />
    <circle cx={18} cy={-110} r={7} fill={PALETTE.dyeB} />
    <circle cx={-8} cy={-70} r={6} fill={MIX.final} />
    <circle cx={0} cy={-360} r={56} fill={PALETTE.line} />
    <path d="M-56 -370 Q0 -440 56 -370 Q40 -400 0 -405 Q-40 -400 -56 -370 Z" fill={PALETTE.wood} />
    <circle cx={-18} cy={-360} r={6} fill={PALETTE.iron} />
    <circle cx={18} cy={-360} r={6} fill={PALETTE.iron} />
    <path d="M-16 -332 Q0 -322 16 -332" stroke={PALETTE.iron} strokeWidth={4} fill="none" />
    {holdSeal && <GoldSeal x={110} y={-300} s={0.9} />}
  </g>
);

// 港務長 = the channel's curious orange dot, wearing a captain's hat.
export const HarbourMaster: React.FC<G & { talk?: number }> = ({
  talk = 0,
  o = 1,
  ...g
}) => (
  <g transform={tf(g)} opacity={o} style={{ filter: shadow }}>
    <circle cx={0} cy={0} r={90} fill={BRAND.orange} />
    <path d="M-80 -55 Q0 -150 80 -55 Z" fill={BRAND.navy} stroke={PALETTE.paper} strokeWidth={4} />
    <rect x={-95} y={-62} width={190} height={18} rx={9} fill={BRAND.navy} stroke={PALETTE.paper} strokeWidth={4} />
    <circle cx={0} cy={-95} r={10} fill={PALETTE.gold} />
    <circle cx={-28} cy={5} r={9} fill={BRAND.navy} />
    <circle cx={28} cy={5} r={9} fill={BRAND.navy} />
    <ellipse cx={0} cy={42} rx={22} ry={4 + talk * 12} fill={BRAND.navy} />
  </g>
);

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export const IronKey: React.FC<G & { color?: string }> = ({
  color = "#7A8594",
  o = 1,
  ...g
}) => (
  <g transform={tf(g)} opacity={o}>
    <circle cx={0} cy={0} r={46} fill="none" stroke={color} strokeWidth={22} />
    <rect x={40} y={-11} width={170} height={22} fill={color} />
    <rect x={160} y={10} width={18} height={36} fill={color} />
    <rect x={188} y={10} width={18} height={26} fill={color} />
    <circle cx={0} cy={0} r={46} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={3} />
  </g>
);

export const CopperKey: React.FC<G> = (g) => (
  <IronKey {...g} s={(g.s ?? 1) * 0.45} color={PALETTE.copper} />
);

// Padlock; `open` 0 → 1 lifts the shackle.
export const Padlock: React.FC<G & { open?: number; mark?: boolean }> = ({
  open = 0,
  mark = false,
  o = 1,
  ...g
}) => (
  <g transform={tf(g)} opacity={o}>
    <path
      d={`M-34 ${-10 - open * 34} L-34 ${-50 - open * 34} A34 34 0 0 1 34 ${-50 - open * 34} L34 ${-10 - open * 34 + (open > 0.5 ? -30 : 0)}`}
      fill="none"
      stroke={PALETTE.ironLight}
      strokeWidth={14}
      strokeLinecap="round"
    />
    <rect x={-56} y={-20} width={112} height={92} rx={14} fill={PALETTE.iron} stroke={PALETTE.ironLight} strokeWidth={4} />
    <circle cx={0} cy={18} r={10} fill={PALETTE.night} />
    <rect x={-4} y={22} width={8} height={24} fill={PALETTE.night} />
    {mark && <IronKey x={-26} y={-36} s={0.18} color={PALETTE.paper} />}
  </g>
);

// Wooden box with an optional padlock on the front.
export const Box: React.FC<G & { lid?: number; locked?: boolean }> = ({
  lid = 0,
  locked = true,
  o = 1,
  ...g
}) => (
  <g transform={tf(g)} opacity={o} style={{ filter: shadow }}>
    <rect x={-90} y={-60} width={180} height={110} rx={8} fill={PALETTE.wood} />
    <rect x={-90} y={-60} width={180} height={14} fill={PALETTE.woodDark} />
    <g transform={`rotate(${-lid * 70} -90 -60)`}>
      <rect x={-96} y={-86} width={192} height={30} rx={8} fill={PALETTE.woodDark} />
    </g>
    {locked && <Padlock x={0} y={-6} s={0.42} />}
  </g>
);

// Glass jar. `fill` = liquid color, `level` 0..1, `sealed` = gold wax seal.
export const Jar: React.FC<
  G & { fill: string; level?: number; sealed?: number }
> = ({ fill, level = 0.75, sealed = 0, o = 1, ...g }) => {
  const h = 180 * level;
  return (
    <g transform={tf(g)} opacity={o} style={{ filter: shadow }}>
      <rect x={-70} y={-200} width={140} height={200} rx={26} fill="rgba(237,235,230,0.16)" stroke={PALETTE.paper} strokeWidth={5} />
      <rect x={-62} y={-8 - h} width={124} height={h} rx={20} fill={fill} />
      <rect x={-56} y={-228} width={112} height={30} rx={8} fill={PALETTE.line} />
      {sealed > 0 && (
        <g transform={`translate(0 -212) scale(${sealed})`}>
          <circle r={30} fill={PALETTE.gold} stroke={PALETTE.goldDark} strokeWidth={4} />
          <circle r={9} fill={PALETTE.goldDark} />
        </g>
      )}
    </g>
  );
};

export const Bucket: React.FC<G & { fill?: string }> = ({
  fill = PALETTE.base,
  o = 1,
  ...g
}) => (
  <g transform={tf(g)} opacity={o} style={{ filter: shadow }}>
    <path d="M-110 -150 L110 -150 L85 0 L-85 0 Z" fill={PALETTE.wood} />
    <ellipse cx={0} cy={-150} rx={110} ry={22} fill={fill} stroke={PALETTE.woodDark} strokeWidth={6} />
    <path d="M-110 -150 Q0 -290 110 -150" stroke={PALETTE.slate} strokeWidth={5} fill="none" />
  </g>
);

// A single falling drop of dye.
export const Drop: React.FC<G & { fill: string }> = ({ fill, o = 1, ...g }) => (
  <g transform={tf(g)} opacity={o}>
    <path d="M0 -40 Q26 -4 0 18 Q-26 -4 0 -40 Z" fill={fill} />
  </g>
);

// 金印: gold square seal; its mark is the brand's dot.
export const GoldSeal: React.FC<G> = ({ o = 1, ...g }) => (
  <g transform={tf(g)} opacity={o} style={{ filter: shadow }}>
    <rect x={-22} y={-120} width={44} height={80} rx={10} fill={PALETTE.goldDark} />
    <circle cx={0} cy={-128} r={26} fill={PALETTE.gold} />
    <rect x={-48} y={-44} width={96} height={44} rx={8} fill={PALETTE.gold} />
  </g>
);

export const SealMark: React.FC<G> = ({ o = 1, ...g }) => (
  <g transform={tf(g)} opacity={o}>
    <rect x={-40} y={-40} width={80} height={80} rx={10} fill="none" stroke={PALETTE.danger} strokeWidth={6} />
    <circle r={14} fill={PALETTE.danger} />
  </g>
);

// Lighthouse with a rotating beam. `beam` = angle in degrees, `lit` 0..1.
export const Lighthouse: React.FC<G & { beam?: number; lit?: number }> = ({
  beam = 0,
  lit = 1,
  o = 1,
  ...g
}) => (
  <g transform={tf(g)} opacity={o}>
    <g opacity={0.22 * lit} transform={`translate(0 -330) rotate(${beam})`}>
      <path d="M0 0 L1600 -160 L1600 160 Z" fill={PALETTE.candle} />
    </g>
    <path d="M-70 0 L-45 -300 L45 -300 L70 0 Z" fill={PALETTE.paper} />
    <path d="M-62 -90 L62 -90 L58 -140 L-58 -140 Z" fill={PALETTE.danger} />
    <path d="M-52 -200 L52 -200 L49 -245 L-49 -245 Z" fill={PALETTE.danger} />
    <rect x={-55} y={-360} width={110} height={60} rx={6} fill={PALETTE.iron} />
    <rect x={-40} y={-352} width={80} height={44} fill={lit > 0 ? PALETTE.candle : PALETTE.ironLight} opacity={0.4 + 0.6 * lit} />
    <path d="M-62 -360 L0 -410 L62 -360 Z" fill={PALETTE.iron} />
  </g>
);

// A shop: a little house with a sign. Origin = ground centre.
export const Shop: React.FC<G & { sign: string; tint?: string }> = ({
  sign,
  tint = PALETTE.paper,
  o = 1,
  ...g
}) => (
  <g transform={tf(g)} opacity={o} style={{ filter: shadow }}>
    <rect x={-130} y={-200} width={260} height={200} fill={tint} />
    <path d="M-160 -200 L0 -320 L160 -200 Z" fill={PALETTE.wood} />
    <rect x={-35} y={-110} width={70} height={110} fill={PALETTE.woodDark} />
    <rect x={-100} y={-170} width={50} height={46} fill={PALETTE.candle} opacity={0.8} />
    <rect x={50} y={-170} width={50} height={46} fill={PALETTE.candle} opacity={0.8} />
    <rect x={-90} y={-250} width={180} height={44} rx={6} fill={PALETTE.night} />
    <text x={0} y={-218} textAnchor="middle" fontSize={28} fontWeight={700} fill={PALETTE.paper} fontFamily="'Noto Sans TC', sans-serif">
      {sign}
    </text>
  </g>
);

export const Boat: React.FC<G & { cargo?: React.ReactNode }> = ({
  cargo,
  o = 1,
  ...g
}) => (
  <g transform={tf(g)} opacity={o} style={{ filter: shadow }}>
    {cargo}
    <path d="M-120 0 L120 0 L90 50 L-90 50 Z" fill={PALETTE.wood} />
    <path d="M0 0 L0 -150" stroke={PALETTE.woodDark} strokeWidth={8} />
    <path d="M6 -145 L80 -40 L6 -40 Z" fill={PALETTE.paper} />
  </g>
);

export const Candle: React.FC<G & { flicker?: number; out?: number }> = ({
  flicker = 0,
  out = 0,
  o = 1,
  ...g
}) => (
  <g transform={tf(g)} opacity={o}>
    <ellipse cx={0} cy={-90} rx={130 * (1 - out)} ry={130 * (1 - out)} fill={PALETTE.candle} opacity={0.12} />
    <rect x={-16} y={-60} width={32} height={60} rx={4} fill={PALETTE.paper} />
    <path
      d={`M0 -100 Q${12 + flicker * 4} -76 0 -62 Q${-12 + flicker * 4} -76 0 -100 Z`}
      fill={PALETTE.candle}
      opacity={1 - out}
    />
    {out > 0.5 && (
      <path d="M0 -66 Q10 -90 -4 -110 Q8 -130 0 -150" stroke={PALETTE.slate} strokeWidth={3} fill="none" opacity={(1 - out) * 2 + 0.3} />
    )}
  </g>
);

// Wavy sea band from y to the bottom of the frame.
export const Sea: React.FC<{ y: number; t: number }> = ({ y, t }) => (
  <g>
    <rect x={0} y={y} width={1920} height={1080 - y} fill={PALETTE.sea} />
    {[0, 1, 2, 3].map((row) => {
      const yy = y + 40 + row * 70;
      const shift = ((t * (12 + row * 4)) % 160) - 160;
      let d = `M${shift} ${yy}`;
      for (let x = shift; x < 2100; x += 80) {
        d += ` q20 -14 40 0 t40 0`;
      }
      return <path key={row} d={d} stroke={PALETTE.seaLine} strokeWidth={3} fill="none" />;
    })}
  </g>
);

export const Ripple: React.FC<G & { t: number; color: string }> = ({
  t,
  color,
  ...g
}) => (
  <g transform={tf(g)} opacity={Math.max(0, 1 - t)}>
    <ellipse rx={40 + t * 260} ry={10 + t * 60} fill={color} opacity={0.6} />
    <ellipse rx={20 + t * 320} ry={6 + t * 80} fill="none" stroke={color} strokeWidth={4} />
  </g>
);

// One drawer front. `state`: "plain" | "open" (unlocked, glowing) | "locked".
export const DrawerFront: React.FC<
  G & { label: string; state?: "plain" | "open" | "locked"; glow?: number; w?: number; h?: number }
> = ({ label, state = "plain", glow = 0, w = 200, h = 110, o = 1, ...g }) => (
  <g transform={tf(g)} opacity={o}>
    <rect
      x={-w / 2}
      y={-h / 2}
      width={w}
      height={h}
      rx={8}
      fill={state === "open" ? "#2B2216" : PALETTE.woodDark}
      stroke={glow > 0 ? `rgba(255,210,122,${glow})` : PALETTE.wood}
      strokeWidth={4 + glow * 4}
    />
    <text x={0} y={-6 + (h > 200 ? -h * 0.08 : 0)} textAnchor="middle" fontSize={h > 200 ? h * 0.2 : 26} fontFamily="'JetBrains Mono', monospace" fill={PALETTE.line}>
      {label}
    </text>
    <rect x={-24} y={16} width={48} height={12} rx={6} fill={PALETTE.slate} />
    {state === "open" && (
      <path d={`M${-w / 2 + 14} ${-h / 2 + 10} l40 -26 l60 10 l-40 26 Z`} fill={PALETTE.paper} opacity={0.9} />
    )}
    {state === "locked" && <Padlock x={w / 2 - 34} y={-h / 2 + 34} s={0.26} />}
  </g>
);

export const NoticeBoard: React.FC<G & { children?: React.ReactNode }> = ({
  children,
  o = 1,
  ...g
}) => (
  <g transform={tf(g)} opacity={o} style={{ filter: shadow }}>
    <rect x={-20} y={0} width={40} height={300} fill={PALETTE.woodDark} />
    <rect x={-360} y={-260} width={720} height={300} rx={10} fill={PALETTE.wood} />
    <rect x={-330} y={-232} width={660} height={244} rx={6} fill={PALETTE.paper} />
    {children}
  </g>
);
