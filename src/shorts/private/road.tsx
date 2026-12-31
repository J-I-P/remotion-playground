// The road of this episode: your computer, the Wi-Fi, the phone company and the
// website; the letter that passes them; and the list of who sees what.
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { fade, pop, prog } from "../../story/anim";
import { At } from "../../story/cast";

export const SITE = "gift.example";
export const YOU = { x: 150, y: 860 };
const Y = 900;
export const STOPS = [
  { x: 400, name: "Wi-Fi 的主人" },
  { x: 660, name: "電信公司" },
  { x: 920, name: "網站" },
];
const text = { fontFamily: FONTS.body, fontWeight: 700, whiteSpace: "nowrap" } as const;

const Icon: React.FC<{ i: number; hot: boolean }> = ({ i, hot }) => {
  const line = hot ? COLORS.accent : BRAND.slateLight;
  return (
    <svg width={160} height={150} viewBox="0 0 160 150" style={{ display: "block" }}>
      {i === 0 && (
        <>
          <path d="M42 80 L30 18 M118 80 L130 18" stroke={line} strokeWidth={9} strokeLinecap="round" />
          <rect x={10} y={78} width={140} height={58} rx={16} fill={COLORS.surface} stroke={line} strokeWidth={6} />
          {[48, 74, 100].map((x) => <circle key={x} cx={x} cy={107} r={7} fill={COLORS.accent} />)}
        </>
      )}
      {i === 1 && (
        <>
          <path d="M80 40 L44 138 M80 40 L116 138 M56 104 H104 M66 74 H94" stroke={line} strokeWidth={9} strokeLinecap="round" fill="none" />
          <circle cx={80} cy={32} r={12} fill={line} />
          <path d="M50 12 Q34 32 50 52 M110 12 Q126 32 110 52" stroke={line} strokeWidth={8} strokeLinecap="round" fill="none" />
        </>
      )}
      {i === 2 && (
        <>
          <rect x={8} y={18} width={144} height={116} rx={16} fill={COLORS.surface} stroke={line} strokeWidth={6} />
          <path d="M10 50 H150" stroke={line} strokeWidth={6} />
          <path d="M34 80 H124 M34 106 H94" stroke={line} strokeWidth={9} strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};

export const Road: React.FC<{ hot: (i: number) => boolean; shown?: number }> = ({ hot, shown = 1 }) => (
  <div style={{ opacity: shown }}>
    <div style={{ position: "absolute", left: 230, top: Y + 88, width: 740, height: 8, borderRadius: 4, backgroundColor: COLORS.border }} />
    {STOPS.map((s, i) => (
      <div key={s.name}>
        <At x={s.x} y={Y}><Icon i={i} hot={hot(i)} /></At>
        <At x={s.x} y={Y + 128}><div style={{ ...text, fontSize: 38, color: hot(i) ? COLORS.accent : COLORS.fg }}>{s.name}</div></At>
      </div>
    ))}
  </div>
);

export const Lock: React.FC<{ size?: number; color?: string }> = ({ size = 60, color = BRAND.navy }) => (
  <svg width={size} height={size} viewBox="0 0 60 60" style={{ display: "block" }}>
    <path d="M18 28 V18 a12 12 0 0 1 24 0 V28" stroke={color} strokeWidth={7} fill="none" />
    <rect x={9} y={27} width={42} height={29} rx={7} fill={color} />
  </svg>
);

// The letter: its text can be locked, and the name on the outside can light up.
export const Letter: React.FC<{ x: number; y: number; scale?: number; opacity?: number; f: number; lockAt: number; nameAt: number }> = ({ x, y, scale = 1, opacity = 1, f, lockAt, nameAt }) => (
  <At x={x} y={y} scale={scale} opacity={opacity}>
    <div style={{ width: 330, height: 200, boxSizing: "border-box", borderRadius: 22, backgroundColor: BRAND.paper, border: `7px solid ${BRAND.slateLight}`, padding: 14, color: BRAND.navy, ...text }}>
      <div style={{ height: 62, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, fontFamily: FONTS.mono, backgroundColor: f >= nameAt ? COLORS.accent : BRAND.slateLight, color: f >= nameAt ? COLORS.onAccent : BRAND.navy, transform: `scale(${1 + 0.1 * Math.max(0, 1 - Math.abs(f - nameAt - 8) / 8)})` }}>{SITE}</div>
      <div style={{ position: "relative", marginTop: 10, height: 86, borderRadius: 12, backgroundColor: fade(f, lockAt, lockAt + 8) > 0.5 ? BRAND.slate : "transparent", display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontSize: 36, color: f >= lockAt + 4 ? BRAND.paper : BRAND.navy }}>
        {f >= lockAt + 4 ? <div style={{ transform: `scale(${pop(f, lockAt + 4)})` }}><Lock color={BRAND.paper} /></div> : "想買的生日禮物"}
      </div>
    </div>
  </At>
);

// The browser's own notes: where you have been. Wiped when the window closes.
export const History: React.FC<{ f: number; at: number; wipe: number }> = ({ f, at, wipe }) => (
  <At x={540} y={800} scale={pop(f, at)}>
    <div style={{ width: 640, height: 430, boxSizing: "border-box", borderRadius: 28, backgroundColor: COLORS.surface, border: `6px solid ${BRAND.slateLight}`, padding: "26px 36px", color: COLORS.fg, ...text }}>
      <div style={{ fontSize: 42, color: BRAND.slateLight }}>這台電腦的瀏覽紀錄</div>
      {[SITE, "card.example", "cake.example"].map((n, i) => {
        const p = prog(f, [wipe + i * 9, wipe + 16 + i * 9]);
        return <div key={n} style={{ marginTop: 22, fontFamily: FONTS.mono, fontSize: 48, opacity: 1 - p, transform: `translateX(${p * 160}px)` }}>{n}</div>;
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center", fontSize: 54, color: COLORS.accent, opacity: fade(f, wipe + 38, wipe + 48) }}>空的</div>
    </div>
  </At>
);

// Somebody says something. The tail points down.
export const Bubble: React.FC<{ text: string }> = ({ text: words }) => (
  <div style={{ position: "relative", padding: "20px 34px", borderRadius: 26, backgroundColor: BRAND.paper, color: BRAND.navy, fontSize: 46, ...text }}>
    {words}
    <div style={{ position: "absolute", left: 92, bottom: -22, borderLeft: "20px solid transparent", borderRight: "20px solid transparent", borderTop: `24px solid ${BRAND.paper}` }} />
  </div>
);

// Who sees what. A row comes in when its answer is known.
export type Seen = { at: number; who: string; name: boolean; nameAt: number; page: boolean; pageAt: number };
export const SeenTable: React.FC<{ f: number; at: number; rows: Seen[] }> = ({ f, at, rows }) => {
  const mark = (yes: boolean, t: number) => (
    <span style={{ width: 220, textAlign: "center", color: yes ? COLORS.accent : BRAND.slateLight }}>
      <span style={{ display: "inline-block", transform: `scale(${pop(f, t)})` }}>{f >= t ? (yes ? "看得到" : "看不到") : ""}</span>
    </span>
  );
  return (
    <div style={{ position: "absolute", left: 70, top: 1150, width: 940, boxSizing: "border-box", borderRadius: 26, border: `5px solid ${BRAND.slate}`, backgroundColor: COLORS.surface, padding: "16px 30px 18px", color: COLORS.fg, opacity: fade(f, at, at + 10), ...text }}>
      <div style={{ display: "flex", fontSize: 36, color: BRAND.slateLight }}>
        <span style={{ flex: 1 }}>誰</span>
        <span style={{ width: 220, textAlign: "center" }}>去了哪個網站</span>
        <span style={{ width: 220, textAlign: "center" }}>看了什麼</span>
      </div>
      {rows.map((r) => (
        <div key={r.who} style={{ display: "flex", alignItems: "center", height: 80, fontSize: 40, opacity: fade(f, r.at, r.at + 8) }}>
          <span style={{ flex: 1 }}>{r.who}</span>
          {mark(r.name, r.nameAt)}
          {mark(r.page, r.pageAt)}
        </div>
      ))}
    </div>
  );
};

