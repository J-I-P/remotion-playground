// The Build it part this episode used to have. Not in the short any more: kept for a
// long film, and playable as "WindowShort-Replay" in the studio.
import { useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../../brand/tokens";
import { fade, pop } from "../../story/anim";
import type { Caption } from "../../story/Captions";
import { Tag } from "../../story/cards";
import { At } from "../../story/cast";
import type { Sfx } from "../../story/StoryShort";
import { Scene } from "../parts";
import { ONE_AT_A_TIME, WINDOWED } from "./measured";

const FPS = 30;
const LEN = 655;
const RACE = 135; // the two transfers start
const raceEnd = RACE + Math.round(ONE_AT_A_TIME[99] * FPS);
const line = (from: number, to: number, text: string): Caption => ({ from, to, label: "// Build it", text });
export const REPLAY = {
  len: LEN,
  captions: [
    line(0, RACE, "真的測一次\n同樣 100 封，看誰先寄完"),
    line(RACE, RACE + 110, "一次寄一批的\n不到半秒就全部確認了"),
    line(RACE + 110, raceEnd + 10, "一次一封的\n還在等下一張回條"),
    line(raceEnd + 10, LEN, "寄的東西一樣多\n差在有沒有「空等」"),
  ],
  sfx: [
    { file: "click.wav", at: RACE, volume: 0.6 },
    { file: "success.wav", at: RACE + Math.round(WINDOWED[99] * FPS), volume: 0.45 },
    { file: "confirm.wav", at: raceEnd, volume: 0.45 },
  ] satisfies Sfx[],
};

// ---------------------------------------------------------------------------
// Build it: two real transfers, replayed at real speed from the captures in
// docs/evidence/WindowShort/ (Linux 6.18, real kernel TCP on both ends, 100
// packets of 1448 bytes, 50 ms each way, no loss). "One" caps the kernel at a
// single packet in flight; "normal" is the kernel default.
// ---------------------------------------------------------------------------
const LANES = [
  { title: "一次寄一批", acks: WINDOWED },
  { title: "一次一封", acks: ONE_AT_A_TIME },
];

export const Replay: React.FC = () => {
  const f = useCurrentFrame();
  const t = Math.max(0, (f - RACE) / FPS);
  const over = f >= raceEnd + 10;
  return (
    <Scene duration={LEN}>
      <div style={{ position: "absolute", top: 440, left: 80, right: 80, display: "flex", flexDirection: "column", gap: 34 }}>
        {LANES.map((lane, k) => {
          const end = lane.acks[99];
          const done = lane.acks.filter((a) => a <= t).length;
          const finished = t >= end;
          const lit = finished && k === 0;
          return (
            <div
              key={lane.title}
              style={{
                opacity: fade(f, 8 + k * 14, 20 + k * 14),
                padding: "30px 36px 34px",
                borderRadius: 26,
                backgroundColor: COLORS.surface,
                border: `4px solid ${lit ? COLORS.accent : COLORS.border}`,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 46, color: COLORS.fg }}>{lane.title}</span>
                <span style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 60, color: finished ? COLORS.accent : COLORS.fg }}>
                  {Math.min(t, end).toFixed(2)}
                  <span style={{ fontFamily: FONTS.body, fontSize: 36 }}> 秒</span>
                </span>
              </div>
              <div style={{ marginTop: 22, display: "grid", gridTemplateColumns: "repeat(20, 1fr)", gap: 9 }}>
                {Array.from({ length: 100 }, (_, i) => (
                  <div key={i} style={{ height: 30, borderRadius: 6, backgroundColor: i < done ? COLORS.accent : "rgba(255,255,255,0.10)" }} />
                ))}
              </div>
              <div style={{ marginTop: 20, fontFamily: FONTS.body, fontSize: 34, color: COLORS.muted }}>
                {`已確認 ${done} / 100 封`}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 1345, left: 80, right: 80, textAlign: "center", opacity: fade(f, 40, 54) }}>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 38, color: COLORS.fg }}>實測紀錄，原速重播</div>
        <div style={{ marginTop: 12, fontFamily: FONTS.body, fontSize: 32, lineHeight: 1.5, color: COLORS.muted }}>
          電腦上模擬的網路：來回約 0.1 秒，不掉信
          <br />
          你的網路不同，差距也會不同
        </div>
      </div>
      {over && (
        <At x={540} y={1610} scale={pop(f, raceEnd + 14)}>
          <Tag text={`${WINDOWED[99].toFixed(2)} 秒 vs ${ONE_AT_A_TIME[99].toFixed(2)} 秒`} accent size={58} />
        </At>
      )}
    </Scene>
  );
};

