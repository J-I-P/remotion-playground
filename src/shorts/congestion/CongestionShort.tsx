// "網路塞車了，電腦怎麼知道要慢下來？" — Ask why #07, a story Short about TCP
// congestion control. The hero (the viewer's own computer) sends numbered
// letters over a road with one crossing that everybody shares.
// Ask why (the queue at the crossing is full, letters get dropped, nobody says so)
// → Pin it down (a missing receipt is the clue: halve the batch, then add one
//   letter at a time, and halve again at the next loss)
// → Build it (a real transfer replayed at real speed: the road gets narrow, then wide again)
// → end card. All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see the PR):
// - halving and "+1 per round" is the classic rule (RFC 5681); newer ones such
//   as CUBIC (used in the measurement) cut less and grow along a curve.
// - loss is the only clue shown; some networks also mark packets (ECN) and some
//   senders watch delay. A lost letter is not always a traffic jam either.
// - letters go in separate rounds with one receipt each; real TCP sends
//   continuously and counts bytes. Slow start is left out.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { MonoLabel, Scene } from "../parts";
import { Building, type BuildingSpec, Clerk, windowXY } from "../port/props";
import { fade, inside, pop, timeline, type XY } from "../../story/anim";
import { type Caption, Highlighted } from "../../story/Captions";
import { At, Bystander } from "../../story/cast";
import { EndCard } from "../../story/EndCard";
import { BLOCKS_CUT, HeroCuts, heroSounds, holdFor, KeyPoint, LENS_IN } from "../../story/hero3d/episode";
import { Hero3D } from "../../story/hero3d/Hero3D";
import { HeroSitting } from "../../story/hero3d/kit";
import type { Mood } from "../../story/hero3d/model";
import { HERO_OPENER_FRAMES, HeroOpener } from "../../story/hero3d/opener";
import { type Sfx, StoryShort } from "../../story/StoryShort";
import { FALL, type Lane, queueUp, type Ride, type Spot, spotOf } from "./road";
import { REPLAY, Replay } from "./Replay";

export const FPS = 30;

// ---------------------------------------------------------------------------
// Timing
// ---------------------------------------------------------------------------
// Beats inside the stage (frames from the start of the stage scene).
const T = {
  receipts: 110, // every letter brings a receipt back
  busy: 210, // others use the same crossing
  drop: 300, // the queue is full
  pin: 440, // nobody tells you; a receipt is missing
  cut: 570, // halve the batch
  grow: 710, // one more each round
  again: 910, // too much again: halve again
  fair: 1060, // everybody does this
  summary: 1210,
};
const KEY_POINT = holdFor(T.cut);

const LEN = {
  intro: HERO_OPENER_FRAMES,
  hook: 215 + LENS_IN,
  stage: T.summary + KEY_POINT.len + 240,
  build: REPLAY.len,
  end: 180,
};
const { at: AT, total } = timeline(["intro", "hook", "stage", "build", "end"] as const, LEN);
export const CONGESTION_FRAMES = total;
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
  hk(0, 105, ASK, "大家同時搶著用網路\n為什麼沒有「整個卡死」？"),
  hk(105, 215, ASK, "你的電腦怎麼知道\n前面塞車，該「慢下來」？"),
  st(0, T.receipts, ASK, "你的電腦在傳照片\n拆成一封封小信，分批寄"),
  st(T.receipts, T.busy, ASK, "每到一封，對方就回「回條」\n全都回來，代表路很順"),
  st(T.busy, T.drop, ASK, "這時候，別人也來用網路\n同一個路口開始「排隊」"),
  st(T.drop, T.pin, ASK, "隊伍排滿了\n再來的信會直接被「丟掉」"),
  st(T.pin, T.cut, PIN, "路口多半不會通知你\n線索是「少了回條」"),
  st(T.cut, T.grow, PIN, "原本一批寄 8 封\n馬上「減半」，只寄 4 封"),
  st(T.grow, T.again, PIN, "回條都到齊了\n下一批就「多寄 1 封」"),
  st(T.again, T.fair, PIN, "加到又有信掉了\n就再減半，重新慢慢加"),
  st(T.fair, T.summary, PIN, "大家的電腦都「讓一點」\n路口才不會一直塞死"),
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

// A letter on the road. Without a number it belongs to somebody else.
const Letter: React.FC<{ n?: number; mine?: boolean }> = ({ n, mine = Boolean(n) }) => (
  <svg width={56} height={44} viewBox="0 0 56 44" style={{ display: "block" }}>
    <rect x={1.5} y={1.5} width={53} height={41} rx={7} fill={mine ? BRAND.paper : BRAND.slate} stroke={BRAND.navy} strokeWidth={3} />
    <path d="M4 6 L28 20 L52 6" fill="none" stroke={mine ? BRAND.slateLight : BRAND.navy} strokeWidth={2.5} />
    {n && (
      <text x={28} y={37} textAnchor="middle" fontFamily={FONTS.mono} fontWeight={700} fontSize={22} fill={BRAND.navy}>
        {n}
      </text>
    )}
  </svg>
);

const Receipt: React.FC<{ n: number }> = ({ n }) => (
  <div
    style={{
      width: 66,
      height: 40,
      borderRadius: 20,
      backgroundColor: COLORS.accent,
      color: COLORS.onAccent,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: FONTS.mono,
      fontWeight: 700,
      fontSize: 22,
    }}
  >
    {`${n}✓`}
  </div>
);

const Mail: React.FC<{ spot: Spot; n?: number; mine?: boolean }> = ({ spot, n, mine }) => (
  <div
    style={{
      position: "absolute",
      left: spot.x,
      top: spot.y,
      transform: `translate(-50%, -50%) rotate(${spot.fall * -50}deg)`,
      opacity: 1 - fade(spot.fall, 0.6, 1),
    }}
  >
    {spot.state === "back" && n ? <Receipt n={n} /> : <Letter n={n} mine={mine} />}
    {spot.state === "lost" && (
      <svg width={56} height={44} viewBox="0 0 56 44" style={{ position: "absolute", inset: 0 }}>
        <path d="M12 6 L44 38 M44 6 L12 38" stroke={COLORS.accent} strokeWidth={8} strokeLinecap="round" />
      </svg>
    )}
  </div>
);

// The crossing: a gate that lets one letter through at a time.
const Gate: React.FC<{ x: number; y: number; full: number }> = ({ x, y, full }) => (
  <>
    <div
      style={{
        position: "absolute",
        left: x - WAIT_W,
        top: y - 40,
        width: WAIT_W + 42,
        height: 80,
        boxSizing: "border-box",
        borderRadius: 18,
        border: `4px solid ${full > 0.5 ? COLORS.accent : "rgba(255,255,255,0.35)"}`,
        backgroundColor: `rgba(255,106,0,${0.16 * full})`,
      }}
    />
    <At x={x - WAIT_W / 2 + 20} y={y - 76}>
      <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 32, color: full > 0.5 ? COLORS.accent : COLORS.muted, whiteSpace: "nowrap" }}>
        {full > 0.5 ? "路口・排滿了" : "路口"}
      </div>
    </At>
  </>
);
const STEP_X = 62;
const WAIT_W = 3 * STEP_X + 42;

const Dashes: React.FC<{ lines: [XY, XY][] }> = ({ lines }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {lines.map(([a, b], i) => (
      <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={COLORS.border} strokeWidth={4} strokeDasharray="10 14" />
    ))}
  </svg>
);

const Server: React.FC<{ spec: BuildingSpec; glow?: number }> = ({ spec, glow = 0 }) => {
  const win = windowXY(spec, 0);
  return (
    <>
      <Building {...spec} name="相簿" plate="伺服器" open={[true]} glow={[glow]} />
      <Clerk x={win.x} y={win.y} face="(・ω・)" />
    </>
  );
};

// ---------------------------------------------------------------------------
// Everybody at one crossing: jammed in the hook, flowing once they all give way
// ---------------------------------------------------------------------------
const CROWD = { y: 900, gate: { x: 610, y: 900 }, home: 170 };
const CROWD_SERVER: BuildingSpec = { x: 890, y: 900, width: 260, ports: ["收件"] };
const SOURCES: XY[] = [-300, 0, 300].map((dy) => ({ x: CROWD.home, y: CROWD.y + dy }));
const crowd = (every: number) =>
  queueUp(
    Array.from({ length: Math.ceil((260 / every) * 3) }, (_, i) => ({
      id: i,
      from: { x: SOURCES[i % 3].x + 80, y: SOURCES[i % 3].y },
      out: Math.round((i * every) / 3),
    })),
    12,
    { travel: 24, deliver: 24, reply: 0 },
  );
const JAM = crowd(14);
const FLOW = crowd(48);

const Crowd: React.FC<{ f: number; rides: Ride[]; faces: string; children: React.ReactNode }> = ({ f, rides, faces, children }) => {
  const lane: Lane = { gate: CROWD.gate, step: STEP_X, exit: { x: 740, y: CROWD.y } };
  const full = rides === JAM ? fade(f, 60, 66) : 0;
  const tail = { x: CROWD.gate.x - WAIT_W - 10, y: CROWD.y };
  return (
    <>
      <Dashes lines={[...SOURCES.map((s): [XY, XY] => [{ x: s.x + 80, y: s.y }, tail]), [CROWD.gate, { x: 760, y: CROWD.y }]]} />
      <Gate {...CROWD.gate} full={full} />
      <Server spec={CROWD_SERVER} />
      {[0, 2].map((i) => (
        <Bystander key={i} x={SOURCES[i].x} y={SOURCES[i].y} face={faces} label="別人的電腦" />
      ))}
      {rides.map((r) => {
        const spot = spotOf(r, f, lane, CROWD.gate);
        return spot && <Mail key={r.id} spot={spot} mine={r.id % 3 === 1} />;
      })}
      {children}
    </>
  );
};

const Hook: React.FC = () => {
  const f = Math.max(0, useCurrentFrame() - LENS_IN);
  return (
    <Scene duration={LEN.hook + XFADE}>
      <Crowd f={f} rides={JAM} faces="(；・∀・)">
        <Hero3D x={CROWD.home} y={CROWD.y} size={120} beats={[[0, "calm"], [LENS_IN + 60, "alarmed"], [LENS_IN + 110, "wonder"]]} />
      </Crowd>
      <At x={540} y={1400} scale={pop(f, 62)}>
        <Tag text="大家搶同一個路口，信一直掉" accent size={48} />
      </At>
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// The stage
// ---------------------------------------------------------------------------
const HERO = { x: 150, y: 720 };
const SERVER: BuildingSpec = { x: 890, y: 720, width: 260, ports: ["收件"] };
const LANE: Lane = { gate: { x: 590, y: 640 }, step: STEP_X, exit: { x: 735, y: 640 } };
const HOME: XY = { x: 240, y: 800 }; // where the receipts come back

// Batch after batch. `gap` is how slowly the crossing lets this sender through:
// others take turns there once it is busy. `speed` fast-forwards later rounds.
const ROUNDS = [
  { at: 14, ids: [1, 2, 3, 4, 5, 6, 7, 8], gap: 8, speed: 1 },
  { at: 236, ids: [9, 10, 11, 12, 13, 14, 15, 16], gap: 16, speed: 1 },
  { at: 592, ids: [14, 16, 17, 18], gap: 13, speed: 1.3 }, // the two lost ones go again
  { at: 716, ids: [19, 20, 21, 22, 23], gap: 13, speed: 1.7 },
  { at: 814, ids: [24, 25, 26, 27, 28, 29], gap: 13, speed: 1.8 },
  { at: 916, ids: [30, 31, 32, 33, 34, 35, 36], gap: 13, speed: 1.7 },
].map((r) => {
  const rides = queueUp(
    r.ids.map((id, i) => ({ id, from: { x: 240, y: LANE.gate.y }, out: i * 6 })),
    r.gap,
    { travel: 22, deliver: 28, reply: 40 },
  );
  const stage = (t: number) => r.at + t / r.speed; // round time → stage beat
  return { ...r, rides, stage, loss: rides.some((x) => x.lost), done: stage(Math.max(...rides.map((x) => x.back))) };
});

// Somebody else's letters, taking turns at the crossing.
const OTHERS = { from: 214, to: T.fair, every: 16 };
const Others: React.FC<{ f: number }> = ({ f }) => (
  <>
    {Array.from({ length: Math.ceil((OTHERS.to - OTHERS.from) / OTHERS.every) }, (_, i) => {
      const t = f - OTHERS.from - i * OTHERS.every;
      if (t < 0 || t > 50) return null;
      const down = fade(t, 0, 24);
      const right = fade(t, 26, 50);
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: LANE.gate.x + 4 + 130 * right,
            top: 440 + (LANE.gate.y - 440) * down,
            transform: "translate(-50%, -50%)",
            opacity: Math.min(fade(t, 0, 6), 1 - fade(t, 40, 50)) * 0.9,
          }}
        >
          <Letter />
        </div>
      );
    })}
  </>
);

// This batch, letter by letter: on the way, receipt back, or missing.
const ROW_Y = 1040;
const Batch: React.FC<{ f: number }> = ({ f }) => {
  const k = ROUNDS.reduce((last, r, i) => (f >= r.at - 6 ? i : last), 0);
  const r = ROUNDS[k];
  const n = r.rides.length;
  return (
    <>
      {r.rides.map((ride, i) => {
        const back = !ride.lost && f >= r.stage(ride.back);
        const missing = ride.lost && f >= Math.min(r.done, r.stage(ride.arrive + 120));
        const sent = f >= r.stage(ride.out);
        const hot = back || missing;
        return (
          <At key={`${k}-${i}`} x={540 + (i - (n - 1) / 2) * 112} y={ROW_Y} scale={pop(f, r.at - 6 + i)}>
            <div
              style={{
                width: 98,
                height: 84,
                boxSizing: "border-box",
                borderRadius: 14,
                border: `4px ${missing ? "dashed" : "solid"} ${hot ? COLORS.accent : sent ? COLORS.muted : BRAND.paper}`,
                backgroundColor: back ? COLORS.accent : sent ? COLORS.surface : BRAND.paper,
                color: back ? COLORS.onAccent : missing ? COLORS.accent : sent ? COLORS.muted : BRAND.navy,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONTS.mono,
                fontWeight: 700,
                fontSize: missing ? 48 : 34,
              }}
            >
              {missing ? "？" : back ? `${ride.id}✓` : ride.id}
            </div>
          </At>
        );
      })}
    </>
  );
};

// How many letters per batch, one column per batch.
const COLUMN = { base: 1530, unit: 34, step: 140 };
const Columns: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ opacity: fade(f, T.cut + 4, T.cut + 16) }}>
    <div style={{ position: "absolute", top: 1150, left: 90, fontFamily: FONTS.body, fontWeight: 700, fontSize: 36, color: COLORS.muted }}>每一批寄幾封</div>
    <div style={{ position: "absolute", top: COLUMN.base, left: 90, right: 90, height: 4, backgroundColor: COLORS.border }} />
    {[...ROUNDS, { at: T.again + 100, ids: [0, 0, 0, 0], loss: false, done: T.fair }].map((r, i) => {
      if (f < r.at - 6) return null;
      const n = r.ids.length;
      const h = n * COLUMN.unit * Math.min(1, fade(f, r.at - 6, r.at + 6));
      const lost = r.loss && f >= Math.min(r.done, r.at + 60);
      return (
        <div key={i} style={{ position: "absolute", left: 90 + 10 + i * 128, top: COLUMN.base - h, width: 100, height: h }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              boxSizing: "border-box",
              borderRadius: "12px 12px 0 0",
              backgroundColor: lost ? "transparent" : COLORS.accent,
              border: `5px ${lost ? "dashed" : "solid"} ${COLORS.accent}`,
              borderBottom: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: -20,
              right: -20,
              bottom: 14,
              textAlign: "center",
              fontFamily: FONTS.mono,
              fontWeight: 700,
              fontSize: 44,
              color: lost ? COLORS.accent : COLORS.onAccent,
            }}
          >
            {n}
          </div>
          {lost && (
            <div style={{ position: "absolute", left: -20, right: -20, top: 18, textAlign: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 30, color: COLORS.fg }}>
              掉信
            </div>
          )}
        </div>
      );
    })}
  </AbsoluteFill>
);

// What he feels, by story beat.
const MOODS: [number, Mood][] = [
  [0, "calm"], [T.receipts + 50, "happy"], [T.busy + 20, "wonder"], [T.drop, "alarmed"], [T.pin, "wonder"], [T.cut, "sure"], [T.grow, "happy"], [T.again + 30, "worried"], [T.again + 90, "sure"],
];

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = KEY_POINT.beatAt(frame);
  const jam = ROUNDS.reduce((v, r) => {
    const first = r.rides.find((x) => x.lost);
    if (!first) return v;
    const from = r.stage(first.arrive);
    return Math.max(v, Math.min(fade(f, from - 4, from), 1 - fade(f, from + 40 / r.speed, from + 50 / r.speed)));
  }, 0);
  const toFair = fade(f, T.fair - 6, T.fair + 6);
  return (
    <AbsoluteFill>
      {f < T.fair + 6 && (
        <AbsoluteFill style={{ opacity: 1 - toFair }}>
          <Dashes
            lines={[
              [{ x: 235, y: LANE.gate.y }, { x: 750, y: LANE.gate.y }],
              [{ x: 235, y: HOME.y }, { x: 750, y: HOME.y }],
            ]}
          />
          <Gate {...LANE.gate} full={jam} />
          <Server spec={SERVER} />
          <Others f={f} />
          {ROUNDS.map((r, k) =>
            r.rides.map((ride) => {
              const spot = spotOf(ride, (f - r.at) * r.speed, LANE, HOME);
              return spot && <Mail key={`${k}-${ride.id}`} spot={spot} n={ride.id} />;
            }),
          )}
          <Batch f={f} />
          <Columns f={f} />
          <At x={540} y={1200} scale={pop(f, ROUNDS[0].done + 2)} opacity={1 - fade(f, T.busy, T.busy + 10)}>
            <Tag text="8 張回條，全到齊" size={46} />
          </At>
          <At x={540} y={1200} scale={pop(f, T.pin + 10)} opacity={1 - fade(f, T.cut - 10, T.cut)}>
            <Tag text="少了 2 張回條 → 有信掉了" accent size={46} />
          </At>
        </AbsoluteFill>
      )}
      {inside(f, T.fair - 6, T.summary + 14) && (
        <AbsoluteFill style={{ opacity: toFair * (1 - fade(f, T.summary, T.summary + 14)) }}>
          <Crowd f={f - T.fair + 60} rides={FLOW} faces="(・∀・)">
            <Hero3D x={CROWD.home} y={CROWD.y} size={120} beats={[[KEY_POINT.on(T.fair), "happy"]]} />
          </Crowd>
          <At x={540} y={1400} scale={pop(f, T.fair + 24)}>
            <Tag text="每台都少寄一點，信就過得去" accent size={48} />
          </At>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ opacity: 1 - toFair }}>
        {f < T.fair + 6 && (
          <Hero3D
            {...HERO}
            size={120}
            beats={MOODS.map(([t, mood]) => [KEY_POINT.on(t), mood] as const)}
            tricks={[[T.pin + 6, T.cut - 6, "search"]]}
            opacity={KEY_POINT.heroOpacity(frame)}
          />
        )}
      </AbsoluteFill>
      {f >= T.summary && <Summary frame={f - T.summary} />}

      <KeyPoint hold={KEY_POINT} text={"信掉了，就當作塞車\n先「少寄一點」"} act="warn" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { title: "少了回條，就當作塞車", detail: "掉信有別的原因，先慢下來最保險" },
  { title: "掉信就「減」，沒事就慢慢加", detail: "一直試，找出現在能寄多少" },
  { title: "大家都會自己調", detail: "看網頁、傳檔案時，多半都這樣讓" },
  { title: "這裡簡化：減半、每次加 1", detail: "這是經典做法，新的做法加減幅度不同" },
];

const Summary: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", top: 210, left: 90, right: 90 }}>
    <div style={{ opacity: fade(frame, 4, 14) }}>
      <MonoLabel>// Pin it down</MonoLabel>
      <div style={{ marginTop: 20, fontFamily: FONTS.body, fontWeight: 700, fontSize: 66, color: COLORS.fg }}>壅塞控制，自己踩煞車</div>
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
  ...heroSounds({ hook: AT.hook, point: S0 + KEY_POINT.at, blocks: AT.build, end: AT.end }),
  { file: "alert.wav", at: H0 + 62, volume: 0.35 },
  ...ROUNDS.flatMap((r) => [
    { file: "click.wav", at: stageAt(r.at), volume: 0.45 },
    ...r.rides.filter((x) => x.lost).map((x) => ({ file: "pop.wav", at: stageAt(r.stage(x.arrive)), volume: 0.5 })),
    ...(r.loss ? [] : [{ file: "confirm.wav", at: stageAt(r.done), volume: 0.35 }]),
  ]),
  { file: "alert.wav", at: stageAt(T.pin + 10), volume: 0.35 },
  { file: "confirm.wav", at: stageAt(T.fair + 24), volume: 0.35 },
  { file: "success.wav", at: stageAt(T.summary + 10), volume: 0.4 },
  ...REPLAY.sfx.map((s) => ({ ...s, at: B0 + s.at })),
];

export const CongestionShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.pin, build: AT.build, end: AT.end }}
    captions={CAPTIONS}
    music="congestion-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.hook} blocks={AT.build} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={7} title={"網路塞車了，電腦\n怎麼知道要「慢下來」？"} />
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
        title="信掉了，就先少寄一點"
        titleSize={80}
        subtitle="視訊通話等不了補寄，漏掉的畫面怎麼辦？"
        chips={["少了回條", "馬上減量", "再慢慢加"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
