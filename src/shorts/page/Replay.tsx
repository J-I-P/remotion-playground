// Build it: the same page opened three ways on a simulated road, at the speed it
// happened. From docs/evidence/UploadCallLong/web (see docs/evidence/PageShort).
import { useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../../brand/tokens";
import { fade } from "../../story/anim";
import type { Caption } from "../../story/Captions";
import type { Sfx } from "../../story/StoryShort";
import { MEASURED } from "./measured";
import { Browser } from "./site";

const { quiet, busy, split } = MEASURED;
const A = { quiet: 30, busy: 165, split: 340 };
const LEN = 510;
const GO = 40; // the page is asked for this long after its card appears
const sec = (ms: number, digits: number) => (ms / 1000).toFixed(digits);
const line = (from: number, to: number, text: string): Caption => ({ from, to, label: "// Build it", text });
const doneAt = (at: number, m: { all: number }) => Math.round(at + GO + (m.all / 1000) * 30);
export const REPLAY = {
  len: LEN,
  captions: [
    line(0, A.busy, `在電腦上模擬一條路來測\n沒人上傳，開好要「${sec(quiet.all, 2)} 秒」`),
    line(A.busy, A.split, `有人上傳，同一個網頁\n要等「${sec(busy.all, 1)} 秒」`),
    line(A.split, LEN, `讓網頁自己排一條隊伍\n上傳照跑，只要「${sec(split.all, 2)} 秒」`),
  ],
  sfx: [
    { file: "click.wav", at: A.quiet + GO, volume: 0.45 },
    { file: "confirm.wav", at: doneAt(A.quiet, quiet), volume: 0.4 },
    { file: "click.wav", at: A.busy + GO, volume: 0.45 },
    { file: "alert.wav", at: doneAt(A.busy, busy), volume: 0.35 },
    { file: "click.wav", at: A.split + GO, volume: 0.45 },
    { file: "success.wav", at: doneAt(A.split, split), volume: 0.4 },
  ] satisfies Sfx[],
};

const ROWS = [
  { at: A.quiet, until: A.busy, title: "沒有人上傳", m: quiet, digits: 2 },
  { at: A.busy, until: A.split, title: "有人上傳", m: busy, digits: 1 },
  { at: A.split, until: 1e6, title: "有人上傳，分開排", m: split, digits: 2 },
];

export const Replay: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {ROWS.map((r, i) => {
        if (f < r.at) return null;
        const ms = ((f - r.at - GO) / 30) * 1000;
        const done = ms >= r.m.all;
        const p = done ? 1 : ms >= (r.m.first + r.m.all) / 2 ? 0.7 : ms >= r.m.first ? 0.25 : 0;
        const shown = done ? r.m.all : Math.max(0, ms);
        return (
          <div key={r.title} style={{ position: "absolute", left: 80, top: 430 + i * 344, width: 920, height: 320, boxSizing: "border-box", borderRadius: 26, backgroundColor: COLORS.surface, border: `4px solid ${f < r.until ? COLORS.accent : COLORS.border}`, opacity: fade(f, r.at, r.at + 8) }}>
            <div style={{ position: "absolute", left: 40, top: 36, fontFamily: FONTS.body, fontWeight: 700, fontSize: 48, color: COLORS.fg }}>{r.title}</div>
            <div style={{ position: "absolute", left: 40, top: 130, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 96, color: i === 1 ? COLORS.accent : COLORS.fg }}>
              {sec(shown, r.digits)}
              <span style={{ fontFamily: FONTS.body, fontSize: 48, marginLeft: 16 }}>秒</span>
            </div>
            <div style={{ position: "absolute", right: 28, top: 26 }}><Browser p={p} f={f} width={410} /></div>
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 1484, left: 60, right: 60, textAlign: "center", opacity: fade(f, 40, 54) }}>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 36, color: COLORS.fg }}>原速重播，數字取 3 輪的中間值</div>
        <div style={{ marginTop: 10, fontFamily: FONTS.body, fontSize: 32, color: COLORS.muted }}>路每秒 10 Mb，網頁 60 KB。畫面用插圖代替</div>
      </div>
    </>
  );
};
