// Local preview stills for every short in this project (AGENTS.md rule 5).
// usage: node scripts/stills.mjs <CompositionId> <outPrefix> <frame,frame,...> [scale]
// Bundles once and renders each frame as a JPEG at --scale (0.5 = 540x960 for 1080x1920).
// TEMP/TMP always point at E:shorts-studio/tmp so the ~1.3 GB bundle never lands on C:.
import fs from "node:fs";
import os from "node:os";
// Locally keep the big bundle off C:; on CI/Linux use the runner's temp dir.
const BIG = process.platform === "win32"
  ? "E:/shorts-studio/tmp/remotion-tmp"
  : `${os.tmpdir().replace(/[\\/]+$/, "")}/remotion-tmp`;
fs.mkdirSync(BIG, { recursive: true });
process.env.TEMP = process.env.TMP = BIG;
process.env.REMOTION_TMP = BIG;
if (!process.env.REMOTION_IGNORE_MISSING_GL) process.env.REMOTION_IGNORE_MISSING_GL = "1";

import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";

const chrome = process.platform === "win32" ? "C:/Program Files/Google/Chrome/Application/chrome.exe" : undefined;
// ANGLE on the local GPU; the headless runner uses Remotion's default (software GL).
const chromiumOptions = process.platform === "win32" ? { gl: "angle" } : {};
const [id, prefix, frames, scale = "0.5"] = process.argv.slice(2);
if (!id || !prefix || !frames) {
  console.error("usage: node scripts/stills.mjs <CompositionId> <outPrefix> <frame,frame,...> [scale]");
  process.exit(1);
}
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id, chromiumOptions });
const onBrowserLog = (l) => { if (l.type === "error") console.log(`[${l.type}]`, l.text.slice(0, 300)); };
for (const f of frames.split(",").map(Number)) {
  const t0 = Date.now();
  await renderStill({ composition, serveUrl, frame: f, output: `${prefix}${f}.jpg`, imageFormat: "jpeg", jpegQuality: 92, scale: Number(scale),
    browserExecutable: chrome, chromiumOptions, timeoutInMilliseconds: 180000, onBrowserLog });
  console.log("still", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}