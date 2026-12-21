// Building blocks of the step-by-step Short. Layout is in px for a
// 1080×1920 frame; colors and fonts come from the brand module only.
import {
  AbsoluteFill,
  Easing,
  interpolate,
  interpolateColors,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Logo } from "../brand/Logo";
import { COLORS, FONTS, TAGLINE } from "../brand/tokens";
import type { Pill as PillSpec } from "./types";

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

// Fade + rise in, starting at `delay` frames.
export const useReveal = (delay: number, distance = 24, length = 12) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [delay, delay + length], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return {
    opacity: t,
    transform: `translateY(${(1 - t) * distance}px)`,
  } as const;
};

export const Reveal: React.FC<{
  delay?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ delay = 0, style, children }) => {
  const reveal = useReveal(delay);
  return <div style={{ ...style, ...reveal }}>{children}</div>;
};

// "// LABEL" style: JetBrains Mono, caps, wide tracking, orange on navy.
export const MonoLabel: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ children, size = 26, color = COLORS.accent, style }) => (
  <div
    style={{
      fontFamily: FONTS.mono,
      fontWeight: 700,
      fontSize: size,
      letterSpacing: size * 0.24,
      textTransform: "uppercase",
      color,
      ...style,
    }}
  >
    {children}
  </div>
);

// ---------------------------------------------------------------------------
// Chrome that stays on screen across scenes
// ---------------------------------------------------------------------------
const pad = (n: number) => String(n).padStart(2, "0");
const clock = (seconds: number) =>
  `${pad(Math.floor(seconds / 60))}:${pad(Math.floor(seconds % 60))}`;

export const TopBar: React.FC<{ showClock: boolean; opacity?: number }> = ({
  showClock,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        top: 72,
        left: 72,
        right: 72,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        opacity,
      }}
    >
      <Logo variant="horizontal" height={54} />
      {showClock && (
        <div
          style={{ fontFamily: FONTS.mono, fontSize: 26, color: COLORS.muted }}
        >
          {clock(frame / fps)} / {clock(durationInFrames / fps)}
        </div>
      )}
    </div>
  );
};

// One segment per step; the current one fills as the step plays.
export const StepProgress: React.FC<{ fills: number[]; opacity?: number }> = ({
  fills,
  opacity = 1,
}) => (
  <div
    style={{
      position: "absolute",
      left: 90,
      right: 90,
      top: 1806,
      display: "flex",
      gap: 14,
      opacity,
    }}
  >
    {fills.map((fill, i) => (
      <div
        key={i}
        style={{
          flex: 1,
          height: 6,
          borderRadius: 3,
          backgroundColor: "rgba(255, 255, 255, 0.14)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${fill * 100}%`,
            height: "100%",
            backgroundColor: COLORS.accent,
          }}
        />
      </div>
    ))}
  </div>
);

export const TaglineFooter: React.FC<{ opacity?: number }> = ({
  opacity = 1,
}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 1846,
      textAlign: "center",
      fontFamily: FONTS.mono,
      fontSize: 22,
      letterSpacing: 8,
      color: COLORS.muted,
      opacity,
    }}
  >
    {TAGLINE}
  </div>
);

// ---------------------------------------------------------------------------
// Prerequisites
// ---------------------------------------------------------------------------
const CheckMark: React.FC<{
  size: number;
  color: string;
  progress: number;
}> = ({ size, color, progress }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path
      d="M5 12.5 L10 17 L19 7.5"
      fill="none"
      stroke={color}
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - progress}
    />
  </svg>
);

const DoneIndicator: React.FC<{ kind: "check" | "toggle"; at: number }> = ({
  kind,
  at,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const on = spring({
    frame: frame - at,
    fps,
    config: { damping: 14, stiffness: 180 },
  });
  if (kind === "toggle") {
    return (
      <div
        style={{
          width: 116,
          height: 66,
          borderRadius: 33,
          backgroundColor: interpolateColors(
            Math.min(on, 1),
            [0, 1],
            ["rgba(255,255,255,0.18)", COLORS.accent],
          ),
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 6,
            left: 6 + on * 50,
            width: 54,
            height: 54,
            borderRadius: "50%",
            backgroundColor: COLORS.fg,
          }}
        />
      </div>
    );
  }
  const draw = interpolate(frame, [at + 6, at + 16], [0, 1], clamp);
  return (
    <div
      style={{
        width: 84,
        height: 84,
        borderRadius: "50%",
        border: `4px solid ${on > 0.05 ? COLORS.accent : COLORS.border}`,
        backgroundColor: on > 0.05 ? COLORS.accent : "transparent",
        transform: `scale(${0.85 + 0.15 * on})`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <CheckMark size={54} color={COLORS.onAccent} progress={draw} />
    </div>
  );
};

export const PrerequisiteCard: React.FC<{
  index: number;
  title: string;
  detail: string;
  done: "check" | "toggle";
  appearAt: number;
}> = ({ index, title, detail, done, appearAt }) => {
  const reveal = useReveal(appearAt, 40);
  return (
    <div
      style={{
        ...reveal,
        display: "flex",
        alignItems: "center",
        gap: 36,
        height: 210,
        padding: "0 44px",
        boxSizing: "border-box",
        borderRadius: 28,
        backgroundColor: COLORS.surface,
        border: `2px solid ${COLORS.border}`,
      }}
    >
      <div
        style={{
          width: 92,
          height: 92,
          flexShrink: 0,
          borderRadius: 16,
          border: `3px solid ${COLORS.accent}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: FONTS.mono,
          fontWeight: 500,
          fontSize: 36,
          color: COLORS.accent,
        }}
      >
        {pad(index + 1)}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontFamily: FONTS.display,
            fontWeight: 700,
            fontSize: 40,
            color: COLORS.fg,
          }}
        >
          {title}
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: FONTS.body,
            fontSize: 28,
            color: COLORS.muted,
          }}
        >
          {detail}
        </div>
      </div>
      <DoneIndicator kind={done} at={appearAt + 20} />
    </div>
  );
};

// ---------------------------------------------------------------------------
// Steps
// ---------------------------------------------------------------------------
export const StepHeader: React.FC<{
  index: number;
  total: number;
  title: string;
  detail: string;
}> = ({ index, total, title, detail }) => (
  <div style={{ position: "absolute", top: 168, left: 72, right: 72 }}>
    <Reveal delay={0}>
      <MonoLabel>
        STEP {pad(index + 1)} / {pad(total)}
      </MonoLabel>
    </Reveal>
    <Reveal delay={4}>
      <div
        style={{
          marginTop: 14,
          fontFamily: FONTS.display,
          fontWeight: 700,
          fontSize: 76,
          color: COLORS.fg,
        }}
      >
        {title}
      </div>
    </Reveal>
    <Reveal delay={8}>
      <div
        style={{
          marginTop: 8,
          fontFamily: FONTS.body,
          fontSize: 32,
          color: COLORS.muted,
        }}
      >
        {detail}
      </div>
    </Reveal>
  </div>
);

export const PHONE = { width: 640, height: 1320, top: 398, bezel: 12 };
export const SCREEN = {
  width: PHONE.width - PHONE.bezel * 2,
  height: PHONE.height - PHONE.bezel * 2,
};

// A generic phone. Its screen is a 616×1296 box for the step's Screen.
export const Phone: React.FC<{
  children: React.ReactNode;
  time?: string;
  light?: boolean;
}> = ({ children, time = "18:53", light = false }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, 16], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const statusColor = light ? "#0E1C2C" : COLORS.fg;
  return (
    <div
      style={{
        position: "absolute",
        top: PHONE.top,
        left: (1080 - PHONE.width) / 2,
        width: PHONE.width,
        height: PHONE.height,
        boxSizing: "border-box",
        padding: PHONE.bezel,
        borderRadius: 96,
        backgroundColor: "#08121D",
        border: "3px solid #2A3B4F",
        boxShadow: "0 40px 100px rgba(0, 0, 0, 0.45)",
        opacity: t,
        transform: `translateY(${(1 - t) * 80}px)`,
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: 84,
          overflow: "hidden",
          backgroundColor: COLORS.bg2,
        }}
      >
        {children}
        {/* Status bar + dynamic island sit above the screen content. */}
        <div
          style={{
            position: "absolute",
            top: 30,
            left: 52,
            right: 52,
            display: "flex",
            justifyContent: "space-between",
            fontFamily: FONTS.mono,
            fontWeight: 700,
            fontSize: 24,
            color: statusColor,
          }}
        >
          <span>{time}</span>
          <span>●●● 4G</span>
        </div>
        <div
          style={{
            position: "absolute",
            top: 22,
            left: "50%",
            width: 190,
            height: 54,
            marginLeft: -95,
            borderRadius: 27,
            backgroundColor: "#000",
          }}
        />
      </div>
    </div>
  );
};

// Status pill that overlaps the phone's lower right edge.
export const Pill: React.FC<PillSpec & { at: number }> = ({
  text,
  tone,
  at,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: frame - at,
    fps,
    config: { damping: 13, stiffness: 170 },
  });
  const accent = tone === "accent";
  return (
    <div
      style={{
        position: "absolute",
        right: 140,
        top: 1560,
        height: 88,
        padding: "0 38px",
        borderRadius: 44,
        display: "flex",
        alignItems: "center",
        gap: 16,
        backgroundColor: accent ? COLORS.accent : COLORS.fg,
        color: COLORS.onAccent,
        fontFamily: FONTS.display,
        fontWeight: 700,
        fontSize: 34,
        boxShadow: "0 16px 40px rgba(0, 0, 0, 0.35)",
        opacity: Math.min(1, pop * 1.5),
        transform: `scale(${0.7 + 0.3 * pop})`,
        transformOrigin: "100% 50%",
      }}
    >
      <span
        style={{
          width: 18,
          height: 18,
          borderRadius: "50%",
          backgroundColor: accent ? COLORS.onAccent : COLORS.accent,
        }}
      />
      {text}
    </div>
  );
};

// A finger tap: a ring that grows and fades at (x, y) inside the screen.
export const Tap: React.FC<{ x: number; y: number; at: number }> = ({
  x,
  y,
  at,
}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [at, at + 16], [0, 1], clamp);
  if (frame < at || t >= 1) return null;
  const size = 70 + t * 50;
  return (
    <div
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: "rgba(255, 255, 255, 0.35)",
        border: "3px solid rgba(255, 255, 255, 0.8)",
        opacity: 1 - t,
      }}
    />
  );
};

// ---------------------------------------------------------------------------
// End card
// ---------------------------------------------------------------------------
// Rough width of a chip row at full size: CJK ≈ 1em, other ≈ 0.6em.
const chipRowWidth = (items: string[]) =>
  items.reduce((w, t) => {
    const text = [...t].reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2e7f ? 38 : 23), 0);
    return w + text + 86; // padding + border
  }, 0) + (items.length - 1) * (44 + 40); // gaps + ">>"

// A row of chips joined by >>. It never wraps: a row wider than the frame
// is scaled down to fit.
export const FlowChips: React.FC<{ items: string[]; delay: number; maxWidth?: number }> = ({
  items,
  delay,
  maxWidth = 960,
}) => (
  <div
    style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      gap: 22,
      whiteSpace: "nowrap",
      transform: `scale(${Math.min(1, maxWidth / chipRowWidth(items))})`,
    }}
  >
    {items.map((item, i) => {
      const last = i === items.length - 1;
      return (
        <Reveal
          key={item}
          delay={delay + i * 6}
          style={{ display: "flex", alignItems: "center", gap: 22 }}
        >
          {i > 0 && (
            <span
              style={{
                fontFamily: FONTS.mono,
                fontWeight: 700,
                fontSize: 34,
                color: COLORS.accent,
              }}
            >
              &gt;&gt;
            </span>
          )}
          <div
            style={{
              height: 108,
              padding: "0 40px",
              borderRadius: 16,
              display: "flex",
              alignItems: "center",
              fontFamily: FONTS.display,
              fontWeight: 700,
              fontSize: 38,
              color: last ? COLORS.onAccent : COLORS.fg,
              backgroundColor: last ? COLORS.accent : "transparent",
              border: `3px solid ${last ? COLORS.accent : "rgba(255, 255, 255, 0.3)"}`,
            }}
          >
            {item}
          </div>
        </Reveal>
      );
    })}
  </div>
);

export const OutlineChip: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <div
    style={{
      padding: "8px 22px",
      borderRadius: 12,
      border: `2px solid ${COLORS.border}`,
      fontFamily: FONTS.body,
      fontWeight: 500,
      fontSize: 26,
      color: COLORS.fg,
    }}
  >
    {children}
  </div>
);

export const Scene: React.FC<{
  duration: number;
  fadeOut?: boolean;
  children: React.ReactNode;
}> = ({ duration, fadeOut = true, children }) => {
  const frame = useCurrentFrame();
  const inT = interpolate(frame, [0, 10], [0, 1], clamp);
  const outT = fadeOut
    ? interpolate(frame, [duration - 10, duration], [1, 0], clamp)
    : 1;
  return (
    <AbsoluteFill style={{ opacity: Math.min(inT, outT) }}>
      {children}
    </AbsoluteFill>
  );
};
