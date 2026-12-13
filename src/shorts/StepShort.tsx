// The step-by-step Short template: prerequisites → STEP 01…N → end card.
// Everything episode-specific comes in as `episode`; this file only owns
// layout and timing.
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { BrandBackground } from "../brand/BrandBackground";
import { useFontsSettled } from "../brand/fonts";
import { Logo } from "../brand/Logo";
import { COLORS, FONTS } from "../brand/tokens";
import {
  clamp,
  FlowChips,
  MonoLabel,
  OutlineChip,
  Phone,
  Pill,
  PrerequisiteCard,
  Reveal,
  Scene,
  StepHeader,
  StepProgress,
  TaglineFooter,
  TopBar,
} from "./parts";
import type { ShortEpisode } from "./types";

// TIMING — frames at 30fps. Change a length and everything after it moves.
export const FPS = 30;
export const TIMING = {
  prerequisites: 150, // 5s
  step: 112, // ~3.7s per step
  end: 220, // ~7.3s, long enough to read the call to action
};

const CROSSFADE = 10;

export const shortDuration = (episode: ShortEpisode) =>
  TIMING.prerequisites + episode.steps.length * TIMING.step + TIMING.end;

const Prerequisites: React.FC<{ data: ShortEpisode["prerequisites"] }> = ({
  data,
}) => (
  <Scene duration={TIMING.prerequisites + CROSSFADE}>
    <div style={{ position: "absolute", top: 300, left: 90, right: 90 }}>
      <Reveal delay={0}>
        <MonoLabel>Prerequisites</MonoLabel>
      </Reveal>
      <Reveal delay={4}>
        <div
          style={{
            marginTop: 18,
            fontFamily: FONTS.display,
            fontWeight: 700,
            fontSize: 108,
            color: COLORS.fg,
          }}
        >
          {data.title}
        </div>
      </Reveal>
      <Reveal delay={8}>
        <div
          style={{
            marginTop: 10,
            fontFamily: FONTS.body,
            fontSize: 36,
            color: COLORS.muted,
          }}
        >
          {data.subtitle}
        </div>
      </Reveal>
      <div
        style={{
          marginTop: 90,
          display: "flex",
          flexDirection: "column",
          gap: 40,
        }}
      >
        {data.items.map((item, i) => (
          <PrerequisiteCard
            key={item.title}
            index={i}
            {...item}
            appearAt={16 + i * 26}
          />
        ))}
      </div>
    </div>
    <Reveal delay={16} style={{ position: "absolute", left: 90, top: 1740 }}>
      <MonoLabel size={24} color={COLORS.muted}>
        {data.footer}
      </MonoLabel>
    </Reveal>
  </Scene>
);

const EndCard: React.FC<{ data: ShortEpisode["end"] }> = ({ data }) => (
  <Scene duration={TIMING.end} fadeOut={false}>
    <Reveal
      delay={0}
      style={{ position: "absolute", top: 250, left: 0, right: 0 }}
    >
      <Logo variant="stacked" height={290} style={{ margin: "0 auto" }} />
    </Reveal>
    <div
      style={{
        position: "absolute",
        top: 760,
        left: 0,
        right: 0,
        textAlign: "center",
      }}
    >
      <Reveal delay={10}>
        <div
          style={{
            fontFamily: FONTS.display,
            fontWeight: 700,
            fontSize: 100,
            color: COLORS.fg,
          }}
        >
          {data.title}
        </div>
      </Reveal>
      <Reveal delay={16}>
        <div
          style={{
            marginTop: 16,
            fontFamily: FONTS.body,
            fontSize: 36,
            color: COLORS.muted,
          }}
        >
          {data.subtitle}
        </div>
      </Reveal>
    </div>
    <div style={{ position: "absolute", top: 1040, left: 0, right: 0 }}>
      <FlowChips items={data.flow} delay={24} />
    </div>
    <Reveal
      delay={48}
      style={{
        position: "absolute",
        top: 1240,
        left: 90,
        right: 90,
        padding: "44px 48px",
        borderRadius: 28,
        backgroundColor: COLORS.surface,
        border: `2px solid ${COLORS.border}`,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <MonoLabel size={24}>{data.cta.label}</MonoLabel>
        <div style={{ display: "flex", gap: 14 }}>
          {data.cta.chips.map((chip) => (
            <OutlineChip key={chip}>{chip}</OutlineChip>
          ))}
        </div>
      </div>
      <div
        style={{
          marginTop: 20,
          fontFamily: FONTS.display,
          fontWeight: 700,
          fontSize: 54,
          lineHeight: 1.3,
          color: COLORS.fg,
        }}
      >
        {data.cta.title}
        <br />
        <span style={{ color: COLORS.accent }}>「{data.cta.keyword}」</span>
      </div>
      <div
        style={{
          marginTop: 18,
          fontFamily: FONTS.body,
          fontSize: 30,
          color: COLORS.muted,
        }}
      >
        {data.cta.detail}
      </div>
    </Reveal>
    <Reveal
      delay={60}
      style={{
        position: "absolute",
        top: 1700,
        left: 90,
        right: 90,
        textAlign: "center",
        fontFamily: FONTS.body,
        fontSize: 24,
        lineHeight: 1.6,
        color: COLORS.muted,
      }}
    >
      {data.disclaimer.map((line) => (
        <div key={line}>{line}</div>
      ))}
    </Reveal>
  </Scene>
);

export const StepShort: React.FC<{ episode: ShortEpisode }> = ({ episode }) => {
  useFontsSettled();
  const frame = useCurrentFrame();
  const { steps } = episode;
  const stepsStart = TIMING.prerequisites;
  const endStart = stepsStart + steps.length * TIMING.step;

  // Chrome: logo from the start, clock/progress/tagline during the steps,
  // all of it fading away as the end card (which has its own logo) comes in.
  const chromeOut = interpolate(
    frame,
    [endStart - 10, endStart],
    [1, 0],
    clamp,
  );
  const stepChrome = Math.min(
    interpolate(frame, [stepsStart - 6, stepsStart + 6], [0, 1], clamp),
    chromeOut,
  );
  const fills = steps.map((_, i) =>
    interpolate(
      frame,
      [stepsStart + i * TIMING.step, stepsStart + (i + 1) * TIMING.step],
      [0, 1],
      clamp,
    ),
  );

  return (
    <AbsoluteFill>
      <BrandBackground />

      <Sequence durationInFrames={TIMING.prerequisites + CROSSFADE}>
        <Prerequisites data={episode.prerequisites} />
      </Sequence>

      {steps.map((step, i) => {
        // Each step runs a little into the next one so they cross-fade.
        const length = TIMING.step + CROSSFADE;
        return (
          <Sequence
            key={step.title}
            from={stepsStart + i * TIMING.step}
            durationInFrames={length}
          >
            <Scene duration={length}>
              <StepHeader
                index={i}
                total={steps.length}
                title={step.title}
                detail={step.detail}
              />
              <Phone>
                <step.Screen />
              </Phone>
              {step.pill && <Pill {...step.pill} at={step.pillAt ?? 30} />}
            </Scene>
          </Sequence>
        );
      })}

      <Sequence from={endStart}>
        <EndCard data={episode.end} />
      </Sequence>

      {frame < endStart && (
        <TopBar showClock={frame >= stepsStart} opacity={chromeOut} />
      )}
      <StepProgress fills={fills} opacity={stepChrome} />
      <TaglineFooter opacity={stepChrome} />
    </AbsoluteFill>
  );
};
