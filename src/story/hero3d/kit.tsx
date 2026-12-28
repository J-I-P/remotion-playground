// Ready-made pieces with the 3D hero for story Shorts (1080×1920, 30fps).
// Each one plays from its own frame 0, so put it in a <Sequence>.
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { MonoLabel } from "../../shorts/parts";
import { ease, fade, kf, pop, prog, type XY } from "../anim";
import { Highlighted } from "../Captions";
import { acting } from "./acting";
import { HeroPose } from "./Hero3D";
import { moodAt } from "./MarkHero";
import { type Mood, riseOf } from "./model";

const W = 1080;
const H = 1920;

// Rolling without slipping: how far the body has turned after `px` of travel.
const rolled = (px: number, size: number) => -px / (size / 2);

// --- Opener: rolls in, brakes, asks ------------------------------------------
export const HeroRollIn: React.FC<{ x?: number; y?: number; size?: number }> = ({ x = W / 2, y = 665, size = 220 }) => {
  const f = useCurrentFrame();
  const left = (x + size) * (1 - fade(f, 0, 18)) ** 1.6; // px still to go
  const now = moodAt(f, [[0, "calm"], [24, "wonder"]]);
  const act = acting("wonder", Math.max(0, f - 28));
  const settle = fade(f, 28, 36);
  return (
    <HeroPose
      x={x - left}
      y={y}
      size={size}
      {...now}
      roll={rolled(-left, size) + act.roll * settle}
      lean={kf(f, [[14, 0], [19, -0.2], [26, 0]]) + act.lean * settle}
      yaw={0.15 + act.yaw * settle}
      squash={kf(f, [[20, 0], [23, 0.7], [27, -0.4], [32, 0]])}
      sway={left / 900}
      legs={{ grow: pop(f, 20) }} // rolls in as a ball, then stands up
    />
  );
};

// --- Transition: rolls across and pulls a curtain over the cut ---------------
export const WIPE_FRAMES = 50;
export const WIPE_CUT = 26; // the screen is fully covered here: switch scenes

export const HeroWipe: React.FC<{ y?: number; size?: number }> = ({ y = 1080, size = 420 }) => {
  const f = useCurrentFrame();
  const at = (t: number) => -size + ((2 * W + 2 * size) * t) / WIPE_FRAMES;
  const x = at(f);
  const edge = x - size * 0.1;
  const width = W + size * 0.9;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* the curtain, wide enough to cover the frame on its own */}
      <div style={{ position: "absolute", top: 0, left: edge - width, width, height: H, backgroundColor: BRAND.navy800 }} />
      <div style={{ position: "absolute", top: 0, left: edge - 26, width: 26, height: H, backgroundColor: BRAND.orange }} />
      <div style={{ position: "absolute", top: 0, left: edge - 70, width: 14, height: H, backgroundColor: BRAND.orange }} />
      <HeroPose x={x} y={y} size={size} mood="happy" roll={rolled(x, size)} yaw={0} marked={false} legs={null} />
    </AbsoluteFill>
  );
};

// --- Reminder: leans in from the side and says one line ----------------------
export const HeroPeek: React.FC<{
  text: string; // \n for line breaks, 「」 for the word to remember
  duration: number;
  side?: "left" | "right";
  y?: number;
  size?: number;
  mood?: Mood;
}> = ({ text, duration, side = "right", y = 1180, size = 260, mood = "plain" }) => {
  const f = useCurrentFrame();
  const inn = pop(f, 0) - prog(f, [duration - 10, duration]);
  const dir = side === "right" ? 1 : -1;
  const edge = side === "right" ? W : 0;
  const bubble = pop(f, 9) * (1 - fade(f, duration - 14, duration - 8));
  const act = acting(mood, Math.max(0, f - 8));
  return (
    <>
      <HeroPose
        x={edge + dir * size * (0.75 - 1.05 * inn)}
        y={y}
        size={size}
        mood={mood}
        from="calm"
        turn={pop(f, 8)}
        lean={dir * 0.3 * inn}
        yaw={-dir * 0.55}
        pitch={act.pitch}
        squash={act.squash * 0.5}
        sway={Math.sin(f / 6) * 0.06}
      />
      <div
        style={{
          position: "absolute",
          top: y - size * 0.55,
          ...(side === "right" ? { right: size * 1.05 } : { left: size * 1.05 }),
          maxWidth: 640,
          padding: "30px 42px",
          borderRadius: 32,
          backgroundColor: BRAND.paper,
          color: BRAND.navy,
          fontFamily: FONTS.body,
          fontWeight: 700,
          fontSize: 50,
          lineHeight: 1.35,
          whiteSpace: "pre-line",
          transform: `scale(${bubble})`,
          transformOrigin: side === "right" ? "100% 60%" : "0% 60%",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "50%",
            [side]: -16,
            width: 40,
            height: 40,
            backgroundColor: BRAND.paper,
            transform: "rotate(45deg)",
            borderRadius: 6,
          }}
        />
        {/* orange text needs the darker ink on a light surface */}
        <span style={{ position: "relative" }}>
          {text.split(/(「[^」]*」)/).map((part, i) => (
            <span key={i} style={part.startsWith("「") ? { color: BRAND.orangeInk } : undefined}>
              {part}
            </span>
          ))}
        </span>
      </div>
    </>
  );
};

// --- Delivery: hops from one place to another with something on its head ------
export const HeroCarry: React.FC<{
  from: XY; // middle of the body, in px
  to: XY;
  duration: number;
  itemHeight: number; // px, so the load can sit on the head
  size?: number;
  mood?: Mood;
  children: React.ReactNode; // the load
}> = ({ from, to, duration, itemHeight, size = 170, mood = "happy", children }) => {
  const f = useCurrentFrame();
  const hops = Math.max(1, Math.round(Math.hypot(to.x - from.x, to.y - from.y) / (size * 1.3)));
  const at = (frame: number) => {
    const t = Math.max(0, Math.min(1, frame / duration)) * hops;
    const n = Math.min(hops - 1, Math.floor(t));
    const u = t - n;
    const air = Math.min(1, u / 0.78); // the rest of each hop is spent landing
    const done = (n + air) / hops;
    return {
      x: from.x + (to.x - from.x) * done,
      y: from.y + (to.y - from.y) * done,
      hop: Math.sin(air * Math.PI) * 0.7,
      squash: u < 0.78 ? -0.3 * Math.sin(air * Math.PI) : 0.8 * Math.sin(((u - 0.78) / 0.22) * Math.PI),
    };
  };
  const now = at(f);
  const load = at(f - 2); // the load follows a moment later
  const dir = Math.sign(to.x - from.x);
  const top = (p: typeof now) => p.y + size / 2 - (p.hop + riseOf({}, p.squash) + 2 * (1 - p.squash * 0.25)) * (size / 2);
  return (
    <>
      <HeroPose x={now.x} y={now.y} size={size} mood={mood} hop={now.hop} squash={now.squash} yaw={0.45 * dir} marked={false} arms={{ left: { raise: 2.3 }, right: { raise: 2.3 } }} />
      <div
        style={{
          position: "absolute",
          left: load.x,
          top: Math.min(top(load), top(now)) - itemHeight / 2 - 10,
          transform: `translate(-50%, -50%) rotate(${(now.x - load.x) * -0.25}deg)`,
        }}
      >
        {children}
      </div>
    </>
  );
};

// --- Key point: lands on a card, then acts ------------------------------------
export const POINT_ACTS = {
  thumb: "sure", // got it
  cheer: "happy", // good news
  sit: "calm", // sits on the edge and swings his feet: a calm summary
  look: "calm", // the magnifier: look closely
  warn: "alarmed", // careful, a trap
} as const satisfies Record<string, Mood>;
export type PointAct = keyof typeof POINT_ACTS;

export const HeroPoint: React.FC<{
  text: string; // \n for line breaks, 「」 for the word to remember
  label?: string;
  y?: number; // top of the card
  size?: number;
  act?: PointAct; // pick the one that fits the line
}> = ({ text, label = "// 重點", y = 900, size = 200, act: play = "thumb" }) => {
  const f = useCurrentFrame();
  const land = 16;
  const fall = 1 - ease(fade(f, 6, 6 + (land - 6) * 2)) * 2; // speeds up until it lands
  const hop = f < land ? Math.max(0, fall) * 9 : 0;
  const dip = kf(f, [[land - 1, 0], [land + 2, 26], [land + 9, -6], [land + 14, 0]]);
  const now = moodAt(f, [[0, "calm"], [land + 10, POINT_ACTS[play]]]);
  const act = acting(POINT_ACTS[play], Math.max(0, f - land - 10));
  const sit = play === "sit" ? prog(f, [land + 10, land + 20]) : 0;
  const kick = (side: number) => ({ swing: 0.35 * sit * Math.sin(f / 5 + side) });
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: y + dip,
          left: 90,
          right: 90,
          padding: "52px 56px",
          boxSizing: "border-box",
          borderRadius: 32,
          backgroundColor: COLORS.surface,
          border: `3px solid ${COLORS.accent}`,
          transform: `scale(${pop(f, 0)})`,
        }}
      >
        <MonoLabel size={28}>{label}</MonoLabel>
        <div
          style={{
            marginTop: 18, fontFamily: FONTS.body, fontWeight: 700, fontSize: 64, lineHeight: 1.35,
            color: COLORS.fg, whiteSpace: "pre-line",
          }}
        >
          <Highlighted text={text} />
        </div>
      </div>
      {f >= 6 && (
        <HeroPose
          x={730}
          y={y + dip - size / 2 + 8}
          size={size}
          {...now}
          hop={hop + act.hop * 0.6}
          squash={(hop > 0 ? -0.6 : kf(f, [[land - 1, 0], [land + 2, 1.5], [land + 7, -0.4], [land + 11, 0]])) + act.squash * 0.7}
          lean={act.lean}
          yaw={play === "look" ? 0.3 * Math.sin(f / 12) : act.yaw}
          pitch={act.pitch + (play === "look" ? 0.2 * fade(f, land + 10, land + 18) : 0)}
          trick={play === "look" ? "search" : undefined}
          morph={play === "look" ? pop(f, land + 10) : 0}
          legs={{ sit, left: kick(0), right: kick(Math.PI) }}
        />
      )}
    </>
  );
};

// --- Sitting on the edge of something, swinging his feet -----------------------
export const HeroSitting: React.FC<{ x: number; ground: number; size?: number; at?: number; from?: number; until?: number }> = ({
  x,
  ground, // y of the surface he sits on
  size = 150,
  at = 0,
  from, // frame to use instead of the current one
  until = Infinity, // he has jumped out of the frame by then, to turn up in a scene change
}) => {
  const now = useCurrentFrame();
  const f = (from ?? now) - at;
  const up = until === Infinity ? 0 : prog(f + at, [until - 14, until]);
  if (f < 0 || up >= 1) return null;
  const kick = (side: number) => ({ swing: 0.35 * Math.sin(f / 5 + side) });
  return (
    <HeroPose
      x={x}
      y={ground - size / 2 + 8 - 900 * up}
      size={size * pop(f, 0) + 1}
      mood="calm"
      yaw={-0.25}
      squash={0.12 * Math.sin(f / 6)}
      legs={{ sit: 1 - Math.min(1, up * 8), left: kick(0), right: kick(Math.PI) }}
    />
  );
};

// --- Waiting: a loading ring, melting a little more every second --------------
export const HeroWaiting: React.FC<{ text: string; duration: number; y?: number; size?: number }> = ({
  text,
  duration,
  y = 1000,
  size = 280,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      <HeroPose
        x={W / 2}
        y={y}
        size={size}
        mood="worried"
        opacity={fade(f, 0, 6)}
        squash={kf(f, [[8, 0], [duration, 2]]) + 0.08 * Math.sin(f / 4)}
        lean={0.05 * Math.sin(f / 9)}
        yaw={0.35 * Math.sin(f / 16)}
        trick="loading"
        morph={pop(f, 4)}
        spin={f * 0.2}
      />
      <div
        style={{
          position: "absolute", top: y + size * 0.72, width: "100%", textAlign: "center", opacity: fade(f, 6, 14),
          fontFamily: FONTS.body, fontWeight: 700, fontSize: 56, color: COLORS.fg,
        }}
      >
        {text}
        {[0, 1, 2].map((i) => (
          <span key={i} style={{ opacity: Math.floor(f / 8) % 4 > i ? 1 : 0.2 }}>．</span>
        ))}
      </div>
    </>
  );
};

// --- End card: sits on the comment card and sends a heart ----------------------
export const HeroThanks: React.FC<{ x: number; ground: number; size?: number; at?: number }> = ({
  x,
  ground, // y of the surface it stands on
  size = 140,
  at = 46,
}) => {
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const act = acting("happy", f);
  const calm = 1 - fade(f, 46, 60); // a few bounces, then it settles
  return (
    <HeroPose
      x={x}
      y={ground - size / 2 + 6}
      size={size}
      opacity={fade(f, 0, 4)}
      mood="happy"
      hop={act.hop * 0.7 * calm}
      squash={act.squash * calm + (1 - calm) * 0.12 * Math.sin(f / 5)}
      lean={act.lean * calm}
      yaw={-0.25}
      trick="love"
      arms={{ right: { raise: 2.2 + 0.4 * Math.sin(f / 2.5) * (1 - fade(f, 60, 72)) } }} // waves goodbye
      morph={pop(f, 14)}
      sway={Math.sin(f / 6) * 0.08}
    />
  );
};
