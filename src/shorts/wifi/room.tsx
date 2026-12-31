// The room of this episode: a router, the hero beside it, a phone in the far corner,
// the video he is trying to watch, and a strip of time that shows who is talking.
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { inside } from "../../story/anim";
import { At } from "../../story/cast";

export type Who = "you" | "far";
export type Talk = { who: Who; from: number; to: number };
export const ROUTER = { x: 150, y: 800 };
export const HERO = { x: 420, y: 800, size: 130 };
export const CORNER = { x: 900, y: 800 };
const COLOR: Record<Who, string> = { you: COLORS.accent, far: BRAND.slateLight };
const text = { fontFamily: FONTS.body, fontWeight: 700, whiteSpace: "nowrap" } as const;

export const Bars: React.FC<{ n: number; size?: number }> = ({ n, size = 100 }) => (
  <svg width={size} height={size * 0.8} viewBox="0 0 100 80" style={{ display: "block" }}>
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={4 + i * 25} y={58 - i * 18} width={17} height={20 + i * 18} rx={5} fill={i < n ? COLORS.accent : "rgba(255,255,255,0.18)"} />
    ))}
  </svg>
);

export const Router: React.FC = () => (
  <>
    <svg width={190} height={190} viewBox="0 0 190 190" style={{ position: "absolute", left: ROUTER.x - 95, top: ROUTER.y - 110 }}>
      <path d="M45 105 L30 25 M145 105 L160 25" stroke={BRAND.slateLight} strokeWidth={10} strokeLinecap="round" />
      <rect x={10} y={100} width={170} height={70} rx={18} fill={COLORS.surface} stroke={BRAND.paper} strokeWidth={6} />
      {[50, 80, 110].map((x) => <circle key={x} cx={x} cy={135} r={8} fill={COLORS.accent} />)}
    </svg>
    <At x={ROUTER.x} y={ROUTER.y + 110}><div style={{ ...text, fontSize: 38, color: COLORS.fg }}>路由器</div></At>
  </>
);

export const Phone: React.FC<{ x: number; y: number; bars: number; name: string; hot?: boolean }> = ({ x, y, bars, name, hot }) => (
  <>
    <At x={x} y={y}>
      <div style={{ width: 130, height: 210, boxSizing: "border-box", borderRadius: 26, backgroundColor: COLORS.surface, border: `7px solid ${hot ? COLORS.accent : BRAND.slateLight}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Bars n={bars} size={72} />
      </div>
    </At>
    <At x={x} y={y + 140}><div style={{ ...text, fontSize: 38, color: COLORS.fg }}>{name}</div></At>
  </>
);

export const Wall: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <div style={{ position: "absolute", left: 655, top: 610, width: 26, height: 400, borderRadius: 8, backgroundColor: COLORS.border, opacity }} />
);

// What is being said, on its way to the router.
export const Words: React.FC<{ f: number; talks: Talk[]; farX: number }> = ({ f, talks, farX }) => (
  <>
    {talks.map((t) => {
      if (!inside(f, t.from, t.to)) return null;
      const p = Math.min(1, (f - t.from) / (t.to - t.from));
      const you = t.who === "you";
      const start = you ? HERO.x - 70 : farX - 80;
      const end = ROUTER.x + 100;
      return (
        <At key={`${t.who}${t.from}`} x={start + (end - start) * p} y={you ? HERO.y + 5 : HERO.y + 185}>
          <div style={{ width: 52, height: 52, boxSizing: "border-box", borderRadius: 11, backgroundColor: COLOR[t.who], border: `3px solid ${BRAND.navy}` }} />
        </At>
      );
    })}
  </>
);

// The video he is watching. It plays until `stall`, then only the ring turns.
export const Video: React.FC<{ f: number; stall: number }> = ({ f, stall }) => {
  const stuck = f >= stall;
  const played = 0.12 + 0.1 * Math.min(1, f / stall);
  return (
    <div style={{ position: "relative", width: 660, height: 372, boxSizing: "border-box", borderRadius: 30, backgroundColor: COLORS.surface, border: `6px solid ${BRAND.slateLight}`, overflow: "hidden" }}>
      <svg width={648} height={360} viewBox="0 0 648 360" style={{ display: "block", opacity: stuck ? 0.35 : 1 }}>
        <path d="M0 300 L150 150 L270 260 L400 110 L648 300 V360 H0 Z" fill={BRAND.slateLight} opacity={0.45} />
        <circle cx={130 + Math.min(f, stall) * 1.6} cy={80} r={34} fill={BRAND.paper} />
      </svg>
      {stuck && (
        <svg width={150} height={150} viewBox="0 0 150 150" style={{ position: "absolute", left: 249, top: 82, transform: `rotate(${(f - stall) * 9}deg)` }}>
          <circle cx={75} cy={75} r={56} fill="none" stroke={BRAND.paper} strokeWidth={14} strokeLinecap="round" strokeDasharray="250 102" />
        </svg>
      )}
      <div style={{ position: "absolute", left: 30, right: 30, bottom: 26, height: 12, borderRadius: 6, backgroundColor: COLORS.border }}>
        <div style={{ width: `${played * 100}%`, height: 12, borderRadius: 6, backgroundColor: COLORS.accent }} />
      </div>
    </div>
  );
};

// What he says, with a tail pointing down at him.
export const Bubble: React.FC<{ text: string }> = ({ text: line }) => (
  <div style={{ ...text, position: "relative", padding: "14px 26px", borderRadius: 22, backgroundColor: BRAND.paper, color: BRAND.navy, fontSize: 42 }}>
    {line}
    <div style={{ position: "absolute", left: "50%", bottom: -12, width: 28, height: 28, marginLeft: -14, backgroundColor: BRAND.paper, transform: "rotate(45deg)" }} />
  </div>
);

// The air as a strip of time. Its width is proportional to how long each one talks.
const STRIP = { left: 90, width: 900, top: 1160, frames: 430 };
export const Air: React.FC<{ f: number; from: number; talks: Talk[]; farName: string }> = ({ f, from, talks, farName }) => {
  const px = STRIP.width / STRIP.frames;
  return (
    <div style={{ position: "absolute", left: STRIP.left, top: STRIP.top, width: STRIP.width }}>
      <div style={{ ...text, display: "flex", gap: 40, fontSize: 38, color: COLORS.fg }}>
        <span>誰在講話</span>
        <span><span style={{ color: COLOR.you }}>■</span> 你</span>
        <span><span style={{ color: COLOR.far }}>■</span> {farName}</span>
      </div>
      <div style={{ position: "relative", marginTop: 18, height: 96, borderRadius: 18, backgroundColor: COLORS.surface, overflow: "hidden" }}>
        {talks.filter((t) => t.from >= from && t.from <= f).map((t) => (
          <div
            key={`${t.who}${t.from}`}
            style={{
              position: "absolute",
              left: 10 + (t.from - from) * px,
              width: (Math.min(f, t.to) - t.from) * px,
              top: 0,
              height: 96,
              borderRadius: 6,
              backgroundColor: COLOR[t.who],
            }}
          />
        ))}
      </div>
    </div>
  );
};
