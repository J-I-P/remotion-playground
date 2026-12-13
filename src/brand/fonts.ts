// Fonts are bundled from npm (@fontsource), so every machine renders the
// same glyphs — no dependence on what happens to be installed locally.
import { useLayoutEffect } from "react";
import { continueRender, delayRender, useCurrentFrame } from "remotion";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/noto-sans-tc/400.css";
import "@fontsource/noto-sans-tc/500.css";
import "@fontsource/noto-sans-tc/700.css";

// Noto Sans TC is split into many unicode-range files that the browser only
// fetches once a glyph is on screen. So on every frame, hold the capture
// until whatever text that frame shows has finished loading.
export const useFontsSettled = () => {
  const frame = useCurrentFrame();
  useLayoutEffect(() => {
    const handle = delayRender(`Fonts for frame ${frame}`);
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        continueRender(handle);
      }
    };
    // Wait one paint so the browser has seen this frame's text.
    requestAnimationFrame(() => {
      document.fonts.ready.then(finish, finish);
    });
    return finish;
  }, [frame]);
};
