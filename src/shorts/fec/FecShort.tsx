// "漏掉的那塊，不用重寄也能補回來？" — Ask why #10, a story Short about forward
// error correction. A friend's computer cuts each video frame into parts and
// sends them to the hero (the viewer's own computer). One part gets lost.
// Ask why (asking for it again takes a round trip) → Pin it down (send the sum
// of the parts too, and work the lost one out) → Build it (250 frames, without
// and with a backup part) → end card. All timing is in frames at 30fps.
//
// Simplifications (kept on purpose, see the PR):
// - the backup is a plain sum of small numbers; real codes XOR the bytes (RFC 8627).
// - four parts and one backup per frame. Real apps pick this by how bad the road is,
//   and ask for the part again when there is time for that (RFC 8854 section 8).
// - this is how it is done for video. For sound the backup usually rides inside
//   the next packet instead (RFC 8854 section 4).
// - the story runs far slower than a real call.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { Scene } from "../parts";
import { fade, inside, pop, timeline } from "../../story/anim";
import { type Caption } from "../../story/Captions";
import { SummaryList, Tag } from "../../story/cards";
import { At, Bystander, KAOMOJI_FONT } from "../../story/cast";
import { EndCard } from "../../story/EndCard";
import { BLOCKS_CUT, HeroCuts, heroSounds, holdFor, KeyPoint, LENS_IN } from "../../story/hero3d/episode";
import { Hero3D } from "../../story/hero3d/Hero3D";
import type { Mood } from "../../story/hero3d/model";
import { HERO_OPENER_FRAMES, HeroOpener } from "../../story/hero3d/opener";
import { type Sfx, StoryShort } from "../../story/StoryShort";
import { REPLAY, Replay } from "./Replay";

// ---------------------------------------------------------------------------
// Timing
// ---------------------------------------------------------------------------
const T = {
  lost: 130, // one part falls off the road
  again: 235, // asking for it again takes a round trip
  pin: 400, // before leaving: numbers
  sum: 510, // the backup is their sum
  send: 640, // all five leave, the same part falls
  solve: 770, // worked out from the sum
  cost: 930, // what it costs, and when it fails
  name: 1080,
  summary: 1200,
};
const KEY_POINT = holdFor(T.cost);
const LEN = {
  intro: HERO_OPENER_FRAMES,
  hook: 215 + LENS_IN,
  stage: T.summary + KEY_POINT.len + 235,
  build: REPLAY.len,
  end: 180,
};
const { at: AT, total } = timeline(["intro", "hook", "stage", "build", "end"] as const, LEN);
export const FEC_FRAMES = total;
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
  hk(0, 105, ASK, "跟朋友視訊\n畫面在路上「掉了一塊」"),
  hk(105, 215, ASK, "沒有重寄，卻「補回來」了\n怎麼辦到的？"),
  st(0, T.lost, ASK, "一格畫面資料很多\n會切成「好幾塊」分開寄"),
  st(T.lost, T.again, ASK, "其中一塊\n在路上「掉了」"),
  st(T.again, T.pin, ASK, "請對方重寄，要多跑一趟\n補到時可能「來不及」了"),
  st(T.pin, T.sum, PIN, "換個做法：寄出前先準備\n畫面在電腦裡都是「數字」"),
  st(T.sum, T.send, PIN, "把四塊「加起來」\n總和當作「備份」一起寄"),
  st(T.send, T.solve, PIN, "同一塊又掉了\n但這次「總和」有到"),
  st(T.solve, T.cost, PIN, "總和減掉收到的\n就是「漏掉的那塊」"),
  st(T.cost, T.name, PIN, "代價是每次都要多寄\n一次掉兩塊，也「算不回來」"),
  st(T.name, T.summary, PIN, "這叫「前向錯誤更正」\n英文縮寫是 FEC"),
  ...REPLAY.captions.map((c) => ({ ...c, from: B0 + c.from, to: B0 + c.to })),
];

// ---------------------------------------------------------------------------
// The picture, in four parts
// ---------------------------------------------------------------------------
const NUMBERS = [3, 5, 2, 4]; // what each part "says"
const SUM = NUMBERS.reduce((a, b) => a + b, 0);
const LOST = 2; // the third part

const Picture: React.FC<{ smile?: boolean }> = ({ smile = true }) => (
  <>
    <rect width={320} height={200} fill="#24425F" />
    <circle cx={262} cy={44} r={24} fill={COLORS.accent} />
    <rect x={20} y={22} width={76} height={58} rx={4} fill={BRAND.slateLight} />
    <path d="M58 22 V80 M20 51 H96" stroke="#24425F" strokeWidth={5} />
    <rect y={156} width={320} height={44} fill={BRAND.navy800} />
    <rect x={244} y={104} width={48} height={58} rx={4} fill="#2F6B58" />
    <path d="M36 130 h40 v34 a8 8 0 0 1 -8 8 h-24 a8 8 0 0 1 -8 -8 z M76 138 h8 a8 8 0 0 1 8 8 v4 a8 8 0 0 1 -8 8 h-8" fill={COLORS.accent} stroke={COLORS.accent} strokeWidth={4} fillRule="evenodd" />
    <circle cx={160} cy={106} r={56} fill={BRAND.paper} />
    <text x={160} y={116} textAnchor="middle" fontFamily={KAOMOJI_FONT} fontSize={32} fill={BRAND.navy}>
      {smile ? "・∀・" : "・o・"}
    </text>
  </>
);

const Part: React.FC<{ q: number; width?: number }> = ({ q, width = 104 }) => (
  <div style={{ padding: 4, borderRadius: 8, backgroundColor: BRAND.paper, boxShadow: "0 6px 16px rgba(0,0,0,0.35)" }}>
    <svg width={width} height={width * 0.625} viewBox={`${(q % 2) * 160} ${Math.floor(q / 2) * 100} 160 100`} style={{ display: "block" }}>
      <Picture />
    </svg>
  </div>
);

const Backup: React.FC<{ width?: number; text?: string }> = ({ width = 104, text = "備份" }) => (
  <div
    style={{
      width: width + 8,
      height: width * 0.625 + 8,
      borderRadius: 8,
      backgroundColor: COLORS.accent,
      color: COLORS.onAccent,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: FONTS.body,
      fontWeight: 700,
      fontSize: width * 0.34,
      boxShadow: "0 6px 16px rgba(0,0,0,0.35)",
    }}
  >
    {text}
  </div>
);

// The picture as the hero has it: a hole for every part that isn't here.
// `have` is how much of each part to show, 0..1.
const Assembled: React.FC<{ width: number; have: number[]; mark?: number }> = ({ width, have, mark = 0 }) => (
  <svg width={width} height={width * 0.625} viewBox="0 0 320 200" style={{ display: "block" }}>
    {have.map((v, q) => {
      const [x, y] = [(q % 2) * 160, Math.floor(q / 2) * 100];
      return (
        <g key={q}>
          <rect x={x + 3} y={y + 3} width={154} height={94} rx={8} fill={BRAND.navy} stroke={BRAND.slateLight} strokeWidth={3} strokeDasharray="8 8" />
          <svg x={x} y={y} width={160.6} height={100.6} viewBox={`${x} ${y} 160.6 100.6`} opacity={v}>
            <Picture />
          </svg>
        </g>
      );
    })}
    {mark > 0 && <rect x={(LOST % 2) * 160 + 3} y={Math.floor(LOST / 2) * 100 + 3} width={154} height={94} rx={8} fill="none" stroke={COLORS.accent} strokeWidth={6} opacity={mark} />}
  </svg>
);

// ---------------------------------------------------------------------------
// Hook: a part of the call's picture is gone, then it is back
// ---------------------------------------------------------------------------
const GONE = [50, 130];
const Hook: React.FC = () => {
  const f = Math.max(0, useCurrentFrame() - LENS_IN);
  const gone = inside(f, GONE[0], GONE[1]);
  const back = fade(f, GONE[1], GONE[1] + 12);
  return (
    <Scene duration={LEN.hook + XFADE}>
      <div style={{ position: "absolute", left: 130, top: 520, width: 820, padding: 18, boxSizing: "border-box", borderRadius: 34, backgroundColor: COLORS.surface, border: `5px solid ${gone ? COLORS.accent : BRAND.slateLight}` }}>
        <div style={{ borderRadius: 18, overflow: "hidden" }}>
          <Assembled width={774} have={[1, 1, f < GONE[0] ? 1 : back, 1]} mark={f < GONE[0] ? 0 : 1 - fade(f, GONE[1] + 40, GONE[1] + 54)} />
        </div>
      </div>
      <At x={330} y={905} scale={gone ? pop(f, GONE[0] + 4) : 0}>
        <Tag text="少一塊" accent size={56} />
      </At>
      <Hero3D x={540} y={1330} size={160} beats={[[0, "happy"], [LENS_IN + GONE[0] + 6, "alarmed"], [LENS_IN + GONE[1] + 8, "wonder"]]} />
      <At x={540} y={1510} scale={pop(f, GONE[1] + 14)}>
        <Tag text="沒有重寄，自己補好了" accent size={48} />
      </At>
    </Scene>
  );
};

// ---------------------------------------------------------------------------
// The stage: the friend on the left, the road, and what the hero has below
// ---------------------------------------------------------------------------
const FRIEND = { x: 160, y: 640 };
const HERO = { x: 920, y: 640 };
const ROAD = { from: 270, to: 800, y: 620 };
const TRAVEL = 44;
const FALL = 26;
const roadX = (p: number) => ROAD.from + (ROAD.to - ROAD.from) * p;

const FIRST = [30, 54, 78, 102]; // when each part leaves
const RESEND = T.again + 78; // the request got there, the part leaves again
const RESENT = RESEND + TRAVEL;
const SECOND = [0, 1, 2, 3, 4].map((i) => T.send + 6 + i * 16); // the last one is the backup
const SOLVED = T.solve + 78;

const Ride: React.FC<{ f: number; out: number; falls?: boolean; children: React.ReactNode }> = ({ f, out, falls = false, children }) => {
  const half = out + TRAVEL / 2;
  const down = falls ? fade(f, half, half + FALL) : 0;
  if (f < out || f >= (falls ? half + FALL : out + TRAVEL)) return null;
  return (
    <div style={{ position: "absolute", left: roadX(fade(f, out, out + TRAVEL)), top: ROAD.y + 200 * down * down, transform: `translate(-50%, -50%) rotate(${40 * down}deg) scale(${pop(f, out)})`, opacity: 1 - fade(down, 0.6, 1) }}>
      {children}
    </div>
  );
};

const Riders: React.FC<{ f: number }> = ({ f }) => (
  <>
    {FIRST.map((out, q) => (
      <Ride key={`a${q}`} f={f} out={out} falls={q === LOST}>
        <Part q={q} />
      </Ride>
    ))}
    {inside(f, T.again + 14, T.again + 14 + TRAVEL) && (
      <At x={roadX(1 - fade(f, T.again + 14, T.again + 14 + TRAVEL))} y={ROAD.y - 80} scale={pop(f, T.again + 14)}>
        <Tag text="再寄一次？" size={34} />
      </At>
    )}
    <Ride f={f} out={RESEND}>
      <Part q={LOST} />
    </Ride>
    {SECOND.map((out, q) => (
      <Ride key={`b${q}`} f={f} out={out} falls={q === LOST}>
        {q < 4 ? <Part q={q} /> : <Backup />}
      </Ride>
    ))}
  </>
);

// Before the backup: the picture so far, and how long the call has been waiting.
const Screen: React.FC<{ f: number }> = ({ f }) => {
  const have = FIRST.map((out, q) => (q === LOST ? fade(f, RESENT, RESENT + 8) : fade(f, out + TRAVEL, out + TRAVEL + 6)));
  const waits = f >= T.lost + 20 && f < RESENT;
  const here = FIRST.filter((out, q) => q !== LOST && f >= out + TRAVEL).length + (f >= RESENT ? 1 : 0);
  return (
    <>
      <div style={{ position: "absolute", left: 90, top: 900, fontFamily: FONTS.body, fontWeight: 700, fontSize: 34, color: COLORS.muted }}>你看到的畫面</div>
      <div style={{ position: "absolute", left: 90, top: 956, width: 900, height: 578, boxSizing: "border-box", padding: 12, borderRadius: 26, backgroundColor: COLORS.surface, border: `5px solid ${waits ? COLORS.accent : BRAND.slateLight}` }}>
        <Assembled width={866} have={have} mark={waits ? 1 : 0} />
      </div>
      <At x={860} y={916} scale={pop(f, FIRST[0] + TRAVEL)}>
        <Tag text={`收到 ${here}／4 塊`} size={34} />
      </At>
      {f >= T.again + 10 && f < RESENT && (
        <At x={310} y={1385} scale={pop(f, T.again + 10)}>
          <Tag text="等…" accent size={52} />
        </At>
      )}
      {f >= RESENT + 6 && (
        <At x={310} y={1470} scale={pop(f, RESENT + 6)}>
          <Tag text="來不及了" size={46} />
        </At>
      )}
    </>
  );
};

// The numbers. The same desk twice: at the friend's before sending, then at the
// hero's with one part missing.
const SLOT = { y: 1050, step: 225, x: 202 };
const Num: React.FC<{ text: string; hot?: boolean }> = ({ text, hot = false }) => (
  <div style={{ marginTop: 8, textAlign: "center", fontFamily: FONTS.mono, fontWeight: 700, fontSize: 92, lineHeight: 1.1, color: hot ? COLORS.accent : COLORS.fg }}>{text}</div>
);
const Desk: React.FC<{ f: number }> = ({ f }) => {
  const mine = f >= T.send; // the hero's desk
  const shownAt = (q: number) => (mine ? SECOND[q] + TRAVEL : T.pin + 14 + q * 10);
  const sumAt = mine ? SECOND[4] + TRAVEL : T.sum + 22;
  const solved = f >= SOLVED;
  return (
    <div style={{ opacity: Math.min(fade(f, T.pin, T.pin + 10), mine ? fade(f, T.send, T.send + 8) : 1 - fade(f, T.send - 8, T.send)) }}>
      <div style={{ position: "absolute", left: 90, top: 850, fontFamily: FONTS.body, fontWeight: 700, fontSize: 38, color: COLORS.muted }}>{mine ? "你收到的" : "朋友的電腦，寄出前"}</div>
      {NUMBERS.map((n, q) => {
        const missing = mine && q === LOST && !solved;
        const at = mine && q === LOST ? SOLVED : shownAt(q);
        return (
          <React.Fragment key={q}>
            <div style={{ position: "absolute", left: SLOT.x + q * SLOT.step - 90, top: SLOT.y - 110, width: 180, height: 118, boxSizing: "border-box", borderRadius: 12, border: `4px dashed ${missing && f >= SECOND[4] ? COLORS.accent : COLORS.border}` }} />
            <At x={SLOT.x + q * SLOT.step} y={SLOT.y + 4} scale={pop(f, at)}>
              <div style={mine && q === LOST ? { outline: `6px solid ${COLORS.accent}`, borderRadius: 10 } : undefined}>
                <Part q={q} width={170} />
              </div>
              <Num text={`${n}`} hot={mine && q === LOST} />
            </At>
            {missing && f >= SECOND[4] && (
              <At x={SLOT.x + q * SLOT.step} y={SLOT.y + 60} scale={pop(f, SECOND[4])}>
                <Num text="?" hot />
              </At>
            )}
            {!mine && q < 3 && (
              <At x={SLOT.x + (q + 0.5) * SLOT.step} y={SLOT.y + 68} scale={pop(f, T.sum + 6)}>
                <Num text="+" hot />
              </At>
            )}
          </React.Fragment>
        );
      })}
      <At x={540} y={1340} scale={pop(f, sumAt)}>
        <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
          <Backup width={190} />
          <span style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 56, color: COLORS.fg }}>總和</span>
          <span style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 110, color: COLORS.accent }}>{SUM}</span>
        </div>
      </At>
      {mine && (
        <div style={{ position: "absolute", top: 1480, left: 0, right: 0, textAlign: "center", fontFamily: FONTS.mono, fontWeight: 700, fontSize: 76, color: COLORS.fg, whiteSpace: "pre" }}>
          <span style={{ opacity: fade(f, T.solve + 6, T.solve + 14) }}>{SUM}</span>
          {NUMBERS.filter((_, q) => q !== LOST).map((n, i) => (
            <span key={i} style={{ opacity: fade(f, T.solve + 20 + i * 16, T.solve + 28 + i * 16) }}>{` − ${n}`}</span>
          ))}
          <span style={{ color: COLORS.accent, opacity: fade(f, SOLVED, SOLVED + 6) }}>{` = ${NUMBERS[LOST]}`}</span>
        </div>
      )}
    </div>
  );
};

const LIMITS = [
  { title: "每 4 塊，多寄 1 塊", detail: "沒掉的時候，這塊就白寄了", at: T.cost + 6 },
  { title: "一次掉 2 塊", detail: "兩個都不知道，一個總和不夠算", at: T.cost + 62 },
];
const Limits: React.FC<{ f: number }> = ({ f }) => (
  <>
    {LIMITS.map((l, i) => (
      <div key={l.title} style={{ position: "absolute", left: 90, right: 90, top: 480 + i * 360, height: 324, boxSizing: "border-box", padding: "34px 40px", borderRadius: 26, backgroundColor: COLORS.surface, border: `4px solid ${i ? COLORS.accent : COLORS.border}`, opacity: fade(f, l.at, l.at + 10) }}>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 52, color: COLORS.fg }}>{l.title}</div>
        <div style={{ marginTop: 26, display: "flex", gap: 18 }}>
          {[0, 1, 2, 3].map((q) =>
            i && (q === 1 || q === 2) ? (
              <div key={q} style={{ width: 128, height: 83, boxSizing: "border-box", borderRadius: 8, border: `4px dashed ${COLORS.accent}`, color: COLORS.accent, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTS.mono, fontWeight: 700, fontSize: 48 }}>
                ?
              </div>
            ) : (
              <Part key={q} q={q} width={120} />
            ),
          )}
          <Backup width={120} />
        </div>
        <div style={{ marginTop: 22, fontFamily: FONTS.body, fontSize: 38, color: COLORS.muted }}>{l.detail}</div>
      </div>
    ))}
  </>
);

const MOODS: [number, Mood][] = [
  [0, "happy"], [T.lost + 10, "alarmed"], [T.again, "worried"], [T.pin, "wonder"], [T.sum + 20, "calm"], [T.send + 60, "alarmed"], [T.solve, "wonder"], [SOLVED + 4, "happy"],
];

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const f = KEY_POINT.beatAt(frame);
  const road = 1 - fade(f, T.cost - 1, T.cost);
  const talk = Math.floor(f / 8) % 2 ? "(・∀・)" : "(・o・)";
  return (
    <AbsoluteFill>
      {f < T.cost && (
        <AbsoluteFill style={{ opacity: road }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <line x1={ROAD.from - 30} x2={ROAD.to + 30} y1={ROAD.y} y2={ROAD.y} stroke={COLORS.border} strokeWidth={4} strokeDasharray="10 14" />
          </svg>
          <Bystander x={FRIEND.x} y={FRIEND.y} face={talk} label="朋友" />
          <Hero3D {...HERO} size={120} yaw={-0.35} beats={MOODS} tricks={[[T.again + 20, RESENT - 4, "loading"]]} opacity={KEY_POINT.heroOpacity(frame)} />
          <Riders f={f} />
          {f < T.pin && (
            <AbsoluteFill style={{ opacity: 1 - fade(f, T.pin - 10, T.pin) }}>
              <Screen f={f} />
            </AbsoluteFill>
          )}
          {f >= T.pin && <Desk f={f} />}
        </AbsoluteFill>
      )}
      {f >= T.cost && (
        <AbsoluteFill style={{ opacity: 1 - fade(f, T.summary, T.summary + 14) }}>
          <Limits f={f} />
          <Hero3D
            x={540}
            y={1370}
            size={150}
            beats={[[KEY_POINT.on(T.cost), "calm"], [KEY_POINT.on(T.cost + 66), "worried"], [KEY_POINT.on(T.name), "sure"]]}
          />
          <At x={540} y={1540} scale={pop(f, T.name + 8)}>
            <Tag text="先多帶一點，路上掉了也不怕" size={42} />
          </At>
        </AbsoluteFill>
      )}
      {f >= T.summary && <SummaryList frame={f - T.summary} title="FEC，先多寄一點" rows={SUMMARY} until={LEN.stage - BLOCKS_CUT - KEY_POINT.on(T.summary)} />}
      <KeyPoint hold={KEY_POINT} text={"多寄一份「總和」\n漏一塊也算得回來"} act="thumb" />
    </AbsoluteFill>
  );
};

const SUMMARY = [
  { title: "先多寄一塊「備份」", detail: "備份就是其他幾塊的總和" },
  { title: "掉了一塊，當場「算回來」", detail: "不用等對方重寄一次" },
  { title: "代價是多用流量", detail: "一次掉太多塊，還是救不回來" },
  { title: "這裡簡化：用加法", detail: "真的多半用 XOR，也會看路況決定" },
];

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
const stageAt = (t: number) => S0 + Math.round(KEY_POINT.on(t));
const SFX: Sfx[] = [
  ...heroSounds({ hook: AT.hook, point: S0 + KEY_POINT.at, blocks: AT.build, end: AT.end }),
  { file: "alert.wav", at: H0 + GONE[0] + 4, volume: 0.35 },
  { file: "pop.wav", at: H0 + GONE[1] + 4, volume: 0.45 },
  ...FIRST.map((out) => ({ file: "click.wav", at: stageAt(out), volume: 0.3 })),
  { file: "alert.wav", at: stageAt(FIRST[LOST] + TRAVEL / 2), volume: 0.35 },
  { file: "click.wav", at: stageAt(T.again + 14), volume: 0.4 },
  { file: "click.wav", at: stageAt(RESEND), volume: 0.4 },
  { file: "pop.wav", at: stageAt(T.sum + 22), volume: 0.5 },
  ...SECOND.map((out) => ({ file: "click.wav", at: stageAt(out), volume: 0.3 })),
  { file: "alert.wav", at: stageAt(SECOND[LOST] + TRAVEL / 2), volume: 0.35 },
  { file: "confirm.wav", at: stageAt(SOLVED), volume: 0.45 },
  { file: "pop.wav", at: stageAt(LIMITS[0].at), volume: 0.35 },
  { file: "pop.wav", at: stageAt(LIMITS[1].at), volume: 0.35 },
  { file: "confirm.wav", at: stageAt(T.name + 8), volume: 0.35 },
  { file: "success.wav", at: stageAt(T.summary + 10), volume: 0.4 },
  ...REPLAY.sfx.map((s) => ({ ...s, at: B0 + s.at })),
];

export const FecShort: React.FC = () => (
  <StoryShort
    marks={{ hook: AT.hook, pin: S0 + T.pin, build: AT.build, end: AT.end }}
    captions={CAPTIONS}
    music="fec-bgm.wav" // scripts/make-story-bgm.mjs, synthesized, free to use
    sfx={SFX}
    hero3d
    cuts={<HeroCuts hook={AT.hook} blocks={AT.build} />}
  >
    <Sequence durationInFrames={LEN.intro}>
      <HeroOpener episode={10} title={"漏掉的那塊\n不用重寄也能「補回來」？"} />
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
        title="多寄一點，漏了也補得回來"
        titleSize={68}
        subtitle="視訊到一半換了網路，連線會斷嗎？"
        chips={["切成幾塊", "多寄總和", "算回來"]}
        hero3d
      />
    </Sequence>
  </StoryShort>
);
