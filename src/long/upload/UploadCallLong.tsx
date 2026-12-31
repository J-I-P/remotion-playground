// "有人上傳，視訊為什麼就卡？" A landscape film about one idea: when a road is
// jammed, the time goes into queueing. The words and the timing live in
// script.ts, the measurements in measured.ts.
import React from "react";
import { AbsoluteFill, Easing, Html5Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BrandBackground } from "../../brand/BrandBackground";
import { useFontsSettled } from "../../brand/fonts";
import { Hero3D } from "../../story/hero3d/Hero3D";
import type { Trick } from "../../story/hero3d/MarkHero";
import type { Mood } from "../../story/hero3d/model";
import { CORNER, LongOpener, type LongOpenerProps, OPENER_FRAMES } from "../opener";
import { Cause, Cold } from "./act1";
import { Limits } from "./act-limits";
import { Web, Yield } from "./act-real";
import { Tricks, Why } from "./act2";
import { Ending, Home } from "./act3";
import { ChapterHead, Chrome, fade, TermTag } from "./kit";
import { FILM_AT, lineAt, OPENER_AT, sections, total } from "./script";

export const UPLOAD_CALL_FRAMES = total;
const SCENES: Record<string, React.FC> = { cold: Cold, cause: Cause, yield: Yield, web: Web, why: Why, tricks: Tricks, limits: Limits, home: Home, end: Ending };

const when = ([id, share]: [string, number]) => {
  const l = lineAt(id);
  return Math.round(l.from + share * (l.to - l.from));
};

const BEATS: [string, number, Mood][] = [
  ["cold-01", 0, "happy"], ["cold-01", 0.7, "alarmed"], ["cold-02", 0, "wonder"], ["cold-02", 0.5, "worried"], ["cold-03", 0, "calm"], ["cold-03", 0.5, "plain"], ["cold-04", 0, "calm"], ["cold-05", 0, "wonder"],
  ["cause-01", 0, "sure"], ["cause-02", 0, "calm"], ["cause-05", 0.4, "happy"], ["cause-06", 0, "plain"], ["cause-08", 0, "wonder"], ["cause-09", 0, "plain"], ["cause-10", 0, "wonder"], ["cause-11", 0, "plain"], ["cause-12", 0, "alarmed"],
  ["cause-13", 0, "calm"], ["cause-14", 0.2, "worried"], ["cause-15", 0.5, "alarmed"], ["cause-16", 0, "worried"], ["cause-17", 0, "calm"], ["cause-18", 0, "wonder"], ["cause-19", 0, "alarmed"], ["cause-20", 0, "worried"], ["cause-21", 0, "calm"], ["cause-22", 0, "sure"],
  ["yield-01", 0, "wonder"], ["yield-02", 0.6, "sure"], ["yield-03", 0, "calm"], ["yield-04", 0.4, "happy"], ["yield-05", 0.4, "worried"], ["yield-06", 0, "alarmed"], ["yield-07", 0, "plain"], ["yield-08", 0.5, "wonder"], ["yield-09", 0, "calm"], ["yield-10", 0.5, "worried"], ["yield-12", 0, "happy"], ["yield-13", 0, "plain"], ["yield-14", 0.4, "worried"], ["yield-15", 0.5, "sure"], ["yield-16", 0, "calm"], ["yield-17", 0.2, "worried"], ["yield-18", 0, "calm"],
  ["web-01", 0, "worried"], ["web-02", 0.5, "wonder"], ["web-03", 0, "calm"], ["web-04", 0.5, "worried"], ["web-06", 0, "plain"], ["web-07", 0, "alarmed"], ["web-08", 0.4, "sure"],
  ["limits-01", 0, "happy"], ["limits-01", 0.5, "wonder"], ["limits-02", 0, "sure"], ["limits-04", 0, "worried"], ["limits-05", 0, "wonder"], ["limits-06", 0.3, "alarmed"], ["limits-08", 0, "calm"], ["limits-10", 0, "worried"], ["limits-11", 0, "calm"], ["limits-12", 0.4, "alarmed"], ["limits-13", 0.6, "happy"], ["limits-14", 0, "wonder"], ["limits-16", 0.3, "worried"], ["limits-16", 0.7, "alarmed"], ["limits-17", 0, "plain"], ["limits-18", 0.4, "happy"], ["limits-20", 0, "sure"],
  ["why-01", 0, "wonder"], ["why-03", 0, "sure"], ["why-04", 0.3, "alarmed"], ["why-04", 0.7, "worried"], ["why-05", 0, "wonder"], ["why-06", 0, "happy"], ["why-07", 0, "wonder"], ["why-08", 0, "calm"], ["why-09", 0.3, "alarmed"], ["why-10", 0, "plain"], ["why-12", 0, "wonder"],
  ["why-14", 0, "worried"], ["why-16", 0, "calm"], ["why-17", 0.6, "alarmed"], ["why-18", 0, "plain"], ["why-19", 0.4, "wonder"], ["why-20", 0, "worried"], ["why-22", 0, "calm"], ["why-23", 0.3, "alarmed"], ["why-24", 0, "happy"], ["why-25", 0, "plain"], ["why-27", 0.4, "worried"],
  ["tricks-01", 0, "sure"], ["tricks-03", 0, "worried"], ["tricks-04", 0, "calm"], ["tricks-05", 0, "happy"], ["tricks-06", 0.2, "wonder"], ["tricks-07", 0, "calm"], ["tricks-08", 0.4, "sure"], ["tricks-09", 0, "calm"], ["tricks-10", 0.4, "happy"], ["tricks-11", 0, "worried"], ["tricks-11", 0.5, "happy"], ["tricks-12", 0, "plain"],
  ["tricks-13", 0, "calm"], ["tricks-14", 0.4, "sure"], ["tricks-15", 0, "worried"], ["tricks-16", 0, "wonder"], ["tricks-17", 0.6, "plain"], ["tricks-18", 0.4, "worried"], ["tricks-19", 0, "sure"],
  ["home-01", 0, "wonder"], ["home-02", 0.4, "sure"], ["home-03", 0, "calm"], ["home-05", 0.6, "alarmed"], ["home-06", 0, "plain"], ["home-07", 0, "worried"], ["home-08", 0, "sure"],
  ["end-01", 0, "happy"], ["end-03", 0, "calm"], ["end-04", 0, "wonder"], ["end-05", 0, "happy"],
];
const beats = BEATS.map(([id, share, m]) => [when([id, share]), m] as const).sort((a, b) => a[0] - b[0]);
const TRICKS: [string, number, number, Trick][] = [
  ["cold-04", 0, 110, "search"], ["cause-01", 0.1, 160, "search"], ["cause-07", 0.3, 120, "signal"], ["cause-13", 0, 110, "search"], ["cause-20", 0.4, 130, "loading"], ["why-08", 0.1, 110, "signal"], ["why-15", 0.3, 120, "loading"], ["why-17", 0, 60, "spark"],
  ["tricks-04", 0.1, 100, "spark"], ["tricks-13", 0.1, 100, "signal"], ["home-03", 0.4, 150, "loading"], ["home-04", 0.2, 150, "signal"], ["yield-05", 0.3, 120, "loading"], ["yield-10", 0.2, 120, "signal"], ["web-04", 0.4, 120, "loading"], ["limits-02", 0.3, 110, "search"], ["end-05", 0.6, 130, "love"],
];
const tricks = TRICKS.map(([id, share, n, t]) => [when([id, share]), when([id, share]) + n, t] as const).sort((a, b) => a[0] - b[0]);

// He stands in his corner, and jumps into the picture for the moments that are his.
type Place = { x: number; y: number; size: number };
const PLACES: [string, number, Place][] = [
  ["cold-01", 0, { x: 1210, y: 745, size: 200 }],
  ["cold-05", 0, { x: 960, y: 750, size: 210 }],
  ["cause-01", 0, { x: 960, y: 700, size: 200 }],
  ["cause-02", 0, CORNER],
  ["cause-12", 0, { x: 1500, y: 760, size: 170 }],
  ["cause-13", 0, CORNER],
  ["yield-15", 0, { x: 960, y: 790, size: 170 }],
  ["yield-16", 0, CORNER],
  ["why-20", 0, { x: 300, y: 540, size: 200 }],
  ["why-22", 0, CORNER],
  ["tricks-16", 0, { x: 960, y: 750, size: 180 }],
  ["tricks-17", 0, CORNER],
  ["limits-01", 0, { x: 960, y: 800, size: 145 }],
  ["limits-03", 0, CORNER],
  ["end-01", 0, { x: 1210, y: 745, size: 200 }],
  ["end-02", 0, CORNER],
  ["end-04", 0, { x: 960, y: 760, size: 200 }],
  ["end-05", 0, { x: 1690, y: 790, size: 170 }],
];
const places = [
  ...PLACES.map(([id, share, p]) => ({ at: when([id, share]) - (id.endsWith("-01") ? 6 : 10), ...p })),
  { at: FILM_AT, ...CORNER }, // the opener leaves him in his corner
].sort((a, b) => a.at - b.at);
const LEAP = 22;
const Actor: React.FC<{ f: number }> = ({ f }) => {
  const i = Math.max(0, places.filter((p) => f >= p.at).length - 1);
  const to = places[i];
  const from = i === 0 || to.at === FILM_AT ? to : places[i - 1];
  const t = interpolate(f, [to.at, to.at + LEAP], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  const size = from.size + (to.size - from.size) * t;
  const arc = from === to ? 0 : Math.sin(t * Math.PI) * 130;
  return (
    <div style={{ position: "absolute", left: from.x + (to.x - from.x) * t, top: from.y + (to.y - from.y) * t - arc, transform: `scale(${size / 200})` }}>
      <Hero3D x={0} y={0} size={200} beats={beats} tricks={tricks} energy={to.size > 120 ? 0.8 : 0.6} yaw={f < when(["cold-03", 0]) ? -0.6 : f < OPENER_AT ? 0.5 : 0.35} />
    </div>
  );
};

export const OPENER: LongOpenerProps = {
  field: "網路",
  title: "有人上傳，\n視訊為什麼就卡？",
  hot: "為什麼",
  line: "測速明明很快，那慢的是什麼？",
  stops: sections.map((s) => ({ label: s.id === "yield" ? "視訊自己\n讓路" : s.title, share: (s.to - s.from) / total, hot: s.id === "tricks" })),
};

export const UploadCallLong: React.FC = () => {
  useFontsSettled();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <BrandBackground />
      {sections.map((s, i) => {
        const Scene = SCENES[s.id];
        return (
          <Sequence key={s.id} from={s.from} durationInFrames={s.to - s.from} name={s.title || s.id}>
            <Scene />
            {s.title && <Html5Audio src={staticFile("sfx/point.wav")} volume={0.45} />}
            {s.title && <ChapterHead n={i} title={s.title} />}
          </Sequence>
        );
      })}
      <Sequence from={OPENER_AT} durationInFrames={OPENER_FRAMES} name="片頭">
        <LongOpener {...OPENER} />
      </Sequence>
      {(f < OPENER_AT || f >= FILM_AT) && (
        <AbsoluteFill style={{ opacity: f < OPENER_AT ? Math.min(fade(f, 0, 14), 1 - fade(f, OPENER_AT - 8, OPENER_AT)) : 1 - fade(f, total - 20, total) }}>
          <Actor f={f} />
        </AbsoluteFill>
      )}
      <Chrome />
      <TermTag f={f} />
      <Html5Audio src={staticFile("music/upload-call-bgm.mp3")} volume={0.7} />
    </AbsoluteFill>
  );
};
