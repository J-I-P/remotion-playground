// The end card on its own.
import { AbsoluteFill, Html5Audio, staticFile } from "remotion";
import { BrandBackground } from "../../../brand/BrandBackground";
import { useFontsSettled } from "../../../brand/fonts";
import { EndCard } from "../../EndCard";

export const END_FRAMES = 150;

export const Hero3DEnd: React.FC = () => {
  useFontsSettled();
  return (
    <AbsoluteFill>
      <BrandBackground />
      <EndCard duration={END_FRAMES} title="網址怎麼變成地址？" subtitle="DNS 就像網路的查號台" chips={["網址", "DNS", "IP 位址"]} titleSize={84} hero3d />
      <Html5Audio src={staticFile("sfx/end.wav")} volume={0.7} />
    </AbsoluteFill>
  );
};
