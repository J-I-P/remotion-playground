// Build it: the same upload twice, and the sender's address changes half way.
// One square per piece. TCP needs a second connection, QUIC stays on its first.
// From docs/evidence/MigrateShort/ (real connections, two addresses of one computer).
import { useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { fade, pop } from "../../story/anim";
import type { Caption } from "../../story/Captions";
import type { Sfx } from "../../story/StoryShort";
import { type Piece, QUIC, TCP } from "./measured";

const FPS = 30;
const SLOW = 2; // times slower than it happened
const GO = 150;
const at = (s: number) => GO + s * SLOW * FPS;
const DONE = Math.ceil(at(Math.max(...[...TCP, ...QUIC].map((p) => p[0])))) + 4;
const MOVED = Math.round(at(Math.min(...[TCP, QUIC].map((l) => l.find((p) => p[1])?.[0] ?? 0))));
const connections = (l: readonly Piece[]) => new Set(l.map((p) => p[2])).size;

const line = (from: number, to: number, text: string): Caption => ({ from, to, label: "// Build it", text });
export const REPLAY = {
  len: DONE + 260,
  captions: [
    line(0, GO, `真的測一次：傳 ${QUIC.length} 塊\n傳到一半就「換地址」`),
    line(GO, MOVED, "一個方格是一塊\n灰色從舊地址來"),
    line(MOVED, DONE, "白色從新地址來\n橘色是「另開一條」連線"),
    line(DONE, DONE + 125, `TCP：地址一換\n變成「${connections(TCP)} 條連線」`),
    line(DONE + 125, DONE + 260, `QUIC：地址一樣換了\n從頭到尾「${connections(QUIC)} 條連線」`),
  ],
  sfx: [
    { file: "click.wav", at: GO, volume: 0.6 },
    { file: "alert.wav", at: MOVED, volume: 0.35 },
    { file: "success.wav", at: DONE + 125, volume: 0.45 },
  ] satisfies Sfx[],
};

const COLS = 25;
const CELL = 33.6;
const LANES: { title: string; list: Piece[]; lit: [number, number] }[] = [
  { title: "TCP", list: TCP, lit: [DONE, DONE + 125] },
  { title: "QUIC", list: QUIC, lit: [DONE + 125, DONE + 1000] },
];

export const Replay: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {LANES.map((lane, k) => {
        const lit = f >= lane.lit[0] && f < lane.lit[1];
        const here = lane.list.filter((p) => f >= at(p[0]));
        const n = connections(here);
        return (
          <div
            key={lane.title}
            style={{
              position: "absolute",
              left: 80,
              top: 430 + k * 480,
              width: 920,
              height: 440,
              boxSizing: "border-box",
              borderRadius: 26,
              backgroundColor: COLORS.surface,
              border: `4px solid ${lit ? COLORS.accent : COLORS.border}`,
              opacity: fade(f, 8 + k * 14, 20 + k * 14),
            }}
          >
            <div style={{ position: "absolute", top: 26, left: 36, right: 36, display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: FONTS.body, fontWeight: 700 }}>
              <span style={{ fontSize: 48, color: COLORS.fg }}>{lane.title}</span>
              <span style={{ fontSize: 42, color: n > 1 ? COLORS.accent : COLORS.fg, opacity: n ? 1 : 0 }}>{`伺服器看到 ${n} 條連線`}</span>
            </div>
            <svg width={848} height={276} style={{ position: "absolute", left: 32, top: 118 }}>
              {lane.list.map((p, i) => (
                <rect
                  key={i}
                  x={4 + (i % COLS) * CELL}
                  y={2 + Math.floor(i / COLS) * CELL}
                  width={CELL - 7}
                  height={CELL - 7}
                  rx={5}
                  fill={f < at(p[0]) ? COLORS.border : p[2] > 1 ? COLORS.accent : p[1] ? BRAND.paper : COLORS.muted}
                />
              ))}
            </svg>
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 384, right: 90, transform: `scale(${pop(f, MOVED)})`, padding: "6px 18px", borderRadius: 12, backgroundColor: BRAND.paper, color: BRAND.navy, fontFamily: FONTS.body, fontWeight: 700, fontSize: 34 }}>換地址了</div>
      <div style={{ position: "absolute", top: 1400, left: 80, right: 80, textAlign: "center", opacity: fade(f, 40, 54) }}>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 38, color: COLORS.fg }}>{`實測紀錄，放慢 ${SLOW} 倍`}</div>
        <div style={{ marginTop: 12, fontFamily: FONTS.body, fontSize: 32, lineHeight: 1.5, color: COLORS.muted }}>
          同一台電腦上的兩個地址，檔案用測試資料代替
          <br />
          TCP 是程式自己重新連線，才把剩下的傳完
        </div>
      </div>
    </>
  );
};
