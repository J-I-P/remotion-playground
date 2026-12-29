// Build it: one real transfer, replayed at real speed from the capture in
// docs/evidence/CongestionShort/ (Linux 6.18, kernel TCP with CUBIC on both ends). The road gets
// narrow at NARROW_AT and wide again at WIDE_AT; nothing tells the sender.
import { useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../../brand/tokens";
import { fade } from "../../story/anim";
import type { Caption } from "../../story/Captions";
import type { Sfx } from "../../story/StoryShort";
import { DROPS, IN_FLIGHT, NARROW_AT, STEP, WIDE_AT } from "./measured";

const FPS = 30;
const FROM = 2; // seconds of the capture skipped: the start of the transfer
const TO = IN_FLIGHT.length * STEP;
const GO = 130; // the replay starts
const at = (sec: number) => GO + Math.round((sec - FROM) * FPS);
const DONE = at(TO);

const BUILD = "// Build it";
const line = (from: number, to: number, text: string): Caption => ({ from, to, label: BUILD, text });

export const REPLAY = {
  len: DONE + 60,
  captions: [
    line(0, GO, "真的測一次：傳到一半\n偷偷把路「變窄」"),
    line(GO, at(NARROW_AT), "一開始路很寬\n一次有幾十封在路上"),
    line(at(NARROW_AT), at(NARROW_AT + 3), "路變窄，信開始掉\n不到 1 秒就「減掉一半多」"),
    line(at(NARROW_AT + 3), at(WIDE_AT), "沒有人通知它\n它自己「邊試邊調」"),
    line(at(WIDE_AT), DONE + 60, "路恢復了，也沒人告訴它\n它一點一點「加回來」"),
  ],
  sfx: [
    { file: "click.wav", at: GO, volume: 0.6 },
    { file: "alert.wav", at: at(NARROW_AT), volume: 0.35 },
    { file: "confirm.wav", at: at(WIDE_AT), volume: 0.4 },
    { file: "success.wav", at: DONE, volume: 0.4 },
  ] satisfies Sfx[],
};

const BOX = { left: 80, top: 440, width: 920 };
const PLOT = { left: 100, top: 250, width: 780, height: 460 };
const MAX = Math.ceil(Math.max(...IN_FLIGHT) / 20) * 20;
const px = (sec: number) => PLOT.left + ((sec - FROM) / (TO - FROM)) * PLOT.width;
const py = (n: number) => PLOT.top + PLOT.height * (1 - n / MAX);
const valueAt = (sec: number) => IN_FLIGHT[Math.min(IN_FLIGHT.length - 1, Math.max(0, Math.floor(sec / STEP)))];

export const Replay: React.FC = () => {
  const f = useCurrentFrame();
  const now = Math.min(TO, FROM + Math.max(0, f - GO) / FPS);
  const narrow = now >= NARROW_AT && now < WIDE_AT;
  const first = Math.round(FROM / STEP);
  const points = IN_FLIGHT.slice(first)
    .map((v, i) => [(first + i) * STEP, v])
    .filter(([t]) => t <= now)
    .map(([t, v]) => `${px(t)},${py(v)}`);
  const text = { fontFamily: FONTS.body, fontSize: 30, fill: COLORS.muted };
  return (
    <>
      <div
        style={{
          position: "absolute",
          ...BOX,
          height: 860,
          borderRadius: 26,
          backgroundColor: COLORS.surface,
          border: `4px solid ${narrow ? COLORS.accent : COLORS.border}`,
          boxSizing: "border-box",
          opacity: fade(f, 8, 20),
        }}
      >
        <div style={{ position: "absolute", top: 34, left: 40, right: 40, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 36, color: COLORS.muted }}>同時在路上的信</div>
            <div style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 92, lineHeight: 1.15, color: COLORS.fg }}>
              {f >= GO ? Math.round(valueAt(now)) : "--"}
              <span style={{ fontFamily: FONTS.body, fontSize: 40 }}> 封</span>
            </div>
          </div>
          <div
            style={{
              padding: "16px 30px",
              borderRadius: 18,
              fontFamily: FONTS.body,
              fontWeight: 700,
              fontSize: 46,
              backgroundColor: narrow ? COLORS.accent : "rgba(255,255,255,0.10)",
              color: narrow ? COLORS.onAccent : COLORS.fg,
            }}
          >
            {narrow ? "路變窄了" : now >= WIDE_AT ? "路恢復了" : "路很寬"}
          </div>
        </div>
        <svg width={BOX.width} height={860} style={{ position: "absolute", left: -4, top: -4 }}>
          <rect x={px(NARROW_AT)} y={PLOT.top} width={Math.max(0, px(Math.min(now, WIDE_AT)) - px(NARROW_AT))} height={PLOT.height} fill="rgba(255,106,0,0.14)" />
          {[0, MAX / 2, MAX].map((v) => (
            <g key={v}>
              <line x1={PLOT.left} x2={PLOT.left + PLOT.width} y1={py(v)} y2={py(v)} stroke={COLORS.border} strokeWidth={3} />
              <text x={PLOT.left - 16} y={py(v) + 11} textAnchor="end" {...text}>{v}</text>
            </g>
          ))}
          {points.length > 1 && <polyline points={points.join(" ")} fill="none" stroke={COLORS.fg} strokeWidth={6} strokeLinejoin="round" />}
          {DROPS.filter((d) => d >= FROM && d <= now).map((d, i) => (
            <rect key={i} x={px(d) - 2} y={py(0) + 14} width={4} height={34} fill={COLORS.accent} />
          ))}
          <text x={PLOT.left} y={py(0) + 92} {...text}>
            <tspan fill={COLORS.accent}>▎</tspan>有信被丟掉
          </text>
          <text x={PLOT.left + PLOT.width} y={py(0) + 92} textAnchor="end" {...text}>{`過了 ${(now - FROM).toFixed(1)} 秒`}</text>
        </svg>
      </div>
      <div style={{ position: "absolute", top: 1345, left: 80, right: 80, textAlign: "center", opacity: fade(f, 40, 54) }}>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 38, color: COLORS.fg }}>實測紀錄，原速重播</div>
        <div style={{ marginTop: 12, fontFamily: FONTS.body, fontSize: 32, lineHeight: 1.5, color: COLORS.muted }}>
          電腦上模擬的網路，略過開頭 2 秒的加速
          <br />
          這次用的做法叫 CUBIC，加減幅度和前面的例子不同
        </div>
      </div>
    </>
  );
};
