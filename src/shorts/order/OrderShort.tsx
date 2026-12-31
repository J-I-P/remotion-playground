// "信的順序亂了，照片為什麼沒拼錯？" — Ask why #08, a story Short about TCP
// sequence numbers. The hero (the viewer's own computer) sends a photo in nine
// pieces; some take a detour, so they arrive out of order.
// Ask why (put together in the order of arrival, the photo is scrambled)
// → Pin it down (every piece gets a number before it leaves; the other side puts
//   it in its own place and hands over only what has no gap before it)
// → Build it (a real transfer over a road that shuffles packets, slowed down)
// → end card. All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see the PR):
// - pieces are numbered 1, 2, 3…; real TCP numbers every byte and starts from a
//   number that is hard to guess.
// - receipts are left out, and only a detour causes the wrong order here.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { MonoLabel, Scene } from "../parts";
import { Building, type BuildingSpec, Clerk, windowXY } from "../port/props";
import { fade, inside, kf, lerp, pop, prog, timeline, type XY } from "../../story/anim";
import { type Caption, Highlighted } from "../../story/Captions";
import { At } from "../../story/cast";
import { EndCard } from "../../story/EndCard";
import { BLOCKS_CUT, HeroCuts, heroSounds, holdFor, KeyPoint, LENS_IN } from "../../story/hero3d/episode";
import { Hero3D } from "../../story/hero3d/Hero3D";
import { HeroSitting } from "../../story/hero3d/kit";
import type { Mood } from "../../story/hero3d/model";
import { HERO_OPENER_FRAMES, HeroOpener } from "../../story/hero3d/opener";
import { type Sfx, StoryShort } from "../../story/StoryShort";
import { Piece, Whole } from "./Photo";
import { REPLAY, Replay } from "./Replay";

export const FPS = 30;

// ---------------------------------------------------------------------------
// Timing
// ---------------------------------------------------------------------------
const T = {
  road: 125, // the pieces leave, two of them take the detour
  wrong: 300, // put together in the order of arrival
  pin: 420, // number them before they leave
  slot: 540, // again: each goes to its own place
  gap: 690, // 4 is missing, the later ones wait
  fill: 830, // 4 is here
  lost: 960, // and if it never comes: it is sent again
  summary: 1110,
};
const KEY_POINT = holdFor(T.slot);
const LEN = {
  intro: HERO_OPENER_FRAMES,
  hook: 215 + LENS_IN,
  stage: T.summary + KEY_POINT.len + 235,
  build: REPLAY.len,
  end: 180,
};
const { at: AT, total } = timeline(["intro", "hook", "stage", "build", "end"] as const, LEN);
export const ORDER_FRAMES = total;
const XFADE = 10;

// ---------------------------------------------------------------------------
// Captions
// ---------------------------------------------------------------------------
const H0 = AT.hook + LENS_IN;
const S0 = AT.stage;
const B0 = AT.build;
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
  hk(0, 100, ASK, "你傳出一張照片\n它會拆成很多「小塊」上路"),
  hk(100, 215, ASK, "先寄的，不一定先到\n照片怎麼「沒拼錯」？"),
  st(0, T.road, ASK, "切成 9 塊\n一塊裝一封信，依序寄出"),
  st(T.road, T.wrong, ASK, "多半走同一條路\n偶爾有幾封會「繞路」"),
  st(T.wrong, T.pin, ASK, "如果照「到的順序」拼\n照片就亂掉了"),
  st(T.pin, T.slot, PIN, "所以寄出之前\n每一封都先寫上「編號」"),
  st(T.slot, T.gap, PIN, "不管誰先到\n都照號碼放進「自己的格子」"),
  st(T.gap, T.fill, PIN, "4 號還沒到\n後面的先「放著等」"),
  st(T.fill, T.lost, PIN, "4 號到了，空格補上\n後面的「一起交出去」"),
  st(T.lost, T.summary, PIN, "萬一 4 號真的掉了\n寄的人會「再寄一次」"),
  ...REPLAY.captions.map((c) => ({ ...c, from: B0 + c.from, to: B0 + c.to })),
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

const Badge: React.FC<{ n: number; size?: number; quiet?: boolean }> = ({ n, size = 40, quiet = false }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      backgroundColor: quiet ? BRAND.slate : COLORS.accent,
      color: quiet ? COLORS.fg : COLORS.onAccent,
      border: `3px solid ${BRAND.navy}`,
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: FONTS.mono,
      fontWeight: 700,
      fontSize: size * 0.56,
    }}
  >
    {n}
  </div>
);

// One letter: a piece of the photo in a paper frame, with its number once it has one.
const Mail: React.FC<{ n: number; size?: number; badge?: number }> = ({ n, size = 62, badge = 0 }) => (
  <div style={{ position: "relative", padding: 5, backgroundColor: BRAND.paper, borderRadius: 8, boxShadow: "0 6px 16px rgba(0,0,0,0.35)" }}>
    <Piece n={n} side={3} size={size} />
    {badge > 0 && (
      <div style={{ position: "absolute", left: -16, top: -18, transform: `scale(${badge})` }}>
        <Badge n={n} />
      </div>
    )}
  </div>
);

const SERVER: BuildingSpec = { x: 890, y: 700, width: 260, ports: ["收件"] };
const Server: React.FC<{ face: string; glow?: number }> = ({ face, glow = 0 }) => {
  const win = windowXY(SERVER, 0);
  return (
    <>
      <Building {...SERVER} name="相簿" plate="伺服器" open={[true]} glow={[glow]} />
      <Clerk x={win.x} y={win.y} face={face} />
    </>
  );
};

// ---------------------------------------------------------------------------
// Hook: the photo breaks up and comes back in the wrong places
// ---------------------------------------------------------------------------
const SHUFFLED = [1, 2, 3, 5, 6, 4, 8, 9, 7];
const Hook: React.FC = () => {
  const f = Math.max(0, useCurrentFrame() - LENS_IN);
  const size = 170;
  const home = (i: number): XY => ({ x: 540 + ((i % 3) - 1) * size, y: 800 + (Math.floor(i / 3) - 1) * size });
  const out = kf(f, [[34, 0], [62, 1]]);
  return (
    <Scene duration={LEN.hook + XFADE}>
      {Array.from({ length: 9 }, (_, i) => {
        const from = home(i);
        const to = home(SHUFFLED.indexOf(i + 1));
        const t = prog(f, [112 + i * 3, 140 + i * 3]);
        const p = lerp(from, to, t);
        return (
          <At key={i} x={540 + (p.x - 540) * (1 + 0.14 * out)} y={800 + (p.y - 800) * (1 + 0.14 * out)} scale={1}>
            <Piece n={i + 1} side={3} size={size + (out > 0 ? 0 : 1)} />
          </At>
        );
      })}
      <Hero3D x={540} y={1320} size={170} beats={[[0, "calm"], [LENS_IN + 112, "wonder"]]} />
      <At x={540} y={1510} scale={pop(f, 150)}>
        <Tag text="順序錯了，照片就亂了" accent size={48} />
      </At>
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// The stage
// ---------------------------------------------------------------------------
const HERO = { x: 150, y: 700 };
const FROM: XY = { x: 250, y: 610 };
const TO: XY = { x: 745, y: 610 };
const DETOUR = -260; // how far down the detour goes

type Trip = { n: number; out: number; there: number; slow: boolean };
const FAST = 50;
const trips = (start: number, detours: Record<number, number>): Trip[] =>
  Array.from({ length: 9 }, (_, i) => {
    const out = start + i * 12;
    const there = detours[i + 1];
    return { n: i + 1, out, there: there ?? out + FAST, slow: there !== undefined };
  });
// First time: 4 and 7 take the detour. Order of arrival: 1 2 3 5 6 4 8 9 7.
const FIRST = trips(T.road + 5, { 4: T.road + 133, 7: T.road + 169 });
const ARRIVALS = [...FIRST].sort((a, b) => a.there - b.there).map((t) => t.n);
// Second time: 4 is stuck on the detour until T.fill.
const SECOND = trips(T.slot + 8, { 4: T.fill + 8 });
// What if 4 is lost: it falls off the road and goes again.
const FALL = { out: T.lost + 6, at: T.lost + 36, gone: T.lost + 62 };
const AGAIN: Trip = { n: 4, out: T.lost + 70, there: T.lost + 116, slow: false };

const DETOUR_PATH = Array.from({ length: 41 }, (_, i) => lerp(FROM, TO, i / 40, DETOUR)).map((p) => `${p.x},${p.y}`).join(" ");
const Roads: React.FC<{ detour: number }> = ({ detour }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <line x1={FROM.x} y1={FROM.y} x2={TO.x} y2={TO.y} stroke={COLORS.border} strokeWidth={5} strokeDasharray="10 14" />
    <polyline points={DETOUR_PATH} fill="none" stroke={COLORS.border} strokeWidth={5} strokeDasharray="10 14" opacity={detour} />
  </svg>
);

const Rides: React.FC<{ f: number; list: Trip[]; badge: number }> = ({ f, list, badge }) => (
  <>
    {list.map((t) => {
      if (!inside(f, t.out, t.there)) return null;
      const p = lerp(FROM, TO, fade(f, t.out, t.there), t.slow ? DETOUR : 0);
      return (
        <At key={t.n} x={p.x} y={p.y} scale={pop(f, t.out)}>
          <Mail n={t.n} badge={badge} />
        </At>
      );
    })}
  </>
);

// The photo being put together, under the road.
const CELL = 138;
const GRID = { x: 90, y: 990 };
const Frame: React.FC<{ cells: { n: number; state: "in" | "wait"; at: number }[]; f: number; badge: boolean; shake?: number }> = ({ cells, f, badge, shake = 0 }) => (
  <div style={{ position: "absolute", left: GRID.x + shake, top: GRID.y, width: CELL * 3 + 12, height: CELL * 3 + 12 }}>
    <div style={{ position: "absolute", inset: -6, borderRadius: 14, border: `4px solid ${BRAND.slateLight}`, backgroundColor: COLORS.surface }} />
    {Array.from({ length: 9 }, (_, i) => {
      const c = cells[i];
      return (
        <div key={i} style={{ position: "absolute", left: (i % 3) * (CELL + 4), top: Math.floor(i / 3) * (CELL + 4), width: CELL, height: CELL }}>
          <div
            style={{
              position: "absolute",
              inset: 4,
              boxSizing: "border-box",
              borderRadius: 8,
              border: `3px dashed ${COLORS.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONTS.mono,
              fontWeight: 700,
              fontSize: 52,
              color: COLORS.muted,
            }}
          >
            {badge && !c ? i + 1 : ""}
          </div>
          {c && (
            <div style={{ position: "absolute", inset: 0, transform: `scale(${pop(f, c.at)})` }}>
              <div style={{ opacity: c.state === "wait" ? 0.35 : 1 }}>
                <Piece n={c.n} side={3} size={CELL} />
              </div>
              {badge && (
                <div style={{ position: "absolute", left: 6, top: 6 }}>
                  <Badge n={c.n} size={38} quiet={c.state === "wait"} />
                </div>
              )}
            </div>
          )}
        </div>
      );
    })}
  </div>
);

// Which pieces are here at beat f, and how far they run without a gap.
const arrived = (f: number): { n: number; at: number }[] => {
  const four = f >= T.lost ? AGAIN.there : SECOND[3].there;
  return SECOND.map((t) => ({ n: t.n, at: t.n === 4 ? four : t.there })).filter((t) => f >= t.at);
};
const ready = (f: number) => {
  const here = new Set(arrived(f).map((t) => t.n));
  let n = 0;
  while (here.has(n + 1)) n++;
  return n;
};

// Two lists next to the photo: what the program has, what has to wait.
const Lists: React.FC<{ f: number }> = ({ f }) => {
  const upTo = ready(f);
  const here = arrived(f).map((t) => t.n).sort((a, b) => a - b);
  const rows = [
    { title: "交給程式", list: here.filter((n) => n <= upTo), quiet: false },
    { title: "先放著等", list: here.filter((n) => n > upTo), quiet: true },
  ];
  return (
    <div style={{ position: "absolute", left: 570, top: GRID.y - 6, width: 420, display: "flex", flexDirection: "column", gap: 24, opacity: fade(f, T.slot + 40, T.slot + 52) }}>
      {rows.map((r) => (
        <div
          key={r.title}
          style={{
            height: 208,
            boxSizing: "border-box",
            padding: "18px 24px",
            borderRadius: 20,
            backgroundColor: COLORS.surface,
            border: `3px ${r.quiet ? "dashed" : "solid"} ${r.quiet ? COLORS.border : COLORS.accent}`,
          }}
        >
          <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 36, color: r.quiet ? COLORS.muted : COLORS.fg }}>{r.title}</div>
          <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", gap: 8 }}>
            {r.list.map((n) => (
              <Badge key={n} n={n} size={52} quiet={r.quiet} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

const MOODS: [number, Mood][] = [
  [0, "calm"], [T.road + 70, "wonder"], [T.wrong, "alarmed"], [T.pin, "sure"], [T.slot + 20, "calm"], [T.gap, "worried"], [T.fill + 8, "happy"], [T.lost + 20, "alarmed"], [AGAIN.out, "sure"],
];

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = KEY_POINT.beatAt(frame);
  const second = f >= T.slot;
  const badge = pop(f, T.pin + 16);
  const lost = f >= T.lost;
  const shake = 8 * Math.sin(f * 1.4) * Math.min(fade(f, T.wrong + 4, T.wrong + 8), 1 - fade(f, T.wrong + 22, T.wrong + 34));
  const upTo = ready(f);
  const fallP = fade(f, FALL.at, FALL.gone);
  const cells = second
    ? Array.from({ length: 9 }, (_, i) => {
        const here = arrived(f).find((t) => t.n === i + 1);
        return here && { n: i + 1, state: i + 1 <= upTo ? ("in" as const) : ("wait" as const), at: here.at };
      })
    : ARRIVALS.map((n) => {
        const t = FIRST[n - 1];
        return f >= t.there ? { n, state: "in" as const, at: t.there } : undefined;
      });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 - fade(f, T.summary, T.summary + 14) }}>
        <Roads detour={fade(f, T.road, T.road + 14)} />
        <Server face={inside(f, T.wrong, T.pin) ? "(・_・;)" : inside(f, T.gap, T.fill) ? "(・_・)" : "(・ω・)"} />
        <Hero3D {...HERO} size={120} beats={MOODS.map(([t, mood]) => [KEY_POINT.on(t), mood] as const)} opacity={KEY_POINT.heroOpacity(frame)} />

        {/* cutting it up, and later numbering it: the pieces sit under the road */}
        {(f < T.road + 110 || inside(f, T.pin - 12, T.slot)) && (
          <AbsoluteFill style={{ opacity: f < T.pin - 12 ? 1 : Math.min(fade(f, T.pin - 6, T.pin + 6), 1 - fade(f, T.slot - 10, T.slot)) }}>
            {f < 34 && (
              <At x={540} y={1200} scale={pop(f, 4)}>
                <Whole size={420} />
              </At>
            )}
            {f >= 34 &&
              Array.from({ length: 9 }, (_, i) => {
                if (f < T.pin - 12 && f >= FIRST[i].out) return null;
                const spread = prog(f, [36, 64]);
                const from = { x: 540 + ((i % 3) - 1) * 140, y: 1200 + (Math.floor(i / 3) - 1) * 140 };
                const to = { x: 540 + ((i % 3) - 1) * 200, y: 1200 + (Math.floor(i / 3) - 1) * 180 };
                const p = lerp(from, to, spread);
                return (
                  <At key={i} x={p.x} y={p.y} scale={1}>
                    <Mail n={i + 1} size={130} badge={f >= T.pin ? 1.4 * pop(f, T.pin + 14 + i * 7) : 0} />
                  </At>
                );
              })}
          </AbsoluteFill>
        )}

        <Rides f={f} list={second ? SECOND : FIRST} badge={second ? 1 : 0} />

        {/* first time: in the order of arrival */}
        {inside(f, T.road + 45, T.pin) && (
          <AbsoluteFill style={{ opacity: Math.min(fade(f, T.road + 110, T.road + 122), 1 - fade(f, T.pin - 12, T.pin)) }}>
            <Frame cells={cells as never} f={f} badge={false} shake={shake} />
            <At x={780} y={1050} scale={pop(f, T.wrong + 6)}>
              <Tag text="拼錯了" accent size={64} />
            </At>
            <At x={780} y={1270} scale={pop(f, T.wrong + 16)}>
              <Whole size={210} />
            </At>
            <At x={780} y={1412} scale={pop(f, T.wrong + 16)}>
              <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 34, color: COLORS.muted }}>原本的照片</div>
            </At>
          </AbsoluteFill>
        )}
        {/* second time: by number */}
        {second && (
          <AbsoluteFill style={{ opacity: fade(f, T.slot, T.slot + 12) }}>
            <Frame cells={cells as never} f={f} badge />
            <Lists f={f} />
          </AbsoluteFill>
        )}
        {lost && f < FALL.gone && (
          <div
            style={{
              position: "absolute",
              left: lerp(FROM, TO, 0.55 * fade(f, FALL.out, FALL.at)).x - 36,
              top: FROM.y - 36 + 220 * fallP * fallP,
              transform: `scale(${pop(f, FALL.out)}) rotate(${-50 * fallP}deg)`,
              opacity: 1 - fade(fallP, 0.6, 1),
            }}
          >
            <Mail n={4} badge={1} />
          </div>
        )}
        {lost && <Rides f={f} list={[AGAIN]} badge={1} />}
        {lost && (
          <At x={500} y={780} scale={pop(f, AGAIN.out)} opacity={1 - fade(f, AGAIN.there, AGAIN.there + 10)}>
            <Tag text="同一個編號，再寄一次" size={36} />
          </At>
        )}
      </AbsoluteFill>
      {f >= T.summary && <Summary frame={f - T.summary} />}
      <KeyPoint hold={KEY_POINT} text={"寄之前先「編號」\n收到再照號碼排好"} act="thumb" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { title: "每封信都有「編號」", detail: "寄的人在出發前就寫好" },
  { title: "照號碼放，不照先後放", detail: "晚到的也會回到自己的格子" },
  { title: "缺一號，後面的先等", detail: "補齊了，才一起交給程式" },
  { title: "這裡簡化：一封一個號碼", detail: "真正的 TCP 是替每個位元組編號" },
];

const Summary: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", top: 210, left: 90, right: 90 }}>
    <div style={{ opacity: fade(frame, 4, 14) }}>
      <MonoLabel>// Pin it down</MonoLabel>
      <div style={{ marginTop: 20, fontFamily: FONTS.body, fontWeight: 700, fontSize: 66, color: COLORS.fg }}>序號，亂了也排得回來</div>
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
          <Badge n={i + 1} size={76} />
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
  ...heroSounds({ hook: AT.hook, point: S0 + KEY_POINT.at, blocks: AT.build, end: AT.end }),
  { file: "click.wav", at: H0 + 36, volume: 0.45 },
  { file: "alert.wav", at: H0 + 150, volume: 0.35 },
  { file: "click.wav", at: stageAt(36), volume: 0.45 },
  { file: "click.wav", at: stageAt(FIRST[0].out), volume: 0.45 },
  { file: "alert.wav", at: stageAt(T.wrong + 6), volume: 0.35 },
  ...[0, 3, 6].map((i) => ({ file: "pop.wav", at: stageAt(T.pin + 14 + i * 7), volume: 0.4 })),
  ...SECOND.filter((t) => t.n !== 4).map((t) => ({ file: "pop.wav", at: stageAt(t.there), volume: 0.3 })),
  { file: "confirm.wav", at: stageAt(SECOND[3].there), volume: 0.45 },
  { file: "alert.wav", at: stageAt(FALL.at), volume: 0.3 },
  { file: "click.wav", at: stageAt(AGAIN.out), volume: 0.45 },
  { file: "confirm.wav", at: stageAt(AGAIN.there), volume: 0.45 },
  { file: "success.wav", at: stageAt(T.summary + 10), volume: 0.4 },
  ...REPLAY.sfx.map((s) => ({ ...s, at: B0 + s.at })),
];

export const OrderShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.pin, build: AT.build, end: AT.end }}
    captions={CAPTIONS}
    music="order-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.hook} blocks={AT.build} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={8} title={"信的順序亂了\n照片為什麼「沒拼錯」？"} />
    </Sequence>
    <Sequence from={AT.hook} durationInFrames={LEN.hook + XFADE}>
      <Hook />
    </Sequence>
    <Sequence from={AT.stage} durationInFrames={LEN.stage}>
      <Scene duration={LEN.stage} fadeOut={false}>
        <Stage />
      </Scene>
    </Sequence>
    <Sequence from={AT.build} durationInFrames={LEN.build + XFADE}>
      <Scene duration={LEN.build + XFADE}>
        <Replay />
      </Scene>
    </Sequence>
    <Sequence from={AT.end}>
      <EndCard
        duration={LEN.end}
        title="照號碼排，就不會亂"
        titleSize={84}
        subtitle="如果要的是「快」，還需要停下來等嗎？"
        chips={["先編號", "照號碼放", "補齊再交"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
