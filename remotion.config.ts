import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// The 3D hero needs WebGL. angle works on a Mac and on machines without a GPU.
Config.setChromiumOpenGlRenderer("angle");
