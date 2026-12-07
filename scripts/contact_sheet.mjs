// The mandatory pre-render check (AGENTS.md rule 1): one still per shot, tiled into out/all_shots_sheet.jpg.
// usage: node scripts/contact_sheet.mjs <CompositionId> [storyPath] [scale]
// Reads the shot table (SHOTS / TOTAL) straight out of the story file so every short gets the same sheet.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { transform } from "esbuild";

// keep the bundle on the big drive locally; use the runner temp dir on CI
const BIG = process.platform === "win32"
  ? "E:/shorts-studio/tmp/remotion-tmp"
  : `${os.tmpdir().replace(/[\\/]+$/, "")}/remotion-tmp`;
fs.mkdirSync(BIG, { recursive: true });
process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP = BIG;

const [id, storyPathArg, scale = "0.5"] = process.argv.slice(2);
if (!id) { console.error("usage: node scripts/contact_sheet.mjs <CompositionId> [storyPath] [scale]"); process.exit(1); }
const storyPath = path.resolve(storyPathArg || `src/videos/${id.toLowerCase()}/mstory.ts`);

// ---- read SHOTS + TOTAL out of the story file (esbuild TS -> CJS, eval) ----
if (!fs.existsSync(storyPath)) { console.error("story file not found:", storyPath); process.exit(1); }
const js = (await transform(fs.readFileSync(storyPath, "utf8"), { loader: "ts", format: "cjs", target: "node18" })).code;
const mod = { exports: {} };
new Function("exports", "module", js)(mod.exports, mod);
// Dryly Told templates export BEATS; the older shorts export SHOTS. Support both.
const SHOTS = mod.exports.SHOTS || (mod.exports.BEATS ?? []).map((b) => ({ id: b.id, a: b.from, b: b.to }));
const TOTAL = mod.exports.TOTAL;
if (!SHOTS || !SHOTS.length) { console.error("no SHOTS or BEATS in", storyPath); process.exit(1); }

const root = process.cwd();
const dir = path.join(root, "out", "sheet");
fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });

// ---- one still per shot: a frame inside the shot, past its first key ----
const frames = SHOTS.map((s) => {
  const pick = Math.min(s.b - 1, s.a + Math.max(2, Math.round((s.b - s.a) * 0.35)));
  return { id: s.id, a: s.a, b: s.b, f: pick };
});
// Frame 0 is the cold open. Vision QA checks it separately for a blocked/buried camera, so render it in the
// same bundle pass and copy it to out/frame0.jpg. It is never tiled into the shot sheet.
const renderFrames = [...new Set([0, ...frames.map((x) => x.f)])];
console.log("shots:", SHOTS.length, "| frames:", frames.map((x) => `${x.id}@${x.f}`).join(" "));
execFileSync(process.execPath, ["scripts/stills.mjs", id, `out/sheet/s`, renderFrames.join(","), scale], { stdio: "inherit", cwd: root });
fs.copyFileSync(path.join(dir, "s0.jpg"), path.join(root, "out", "frame0.jpg"));
console.log("wrote out/frame0.jpg");

// ---- tile: 4 x 4, each still scaled to 270x480, labelled with the shot id and its frame range ----
const W = 270, H = 480;
const ins = frames.map((x) => `${dir}/s${x.f}.jpg`);
const fontfile = process.platform === "win32" ? "C\\:/Windows/Fonts/impact.ttf" : "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf";
const parts = frames.map((x, i) => `[${i}]scale=${W}:${H},drawtext=fontfile='${fontfile}':text='S${x.id}  ${x.a}-${x.b}':x=10:y=10:fontsize=30:fontcolor=white:box=1:boxcolor=black@0.65:boxborderw=8[v${i}]`);
const cols = 4, rows = Math.ceil(frames.length / cols);
const layout = [];
for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) layout.push(`${c * W}_${r * H}`);
const chain = frames.map((_, i) => `[v${i}]`).join("");
const filter = `${parts.join(";")};${chain}xstack=inputs=${frames.length}:layout=${layout.join("|")}[s]`;
const args = ["-y"];
for (const f of ins) args.push("-i", f);
args.push("-filter_complex", filter, "-map", "[s]", "-frames:v", "1", "-update", "1", "-q:v", "2", path.join(root, "out", "all_shots_sheet.jpg"));
execFileSync("ffmpeg", args, { stdio: "inherit", cwd: root });
console.log("wrote out/all_shots_sheet.jpg", `${SHOTS.length} shots, ${W * cols}x${H * rows}`);