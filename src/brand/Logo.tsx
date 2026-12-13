import { Img, staticFile } from "remotion";

// Brand artwork is copied unchanged from YPinLab/brand-system
// (packages/brand/assets/logo) into public/brand/. Never recolor, stretch or
// add effects (brand rules); scale by height only.
const FILES = {
  // YP mark + "YPinLab" wordmark, side by side (for the top bar).
  horizontal: { file: "brand/lockup-h-on-dark.svg" },
  // Mark above wordmark and tagline (for end cards).
  stacked: { file: "brand/lockup-v-tagline-on-dark.svg" },
  mark: { file: "brand/yp-mark.svg" },
} as const;

export const Logo: React.FC<{
  variant: keyof typeof FILES;
  height: number;
  style?: React.CSSProperties;
}> = ({ variant, height, style }) => (
  <Img
    src={staticFile(FILES[variant].file)}
    style={{ height, width: "auto", display: "block", ...style }}
  />
);
