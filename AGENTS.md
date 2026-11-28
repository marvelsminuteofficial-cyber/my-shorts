# AGENTS.md — permanent rules for every short in this project

These rules apply to every short built in `E:\my-shorts` (composition `Short1` today, and every short added
later under `src/videos/<name>/`). They override habits from the `cartoon-3d-short` skill where the two differ.

---

## 1. No local video renders — preview stills only (max 5)

- **Never** run a full video render locally: no `npx remotion render`, no `--frames=...` chunks, no partial
  mp4/ProRes/PNG-sequence exports. The final picture is rendered in the cloud (rule 4).
- Local rendering is limited to **at most 5 preview stills per change**, via
  `npx remotion still src/index.ts <CompositionId> out/<name>.png --frame=<f> --scale=0.5`.
- Every local render must point TEMP and TMP at E: so the bundle never lands on C:
  (each Remotion bundle copies `public/` into the temp dir and never cleans it up):

  ```powershell
  $env:TEMP='E:\shorts-studio\tmp\remotion-tmp'; $env:TMP=$env:TEMP
  ```

- `node scripts/bridge-stills.mjs` counts as local rendering too: same 5-still budget, same TEMP/TMP rule.
- Look checks are done on those stills (plus side-by-side sheets), never on an encoded video.

## 2. Fixed look and pipeline settings — do not change without asking

- `EffectComposer multisampling={0}` in `src/videos/<name>/Bridge.tsx`. No MSAA.
- `lensblur.ts` stays **disabled** (nothing imports it). Depth comes from `THREE.Fog` in `world.ts` plus the
  painted depth cues. Do not re-add the lens pre/main passes or the grain effect.
- Composition is **1080x1920 at 30 fps** (final export is upscaled to 2K with `--scale 1.3333`).
- All props are **procedural three.js geometry** in `build.ts` (`PROC` / `VEG` / `bannerProp`).
  `public/` stays empty of heavy assets: no GLB/GLTF/FBX/OBJ kits, no texture atlases, no reference frames.
  Small data files are fine.
- `loadKit()` returns an empty kit on purpose — keep it that way instead of re-adding GLTF loading.
- Keep `FrameTick` in `Bridge.tsx`: without it the `@react-three/postprocessing` composer misses its first
  frame and every fresh render comes out blank.

## 3. Voice is always the channel narrator (Kokoro-82M blend + faster-whisper)

One permanent narrator for every short. Do not switch voice, speed or processing per video.

- **Voice blend:** `0.55 * am_michael + 0.30 * am_fenrir + 0.15 * af_heart`, `speed=0.96`.
  Rich, natural storytelling pacing; the three tensors are mixed before synthesis (not three separate takes).
- **Natural pauses:** 0.15 s of silence at the very start (never clip the first syllable), then sentence-by-sentence
  synthesis with **0.22 s** between normal sentences and **0.35 s** before a punchline, a "Luckily /
  Unfortunately" twist, or the final callback line (`make_voice.py` decides via `BEAT_OPENER` / `PUNCHLINE`).
- **Pronunciation guard:** `normalise()` in `make_voice.py` expands 4-digit years into spoken words
  (`1919` -> "nineteen nineteen", `1907` -> "nineteen oh seven") and replaces TTS trap words
  (`halving` -> "cutting in half", `auditor` -> "investigator", `unluckily` -> "unfortunately").
  Avoid writing the trap words in `SCRIPT.md` in the first place; the guard is the safety net.
- **Studio polish:** the raw Kokoro take always goes through the ffmpeg warmth pass at **48 kHz**:
  `highpass=f=85, equalizer=f=220:width_type=o:width=1:g=2, acompressor=threshold=-18dB:ratio=3:attack=5:release=80,
  loudnorm=I=-16:TP=-1.5:LRA=11, aresample=48000:resampler=soxr`.
  `voice.wav` is mono 24-bit 48 kHz; downstream (`mix.py`) reads it as-is.
- Narration and word timings are generated, never recorded by hand: `voice.wav` + `words.json` (per-word
  start/end) from `make_voice.py`. faster-whisper produces the timings, then they are hand-fixed.
- Everything on the picture side is timed to `words.json`, so `make_voice.py` runs **before** the shot plan is
  locked, and any later script change means re-running voice + word timings.
- **Length budget changed with the slower voice:** this blend speaks ~2.65 words/s, so a 55-70 s short is about
  **150-180 spoken words** (not the 250 that a fast voice allowed). Check with `--dry-run` before synthesising.
- Outputs live in `audio/` (`voice.wav`, `words.json`, then `mix.wav` from the sound pipeline).

## 4. Final render is cloud, mux is local

- Render the picture in the cloud:

  ```powershell
  npx github:Razee4315/coldframe render <CompositionId> --chunks 20
  ```

- Then mux the cloud video with the local mix — never re-encode the picture:

  ```powershell
  ffmpeg -i <cloud-video>.mp4 -i audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k final.mp4
  ```

- Remotion writes a silent audio track, so `-map 0:v:0 -map 1:a:0` is mandatory.
- QA runs on `final.mp4` (`python scripts/short_qa.py final.mp4 out/<name>/qa shots.json`), not on the cloud
  download and not on stills.

---

## Order of work (unchanged, restated so the rules are not read out of context)

1. `SCRIPT.md` — facts + source at the top.
2. `make_voice.py` → `audio/voice.wav` + `audio/words.json` (rule 3).
3. Copy `templates/bridge/` → `src/videos/<name>/`, write `story.ts` shot plan, register the composition.
4. World / characters / post, checked with ≤ 5 stills (rules 1-2).
5. Sound pipeline → `audio/mix.wav`.
6. Cloud render + local mux + QA (rule 4).
