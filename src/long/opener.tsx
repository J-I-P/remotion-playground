// The opener for long landscape films. The hero walks the whole film first: a
// road runs across the wide frame, the title lands word by word as he passes
// under it, and every chapter lights up as a stop. At the far end he asks the
// question. Then the road folds up into the progress bar at the top right and he
// jumps to his corner, so the first scene starts with both in place.
// Sound: public/sfx/opener-long.wav (scripts/make-hero-sfx.mjs), same beats.
import React from "react";
import { AbsoluteFill, Easing, Html5Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Logo } from "../brand/Logo";
import { COLORS, FONTS } from "../brand/tokens";
import { clamp, MonoLabel } from "../shorts/parts";
import { fade, kf, pop, prog } from "../story/anim";
import { walk } from "../story/hero3d/acting";
import { HeroPose } from "../story/hero3d/Hero3D";
import { moodAt } from "../story/hero3d/MarkHero";

export const OPENER_FRAMES = 210;
export const CORNER = { x: 118, y: 968, size: 104 }; // where he stands for the rest of the film
// The film's progress bar: chapters as segments, right-aligned.
export const BAR = { right: 1840, y: 62, w: 820, h: 8, gap: 10 };
export type Stop = { label: string; share: number }; // share of the whole film, 0..1

const ORANGE = COLORS.accent;
const TRACK = "rgba(255,255,255,0.16)";
const ROAD = { x: 160, w: 1600, y: 800, h: 14 };
const SIZE = 200;
const WALK = 104; // he arrives
const ASK = 112;
const FOLD = 174; // the road leaves
const JUMP = 180;
const END_X = 1706;
const GLYPH = 200;

const walkX = (f: number) => interpolate(f, [0, WALK], [-140, END_X], { ...clamp, easing: Easing.out(Easing.sin) });
const passes = (x: number) => {
  for (let f = 0; f < WALK; f++) if (walkX(f) >= x) return f;
  return WALK;
};

export const LongOpener: React.FC<{
  title: string; // full-width characters
  hot: string; // the end of the title, in orange
  line: string; // the question he asks
  stops: Stop[]; // one per chapter; the first may have no label
}> = ({ title, hot, line, stops }) => {
  const f = useCurrentFrame();
  const x = walkX(f);
  const steps = walk(f, 6);
  const moving = 1 - fade(f, WALK - 8, WALK);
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
  const letters = [...title, ...hot];
  const titleX = 960 - (letters.length * GLYPH) / 2;

  return (
    <AbsoluteFill>
      <Html5Audio src={staticFile("sfx/opener-long.wav")} volume={0.7} />
      <div style={{ position: "absolute", left: 80, top: 44, opacity: fade(f, 4, 14) }}>
        <Logo variant="horizontal" height={50} />
      </div>
      {segs.map((s, i) => {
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
        {segs.map((s, i) => {
          const at = passes(s.x);
          if (!s.label || f < at) return null;
          return (
            <React.Fragment key={i}>
              <div
                style={{
                  position: "absolute", left: s.x - 17, top: ROAD.y + ROAD.h / 2 - 17, width: 34, height: 34, borderRadius: 17, boxSizing: "border-box",
                  backgroundColor: COLORS.bg, border: `7px solid ${ORANGE}`, transform: `scale(${pop(f, at)})`,
                }}
              />
              <div
                style={{
                  position: "absolute", left: s.x - 17, top: ROAD.y + 44, fontFamily: FONTS.body, fontWeight: 700, fontSize: 32, color: COLORS.fg, whiteSpace: "nowrap",
                  opacity: fade(f, at, at + 6), transform: `translateY(${(1 - pop(f, at)) * 24}px)`,
                }}
              >
                {s.label}
              </div>
            </React.Fragment>
          );
        })}
        <div style={{ position: "absolute", left: 0, right: 0, top: 176, textAlign: "center", opacity: fade(f, 12, 22) }}>
          <MonoLabel size={34}>Ask why · 長片</MonoLabel>
        </div>
        {letters.map((c, i) => {
          const at = passes(titleX + (i + 0.5) * GLYPH);
          return (
            <div
              key={i}
              style={{
                position: "absolute", left: titleX + i * GLYPH, top: 236, width: GLYPH, textAlign: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: GLYPH - 6, lineHeight: 1.35,
                color: i < title.length ? COLORS.fg : ORANGE, opacity: fade(f, at, at + 4), transform: `translateY(${(1 - pop(f, at)) * -70}px)`,
              }}
            >
              {c}
            </div>
          );
        })}
        <div
          style={{
            position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", fontFamily: FONTS.body, fontWeight: 700, fontSize: 50, color: COLORS.fg,
            opacity: fade(f, ASK + 6, ASK + 14), transform: `translateY(${(1 - pop(f, ASK + 6)) * 24}px)`,
          }}
        >
          {line}
        </div>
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
          hop={steps.hop * moving + 1.9 * Math.sin(go * Math.PI)}
          lean={steps.lean * moving + 0.12 * Math.sin((f - 130) / 7) * fade(f, 130, 140) * (1 - fade(f, JUMP - 14, JUMP - 6))}
          squash={kf(f, [[WALK - 2, 0], [WALK + 3, 0.7], [WALK + 9, 0], [JUMP - 8, 0], [JUMP - 2, 1], [JUMP + 4, -0.5], [OPENER_FRAMES - 8, -0.3], [OPENER_FRAMES - 4, 1], [OPENER_FRAMES, 0]])}
          yaw={kf(f, [[WALK - 4, 0.95], [WALK + 8, -0.35], [JUMP - 8, -0.35], [JUMP + 2, -0.8], [OPENER_FRAMES - 8, -0.8], [OPENER_FRAMES, 0.4]])}
          legs={{ left: { swing: (steps.legs?.left?.swing ?? 0) * moving, lift: (steps.legs?.left?.lift ?? 0) * moving }, right: { swing: (steps.legs?.right?.swing ?? 0) * moving, lift: (steps.legs?.right?.lift ?? 0) * moving } }}
          arms={moving > 0.05 ? steps.arms : undefined}
        />
      </div>
    </AbsoluteFill>
  );
};
