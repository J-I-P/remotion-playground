// Build it: the same 250 video frames sent twice over the same road, which
// drops the same 13 frames. One bar per frame: how late it was. Replayed at
// real speed from docs/evidence/UdpShort/ (kernel TCP and UDP on both ends).
import { useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../../brand/tokens";
import { fade } from "../../story/anim";
import type { Caption } from "../../story/Captions";
import type { Sfx } from "../../story/StoryShort";
import { LOST, type Read, TCP, TCP_OVER_100MS, UDP, UDP_OVER_100MS } from "./measured";

const FPS = 30;
const GO = 130;
const END = Math.max(...[...TCP, ...UDP].map((r) => r?.[0] ?? 0));
const DONE = GO + Math.ceil(END * FPS);
const EVERY = 0.04; // a frame is sent every 40 ms

const line = (from: number, to: number, text: string): Caption => ({ from, to, label: "// Build it", text });
export const REPLAY = {
  len: DONE + 250,
  captions: [
    line(0, GO, `真的測一次：${TCP.length} 格畫面\n兩種寄法，掉同樣的 ${LOST} 格`),
    line(GO, GO + 150, "一條代表一格畫面\n越高就是「越晚到」"),
    line(GO + 150, DONE + 5, "上面停下來補\n後面的格子也跟著「遲到」"),
    line(DONE + 5, DONE + 125, `停下來補：一格都沒少\n但有 ${TCP_OVER_100MS} 格「明顯遲到」`),
    line(DONE + 125, DONE + 250, `掉了就跳過：少 ${LOST} 格\n其他的「全都準時」`),
  ],
  sfx: [
    { file: "click.wav", at: GO, volume: 0.6 },
    { file: "confirm.wav", at: DONE + 5, volume: 0.4 },
    { file: "success.wav", at: DONE + 125, volume: 0.45 },
  ] satisfies Sfx[],
};

const PLOT = { left: 36, width: 848, height: 190 };
const MAX = 400; // ms
const LANES: { title: string; list: Read[]; late: number; lit: [number, number] }[] = [
  { title: "停下來補（TCP）", list: TCP, late: TCP_OVER_100MS, lit: [DONE + 5, DONE + 125] },
  { title: "掉了就跳過（UDP）", list: UDP, late: UDP_OVER_100MS, lit: [DONE + 125, DONE + 1000] },
];

export const Replay: React.FC = () => {
  const f = useCurrentFrame();
  const now = (f - GO) / FPS;
  const step = PLOT.width / TCP.length;
  return (
    <>
      {LANES.map((lane, k) => {
        const lit = f >= lane.lit[0] && f < lane.lit[1];
        const got = lane.list.filter((r) => r && r[0] <= now).length;
        const missing = lane.list.filter((r, i) => !r && now > i * EVERY + 0.1).length;
        return (
          <div
            key={lane.title}
            style={{
              position: "absolute",
              left: 80,
              top: 440 + k * 440,
              width: 920,
              height: 410,
              boxSizing: "border-box",
              borderRadius: 26,
              backgroundColor: COLORS.surface,
              border: `4px solid ${lit ? COLORS.accent : COLORS.border}`,
              opacity: fade(f, 8 + k * 14, 20 + k * 14),
            }}
          >
            <div style={{ position: "absolute", top: 24, left: 36, right: 36, display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: FONTS.body, fontWeight: 700 }}>
              <span style={{ fontSize: 44, color: COLORS.fg }}>{lane.title}</span>
              <span style={{ fontSize: 34, color: COLORS.muted }}>{`收到 ${got} 格`}</span>
            </div>
            <svg width={920} height={250} style={{ position: "absolute", left: -4, top: 92 }}>
              <line x1={PLOT.left} x2={PLOT.left + PLOT.width} y1={PLOT.height} y2={PLOT.height} stroke={COLORS.border} strokeWidth={3} />
              {lane.list.map((r, i) => {
                const x = PLOT.left + i * step;
                if (!r) return now > i * EVERY + 0.1 && <rect key={i} x={x} y={PLOT.height + 10} width={step - 0.4} height={26} fill={COLORS.accent} />;
                if (r[0] > now) return null;
                const h = (r[1] / MAX) * PLOT.height;
                return <rect key={i} x={x} y={PLOT.height - h} width={step - 0.4} height={h} fill={r[1] > 100 ? COLORS.accent : COLORS.muted} />;
              })}
            </svg>
            <div style={{ position: "absolute", bottom: 22, left: 36, right: 36, display: "flex", justifyContent: "space-between", fontFamily: FONTS.body, fontWeight: 700, fontSize: 34 }}>
              <span style={{ color: missing ? COLORS.accent : COLORS.muted }}>{`少了 ${missing} 格`}</span>
              <span style={{ color: COLORS.muted, opacity: fade(f, DONE, DONE + 10) }}>{`明顯遲到 ${lane.late} 格`}</span>
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 1345, left: 80, right: 80, textAlign: "center", opacity: fade(f, 40, 54) }}>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 38, color: COLORS.fg }}>實測紀錄，原速重播</div>
        <div style={{ marginTop: 12, fontFamily: FONTS.body, fontSize: 32, lineHeight: 1.5, color: COLORS.muted }}>
          電腦上模擬的網路和畫面，不是真的視訊
          <br />
          正常約 0.05 秒到，超過 0.1 秒算明顯遲到
        </div>
      </div>
    </>
  );
};
