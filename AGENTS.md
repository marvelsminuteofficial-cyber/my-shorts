# AGENTS.md — Dryly Told permanent rules

Every short in `E:\my-shorts` is an episode of **Dryly Told**: a true, US-interesting story told as a bright,
cinematic 3D explainer in Remotion + Three.js. These rules apply to every composition under `src/videos/<name>/`,
every script, every voice take, every render and every upload. They override the generic `faceless-shorts`,
`motion-direction` and `cartoon-3d-short` skill instructions wherever the two disagree.

Read this file and `DRYLY_TOLD_STYLE.md` before planning a shot. If a rule here conflicts with a habit from
another skill, this file wins.

> **Cloud-agent hard rule (NVIDIA endpoint):** never call `Read` on a `.jpg` or `.png`. The provider's
> content-safety screening rejects image inputs and the autopilot run dies. Treat every image path
> (`assets/*.jpg`, `out/frame0.jpg`, `out/all_shots_sheet.jpg`, stills) as a filename only. Verify visuals with
> `python scripts/sheet_qa.py out/all_shots_sheet.jpg --beats <N>`, then
> `python scripts/vision_qa.py out/frame0.jpg out/all_shots_sheet.jpg`, then
> `./node_modules/.bin/tsc --noEmit`. Vision QA calls the Gemini REST API with `GEMINI_API_KEY`; it is the only
> permitted way to inspect pixels. Never generate `diagnostic_*.jpg` frames.

---

## 0. The brand in one paragraph

**Bright cinematic 3D, no overlay clutter.** Every episode is a **bespoke miniature of its own subject**: the
actual pipes, crawlspaces, switch panels, roofs, vehicles, terrain or rooms, built from scratch in Three.js with
real CC0 GLB models where a vehicle, building, person, tree, rock or prop is on screen, procedural materials,
soft shadows and bright three-point lighting. The camera never parks: it starts wide, then pushes or sweeps
90–150° into the hero detail, carrying the story through one continuous 3D world. The only persistent text is the
burned lower-third caption. No pill badge, no headline stack, no subtitle, no telemetry bars, no footer. The
narration is dry, specific and unhurried; sentence one lands mid-crisis. A short is **50–58 seconds**, vertical
1080×1920 at 30 fps, US units, one narrator, one caption layer. Stories may come from anywhere in the world, but
they are written for a US audience.

---

## 1. Core visual identity

### 1.1 Story atmosphere palette — never one sky for every video

**Hard ban: the same `#070B14` dark-navy sky in every episode.** Each episode picks a bright, vibrant
atmosphere palette that belongs to its story. One atmosphere dominates the sky, ambient light and fog; the
accents stay consistent across episodes.

| Atmosphere | Hex | Story examples |
|---|---|---|
| Bright coastal daylight | `#8ECAE6` | harbour, levee, bridge, beach, sea rescue |
| Golden-hour desert | `#E9C46A` | desert, dust bowl, canyon, salt flat |
| Stormy teal | `#1D3557` | hurricane, flood, shipwreck, rain |
| Industrial slate | `#2B2D42` | factory, mine, refinery, rail yard |
| Icy arctic | `#CAF0F8` | blizzard, glacier, icebreaker, polar |
| Wildfire amber | `#F4A261` | fire, drought, heatwave, volcano |
| Forest green | `#2A9D8F` | woodland, cave, jungle, river |
| Night city violet | `#5A4FCF` | heist, blackout, neon, urban |

| Role | Hex | Use |
|---|---|---|
| Ink | `#0B1220` | shadows, outlines, deep negative space — never the whole sky |
| Glowing cyan | `#38BDF8` | data, water, edges, secondary highlights |
| Warm amber | `#F59E0B` | hero object, route, motion, active caption word |
| Alert coral | `#EF4444` | heat, failure, danger, the one alarm |
| Studio white | `#F8FAFC` | captions and brief floating labels |

- **The sky is the story's atmosphere, not a house style.** The channel is recognised by the camera, the
  materials, the type and the dry voice — not by one repeated background.
- **Cyan = structure. Amber = hero/motion. Coral = failure.** Coral is rationed to one real event per beat.
- **No cream paper, plum ink, cork, manila, mustard gold, mascot, or paper textures.** They are retired.
- **No pure black, no glossy PBR, no reflections, no environment maps, no bloom pass, no heavy lens blur.**
- Glow is additive light on emissive geometry (points, sprites, emissive materials). Gradients are atmosphere
  only: sky, scrims, vignette, scan bands. Never a decorative panel fill.

### 1.2 Four-file episodes — bespoke worlds, not a scene library

**Hard ban.** Never import, copy or adapt `src/videos/dryly-template/scenes/*` (`GlobeScene`, `LayersScene`,
`BlueprintScene`, `CutawayScene`), `plates.tsx`, or any pre-built scene from another episode. Do not
`cp -r src/videos/dryly-template src/videos/<slug>`. Do not reuse generic gears, pistons, dollhouses, globes or
drill rigs as visual stand-ins. The template may be read only for the palette constants, font loading, the
`BEATS` manifest shape and the QA plumbing — never for geometry or shot code.

**Four-file budget.** Every episode is exactly four files under `src/videos/<slug>/`: `beats.ts`, `world.ts`,
`Story.tsx` and `meta.json`. `world.ts` owns the story palette, procedural textures, rig/camera helpers,
catalog GLB placements and all 8–12 beat components. `Story.tsx` owns the composition, transitions, optional
labels and one `switch` on `beat.scene`. `meta.json` owns the title and metadata. Never create a `scenes/`
folder, `palette.ts`, `textures.ts`, `labels.ts`, `subjects.ts`, `rig.ts` or one file per beat; that is the
16-file bloat this rule exists to stop. Write each episode from scratch for that story's actual subject. The
scene vocabulary comes from the facts:

- a gas-line story → the real pipe run, valve, crawlspace, rising gas cloud, sparking switch, and the roof and
  walls failing in slow motion;
- a heist → the actual vault door, hinge, drill, guard route and getaway car;
- a flood → the real levee cross-section, gates, water volume and the town block it takes;
- a mystery → the actual room, radio, flight path or instrument that recorded the anomaly.

If a beat cannot show the real mechanism, build the closest physical model of it. A generic blueprint or
dollhouse is a failed beat.

### 1.2.1 Catalog GLBs — real assets, never Lego-box stand-ins

`public/models/` holds 20–35 lightweight CC0 models (Kenney / Quaternius / Poly Haven, total ≤ 25 MB) with an
exact `public/models/catalog.json`. Whenever the story puts a sedan, truck, airplane, ship/boat, house,
skyscraper, tree, worker/person, rock, barrel or crate on screen, load the catalog GLB through
`src/components/ModelAsset.tsx`; do not fake it with a stack of untextured boxes.

- **Loader:** `ModelAsset` uses `useGLTF(staticFile("/models/<file>.glb"))`, clones the scene, enables
  `castShadow` / `receiveShadow`, and exposes `width,height,depth,centerOffset` from the catalog.
- **Placement:** `ModelAsset` anchors the model's bottom-centre at `position` using `min.y` for the ground and
  `centerOffset` for x/z centring. Scale it to the story's real size and keep its footprint inside the set. A
  floating building is a failed beat.
- **Bespoke worlds still win.** The GLB is the correct physical object, not the whole shot. Build the story's
  actual mechanism, terrain, damage and consequences around it inside `world.ts`. Never dump a model at the
  origin and call it a scene.
- **Materials:** recolour or add a procedural `CanvasTexture` when the story needs a specific livery, rust,
  snow or damage. No glossy PBR, no environment maps.
- **Budget:** every added model must be low-poly and small. Never exceed 25 MB total in `public/models/`.

**One continuous world per episode.** Build the set once and move the camera through it. Adjacent beats are
camera positions inside the same 3D world — wide establishing shot → tight detail → wide aftermath — not a
series of unrelated sets. Cut to a new world only when the story changes location.

### 1.3 Cinematic camera law — never still, never parked

Every beat is one bold, continuous camera move with cubic or exponential easing. No gentle pans, no static
angles, no locked-off plates.

- **Wide → hero push-in:** start far and wide, then accelerate aggressively into the hero detail over 8–20
  frames. Hold the detail with a slow drift, never a freeze.
- **Sweeping orbital arc:** sweep or orbit 90–150° around the subject, travelling from one focal point
  directly to the next, with the horizon tilting. A 10° pan is not a sweep.
- **Low-angle hero tilt:** drop below the subject and look up so it towers.
- **Pull-back reveal:** start tight on a detail, then retreat to expose the scale of the failure.
- **Crash zoom / whip pan:** for a cut, or for a number that lands.
- **World continuity:** the camera travels through one continuous set. Match-cut on camera motion when
  moving between beats inside that world; do not cut to a new generic set unless the location changes.
- **No parked camera:** if translation and rotation are both constant for more than 8 frames, the beat is
  broken.
- **Camera clearance is law.** Compute the hero model's bounding box (or the set's) and keep the camera at
  least 8% of the subject's largest dimension outside it. Never put the camera inside a mesh, behind a wall,
  under a roof, inside a vehicle body or inside a particle cloud. A blocked frame is a failed beat even if the
  camera is moving.
- **Never fly below `y=0` under a floating building.** Ground-level and low-angle shots stay above the ground
  plane. If the camera must go under a structure, the structure must have a real foundation, visible supports
  and a side-on approach, not a camera clipping through the floor.
- **Underground shots use a side cross-section.** For a mine, tunnel, basement or buried pipe, cut the world
  open with a clean vertical section: a visible cut wall, a readable room, and a camera outside the cut plane.
  Never dive the camera through the terrain or look at the underside of the ground.

**Impact choreography:** every explosion, collision, burst or collapse gets a decaying camera shake:
`shakeX = sin(t * 90) * amp`, `shakeY = cos(t * 77) * amp`, with `amp` falling to zero over 10–16 frames,
plus a 2–4 frame exposure flash. Camera shake is mandatory on impacts and optional elsewhere.

**Motion law:** a visual event every 2.5–3.5 s, even inside a 5.5 s beat — a new break, a new layer, a new
spark burst, a light change. Every beat also has continuous secondary animation: the mechanism, particles,
debris, water, smoke or crowd keeps moving. If only the camera moves, the beat is unfinished.

**Transitions:** a 12–16-frame crossfade only when the world or location changes; inside one continuous world,
prefer a camera-driven match cut. The skewed accent wipe is optional, never a crutch.

### 1.4 Lighting, materials and shadows — bright Blender-style

- **Tone mapping:** `ACESFilmicToneMapping` with `toneMappingExposure: 1.15` on the renderer.
- **Shadows:** enable `shadows` on the Canvas; set `castShadow` on every hero mesh and `receiveShadow` on the
  ground, floor and walls. Use soft PCF shadows (`shadows="soft"` / `PCFSoftShadowMap`), one shadow-casting
  key light, and keep the shadow map at 2048 or less.
- **Never flat single-colour boxes.** Generate lightweight procedural `CanvasTexture` maps at runtime:
  concrete, brushed steel, wood grain, hazard stripes, water ripples, terrain contours, rust, fabric. Use them
  as `map`, `roughnessMap`, `bumpMap` or `emissiveMap`; cache and reuse them.
- **Geometry:** `ExtrudeGeometry`, `LatheGeometry`, `TubeGeometry`, bevelled boxes / `RoundedBox`, and custom
  `BufferGeometry`. No untextured cube as a hero object.
- **Lighting:** bright three-point plus hemisphere — hemisphere light at **1.2 or higher**, a strong key
  `DirectionalLight` at **2.5 or higher**, a coloured rim/back light, and a soft fill. The subject is lit like
  a Blender product render, not a dark silhouette.
- **Air:** `THREE.Fog` matched to the atmosphere for depth. `multisampling={2}`. **No heavy `lensblur`, no
  bloom pass.**
- **No 3D geometry text.** Brief floating labels are flat 2D sprites or DOM/SVG anchored to a 3D point.

### 1.5 Text law — pure 3D cinema

- **Banned on every beat:** top pill badge, kicker, 2-line headline, 1-line subtitle, body copy, telemetry
  chip bars, evidence chips, corner labels, footer, source line and scene id. No persistent overlay of any
  kind.
- **The only persistent text is the burned lower-third caption** at `y≈1240–1400`. The composition itself
  draws no captions; they are burned once in the final mux.
- **At most 1–2 ultra-brief floating labels per beat** (e.g. `1,300 FT`, `BOLTED JOINT`) may appear inside
  the 3D space when a number truly matters. Rules: ≤ 3 words, 18–24 px equivalent, fade in and out within
  0.8–1.5 s, anchored to the actual 3D object, never a bar, never a headline, never more than two at once,
  never in the caption band.
- **85% or more of the frame is pure 3D.** If a beat needs a headline to make sense, the shot is wrong —
  rebuild the shot.

---

## 2. Story rules

- **True, checkable, worldwide, US-written.** One surprising event, decision, engineering failure, law, heist,
  weather event, or everyday object with a strange history. The story may come from any country; it must be
  wild enough to hold a US audience and written in US units and plain fifth-grade English. The fact must be
  visual.
- **Never repeat a topic.** Check `src/videos/topics.json` and every `src/videos/*` folder before choosing.
  Add the new topic to `topics.json` in the same commit.
- **Ad-safe topics only.** Never pick a mass-casualty school tragedy, a shooting, a terrorist attack, or a story
  built on dead children — those trigger YouTube Limited Ads and poison the channel. Prefer wild non-fatal
  engineering fails, daring heists, bizarre disasters, weird true mysteries, record attempts, animal escapes and
  infrastructure near-misses. If danger is the point, keep the harm non-fatal and show the mechanism and the
  aftermath, never bodies, funerals or grieving families.
- **Facts first.** `SCRIPT.md` opens with a facts table and at least one reliable source URL per key claim.
  If a number cannot be sourced, cut it.
- **Frame 0 is a wide, clear, mid-crisis shot.** The first rendered frame (0.0 s) is already bright, moving and
  high-contrast: something is falling, bursting, flooding, collapsing, racing or about to fail, and the hero
  object plus the stakes are readable at a glance. It must be **wide or medium-wide, never a blocked close-up,
  never a texture filling the frame, never a camera inside geometry**. No calm establishing shot, no fade-in
  from black, no title card, no academic wide. The first spoken sentence lands at once with extreme danger,
  absurdity or a high-stakes mystery in plain fifth-grade English; it opens a question and never reveals the
  outcome. Never open with a calm summary or an academic “In 1904, engineers…” line.
- **First 1.5 s:** one clear hero object, one bold camera move already in progress, one visible stakes cue.
- **Shape (beats):** cold open in crisis → place/time/scale → three escalating specifics → the turn or failure
  → the receipt (who documented it) → one dry callback. 8–12 beats.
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
  cartoon announcer. Synthesise **5–6 sentences per Chatterbox call** (`CHATTERBOX_CHUNK_SENTENCES`) — roughly
  4× faster on CPU. Every chunk has a watchdog (`CHATTERBOX_CHUNK_TIMEOUT`, default 240 s); if one stalls,
  discard the partial take and re-render the whole script with dynamic Kokoro. Never mix the two engines in
  one episode.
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
- **The caption band is reserved.** `y≈1240–1400` belongs to burned captions only. No floating label,
  telemetry, chip or other text may enter it.
- Readable at 390 px wide; line never wider than 88% of the frame.

---

## 6. QA — gate the sheet, never read pixels

- **Cloud-agent rule:** never call `Read` on a `.jpg` or `.png` — not the style board, not
  `out/all_shots_sheet.jpg`, not a still. NVIDIA rejects image inputs with content-safety screening and the
  run crashes. Do not generate `diagnostic_*.jpg` frames.
- Keep TEMP/TMP on `E:` so Remotion bundles never fill `C:`:
  `$env:TEMP='E:\shorts-studio\tmp\remotion-tmp'; $env:TMP=$env:TEMP`.
- Before any cloud render, produce `out/frame0.jpg` and `out/all_shots_sheet.jpg` (one middle frame per beat,
  labelled with beat id and frame range) and verify them programmatically:

  ```bash
  node scripts/contact_sheet.mjs <CompositionId> src/videos/<slug>/beats.ts 0.5
  python scripts/sheet_qa.py out/all_shots_sheet.jpg --beats <N>
  python scripts/vision_qa.py out/frame0.jpg out/all_shots_sheet.jpg
  ./node_modules/.bin/tsc --noEmit
  ```

  `contact_sheet.mjs` writes both files in one bundle pass. `sheet_qa.py` checks the tile count,
  brightness/contrast spread, colour drift and writes `out/sheet_qa.json`. `vision_qa.py` sends the two
  stills to Gemini (`GEMINI_API_KEY`) and fails with an exact per-shot fix for a blocked Frame 0, a buried or
  underground camera, a floating building, a dead tile, an overlay violation or a story mismatch. **Cap the
  fix loop at 2 vision-QA rounds**: the first check plus one recheck after fixes. If the recheck still fails,
  stop and report the exact shot and required fix; do not keep regenerating stills. Do not add extra stills to
  “check” a tile.
- **Overlay check (source inspection, not pixels):** no beat may render a pill badge, headline, subtitle, body
  copy, telemetry bar, evidence chip, footer or source line. The only persistent text after the final mux is
  the burned caption layer. Floating labels are capped at 1–2 per beat and must be brief.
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

`.github/workflows/auto_short.yml` runs at **21:17 UTC** (`17 21 * * *`) and on demand:

- picks a fresh true story from anywhere in the world with `opencode run` and the NVIDIA endpoint
  (`NVIDIA_API_KEY`), written for a US audience in fifth-grade English with US units,
- uses **`nvidia/stepfun-ai/step-5-preview`** at `reasoningEffort: high` for one 180-minute attempt, then
  **`nvidia/z-ai/glm-5.3-flash`** at `reasoningEffort: high` for one 120-minute backup attempt, with a
  45-second sleep and a clean checkout between tiers,
- generates `SCRIPT.md`, `audio/voice.wav`, `audio/words.json`, `audio/mix.wav` and a new four-file
  composition (`beats.ts`, `world.ts`, `Story.tsx`, `meta.json`) with catalog GLBs, a story atmosphere
  palette, procedural materials, soft shadows, ACES tone mapping and no overlay chrome,
- gates `out/frame0.jpg` + `out/all_shots_sheet.jpg` with `sheet_qa.py`, `vision_qa.py` (Gemini,
  `GEMINI_API_KEY`) and `tsc --noEmit`, commits and pushes,
- renders through Coldframe (`--chunks 20`), muxes audio, burns captions,
- publishes a GitHub Release and POSTs the JSON to `MAKE_WEBHOOK_URL`.

Timeouts: write step 315 minutes, build job 335 minutes, render job 120 minutes. The workflow must never reuse
a topic in `src/videos/topics.json`, must fail loudly if the sheet is missing, and must stop before publishing
if QA fails. Manual test: **Actions → auto short → Run workflow**.

The autopilot verifies the four-file budget before committing: `src/videos/<slug>/` must contain exactly
`Story.tsx`, `beats.ts`, `meta.json` and `world.ts`. A `scenes/` folder or per-beat files fails the run.

### 8.1 Phone-controlled OpenCode prompt

`.github/workflows/opencode_prompt.yml` is a manual `workflow_dispatch` job for edits from a phone. It takes a
required free-form `prompt` and a `model` choice (`nvidia/z-ai/glm-5.3-flash` or
`nvidia/stepfun-ai/step-5-preview`). It checks out `main` with `AUTOPILOT_PAT || GITHUB_TOKEN`, installs Node 20
and `opencode-ai`, runs `opencode run --agent build --auto --model <model> <prompt>` with `NVIDIA_API_KEY`,
typechecks with `npx tsc --noEmit`, then commits and pushes only if files changed.

---

## Order of work

1. Topic + facts + sources → `SCRIPT.md` (US units, fifth-grade English, mid-crisis first sentence).
2. `python make_voice.py SCRIPT.md` → `audio/voice.wav` + `audio/words.json` (cloud clone or dynamic Kokoro).
3. Create `src/videos/<name>/` from scratch as exactly four files: `beats.ts` (manifest), `world.ts` (story
   atmosphere palette, procedural textures, rig, catalog GLB placements and all beat components), `Story.tsx`
   (composition and one `switch` on `beat.scene`) and `meta.json` (metadata). Never copy the template folder,
   import its scenes, or create a `scenes/` folder. Load every vehicle, building, person, tree, rock and prop
   from `public/models/catalog.json` through `ModelAsset`. Register the composition in `src/Root.tsx`.
4. Build 8–12 bespoke live beats inside `world.ts` + `Story.tsx`. Frame 0 is a wide, clear, mid-crisis shot.
   Every beat gets a bold continuous camera move (wide push-in or 90–150° sweep), procedural `CanvasTexture`
   materials, `castShadow`/`receiveShadow`, bright hemisphere + key + rim lighting, `ACESFilmicToneMapping` at
   1.15, particles and continuous secondary motion. Keep the camera outside every bounding box, never below
   `y=0` under a floating building, and use a side cross-section for underground shots. No headline, subtitle,
   telemetry, chips or footer; at most 1–2 brief floating labels.
5. `python templates/audio/mix.py` → `audio/mix.wav` with the 0.5 s fade-out.
6. Generate `out/frame0.jpg` + `out/all_shots_sheet.jpg` → run `sheet_qa.py` + `vision_qa.py` +
   `./node_modules/.bin/tsc --noEmit` → fix every flag (max 2 vision-QA rounds) → commit/push → Coldframe
   20 → mux → captions → QA.
7. Release + webhook.
