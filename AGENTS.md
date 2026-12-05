# AGENTS.md — Dryly Told permanent rules

Every short in `E:\my-shorts` is an episode of **Dryly Told**: a true, US-interesting story told as a dark
studio documentary in Remotion + Three.js. These rules apply to every composition under `src/videos/<name>/`,
every script, every voice take, every render and every upload. They override the generic `faceless-shorts`,
`motion-direction` and `cartoon-3d-short` skill instructions wherever the two disagree.

Read this file and `DRYLY_TOLD_STYLE.md` before planning a shot. If a rule here conflicts with a habit from
another skill, this file wins.

> **Cloud-agent hard rule (NVIDIA endpoint):** never call `Read` on a `.jpg` or `.png`. The provider's
> content-safety screening rejects image inputs and the autopilot run dies. Treat every image path
> (`assets/*.jpg`, `out/all_shots_sheet.jpg`, stills) as a filename only. Verify visuals with
> `python scripts/sheet_qa.py out/all_shots_sheet.jpg --beats <N>` and `./node_modules/.bin/tsc --noEmit`.
> Never generate `diagnostic_*.jpg` frames.

---

## 0. The brand in one paragraph

Deep space navy, glowing cyan data, warm amber routes, alert coral failures. Every episode is a **bespoke
miniature of its own subject**: the actual pipes, crawlspaces, switch panels, roofs, vehicles, terrain or rooms,
built from scratch in Three.js, with a camera that pushes, orbits, dives and shakes. Nothing is a generic
stand-in — no borrowed template scenes, no stock gears, no dollhouse. The narration is dry, specific and
unhurried; the jokes are the real facts. No hype, no shouting, no AI-generated imagery, no static index cards.
A short is **50–58 seconds**, vertical 1080×1920 at 30 fps, US units, one narrator, one caption layer.

---

## 1. Core visual identity

| Role | Hex | Use |
|---|---|---|
| Deep space navy | `#070B14` | every background, fog, negative space |
| Raised panel | `#0B1424` | plinths, panels, scrims |
| Glowing cyan | `#38BDF8` | data, edges, water, atmosphere, secondary highlights |
| Warm amber | `#F59E0B` | routes, pins, mechanism highlight, active caption word |
| Alert coral | `#EF4444` | heat, failure, danger, the one alarm |
| Studio white | `#F8FAFC` | headlines, chips, captions |
| Muted blue-grey | `#94A7C4` | body copy, kickers, labels |

- **One base for every scene.** `#070B14` is the floor of the film. Bespoke scenes are lenses on the same
  studio, never separate videos.
- **Cyan = structure. Amber = motion. Coral = failure.** Coral is rationed to one real event per beat.
- **Type:** Inter Black uppercase headlines (60–90 px), mono kickers/chips (19–23 px), muted supporting line
  (31 px), white captions (burned later). One accent word per headline.
- **Chrome:** thin cyan frame, corner ticks, a left measurement rail, footer with `DRYLY TOLD` and the scene id.
- **No cream paper, plum ink, cork, manila, mustard gold, mascot, or paper textures.** They are retired.
- **No pure black, no glossy PBR, no reflections, no environment maps, no bloom pass, no heavy lens blur.**

### 1.1 Bespoke scenes only — the template is not a scene library

**Hard ban.** Never import, copy or adapt `src/videos/dryly-template/scenes/*` (`GlobeScene`, `LayersScene`,
`BlueprintScene`, `CutawayScene`), `plates.tsx`, or any pre-built scene from another episode. Do not
`cp -r src/videos/dryly-template src/videos/<slug>`. Do not reuse generic gears, pistons, dollhouses, globes or
drill rigs as visual stand-ins. The template may be read only for the palette constants, font loading, the
`BEATS` manifest shape and the QA plumbing — never for geometry or shot code.

Every episode builds its own scene components inside `src/videos/<slug>/scenes/`, from scratch, for that
story's actual subject. The scene vocabulary comes from the facts:

- a gas-line story → the real pipe run, valve, crawlspace, rising gas cloud, sparking switch, and the roof and
  walls failing in slow motion;
- a heist → the actual vault door, hinge, drill, guard route and getaway car;
- a flood → the real levee cross-section, gates, water volume and the town block it takes;
- a mystery → the actual room, radio, flight path or instrument that recorded the anomaly.

If a beat cannot show the real mechanism, build the closest physical model of it. A generic blueprint or
dollhouse is a failed beat.

### 1.2 Cinematic camera law — no gentle pans, no static angles

Every beat is directed like a trailer shot, not a slide. Each beat MUST use at least one dramatic 3D camera
move, and most beats should combine two:

- **Snap push-in:** FOV or dolly slams toward the subject in 8–14 frames, then settles with a tiny overshoot.
- **Sweeping orbital arc:** at least 90–180° around the subject, with the horizon tilting.
- **Low-angle hero tilt:** camera drops below the subject and looks up, so it towers.
- **Pull-back reveal:** start tight on a detail, then retreat to expose the scale of the failure.
- **Crash zoom / whip pan:** for a cut, or for a number that lands.

**Impact choreography:** every explosion, collision, burst or collapse gets a decaying camera shake:
`shakeX = sin(t * 90) * amp`, `shakeY = cos(t * 77) * amp`, with `amp` falling to zero over 10–16 frames,
plus a 2–4 frame exposure flash. Camera shake is mandatory on impacts and optional elsewhere. Never a gentle
sine pan, never a locked-off plate, never a linear robot move.

**Light and air:** Three.js rim lighting on every hero object (a strong cyan/amber back light plus a low fill)
so silhouettes read against `#070B14`; `THREE.Fog` for depth; at least one dynamic particle system per beat
(sparks, dust, water, smoke, debris) tied to the story. `multisampling={2}`. No heavy `lensblur`, no bloom pass.

**Overlay safe line:** all Blueprint/telemetry/HUD callouts and evidence chips must finish **above `y=1240`** or
be omitted. The band `y≈1240–1400` is reserved for burned captions; the footer sits below it. Never let a
callout or chip touch the caption band.

- **Continuous secondary animation in every beat.** The mechanism, particles, debris, water or crowd must keep
  moving. If only the camera moves, the beat is unfinished.
- **A visual event every 2.5–3.5 s**, even inside a 5.5 s beat: a new break, a new layer, a new spark burst, a
  light change.
- **Transitions:** a 16-frame crossfade between scenes plus a skewed accent light wipe. The shared base and the
  wipe are what make every bespoke scene feel like one documentary.
- **No 3D text.** Labels and headlines are DOM/SVG overlays in the shared type system.
- Never clip the camera into geometry; never let type sit on a busy area without a scrim.

---

## 2. Story rules

- **True, checkable, US-interesting.** One surprising event, decision, engineering failure, law, heist,
  weather event, or everyday object with a strange history. The fact must be visual.
- **Never repeat a topic.** Check `src/videos/topics.json` and every `src/videos/*` folder before choosing.
  Add the new topic to `topics.json` in the same commit.
- **Ad-safe topics only.** Never pick a mass-casualty school tragedy, a shooting, a terrorist attack, or a story
  built on dead children — those trigger YouTube Limited Ads and poison the channel. Prefer wild non-fatal
  engineering fails, daring heists, bizarre disasters, weird true mysteries, record attempts, animal escapes and
  infrastructure near-misses. If danger is the point, keep the harm non-fatal and show the mechanism and the
  aftermath, never bodies, funerals or grieving families.
- **Facts first.** `SCRIPT.md` opens with a facts table and at least one reliable source URL per key claim.
  If a number cannot be sourced, cut it.
- **Shape (beats):** tension/stakes hook (one line, never the resolution) → place/time/scale → three escalating
  specifics → the turn or failure → the receipt (who documented it) → one dry callback. 8–12 beats.
- **Hook law:** sentence 1 opens a question (danger, absurdity, money, humiliation, a deadline, an impossible
  problem). It never summarises the twist or the outcome. The middle beats explain the mechanism; the last line
  is a dry callback, not a recap.
- **Fifth-grade English.** Short sentences, concrete nouns, no textbook jargon. If a ten-year-old would not
  follow the line, rewrite it.
- **Length:** 50–58 s. At the channel voice (~2.65 words/s) that is **130–155 spoken words**. Run
  `python make_voice.py SCRIPT.md --dry-run` before synthesising; trim words, never speed up the narrator.
- **US units, always.** Miles, miles per hour, feet and inches, °F, gallons, tons, dollars. A metric figure may
  appear once in parentheses only when the source is metric. The narrator never says “kilometres”.
- **Tone:** deadpan, specific, no adjectives doing the facts' job. No “you won't believe”, no “insane”,
  no rhetorical questions stacked for retention. One dry understatement per script is enough.
- **Original writing only.** Never copy another creator's script, shots or frames. Never name a studied channel.

---

## 3. Voice — one narrator, cloned in the cloud, dynamic locally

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
  text. Every caption and SFX cue is timed to these words. Re-run voice + timings after any script edit.
  Do not hand-type timings when the generator can produce them.
- Never switch voice, cloning settings or speed per video.

---

## 4. Audio — procedural Python, no stock libraries

- Pipeline lives in `templates/audio/` (numpy + soundfile, no sample packs). It builds an event table,
  synthesises the score and SFX, ducks the bed under `words.json`, and writes `audio/mix.wav`.
- Sound world: restrained synth pulse, low strings, felt piano, soft ticks, servo whirs, relay clicks, room
  tone, one low hit at the turn. No EDM drops, no orchestral swells, no meme sounds.
- Levels: music about +3 dB over the standard bed, SFX −6 dB, voice unchanged; 48 kHz, master ≈ −15 LUFS,
  true peak ≤ −1.5 dBTP.
- **The mix always ends with a 0.5 s fade to silence**, applied as the last step:
  `afade=t=out:st=<duration - 0.5>:d=0.5`. No clicks, no chopped music tail.

---

## 5. Captions — one layer, generated from `words.json`

- **Single layer only.** One bold uppercase sans-serif line, centred in the lower third, white text with a
  thick `#070B14` outline and a subtle shadow.
- **2–3 words per cue, ≤ 18 characters.** Exactly one active word: glowing amber `#F59E0B` by default, cyan
  `#38BDF8` for numbers and sentence-final words.
- **56 px**, `MarginL 75`, `MarginR 75`, `MarginV 620` on 1080×1920.
- **Every cue is clamped:** `end = min(word_end, next_word_start - 0.03)`. Cues never overlap.
- Generated from `audio/words.json`; never typed by hand, never doubled (no ASS burn plus a Remotion caption,
  no shadow copy, no second language line).
- The composition itself draws **no captions and no lower-third dialogue**. Captions are burned once into the
  final mux with `scripts/captions.py` → ASS → ffmpeg `subtitles=`.
- **The caption band is reserved.** `y≈1240–1400` belongs to burned captions only. Telemetry, blueprint
  callouts, evidence chips and HUD labels must finish above `y=1240` or be omitted.
- Readable at 390 px wide; line never wider than 88% of the frame.

---

## 6. QA — gate the sheet, never read pixels

- **Cloud-agent rule:** never call `Read` on a `.jpg` or `.png` — not the style board, not
  `out/all_shots_sheet.jpg`, not a still. NVIDIA rejects image inputs with content-safety screening and the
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

## 7. Render and publish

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

## 8. Daily autopilot

`.github/workflows/auto_short.yml` runs at **09:00 IST** (`30 3 * * *`) and on demand:

- picks a fresh true US story with `opencode run` and the NVIDIA endpoint (`NVIDIA_API_KEY`),
- uses **`nvidia/z-ai/glm-5.3-flash`** at `reasoningEffort: high`, 2 attempts, 120-minute attempt timeout,
- generates `SCRIPT.md`, `audio/voice.wav`, `audio/words.json`, `audio/mix.wav` and a new composition with
  bespoke story-specific scenes (never template imports or generic stand-ins),
- gates `out/all_shots_sheet.jpg` with `sheet_qa.py` + `tsc --noEmit`, commits and pushes,
- renders through Coldframe (`--chunks 20`), muxes audio, burns captions,
- publishes a GitHub Release and POSTs the JSON to `MAKE_WEBHOOK_URL`.

Timeouts: write step 250 minutes, build job 280 minutes, render job 120 minutes. The workflow must never reuse
a topic in `src/videos/topics.json`, must fail loudly if the sheet is missing, and must stop before publishing
if QA fails. Manual test: **Actions → auto short → Run workflow**.

---

## Order of work

1. Topic + facts + sources → `SCRIPT.md` (US units, fifth-grade English).
2. `python make_voice.py SCRIPT.md` → `audio/voice.wav` + `audio/words.json` (cloud clone or dynamic Kokoro).
3. Create `src/videos/<name>/` from scratch: write the `BEATS` manifest, bespoke `scenes/` for this story, and a
   `Story.tsx` that maps those scenes. Never copy the template folder or import its scenes. Register the
   composition in `src/Root.tsx`.
4. Build 8–12 bespoke live beats; every beat gets a dramatic camera move, rim lighting, particles and
   continuous secondary motion. No generic stand-ins, no static shots.
5. `python templates/audio/mix.py` → `audio/mix.wav` with the 0.5 s fade-out.
6. Generate the sheet → run `sheet_qa.py` + `./node_modules/.bin/tsc --noEmit` → fix → commit/push →
   Coldframe 20 → mux → captions → QA.
7. Release + webhook.
