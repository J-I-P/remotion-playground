// "用了 https，誰還看得到你？" A landscape film that follows one visit to a
// diary site past everyone on the road, and writes down what each of them can
// read. Words and timing: script.ts. Measurements: measured.ts.
import React from "react";
import { AbsoluteFill, Easing, Html5Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BrandBackground } from "../../brand/BrandBackground";
import { useFontsSettled } from "../../brand/fonts";
import { walk } from "../../story/hero3d/acting";
import { Hero3D, HeroPose } from "../../story/hero3d/Hero3D";
import type { Trick } from "../../story/hero3d/MarkHero";
import type { Mood } from "../../story/hero3d/model";
import { Chrome, type Term } from "../film";
import { CORNER, LongOpener, type LongOpenerProps, OPENER_FRAMES } from "../opener";
import { ChapterHead } from "../upload/kit";
import { Cold, Open, Rules } from "./act1";
import { Key, Mid } from "./act2";
import { CertScene, Gap } from "./act3";
import { Left, Size } from "./act4";
import { End, SiteScene, Sum } from "./act5";
import { fade, ISP, Post, ROAD_Y, SITE, WIFI, YOU } from "./kit";
import { cueAt, film, FILM_AT, OPENER_AT, sections, total, when } from "./script";

export const WHO_SEES_FRAMES = total;
const SCENES: Record<string, React.FC> = { cold: Cold, rules: Rules, open: Open, key: Key, mid: Mid, cert: CertScene, gap: Gap, left: Left, size: Size, site: SiteScene, sum: Sum, end: End };

const TERMS: Term[] = [
  ["key-04", "key-07", "半成品", "可以被看到，做不成鑰匙"],
  ["mid-01", "mid-05", "半成品", "可以被看到，做不成鑰匙"],
  ["cert-02", "cert-13", "憑證", "證明名字的證件"],
  ["gap-03", "gap-12", "憑證", "證明名字的證件"],
  ["left-11", "left-12", "ECH", "把網站名字也鎖起來"],
  ["site-08", "site-11", "cookie", "網站放在瀏覽器的記號"],
];

const BEATS: [string, number, Mood][] = [
  ["cold-01", 0, "worried"], ["cold-02", 0.4, "calm"], ["cold-03", 0, "wonder"], ["cold-04", 0.4, "alarmed"], ["cold-05", 0, "wonder"],
  ["rules-01", 0, "happy"], ["rules-02", 0, "calm"], ["rules-03", 0, "sure"], ["rules-04", 0, "wonder"], ["rules-06", 0, "plain"],
  ["open-01", 0, "calm"], ["open-02", 0.5, "worried"], ["open-05", 0, "alarmed"], ["open-08", 0, "happy"], ["open-09", 0.5, "worried"], ["open-10", 0, "wonder"],
  ["key-01", 0, "calm"], ["key-02", 0.5, "alarmed"], ["key-03", 0, "sure"], ["key-04", 0, "calm"], ["key-05", 0.5, "happy"], ["key-07", 0, "wonder"], ["key-08", 0, "plain"], ["key-09", 0, "calm"], ["key-11", 0.3, "happy"], ["key-12", 0, "worried"], ["key-13", 0.4, "alarmed"], ["key-14", 0, "sure"], ["key-15", 0, "alarmed"],
  ["mid-01", 0, "worried"], ["mid-03", 0, "calm"], ["mid-04", 0.5, "alarmed"], ["mid-06", 0, "worried"], ["mid-08", 0, "plain"], ["mid-09", 0, "alarmed"], ["mid-10", 0, "calm"], ["mid-11", 0.4, "wonder"],
  ["cert-01", 0, "calm"], ["cert-04", 0, "wonder"], ["cert-04", 0.5, "sure"], ["cert-06", 0, "worried"], ["cert-07", 0, "happy"], ["cert-08", 0, "worried"], ["cert-09", 0, "happy"], ["cert-10", 0.5, "alarmed"], ["cert-11", 0, "sure"], ["cert-12", 0, "plain"], ["cert-13", 0, "wonder"],
  ["gap-01", 0, "wonder"], ["gap-02", 0.5, "worried"], ["gap-04", 0, "alarmed"], ["gap-05", 0, "worried"], ["gap-06", 0, "plain"], ["gap-07", 0, "worried"], ["gap-10", 0, "alarmed"], ["gap-11", 0, "calm"], ["gap-12", 0, "sure"],
  ["left-01", 0, "happy"], ["left-02", 0.5, "alarmed"], ["left-03", 0, "calm"], ["left-06", 0, "worried"], ["left-07", 0, "wonder"], ["left-08", 0, "worried"], ["left-10", 0, "happy"], ["left-11", 0, "calm"], ["left-13", 0, "plain"], ["left-15", 0, "wonder"],
  ["size-01", 0, "calm"], ["size-02", 0, "happy"], ["size-04", 0, "wonder"], ["size-05", 0, "alarmed"], ["size-06", 0, "calm"], ["size-07", 0, "wonder"], ["size-08", 0, "plain"], ["size-09", 0, "sure"], ["size-10", 0, "worried"], ["size-11", 0, "plain"],
  ["site-01", 0, "calm"], ["site-03", 0, "wonder"], ["site-04", 0, "calm"], ["site-06", 0, "worried"], ["site-07", 0, "alarmed"], ["site-08", 0, "wonder"], ["site-09", 0, "happy"], ["site-10", 0, "worried"], ["site-12", 0, "plain"],
  ["sum-01", 0, "calm"], ["sum-06", 0, "sure"], ["sum-09", 0.6, "plain"],
  ["end-01", 0, "calm"], ["end-02", 0.4, "worried"], ["end-03", 0, "plain"], ["end-04", 0, "sure"], ["end-05", 0, "calm"], ["end-07", 0, "wonder"], ["end-08", 0, "happy"],
];
const beats = BEATS.map(([id, share, m]) => [when(id, share), m] as const);
const TRICKS: [string, number, number, Trick][] = [
  ["rules-01", 0.3, 110, "search"], ["key-11", 0.4, 90, "spark"], ["cert-03", 0, 110, "search"], ["size-04", 0, 120, "search"], ["left-14", 0, 110, "signal"], ["end-08", 0.4, 80, "love"],
];
const tricks = TRICKS.map(([id, share, n, t]) => [when(id, share), when(id, share) + n, t] as const);

// The two trips he walks himself, letter in hand: once open, once locked.
type Trip = { keys: [number, number][]; locked: boolean };
const NEAR = 190;
const TRIPS: Trip[] = [
  { locked: false, keys: [[when("open-03") - 4, YOU + NEAR], [when("open-03", 0.25), WIFI - 135], [when("open-04") - 30, WIFI - 135], [when("open-04") + 14, ISP - 135], [when("open-04", 0.5), ISP - 135], [when("open-04", 0.9), SITE - NEAR]] },
  { locked: true, keys: [[when("open-06") + 6, YOU + NEAR], [when("open-06", 0.75), WIFI - 135], [cueAt("open-07", 1), WIFI - 135], [cueAt("open-07", 1) + 26, ISP - 135], [cueAt("open-07", 2), ISP - 135], [when("open-07", 0.98), SITE - NEAR]] },
];
const along = (t: Trip, f: number) => interpolate(f, t.keys.map((k) => k[0]), t.keys.map((k) => k[1]), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const ROOM = 165;

// Otherwise he stands in his corner, and steps into the picture at the ends.
type Place = { x: number; y: number; size: number };
const GROUND = ROAD_Y - ROOM / 2 + 4;
const PLACES: { at: number; to: Place }[] = [
  { at: 0, to: { x: 1560, y: 660, size: 210 } },
  { at: when("cold-03") - 8, to: { x: 865, y: 815, size: 150 } },
  { at: FILM_AT, to: CORNER }, // the opener leaves him in his corner
  ...TRIPS.flatMap((t) => [{ at: t.keys[0][0] - 22, to: { x: YOU + NEAR, y: GROUND, size: ROOM } }, { at: t.keys[t.keys.length - 1][0] + 6, to: CORNER }]),
  { at: when("end-01") - 8, to: { x: 1560, y: 660, size: 210 } },
  { at: when("end-02") - 8, to: CORNER },
  { at: when("end-08") - 8, to: { x: 1690, y: 790, size: 170 } },
].sort((a, b) => a.at - b.at);
const LEAP = 22;

const Actor: React.FC<{ f: number }> = ({ f }) => {
  const trip = TRIPS.find((t) => f >= t.keys[0][0] && f < t.keys[t.keys.length - 1][0] + 6);
  if (trip) {
    const x = along(trip, f);
    const moving = along(trip, f + 1) - along(trip, f - 1) > 0.5;
    return (
      <>
        <HeroPose x={x} y={GROUND} size={ROOM} mood={trip.locked ? "calm" : "worried"} {...(moving ? walk(f, 5) : {})} yaw={moving ? 0.95 : 0.2} />
        <Post x={x + 106} y={GROUND + 18} s={0.42} locked={trip.locked} text="又睡不著了" />
      </>
    );
  }
  const i = Math.max(0, PLACES.filter((p) => f >= p.at).length - 1);
  const { at, to } = PLACES[i];
  const walkedTo = TRIPS.some((t) => at === t.keys[t.keys.length - 1][0] + 6);
  const from = i === 0 || at === FILM_AT ? to : walkedTo ? { x: SITE - NEAR, y: GROUND, size: ROOM } : PLACES[i - 1].to;
  const t = interpolate(f, [at, at + LEAP], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  const size = from.size + (to.size - from.size) * t;
  const arc = Math.hypot(from.x - to.x, from.y - to.y) < 4 ? 0 : Math.sin(t * Math.PI) * 130;
  return (
    <div style={{ position: "absolute", left: from.x + (to.x - from.x) * t, top: from.y + (to.y - from.y) * t - arc, transform: `scale(${size / 200})` }}>
      <Hero3D x={0} y={0} size={200} beats={beats} tricks={tricks} energy={to.size > 160 ? 0.8 : 0.6} yaw={f < OPENER_AT ? -0.35 : 0.35} />
    </div>
  );
};

const STOPS: Record<string, string> = { key: "做出鑰匙", mid: "中間\n有人", cert: "檢查證件", left: "還露出什麼", size: "猜哪\n一頁", site: "網站\n那頭", sum: "一張表" };
export const OPENER: LongOpenerProps = {
  field: "網路",
  title: "用了 https，\n誰還看得到你？",
  hot: "誰還看得到",
  line: "同一次上網，站在三個位置各看一次",
  stops: sections.map((s) => ({ label: STOPS[s.id] ?? "", share: (s.to - s.from) / total, hot: s.id === "mid" })),
};

const titled = sections.filter((s) => s.title);
export const WhoSeesLong: React.FC = () => {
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
      {(f < OPENER_AT || f >= FILM_AT) && (
        <AbsoluteFill style={{ opacity: f < OPENER_AT ? Math.min(fade(f, 0, 14), 1 - fade(f, OPENER_AT - 8, OPENER_AT)) : 1 - fade(f, total - 20, total) }}>
          <Actor f={f} />
        </AbsoluteFill>
      )}
      <Chrome film={film} terms={TERMS} />
      <Html5Audio src={staticFile("music/who-sees-bgm.mp3")} volume={0.7} />
    </AbsoluteFill>
  );
};
