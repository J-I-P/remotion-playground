// Build it: one real transfer over a road that shuffles packets, slowed down.
// Left: the photo in the order the packets reached the other computer.
// Right: in the order the program there read them. Both orders come from
// docs/evidence/OrderShort/ (kernel TCP on both ends).
import { useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { fade, pop } from "../../story/anim";
import type { Caption } from "../../story/Captions";
import type { Sfx } from "../../story/StoryShort";
import { ARRIVED, LATE, READ } from "./measured";
import { Piece } from "./Photo";

const GO = 130;
const RUN = 300; // frames for the whole transfer
const first = Math.min(ARRIVED[0][0], READ[0][0]);
const last = Math.max(ARRIVED[ARRIVED.length - 1][0], READ[READ.length - 1][0]);
export const SLOWER = Math.round(RUN / 30 / (last - first));
const DONE = GO + RUN;

const line = (from: number, to: number, text: string): Caption => ({ from, to, label: "// Build it", text });
export const REPLAY = {
  len: DONE + 190,
  captions: [
    line(0, GO, "真的測一次：100 封信\n故意讓一些信「繞路」"),
    line(GO, GO + 150, "左邊照「到的順序」拼\n很快就亂了"),
    line(GO + 150, DONE + 10, "右邊是程式拿到的\n有缺號就「等一下」"),
    line(DONE + 10, DONE + 190, `${LATE} 封比後面的信還晚到\n程式拿到的「一格都沒錯」`),
  ],
  sfx: [
    { file: "click.wav", at: GO, volume: 0.6 },
    { file: "success.wav", at: DONE + 6, volume: 0.45 },
  ] satisfies Sfx[],
};

const SIDE = 10;
const CELL = 42;
const LANES = [
  { title: "照到的順序拼", list: ARRIVED, good: false },
  { title: "程式拿到的", list: READ, good: true },
];

export const Replay: React.FC = () => {
  const f = useCurrentFrame();
  const now = first + ((f - GO) / RUN) * (last - first);
  return (
    <>
      {LANES.map((lane, k) => {
        const here = f < GO ? [] : lane.list.filter(([t]) => t <= now + 1e-9);
        const wrong = here.filter(([, n], i) => n !== i + 1).length;
        const lit = lane.good && f >= DONE;
        return (
          <div
            key={lane.title}
            style={{
              position: "absolute",
              left: 70 + k * 480,
              top: 480,
              width: 460,
              height: 700,
              boxSizing: "border-box",
              padding: "26px 16px",
              borderRadius: 26,
              backgroundColor: COLORS.surface,
              border: `4px solid ${lit ? COLORS.accent : COLORS.border}`,
              opacity: fade(f, 8 + k * 14, 20 + k * 14),
            }}
          >
            <div style={{ textAlign: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 44, color: COLORS.fg }}>{lane.title}</div>
            <div style={{ position: "relative", width: SIDE * CELL, height: SIDE * CELL, marginTop: 24, backgroundColor: BRAND.navy }}>
              {here.map(([, n], i) => (
                <div key={i} style={{ position: "absolute", left: (i % SIDE) * CELL, top: Math.floor(i / SIDE) * CELL }}>
                  <Piece n={n} side={SIDE} size={CELL} />
                </div>
              ))}
            </div>
            <div style={{ marginTop: 26, textAlign: "center", fontFamily: FONTS.body, fontSize: 36, color: COLORS.muted }}>{`${here.length} / 100 封`}</div>
            <div style={{ marginTop: 6, textAlign: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 40, color: wrong ? COLORS.accent : COLORS.fg }}>
              {here.length ? (wrong ? `${wrong} 格放錯` : "全都放對") : " "}
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 1240, left: 80, right: 80, textAlign: "center", opacity: fade(f, 40, 54) }}>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 38, color: COLORS.fg }}>{`實測紀錄，放慢約 ${SLOWER} 倍`}</div>
        <div style={{ marginTop: 12, fontFamily: FONTS.body, fontSize: 32, lineHeight: 1.5, color: COLORS.muted }}>
          電腦上模擬的網路，約 3 成的信走慢路
          <br />
          平常的網路不會亂得這麼厲害
        </div>
      </div>
      <div style={{ position: "absolute", top: 1440, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${pop(f, DONE + 14)})` }}>
        <div style={{ padding: "14px 30px", borderRadius: 16, backgroundColor: COLORS.accent, color: COLORS.onAccent, fontFamily: FONTS.body, fontWeight: 700, fontSize: 48 }}>順序亂了，照片沒亂</div>
      </div>
    </>
  );
};
