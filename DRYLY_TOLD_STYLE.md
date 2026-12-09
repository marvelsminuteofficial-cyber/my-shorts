# DRYLY TOLD — style bible (Cinematic 3D Explainer)

The single visual and tonal reference for every short. If a frame does not look like it belongs in the same
documentary as the last one, it is wrong. The cloud agent never `Read`s image files; this document and the
QA scripts are the reference.

---

## 1. The one-sentence look

**A bright, cinematic 3D miniature of the actual subject:** real CC0 GLB vehicles, buildings, people, trees and
props in a bespoke set, a story-specific sky, procedural materials, soft shadows and three-point light, shot by
a camera that never parks — wide establishing shot, aggressive push or 90–150° sweep into the hero detail, then
a wide aftermath. Pure 3D cinema. The only persistent text is the burned lower-third caption; at most 1–2 tiny
floating labels appear inside the 3D space when a number truly matters.

Tone: dry, precise, quietly funny. The facts are the joke. The visuals are evidence, not decoration.

---

## 2. Palette — atmosphere first

**The same navy sky in every video is banned.** Pick the atmosphere from the story. One atmosphere dominates
the sky, ambient light and fog; the accents stay consistent across episodes.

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

| Swatch | Hex | Name | Use |
|---|---|---|---|
| ▣ | `#0B1220` | ink | shadows, outlines, deep negative space — never the whole sky |
| ▣ | `#38BDF8` | glowing cyan | data, water, edges, secondary highlights |
| ▣ | `#F59E0B` | warm amber | hero object, route, motion, active caption word |
| ▣ | `#EF4444` | alert coral | heat, failure, danger, the one alarm |
| ▢ | `#F8FAFC` | studio white | captions and brief floating labels |

Rules:

- **Pick the atmosphere from the facts.** A levee story gets coastal daylight; a refinery story gets industrial
  slate; a blizzard gets icy arctic. Never default to a dark navy sky.
- **Ink is for shadows and outlines, not the sky.** The frame should read bright and high-contrast, like a
  Blender render, not like a dark void.
- Cyan is the voice of data and structure; amber is the voice of the hero and motion; coral is rationed to the
  actual failure or danger. One coral event per beat at most.
- No cream paper, plum ink, cork, manila, mustard gold, or mascot palette anywhere. Those are retired.
- No pure black fills. Shadows are the atmosphere colour, darkened.
- Glow is additive light on emissive geometry (points, sprites, emissive materials). Never a heavy lens blur.
- Gradients are atmosphere only: sky, scrims, vignette, scan bands. Never a decorative panel fill.

---

## 3. Canvas and safe zones (1080 × 1920, 30 fps)

```
┌──────────────────────────────┐  y=0
│                              │
│      FULL-BLEED 3D WORLD     │  y=0 … 1920
│   camera moves through it    │
│                              │
│  optional floating label     │  y≈900 … 1150, brief
│                              │
│  burned caption band         │  y≈1240 … 1400
│                              │
│  clear for platform UI       │  y≈1800 … 1920
└──────────────────────────────┘  y=1920
```

- **No headline block, no kicker, no subtitle, no body copy, no chips, no footer.** The 3D scene owns the
  whole frame.
- Side margins 72 px for any floating label; captions use `MarginL 75`, `MarginR 75`, `MarginV 620`.
- **85% or more of the frame is pure 3D.** Captions occupy only the lower band; labels are tiny and brief.
- **Floating labels:** 1–2 per beat maximum, ≤ 3 words, 18–24 px equivalent, fade in and out within 0.8–1.5 s,
  anchored to the actual 3D object. They must finish above `y=1240`; the caption band is reserved.
- Captions are burned later at `MarginV 620`; the composition draws no captions and no lower-third dialogue.
- Keep the bottom 120 px free of critical content for platform UI.
- Sources and scene ids belong in the YouTube description and metadata, never on screen.

---

## 4. Bespoke worlds — build the real thing in four files

Every beat is a live Remotion + Three.js scene written for that episode. There is no scene library. The
examples below are **ways of thinking**, never code to copy, import or adapt.

**Hard ban.** Do not import or copy `src/videos/dryly-template/scenes/*` (`GlobeScene`, `LayersScene`,
`BlueprintScene`, `CutawayScene`), `plates.tsx`, or any scene from another episode. Do not reuse generic gears,
pistons, dollhouses, globes or drill rigs. Do not `cp -r src/videos/dryly-template`. The template is reference
only for palette constants, font loading, the `BEATS` manifest shape and the QA plumbing.

Build the subject, not a symbol of it:

- **Gas-line / explosion story:** model the real pipe run, valve, crawlspace, leaking joint, rising gas cloud,
  sparking switch, and the roof and walls tearing apart in slow motion. Show the pressure gauge and the flame
  front. No generic "blueprint gears".
- **Heist story:** model the actual vault door, hinge, drill bit, guard route and getaway car. Show the lock
  pins moving and the alarm relay clicking.
- **Flood / dam story:** model the real levee cross-section, gates, spillway, water volume and the town block it
  takes. Show the water surface dropping and the current reversing.
- **Mystery / signal story:** model the actual room, radio, flight path, instrument or tape that recorded the
  anomaly. Show the needle, the trace, the timestamp.
- **Geography beat:** build the real route on a bespoke map or globe, with the story's actual pins. Do not reuse
  the template globe.

**One continuous world per episode.** Build the set once, then move the camera through it. Adjacent beats are
camera positions in the same world — wide establishing shot → tight detail → wide aftermath — not a series of
unrelated sets. Cut to a new world only when the story changes location.

**Materials are part of the model.** Every hero object gets a procedural surface. A pipe is brushed steel with
a grime map; a levee is concrete with form-board lines; a desert floor has contour and grit; water has moving
ripples. Flat single-colour boxes are a failed beat.

**Real catalog assets for real objects.** `public/models/` contains 20–35 CC0 GLBs (Kenney / Quaternius /
Poly Haven, total ≤ 25 MB) with exact bounds in `public/models/catalog.json`. A sedan, truck, airplane,
ship/boat, house, skyscraper, tree, worker/person, rock, barrel or crate must be loaded through
`src/components/ModelAsset.tsx`, not approximated with a Lego stack of boxes. `ModelAsset` plants the
model's bottom-centre on `position` using the catalog's `min.y` and `centerOffset`; pass `height` to scale it
to the story's real size and keep it inside the set. Recolour or add a procedural map when the story needs a specific
livery, rust, snow or damage. The GLB is the object; the bespoke set, damage, mechanism and camera are still
written for this episode.

**Four files per episode.** `src/videos/<slug>/` holds exactly `beats.ts`, `world.ts`, `Story.tsx` and
`meta.json`. `world.ts` owns the palette, procedural textures, rig/camera helpers, catalog GLB placements and
all 8–12 beat components. `Story.tsx` owns the composition, transitions, optional labels and one `switch` on
`beat.scene`. `meta.json` owns the title and metadata. No `scenes/` folder, no `palette.ts`, `textures.ts`,
`labels.ts`, `subjects.ts`, `rig.ts`, and no one-file-per-beat bloat. If a beat cannot show the real mechanism,
build the closest physical model of it inside `world.ts`. A generic stand-in is a failed beat.

---

## 5. Camera, lighting and motion law

### 5.1 Camera — never still, never parked

- **Every beat is one bold continuous move** with cubic or exponential easing. No gentle pans, no static
  angles, no locked-off plates.
- **Wide → hero push-in:** start far and wide, then accelerate aggressively into the hero detail over 8–20
  frames. Hold the detail with a slow drift, never a freeze.
- **Sweeping orbital arc:** sweep or orbit 90–150° around the subject, from one focal point directly to the
  next, with the horizon tilting. A 10° pan is not a sweep.
- **Low-angle hero tilt:** drop below the subject and look up so it towers.
- **Pull-back reveal:** start tight on a detail, then retreat to expose the scale of the failure.
- **Crash zoom / whip pan:** for a cut, or for a number that lands.
- **World continuity:** the camera travels through one continuous set. Match-cut on camera motion when moving
  between beats inside that world.
- **No parked camera:** if translation and rotation are both constant for more than 8 frames, the beat is
  broken.
- **Camera clearance:** keep the camera at least 8% of the hero's largest dimension outside its bounding box.
  Never clip into a mesh, wall, roof, vehicle body or particle cloud. A blocked frame fails even if the camera
  is moving.
- **Never fly below `y=0` under a floating building.** Low-angle and ground-level shots stay above the ground
  plane. A structure the camera passes under needs a real foundation and visible supports.
- **Underground = side cross-section.** For mines, tunnels, basements and buried pipes, cut the world open with
  a clean vertical section: visible cut wall, readable room, camera outside the cut plane. Never dive through
  terrain or look at the underside of the ground.
- **Impact shake is mandatory.** Every explosion, collision, burst or collapse drives `shakeX`/`shakeY` with a
  decaying amplitude (`sin(t*90)` / `cos(t*77)`, 10–16 frames) and a 2–4 frame exposure flash.
- **Every beat has continuous secondary animation.** The real mechanism, particles, debris, water, smoke or
  crowd keeps moving. If only the camera moves, the beat is broken.
- The picture changes every **2.5–3.5 s** even inside a beat: a new break, a new layer, a new spark burst, a
  light change. A 5.5 s beat must contain at least two visual events.
- Transitions: a 12–16-frame crossfade only when the world changes; inside one world, prefer a camera-driven
  match cut. The skewed accent wipe is optional, never a crutch.

### 5.2 Lighting — bright Blender-style, not a dark silhouette

- `ACESFilmicToneMapping` with `toneMappingExposure: 1.15`.
- Enable `shadows` on the Canvas. `castShadow` on every hero mesh; `receiveShadow` on the ground, floor and
  walls. Soft PCF shadows, one shadow-casting key light, shadow map ≤ 2048.
- Hemisphere light **≥ 1.2**, strong key `DirectionalLight` **≥ 2.5**, a coloured rim/back light, and a soft
  fill. The subject should read like a lit product render.
- Rim light every hero object so its silhouette separates from the atmosphere, but do not underexpose the
  subject to get it.
- `THREE.Fog` matched to the story atmosphere for depth. `multisampling={2}`. **No heavy `lensblur` pass, no
  bloom pass.**
- Never clip the camera into geometry; never let a label sit on a busy high-contrast area without a scrim.

### 5.3 Materials and geometry

- Generate lightweight procedural `CanvasTexture` maps at runtime: concrete, brushed steel, wood grain, hazard
  stripes, water ripples, terrain contours, rust, fabric. Use them as `map`, `roughnessMap`, `bumpMap` or
  `emissiveMap`; cache and reuse them.
- Use `ExtrudeGeometry`, `LatheGeometry`, `TubeGeometry`, bevelled boxes / `RoundedBox`, and custom
  `BufferGeometry`. No untextured cube as a hero object.
- No glossy PBR, no reflections, no environment maps. The look is matte, graphic and physical.

---

## 6. Text law — pure 3D cinema

- **Banned on every beat:** top pill badge, kicker, 2-line headline, 1-line subtitle, body copy, telemetry
  chip bars, evidence chips, corner labels, footer, source line and scene id. No persistent overlay of any
  kind.
- **The only persistent text is the burned lower-third caption** at `y≈1240–1400`. The composition draws no
  captions; they are burned once in the final mux.
- **At most 1–2 ultra-brief floating labels per beat** (e.g. `1,300 FT`, `BOLTED JOINT`) when a number truly
  matters. Rules: ≤ 3 words, 18–24 px equivalent, 0.8–1.5 s on screen, anchored to the actual 3D object, never
  a bar, never a headline, never more than two at once, never in the caption band.
- **85% or more of the frame is pure 3D.** If a beat needs a headline to make sense, the shot is wrong —
  rebuild the shot.
- No 3D geometry text. Floating labels are flat 2D sprites or DOM/SVG anchored to a 3D point.
- Sources, credits and scene ids live in the description, not on the picture.

---

## 7. Beat grammar (8–12 beats, 50–58 s)

| # | Beat | Bespoke scene | What changes on screen |
|---|---|---|---|
| 1 | Cold open | the real subject, already in crisis | frame 0 is mid-fall, mid-burst, mid-flood; camera is already pushing |
| 2 | Place + scale | the same world, wider or higher | a 90–150° sweep reveals scale; a second focal point |
| 3–5 | Escalation | the actual mechanism | each beat adds one fact and one new physical event; camera travels to the next detail |
| 6 | The turn | the failure point | impact shake, flash, debris |
| 7 | Receipt | the record or instrument | push-in on the clock, needle, trace or document |
| 8 | Explanation | the cause | a pull-back or dive shows how it happened |
| 9 | Consequence | the aftermath or standard | wide aftermath; the rebuilt thing, the law, the new route |
| 10 | Callback | the opening subject, changed | return to the first image with the new fact |

- **Frame 0 is a wide, clear, mid-crisis shot.** No calm establishing shot, no fade-in from black, no title
  card, no blocked close-up, no texture filling the frame. The first frame is bright, moving and
  high-contrast, with the hero object and the stakes readable at a glance.
- One idea per beat. If a beat needs two ideas, split it.
- Change visual scale and subject every beat; never reuse the same stand-in three beats in a row.
- Hook first, resolution last. Sentence 1 opens a question and never reveals the twist.
- The scene changes 0–3 frames before its line lands.
- The last line is a dry callback, not a summary and not a moral.

---

## 8. Narration and on-screen labels

- **The narration carries the story.** There is no headline or supporting line on screen; the voice does that
  work.
- Floating labels are numbers with units or 1–3 word object names (`1,300 FT`, `BOLTED JOINT`, `12 INCHES`).
  They are never sentences, never a paraphrase of the voice line, never a second caption.
- A label earns its place only when the number is the point of the shot. Otherwise, leave the frame clean.
- Captions are the only persistent text and are generated separately from `audio/words.json`.

---

## 9. Captions

- Source: `audio/words.json` only. Generated by `scripts/captions.py`, burned once into the final mux.
- One layer, 2–3 words per cue, **≤ 18 characters**, uppercase, Inter Black at **56 px**.
- White `#F8FAFC` text, thick `#070B14` outline (6 px), subtle shadow (2 px), single pass.
- Exactly one active word per cue: glowing amber `#F59E0B` by default, cyan `#38BDF8` for numbers and
  sentence-final words. No second copy, no background box, no spring pop.
- Every cue is clamped: `end = min(word_end, next_word_start - 0.03)`. Cues never overlap.
- Margins: `MarginL 75`, `MarginR 75`, `MarginV 620` on 1080 × 1920. Max width 88%.
- The composition contains no caption text.

---

## 10. Sound world

- Score: restrained synth pulse, low strings, felt piano, soft ticks; 70–100 BPM; sparse.
- SFX: arc whoosh, drill servo, relay clicks, room tone, one low hit at the turn.
- Music ducks −3 dB under speech using `words.json` spans; SFX sit −6 dB; voice unchanged.
- Master ≈ −15 LUFS, true peak ≤ −1.5 dBTP, 48 kHz stereo, **0.5 s fade-out at the very end**.

---

## 11. Do / don't

**Do**
- Build the actual subject for every beat: the real pipe, roof, vault, levee, room or instrument.
- Keep each episode to four files: `beats.ts`, `world.ts`, `Story.tsx`, `meta.json`.
- Load real vehicles, buildings, people, trees, rocks and props from `public/models/catalog.json` through
  `ModelAsset`.
- Keep the camera outside every bounding box; use a side cross-section for underground shots.
- Give each episode its own bright atmosphere palette from the story.
- Use one continuous 3D world and travel through it: wide → tight → wide.
- Start frame 0 mid-crisis with bright, unmistakable motion.
- Use a bold continuous camera move on every beat; add impact shake on every hit.
- Generate procedural `CanvasTexture` materials and use bevels, extrusions, lathes and tubes.
- Enable `ACESFilmicToneMapping`, soft shadows and bright hemisphere + key + rim lighting.
- Keep the frame 85%+ pure 3D; let the caption layer carry the words.
- Use depth fog and additive glow instead of expensive blur passes.

**Don't**
- Don't import or copy template scenes, generic gears, dollhouses, globes or drill rigs.
- Don't use the same dark-navy sky in every video.
- Don't render a pill badge, headline, subtitle, body copy, telemetry bar, chip, footer or source line.
- Don't use a gentle pan, a static angle or a parked camera.
- Don't open on a calm establishing shot or a fade from black.
- Don't use flat single-colour boxes for hero objects, and don't fake a catalog vehicle, building, person,
  tree, rock or prop with a Lego stack.
- Don't bury the camera in a mesh, fly below `y=0` under a floating building, or look at the underside of the
  ground.
- Don't let a floating label enter the caption band (`y≈1240–1400`).
- Don't pick a mass-casualty school tragedy, a shooting or a story built on dead children.
- Don't stack two floating labels, two caption lines, or two competing focal points.
- Don't use coral for decoration; it means failure or danger.
- Don't use metric in the narration.
- Don't create a `scenes/` folder, `palette.ts`, `textures.ts`, `labels.ts`, `subjects.ts`, `rig.ts`, or one
  file per beat.
- Don't generate imagery with AI, use stock footage, or trace another creator's frames.
- Don't ship a frame you have not gated with `out/frame0.jpg` + `out/all_shots_sheet.jpg`,
  `sheet_qa.py` and `vision_qa.py`. Cap the gate at 2 vision-QA rounds; report rather than loop.

---

## 12. Quick self-check (10 seconds per frame)

1. Is the sky a story-specific atmosphere, not the same navy every episode?
2. Is this the actual subject — not a template scene, generic gear or dollhouse?
3. Is the camera mid-move (wide push-in, 90–150° sweep, low-angle, pull-back), and is something else moving?
4. Is frame 0 a wide, clear, mid-crisis shot, bright and high-contrast?
5. Is the camera outside every bounding box, above `y=0` under any structure, and is any underground shot a
   clean side cross-section?
6. Are vehicles, buildings, people, trees, rocks and props real catalog GLBs, planted on the ground?
7. Is the frame 85%+ pure 3D, with no pill, headline, subtitle, chip bar or footer?
8. Are there at most 1–2 brief floating labels, both above `y=1240`?
9. Are the hero meshes textured with procedural maps and lit by hemisphere + key + rim?
10. Are `ACESFilmicToneMapping`, soft shadows, fog and `multisampling={2}` on, with no lens blur?
11. Does this cut against the previous beat without feeling like a different channel?
