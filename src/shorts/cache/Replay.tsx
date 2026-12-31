// Build it: one photo on a local site, opened in real Chrome five ways. Each card
// is one way: how often Chrome asked, what came back, which photo was on screen.
// From docs/evidence/CacheShort/.
import { useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { fade, pop } from "../../story/anim";
import type { Caption } from "../../story/Captions";
import type { Sfx } from "../../story/StoryShort";
import { MAX_AGE, MEASURED } from "./measured";
import { Pic } from "./pics";

const kb = (n: number) => `${Math.round(n / 1000)} KB`;
const A = { again: 140, force: 285, expired: 415, same: 545 };
const LEN = 700;
const line = (from: number, to: number, text: string): Caption => ({ from, to, label: "// Build it", text });
export const REPLAY = {
  len: LEN,
  captions: [
    line(0, A.again, `真的用 Chrome 測一次\n圖的期限設成「${MAX_AGE} 秒」`),
    line(A.again, A.force, "期限內重新整理\n「一次都沒問」，還是舊圖"),
    line(A.force, A.expired, "強制重新整理\n就會重拿，看到「新圖」"),
    line(A.expired, A.same, "等到過期再打開\n問一聲，也拿到「新圖」"),
    line(A.same, LEN, `圖要是沒換過\n網站只回「${MEASURED.same.bytes} 位元組」`),
  ],
  sfx: [
    { file: "click.wav", at: A.again, volume: 0.5 },
    { file: "alert.wav", at: A.again + 30, volume: 0.3 },
    { file: "click.wav", at: A.force, volume: 0.5 },
    { file: "pop.wav", at: A.force + 30, volume: 0.45 },
    { file: "click.wav", at: A.expired, volume: 0.5 },
    { file: "pop.wav", at: A.expired + 30, volume: 0.45 },
    { file: "success.wav", at: A.same + 30, volume: 0.4 },
  ] satisfies Sfx[],
};

const sent = (m: { requests: number; bytes: number }) => (m.requests === 0 ? "沒問網站" : m.bytes < 1000 ? `問了，回 ${m.bytes} 位元組` : `網站送來 ${kb(m.bytes)}`);
const ROWS = [
  { at: 30, until: A.again, title: "第一次打開", m: MEASURED.first },
  { at: A.again, until: A.force, title: "換圖後，重新整理", m: MEASURED.reload },
  { at: A.force, until: A.expired, title: "換圖後，強制重新整理", m: MEASURED.force },
  { at: A.expired, until: A.same, title: "換圖後，等過期再打開", m: MEASURED.expired },
  { at: A.same, until: 1e6, title: "圖沒換，過期再打開", m: MEASURED.same },
];

export const Replay: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {ROWS.map((r, i) => {
        const lit = f >= r.at && f < r.until;
        return (
          <div
            key={r.title}
            style={{
              position: "absolute",
              left: 80,
              top: 430 + i * 206,
              width: 920,
              height: 186,
              boxSizing: "border-box",
              borderRadius: 26,
              backgroundColor: COLORS.surface,
              border: `4px solid ${lit ? COLORS.accent : COLORS.border}`,
              opacity: fade(f, r.at, r.at + 10),
            }}
          >
            <div style={{ position: "absolute", left: 38, top: 30, fontFamily: FONTS.body, fontWeight: 700, fontSize: 46, color: COLORS.fg }}>{r.title}</div>
            <div style={{ position: "absolute", left: 38, top: 102, fontFamily: FONTS.body, fontWeight: 700, fontSize: 40, color: r.m.requests ? COLORS.muted : COLORS.accent, opacity: fade(f, r.at + 24, r.at + 32) }}>{sent(r.m)}</div>
            <div style={{ position: "absolute", right: 26, top: 23, transform: `scale(${pop(f, r.at + 30)})` }}>
              <div style={{ borderRadius: 12, overflow: "hidden" }}>
                <Pic k={r.m.fresh ? "new" : "old"} width={176} />
              </div>
              <div style={{ position: "absolute", left: 0, bottom: 0, padding: "2px 12px", borderRadius: "0 10px 0 12px", backgroundColor: r.m.fresh ? COLORS.accent : BRAND.paper, color: BRAND.navy, fontFamily: FONTS.body, fontWeight: 700, fontSize: 28 }}>{r.m.fresh ? "新圖" : "舊圖"}</div>
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 1484, left: 80, right: 80, textAlign: "center", opacity: fade(f, 40, 54) }}>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 36, color: COLORS.fg }}>實測紀錄，每種開法各測 3 次，結果都一樣</div>
        <div style={{ marginTop: 10, fontFamily: FONTS.body, fontSize: 32, color: COLORS.muted }}>測試網站在同一台電腦上，畫面用插圖代替測試圖</div>
      </div>
    </>
  );
};
