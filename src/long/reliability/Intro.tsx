// The title of the long film: the hero drops in, asks, the title lands beside
// him, then he walks off to his corner while the first scene comes up. Uses the
// Shorts' opener sound, so the first beats match opener.tsx.
import React from "react";
import { AbsoluteFill, Easing, Html5Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Logo } from "../../brand/Logo";
import { COLORS, FONTS } from "../../brand/tokens";
import { MonoLabel } from "../../shorts/parts";
import { clamp } from "../../story/anim";
import { HeroPose } from "../../story/hero3d/Hero3D";
import { moodAt } from "../../story/hero3d/MarkHero";
import { fade, kf, ORANGE, pop, prog, T } from "./kit";
import { INTRO } from "./script";

export const CORNER = { x: 118, y: 968, size: 104 }; // where he stands for the rest of the film
const SIZE = 310;
const START = { x: 480, y: 600 };
const LAND = 8;
const ASK = 13;
const LEAVE = INTRO - 30;

export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const go = interpolate(f, [LEAVE, INTRO - 2], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const out = 1 - fade(f, LEAVE - 4, LEAVE + 10);
  const x = START.x + (CORNER.x - START.x) * go;
  const y = START.y + (CORNER.y - START.y) * go;
  const scale = 1 + (CORNER.size / SIZE - 1) * go;
  const ripple = fade(f, LAND, LAND + 14);
  return (
    <AbsoluteFill>
      <Html5Audio src={staticFile("sfx/opener.wav")} volume={0.7} />
      {ripple > 0 && ripple < 1 && (
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <ellipse cx={START.x} cy={START.y + SIZE / 2} rx={SIZE * (0.5 + 1.1 * ripple)} ry={SIZE * (0.1 + 0.2 * ripple)} fill="none" stroke={ORANGE} strokeWidth={10 * (1 - ripple)} />
        </svg>
      )}
      <div style={{ position: "absolute", left: x, top: y, transform: `scale(${scale})` }}>
        <HeroPose
          x={0}
          y={0}
          size={SIZE}
          {...moodAt(f, [[0, "calm"], [ASK, "wonder"], [LEAVE, "calm"]])}
          marked={f >= ASK - 2}
          markScale={kf(f, [[ASK - 2, 0.2], [ASK + 5, 1.3], [ASK + 11, 1], [ASK + 17, 1.1], [LEAVE, 1.1], [LEAVE + 10, 1]])}
          hop={interpolate(f, [0, LAND], [3.2, 0], { ...clamp, easing: Easing.in(Easing.quad) }) + 0.35 * Math.abs(Math.sin(go * Math.PI * 3))}
          squash={kf(f, [[LAND - 3, -0.7], [LAND, 0], [LAND + 2, 1.7], [LAND + 7, -0.6], [LAND + 13, 0]])}
          blink={fade(f, LAND - 2, LAND) - fade(f, ASK, ASK + 3)}
          lean={0.12 * Math.sin((f - 30) / 7) * fade(f, 30, 40) * (1 - go)}
          yaw={0.4}
          legs={{ grow: pop(f, ASK + 6) }}
        />
      </div>
      <div style={{ opacity: out }}>
        <div style={{ position: "absolute", left: 800, top: 300, opacity: fade(f, 9, 14) }}>
          <MonoLabel size={34}>Ask why · 長片</MonoLabel>
        </div>
        <div
          style={{
            position: "absolute", left: 800, top: 350, fontFamily: FONTS.body, fontWeight: 700, fontSize: 168, lineHeight: 1.35, color: COLORS.fg, whiteSpace: "nowrap",
            opacity: fade(f, 12, 17), transform: `translateY(${(1 - pop(f, 12)) * 70}px)`,
          }}
        >
          可靠的
          <span style={{ position: "relative", color: ORANGE }}>
            代價
            <span style={{ position: "absolute", left: 6, right: 6, bottom: 4, height: 12, borderRadius: 6, backgroundColor: ORANGE, transform: `scaleX(${prog(f, [30, 42])})`, transformOrigin: "0% 50%" }} />
          </span>
        </div>
        <T x={806} y={620} size={52} opacity={fade(f, 24, 32)}>同一份資料、同樣的路，為什麼差了 20 倍？</T>
        <div style={{ position: "absolute", left: 806, top: 760, opacity: fade(f, 34, 42) }}>
          <Logo variant="horizontal" height={64} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
