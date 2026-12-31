// The home of this episode: you and the TV behind one router, a website outside, the
// letters between them, and the table the router keeps.
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { fade, inside, pop, prog } from "../../story/anim";
import { At } from "../../story/cast";

export const HOME = { you: "192.168.1.10", tv: "192.168.1.20", shared: "203.0.113.7" }; // the last one is reserved for examples
export const YOU = { x: 190, y: 810 };
export const TV = { x: 190, y: 1060 };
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

export const Tv: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg width={170} height={130} viewBox="0 0 170 130" style={{ position: "absolute", left: x - 85, top: y - 65 }}>
    <rect x={6} y={6} width={158} height={98} rx={14} fill={COLORS.surface} stroke={BRAND.slateLight} strokeWidth={7} />
    <path d="M72 36 L104 55 L72 74 Z" fill={BRAND.slateLight} />
    <path d="M50 124 H120" stroke={BRAND.slateLight} strokeWidth={8} strokeLinecap="round" />
  </svg>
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

// A letter: who it is from (or to), and its number. `moves` are [from, to, x].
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
  number: string;
  numberAt: number;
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
      <div style={{ position: "relative", width: 306, height: 176, boxSizing: "border-box", borderRadius: 20, backgroundColor: BRAND.paper, border: `7px solid ${since < 40 || lost ? COLORS.accent : BRAND.slateLight}`, padding: "12px 18px", color: BRAND.navy, ...text }}>
        <div style={{ fontSize: 30, color: BRAND.slate }}>{m.label}</div>
        <div style={{ fontFamily: FONTS.mono, fontSize: 34 }}>{change[1]}</div>
        {f >= m.numberAt && (
          <div style={{ marginTop: 6, display: "inline-block", padding: "0 14px", borderRadius: 10, backgroundColor: COLORS.accent, color: COLORS.onAccent, fontSize: 32, transform: `scale(${pop(f, m.numberAt)})`, transformOrigin: "0 50%" }}>號碼 {m.number}</div>
        )}
        {lost && (
          <svg width={292} height={162} viewBox="0 0 292 162" style={{ position: "absolute", inset: 0 }}>
            <path d="M96 31 L196 131 M196 31 L96 131" stroke={COLORS.accent} strokeWidth={22} strokeLinecap="round" />
          </svg>
        )}
      </div>
    </At>
  );
};

// What the router remembers.
export const Table: React.FC<{ f: number; at: number; rows: { at: number; number: string; who: string; address: string }[]; hot?: string }> = ({ f, at, rows, hot }) => (
  <div style={{ position: "absolute", left: 90, top: 1245, width: 900, boxSizing: "border-box", borderRadius: 24, border: `5px solid ${BRAND.slate}`, backgroundColor: COLORS.surface, padding: "14px 26px", opacity: fade(f, at, at + 10), color: COLORS.fg, ...text }}>
    <div style={{ display: "flex", fontSize: 34, color: BRAND.slateLight }}>
      <span style={{ width: 260 }}>號碼</span>
      <span>路由器記得：轉給誰</span>
    </div>
    {[0, 1].map((i) => {
      const r = rows[i];
      const on = r && f >= r.at;
      return (
        <div key={i} style={{ display: "flex", alignItems: "center", height: 72, marginTop: 8, padding: "0 16px", marginLeft: -16, marginRight: -16, borderRadius: 14, fontSize: 42, backgroundColor: on && hot === r.number ? COLORS.accent : "transparent", color: on && hot === r.number ? COLORS.onAccent : COLORS.fg }}>
          {on && (
            <>
              <span style={{ width: 260, fontFamily: FONTS.mono, opacity: fade(f, r.at, r.at + 8) }}>{r.number}</span>
              <span style={{ opacity: fade(f, r.at + 6, r.at + 14) }}>{r.who}　<span style={{ fontFamily: FONTS.mono, fontSize: 36 }}>{r.address}</span></span>
            </>
          )}
        </div>
      );
    })}
  </div>
);
