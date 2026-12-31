// "視訊卡了一下，漏掉的畫面為什麼不補？" — Ask why #09, a story Short about UDP.
// A friend's computer sends live pictures, one frame after another, to the hero
// (the viewer's own computer). One frame gets lost.
// Opener (the result first: waiting makes 37 of 250 late)
// → Ask why (stop and wait for it, as for a file: by the time it is here it is old)
// → Pin it down (live pictures skip it and stay with now; TCP and UDP by name)
// → end card. All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see the PR):
// - one packet per frame; a real video frame takes many packets and depends on
//   the frames before it.
// - no playback buffer and no repair data. Real video apps have both, and may
//   ask for a packet again when there is still time (RFC 8834 section 6.1).
// - after the wait the call plays on at normal speed; a real app would also
//   hurry or jump to catch up.
// - the story runs far slower than a real call.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { MonoLabel, Scene } from "../parts";
import { fade, inside, pop, timeline } from "../../story/anim";
import { type Caption, Highlighted } from "../../story/Captions";
import { At, Bystander, KAOMOJI_FONT } from "../../story/cast";
import { EndCard } from "../../story/EndCard";
import { BLOCKS_CUT, HeroCuts, heroSounds, holdFor, KeyPoint, LENS_IN } from "../../story/hero3d/episode";
import { Hero3D } from "../../story/hero3d/Hero3D";
import { HeroSitting } from "../../story/hero3d/kit";
import type { Mood } from "../../story/hero3d/model";
import { HERO_OPENER_FRAMES, HeroOpener } from "../../story/hero3d/opener";
import { NUMBER_DROP, OpenerNumber } from "../../story/hero3d/OpenerNumber";
import { type Sfx, StoryShort } from "../../story/StoryShort";

export const FPS = 30;

// ---------------------------------------------------------------------------
// Timing
// ---------------------------------------------------------------------------
const T = {
  lost: 115, // frame 6 falls off the road
  wait: 230, // the way files do it: stop and wait
  late: 390, // it is here, and it is old
  pin: 520, // live pictures skip it
  skip: 640, // again, without waiting
  names: 830, // TCP and UDP
  honest: 990, // sometimes there is time to ask again
  summary: 1115,
};
const KEY_POINT = holdFor(T.skip);
const LEN = {
  intro: HERO_OPENER_FRAMES,
  hook: 215 + LENS_IN,
  stage: T.summary + KEY_POINT.len + 235,
  end: 180,
};
const { at: AT, total } = timeline(["intro", "hook", "stage", "end"] as const, LEN);
export const UDP_FRAMES = total;
const XFADE = 10;

// ---------------------------------------------------------------------------
// Captions
// ---------------------------------------------------------------------------
const H0 = AT.hook + LENS_IN;
const S0 = AT.stage;
const ASK = "// Ask why";
const PIN = "// Pin it down";
const cap = (base: number) => (from: number, to: number, label: string, text: string): Caption => ({
  from: base + from,
  to: base + to,
  label,
  text,
});
const hk = cap(H0);
const st = (from: number, to: number, label: string, text: string) => cap(S0)(KEY_POINT.on(from), KEY_POINT.until(to), label, text);
const CAPTIONS: Caption[] = [
  hk(0, 110, ASK, "跟朋友視訊到一半\n畫面突然「卡住」"),
  hk(110, 215, ASK, "接著直接跳到現在\n漏掉的為什麼「不補」？"),
  st(0, T.lost, ASK, "視訊是一格一格的畫面\n朋友那邊「現拍現寄」"),
  st(T.lost, T.wait, ASK, "第 6 格\n在路上「掉了」"),
  st(T.wait, T.late, ASK, "如果照傳檔案的做法\n就要「停下來等」它補來"),
  st(T.late, T.pin, ASK, "補到的時候\n畫面早就「過期」了"),
  st(T.pin, T.skip, PIN, "所以即時的畫面\n多半選擇「跳過」"),
  st(T.skip, T.names, PIN, "少一格，畫面會頓一下\n馬上又「跟上現在」"),
  st(T.names, T.honest, PIN, "等補齊的寄法叫 TCP\n寄出就不管的叫「UDP」"),
  st(T.honest, T.summary, PIN, "視訊軟體有時也會補\n但「來不及」的就放棄"),
];

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------
const Tag: React.FC<{ text: string; accent?: boolean; size?: number }> = ({ text, accent = false, size = 32 }) => (
  <div
    style={{
      padding: "10px 22px",
      borderRadius: 14,
      backgroundColor: accent ? COLORS.accent : BRAND.paper,
      color: accent ? COLORS.onAccent : BRAND.navy,
      fontFamily: FONTS.body,
      fontWeight: 700,
      fontSize: size,
      whiteSpace: "nowrap",
      boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
    }}
  >
    {text}
  </div>
);

// One picture of the call: the friend walks and hops, a little further each frame.
const Shot: React.FC<{ n: number; width: number; label?: boolean }> = ({ n, width, label = true }) => {
  const x = 160 + 86 * Math.sin(n * 0.55);
  const y = 112 - 34 * Math.abs(Math.sin(n * 0.9));
  return (
    <svg width={width} height={width * 0.625} viewBox="0 0 320 200" style={{ display: "block" }}>
      <rect width={320} height={200} fill="#24425F" />
      <rect x={24} y={24} width={74} height={60} rx={4} fill={BRAND.slateLight} />
      <path d="M61 24 V84 M24 54 H98" stroke="#24425F" strokeWidth={5} />
      <rect x={236} y={92} width={56} height={62} rx={4} fill="#2F6B58" />
      <rect y={152} width={320} height={48} fill={BRAND.navy800} />
      <circle cx={x} cy={y} r={40} fill={BRAND.paper} />
      <text x={x} y={y + 8} textAnchor="middle" fontFamily={KAOMOJI_FONT} fontSize={22} fill={BRAND.navy}>
        {n % 6 < 3 ? "・∀・" : "・ω・"}
      </text>
      {label && (
        <>
          <rect x={0} y={0} width={n > 9 ? 78 : 60} height={54} fill={BRAND.navy} />
          <text x={n > 9 ? 39 : 30} y={40} textAnchor="middle" fontFamily={FONTS.mono} fontWeight={700} fontSize={38} fill={COLORS.fg}>
            {n}
          </text>
        </>
      )}
    </svg>
  );
};

const Card: React.FC<{ n: number; width?: number }> = ({ n, width = 92 }) => (
  <div style={{ padding: 4, borderRadius: 8, backgroundColor: BRAND.paper, boxShadow: "0 6px 16px rgba(0,0,0,0.35)" }}>
    <Shot n={n} width={width} />
  </div>
);

// ---------------------------------------------------------------------------
// Hook: the call freezes, then jumps
// ---------------------------------------------------------------------------
const FREEZE = [58, 122];
const Hook: React.FC = () => {
  const f = Math.max(0, useCurrentFrame() - LENS_IN);
  const stuck = inside(f, FREEZE[0], FREEZE[1]);
  const n = Math.floor((stuck ? FREEZE[0] : f) / 4) + 1;
  return (
    <Scene duration={LEN.hook + XFADE}>
      <div style={{ position: "absolute", left: 130, top: 520, width: 820, padding: 18, boxSizing: "border-box", borderRadius: 34, backgroundColor: COLORS.surface, border: `5px solid ${stuck ? COLORS.accent : BRAND.slateLight}` }}>
        <div style={{ borderRadius: 18, overflow: "hidden", opacity: stuck ? 0.55 : 1 }}>
          <Shot n={n} width={774} label={false} />
        </div>
      </div>
      <At x={540} y={770} scale={stuck ? pop(f, FREEZE[0] + 4) : 0}>
        <Tag text="卡住了…" accent size={64} />
      </At>
      <Hero3D x={540} y={1300} size={160} beats={[[0, "happy"], [LENS_IN + FREEZE[0] + 6, "alarmed"], [LENS_IN + FREEZE[1] + 4, "wonder"]]} />
      <At x={540} y={1480} scale={pop(f, FREEZE[1] + 6)}>
        <Tag text="中間那幾格，沒有補給你" accent size={48} />
      </At>
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// The stage: the friend on the left, the road, and what the hero's screen shows
// ---------------------------------------------------------------------------
const FRIEND = { x: 160, y: 640 };
const HERO = { x: 920, y: 640 };
const ROAD = { from: 270, to: 800, y: 620 };
const TRAVEL = 44;
const EVERY = 22;

// `resend`: when the lost frame goes again. Without it, it is skipped.
type Call = { start: number; end: number; lost: number; resend?: number };
const WAITS: Call = { start: 8, end: T.pin, lost: 6, resend: T.late - 40 };
const SKIPS: Call = { start: T.skip - 50, end: T.names, lost: 4 };
const sentAt = (c: Call, n: number) => c.start + (n - 1) * EVERY;
const hereAt = (c: Call, n: number) => (n === c.lost ? (c.resend === undefined ? Infinity : c.resend + TRAVEL) : sentAt(c, n) + TRAVEL);
const nowOf = (c: Call, f: number) => Math.max(1, Math.floor((f - c.start) / EVERY) + 1); // the frame being filmed
const FALL = 26;

// The frame on the hero's screen (0 = none yet) and the ones that have to wait.
const screenOf = (c: Call, f: number) => {
  const here: number[] = [];
  for (let n = 1; n <= nowOf(c, f); n++) if (f >= hereAt(c, n)) here.push(n);
  if (c.resend === undefined) return { shown: here[here.length - 1] ?? 0, waiting: [] as number[] };
  if (here.includes(c.lost)) {
    const shown = c.lost + Math.floor((f - hereAt(c, c.lost)) / EVERY); // plays on at normal speed, so it stays behind
    return { shown, waiting: here.filter((n) => n > shown) };
  }
  const shown = here.filter((n) => n < c.lost).length;
  return { shown, waiting: here.filter((n) => n > c.lost) };
};

const Riders: React.FC<{ c: Call; f: number }> = ({ c, f }) => {
  const list: React.ReactNode[] = [];
  const x = (p: number) => ROAD.from + (ROAD.to - ROAD.from) * p;
  for (let n = 1; n <= nowOf(c, f); n++) {
    const out = sentAt(c, n);
    if (n === c.lost) {
      const half = out + TRAVEL / 2;
      const p = fade(f, half, half + FALL);
      if (f < half + FALL) {
        list.push(
          <div
            key={n}
            style={{
              position: "absolute",
              left: x(fade(f, out, out + TRAVEL)) - 50,
              top: ROAD.y - 33 + 200 * p * p,
              transform: `rotate(${40 * p}deg)`,
              opacity: 1 - fade(p, 0.6, 1),
            }}
          >
            <Card n={n} />
          </div>,
        );
      }
      if (c.resend !== undefined && inside(f, c.resend, c.resend + TRAVEL)) {
        list.push(
          <At key="again" x={x(fade(f, c.resend, c.resend + TRAVEL))} y={ROAD.y - 90} scale={pop(f, c.resend)}>
            <div style={{ outline: `5px solid ${COLORS.accent}`, borderRadius: 8 }}>
              <Card n={n} />
            </div>
          </At>,
        );
      }
    } else if (f < out + TRAVEL) {
      list.push(
        <At key={n} x={x(fade(f, out, out + TRAVEL))} y={ROAD.y} scale={pop(f, out)}>
          <Card n={n} />
        </At>,
      );
    }
  }
  return <>{list}</>;
};

const Readout: React.FC<{ title: string; value: string; hot?: boolean }> = ({ title, value, hot = false }) => (
  <div style={{ padding: "16px 26px", borderRadius: 20, backgroundColor: COLORS.surface, border: `3px solid ${hot ? COLORS.accent : COLORS.border}` }}>
    <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 32, color: COLORS.muted }}>{title}</div>
    <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 52, lineHeight: 1.3, color: hot ? COLORS.accent : COLORS.fg, whiteSpace: "nowrap" }}>{value}</div>
  </div>
);

const Watching: React.FC<{ c: Call; f: number }> = ({ c, f }) => {
  const { shown, waiting } = screenOf(c, f);
  const filmed = nowOf(c, f);
  const stuck = c.resend !== undefined && f >= hereAt(c, c.lost - 1) + EVERY && f < hereAt(c, c.lost);
  const old = c.resend !== undefined && f >= hereAt(c, c.lost);
  const skipped = c.resend === undefined && f >= hereAt(c, c.lost + 1);
  const behind = shown ? filmed - shown : 0;
  return (
    <>
      <div style={{ position: "absolute", left: 90, top: 900, fontFamily: FONTS.body, fontWeight: 700, fontSize: 34, color: COLORS.muted }}>你看到的畫面</div>
      <div style={{ position: "absolute", left: 90, top: 956, width: 560, height: 360, boxSizing: "border-box", padding: 12, borderRadius: 26, backgroundColor: COLORS.surface, border: `5px solid ${stuck || old ? COLORS.accent : BRAND.slateLight}` }}>
        <div style={{ borderRadius: 14, overflow: "hidden", opacity: shown ? (stuck ? 0.5 : 1) : 0 }}>
          <Shot n={Math.max(1, shown)} width={526} />
        </div>
      </div>
      {stuck && (
        <At x={370} y={1136} scale={pop(f, hereAt(c, c.lost - 1) + EVERY)}>
          <Tag text={`等第 ${c.lost} 格…`} accent size={52} />
        </At>
      )}
      {old && (
        <At x={370} y={1270} scale={pop(f, hereAt(c, c.lost) + 4)}>
          <Tag text="過期的畫面" accent size={44} />
        </At>
      )}
      <div style={{ position: "absolute", left: 680, top: 956, width: 310, display: "flex", flexDirection: "column", gap: 24 }}>
        <Readout title="朋友現在拍到" value={`第 ${filmed} 格`} />
        <Readout title="你落後" value={shown ? `${behind} 格` : "—"} hot={behind > 4} />
      </div>
      {waiting.length > 0 && (
        <div style={{ position: "absolute", left: 90, top: 1352, right: 90 }}>
          <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 34, color: COLORS.muted }}>{old ? "這些也跟著遲到了" : "先到的，也只能排隊等"}</div>
          <div style={{ marginTop: 14, display: "flex", gap: 10 }}>
            {waiting.slice(0, 8).map((n) => (
              <div key={n} style={{ transform: `scale(${pop(f, hereAt(c, n))})`, opacity: 0.75 }}>
                <Card n={n} width={96} />
              </div>
            ))}
          </div>
        </div>
      )}
      {skipped && (
        <At x={370} y={1400} scale={pop(f, hereAt(c, c.lost + 1) + 4)}>
          <Tag text={`跳過第 ${c.lost} 格，繼續播`} size={46} />
        </At>
      )}
    </>
  );
};

const KINDS = [
  { name: "TCP", like: "像掛號信", rule: "掉了就補，順序不亂", uses: "傳檔案、寄信、存照片", at: T.names + 4 },
  { name: "UDP", like: "像現場廣播", rule: "說過就過，不回頭等", uses: "視訊、語音、線上遊戲", at: T.names + 44 },
];
const Kinds: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", top: 480, left: 90, right: 90, display: "flex", flexDirection: "column", gap: 36 }}>
    {KINDS.map((k, i) => (
      <div
        key={k.name}
        style={{
          opacity: fade(f, k.at, k.at + 10),
          padding: "34px 40px",
          borderRadius: 26,
          backgroundColor: COLORS.surface,
          border: `4px solid ${i ? COLORS.accent : COLORS.border}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <span style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 68, color: i ? COLORS.accent : COLORS.fg }}>{k.name}</span>
          <Tag text={k.like} accent={i === 1} size={40} />
        </div>
        <div style={{ marginTop: 18, fontFamily: FONTS.body, fontWeight: 700, fontSize: 46, color: COLORS.fg }}>{k.rule}</div>
        <div style={{ marginTop: 10, fontFamily: FONTS.body, fontSize: 38, color: COLORS.muted }}>{`常用在：${k.uses}`}</div>
      </div>
    ))}
  </div>
);

const MOODS: [number, Mood][] = [
  [0, "happy"], [T.lost + 30, "alarmed"], [T.wait, "worried"], [T.late + 4, "worried"], [T.pin, "wonder"], [T.pin + 50, "sure"], [T.skip + 10, "calm"], [T.skip + 120, "happy"],
];

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = KEY_POINT.beatAt(frame);
  const c = f < T.skip ? WAITS : SKIPS;
  // the first call stops where the lesson is: time stands still from T.pin on
  const t = Math.min(f, c.end - 1);
  const calls = 1 - fade(f, T.names - 10, T.names);
  const talk = Math.floor(f / 8) % 2 ? "(・∀・)" : "(・o・)";
  return (
    <AbsoluteFill>
      {f < T.names && (
        <AbsoluteFill style={{ opacity: calls }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <line x1={ROAD.from - 30} x2={ROAD.to + 30} y1={ROAD.y} y2={ROAD.y} stroke={COLORS.border} strokeWidth={4} strokeDasharray="10 14" />
          </svg>
          <Bystander x={FRIEND.x} y={FRIEND.y} face={talk} label="朋友" />
          <Hero3D {...HERO} size={120} yaw={-0.35} beats={MOODS.map(([at, mood]) => [KEY_POINT.on(at), mood] as const)} opacity={KEY_POINT.heroOpacity(frame)} />
          <Riders c={c} f={t} />
          <Watching c={c} f={t} />
        </AbsoluteFill>
      )}
      {f >= T.names && (
        <AbsoluteFill style={{ opacity: 1 - fade(f, T.summary, T.summary + 14) }}>
          <Kinds f={f} />
          <Hero3D
            x={540}
            y={1390}
            size={150}
            beats={[[KEY_POINT.on(T.names), "calm"], [KEY_POINT.on(T.names + 50), "sure"], [KEY_POINT.on(T.honest), "wonder"], [KEY_POINT.on(T.honest + 60), "sure"]]}
          />
          <At x={540} y={1540} scale={pop(f, T.honest + 8)}>
            <Tag text="還來得及 → 補　　來不及 → 跳過" size={42} />
          </At>
        </AbsoluteFill>
      )}
      {f >= T.summary && <Summary frame={f - T.summary} />}
      {f >= T.summary && (
        <div style={{ position: "absolute", top: 1345, left: 90, right: 90, fontFamily: FONTS.body, fontSize: 34, lineHeight: 1.5, color: BRAND.slateLight, opacity: fade(f, T.summary + 86, T.summary + 98) }}>模擬條件：250 格裡掉了 13 格。停下來補，37 格遲到；直接跳過，少 13 格，其他都準時。</div>
      )}
      <KeyPoint hold={KEY_POINT} text={"趕上「現在」\n比補齊過去重要"} act="cheer" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { title: "即時畫面會「過期」", detail: "補來的時候，對話已經往前走了" },
  { title: "停下來等，後面全都遲到", detail: "先到的，也只能排隊等" },
  { title: "TCP 求完整，UDP 求即時", detail: "看你要的是哪一種" },
  { title: "這裡簡化：一封信一格", detail: "真的視訊還有緩衝，也會挑著補" },
];

const Summary: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", top: 210, left: 90, right: 90 }}>
    <div style={{ opacity: fade(frame, 4, 14) }}>
      <MonoLabel>// Pin it down</MonoLabel>
      <div style={{ marginTop: 20, fontFamily: FONTS.body, fontWeight: 700, fontSize: 66, color: COLORS.fg }}>UDP，先跟上現在</div>
    </div>
    <HeroSitting x={810} ground={232} at={20} from={frame} until={LEN.stage - BLOCKS_CUT - KEY_POINT.on(T.summary)} />
    <div style={{ marginTop: 70, display: "flex", flexDirection: "column", gap: 32 }}>
      {SUMMARY.map((row, i) => (
        <div
          key={row.title}
          style={{
            opacity: fade(frame, 14 + i * 18, 26 + i * 18),
            display: "flex",
            alignItems: "center",
            gap: 34,
            padding: "36px 40px",
            borderRadius: 24,
            backgroundColor: COLORS.surface,
            border: `2px solid ${COLORS.border}`,
          }}
        >
          <div
            style={{
              width: 76,
              height: 76,
              borderRadius: "50%",
              backgroundColor: COLORS.accent,
              color: COLORS.onAccent,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONTS.mono,
              fontWeight: 700,
              fontSize: 40,
              flexShrink: 0,
            }}
          >
            {i + 1}
          </div>
          <div>
            <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 46, color: COLORS.fg }}>
              <Highlighted text={row.title} />
            </div>
            <div style={{ marginTop: 8, fontFamily: FONTS.body, fontSize: 34, color: COLORS.muted }}>{row.detail}</div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const stageAt = (t: number) => S0 + Math.round(KEY_POINT.on(t));
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.hook, point: S0 + KEY_POINT.at, blocks: AT.end, end: AT.end }),
  { file: "alert.wav", at: NUMBER_DROP + 4, volume: 0.35 },
  { file: "alert.wav", at: H0 + FREEZE[0] + 4, volume: 0.35 },
  { file: "pop.wav", at: H0 + FREEZE[1] + 6, volume: 0.45 },
  ...[1, 2, 3, 4, 5].map((n) => ({ file: "click.wav", at: stageAt(sentAt(WAITS, n)), volume: 0.3 })),
  { file: "alert.wav", at: stageAt(sentAt(WAITS, WAITS.lost) + TRAVEL / 2), volume: 0.35 },
  { file: "click.wav", at: stageAt(T.late - 40), volume: 0.5 },
  { file: "confirm.wav", at: stageAt(T.late + 4), volume: 0.4 },
  ...[4, 5, 6].map((n) => ({ file: "click.wav", at: stageAt(sentAt(SKIPS, n)), volume: 0.3 })),
  { file: "pop.wav", at: stageAt(hereAt(SKIPS, SKIPS.lost + 1) + 4), volume: 0.5 },
  { file: "pop.wav", at: stageAt(KINDS[0].at), volume: 0.35 },
  { file: "pop.wav", at: stageAt(KINDS[1].at), volume: 0.35 },
  { file: "confirm.wav", at: stageAt(T.honest + 8), volume: 0.35 },
  { file: "success.wav", at: stageAt(T.summary + 10), volume: 0.4 },
];

export const UdpShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.pin, end: AT.end }}
    captions={CAPTIONS}
    music="udp-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.hook} blocks={AT.end} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={9} title={"視訊漏掉的畫面不補\n因為一補就「更多格遲到」"} />
      <OpenerNumber from={0} to={37} unit="格" what="停下來補，就會遲到" note="模擬 250 格的結果" />
    </Sequence>
    <Sequence from={AT.hook} durationInFrames={LEN.hook + XFADE}>
      <Hook />
    </Sequence>
    <Sequence from={AT.stage} durationInFrames={LEN.stage}>
      <Scene duration={LEN.stage} fadeOut={false}>
        <Stage />
      </Scene>
    </Sequence>
    <Sequence from={AT.end}>
      <EndCard
        duration={LEN.end}
        title="過期的畫面，不如跳過"
        titleSize={80}
        subtitle="又要快、又要完整，做得到嗎？"
        chips={["掉了一格", "不等它", "跟上現在"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
