// The opener for new episodes: the hero drops in as a plain ball, a big "?"
// springs out of its head, and the question lands under it. Then the "?" turns
// into a magnifier, and its glass grows into the cut to the first scene:
//
//   const { cut, frames } = TRANSITIONS.lens;
//   <Sequence durationInFrames={HERO_OPENER_FRAMES}><HeroOpener … /></Sequence>
//   <Sequence from={HERO_OPENER_FRAMES}>first scene</Sequence>
//   <Sequence from={HERO_OPENER_FRAMES - cut} durationInFrames={frames}>
//     <LensGlass {...OPENER_HERO} />   (last, so it covers both)
//   </Sequence>
//
// Play the lens sound with it. With exit="iris" he jumps at the camera
// instead: use HeroIris, IRIS_CUT, IRIS_FRAMES and IRIS_SOUND.
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Logo } from "../../brand/Logo";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { MonoLabel } from "../../shorts/parts";
import { clamp, fade, kf, pop, prog } from "../anim";
import { acting } from "./acting";
import { HeroPose } from "./Hero3D";
import { moodAt } from "./MarkHero";

export const HERO_OPENER_FRAMES = 92;
export const OPENER_HERO = { x: 540, y: 650, size: 240 };
export const OPENER_SOUND = { file: "opener.wav", at: 0, volume: 0.7 }; // scripts/make-hero-sfx.mjs

// The beats, shared with the sound script.
const LAND = 8;
const ASK = 13; // the "?" springs up
const LINE = [11, 17, 23]; // each title line
const KEY = 30; // the word to remember
const CROUCH = 64;
const GRAB = HERO_OPENER_FRAMES - 36 + 4; // the "?" turns into the magnifier (36: the lens cut)

const TITLE_WIDTH = 920;
// Width in ems: Chinese glyphs are square, Latin ones about 0.6.
const ems = (line: string) => [...line].reduce((w, c) => w + (c.charCodeAt(0) < 256 ? 0.6 : 1), 0);

const Title: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  const lines = text.split("\n");
  // The longest line sets the size.
  const fontSize = Math.min(116, Math.floor(TITLE_WIDTH / Math.max(...lines.map(ems))));
  return (
    <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize, lineHeight: 1.36, color: COLORS.fg }}>
      {lines.map((line, i) => {
        const at = LINE[Math.min(i, LINE.length - 1)];
        return (
          <div key={i} style={{ opacity: fade(f, at, at + 4), transform: `translateY(${(1 - pop(f, at)) * 70}px)`, whiteSpace: "nowrap" }}>
            {line.split(/(「[^」]*」)/).map((part, j) =>
              part.startsWith("「") ? (
                <span
                  key={j}
                  style={{
                    position: "relative",
                    display: "inline-block",
                    color: COLORS.accent,
                    transform: `scale(${1 + 0.14 * kf(f, [[KEY, 0], [KEY + 4, 1], [KEY + 10, 0]])})`,
                  }}
                >
                  {part}
                  <span
                    style={{
                      position: "absolute", left: "0.5em", right: "0.5em", bottom: "0.02em", height: "0.08em", borderRadius: "0.04em",
                      backgroundColor: COLORS.accent, transform: `scaleX(${prog(f, [KEY, KEY + 10])})`, transformOrigin: "0% 50%",
                    }}
                  />
                </span>
              ) : (
                <span key={j}>{part}</span>
              ),
            )}
          </div>
        );
      })}
    </div>
  );
};

export const HeroOpener: React.FC<{ episode: number; title: string; exit?: "lens" | "iris" }> = ({ episode, title, exit = "lens" }) => {
  const f = useCurrentFrame();
  const { x, y, size } = OPENER_HERO;
  const asking = Math.max(0, f - 30);
  const act = acting("wonder", asking);
  const lens = exit === "lens";
  const leave = lens ? GRAB : CROUCH;
  const settle = fade(f, 30, 38) * (1 - fade(f, leave - 4, leave));
  const ripple = fade(f, LAND, LAND + 14);
  return (
    <AbsoluteFill>
      {ripple > 0 && ripple < 1 && (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <ellipse
            cx={x} cy={y + size / 2} rx={size * (0.5 + 1.3 * ripple)} ry={size * (0.1 + 0.26 * ripple)}
            fill="none" stroke={BRAND.orange} strokeWidth={10 * (1 - ripple)}
          />
        </svg>
      )}
      <HeroPose
        x={x}
        y={y}
        size={size}
        {...moodAt(f, [[0, "calm"], [ASK, "wonder"]])}
        marked={f >= ASK - 2}
        // The "?" overshoots to twice its size, then becomes his usual one.
        markScale={kf(f, [[ASK - 2, 0.2], [ASK + 5, 2.1], [ASK + 11, 1.6], [ASK + 17, 1.75], [leave - 4, 1.75], [leave + (lens ? 6 : 0), lens ? 1 : 1.3]])}
        hop={interpolate(f, [0, LAND], [3.2, 0], { ...clamp, easing: Easing.in(Easing.quad) })}
        squash={kf(f, [[LAND - 3, -0.7], [LAND, 0], [LAND + 2, 1.7], [LAND + 7, -0.6], [LAND + 13, 0], [CROUCH, 0], [CROUCH + 6, lens ? 0 : 1.6]])}
        blink={fade(f, LAND - 2, LAND) - fade(f, ASK, ASK + 3)}
        pitch={-0.38 * (fade(f, ASK, ASK + 5) - fade(f, 30, 38))} // looks up at it
        lean={act.lean * settle}
        yaw={act.yaw * settle + (lens ? 0.45 * fade(f, leave - 4, leave + 4) : 0)}
        trick={lens ? "search" : undefined}
        morph={lens ? pop(f, GRAB) : 0}
        roll={act.roll * settle}
        sway={0.12 * Math.sin((f - ASK) / 2.4) * (1 - fade(f, ASK, 36))}
        legs={{ grow: pop(f, ASK + 6) }}
      />
      <div style={{ position: "absolute", top: 905, left: 0, right: 0, textAlign: "center" }}>
        <MonoLabel size={32} style={{ opacity: fade(f, LAND, LAND + 4), marginBottom: 22 }}>
          {`Ask why #${String(episode).padStart(2, "0")}`}
        </MonoLabel>
        <Title text={title} />
      </div>
      <div style={{ position: "absolute", top: 1370, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: fade(f, 26, 34) }}>
        <Logo variant="horizontal" height={64} />
      </div>
    </AbsoluteFill>
  );
};

// --- The hero jumps at the camera, fills the frame, and opens onto a scene ----
export const IRIS_SOUND = { file: "cut-iris.wav", lead: 8 }; // starts `lead` frames before the iris, as he crouches
export const IRIS_CUT = 20; // the screen is fully covered here: switch scenes
export const IRIS_FRAMES = 52;
const OPENS = IRIS_CUT + 10; // the smile stays until here

export const HeroIris: React.FC<{ x: number; y: number; size: number }> = ({ x, y, size }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, IRIS_CUT - 1], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const cx = x + (540 - x) * t;
  const cy = y + (960 - y) * t;
  const r = size / 2 + (1140 - size / 2) * t; // 1102 reaches the corners from the middle
  const hole = 1120 * interpolate(f, [OPENS, IRIS_FRAMES - 1], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const face = Math.min(r, 520); // the eyes stay in the frame
  const ring = (radius: number) => `M${cx - radius} ${cy} a${radius} ${radius} 0 1 0 ${radius * 2} 0 a${radius} ${radius} 0 1 0 ${-radius * 2} 0 Z`;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <path d={ring(r) + (hole > 0 ? ring(hole) : "")} fillRule="evenodd" fill={BRAND.orange} />
      {hole > 0 && <circle cx={cx} cy={cy} r={hole} fill="none" stroke={BRAND.paper} strokeWidth={14 * (1 - fade(f, OPENS + 8, IRIS_FRAMES))} />}
      {hole < 60 && (
        <g transform={`translate(${cx} ${cy}) scale(${(face / 100) * (1 - fade(f, OPENS - 4, OPENS + 2))})`}>
          {[-1, 1].map((s) => (
            <g key={s}>
              <path d={`M${s * 40 - 14} -10 Q${s * 40} -32 ${s * 40 + 14} -10`} fill="none" stroke={BRAND.navy} strokeWidth={9} strokeLinecap="round" />
              <ellipse cx={s * 62} cy={10} rx={13} ry={8} fill="#FF8F8F" />
            </g>
          ))}
          <path d="M-18 6 H18 A18 18 0 0 1 -18 6 Z" fill={BRAND.navy} />
        </g>
      )}
    </svg>
  );
};
