// The router of this episode, packet by packet. Everything is worked out one tick at
// a time (one packet leaves per tick); the drawing only glides between two ticks.
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { fade, lerp, prog, type XY } from "../../story/anim";
import { At } from "../../story/cast";

export type Kind = "video" | "web" | "upload";
export const KINDS: { kind: Kind; name: string; y: number; color: string }[] = [
  { kind: "video", name: "視訊", y: 550, color: COLORS.accent },
  { kind: "web", name: "網頁", y: 740, color: BRAND.paper },
  { kind: "upload", name: "上傳", y: 930, color: BRAND.slateLight },
];
const ROW: Record<Kind, number> = { video: 550, web: 740, upload: 930 };
const COLOR: Record<Kind, string> = { video: COLORS.accent, web: BRAND.paper, upload: BRAND.slateLight };
const BOX = { x: 262, right: 800, top: 460, bottom: 1020 };
const slotX = (s: number) => 752 - s * 68;
const FULL = 7;

type Packet = { id: number; kind: Kind };
type State = { at: Map<number, XY>; dropped?: number };
const ONE_LINE: Kind[] = ["upload", "upload", "video", "upload", "upload", "upload", "upload", "web", "upload", "upload"];

// One line up to `sortAt`, then a line each, taking turns. At `dropAt` the long line
// loses one packet, and its sender slows down.
export const simulate = (sortAt: number, dropAt: number, ticks: number) => {
  const kinds = new Map<number, Kind>();
  const states: State[] = [];
  let next = 0;
  const make = (kind: Kind): Packet => {
    kinds.set(next, kind);
    return { id: next++, kind };
  };
  const line: Packet[] = [];
  while (line.length < FULL) line.push(make(ONE_LINE[next % ONE_LINE.length]));
  const lines: Record<Kind, Packet[]> = { video: [], web: [], upload: [] };
  let last: Kind = "upload";
  for (let n = 0; n <= ticks; n++) {
    let dropped: number | undefined;
    if (n < sortAt) {
      if (n > 0) {
        line.shift();
        line.push(make(ONE_LINE[next % ONE_LINE.length]));
      }
      states.push({ at: new Map(line.map((p, i) => [p.id, { x: slotX(i), y: ROW.web }])) });
      continue;
    }
    if (n === sortAt) line.forEach((p) => lines[p.kind].push(p));
    else {
      const order: Kind[] = ["video", "web", "upload"];
      const from: number = order.indexOf(last) + 1;
      const turn: Kind | undefined = [...order.slice(from), ...order.slice(0, from)].find((k) => lines[k].length);
      if (turn) {
        lines[turn].shift();
        last = turn;
      }
      if (n === dropAt) dropped = lines.upload.shift()?.id;
      if ((n - sortAt) % 3 === 2) lines.video.push(make("video"));
      if ((n - sortAt) % 7 === 4) lines.web.push(make("web"));
      while (lines.upload.length < (n < dropAt ? FULL : 3)) lines.upload.push(make("upload"));
    }
    states.push({ dropped, at: new Map((["video", "web", "upload"] as const).flatMap((k) => lines[k].map((p, i): [number, XY] => [p.id, { x: slotX(i), y: ROW[k] }]))) });
  }
  return { states, kinds };
};

export const Bit: React.FC<{ kind: Kind; size?: number }> = ({ kind, size = 52 }) => (
  <div style={{ width: size, height: size, boxSizing: "border-box", borderRadius: 11, backgroundColor: COLOR[kind], border: `3px solid ${BRAND.navy}` }} />
);

export const Router: React.FC<{ sim: ReturnType<typeof simulate>; tick: number; sorted: number; hot?: Kind }> = ({ sim, tick, sorted, hot }) => {
  const n = Math.min(Math.floor(tick), sim.states.length - 2);
  const a = sim.states[n];
  const b = sim.states[n + 1];
  const p = prog(tick - n, [0, 0.7]);
  const ids = [...new Set([...a.at.keys(), ...b.at.keys()])];
  return (
    <>
      {KINDS.map((k) => (
        <div key={k.kind} style={{ position: "absolute", left: 40, top: k.y - 56, width: 176, height: 112, boxSizing: "border-box", borderRadius: 22, backgroundColor: COLORS.surface, border: `5px solid ${k.color}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 46, color: COLORS.fg }}>
          {k.name}
        </div>
      ))}
      <div style={{ position: "absolute", left: BOX.x, top: BOX.top, width: BOX.right - BOX.x, height: BOX.bottom - BOX.top, boxSizing: "border-box", borderRadius: 30, border: `5px solid ${BRAND.slate}` }} />
      <At x={(BOX.x + BOX.right) / 2} y={BOX.bottom + 40}>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 40, color: COLORS.fg, whiteSpace: "nowrap" }}>路由器</div>
      </At>
      {KINDS.map((k) => (
        <div key={k.kind} style={{ position: "absolute", left: BOX.x + 24, top: k.y - 46, width: BOX.right - BOX.x - 34, height: 92, borderRadius: 20, backgroundColor: COLORS.surface, boxShadow: hot === k.kind ? `0 0 0 5px ${COLORS.accent}` : "none", opacity: k.kind === "web" ? 1 : sorted }} />
      ))}
      <div style={{ position: "absolute", left: BOX.right - 8, top: 690, width: 14, height: 100, borderRadius: 7, backgroundColor: COLORS.fg }} />
      <div style={{ position: "absolute", left: 890, top: 650, width: 150, height: 180, boxSizing: "border-box", borderRadius: 26, backgroundColor: COLORS.surface, border: `5px solid ${BRAND.slateLight}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 44, color: COLORS.fg }}>網路</div>
      {ids.map((id) => {
        const kind = sim.kinds.get(id)!;
        const from = a.at.get(id) ?? { x: 216, y: ROW[kind] };
        const to = b.at.get(id);
        const lost = b.dropped === id;
        const q = to ? p : prog(tick - n, [0, 1]);
        const out = lost ? { x: from.x - 40, y: from.y + 210 } : { x: 900, y: 740 };
        const spot = lerp(from, to ?? out, q);
        const opacity = to ? (a.at.has(id) ? 1 : fade(q, 0, 0.3)) : 1 - fade(q, 0.75, 1);
        return (
          <At key={id} {...spot}>
            <div style={{ position: "relative", opacity }}>
              <Bit kind={kind} />
              {lost && (
                <svg width={52} height={52} viewBox="0 0 52 52" style={{ position: "absolute", inset: 0 }}>
                  <path d="M10 10 L42 42 M42 10 L10 42" stroke={COLORS.accent} strokeWidth={9} strokeLinecap="round" />
                </svg>
              )}
            </div>
          </At>
        );
      })}
    </>
  );
};
