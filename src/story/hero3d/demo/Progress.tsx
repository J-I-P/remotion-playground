// The top bar on its own: real size at the top, enlarged in the middle.
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BrandBackground } from "../../../brand/BrandBackground";
import { useFontsSettled } from "../../../brand/fonts";
import { MonoLabel } from "../../../shorts/parts";
import { fade } from "../../anim";
import { HeroProgress } from "../HeroProgress";

export const PROGRESS_FRAMES = 210;

export const Hero3DProgress: React.FC = () => {
  useFontsSettled();
  const f = useCurrentFrame();
  const fills = [fade(f, 0, 60), fade(f, 60, 120), fade(f, 120, 180)];
  return (
    <AbsoluteFill>
      <BrandBackground />
      <HeroProgress fills={fills} />
      <MonoLabel size={28} style={{ position: "absolute", top: 760, left: 72 }}>{"// 放大看"}</MonoLabel>
      {/* 1.85 times, moved so the bar (x 500 to 990) fills the width */}
      <div style={{ position: "absolute", top: 820, left: 0, width: 1080, height: 330, overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 0, left: 0, width: 1080, height: 400, transform: "translate(-838px, 0px) scale(1.85)", transformOrigin: "0 0" }}>
          <HeroProgress fills={fills} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
