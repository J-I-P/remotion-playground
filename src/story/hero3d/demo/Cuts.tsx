// Every scene change, one after another. Each scene names the one that ends it.
import { AbsoluteFill, Html5Audio, Sequence, staticFile } from "remotion";
import { BrandBackground } from "../../../brand/BrandBackground";
import { useFontsSettled } from "../../../brand/fonts";
import { COLORS, FONTS } from "../../../brand/tokens";
import { MonoLabel } from "../../../shorts/parts";
import { TRANSITIONS } from "../transitions";

const LIST = [
  { ...TRANSITIONS.roll, name: "滾過去", use: "一般換場" },
  { ...TRANSITIONS.blind, name: "拉窗簾", use: "換地點、換時間" },
  { ...TRANSITIONS.lens, name: "放大鏡", use: "進入 Pin it down，找原因" },
  { ...TRANSITIONS.blocks, name: "踩出方塊", use: "進入 Build it，動手做" },
];
const HOLD = 85; // from one cut to the next
const cutAt = (i: number) => 55 + i * HOLD;
export const CUTS_FRAMES = cutAt(LIST.length - 1) + 55;

const Card: React.FC<{ label: string; name: string; use: string }> = ({ label, name, use }) => (
  <div style={{ position: "absolute", top: 420, left: 0, right: 0, textAlign: "center", fontFamily: FONTS.body }}>
    <MonoLabel size={32}>{label}</MonoLabel>
    <div style={{ marginTop: 20, fontWeight: 700, fontSize: 130, color: COLORS.fg }}>{name}</div>
    <div style={{ marginTop: 10, fontSize: 46, color: COLORS.muted }}>{use}</div>
  </div>
);

export const Hero3DCuts: React.FC = () => {
  useFontsSettled();
  return (
    <AbsoluteFill>
      <BrandBackground />
      {LIST.map((t, i) => (
        <Sequence key={t.name} from={i ? cutAt(i - 1) : 0} durationInFrames={i ? HOLD : cutAt(0)}>
          <Card label={`// 換場 ${i + 1}`} name={t.name} use={t.use} />
        </Sequence>
      ))}
      <Sequence from={cutAt(LIST.length - 1)}>
        <Card label="// 換場" name="你喜歡哪幾種？" use="可以選多個" />
      </Sequence>
      {LIST.map(({ Piece, ...t }, i) => (
        <Sequence key={t.name} from={cutAt(i) - t.cut} durationInFrames={t.frames}>
          <Piece />
        </Sequence>
      ))}
      {LIST.map((t, i) => (
        <Sequence key={t.name} from={cutAt(i) - t.cut} durationInFrames={80}>
          <Html5Audio src={staticFile(`sfx/${t.sound}`)} volume={0.7} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
