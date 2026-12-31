// "網速快十倍，小網頁為什麼沒變快？" A landscape film that follows one press of
// Enter from start to end. The hero walks every round trip himself, and the
// stopwatch only runs while he is on the road. Words and timing: script.ts.
// Laps: laps.ts. Measurements: measured.ts.
import React from "react";
import { AbsoluteFill, Easing, Html5Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BrandBackground } from "../../brand/BrandBackground";
import { useFontsSettled } from "../../brand/fonts";
import { walk } from "../../story/hero3d/acting";
import { Hero3D, HeroPose } from "../../story/hero3d/Hero3D";
import type { Trick } from "../../story/hero3d/MarkHero";
import type { Mood } from "../../story/hero3d/model";
import { CORNER, LongOpener, type LongOpenerProps, OPENER_FRAMES } from "../opener";
import { Cold, Dns, Rules } from "./act1";
import { Port, Tcp } from "./act2";
import { Key } from "./act3";
import { Data } from "./act4";
import { End, Fast } from "./act5";
import { ChapterHead, Chrome, fade, TermTag, WAY } from "./kit";
import { ALL, walked } from "./laps";
import { FILM_AT, OPENER_AT, sections, total, when } from "./script";

export const PAGE_LOAD_FRAMES = total;
const SCENES: Record<string, React.FC> = { cold: Cold, rules: Rules, dns: Dns, port: Port, tcp: Tcp, key: Key, data: Data, fast: Fast, end: End };

const BEATS: [string, number, Mood][] = [
  ["cold-01", 0, "calm"], ["cold-02", 0, "wonder"], ["cold-03", 0, "alarmed"], ["cold-04", 0, "worried"], ["cold-05", 0, "plain"], ["cold-06", 0, "wonder"],
  ["rules-01", 0, "happy"], ["rules-02", 0, "calm"], ["rules-04", 0, "sure"],
  ["dns-01", 0, "calm"], ["dns-03", 0, "wonder"], ["dns-04", 0.4, "sure"], ["dns-05", 0, "calm"], ["dns-06", 0, "worried"], ["dns-07", 0, "plain"], ["dns-09", 0, "alarmed"], ["dns-10", 0, "happy"],
  ["port-01", 0, "calm"], ["port-02", 0.5, "wonder"], ["port-03", 0.4, "sure"], ["port-04", 0, "calm"], ["port-05", 0, "wonder"], ["port-08", 0, "plain"], ["port-09", 0, "worried"], ["port-10", 0, "calm"], ["port-11", 0, "sure"],
  ["tcp-01", 0, "happy"], ["tcp-01", 0.7, "worried"], ["tcp-02", 0, "calm"], ["tcp-05", 0, "happy"], ["tcp-06", 0, "sure"], ["tcp-07", 0, "wonder"], ["tcp-08", 0, "calm"], ["tcp-10", 0, "worried"], ["tcp-11", 0, "sure"], ["tcp-12", 0, "calm"], ["tcp-13", 0.5, "alarmed"],
  ["key-01", 0, "calm"], ["key-02", 0.6, "alarmed"], ["key-03", 0, "sure"], ["key-04", 0, "calm"], ["key-05", 0.6, "happy"], ["key-06", 0, "calm"], ["key-07", 0, "wonder"], ["key-08", 0, "calm"], ["key-11", 0.4, "plain"], ["key-13", 0, "calm"], ["key-15", 0.8, "happy"],
  ["key-16", 0, "wonder"], ["key-16", 0.4, "sure"], ["key-17", 0, "calm"], ["key-18", 0.3, "alarmed"], ["key-19", 0, "wonder"], ["key-20", 0, "plain"], ["key-21", 0, "worried"], ["key-23", 0, "calm"],
  ["data-01", 0, "happy"], ["data-03", 0, "calm"], ["data-03", 0.4, "alarmed"], ["data-04", 0, "plain"], ["data-05", 0, "wonder"], ["data-06", 0, "calm"], ["data-09", 0, "happy"], ["data-10", 0, "worried"], ["data-11", 0, "sure"],
  ["data-12", 0.4, "alarmed"], ["data-13", 0, "calm"], ["data-14", 0, "happy"], ["data-15", 0, "worried"], ["data-16", 0, "alarmed"], ["data-17", 0, "wonder"], ["data-18", 0, "worried"], ["data-19", 0, "plain"],
  ["fast-01", 0, "calm"], ["fast-02", 0, "sure"], ["fast-03", 0, "worried"], ["fast-04", 0, "calm"], ["fast-05", 0, "happy"], ["fast-06", 0, "plain"], ["fast-08", 0, "happy"], ["fast-09", 0, "wonder"], ["fast-10", 0, "alarmed"], ["fast-11", 0.4, "happy"], ["fast-12", 0, "worried"], ["fast-13", 0, "calm"], ["fast-15", 0, "plain"], ["fast-17", 0, "sure"],
  ["end-01", 0, "happy"], ["end-04", 0, "sure"], ["end-05", 0, "plain"], ["end-07", 0.4, "sure"], ["end-08", 0, "calm"], ["end-09", 0, "happy"],
];
const beats = BEATS.map(([id, share, m]) => [when(id, share), m] as const);
const TRICKS: [string, number, number, Trick][] = [
  ["cold-05", 0, 110, "search"], ["dns-05", 0, 120, "search"], ["port-09", 0.3, 130, "loading"], ["tcp-06", 0.4, 90, "signal"], ["key-10", 0, 100, "spark"], ["data-06", 0.2, 110, "search"], ["data-18", 0.2, 130, "loading"], ["fast-16", 0.1, 120, "signal"], ["end-09", 0.6, 90, "love"],
];
const tricks = TRICKS.map(([id, share, n, t]) => [when(id, share), when(id, share) + n, t] as const);

// He stands in his corner, and jumps into the picture for the moments that are his.
type Place = { x: number; y: number; size: number };
const ROOM = 165; // his size on the road
const AT_HOME = { x: WAY.from, y: 620 - ROOM / 2 + 4, size: ROOM };
const PLACES: { at: number; to: Place }[] = [
  { at: 0, to: { x: 960, y: 600, size: 190 } },
  { at: when("cold-04") - 8, to: { x: 1660, y: 700, size: 190 } },
  { at: when("cold-06") - 8, to: { x: 960, y: 720, size: 230 } },
  { at: FILM_AT, to: CORNER }, // the opener leaves him in his corner
  { at: when("end-09") - 8, to: { x: 1690, y: 790, size: 170 } },
  // He gets on the road a moment before each lap, and leaves it after.
  ...ALL.flatMap((l, i) => {
    const near = ALL[i + 1] && ALL[i + 1].a - l.b < 60;
    return [{ at: l.a - 24, to: { ...AT_HOME, y: l.y - ROOM / 2 + 4 } }, ...(near ? [] : [{ at: l.b + 14, to: CORNER }])];
  }),
].sort((a, b) => a.at - b.at);
const LEAP = 22;

const Actor: React.FC<{ f: number }> = ({ f }) => {
  const l = ALL.find((x) => f >= x.a && f < x.b);
  if (l) {
    const s = walk(f - l.a, 5);
    const mid = (l.a + l.b) / 2;
    const side = interpolate(f, [mid - 6, mid + 6], [0.95, -0.95], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return <HeroPose x={WAY.from + (WAY.to - WAY.from) * walked(l, f)} y={l.y - ROOM / 2 + 4} size={ROOM} mood="calm" {...s} yaw={side} />;
  }
  const i = Math.max(0, PLACES.filter((p) => f >= p.at).length - 1);
  const { at, to } = PLACES[i];
  const from = i === 0 || at === FILM_AT ? to : PLACES[i - 1].to;
  const t = interpolate(f, [at, at + LEAP], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  const size = from.size + (to.size - from.size) * t;
  const still = Math.hypot(from.x - to.x, from.y - to.y) < 4;
  const arc = still ? 0 : Math.sin(t * Math.PI) * 130;
  return (
    <div style={{ position: "absolute", left: from.x + (to.x - from.x) * t, top: from.y + (to.y - from.y) * t - arc, transform: `scale(${size / 200})` }}>
      <Hero3D x={0} y={0} size={200} beats={beats} tricks={tricks} energy={to.size > 160 ? 0.8 : 0.6} yaw={f < OPENER_AT ? 0 : 0.35} />
    </div>
  );
};

export const OPENER: LongOpenerProps = {
  field: "網路",
  title: "網速快十倍，\n小網頁為什麼沒變快？",
  hot: "為什麼",
  line: "只差 1 毫秒。那時間花在哪裡？",
  stops: sections.map((s) => ({ label: s.title, share: (s.to - s.from) / total, hot: s.id === "fast" })),
};

const titled = sections.filter((s) => s.title);
export const PageLoadLong: React.FC = () => {
  useFontsSettled();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <BrandBackground />
      {sections.map((s) => {
        const Scene = SCENES[s.id];
        return (
          <Sequence key={s.id} from={s.from} durationInFrames={s.to - s.from} name={s.title || s.id}>
            <Scene />
            {s.title && <Html5Audio src={staticFile("sfx/point.wav")} volume={0.45} />}
            {s.title && <ChapterHead n={titled.indexOf(s) + 1} title={s.title} />}
          </Sequence>
        );
      })}
      <Sequence from={OPENER_AT} durationInFrames={OPENER_FRAMES} name="片頭">
        <LongOpener {...OPENER} />
      </Sequence>
      {/* a soft tick each time he is back home: one more round trip */}
      {ALL.map((l) => (
        <Sequence key={l.a} from={l.b} durationInFrames={45} name="一趟來回">
          <Html5Audio src={staticFile("sfx/confirm.wav")} volume={0.35} />
        </Sequence>
      ))}
      {(f < OPENER_AT || f >= FILM_AT) && (
        <AbsoluteFill style={{ opacity: f < OPENER_AT ? Math.min(fade(f, 0, 14), 1 - fade(f, OPENER_AT - 8, OPENER_AT)) : 1 - fade(f, total - 20, total) }}>
          <Actor f={f} />
        </AbsoluteFill>
      )}
      <Chrome />
      <TermTag f={f} />
      <Html5Audio src={staticFile("music/page-load-bgm.mp3")} volume={0.7} />
    </AbsoluteFill>
  );
};
