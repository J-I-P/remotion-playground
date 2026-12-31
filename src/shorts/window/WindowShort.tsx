// "網速一樣，離得遠的網站為什麼比較慢？" — Ask why #06, a story Short about the TCP
// send window and the round trip. The hero (the viewer's own computer, never named
// on screen) downloads the same file from a site nearby and from one far away.
// Ask why (a longer road only makes the letters late once... but the site sends a
// few, stops, and waits for the receipts) → Pin it down (every wait is a whole round
// trip, and the window needs round trips to grow as well; so sites keep a copy near
// you) → end card. All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see the PR):
// - the window is counted in letters and starts at 4; real TCP counts bytes and
//   starts around 10 packets (RFC 6928).
// - one receipt per letter; real receipts are cumulative and may cover several.
// - a long download on a clean road opens the window far enough in the end, and the
//   gap shrinks. A limit on the receiving side has the same effect (RFC 7323 section 1.1).
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { MonoLabel, Scene } from "../parts";
import { fade, inside, lerp, pop, prog, timeline } from "../../story/anim";
import { type Caption, Highlighted } from "../../story/Captions";
import { At } from "../../story/cast";
import { EndCard } from "../../story/EndCard";
import { BLOCKS_CUT, HeroCuts, heroSounds, holdFor, KeyPoint, LENS_IN } from "../../story/hero3d/episode";
import { Hero3D } from "../../story/hero3d/Hero3D";
import { HeroSitting } from "../../story/hero3d/kit";
import type { Mood } from "../../story/hero3d/model";
import { HERO_OPENER_FRAMES, HeroOpener } from "../../story/hero3d/opener";
import { type Sfx, StoryShort } from "../../story/StoryShort";

export const FPS = 30;

// ---------------------------------------------------------------------------
// Timing
// ---------------------------------------------------------------------------
const T = {
  rule: 125, // four at most, then stop and wait
  near: 255, // the receipts are back at once
  far: 375, // a whole round trip for every four
  grow: 520, // the window opens wider...
  slow: 650, // ...one round trip at a time
  copy: 780, // so keep a copy nearby
  summary: 945,
};
const KEY_POINT = holdFor(T.grow);
const LEN = {
  intro: HERO_OPENER_FRAMES,
  hook: 200 + LENS_IN,
  stage: T.summary + KEY_POINT.len + 230,
  end: 180,
};
const { at: AT, total } = timeline(["intro", "hook", "stage", "end"] as const, LEN);
export const WINDOW_FRAMES = total;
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
  hk(0, 95, ASK, "同樣的網速\n下載「一樣大」的檔案"),
  hk(95, 200, ASK, "近的網站一下就好\n遠的為什麼「慢這麼多」？"),
  st(0, T.rule, ASK, "路比較長，信當然晚到\n可是這樣「只晚一次」啊？"),
  st(T.rule, T.near, ASK, "其實網站不會一口氣寄完\n先寄幾封，就「停下來等回條」"),
  st(T.near, T.far, PIN, "近的，回條「一下就到」\n馬上接著寄，很快寄完"),
  st(T.far, T.grow, PIN, "遠的，每寄幾封\n就要等「一大趟來回」"),
  st(T.grow, T.slow, PIN, "一次能先寄幾封，叫「視窗」\n一路順利，就會越開越大"),
  st(T.slow, T.copy, PIN, "可是每加大一次\n也得先等「一趟來回」"),
  st(T.copy, T.summary, PIN, "所以很多網站會把檔案\n先放一份在「離你近」的地方"),
];

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------
const Tag: React.FC<{ text: string; accent?: boolean; size?: number }> = ({ text, accent = false, size = 36 }) => (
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

const Envelope: React.FC = () => (
  <svg width={54} height={40} viewBox="0 0 54 40" style={{ display: "block" }}>
    <rect x={1} y={1} width={52} height={38} rx={6} fill={BRAND.paper} />
    <path d="M4 5 L27 23 L50 5" fill="none" stroke={BRAND.slateLight} strokeWidth={4} />
  </svg>
);
const Receipt: React.FC = () => (
  <div
    style={{
      width: 48,
      height: 34,
      borderRadius: 17,
      backgroundColor: COLORS.accent,
      color: COLORS.onAccent,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: FONTS.mono,
      fontWeight: 700,
      fontSize: 26,
    }}
  >
    ✓
  </div>
);

// ---------------------------------------------------------------------------
// Two sites, two roads. Letters travel at the same speed on both.
// ---------------------------------------------------------------------------
const HERO = { x: 145, y: 790 };
const HERO_SIZE = 125;
const DOOR = 265; // where both roads reach the hero
const SPEED = 7.4; // px a frame
type Site = { name: string; x: number; y: number; way: number };
const site = (name: string, x: number, y: number): Site => ({ name, x, y, way: Math.round((x - 100 - DOOR) / SPEED) });
const NEAR = site("近的網站", 515, 610);
const FAR = site("遠的網站", 905, 970);
const BOX = { w: 200, h: 150 };

const Place: React.FC<{ s: Site; note?: string; pulse?: number }> = ({ s, note, pulse = 0 }) => (
  <At x={s.x} y={s.y}>
    <div
      style={{
        width: BOX.w,
        height: BOX.h,
        boxSizing: "border-box",
        borderRadius: 20,
        backgroundColor: COLORS.surface,
        border: `4px solid ${note ? COLORS.accent : BRAND.slateLight}`,
        boxShadow: pulse ? `0 0 ${40 * pulse}px ${COLORS.accent}` : undefined,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        fontFamily: FONTS.body,
        fontWeight: 700,
        fontSize: 38,
        color: COLORS.fg,
        whiteSpace: "nowrap",
      }}
    >
      {s.name}
      {note && <div style={{ fontSize: 32, color: COLORS.accent }}>{note}</div>}
    </div>
  </At>
);

const Road: React.FC<{ s: Site }> = ({ s }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {[-26, 26].map((dy) => (
      <line key={dy} x1={DOOR} x2={s.x - BOX.w / 2} y1={s.y + dy} y2={s.y + dy} stroke={COLORS.border} strokeWidth={4} strokeDasharray="10 14" />
    ))}
  </svg>
);

// A letter leaves the site, arrives, and its receipt goes back.
type Trip = { out: number; there: number; back: number };
const WINDOW = 4;
const LETTERS = 24;
const GAP = 13; // frames between two letters of a batch
const tripsFrom = (s: Site, start: number, n = LETTERS): Trip[] =>
  Array.from({ length: n }, (_, i) => {
    const round = Math.max(2 * s.way, WINDOW * GAP);
    const out = start + Math.floor(i / WINDOW) * round + (i % WINDOW) * GAP;
    return { out, there: out + s.way, back: out + 2 * s.way };
  });
const Trips: React.FC<{ f: number; s: Site; trips: Trip[]; receipts?: boolean }> = ({ f, s, trips, receipts = true }) => {
  const end = s.x - BOX.w / 2 - 36;
  return (
    <>
      {trips.map((t, i) => {
        const coming = inside(f, t.out, t.there);
        if (!coming && !(receipts && inside(f, t.there, t.back))) return null;
        const p = coming ? fade(f, t.out, t.there) : fade(f, t.there, t.back);
        return (
          <At key={i} x={coming ? end + (DOOR - end) * p : DOOR + (end - DOOR) * p} y={s.y + (coming ? -26 : 26)}>
            {coming ? <Envelope /> : <Receipt />}
          </At>
        );
      })}
    </>
  );
};
// Everything that may leave has left, and no receipt is back yet.
const waiting = (f: number, trips: Trip[]) => {
  const sent = trips.filter((t) => f >= t.out + 4).length;
  const acked = trips.filter((t) => f >= t.back).length;
  return sent > 0 && sent < trips.length && sent - acked === WINDOW;
};
const got = (f: number, trips: Trip[]) => trips.filter((t) => f >= t.there).length;

// How much of the file is here, one cell a letter.
const Files: React.FC<{ rows: { name: string; n: number }[] }> = ({ rows }) => (
  <div style={{ position: "absolute", left: 90, right: 90, top: 1190, display: "flex", flexDirection: "column", gap: 28 }}>
    {rows.map((r) => (
      <div key={r.name}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONTS.body, fontWeight: 700, fontSize: 38, color: COLORS.fg }}>
          <span>{r.name}</span>
          <span style={{ color: r.n >= LETTERS ? COLORS.accent : COLORS.muted }}>{r.n >= LETTERS ? "下載完成 ✓" : `${Math.floor((r.n / LETTERS) * 100)}%`}</span>
        </div>
        <div style={{ marginTop: 14, display: "flex", gap: 6 }}>
          {Array.from({ length: LETTERS }, (_, i) => (
            <div key={i} style={{ flex: 1, height: 48, borderRadius: 6, backgroundColor: i < r.n ? COLORS.accent : "rgba(255,255,255,0.08)" }} />
          ))}
        </div>
      </div>
    ))}
  </div>
);

// ---------------------------------------------------------------------------
// Hook: the same file from both sites
// ---------------------------------------------------------------------------
const Hook: React.FC = () => {
  const f = Math.max(0, useCurrentFrame() - LENS_IN);
  return (
    <Scene duration={LEN.hook + XFADE}>
      <Road s={NEAR} />
      <Road s={FAR} />
      <Place s={NEAR} />
      <Place s={FAR} />
      <Files
        rows={[
          { name: "近的網站", n: Math.floor(LETTERS * fade(f, 20, 95)) },
          { name: "遠的網站", n: Math.floor(LETTERS * 0.42 * fade(f, 26, 200)) },
        ]}
      />
      <Hero3D {...HERO} size={HERO_SIZE} beats={[[0, "calm"], [LENS_IN + 100, "wonder"]]} />
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// The stage
// ---------------------------------------------------------------------------
const ONE = { near: tripsFrom(NEAR, 24, 1), far: tripsFrom(FAR, 24, 1) };
const RUN = { near: tripsFrom(NEAR, T.rule + 6), far: tripsFrom(FAR, T.rule + 6) };

// The window over time: a step up needs a round trip, short or long.
const CHART = { left: 90, width: 900, h: 250 };
const STEPS = [4, 8, 16, 32];
const Growth: React.FC<{ f: number }> = ({ f }) => {
  const now = Math.min(1, Math.max(0, (f - T.grow - 12) / (T.copy - T.grow - 42))) * CHART.width;
  const rows = [
    { name: "近的網站", top: 480, step: 105 },
    { name: "遠的網站", top: 930, step: 390 },
  ];
  return (
    <>
      {rows.map((r) => (
        <div key={r.name} style={{ position: "absolute", left: CHART.left, top: r.top, width: CHART.width }}>
          <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 42, color: COLORS.fg }}>{r.name}</div>
          <div style={{ position: "relative", marginTop: 16, height: CHART.h, borderBottom: `4px solid ${BRAND.slateLight}` }}>
            {STEPS.map((n, i) => {
              const from = i * r.step;
              const last = i === STEPS.length - 1;
              const w = Math.min(now, last ? CHART.width : from + r.step, CHART.width) - from;
              if (w <= 0) return null;
              const h = 52 + i * 62;
              return (
                <div
                  key={n}
                  style={{
                    position: "absolute",
                    left: from,
                    bottom: 0,
                    width: Math.max(0, w - 6),
                    height: h,
                    borderRadius: "10px 10px 0 0",
                    backgroundColor: COLORS.accent,
                    opacity: 0.55 + i * 0.15,
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: FONTS.body,
                    fontWeight: 700,
                    fontSize: 36,
                    color: COLORS.onAccent,
                    whiteSpace: "nowrap",
                  }}
                >
                  {w > 80 ? `${n} 封` : ""}
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 16, height: 50, fontFamily: FONTS.body, fontSize: 36, color: COLORS.muted, opacity: fade(f, T.slow, T.slow + 12) }}>
            {r.step < 200 ? "一趟來回很短，馬上又加大" : "一趟來回很長，要等很久才加大"}
          </div>
        </div>
      ))}
      <div style={{ position: "absolute", left: CHART.left, width: CHART.width, top: 1400, textAlign: "right", fontFamily: FONTS.body, fontSize: 34, color: COLORS.muted }}>時間 →</div>
    </>
  );
};

// The copy that lives nearby.
const COPY = { ...NEAR, name: "附近這份", x: 590, y: 700 };
const COPY_WAY = Math.round((COPY.x - 100 - DOOR) / SPEED);
// By now the window is wide open: eight letters in one go, each worth three cells.
const COPY_RUN: Trip[] = Array.from({ length: LETTERS / 3 }, (_, i) => {
  const out = T.copy + 50 + i * 9;
  return { out, there: out + COPY_WAY, back: out + 2 * COPY_WAY };
});

const MOODS: [number, Mood][] = [
  [0, "calm"], [ONE.near[0].there, "happy"], [ONE.near[0].there + 26, "wonder"], [T.rule, "calm"], [T.near + 30, "happy"], [T.far, "worried"], [T.copy, "calm"], [T.copy + 80, "happy"],
];

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = KEY_POINT.beatAt(frame);
  const running = f >= T.rule;
  const chart = f >= T.grow && f < T.copy;
  const move = prog(f, [T.copy + 14, T.copy + 44]);
  const box = lerp({ x: FAR.x, y: FAR.y }, { x: COPY.x, y: COPY.y }, move, -60);
  const roads = f < T.grow ? 1 : fade(f, T.copy, T.copy + 12);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 - fade(f, T.summary, T.summary + 14) }}>
        {f < T.grow && (
          <>
            <Road s={NEAR} />
            <Road s={FAR} />
            <Trips f={f} s={NEAR} trips={running ? RUN.near : ONE.near} receipts={running} />
            <Trips f={f} s={FAR} trips={running ? RUN.far : ONE.far} receipts={running} />
            <Place s={NEAR} note={running && waiting(f, RUN.near) && f < T.near ? "等回條…" : undefined} />
            <Place s={FAR} note={running && waiting(f, RUN.far) ? "等回條…" : undefined} />
            {!running && (
              <At x={540} y={1240} scale={pop(f, ONE.far[0].there + 4)}>
                <Tag text="信飛久一點，也只差這一下" size={46} />
              </At>
            )}
            {running && (
              <AbsoluteFill style={{ opacity: fade(f, T.rule, T.rule + 10) }}>
                <Files
                  rows={[
                    { name: "近的網站", n: got(f, RUN.near) },
                    { name: "遠的網站", n: got(f, RUN.far) },
                  ]}
                />
              </AbsoluteFill>
            )}
          </>
        )}
        {chart && (
          <AbsoluteFill style={{ opacity: Math.min(fade(f, T.grow, T.grow + 10), 1 - fade(f, T.copy - 10, T.copy)) }}>
            <Growth f={f} />
          </AbsoluteFill>
        )}
        {f >= T.copy && (
          <AbsoluteFill style={{ opacity: roads }}>
            <Road s={FAR} />
            <Place s={FAR} />
            {move >= 1 && <Road s={COPY} />}
            <Trips f={f} s={COPY} trips={COPY_RUN} />
            {f >= T.copy + 14 && <Place s={{ ...COPY, ...box }} pulse={Math.sin(fade(f, T.copy + 40, T.copy + 70) * Math.PI)} />}
            <Files rows={[{ name: "從附近下載", n: got(f, COPY_RUN) * 3 }]} />
          </AbsoluteFill>
        )}
        {!chart && (
          <Hero3D
            {...HERO}
            size={HERO_SIZE}
            beats={MOODS.map(([t, mood]) => [KEY_POINT.on(t), mood] as const)}
            opacity={KEY_POINT.heroOpacity(frame) * roads}
          />
        )}
      </AbsoluteFill>
      {f >= T.summary && <Summary frame={f - T.summary} />}

      {/* the answer in one line, before the window grows */}
      <KeyPoint hold={KEY_POINT} text={"慢的不是「網速」\n是每次都要「等回條」"} act="thumb" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { title: "寄幾封，就「等回條」", detail: "能先寄的量，叫「視窗」" },
  { title: "離得遠，每次「等更久」", detail: "網速再快，也省不掉這趟來回" },
  { title: "視窗加大，也要「等來回」", detail: "模擬實測：網速不限，100 封也要 0.46 秒" },
  { title: "解法：「放近一點」", detail: "很多網站會在各地各放一份" },
];

const Summary: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", top: 210, left: 90, right: 90 }}>
    <div style={{ opacity: fade(frame, 4, 14) }}>
      <MonoLabel>// Pin it down</MonoLabel>
      <div style={{ marginTop: 20, fontFamily: FONTS.body, fontWeight: 700, fontSize: 72, color: COLORS.fg }}>離得遠，等得久</div>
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
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.hook, point: S0 + KEY_POINT.at, blocks: AT.end, end: AT.end }),
  { file: "click.wav", at: H0 + 20, volume: 0.5 },
  { file: "confirm.wav", at: H0 + 95, volume: 0.4 },
  ...([
    ["click.wav", ONE.near[0].out, 0.45],
    ["pop.wav", ONE.near[0].there, 0.35],
    ["pop.wav", ONE.far[0].there, 0.35],
    ...RUN.far.filter((t, i) => i % WINDOW === 0 && t.out < T.grow).map((t) => ["click.wav", t.out, 0.4] as const),
    ["success.wav", RUN.near[LETTERS - 1].there, 0.4], // the near one is done
    ["pop.wav", T.grow + 14, 0.35],
    ["pop.wav", T.slow, 0.35],
    ["pop.wav", T.copy + 16, 0.4],
    ["confirm.wav", T.copy + 44, 0.4],
    ["success.wav", COPY_RUN[COPY_RUN.length - 1].there, 0.4],
  ] as const).map(([file, t, volume]) => ({ file, at: S0 + KEY_POINT.on(t), volume })),
];

export const WindowShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.near, end: AT.end }}
    captions={CAPTIONS}
    music="window-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.hook} blocks={AT.end} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={6} title={"網速一樣，離得遠\n為什麼「比較慢」？"} />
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
        title="離得遠，等得久"
        titleSize={92}
        subtitle="路上突然塞車，寄信的人怎麼知道要慢下來？"
        chips={["先寄幾封", "等回條", "放近一點"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
