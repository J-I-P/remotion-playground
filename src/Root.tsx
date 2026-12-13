import { Composition } from "remotion";
import { YPinLabBoot, TOTAL_FRAMES, FPS } from "./YPinLabBoot/YPinLabBoot";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="YPinLabBoot"
      component={YPinLabBoot}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
