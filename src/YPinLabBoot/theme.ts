// Look of the boot sequence. Kept in its own file so parts.tsx and
// YPinLabBoot.tsx can both use it without importing each other.
//
// Every value here comes from the YPinLab brand system
// (github.com/YPinLab/brand-system, packages/tokens). Change the brand
// there first, then mirror it here.

// Fonts are bundled from npm (@fontsource), so every machine renders the
// same glyphs — no dependence on what happens to be installed locally.
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/noto-sans-jp/400.css";

// Brand primitives (--ypin-color-*). Use the semantic COLORS below in scenes.
export const BRAND = {
  orange: "#FF6A00", // --ypin-color-orange-500: fills, and text on navy (5.99:1)
  orangeInk: "#B04900", // --ypin-color-orange-ink: orange TEXT on light surfaces
  navy: "#0E1C2C", // --ypin-color-navy-900: the one dark blue
  navy800: "#182B40", // --ypin-color-navy-800
  slateLight: "#9DB0C4", // --ypin-color-slate-light: secondary text on navy only
  paper: "#EDEBE6", // --ypin-color-paper
  white: "#FFFFFF",
} as const;

// Semantic colors for this dark (navy) video. Orange text is allowed here
// because it sits on navy; on a light surface use BRAND.orangeInk instead.
export const COLORS = {
  bg: BRAND.navy, // --ypin-brand-surface-dark
  bg2: BRAND.navy800, // --ypin-bg-surface (dark)
  accent: BRAND.orange, // --ypin-brand-primary
  fg: BRAND.white, // --ypin-brand-text-on-dark
  muted: BRAND.slateLight, // --ypin-brand-text-secondary-on-dark
};

export const FONTS = {
  mono: "'JetBrains Mono', ui-monospace, monospace", // --ypin-font-mono: labels, terminal
  display: "'Space Grotesk', sans-serif", // --ypin-font-display: headings
  // Not a brand font: only used because JetBrains Mono / Space Grotesk
  // have no glyphs for the kaomoji faces.
  kaomoji: "'Noto Sans JP', sans-serif",
};

export const TAGLINE = "PINPOINT. CONNECT. INNOVATE.";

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
