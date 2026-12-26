import { existsSync } from "node:fs";
import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setCodec("h264");
Config.setCrf(18);
Config.setPixelFormat("yuv420p");
Config.setColorSpace("bt709"); // The colour format that YouTube, TikTok and phones expect.
Config.setOverwriteOutput(true);

// Draws the 3D on the processor, so it works on computers without a graphics card.
if (process.platform === "linux") {
  Config.setChromiumOpenGlRenderer("swangle");
}

// Uses the browser that is already on the cloud computer. Anywhere else, Remotion downloads its own.
const cloudBrowser = "/opt/pw-browsers/chromium_headless_shell";
if (existsSync(cloudBrowser)) {
  Config.setBrowserExecutable(cloudBrowser);
}
