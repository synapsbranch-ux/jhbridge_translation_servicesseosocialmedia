import { Config } from "@remotion/cli/config";
import { existsSync } from "node:fs";
import path from "node:path";

// Render configuration for JHBRIDGE motion-graphic videos.
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setConcurrency(null); // auto-detect based on available CPU cores

// In sandboxed/allowlisted environments Remotion cannot auto-download its
// Chrome Headless Shell. If a local Chrome-for-Testing binary has been placed
// in ./.chrome, use it so `npm run render` works without extra flags. On any
// other machine this is skipped and Remotion falls back to its own download.
const localChrome = path.join(
  process.cwd(),
  ".chrome",
  "chrome-headless-shell-linux64",
  "chrome-headless-shell",
);
if (existsSync(localChrome)) {
  Config.setBrowserExecutable(localChrome);
}
