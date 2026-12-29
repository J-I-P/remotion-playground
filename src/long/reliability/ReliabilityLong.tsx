// Landscape film: what reliable delivery costs, in waiting. The words and the
// timing live in script.ts, the measurements in measured.ts.
import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BrandBackground } from "../../brand/BrandBackground";
import { useFontsSettled } from "../../brand/fonts";
import { Hero3D } from "../../story/hero3d/Hero3D";
import type { Trick } from "../../story/hero3d/MarkHero";
import type { Mood } from "../../story/hero3d/model";
import { CORNER, LongOpener } from "../opener";
import { Cards, covered, TermTag } from "./cards";
import { ChapterHead, Chrome } from "./kit";
import { Numbering, Opening, Setup, Window } from "./part1";
import { Blocking, Congestion, Ending, Quic } from "./part2";
import { INTRO, sections, total } from "./script";

export const RELIABILITY_FRAMES = total;
const SCENES: Record<string, React.FC> = {
  open: Opening, setup: Setup, number: Numbering, window: Window, congestion: Congestion, blocking: Blocking, quic: Quic, end: Ending,
};

const at = (id: string) => {
  for (const s of sections) if (s.at[id]) return s.at[id].from;
  throw new Error(id);
};
const BEATS: [string, Mood][] = [
  ["open-01", "calm"], ["open-03", "alarmed"], ["open-05", "plain"], ["open-06", "worried"], ["open-08", "sure"],
  ["setup-01", "wonder"], ["setup-04", "happy"], ["setup-05", "calm"], ["setup-07", "worried"], ["setup-08", "calm"], ["setup-12", "alarmed"], ["setup-13", "happy"], ["setup-14", "wonder"],
  ["number-01", "calm"], ["number-05", "worried"], ["number-06", "sure"], ["number-08", "plain"], ["number-09", "worried"], ["number-11", "sure"], ["number-13", "alarmed"], ["number-14", "plain"], ["number-16", "alarmed"], ["number-17", "wonder"],
  ["window-01", "worried"], ["window-03", "sure"], ["window-06", "wonder"], ["window-07", "calm"], ["window-10", "happy"], ["window-11", "wonder"], ["window-14", "worried"], ["window-16", "alarmed"], ["window-18", "worried"], ["window-20", "wonder"],
  ["congestion-01", "worried"], ["congestion-03", "sure"], ["congestion-04", "alarmed"], ["congestion-06", "calm"], ["congestion-09", "plain"], ["congestion-10", "alarmed"], ["congestion-12", "worried"], ["congestion-15", "wonder"], ["congestion-16", "sure"], ["congestion-17", "plain"], ["congestion-18", "wonder"],
  ["blocking-01", "calm"], ["blocking-02", "worried"], ["blocking-04", "plain"], ["blocking-07", "alarmed"], ["blocking-08", "worried"], ["blocking-10", "calm"], ["blocking-12", "sure"], ["blocking-13", "wonder"],
  ["quic-01", "calm"], ["quic-03", "alarmed"], ["quic-05", "sure"], ["quic-07", "happy"], ["quic-09", "calm"], ["quic-12", "worried"], ["quic-14", "sure"],
  ["end-01", "calm"], ["end-06", "happy"],
];
// One short word per chapter for the opener's road.
const STOPS = ["", "先等", "掉了", "寄多少", "用猜的", "全部等", "分開等", "怎麼選"];
const stops = sections.map((s, i) => ({ label: STOPS[i], share: (s.to - s.from) / total }));
const beats = BEATS.map(([id, m]) => [at(id), m] as const);
const TRICKS: [string, number, Trick][] = [
  ["setup-02", 90, "search"], ["setup-10", 100, "signal"], ["number-08", 120, "loading"], ["window-10", 80, "spark"], ["congestion-03", 90, "signal"], ["blocking-09", 90, "loading"], ["quic-07", 100, "spark"], ["end-06", 120, "love"],
];
const tricks = TRICKS.map(([id, n, t]) => [at(id) + 10, at(id) + 10 + n, t] as const);

export const ReliabilityLong: React.FC = () => {
  useFontsSettled();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <BrandBackground />
      {sections.map((s, i) => {
        const Scene = SCENES[s.id];
        return (
          <Sequence key={s.id} from={s.from} durationInFrames={s.to - s.from} name={s.title}>
            <AbsoluteFill style={{ opacity: 1 - covered(f) }}>
              <Scene />
            </AbsoluteFill>
            {i > 0 && <Html5Audio src={staticFile("sfx/point.wav")} volume={0.45} />}
            {i > 0 && <ChapterHead n={i} title={s.title} />}
          </Sequence>
        );
      })}
      <Cards f={f} />
      <Sequence durationInFrames={INTRO} name="片頭">
        <LongOpener title="可靠的" hot="代價" line="同一份資料、同樣的路，為什麼差了 20 倍？" stops={stops} />
      </Sequence>
      {f >= INTRO && <Hero3D {...CORNER} beats={beats} tricks={tricks} energy={0.6} yaw={0.4} />}
      <Chrome />
      <TermTag f={f} />
      <Html5Audio src={staticFile("music/reliability-bgm.mp3")} volume={0.7} />
    </AbsoluteFill>
  );
};
