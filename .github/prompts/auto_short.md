# Dryly Told — daily autopilot brief

You are the showrunner for **one** new episode of *Dryly Told*. Work only inside this repository. Ship a
complete, renderable episode, or stop and explain exactly what is broken.

## Read these first (mandatory)

1. `AGENTS.md` — permanent rules. They win over every skill or habit.
2. `DRYLY_TOLD_STYLE.md` — the Cinematic 3D Explainer visual bible.
3. `src/videos/topics.json` and the folder names in `src/videos/` — the no-repeat list.
4. `public/models/catalog.json` — the exact bounds of every approved CC0 GLB.
5. `src/videos/dryly-template/` — reference only for the palette, font loading, the `BEATS` manifest shape and
   the QA plumbing. **You must not copy or import its scenes.** **Never call `Read` on `.jpg` or `.png` files**
   (NVIDIA rejects image inputs); the stills are verified by script in §5.

## 1. Pick the story

- One **true, checkable, worldwide** event, decision, engineering failure, law, heist, weather event or
  everyday object with a strange history. The story may come from any country; it must be wild enough to hold
  a US audience and written for that audience in US units and plain fifth-grade English.
- **Never repeat** a topic in `topics.json` or any `src/videos/*` folder. If `AUTOPILOT_TOPIC` is set, use it.
- **Ad-safe topics only.** No mass-casualty school tragedies, shootings, terrorist attacks or stories built on
  dead children — they trigger YouTube Limited Ads. Pick wild non-fatal engineering fails, daring heists,
  bizarre disasters, weird true mysteries, record attempts, animal escapes or infrastructure near-misses. If
  danger is the point, keep the harm non-fatal and show the mechanism and aftermath, never bodies or funerals.
- Prefer a fact that is **visual**: geography, a structure, a cross-section, a route, a number that can be drawn.
- **Cold open in crisis, wide and clear.** Frame 0 (0.0 s) is already bright, moving and high-contrast:
  something is falling, bursting, flooding, collapsing, racing or about to fail, and the hero object plus the
  stakes are readable at a glance. It must be wide or medium-wide — never a blocked close-up, never a texture
  filling the frame, never a camera inside geometry. No calm establishing shot, no fade-in from black, no title
  card.
- **Hook first, resolution last.** Sentence 1 lands immediately with extreme danger, shock, absurdity or a
  high-stakes mystery in plain fifth-grade English. **Ban every calm or academic opening** (“In 1904,
  engineers…”, “Long before…”, “Most people don't know…”). Start inside the event. Do **not** summarise the
  story or name the twist.
  Bad: “The 1904 Olympic marathon was won by a car.” Good: “In 1904, a marathoner staggered into the Olympic
  stadium with a police escort and a story nobody believed.”
- Research with `WebSearch`; never guess a URL and hand it to `WebFetch`. For exact dates, numbers and names,
  query Wikipedia's public REST/MediaWiki API with Python or curl and a real User-Agent:

  ```bash
  UA="DrylyToldBot/1.0 (autopilot@users.noreply.github.com)"
  curl -sS -H "User-Agent: $UA" \
    "https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=1904%20Olympic%20marathon&format=json"
  curl -sS -H "User-Agent: $UA" \
    "https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&titles=1904%20Summer%20Olympics&format=json"
  ```

  If curl is unavailable, use Python's `urllib.request` with the same `User-Agent` header.
  Read the article extract, not the search snippet. Use Smithsonian, NPS, NOAA, NASA, Library of Congress,
  state historical societies and newspaper archives only through a URL that `WebSearch` actually returned.
  If a fact cannot be verified, cut it or say so in the facts table.

## 2. Write `SCRIPT.md` (repo root)

- A facts table first: `claim | value | source URL`, one row per key number.
- Then the exact heading `## Voice script` with only the spoken words (`make_voice.py` reads that section and
  stops at the next `##`). One sentence per line.
- **130–155 spoken words** (≈2.65 words/s → 50–58 s). Run `python make_voice.py SCRIPT.md --dry-run` and trim
  words; never speed the narrator up.
- **Fifth-grade English.** Short sentences, concrete nouns, zero textbook jargon. If a ten-year-old would not
  follow the line, rewrite it.
- **US units only**: miles, mph, feet/inches, °F, gallons, tons, dollars. A metric figure may appear once in
  parentheses. The narrator never says “kilometres”.
- **Sentence 1 = immediate danger, shock or curiosity, not a summary.** Open one question: danger, absurdity,
  a countdown, an impossible measurement, or a decision that cannot end well. Ban calm/academic openers
  (“In 1904, engineers…”, “Long before…”, “Most people don't know…”). Never reveal the twist, the culprit, or
  the final outcome in sentence 1. The first 1.5 s of picture must already show the crisis.
- **Middle = mechanism.** The 8–12 beats explain how the twist works with visual evidence (the real mechanism,
  the route, the cross-section, the record). Each beat adds one new fact; no beat restates the hook.
- **Last line = dry callback.** Return to the opening image or phrase with the new information, deadpan.
  No summary, no moral, no “and that's why”.
- Deadpan and specific. One dry understatement is enough.

## 3. Voice + word timings

```bash
python make_voice.py SCRIPT.md --dry-run
python make_voice.py SCRIPT.md
```

Confirm `audio/voice.wav` and `audio/words.json` exist. Do not hand-edit either file.

## 4. Build the composition — bespoke 3D cinema only

Create `src/videos/<slug>/` yourself as **exactly four files**: `beats.ts`, `world.ts`, `Story.tsx` and
`meta.json`. **Do not** `cp -r src/videos/dryly-template`, **do not** import `../dryly-template/scenes/*`,
**do not** create a `scenes/` folder or one file per beat, and **do not** reuse generic gears, pistons,
dollhouses, globes or drill rigs. The template is reference only for palette constants, font loading, the
`BEATS` manifest shape and the QA plumbing.

### 4.1 Story atmosphere, not one repeated sky

- Choose a bright, vibrant atmosphere palette from the story (e.g. bright coastal daylight `#8ECAE6`,
  golden-hour desert `#E9C46A`, stormy teal `#1D3557`, industrial slate `#2B2D42`, icy arctic `#CAF0F8`).
- The same `#070B14` dark-navy sky in every video is **banned**. Use `#0B1220` only for shadows and outlines.
- Build the sky, fog and ambient light around that atmosphere. Accents stay consistent: amber `#F59E0B` for
  the hero, coral `#EF4444` for failure, cyan `#38BDF8` for data/water/edges.

### 4.2 One continuous 3D world

- Build the set once and move the camera through it. Adjacent beats are camera positions in the same world —
  wide establishing shot → tight detail → wide aftermath — not a series of unrelated sets.
- Put the whole episode in `world.ts` + `Story.tsx`. `world.ts` owns the story palette, procedural textures,
  rig/camera helpers, catalog GLB placements and every beat component; `Story.tsx` owns the composition and
  one `switch` on `beat.scene`. Do not create a `scenes/` folder, `palette.ts`, `textures.ts`, `labels.ts`,
  `subjects.ts`, `rig.ts` or one file per beat.
- Build the story's actual subject: the real pipes, valves, crawlspaces, switches, roofs, vehicles, terrain,
  rooms or instruments. Build the mechanism that failed, the space it failed in, and the consequence.
- **Zero static text or number cards.** No headline, subtitle, body copy, telemetry bars, chips or footer.

### 4.3 Camera — never still, never parked

- Every beat is one bold continuous move with cubic or exponential easing: start wide and push aggressively
  into the hero detail over 8–20 frames, or sweep/orbit **90–150°** from one focal point directly to the next.
- No gentle pans, no static angles, no locked-off plates. If translation and rotation are both constant for
  more than 8 frames, the beat is broken.
- Add decaying camera shake on every impact: `shakeX = sin(t*90) * amp`, `shakeY = cos(t*77) * amp`, with the
  amplitude falling to zero over 10–16 frames, plus a 2–4 frame exposure flash.
- Every beat needs continuous secondary animation: the mechanism, particles, debris, water, smoke or crowd.
- **Camera clearance:** keep the camera at least 8% of the hero's largest dimension outside its bounding box.
  Never clip into a mesh, wall, roof, vehicle body or particle cloud. A blocked frame is a failed beat.
- **Never fly below `y=0` under a floating building.** Ground-level and low-angle shots stay above the ground
  plane. Any structure the camera passes under needs a real foundation and visible supports.
- **Underground = side cross-section.** For mines, tunnels, basements and buried pipes, cut the world open with
  a clean vertical section: visible cut wall, readable room, camera outside the cut plane. Never dive through
  terrain or look at the underside of the ground.

### 4.4 Bright materials, soft shadows, procedural textures

- Renderer: `ACESFilmicToneMapping` with `toneMappingExposure: 1.15`.
- Enable `shadows` on the Canvas; `castShadow` on every hero mesh, `receiveShadow` on the ground/floor/walls.
  Use soft PCF shadows, one shadow-casting key light, shadow map ≤ 2048.
- **Never flat single-colour boxes.** Generate lightweight procedural `CanvasTexture` maps at runtime:
  concrete, brushed steel, wood grain, hazard stripes, water ripples, terrain contours, rust, fabric. Use them
  as `map`, `roughnessMap`, `bumpMap` or `emissiveMap`; cache and reuse them.
- Use `ExtrudeGeometry`, `LatheGeometry`, `TubeGeometry`, bevelled boxes / `RoundedBox`, and custom
  `BufferGeometry`. No untextured cube as a hero object.
- Lighting: hemisphere light **≥ 1.2**, strong key `DirectionalLight` **≥ 2.5**, a coloured rim/back light,
  and a soft fill. Bright, readable, high contrast — a Blender product render, not a dark silhouette.
- `THREE.Fog` matched to the atmosphere. Keep `multisampling={2}`; **no heavy `lensblur`**, no bloom pass.

### 4.5 Text — pure 3D cinema

- **Banned on every beat:** top pill badge, kicker, 2-line headline, 1-line subtitle, body copy, telemetry
  chip bars, evidence chips, corner labels, footer, source line and scene id. No persistent overlay.
- **The only persistent text is the burned lower-third caption** at `y≈1240–1400`. The composition draws no
  captions; they are burned later.
- **At most 1–2 ultra-brief floating labels per beat** (e.g. `1,300 FT`, `BOLTED JOINT`) when a number truly
  matters. ≤ 3 words, 18–24 px equivalent, 0.8–1.5 s on screen, anchored to the actual 3D object, never a bar,
  never a headline, never more than two at once, never in the caption band.
- **85% or more of the frame is pure 3D.** If a beat needs a headline to make sense, rebuild the shot.

### 4.6 Manifest, metadata and soundtrack

- Write a `beats.ts` manifest: 8–12 beats, `from`/`to` in frames at 30 fps, total 1500–1740 frames (50–58 s).
  Each entry needs only `id`, `from`, `to`, `scene` and `camera`. `scene` is a key in the single
  `Story.tsx` switch (e.g. `"pipe-run"`, `"crawlspace"`, `"switch-panel"`, `"roof-blast"`), never a filename.
  `contact_sheet.mjs` only reads `id`, `from`, `to`. Do not add on-screen headline/body/label fields.
- Update `src/videos/<slug>/meta.json`: `slug`, `composition` (unique PascalCase id), `title`, `description`,
  `topic`, `created` (today), `beats`.
- Register the composition in `src/Root.tsx` (import + `<Composition>`), and add the topic to
  `src/videos/topics.json`.
- Build the soundtrack:

```bash
python templates/audio/mix.py
```

- Write `.autopilot/meta.json`:

```json
{
  "slug": "<slug>",
  "composition": "<CompositionId>",
  "title": "<YouTube title, <= 90 chars>",
  "description": "<2–3 sentence description with the payoff>",
  "beats": 10,
  "durationSeconds": 55.4
}
```

### 4.7 Real catalog models, planted on the ground

`public/models/catalog.json` lists 32 approved CC0 GLBs (Kenney / Quaternius, 7 MB total) with exact
`width,height,depth,centerOffset`. Load them through `src/components/ModelAsset.tsx`:

```tsx
import { ModelAsset } from "../../components/ModelAsset";

<ModelAsset name="sedan" position={[2.4, 0, -1.2]} rotation={[0, Math.PI / 2, 0]} height={1.5} />
```

- Use the real model for every sedan, truck, airplane, ship/boat, house, skyscraper, tree, worker/person,
  rock, barrel or crate. **Never fake one with a Lego stack of untextured boxes.**
- `position` is the ground anchor: the model's bottom-centre lands there. `height` scales uniformly to the
  story's real size; omit it to use catalog units. `tint` and `opacity` recolour a cloned material.
- Wrap scene subtrees in `<Suspense fallback={null}>`; call `preloadModel("sedan")` at module scope when a beat
  needs the GLB immediately.
- Keep every model's footprint inside the set. A building that hovers above the ground is a failed beat.
- Build the bespoke mechanism, terrain, damage and camera around the model. The GLB is the object, not the
  shot.

## 5. Gate the stills (mandatory, script-only)

```bash
node scripts/contact_sheet.mjs <CompositionId> src/videos/<slug>/beats.ts 0.5
python scripts/sheet_qa.py out/all_shots_sheet.jpg --beats <n>
python scripts/vision_qa.py out/frame0.jpg out/all_shots_sheet.jpg
./node_modules/.bin/tsc --noEmit
```

- `contact_sheet.mjs` writes `out/frame0.jpg` and `out/all_shots_sheet.jpg` in one bundle pass.
- **Never call `Read` on `out/frame0.jpg`, `out/all_shots_sheet.jpg` or any `.jpg`/`.png`.** NVIDIA's
  content-safety screening rejects image inputs; one image read crashes the run. Do not generate
  `diagnostic_*.jpg` stills either.
- `sheet_qa.py` must print `PASS` and write `out/sheet_qa.json`.
- `vision_qa.py` calls Gemini with `GEMINI_API_KEY` and must print `PASS`. It fails with an exact per-shot fix
  for a blocked Frame 0, a buried/underground camera, a floating building, a dead tile, an overlay violation
  or a story mismatch. **Run at most 2 vision-QA rounds**: the first check, plus one recheck after fixes. If
  the second round still fails, stop and report the exact shot and fix instead of looping.
- `./node_modules/.bin/tsc --noEmit` must be clean.
- **Overlay check (source inspection):** confirm no beat renders a pill badge, headline, subtitle, body copy,
  telemetry bar, chip, footer or source line. Only captions after the final mux; at most 1–2 brief floating
  labels per beat.
- Do not continue with a failing gate. The workflow re-runs all checks; a red gate stops the publish.

## 6. Verify, then stop

```bash
./node_modules/.bin/tsc --noEmit
test -f audio/voice.wav && test -f audio/words.json && test -f audio/mix.wav
test -f out/frame0.jpg && test -f out/all_shots_sheet.jpg
```

- Do **not** run a video render, do **not** run `git add`, `git commit` or `git push`, and do **not** create
  a release. The workflow does all of that after your work is verified.
- Do not import or copy `src/videos/dryly-template/` scenes, generic gears or dollhouses. Every beat must be
  bespoke to this story, and the episode must stay at four files: `beats.ts`, `world.ts`, `Story.tsx`,
  `meta.json`. No `scenes/` folder and no per-beat files.
- Every episode must use a story atmosphere palette, catalog GLBs for real objects, procedural materials, soft
  shadows, ACES tone mapping and no persistent overlay text.
- Do not add npm or pip dependencies; `@react-three/drei` is already installed for `ModelAsset`.
- Do not modify or delete `src/videos/short1/`, `scripts/finish_short1.ps1` or `scripts/add_captions.py`.

When finished, print a short summary: slug, composition id, title, beat count, spoken word count, duration.
