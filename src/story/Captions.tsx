// One line of story at a time, at the top of the frame. Words in 「」 are
// the ones to remember, so they are orange.
import { useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../brand/tokens";
import { MonoLabel } from "../shorts/parts";
import { fade } from "./anim";

export type Caption = { from: number; to: number; label: string; text: string };

export const Highlighted: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/(「[^」]*」)/).map((part, i) =>
      part.startsWith("「") ? (
        <span key={i} style={{ color: COLORS.accent }}>
          {part}
        </span>
      ) : (
        <span key={i}>{part}</span>
      ),
    )}
  </>
);

export const StoryCaptions: React.FC<{ captions: Caption[] }> = ({ captions }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {captions.map((c) => {
        const o = Math.min(fade(frame, c.from, c.from + 8), 1 - fade(frame, c.to - 8, c.to));
        if (o <= 0) return null;
        return (
          <div key={c.from} style={{ position: "absolute", top: 178, left: 80, right: 80, opacity: o }}>
            <MonoLabel size={24}>{c.label}</MonoLabel>
            <div
              style={{
                marginTop: 14,
                fontFamily: FONTS.body,
                fontWeight: 700,
                fontSize: 60,
                lineHeight: 1.32,
                color: COLORS.fg,
                whiteSpace: "pre-line",
              }}
            >
              <Highlighted text={c.text} />
            </div>
          </div>
        );
      })}
    </>
  );
};
