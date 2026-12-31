// The Build it part this episode used to have. Not in the short any more: kept for a
// long film, and playable as "AckShort-Replay" in the studio.
import { useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../../brand/tokens";
import { fade } from "../../story/anim";
import type { Caption } from "../../story/Captions";
import type { Sfx } from "../../story/StoryShort";
import { Hero3D } from "../../story/hero3d/Hero3D";
import { Scene } from "../parts";

// Build it, one screen per step: [name, length in frames].
const BUILD = [
  ["sent", 200], // first send, nobody received it
  ["again", 190], // about 0.2 s later the same bytes go out again, received
  ["receipt", 210], // the receipt: please send byte 101 next
] as const;
const BUILD_AT = BUILD.reduce<Record<string, number>>((acc, [name], i) => {
  acc[name] = i === 0 ? 0 : acc[BUILD[i - 1][0]] + BUILD[i - 1][1];
  return acc;
}, {});
function BUILD_CAPTIONS(): Caption[] {
  const b = (name: string, len: number, text: string): Caption => ({
    from: BUILD_AT[name],
    to: BUILD_AT[name] + len,
    label: "// Build it",
    text,
  });
  return [
    b("sent", 200, "真的做一次\n寄出 100 個位元組，第一次掉了"),
    b("again", 190, "等不到回條\n同一批資料再寄一次，收到了"),
    b("receipt", 210, "回條回來了\n資料一個位元組都沒少"),
  ];
}

export const REPLAY = {
  len: 600,
  captions: [
    ...BUILD_CAPTIONS(),
  ] satisfies Caption[],
  sfx: [
    { file: "confirm.wav", at: BUILD_AT.receipt + 20, volume: 0.45 },
  ] satisfies Sfx[],
};

// ---------------------------------------------------------------------------
// Build it. Three real runs (Linux 6.18, real kernel TCP on both ends) in
// docs/evidence/AckShort/: the first packet with data is dropped on the way, the
// kernel sends the same bytes 1-100 again after 0.205 s, and the receipt says
// ack 101. Rerun the experiment before changing any number here.
// ---------------------------------------------------------------------------
// The screen is a Chinese card (no commands, no seq/ack, no English log).
const RECORD = [
  { tag: "①", text: "寄出第 1～100 個位元組", result: "沒收到", ok: false },
  { tag: "②", text: "約 0.2 秒後重寄", result: "收到了", ok: true },
  { tag: "③", text: "回條：下一個請寄第 101 個", result: "", ok: true },
] as const;

const ROWS_AT = BUILD.map(([name], i) => BUILD_AT[name] + (i ? 8 : 24));

export const Replay: React.FC = () => {
  const f = useCurrentFrame();
  const upTo = ROWS_AT.filter((at) => f >= at).length - 1;
  return (
    <Scene duration={REPLAY.len}>
      <div style={{ position: "absolute", top: 440, left: 60, right: 60 }}>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 30, color: COLORS.accent, marginBottom: 22 }}>
          簡化後的真實紀錄
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {RECORD.map((r, i) => {
            if (i > upTo) return null;
            const lit = i === upTo;
            return (
              <div
                key={r.tag}
                style={{
                  opacity: fade(f, ROWS_AT[i], ROWS_AT[i] + 12) * (lit ? 1 : 0.6),
                  display: "flex",
                  alignItems: "center",
                  gap: 24,
                  padding: "34px 36px",
                  borderRadius: 24,
                  backgroundColor: COLORS.surface,
                  border: `3px solid ${lit ? COLORS.accent : COLORS.border}`,
                  fontFamily: FONTS.body,
                  fontWeight: 700,
                  color: COLORS.fg,
                }}
              >
                <div style={{ fontSize: 46, color: COLORS.accent }}>{r.tag}</div>
                <div style={{ fontSize: 40, flex: 1 }}>{r.text}</div>
                {r.result ? (
                  <div style={{ fontSize: 36, color: r.ok ? COLORS.accent : COLORS.muted }}>{r.result}</div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
      <Hero3D
        x={540}
        y={1330}
        size={200}
        opacity={fade(f, 50, 62)}
        beats={[[0, "worried"], [ROWS_AT[1], "wonder"], [ROWS_AT[1] + 60, "sure"], [ROWS_AT[2] + 12, "happy"]]}
      />
    </Scene>
  );
};

