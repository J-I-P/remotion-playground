import { AbsoluteFill, useVideoConfig } from "remotion";
import { COLORS } from "./tokens";

// Flat navy with a thin grid: the "lab notebook" surface every YPinLab video
// sits on. No gradients (brand rule).
export const BrandBackground: React.FC<{ cell?: number }> = ({
  cell = 120,
}) => {
  const { width, height } = useVideoConfig();
  // Split any leftover space evenly on both sides, so the grid stays
  // centered whatever the composition size or cell size.
  const offsetX = (width % cell) / 2;
  const offsetY = (height % cell) / 2;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        backgroundImage: [
          `linear-gradient(${COLORS.grid} 2px, transparent 2px)`,
          `linear-gradient(90deg, ${COLORS.grid} 2px, transparent 2px)`,
        ].join(", "),
        backgroundSize: `${cell}px ${cell}px`,
        backgroundPosition: `${offsetX}px ${offsetY}px`,
      }}
    />
  );
};
