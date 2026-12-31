// The cast of this episode: you and some strangers behind one address, a website outside,
// and the letters between them.
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { fade, inside, pop, prog } from "../../story/anim";
import { At } from "../../story/cast";

export const HOME = { you: "192.168.1.10", shared: "203.0.113.7" }; // the last one is reserved for examples
export const YOU = { x: 190, y: 810 };
export const ROUTER = { x: 550, y: 920 };
export const WEB = { x: 890, y: 920 };
const LANE = 550; // letters travel above everyone
export const STOP = { home: 245, router: 550, web: 835 };
const text = { fontFamily: FONTS.body, fontWeight: 700, whiteSpace: "nowrap" } as const;

export const Name: React.FC<{ x: number; y: number; name: string; address?: string; scale?: number; accent?: boolean }> = ({ x, y, name, address, scale = 1, accent }) => (
  <At x={x} y={y}>
    <div style={{ ...text, fontSize: 38, lineHeight: 1.25, color: COLORS.fg, textAlign: "center" }}>
      {name}
      {address && <div style={{ fontFamily: FONTS.mono, fontSize: 32, color: accent ? COLORS.accent : BRAND.slateLight, transform: `scale(${scale})` }}>{address}</div>}
    </div>
  </At>
);

export const Router: React.FC = () => (
  <svg width={190} height={190} viewBox="0 0 190 190" style={{ position: "absolute", left: ROUTER.x - 95, top: ROUTER.y - 110 }}>
    <path d="M45 105 L30 25 M145 105 L160 25" stroke={BRAND.slateLight} strokeWidth={10} strokeLinecap="round" />
    <rect x={10} y={100} width={170} height={70} rx={18} fill={COLORS.surface} stroke={BRAND.paper} strokeWidth={6} />
    {[50, 80, 110].map((x) => <circle key={x} cx={x} cy={135} r={8} fill={COLORS.accent} />)}
  </svg>
);

export const Web: React.FC = () => (
  <svg width={190} height={150} viewBox="0 0 190 150" style={{ position: "absolute", left: WEB.x - 95, top: WEB.y - 80 }}>
    <rect x={6} y={6} width={178} height={138} rx={18} fill={COLORS.surface} stroke={BRAND.paper} strokeWidth={6} />
    <path d="M8 44 H182" stroke={BRAND.paper} strokeWidth={6} />
    {[30, 52, 74].map((x) => <circle key={x} cx={x} cy={26} r={6} fill={COLORS.accent} />)}
    <path d="M34 78 H156 M34 108 H116" stroke={BRAND.slateLight} strokeWidth={10} strokeLinecap="round" />
  </svg>
);

// A letter: who it is from. `moves` are [from, to, x].
export type Mail = {
  id: string;
  from: number;
  to: number; // gone after this frame
  start: { x: number; y: number }; // where it comes out of
  lane: number; // x of its first stop above
  moves: [number, number, number][];
  end?: { at: number; x: number; y: number }; // delivered here
  drop?: number; // thrown away at this frame
  label: string;
  reads: [number, string][]; // the address, from a frame on
};

export const Letter: React.FC<{ f: number; mail: Mail }> = ({ f, mail: m }) => {
  if (!inside(f, m.from, m.to)) return null;
  const up = prog(f, [m.from, m.from + 16]);
  let x = m.start.x + (m.lane - m.start.x) * up;
  let y = m.start.y + (LANE - m.start.y) * up;
  for (const [a, b, to] of m.moves) x += (to - x) * prog(f, [a, b]);
  const p = m.end ? prog(f, [m.end.at, m.end.at + 18]) : 0;
  if (m.end) {
    x += (m.end.x - x) * p;
    y += (m.end.y - y) * p;
  }
  const lost = m.drop !== undefined && f >= m.drop;
  const change = [...m.reads].reverse().find(([at]) => f >= at)!;
  const since = m.reads.length > 1 && change !== m.reads[0] ? f - change[0] : 99;
  const flip = since < 8 ? 0.6 + since * 0.05 : 1;
  return (
    <At x={x} y={y + (lost ? (f - m.drop!) * 1.5 : 0)} scale={(0.35 + 0.65 * up) * (1 - 0.65 * p) * flip} opacity={lost ? 1 - fade(f, m.drop! + 22, m.drop! + 40) : 1 - fade(f, m.to - 8, m.to)}>
      <div style={{ position: "relative", width: 306, height: 124, boxSizing: "border-box", borderRadius: 20, backgroundColor: BRAND.paper, border: `7px solid ${since < 40 || lost ? COLORS.accent : BRAND.slateLight}`, padding: "12px 18px", color: BRAND.navy, ...text }}>
        <div style={{ fontSize: 30, color: BRAND.slate }}>{m.label}</div>
        <div style={{ fontFamily: FONTS.mono, fontSize: 34 }}>{change[1]}</div>
        {lost && (
          <svg width={292} height={110} viewBox="0 0 292 110" style={{ position: "absolute", inset: 0 }}>
            <path d="M106 12 L186 98 M186 12 L106 98" stroke={COLORS.accent} strokeWidth={22} strokeLinecap="round" />
          </svg>
        )}
      </div>
    </At>
  );
};

// The strangers who share the address. One of them never stops; `blocked` greys them all.
export const CROWD = [0, 1, 2, 3, 4, 5].map((i) => ({ x: 95 + (i % 3) * 95, y: 1100 + Math.floor(i / 3) * 105 }));
export const BAD = CROWD[4];
export const Crowd: React.FC<{ f: number; at: number; badAt: number; blocked: boolean }> = ({ f, at, badAt, blocked }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    {CROWD.map((c, i) => {
      const bad = c === BAD && f >= badAt;
      return (
        <g key={i} transform={`translate(${c.x + (bad ? 5 * Math.sin(f * 1.9) : 0)} ${c.y}) scale(${pop(f, at + i * 5)})`}>
          <circle r={36} fill={bad ? "#FF6B6B" : BRAND.slateLight} opacity={blocked && !bad ? 0.45 : 1} />
          <circle cx={-11} cy={-4} r={5} fill={BRAND.navy} />
          <circle cx={13} cy={-4} r={5} fill={BRAND.navy} />
          {bad && <path d="M-20 -17 L-5 -10 M22 -17 L7 -10" stroke={BRAND.navy} strokeWidth={5} strokeLinecap="round" />}
        </g>
      );
    })}
  </svg>
);

// A stream of small letters from the one who never stops.
export const Flood: React.FC<{ f: number; from: number; to: number }> = ({ f, from, to }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    {Array.from({ length: Math.ceil((to - from) / 5) }, (_, i) => {
      const t = f - from - i * 5;
      if (t < 0 || t > 36) return null;
      const a = prog(t, [0, 16]);
      const b = prog(t, [16, 36]);
      // under the others, up beside the router's name, then on to the website
      const x = BAD.x + 60 + (ROUTER.x + 185 - BAD.x - 60) * a + (WEB.x - 100 - ROUTER.x - 160) * b;
      const y = BAD.y + (ROUTER.y + 25 - BAD.y) * a ** 6;
      return (
        <g key={i} transform={`translate(${x} ${y})`} opacity={1 - fade(t, 30, 36)}>
          <rect x={-29} y={-20} width={58} height={40} rx={7} fill={BRAND.paper} stroke="#FF6B6B" strokeWidth={5} />
          <path d="M-26 -16 L0 5 L26 -16" fill="none" stroke="#FF6B6B" strokeWidth={5} />
        </g>
      );
    })}
  </svg>
);

// What the website says. The tail points down at it.
export const Bubble: React.FC<{ text: string }> = ({ text: words }) => (
  <div style={{ position: "relative", padding: "18px 30px", borderRadius: 24, backgroundColor: BRAND.paper, color: BRAND.navy, fontSize: 42, ...text }}>
    {words}
    <div style={{ position: "absolute", right: 80, bottom: -20, borderLeft: "18px solid transparent", borderRight: "18px solid transparent", borderTop: `22px solid ${BRAND.paper}` }} />
  </div>
);
