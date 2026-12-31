// Build it: the same busy road, one line against taking turns. The dots cross at the
// speed that was measured. From docs/evidence/UploadCallLong/web (see TurnShort).
import { useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { fade } from "../../story/anim";
import type { Caption } from "../../story/Captions";
import type { Sfx } from "../../story/StoryShort";
import { MEASURED } from "./measured";

const { one, turns } = MEASURED;
const A = { one: 30, turns: 160, cost: 300 };
const LEN = 470;
const sec = (ms: number, digits: number) => (ms / 1000).toFixed(digits);
const line = (from: number, to: number, text: string): Caption => ({ from, to, label: "// Build it", text });
export const REPLAY = {
  len: LEN,
  captions: [
    line(0, A.turns, `模擬一條路，一邊上傳一邊視訊\n排同一條，畫面晚「${sec(one.video, 2)} 秒」`),
    line(A.turns, A.cost, `換成 Linux 內建的 fq_codel\n分開排、輪流走，「${sec(turns.video, 2)} 秒」`),
    line(A.cost, LEN, "這次的代價是上傳慢一點\n也不是每台路由器「都這樣排」"),
  ],
  sfx: [
    { file: "pop.wav", at: A.one, volume: 0.4 },
    { file: "alert.wav", at: A.one + 40, volume: 0.3 },
    { file: "pop.wav", at: A.turns, volume: 0.4 },
    { file: "success.wav", at: A.turns + 30, volume: 0.4 },
    { file: "click.wav", at: A.cost + 6, volume: 0.45 },
  ] satisfies Sfx[],
};

const ROWS = [
  { at: A.one, until: A.turns, title: "大家排同一條", m: one, bad: true, page: 1 },
  { at: A.turns, until: 1e6, title: "分開排，輪流走", m: turns, bad: false, page: 2 },
];
const EVERY = 45;

export const Replay: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {ROWS.map((r, i) => {
        if (f < r.at) return null;
        const t = (f - r.at - 15) % EVERY;
        const trip = (r.m.video / 1000) * 30;
        const p = f < r.at + 15 ? 0 : Math.min(1, t / trip);
        const landed = p >= 1 ? 1 - fade(t, trip + 4, trip + 16) : 0;
        const stat = (name: string, value: string, unit: string, hot: boolean) => (
          <div style={{ width: 270 }}>
            <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 36, color: COLORS.muted }}>{name}</div>
            <div style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 74, lineHeight: 1.2, color: hot ? COLORS.accent : COLORS.fg, whiteSpace: "nowrap" }}>
              {value}
              <span style={{ fontFamily: FONTS.body, fontSize: 36, marginLeft: 10 }}>{unit}</span>
            </div>
          </div>
        );
        return (
          <div key={r.title} style={{ position: "absolute", left: 80, top: 440 + i * 500, width: 920, height: 470, boxSizing: "border-box", borderRadius: 26, backgroundColor: COLORS.surface, border: `4px solid ${f < r.until ? COLORS.accent : COLORS.border}`, opacity: fade(f, r.at, r.at + 8), padding: "30px 40px" }}>
            <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 50, color: COLORS.fg }}>{r.title}</div>
            <div style={{ position: "relative", height: 130, marginTop: 10 }}>
              <div style={{ position: "absolute", left: 130, right: 130, top: 61, height: 8, borderRadius: 4, backgroundColor: COLORS.border }} />
              {["你", "朋友"].map((who, k) => (
                <div key={who} style={{ position: "absolute", left: k ? 712 : 0, top: 20, width: 120, height: 90, boxSizing: "border-box", borderRadius: 20, backgroundColor: BRAND.navy, border: `5px solid ${k && landed > 0 ? COLORS.accent : BRAND.slateLight}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 40, color: COLORS.fg }}>{who}</div>
              ))}
              {f >= r.at + 15 && <div style={{ position: "absolute", left: 130 + 540 * p, top: 45, width: 40, height: 40, borderRadius: 10, backgroundColor: COLORS.accent, opacity: p < 1 ? 1 : landed }} />}
            </div>
            <div style={{ display: "flex", marginTop: 26 }}>
              {stat("視訊到對方", sec(r.m.video, 2), "秒", r.bad)}
              {stat("開一個網頁", sec(r.m.page, r.page), "秒", r.bad)}
              {stat("上傳每秒", r.m.upload.toFixed(1), "Mb", !r.bad && f >= A.cost)}
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 1450, left: 60, right: 60, textAlign: "center", opacity: fade(f, 40, 54) }}>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 36, color: COLORS.fg }}>方塊用原速跑，數字取 3 輪的中間值</div>
        <div style={{ marginTop: 10, fontFamily: FONTS.body, fontSize: 32, color: COLORS.muted }}>路每秒 10 Mb，在電腦上模擬</div>
      </div>
    </>
  );
};
