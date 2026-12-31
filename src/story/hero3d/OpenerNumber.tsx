// The result, right in the opener: one number under the title jumps from what
// you expect to what it really is. Put it after <HeroOpener> in the same
// Sequence. The title has to stay on two lines. `note` says where the number
// comes from; for our own tests it has to say 模擬.
import { useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../../brand/tokens";
import { fade, kf, pop } from "../anim";
import { At } from "../cast";

export const NUMBER_DROP = 30; // it starts to change here, together with the title's key word

export const OpenerNumber: React.FC<{ from: number; to: number; unit: string; what: string; note: string; digits?: number }> = ({ from, to, unit, what, note, digits = 0 }) => {
  const f = useCurrentFrame();
  const n = kf(f, [[NUMBER_DROP, from], [NUMBER_DROP + 6, to]]).toFixed(digits);
  const there = f >= NUMBER_DROP + 6;
  const punch = pop(f, NUMBER_DROP + 4) - fade(f, NUMBER_DROP + 14, NUMBER_DROP + 22);
  return (
    <At x={540} y={1276} scale={pop(f, 14)}>
      <div style={{ display: "flex", alignItems: "center", gap: 26, whiteSpace: "nowrap" }}>
        <div style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 124, lineHeight: 1, color: there ? COLORS.accent : COLORS.fg, transform: `scale(${1 + 0.2 * punch})`, transformOrigin: "100% 50%" }}>
          {n}
          <span style={{ fontSize: 68 }}>{unit}</span>
        </div>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: 38, lineHeight: 1.35, color: COLORS.fg }}>
          {what}
          <div style={{ fontWeight: 400, color: COLORS.muted }}>{note}</div>
        </div>
      </div>
    </At>
  );
};
