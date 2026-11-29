# AGENTS.md — permanent rules for every short in this project

These rules apply to every short built in `E:\my-shorts` (composition `Short1` today, and every short added
later under `src/videos/<name>/`). They override habits from the `cartoon-3d-short` skill where the two differ.

---

## 1. No local video renders — the 16-shot contact sheet is the local preview

- **Never** run a full video render locally: no `npx remotion render`, no `--frames=...` chunks, no partial
  mp4/ProRes/PNG-sequence exports. The final picture is rendered in the cloud (rule 4).
- Local rendering is limited to **one JPEG still per shot**: the exact frames the shot timeline says, plus
  diagnostic stills for frames being fixed.
- **Before any Coldframe render**, always generate and visually inspect the full contact sheet:

  ```powershell
  node scripts/stills.mjs <CompositionId> out/sheet_ <frame of every shot> 0.5
  node scripts/contact_sheet.mjs <CompositionId>   # tiles them into out/all_shots_sheet.jpg
  ```

  `out/all_shots_sheet.jpg` covers **every shot of the composition** (16 for Short1), one tile each, labelled
  with the shot id and its frame range. Look at the sheet, confirm zero blocked shots (no camera inside a wall,
  no character cut in half by the frame edge, nothing unreadable), and only then start the cloud render.
  If a shot looks blocked, fix it and re-make the sheet — do not push a render.
- A second look at the same sheet (or at fresh stills) after every fix is part of the fix, not an extra budget.
- Every local render must point TEMP and TMP at E: so the bundle never lands on C:
  (each Remotion bundle copies `public/` into the temp dir and never cleans it up):

  ```powershell
  $env:TEMP='E:\shorts-studio\tmp\remotion-tmp'; $env:TMP=$env:TEMP
  ```

  `scripts/stills.mjs` sets this itself; never call the renderer without it.
- Look checks are done on the sheet stills, never on an encoded video.

## 2. Fixed look and pipeline settings — do not change without asking

- `EffectComposer multisampling={0}` in the short's composer file (`Bridge.tsx` / `Molasses.tsx`). No MSAA.
- `lensblur.ts` stays **disabled** (nothing imports it). Depth comes from `THREE.Fog` in the world file
  (`world.ts` / `mworld.ts`) plus the painted depth cues. Do not re-add the lens pre/main passes or the grain
  effect.
- Composition is **1080x1920 at 30 fps** (final export is upscaled to 2K with `--scale 1.3333`).
- All props are **procedural three.js geometry** in the build file (`build.ts` for the bridge short,
  `mworld.ts` for Short1; `PROC` / `VEG` / `bannerProp`).
  `public/` stays empty of heavy assets: no GLB/GLTF/FBX/OBJ kits, no texture atlases, no reference frames.
  Small data files are fine.
- `loadKit()` returns an empty kit on purpose — keep it that way instead of re-adding GLTF loading.
- Keep `FrameTick` in the composer file: without it the `@react-three/postprocessing` composer misses its first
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

## 5. Captions are always burned in — Ricks Clips word-by-word from `words.json`

- Every short ships **word-by-word captions in the Ricks Clips style**: one bold uppercase line, centred, in the
  lower third (clear of the platform button zones), thick black outline, sized to read on a phone at 390 px wide.
  The word being spoken highlights (yellow); the rest of the line stays white. The highlight is the only motion —
  no bouncing spring pops, no keyword colours beyond that one accent.
- Captions are generated, never typed: `python scripts/captions.py audio/words.json out/<name>/captions.ass`
  writes an ASS karaoke track (one event per phrase, `{\k}` per word, the active word overridden to yellow).
- They are burned into the final mux after the picture and the mix are married:

  ```powershell
  ffmpeg -i final.mp4 -vf "subtitles=out/<name>/captions.ass" -c:a copy final_captions.mp4
  ```

- Nothing inside the Remotion composition draws captions or labels: the picture stays caption-free (rule 2) and
  the only text on screen is the burned caption line.

## 6. US units in every script

- Scripts, narration and on-screen numbers use **US units**: miles / mph, feet and inches, °F. A metric figure may
  appear once, in parentheses, when the source is metric ("25 ft (8 m)").
- The physics in `SCRIPT.md` keeps its SI working values (σ = p·r/t needs metres and pascals), but the *spoken*
  script and the facts table lead with US units — the narrator never says "kilometres".

## 7. Audio is procedural Python with a 0.5 s fade-out tail

- The sound pipeline is pure Python (`templates/audio/`: timeline.py, sfx.py, sfx_gen.py, music.py,
  instruments.py, dsp.py, mix.py): an event table → synthesized SFX plus an original score ducked under the
  voice. No stock sample libraries in the mix.
- `audio/mix.wav` **always ends with a 0.5 s fade-out to silence** so the tail never clicks (music, SFX and voice
  together), applied as the last step of the mix:

  ```powershell
  afade=t=out:st=<duration - 0.5>:d=0.5
  ```

- Standard mix stays: music +3 dB, SFX -6 dB, voice unchanged, 48 kHz, master ≈ -15 LUFS / true peak ≤ -1.5 dBTP.

---

## Order of work (unchanged, restated so the rules are not read out of context)

1. `SCRIPT.md` — facts + source at the top, in US units (rule 6).
2. `make_voice.py` → `audio/voice.wav` + `audio/words.json` (rule 3).
3. Copy `templates/bridge/` → `src/videos/<name>/`, write `story.ts` shot plan, register the composition.
4. World / characters / post, checked on the 16-shot contact sheet `out/all_shots_sheet.jpg` (rules 1-2).
5. Sound pipeline → `audio/mix.wav` (procedural Python, 0.5 s fade-out, rule 7).
6. Inspect the contact sheet → push → cloud render → local mux → 0.5 s tail on the mix → burn Ricks Clips
   captions → QA on the captioned final (rules 4, 5, 7).
