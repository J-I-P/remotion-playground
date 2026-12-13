import { AbsoluteFill } from "remotion";
import { COLORS } from "./tokens";

// Flat navy with a thin grid: the "lab notebook" surface every YPinLab video
// sits on. No gradients (brand rule).
export const BrandBackground: React.FC<{ cell?: number }> = ({
  cell = 120,
}) => (
  <AbsoluteFill
    style={{
      backgroundColor: COLORS.bg,
      backgroundImage: [
        `linear-gradient(${COLORS.grid} 2px, transparent 2px)`,
        `linear-gradient(90deg, ${COLORS.grid} 2px, transparent 2px)`,
      ].join(", "),
      backgroundSize: `${cell}px ${cell}px`,
      backgroundPosition: `${(1080 % cell) / 2}px 0`,
    }}
  />
);
