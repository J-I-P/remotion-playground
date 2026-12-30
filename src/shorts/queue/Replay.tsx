// Build it: six photos over one real QUIC connection, one packet lost on the
// way. One square per piece, one row per photo, slowed down. First all photos on
// one stream, then one stream each. From docs/evidence/QueueShort/.
import { useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../../brand/tokens";
import { fade } from "../../story/anim";
import type { Caption } from "../../story/Captions";
import type { Sfx } from "../../story/StoryShort";
import { ONE, OWN, type Piece } from "./measured";
import { Photo } from "./photos";

const FPS = 30;
const SLOW = 6; // times slower than it happened
const GO = 150;
// Time stops for a moment just before the lost piece gets here the second time.
const PAUSE = 80;
const STOP = Math.min(...[ONE, OWN].map((l) => Math.max(...l.map((p, i) => (i + 1 < l.length && p[2] > l[i + 1][2] ? p[2] : 0))))) - 0.01;
const at = (s: number) => GO + s * SLOW * FPS + (s > STOP ? PAUSE : 0);
const DONE = Math.ceil(at(Math.max(...[...ONE, ...OWN].map((p) => p[3])))) + 4;

// The lost piece is the one that arrives after the piece sent behind it.
const LOST = ONE.findIndex((p, i) => i + 1 < ONE.length && p[2] > ONE[i + 1][2]);
const NEXT = at(ONE[LOST + 1][2]);
const held = (p: Piece) => p[3] - p[2] > 0.01; // here, but not usable yet
const HELD = new Set(ONE.filter(held).map((p) => p[0])).size;

const line = (from: number, to: number, text: string): Caption => ({ from, to, label: "// Build it", text });
export const REPLAY = {
  len: DONE + 260,
  captions: [
    line(0, GO, "真的測一次：寄 6 張圖\n路上只弄丟「1 塊」"),
    line(GO, NEXT - 10, "一排是一張圖\n到一塊，就亮一格"),
    line(NEXT - 10, DONE, "橘色是「掉了」的那塊\n白框是到了，卻還不能用"),
    line(DONE, DONE + 125, `共用一條：掉 1 塊\n另外「${HELD} 張圖」也跟著等`),
    line(DONE + 125, DONE + 260, "各排各的：一樣掉 1 塊\n只有「那一張」在等"),
  ],
  sfx: [
    { file: "click.wav", at: GO, volume: 0.6 },
    { file: "alert.wav", at: Math.round(NEXT), volume: 0.35 },
    { file: "pop.wav", at: Math.round(at(ONE[LOST][3])), volume: 0.4 },
    { file: "success.wav", at: DONE + 125, volume: 0.45 },
  ] satisfies Sfx[],
};

const LANES: { title: string; list: Piece[]; waits: number; lit: [number, number] }[] = [
  { title: "6 張圖共用一條", list: ONE, waits: HELD + 1, lit: [DONE, DONE + 125] },
  { title: "每張圖各排各的", list: OWN, waits: new Set(OWN.filter(held).map((p) => p[0])).size + 1, lit: [DONE + 125, DONE + 1000] },
];

const [W, H] = [94, 60];
export const Replay: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {LANES.map((lane, k) => {
        const lit = f >= lane.lit[0] && f < lane.lit[1];
        return (
          <div
            key={lane.title}
            style={{
              position: "absolute",
              left: 80,
              top: 420 + k * 512,
              width: 920,
              height: 484,
              boxSizing: "border-box",
              borderRadius: 26,
              backgroundColor: COLORS.surface,
              border: `4px solid ${lit ? COLORS.accent : COLORS.border}`,
              opacity: fade(f, 8 + k * 14, 20 + k * 14),
            }}
          >
            <div style={{ position: "absolute", top: 18, left: 36, right: 36, display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: FONTS.body, fontWeight: 700 }}>
              <span style={{ fontSize: 44, color: COLORS.fg }}>{lane.title}</span>
              <span style={{ fontSize: 40, color: COLORS.accent, opacity: fade(f, DONE, DONE + 10) }}>{`${lane.waits} 張圖在等`}</span>
            </div>
            {[0, 1, 2, 3, 4, 5].map((p) => (
              <div key={p} style={{ position: "absolute", left: 36, top: 92 + p * H, borderRadius: 6, overflow: "hidden" }}>
                <Photo k={p} width={66} />
              </div>
            ))}
            <svg width={W * 8} height={H * 6} style={{ position: "absolute", left: 122, top: 88 }}>
              {lane.list.map((p, i) => {
                const [x, y] = [p[1] * W + 5, p[0] * H + 5];
                const here = f >= at(p[2]);
                const usable = f >= at(p[3]);
                const lost = i === LOST;
                const gone = lost && !usable && f >= NEXT;
                const waited = held(p) || lost;
                return (
                  <rect
                    key={i}
                    x={x + 3}
                    y={y + 1}
                    width={W - 12}
                    height={H - 13}
                    rx={8}
                    fill={gone ? COLORS.accent : usable ? COLORS.muted : COLORS.border}
                    stroke={(here && !usable) || (usable && waited && f >= DONE) ? (lost ? COLORS.accent : COLORS.fg) : "none"}
                    strokeWidth={6}
                  />
                );
              })}
            </svg>
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 1450, left: 80, right: 80, textAlign: "center", opacity: fade(f, 40, 54) }}>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 38, color: COLORS.fg }}>{`實測紀錄，放慢 ${SLOW} 倍，掉塊時暫停一下`}</div>
        <div style={{ marginTop: 12, fontFamily: FONTS.body, fontSize: 32, lineHeight: 1.5, color: COLORS.muted }}>
          同一台電腦上的 QUIC 連線，圖片用測試資料代替
          <br />
          兩次都故意弄丟同一塊，畫面是中間那一段
        </div>
      </div>
    </>
  );
};
