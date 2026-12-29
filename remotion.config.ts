import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// The 3D hero needs WebGL. angle uses the graphics card. GitHub's machines have
// none, so there swangle draws in software (slower).
Config.setChromiumOpenGlRenderer(process.env.GITHUB_ACTIONS ? "swangle" : "angle");
