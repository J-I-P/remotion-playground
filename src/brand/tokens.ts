// YPinLab brand tokens for video. Every value mirrors
// github.com/YPinLab/brand-system (packages/tokens). Change the brand there
// first, then mirror it here.

export const BRAND = {
  orange: "#FF6A00", // --ypin-color-orange-500: fills, and text on navy (5.99:1)
  orangeHover: "#E85F00", // --ypin-color-orange-600
  orangeInk: "#B04900", // --ypin-color-orange-ink: orange TEXT on light surfaces
  navy: "#0E1C2C", // --ypin-color-navy-900: the one dark blue
  navy800: "#182B40", // --ypin-color-navy-800
  slate: "#5A6473", // --ypin-color-slate: secondary text on light only
  slateLight: "#9DB0C4", // --ypin-color-slate-light: secondary text on navy only
  line: "#DDD8CF", // --ypin-color-line
  paper: "#EDEBE6", // --ypin-color-paper
  white: "#FFFFFF",
  success: "#11704B", // --ypl-success: on light surfaces
} as const;

// Semantic colors for dark (navy) videos. Orange text is allowed here because
// it sits on navy; on a light surface use BRAND.orangeInk instead.
export const COLORS = {
  bg: BRAND.navy, // --ypin-brand-surface-dark
  bg2: BRAND.navy800, // --ypin-bg-surface (dark)
  surface: "#16283B", // --ypl-surface (dark): cards on navy
  border: "rgba(255, 255, 255, 0.12)", // --ypl-border (dark)
  grid: "rgba(255, 255, 255, 0.045)", // background grid lines
  accent: BRAND.orange, // --ypin-brand-primary
  onAccent: BRAND.navy, // --ypin-text-on-primary: text on orange
  fg: BRAND.white, // --ypin-brand-text-on-dark
  muted: BRAND.slateLight, // --ypin-brand-text-secondary-on-dark
};

export const FONTS = {
  // --ypin-font-mono: labels, numbers, "// comments". JetBrains Mono has no
  // Chinese glyphs, so they fall through to the bundled Noto Sans TC. Without
  // it they fall to whatever the rendering machine has: fine on a Mac, but
  // blank boxes on a CI runner with no CJK fonts. (The brand stack leaves
  // this to the browser; a video has to bring its own.)
  mono: "'JetBrains Mono', 'Noto Sans TC', ui-monospace, monospace",
  // --ypin-font-display: headings. Chinese glyphs fall through to Noto Sans
  // TC, which the brand fonts do not cover.
  display: "'Space Grotesk', 'Noto Sans TC', sans-serif",
  // Body text in Chinese.
  body: "'Noto Sans TC', 'Space Grotesk', sans-serif",
};

export const TAGLINE = "PINPOINT. CONNECT. INNOVATE.";
