// "Build it": a real command is typed, its output prints line by line, and
// callout cards below light up the line they explain.
import { interpolate, useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../brand/tokens";
import { Scene } from "../shorts/parts";
import { clamp, fade } from "./anim";
import { Highlighted } from "./Captions";

export type Callout = { line: number; at: number; tag: string; text: string };

// Layout knobs; the defaults are the #01 (curl -v) layout.
export type TerminalLayout = {
  inset: number; // terminal left/right margin
  fontSize: number;
  lineHeight: number;
  pad: number; // terminal text side padding
  padY: [number, number];
  calloutTop: number;
  calloutGap: number;
  calloutPadY: number;
  tagWidth: number;
  dimComments: boolean; // grey out ";; ..." lines
};
const DEFAULT_LAYOUT: TerminalLayout = {
  inset: 50,
  fontSize: 25,
  lineHeight: 1.75,
  pad: 30,
  padY: [28, 34],
  calloutTop: 1140,
  calloutGap: 24,
  calloutPadY: 26,
  tagWidth: 206,
  dimComments: false,
};

export const TerminalCallouts: React.FC<{
  duration: number;
  cmd: string;
  output: string[];
  callouts: Callout[];
  layout?: Partial<TerminalLayout>;
}> = ({ duration, cmd, output, callouts, layout }) => {
  const L = { ...DEFAULT_LAYOUT, ...layout };
  const f = useCurrentFrame();
  const typed = Math.floor(interpolate(f, [8, 36], [0, cmd.length], clamp));
  const shown = Math.floor(interpolate(f, [48, 48 + output.length * 8], [0, output.length], clamp));
  const current = [...callouts].reverse().find((c) => f >= c.at);
  return (
    <Scene duration={duration}>
      <div
        style={{
          position: "absolute",
          top: 450,
          left: L.inset,
          right: L.inset,
          borderRadius: 24,
          backgroundColor: "#0A1522",
          border: `2px solid ${COLORS.border}`,
          overflow: "hidden",
        }}
      >
        <div style={{ height: 56, display: "flex", alignItems: "center", gap: 14, padding: "0 26px", backgroundColor: COLORS.surface }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 18, height: 18, borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.22)" }} />
          ))}
        </div>
        <div
          style={{
            padding: `${L.padY[0]}px ${L.pad}px ${L.padY[1]}px`,
            fontFamily: FONTS.mono,
            fontSize: L.fontSize,
            lineHeight: L.lineHeight,
            color: COLORS.muted,
            whiteSpace: "pre",
          }}
        >
          <div style={{ color: COLORS.fg, fontWeight: 700 }}>{cmd.slice(0, typed)}</div>
          {output.slice(0, shown).map((line, i) => {
            const lit = current?.line === i;
            return (
              <div
                key={i}
                style={{
                  margin: `0 -${L.pad}px`,
                  padding: `0 ${L.pad}px 0 ${L.pad - 6}px`,
                  borderLeft: `6px solid ${lit ? COLORS.accent : "transparent"}`,
                  backgroundColor: lit ? "rgba(255,106,0,0.14)" : "transparent",
                  fontWeight: line.startsWith("$ ") ? 700 : undefined,
                  color: lit || line.startsWith("$ ")
                    ? COLORS.fg
                    : L.dimComments && line.startsWith(";;")
                      ? "rgba(255,255,255,0.38)"
                      : undefined,
                }}
              >
                {line}
              </div>
            );
          })}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: L.calloutTop,
          left: 70,
          right: 70,
          display: "flex",
          flexDirection: "column",
          gap: L.calloutGap,
        }}
      >
        {callouts.map((c) => {
          const lit = current === c;
          return (
            <div
              key={c.text}
              style={{
                opacity: fade(f, c.at, c.at + 8) * (lit ? 1 : 0.55),
                display: "flex",
                alignItems: "center",
                gap: 26,
                padding: `${L.calloutPadY}px 34px`,
                borderRadius: 20,
                backgroundColor: COLORS.surface,
                border: `2px solid ${lit ? COLORS.accent : COLORS.border}`,
              }}
            >
              <div style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 28, color: COLORS.accent, minWidth: L.tagWidth }}>
                {c.tag}
              </div>
              <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 38, color: COLORS.fg }}>
                <Highlighted text={c.text} />
              </div>
            </div>
          );
        })}
      </div>
    </Scene>
  );
};
