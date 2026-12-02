# AGENTS.md — Dryly Told permanent rules

Every short in `E:\my-shorts` is an episode of **Dryly Told**: a true, US-interesting story told in a flat,
hand-inked editorial style, with one deadpan mascot reacting to the facts. These rules apply to every composition
under `src/videos/<name>/`, every script, every voice take, every render and every upload. They override the
generic `faceless-shorts` and `cartoon-3d-short` skill instructions wherever the two disagree.

Read this file and `DRYLY_TOLD_STYLE.md` before planning a shot. If a rule here conflicts with a habit from another
skill, this file wins.

> **Cloud-agent hard rule (NVIDIA endpoint):** never call `Read` on a `.jpg` or `.png`. The provider's
> content-safety screening rejects image inputs and the autopilot run dies. Treat every image path
> (`assets/*.jpg`, `out/all_shots_sheet.jpg`, stills) as a filename only. Verify visuals with
> `python scripts/sheet_qa.py out/all_shots_sheet.jpg --beats <N>` and `./node_modules/.bin/tsc --noEmit`.
> Never generate `diagnostic_*.jpg` frames.

---

## 0. The brand in one paragraph

Cream paper, plum ink, editorial red, muted teal, mustard gold. A navy-cap, half-lidded mascot watches the story
from the corner like a bored fact-checker. Evidence is pinned, mapped, circled and stamped. The narration is dry,
specific and unhurried; the jokes are the real facts. No hype, no shouting, no glossy 3D, no AI-generated imagery.
A short is **50–58 seconds**, vertical 1080×1920 at 30 fps, US units, one narrator, one caption line.

---

## 1. Core visual identity — 85% of every short

This is the default look. It must match `assets/STYLE_BOARD.jpg` and `DRYLY_TOLD_STYLE.md` (path reference only;
the cloud agent never `Read`s the image).

| Role | Hex | Use |
|---|---|---|
| Warm cream paper | `#F5EFE6` | background, paper cards, polaroid borders |
| Dark plum ink | `#241726` | all linework, body text, mascot outline |
| Editorial red | `#D94E41` | pins, route arrows, stamps, the one alarm accent |
| Muted teal | `#2E6F73` | secondary arrows, map water, factual labels |
| Mustard gold | `#E8A838` | the caption keyword, highlighter marks, small seals |
| Cork / manila (support) | `#C9A46A` / `#E8D8B8` | evidence board, folders, secondary paper |

- **Paper:** flat warm cream with a subtle 3–5% paper grain and a faint fibre texture. No vignette, no gradient
  wash, no glossy lighting. Paper edges are slightly irregular, never perfect app cards.
- **Ink:** dark plum, hand-inked, variable width (thick outside, thin inside), rounded caps. Never pure black.
  Hatching and cross-hatching carry shadow; no soft airbrush shading.
- **Layout is editorial:** poster margins, thin rules, crosshair registration marks, small caps labels
  (“EDITORIAL LABELING”, “EVIDENCE”, “CASE FILE”), taped corners, torn edges, rubber stamps.
- **Recurring props:** polaroid photos with a white border and hand-written caption, red push-pins, corkboard,
  manila folders, index cards, dashed map routes, red string, circled dates, “TRUE” / “VERIFIED” stamps,
  coffee mug, brass ruler, folded newspaper.
- **Every video includes our mascot** (`assets/mascot.jpg`), drawn as crisp 2D SVG/Canvas:
  cream bean-shaped head, navy flat cap with a short brim, heavy-lidded deadpan eyes, tiny flat mouth,
  navy collar and shoulders. It must **react** to the story in at least five beats (see §1.3). Never redesign it,
  never replace it with a stock character, never let it sit still like a logo.
- **Motion is dry:** card slides, paper turns, pin drops, stamp presses, route draws, polaroid develops,
  one-pixel-ish jitter on impacts. No springy overshoot, no floaty easing, no camera shake storms.

### 1.1 Forbidden in the 2D look

No AI-generated images or video, no stock photography, no glossy 3D characters, no neon, no cyberpunk, no
lens flares, no bloom, no drop-shadow app cards, no rounded-rectangle “YouTube” furniture, no emoji, no
gradients as decoration, no unreadable 6 px labels, no duplicated caption layers.

### 1.2 Typography

- Headlines and labels: a heavy grotesque sans (Inter Black / Archivo Black class), uppercase, tight tracking.
- Editorial small print: a sturdy slab or mono (FreeMonoBold / Caladea Bold class), uppercase, generous tracking.
- Hand-written notes: a marker-like face or a hand-drawn path; never Comic Sans.
- Body copy on paper: plum ink, left aligned, never centred paragraphs.
- Captions are the only text allowed in the lower third during dialogue; keep other labels above y = 1250.

### 1.3 The mascot contract

- Source of truth: `assets/mascot.jpg` for a human, `src/components/DrylyMascot.tsx` for the cloud agent.
  Exact 2D vector redraw only; never `Read` the image file.
- Appears in **every** video, in at least five beats, reacting to the line being spoken:
  `deadpan` (default), `skeptical` (one brow, side-eye), `alarmed` (wide eyes, small O mouth),
  `explaining` (cap tilt, one hand up), `sipping` (mug), `smug` (tiny smirk), `exhausted` (flat stare, slow blink).
- Reactions land 0–3 frames **before** the word that motivates them.
- It may hold evidence (polaroid, pin, stamp, mug) but never covers the caption line or the key evidence.
- Head height stays roughly 22–32% of frame height when it is in a corner; in a reaction close-up it may fill
  55–70% of the frame. Feet/shoulders may be cropped, the face never is.
- A slow blink every 4–6 seconds in held shots. No lip-sync; the mouth is a line, not a talking mouth.

---

## 2. Selective 3D — 15% of every short, and only where it earns its place

3D is an **evidence visual**, not a second art style. Use it only when the story involves geography, terrain,
a building, or an earth/building cross-section. A 50–58 s short gets **one 6–9 s 3D beat** (occasionally two
4 s beats); the rest stays 2D.

Sanctioned beats (names are fixed vocabulary, use them in the shot plan):

1. **Low-Poly Atlas** — a map plate with extruded low-poly terrain, printed contour lines, a dashed red route,
   pins and small labels. Tinted to the Dryly Told palette and finished with paper grain.
2. **Iso Cutaway** — a fixed isometric cutaway of a building, dam, tunnel, ship or tank, with the inside
   visible and labelled like an engineering plate.
3. **Deep Layers** — a stacked cross-section of ground/rock/water/strata that lifts apart in layers to show
   what is underneath.

Camera law for all three:

- **Locked or orthographic only.** One fixed isometric angle (20–35° elevation) or a slow dolly of less than
  2% of the frame. No orbit, no fly-through, no free-roaming town, no first-person move.
- Never let the camera enter geometry; no wall clipping, no near-plane cuts, no perspective interiors.
- Flat/lambert shading, ink edge lines, no glossy PBR, no reflections, no environment maps, no bloom,
  no depth-of-field. The palette and paper grain must match the 2D scenes.
- 3D never contains people or the mascot. Labels are 2D overlays, pinned in the same editorial style.
- Every 3D beat ends by returning to a 2D card (paper wipe, pin-down, or match cut), never by drifting away.

If a story has no geography/terrain/cross-section, **use zero 3D**. Do not invent a 3D beat to hit a quota.

---

## 3. Story rules

- **True, checkable, US-interesting.** One surprising event, decision, engineering failure, law, heist,
  weather event, or everyday object with a strange history. The fact must be visual.
- **Never repeat a topic.** Check `src/videos/topics.json` and every `src/videos/*` folder before choosing.
  Add the new topic to `topics.json` in the same commit.
- **Facts first.** `SCRIPT.md` opens with a facts table and at least one reliable source URL per key claim.
  If a number cannot be sourced, cut it.
- **Shape (beats):** tension/stakes hook (one line, never the resolution) → place/time/scale → three escalating
  specifics → the turn or failure → the receipt (who documented it) → one dry callback. 8–12 beats.
- **Hook law:** sentence 1 opens a question (danger, absurdity, money, humiliation, a deadline, an impossible
  problem). It never summarises the twist or the outcome. The middle beats explain the mechanism; the last line
  is a dry callback, not a recap.
- **Length:** 50–58 s. At the channel voice (~2.65 words/s) that is **130–155 spoken words**. Run
  `python make_voice.py SCRIPT.md --dry-run` before synthesising; trim words, never speed up the narrator.
- **US units, always.** Miles, miles per hour, feet and inches, °F, gallons, tons, dollars. A metric figure may
  appear once in parentheses only when the source is metric. The narrator never says “kilometres”.
- **Tone:** deadpan, specific, no adjectives doing the facts' job. No “you won't believe”, no “insane”,
  no rhetorical questions stacked for retention. One dry understatement per script is enough.
- **Original writing only.** Never copy another creator's script, shots or frames. Never name a studied channel.

---

## 4. Voice — one narrator, cloned in the cloud, dynamic locally

One permanent narrator for every episode. See `make_voice.py`.

- **Reference:** `assets/kokoro_ref.wav`, a clean 10 s take of
  `0.55 * am_michael + 0.30 * am_fenrir + 0.15 * af_heart` at speed `0.96`.
  Regenerate only with `python scripts/make_kokoro_ref.py`.
- **Cloud (preferred):** when `chatterbox-tts` is installed, clone `assets/kokoro_ref.wav` with
  `exaggeration=0.55, cfg_weight=0.45`. This is what gives the read emotion without turning it into a
  cartoon announcer.
- **Local fallback:** the same Kokoro blend with **dynamic per-sentence speed** (0.92 for punchlines/beats,
  0.94 for short lines, 0.99 for long explanations, 0.96 default). Never one flat tempo.
- **Pauses:** 0.15 s lead-in, 0.22 s between normal sentences, 0.35 s before a twist/punchline/callback.
- **Polish:** the raw take always gets the ffmpeg warmth pass at 48 kHz:
  `highpass=f=85, equalizer=f=220:width_type=o:width=1:g=2, acompressor=threshold=-18dB:ratio=3:attack=5:release=80, loudnorm=I=-16:TP=-1.5:LRA=11, aresample=48000:resampler=soxr`.
  `audio/voice.wav` is mono 24-bit 48 kHz.
- **Word timings:** `audio/words.json` from `faster-whisper` (`small.en`), force-aligned to the exact spoken
  text. Every caption, mascot reaction and SFX cue is timed to these words. Re-run voice + timings after any
  script edit. Do not hand-type timings when the generator can produce them.
- Never switch voice, cloning settings or speed per video.

---

## 5. Audio — procedural Python, no stock libraries

- Pipeline lives in `templates/audio/` (numpy + soundfile, no sample packs). It builds an event table, synthesises
  the score and SFX, ducks the bed under `words.json`, and writes `audio/mix.wav`.
- Sound world: dry felt piano / marimba / pizzicato, paper rustle, pin taps, stamp thuds, typewriter ticks,
  low room tone, one restrained rising tone at the turn. No EDM drops, no orchestral swells, no meme sounds.
- Levels: music about +3 dB over the standard bed, SFX −6 dB, voice unchanged; 48 kHz, master ≈ −15 LUFS,
  true peak ≤ −1.5 dBTP.
- **The mix always ends with a 0.5 s fade to silence**, applied as the last step:
  `afade=t=out:st=<duration - 0.5>:d=0.5`. No clicks, no chopped music tail.

---

## 6. Captions — one layer, generated from `words.json`

- **Single layer only.** One bold uppercase sans-serif line, centred in the lower third (clear of platform UI),
  white text with a thick plum outline, and exactly one keyword per phrase in mustard gold `#E8A838`.
- Generated from `audio/words.json`; never typed by hand, never doubled (no ASS burn plus a Remotion caption,
  no shadow copy, no second language line).
- 2–4 words per caption chunk, synced word-by-word to the voice. The highlight is the only motion.
- The composition itself draws **no captions and no lower-third text**. Captions are burned once into the final
  mux with `scripts/captions.py` → ASS → ffmpeg `subtitles=`.
- Readable at 390 px wide; minimum cap height ≈ 58 px at 1080×1920; line never wider than 88% of the frame.

---

## 7. QA — gate the sheet, never read pixels

- **Cloud-agent rule:** never call `Read` on a `.jpg` or `.png` — not the style board, not the mascot reference,
  not `out/all_shots_sheet.jpg`, not a still. NVIDIA rejects image inputs with content-safety screening and the
  run crashes. Do not generate `diagnostic_*.jpg` frames.
- Keep TEMP/TMP on `E:` so Remotion bundles never fill `C:`:
  `$env:TEMP='E:\shorts-studio\tmp\remotion-tmp'; $env:TMP=$env:TEMP`.
- Before any cloud render, produce `out/all_shots_sheet.jpg` (one middle frame per beat, labelled with beat id
  and frame range) and verify it programmatically:

  ```bash
  node scripts/contact_sheet.mjs <CompositionId> src/videos/<slug>/beats.ts 0.5
  python scripts/sheet_qa.py out/all_shots_sheet.jpg --beats <N>
  ./node_modules/.bin/tsc --noEmit
  ```

  `sheet_qa.py` checks the tile count, brightness/contrast spread, colour drift and writes `out/sheet_qa.json`.
  A failing gate is a red render: fix the composition and rerun both checks. Do not add extra stills to
  “check” a tile.
- A human may open `out/all_shots_sheet.jpg` locally; the cloud agent must not.
- QA the captioned final (`final_captions.mp4`), not the cloud download and not stills:
  frame count, duration, resolution, audio stream, loudness/peak, caption sync, last-frame silence.

---

## 8. Render and publish

1. Render the picture in the cloud with Coldframe at 20 chunks:
   `npx github:Razee4315/coldframe render <CompositionId> --chunks 20`
2. Mux the cloud video with `audio/mix.wav` without re-encoding the picture:
   `ffmpeg -i <cloud>.mp4 -i audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k final.mp4`
3. Burn captions once:
   `ffmpeg -i final.mp4 -vf "subtitles=out/<name>/captions.ass" -c:a copy final_captions.mp4`
4. Publish the finished MP4 to a GitHub Release; the release asset URL is the direct download link.
5. POST `{"video_url", "title", "description"}` to `MAKE_WEBHOOK_URL`.

Never commit rendered MP4s, `out/`, `audio/*.wav` (except the 10 s reference), or secrets.

---

## 9. Daily autopilot

`.github/workflows/auto_short.yml` runs at **09:00 IST** (`30 3 * * *`) and on demand:

- picks a fresh true US story with `opencode run` and the NVIDIA endpoint (`NVIDIA_API_KEY`),
- generates `SCRIPT.md`, `audio/voice.wav`, `audio/words.json`, `audio/mix.wav` and a new composition,
- gates `out/all_shots_sheet.jpg` with `sheet_qa.py` + `tsc --noEmit`, commits and pushes,
- renders through Coldframe (`--chunks 20`), muxes audio, burns captions,
- publishes a GitHub Release and POSTs the JSON to `MAKE_WEBHOOK_URL`.

The workflow must never reuse a topic in `src/videos/topics.json`, must fail loudly if the sheet is missing, and
must stop before publishing if QA fails. Manual test: **Actions → auto short → Run workflow**.

---

## Order of work

1. Topic + facts + sources → `SCRIPT.md` (US units).
2. `python make_voice.py SCRIPT.md` → `audio/voice.wav` + `audio/words.json` (cloud clone or dynamic Kokoro).
3. Copy the current template into `src/videos/<name>/`, write the beat plan, register the composition in `src/Root.tsx`.
4. Build the 2D editorial world + mascot reactions; add the single 3D evidence beat if the story needs it.
5. `python templates/audio/mix.py` → `audio/mix.wav` with the 0.5 s fade-out.
6. Generate the sheet → run `sheet_qa.py` + `./node_modules/.bin/tsc --noEmit` → fix → commit/push →
   Coldframe 20 → mux → captions → QA.
7. Release + webhook.
