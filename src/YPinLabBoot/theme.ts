// Look of the boot sequence. Kept in its own file so parts.tsx and
// YPinLabBoot.tsx can both use it without importing each other.
//
// Colors come from src/brand/tokens.ts, which mirrors the YPinLab brand
// system (github.com/YPinLab/brand-system).

// Fonts are bundled from npm (@fontsource), so every machine renders the
// same glyphs — no dependence on what happens to be installed locally.
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/noto-sans-jp/400.css";

// Colors come from the shared brand module so every video stays in step.
export { BRAND, COLORS, TAGLINE } from "../brand/tokens";

export const FONTS = {
  mono: "'JetBrains Mono', ui-monospace, monospace", // --ypin-font-mono: labels, terminal
  display: "'Space Grotesk', sans-serif", // --ypin-font-display: headings
  // Not a brand font: only used because JetBrains Mono / Space Grotesk
  // have no glyphs for the kaomoji faces.
  kaomoji: "'Noto Sans JP', sans-serif",
};

// Type scale, sized for a 1080×1920 frame viewed on a phone.
export const SIZE = {
  hero: 100, // "> YPinLab.exe" (11 chars + cursor must fit 1080px)
  body: 64, // terminal lines
  small: 46, // long secondary lines (mono is wide)
  label: 34, // "// tagline" labels
  alert: 50, // "CURIOSITY SIGNAL DETECTED"
  face: 112, // kaomoji
  dot: 168, // mascot dot
};

// Optical centre: content sits a bit above the middle, clear of the
// caption / button overlay that Shorts, Reels and TikTok put at the bottom.
export const CENTER_OFFSET_Y = -140;

// Fonts that must be loaded before any frame is captured.
export const FONT_FACES = [
  `400 ${SIZE.body}px 'JetBrains Mono'`,
  `500 ${SIZE.body}px 'JetBrains Mono'`,
  `700 ${SIZE.alert}px 'Space Grotesk'`,
  `400 ${SIZE.face}px 'Noto Sans JP'`,
];

// Characters the kaomoji use, so the right Noto Sans JP subsets get fetched.
export const KAOMOJI_GLYPHS = "(・_・?)( •̀ ω •́ )✧";
