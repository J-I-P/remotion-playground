// Build it: the same 250 frames sent twice over a road that loses the same
// parts, without and with one backup part per frame. One square per frame, at
// real speed, from docs/evidence/FecShort/ (real UDP sockets, simulated road).
import { useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../../brand/tokens";
import { fade } from "../../story/anim";
import type { Caption } from "../../story/Captions";
import type { Sfx } from "../../story/StoryShort";
import { BACKUP, EVERY_S, PLAIN } from "./measured";

const FPS = 30;
const GO = 150;
const DONE = GO + Math.ceil(PLAIN.length * EVERY_S * FPS) + 3;
const count = (s: string, letter: string) => s.split(letter).length - 1;
const [LOST, LEFT, FIXED] = [count(PLAIN, "x"), count(BACKUP, "x"), count(BACKUP, "r")];

const line = (from: number, to: number, text: string): Caption => ({ from, to, label: "// Build it", text });
export const REPLAY = {
  len: DONE + 270,
  captions: [
    line(0, GO, `真的測一次：寄 ${PLAIN.length} 格\n每格切 4 塊，路上隨機掉`),
    line(GO, GO + 150, "一個方格是一格畫面\n橘色就是「破掉」了"),
    line(GO + 150, DONE + 5, "下面多寄了一塊備份\n白框是「算回來」的"),
    line(DONE + 5, DONE + 125, `沒有備份\n${LOST} 格「破掉」`),
    line(DONE + 125, DONE + 270, `多寄一塊備份\n只剩 ${LEFT} 格「破掉」`),
  ],
  sfx: [
    { file: "click.wav", at: GO, volume: 0.6 },
    { file: "alert.wav", at: DONE + 5, volume: 0.35 },
    { file: "success.wav", at: DONE + 125, volume: 0.45 },
  ] satisfies Sfx[],
};

const COLS = 25;
const CELL = 33.6;
const LANES: { title: string; list: string; note: string; lit: [number, number] }[] = [
  { title: "只寄 4 塊", list: PLAIN, note: "掉一塊就破", lit: [DONE + 5, DONE + 125] },
  { title: "4 塊＋1 塊備份", list: BACKUP, note: `算回來 ${FIXED} 格`, lit: [DONE + 125, DONE + 1000] },
];

export const Replay: React.FC = () => {
  const f = useCurrentFrame();
  const shown = Math.floor((f - GO) / FPS / EVERY_S) + 1;
  return (
    <>
      {LANES.map((lane, k) => {
        const lit = f >= lane.lit[0] && f < lane.lit[1];
        const broken = count(lane.list.slice(0, Math.max(0, shown)), "x");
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
            <div style={{ position: "absolute", top: 20, left: 36, right: 36, display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: FONTS.body, fontWeight: 700 }}>
              <span style={{ fontSize: 44, color: COLORS.fg }}>{lane.title}</span>
              <span style={{ fontSize: 40, color: broken ? COLORS.accent : COLORS.muted }}>{`破掉 ${broken} 格`}</span>
            </div>
            <svg width={848} height={340} style={{ position: "absolute", left: 32, top: 84 }}>
              {[...lane.list].map((c, i) => {
                const on = i < shown;
                const [x, y] = [4 + (i % COLS) * CELL, 2 + Math.floor(i / COLS) * CELL];
                return (
                  <rect
                    key={i}
                    x={x}
                    y={y}
                    width={CELL - 7}
                    height={CELL - 7}
                    rx={5}
                    fill={!on ? COLORS.border : c === "x" ? COLORS.accent : COLORS.muted}
                    stroke={on && c === "r" ? COLORS.fg : "none"}
                    strokeWidth={5}
                  />
                );
              })}
            </svg>
            <div style={{ position: "absolute", bottom: 8, right: 36, fontFamily: FONTS.body, fontWeight: 700, fontSize: 32, color: COLORS.muted, opacity: fade(f, DONE, DONE + 10) }}>{lane.note}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 1450, left: 80, right: 80, textAlign: "center", opacity: fade(f, 40, 54) }}>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 38, color: COLORS.fg }}>實測紀錄，原速重播</div>
        <div style={{ marginTop: 12, fontFamily: FONTS.body, fontSize: 32, lineHeight: 1.5, color: COLORS.muted }}>
          電腦上模擬的網路和資料，每塊有 3% 機率掉
          <br />
          兩次掉的資料塊一樣，備份多用四分之一流量
        </div>
      </div>
    </>
  );
};
