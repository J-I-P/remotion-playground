// The opener for long landscape films. The hero covers the whole film first:
// a road runs across the wide frame, he rolls in as a ball, pops up on his legs
// halfway and walks on, and the title lands word by word as he passes under it. At the far end his mark turns into a "?", the question appears
// under the title, and the stops along the road get their words, one hit after another. Then the road folds up into the progress bar at the top right and he
// jumps to his corner, so the first scene starts with both in place.
// The held moment (COVER_FRAME) is laid out to work as the video's cover too (LongThumbnail).
// Sound (scripts/make-hero-sfx.mjs): opener-long.wav has the fixed beats;
// opener-long-letter.wav is one letter landing, because letters land at
// different times in every film.
import React from "react";
import { AbsoluteFill, Easing, Html5Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BrandBackground } from "../brand/BrandBackground";
import { Logo } from "../brand/Logo";
import { COLORS, FONTS } from "../brand/tokens";
import { clamp, MonoLabel } from "../shorts/parts";
import { fade, kf, pop, prog } from "../story/anim";
import { walk } from "../story/hero3d/acting";
import { HeroPose } from "../story/hero3d/Hero3D";
import { moodAt } from "../story/hero3d/MarkHero";

export const OPENER_FRAMES = 240;
export const COVER_FRAME = 165;
export const CORNER = { x: 118, y: 968, size: 104 }; // where he stands for the rest of the film
// The film's progress bar: chapters as segments, right-aligned.
export const BAR = { right: 1840, y: 62, w: 820, h: 8, gap: 10 };

const ORANGE = COLORS.accent;
const TRACK = "rgba(255,255,255,0.16)";
const ROAD = { x: 160, w: 1600, y: 830, h: 16 };
const SIZE = 200;
const STAND = 36; // the ball stops halfway and pops up on his legs
const STROLL = 46; // he walks on
const WALK = 104; // he arrives
const ASK = 112;
const HIT = 130; // the first word lands on the road
// Sizes always go title > line > words on the road. The line never wraps or shrinks,
// so it has to be written short. The words wrap first, and only then shrink a little.
const LINE = 58;
const DOWN = 60; // the cover image has no road, so all but the logo sits lower
const WORD = { max: 36, min: 30, rows: 2 };
const EVERY = 7; // frames between words, at most; many stops go faster
const FOLD = 204; // the road leaves
const JUMP = 210;
const MID_X = 800;
const END_X = 1706;
// The title sits left of where he stops, on one or two lines, as big as fits.
const TITLE = { x: ROAD.x, y: 205, w: 1400, h: 430, max: 250, min: 100, line: 1.2 };
const em = (c: string) => (c.charCodeAt(0) < 256 ? 0.6 : 1);

const width = (t: string) => [...t].reduce((n, c) => n + em(c), 0);
const wordFits = (label: string, room: number, size: number) =>
  label.split("\n").reduce((n, part) => n + Math.ceil(width(part) / Math.floor(room / size)), 0) <= WORD.rows;

const walkX = (f: number) =>
  f < STROLL
    ? interpolate(f, [0, STAND], [-140, MID_X], { ...clamp, easing: Easing.out(Easing.quad) })
    : interpolate(f, [STROLL, WALK], [MID_X, END_X], { ...clamp, easing: Easing.inOut(Easing.sin) });
const passes = (x: number) => {
  for (let f = 0; f < WALK; f++) if (walkX(f) >= x) return f;
  return WALK;
};

// Words on the road say what each chapter does for the viewer, in four to
// seven characters: a promise, not a topic name, and not the answer. A longer
// one wraps; put \n where it should break.
export type Stop = { label: string; share: number; hot?: boolean }; // share of the whole film, 0..1

export type LongOpenerProps = {
  field: string; // what the film is about, in the viewer's words: 網路
  title: string; // break it with \n when it is longer than about 8 characters
  hot: string; // the part of the title in orange
  line?: string; // one small line under the title, 24 characters at most
  stops: Stop[]; // one per chapter; "" for no word. Four or five stops read best
};
export const LongOpener: React.FC<LongOpenerProps & { still?: number; road?: boolean }> = ({ field, title, hot, line, stops, still, road = true }) => {
  const frame = useCurrentFrame();
  const f = still ?? frame;
  const x = walkX(f);
  const steps = walk(f - STROLL, 6);
  const moving = fade(f, STROLL, STROLL + 5) - fade(f, WALK - 8, WALK);
  const fold = prog(f, [FOLD, FOLD + 26]);
  const go = interpolate(f, [JUMP, OPENER_FRAMES - 4], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const out = 1 - fade(f, FOLD - 4, FOLD + 8);
  const ground = ROAD.y - SIZE / 2;

  const sum = stops.reduce((n, s) => n + s.share, 0);
  const roadW = ROAD.w - BAR.gap * (stops.length - 1);
  const barLeft = BAR.right - BAR.w * sum - BAR.gap * (stops.length - 1);
  let before = 0;
  const segs = stops.map((s, i) => {
    const seg = {
      ...s,
      x: ROAD.x + (before / sum) * roadW + i * BAR.gap, w: (s.share / sum) * roadW,
      bx: barLeft + before * BAR.w + i * BAR.gap, bw: s.share * BAR.w,
    };
    before += s.share;
    return seg;
  });
  const mix = (a: number, b: number) => a + (b - a) * fold;
  const rows = title.split("\n").map((r) => [...r]);
  const widest = Math.max(...title.split("\n").map(width));
  const size = Math.min(TITLE.max, TITLE.w / widest, TITLE.h / (rows.length * TITLE.line));
  if (size < TITLE.min) throw new Error(`Long opener: the title "${title}" is too long; break it with \\n or shorten it`);
  if (line && width(line) * LINE > TITLE.w) throw new Error(`Long opener: the line "${line}" must fit on one row, ${Math.floor(TITLE.w / LINE)} characters at most`);
  const top = (TITLE.h - rows.length * size * TITLE.line) * 0.35; // a short title sits lower
  const hotFrom = title.replace("\n", "").indexOf(hot);
  const count = rows.flat().length;
  let nth = 0;
  const letters = rows.flatMap((r, row) => {
    let left = TITLE.x;
    return r.map((c) => {
      const w = em(c) * size;
      const y = TITLE.y + top + row * size * TITLE.line;
      // He is tall enough to hide a low line, so its letters wait until he has gone by.
      const wait = y + size * TITLE.line > ROAD.y - SIZE * 1.9 ? SIZE * 0.6 : 0;
      const clear = passes(left + w / 2 + wait);
      // One line lands as he passes under it. Two lines land in reading order.
      const at = rows.length === 1 ? clear : Math.max(clear * (row ? 1 : 0), Math.round(20 + (74 * nth) / (count - 1)));
      const l = { c, w, x: left, y, at, hot: nth >= hotFrom && nth < hotFrom + [...hot].length };
      left += w;
      nth++;
      return l;
    });
  });
  const lineY = TITLE.y + top + rows.length * size * TITLE.line + 22;
  const named = segs.filter((s) => s.label);
  const every = Math.min(EVERY, 24 / Math.max(1, named.length - 1));
  const words = named.map((s, i) => ({ ...s, lit: passes(s.x), at: Math.round(HIT + i * every) }));
  const rooms = words.map((w, i) => (words[i + 1]?.x ?? 1880) - w.x - 28);
  let word = WORD.max;
  while (word > WORD.min && !words.every((w, i) => wordFits(w.label, rooms[i], word))) word--;
  const tooLong = words.find((w, i) => !wordFits(w.label, rooms[i], word));
  if (tooLong) throw new Error(`Long opener: "${tooLong.label}" is too long for its chapter on the road`);
  const last = words.filter((w) => f >= w.at).pop();
  const shake = last ? (last.hot ? 14 : 7) * Math.exp(-(f - last.at) / 2.5) * Math.cos((f - last.at) * 2.4) : 0;

  return (
    <AbsoluteFill style={{ transform: `translateY(${shake}px)` }}>
      {still === undefined && (
        <>
          <Html5Audio src={staticFile("sfx/opener-long.wav")} volume={0.7} />
          {letters.map((l, i) => (
            <Sequence key={i} from={l.at} layout="none">
              <Html5Audio src={staticFile("sfx/opener-long-letter.wav")} volume={0.7 * Math.min(1, 6 / letters.length)} />
            </Sequence>
          ))}
          {words.map((w, i) => (
            <Sequence key={i} from={w.at} layout="none">
              <Html5Audio src={staticFile("sfx/opener-long-hit.wav")} volume={w.hot ? 0.85 : 0.5} />
            </Sequence>
          ))}
        </>
      )}
      <div style={{ position: "absolute", left: 80, top: road ? 44 : 44 - DOWN, opacity: fade(f, 4, 14) }}>
        <Logo variant="horizontal" height={50} />
      </div>
      {road && segs.map((s, i) => {
        const h = mix(ROAD.h, BAR.h);
        return (
          <div
            key={i}
            style={{
              position: "absolute", left: mix(s.x, s.bx), top: mix(ROAD.y, BAR.y), width: mix(s.w, s.bw), height: h, borderRadius: h / 2,
              backgroundColor: TRACK, overflow: "hidden", opacity: fade(f, 0, 8),
            }}
          >
            <div style={{ width: `${100 * (f < ASK ? fade(x, s.x, s.x + s.w) : 1)}%`, height: "100%", backgroundColor: ORANGE, opacity: 1 - fold }} />
          </div>
        );
      })}
      <div style={{ opacity: out }}>
        <div style={{ position: "absolute", left: ROAD.x, top: 146 + top, opacity: fade(f, 12, 22) }}>
          <MonoLabel size={46}>Ask why · {field}</MonoLabel>
        </div>
        {letters.map((l, i) => (
          <div
            key={i}
            style={{
              position: "absolute", left: l.x, top: l.y, width: l.w, textAlign: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: size * 0.97, lineHeight: TITLE.line,
              color: l.hot ? ORANGE : COLORS.fg, opacity: fade(f, l.at, l.at + 4), transform: `translateY(${(1 - pop(f, l.at)) * -size * 0.35}px)`,
            }}
          >
            {l.c}
          </div>
        ))}
        <div
          style={{
            position: "absolute", left: ROAD.x, top: lineY, whiteSpace: "nowrap", fontFamily: FONTS.body, fontWeight: 700, fontSize: LINE, color: COLORS.fg,
            opacity: fade(f, ASK + 6, ASK + 14), transform: `translateY(${(1 - pop(f, ASK + 6)) * 24}px)`,
          }}
        >
          {line}
        </div>
        {road && words.map((w, i) => (
          <React.Fragment key={w.x}>
            <div
              style={{
                position: "absolute", left: w.x - 17, top: ROAD.y + ROAD.h / 2 - 17, width: 34, height: 34, borderRadius: 17, boxSizing: "border-box",
                backgroundColor: COLORS.bg, border: `7px solid ${ORANGE}`, transform: `scale(${f < w.lit ? 0 : pop(f, w.lit) + 0.5 * kf(f, [[w.at - 1, 0], [w.at, 1], [w.at + 8, 0]])})`,
              }}
            />
            <div
              style={{
                position: "absolute", left: w.x - 17, top: ROAD.y + 46, width: rooms[i], whiteSpace: "pre-line", wordBreak: "break-all", fontFamily: FONTS.body, fontWeight: 700, fontSize: word, lineHeight: 1.2,
                color: w.hot ? ORANGE : COLORS.fg, transformOrigin: "0% 22px", opacity: fade(f, w.at - 3, w.at - 1),
                transform: `scale(${kf(f, [[w.at - 3, 1.8], [w.at, 0.92], [w.at + 3, 1.04], [w.at + 6, 1]])})`,
              }}
            >
              {w.label}
            </div>
          </React.Fragment>
        ))}
      </div>
      <div
        style={{
          position: "absolute", left: x + (CORNER.x - x) * go, top: ground + (CORNER.y - ground) * go,
          transform: `scale(${1 + (CORNER.size / SIZE - 1) * go})`,
        }}
      >
        <HeroPose
          x={0}
          y={0}
          size={SIZE}
          {...moodAt(f, [[0, "calm"], [ASK, "wonder"], [JUMP - 6, "happy"], [JUMP + 14, "calm"]])}
          markScale={kf(f, [[ASK - 2, 1], [ASK + 5, 1.5], [ASK + 11, 1.1], [ASK + 17, 1.2], [JUMP - 6, 1.2], [JUMP, 1]])}
          roll={(MID_X - Math.min(x, MID_X)) / (SIZE / 2)} // without slipping, so he stops face up
          hop={steps.hop * moving + 0.75 * Math.sin(fade(f, STAND, STAND + 9) * Math.PI) + 1.9 * Math.sin(go * Math.PI)}
          lean={steps.lean * moving + kf(f, [[STAND - 8, 0], [STAND - 2, -0.16], [STAND + 5, 0]]) + 0.12 * Math.sin((f - 130) / 7) * fade(f, 130, 140) * (1 - fade(f, JUMP - 14, JUMP - 6))}
          squash={kf(f, [[STAND - 5, 0], [STAND, 0.9], [STAND + 4, -0.6], [STAND + 9, 0.6], [STAND + 13, 0], [WALK - 2, 0], [WALK + 3, 0.7], [WALK + 9, 0], [JUMP - 8, 0], [JUMP - 2, 1], [JUMP + 4, -0.5], [OPENER_FRAMES - 8, -0.3], [OPENER_FRAMES - 4, 1], [OPENER_FRAMES, 0]])}
          yaw={kf(f, [[STAND, 0.1], [STAND + 10, 0.95], [WALK - 4, 0.95], [WALK + 8, -0.35], [JUMP - 8, -0.35], [JUMP + 2, -0.8], [OPENER_FRAMES - 8, -0.8], [OPENER_FRAMES, 0.4]])}
          legs={{ grow: pop(f, STAND), left: { swing: (steps.legs?.left?.swing ?? 0) * moving, lift: (steps.legs?.left?.lift ?? 0) * moving }, right: { swing: (steps.legs?.right?.swing ?? 0) * moving, lift: (steps.legs?.right?.lift ?? 0) * moving } }}
          arms={moving > 0.05 ? steps.arms : undefined}
        />
      </div>
    </AbsoluteFill>
  );
};

// The held moment as a still, exactly as in the film.
export const LongCover: React.FC<LongOpenerProps> = (props) => (
  <AbsoluteFill>
    <BrandBackground />
    <LongOpener {...props} still={COVER_FRAME} />
  </AbsoluteFill>
);

// The same moment without the road, for the platform's cover image: its words are
// too small to read in a list. What is left moves down to the middle.
export const LongThumbnail: React.FC<LongOpenerProps> = (props) => (
  <AbsoluteFill>
    <BrandBackground />
    <AbsoluteFill style={{ top: DOWN }}>
      <LongOpener {...props} still={COVER_FRAME} road={false} />
    </AbsoluteFill>
  </AbsoluteFill>
);

// On its own, to look at in the Studio.
export const LongOpenerPreview: React.FC<LongOpenerProps> = (props) => (
  <AbsoluteFill>
    <BrandBackground />
    <LongOpener {...props} />
  </AbsoluteFill>
);
export const SAMPLE: LongOpenerProps = {
  field: "網路",
  title: "有人上傳，\n視訊為什麼就卡？",
  hot: "為什麼",
  line: "測速明明很快，那慢的是什麼？",
  stops: [
    { label: "", share: 0.08 }, { label: "抓出原因", share: 0.25 }, { label: "為什麼會塞", share: 0.25 },
    { label: "實測三招", share: 0.21, hot: true }, { label: "你家怎麼修", share: 0.16 }, { label: "", share: 0.05 },
  ],
};
