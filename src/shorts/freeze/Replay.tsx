// Build it: real Chrome, four ways, played back at the speed it happened. Each card
// changes its picture exactly when Chrome did in round 1. From docs/evidence/FreezeShort/.
import { useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../../brand/tokens";
import { fade, pop } from "../../story/anim";
import type { Caption } from "../../story/Captions";
import { Tag } from "../../story/cards";
import { At } from "../../story/cast";
import type { Sfx } from "../../story/StoryShort";
import { MEASURED } from "./measured";
import { Shot } from "./shot";

const A = { calm: 25, slow: 165, keep: 320, film: 475 };
const LEN = 640;
const RUN_UP = 45; // the road gets slow this long after a card appears
const line = (from: number, to: number, text: string): Caption => ({ from, to, label: "// Build it", text });
const s = (ms: number, digits = 1) => (ms / 1000).toFixed(digits);
const { calm, slow, keep, film } = MEASURED;
export const REPLAY = {
  len: LEN,
  captions: [
    line(0, A.slow, "真的用 Chrome 視訊測一次\n路很順，備用「不到一張」"),
    line(A.slow, A.keep, `讓後面的都晚半秒\n畫面就停了「${s(slow.stop)} 秒」`),
    line(A.keep, A.film, "叫它多留 1 秒的備用\n不停了，但「一直晚 1 秒多」"),
    line(A.film, LEN, `換成看影片，先留了 ${Math.round(film.kept / 1000)} 秒\n斷半秒也「沒有停」`),
  ],
  sfx: [
    { file: "click.wav", at: A.calm, volume: 0.4 },
    { file: "click.wav", at: A.slow, volume: 0.4 },
    { file: "alert.wav", at: A.slow + RUN_UP + 4, volume: 0.4 },
    { file: "click.wav", at: A.keep, volume: 0.4 },
    { file: "pop.wav", at: A.keep + RUN_UP + 24, volume: 0.4 },
    { file: "click.wav", at: A.film, volume: 0.4 },
    { file: "success.wav", at: A.film + RUN_UP + 24, volume: 0.4 },
  ] satisfies Sfx[],
};

const ROWS = [
  { at: A.calm, until: A.slow, title: "視訊，平常", kept: `備用 ${s(calm.kept, 2)} 秒`, result: "一直在動", m: calm, hot: false },
  { at: A.slow, until: A.keep, title: "視訊，晚半秒", kept: `備用 ${s(slow.kept, 2)} 秒`, result: `停了 ${s(slow.stop)} 秒`, m: slow, hot: true },
  { at: A.keep, until: A.film, title: "視訊，多留 1 秒", kept: `備用 ${s(keep.kept)} 秒`, result: "沒停，但晚 1 秒多", m: keep, hot: false },
  { at: A.film, until: 1e6, title: "看影片，斷半秒", kept: `備用 ${s(film.kept)} 秒`, result: "沒停", m: film, hot: false },
];

export const Replay: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {ROWS.map((r, i) => {
        if (f < r.at) return null;
        const ms = ((f - r.at - RUN_UP) / 30) * 1000;
        const n = r.m.changes.filter((t) => t <= ms).length;
        const since = ms - (r.m.changes[n - 1] ?? ms);
        const stuck = since > 200 && ms < 6000;
        const lit = f < r.until;
        return (
          <div
            key={r.title}
            style={{
              position: "absolute", left: 80, top: 430 + i * 258, width: 920, height: 238, boxSizing: "border-box", borderRadius: 26,
              backgroundColor: COLORS.surface, border: `4px solid ${lit ? COLORS.accent : COLORS.border}`, opacity: fade(f, r.at, r.at + 8),
            }}
          >
            <div style={{ position: "absolute", left: 36, top: 22, fontFamily: FONTS.body, fontWeight: 700, fontSize: 46, color: COLORS.fg }}>{r.title}</div>
            <div style={{ position: "absolute", left: 36, top: 92, fontFamily: FONTS.body, fontWeight: 700, fontSize: 38, color: COLORS.muted }}>{r.kept}</div>
            <div style={{ position: "absolute", left: 36, top: 152, fontFamily: FONTS.body, fontWeight: 700, fontSize: 44, color: r.hot ? COLORS.accent : COLORS.fg, opacity: fade(f, r.at + RUN_UP + 20, r.at + RUN_UP + 28) }}>{r.result}</div>
            <div style={{ position: "absolute", right: 22, top: 19, borderRadius: 14, overflow: "hidden", outline: stuck ? `6px solid ${COLORS.accent}` : undefined }}>
              <div style={{ opacity: stuck ? 0.5 : 1 }}>
                <Shot n={Math.floor(n / 2)} width={307} movie={i === 3} />
              </div>
              {stuck && <At x={153} y={96} scale={pop(since, 200)}><Tag text="停住" accent size={44} /></At>}
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 1484, left: 60, right: 60, textAlign: "center", opacity: fade(f, 40, 54) }}>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 36, color: COLORS.fg }}>原速重播第 1 輪，數字取 3 輪的中間值</div>
        <div style={{ marginTop: 10, fontFamily: FONTS.body, fontSize: 32, color: COLORS.muted }}>同一台電腦上模擬的網路，畫面用插圖代替</div>
      </div>
    </>
  );
};
