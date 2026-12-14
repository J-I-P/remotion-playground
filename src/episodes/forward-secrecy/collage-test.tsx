// Style test: "asset collage". Characters and props are cut-outs from a
// single character sheet / props sheet, placed on an empty watercolor
// background, so every shot reuses exactly the same drawings.
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { useFontsSettled } from "../../brand/fonts";
import { lerp, ramp, Subtitle, usePop, useSec } from "./ui";

const A = (name: string) => staticFile(`ep01/collage/${name}`);

// Night grading for cut-outs drawn under bright daylight.
const NIGHT = "brightness(0.72) saturate(0.9) sepia(0.12)";

const Sprite: React.FC<{
  src: string;
  x: number; // centre x
  bottom: number; // y of the sprite's lowest point
  h: number;
  r?: number;
  o?: number;
  flat?: boolean; // lying on the desk: squashed for perspective
  shadow?: boolean;
  filter?: string;
}> = ({ src, x, bottom, h, r = 0, o = 1, flat = false, shadow = true, filter = NIGHT }) => (
  <>
    {shadow && (
      <div
        style={{
          position: "absolute",
          left: x - h * 0.42,
          top: bottom - h * 0.06,
          width: h * 0.84,
          height: h * 0.12,
          borderRadius: "50%",
          background: "rgba(10,6,4,0.55)",
          filter: "blur(10px)",
          opacity: o,
        }}
      />
    )}
    <Img
      src={src}
      style={{
        position: "absolute",
        height: h,
        left: x,
        top: bottom - h,
        transform: `translateX(-50%) ${flat ? "scaleY(0.45) " : ""}rotate(${r}deg)`,
        transformOrigin: "50% 100%",
        opacity: o,
        filter,
      }}
    />
  </>
);

// Warm light from the candle in the background art (flame at ~1512, 494).
const CandleLight: React.FC = () => {
  const f = useCurrentFrame();
  const flicker = 0.85 + 0.1 * Math.sin(f * 0.9) + 0.05 * Math.sin(f * 2.3);
  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 1512px 494px, rgba(255,150,60,0.42) 0, rgba(255,120,40,0.16) 380px, rgba(0,0,0,0) 900px)",
        mixBlendMode: "screen",
        opacity: flicker,
      }}
    />
  );
};

const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(5,8,16,0.55) 100%)",
    }}
  />
);

const Dust: React.FC = () => {
  const t = useSec();
  return (
    <AbsoluteFill>
      {Array.from({ length: 18 }).map((_, i) => {
        const x = (i * 211 + t * (6 + (i % 5))) % 1920;
        const y = (i * 97 + 1000 - t * (10 + (i % 7) * 2)) % 900;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 4 + (i % 3) * 2,
              height: 4 + (i % 3) * 2,
              borderRadius: "50%",
              background: "rgba(255,214,150,0.5)",
              filter: "blur(1px)",
              opacity: 0.35 + 0.3 * Math.sin(t * 2 + i),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// Slow push-in on the whole stage.
const Camera: React.FC<{ from: number; to: number; ox: number; oy: number; children: React.ReactNode }> = ({
  from,
  to,
  ox,
  oy,
  children,
}) => {
  const t = useSec();
  const z = lerp(from, to, ramp(t, 0, 8));
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${ox}px ${oy}px` }}>{children}</AbsoluteFill>
  );
};

// 1-2: the raven at the desk, tracing a locked box.
const Shot12: React.FC = () => {
  const t = useSec();
  const scribble = Math.sin(t * 9) * 1.2 * ramp(t, 0.8, 1.2);
  const bob = Math.sin(t * 2.2) * 4;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Camera from={1} to={1.07} ox={760} oy={700}>
        <Img src={A("bg-cellar.jpg")} style={{ width: 1920, height: 1080 }} />
        <Sprite src={A("box.png")} x={1130} bottom={880} h={170} />
        <Sprite src={A("raven-writing.png")} x={680} bottom={905 + bob} h={470} r={scribble} />
        <CandleLight />
        <Dust />
      </Camera>
      <Vignette />
    </AbsoluteFill>
  );
};

// 2-14: the raven rises behind the desk to find the key and the seal.
const Shot214: React.FC = () => {
  const t = useSec();
  const rise = ramp(t, 0.6, 2.2);
  const keyPop = usePop(2.6);
  const sealPop = usePop(3.3);
  const glint = (at: number) => Math.max(0, 1 - Math.abs(t - at) * 2.5);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Camera from={1.04} to={1.1} ox={960} oy={760}>
        <Img src={A("bg-cellar.jpg")} style={{ width: 1920, height: 1080 }} />
        <Sprite src={A("raven-front.png")} x={800} bottom={lerp(1260, 1010, rise)} h={560} shadow={false} r={Math.sin(t * 1.6) * 2} />
        <Img src={A("fg-desk.png")} style={{ position: "absolute", left: 0, top: 784, width: 1920 }} />
        <Sprite src={A("key-iron.png")} x={900} bottom={915} h={230 * keyPop} r={30} flat shadow={false} o={Math.min(1, keyPop)} />
        <Sprite src={A("seal.png")} x={1220} bottom={900} h={170 * sealPop} o={Math.min(1, sealPop)} />
        {[3.4, 4.1].map((at, i) => (
          <div
            key={at}
            style={{
              position: "absolute",
              left: i === 0 ? 860 : 1205,
              top: i === 0 ? 760 : 750,
              width: 80,
              height: 80,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(255,240,200,0.95) 0, rgba(255,200,120,0) 70%)",
              opacity: glint(at),
              transform: `scale(${0.5 + glint(at)})`,
            }}
          />
        ))}
        <CandleLight />
        <Dust />
      </Camera>
      <Vignette />
    </AbsoluteFill>
  );
};

const SHOTS = [
  { id: "1-2", frames: 240, V: Shot12, say: "有一種人，從不搶你的東西，只是把它抄下來。" },
  { id: "2-14", frames: 240, V: Shot214, say: "隔天，兩件東西都出現在燈塔的地窖。" },
];

export const COLLAGE_TEST_FRAMES = SHOTS.reduce((n, s) => n + s.frames, 0);

export const CollageTest: React.FC = () => {
  useFontsSettled();
  let from = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {SHOTS.map((s) => {
        const start = from;
        from += s.frames;
        return (
          <Sequence key={s.id} from={start} durationInFrames={s.frames}>
            <s.V />
            <Subtitle text={s.say} duration={s.frames} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
