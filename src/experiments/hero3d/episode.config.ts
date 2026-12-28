// Renders an existing episode with the 3D hero, leaving the episode as is:
// npx remotion render --config=src/experiments/hero3d/episode.config.ts src/index.ts TcpShort out/review/Hero3D/tcp-3d.mp4
import path from "node:path";
import { webpack } from "@remotion/bundler";
import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer("swangle"); // no GPU needed

const cast3d = path.resolve("src/experiments/hero3d/cast3d.tsx");

Config.overrideBundlerConfig((config) => ({
  ...config,
  plugins: [
    ...(config.plugins ?? []),
    // Only the episodes and their opener get the 3D cast; cast3d itself
    // needs the real one.
    new webpack.NormalModuleReplacementPlugin(/(story|\.)\/cast$/, (resource) => {
      if (/src[\\/](shorts[\\/]|story$)/.test(resource.context)) {
        resource.request = cast3d;
      }
    }),
  ],
}));
