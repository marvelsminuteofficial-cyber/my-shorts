# DRYLY TOLD — style bible (Dark Studio Explainer)

The single visual and tonal reference for every short. If a frame does not look like it belongs in the same
documentary as the last one, it is wrong. The cloud agent never `Read`s image files; this document and the
template source are the reference.

---

## 1. The one-sentence look

**A dark studio documentary that builds the fact in front of you:** a deep-space navy field, glowing cyan
data, warm amber routes, alert coral failures — a dot-matrix Earth, a cut-open planet, a moving blueprint, or a
doll-house building, always with a camera that glides and a mechanism that keeps running.

Tone: dry, precise, quietly funny. The facts are the joke. The visuals are evidence, not decoration.

---

## 2. Palette

| Swatch | Hex | Name | Share | Use |
|---|---|---|---|---|
| ▣ | `#070B14` | deep space navy | ~60% | base field, fog, negative space |
| ▣ | `#0B1424` | raised studio panel | ~15% | plinths, panels, scrims |
| ▣ | `#38BDF8` | glowing cyan | ~14% | data, edges, water, atmosphere, secondary highlights |
| ▣ | `#F59E0B` | warm amber | ~7% | routes, pins, mechanism highlight, active caption word |
| ▣ | `#EF4444` | alert coral | ~3% | heat, failure, danger, the one alarm |
| ▢ | `#F8FAFC` | studio white | type | headlines, chips, captions |
| ▢ | `#94A7C4` | muted blue-grey | body copy, kickers, labels |

Rules:

- The base is **always** `#070B14`. Every style shares it so four visual languages read as one film.
- Cyan is the voice of data and structure; amber is the voice of motion and consequence; coral is rationed to
  the actual failure or danger. One coral event per beat at most.
- No cream paper, plum ink, cork, manila, mustard gold, or mascot palette anywhere. Those are retired.
- No pure black fills. Shadows are the base colour, darkened.
- Glow is additive light on emissive geometry (points, sprites, emissive materials). Never a heavy lens blur.
- Gradients are allowed only as atmosphere: sky, scrims, vignette, scan bands. Never as a decorative panel fill.

---

## 3. Canvas and safe zones (1080 × 1920, 30 fps)

```
┌──────────────────────────────┐  y=0
│  studio frame / registration │  y=26
│  kicker + headline           │  y=92 … 520
│                              │
│        LIVE SCENE            │  y=520 … 1180
│   (globe / layers / sheet /  │
│    cutaway, full bleed)      │
│                              │
│  burned caption band         │  y≈1230 … 1380
│  evidence chips              │  y≈1420 … 1480
│  footer / source / scene id  │  y≈1860
└──────────────────────────────┘  y=1920
```

- Side margins 72 px; the frame rule sits 26 px from the edge.
- Headline block is top-left, max width 936 px, 3 lines maximum.
- The scene is **full-bleed** behind the type; scrims (not boxes) keep the top and bottom readable.
- Captions are burned later at `MarginV 620`; the composition draws no captions and no lower-third dialogue.
- Labels are horizontal chips, never rotated, never smaller than 18 px at 1080 wide.
- Keep the bottom 120 px free of critical content for platform UI.

---

## 4. The four visual languages

Every beat is one of these four. All four are live Remotion + Three.js (Blueprint is a live vector sheet),
all four use the same palette, and all four keep moving. No static text cards, no number-on-paper cards.

### 4.1 Globe Arcs

- A dot-matrix Earth: 2,000–3,000 points on a Fibonacci sphere, ocean dim cyan, land bright cyan, additive.
- Starfield shell behind it, a cyan atmosphere halo, a thin scanning ring.
- 2–4 pins in amber; consecutive pins are joined by quadratic Bézier arcs that draw on and carry a comet.
- Globe rotation ~0.2 rad/s; camera orbits at radius ~5.7 with a slow tighten; never a still frame.
- Use for geography, origin, distance, routes and consequence. Pins must be real places in the story.

### 4.2 Deep Layers

- A 4-unit cross-section block: topsoil, clay, navy rock, glowing coral hot rock; a tiny house and trees on top.
- A drill line pushes down through the beat; the camera dives with the tip and the FOV tightens (46° → 32°).
- Sparks climb the hole; the hot layer pulses; edge lines stay cyan and technical.
- Use for ground, heat, depth, tunnels, aquifers, anything under the surface.
- The drill must reach a new layer before the beat ends; the camera never leaves the block.

### 4.3 Blueprint

- `#06182B` sheet, 30 px fine grid + 150 px major grid, pale `#BFE9FF` line work.
- Dimension lines with real arrowheads, a dashed amber reference axis, mono callouts, a title block.
- The mechanism actually moves: meshing gears, a stroking piston, a turning valve, a live readout.
- The sheet drifts under a slow push (1.04 → 1.115) and a scan band crosses it.
- Use for rules, timing, engineering, cause and effect, “how it was supposed to work”.

### 4.4 Iso Cutaway

- Orthographic doll-house building: three floors, back and left walls, front and right cut open.
- Warm rooms, cyan slab edges, tiny people walking, furniture, ceiling strips, a clock chip with running hands.
- The sky turns from night navy to morning amber across the beat; the room lights come up in order.
- Camera is isometric with a slow pan (±0.1 rad) and a breathing zoom; never a locked plate.
- Use for interiors, institutions, stadiums, hospitals, “what happened inside”.

---

## 5. Camera and motion law

- **Every beat has continuous camera movement.** Orbit, dive, push, or iso pan. No locked-off shots.
- **Every beat has continuous secondary animation.** Rotating Earth + arcs, drill + sparks, gears + piston,
  walking people + clock hands + sky. If nothing moves, the beat is broken.
- Easing is cubic or spring, never linear robot pans. Combine a slow base move with a small sine drift.
- The picture changes every **2.5–3.5 s** even inside a beat: a new arc, a new layer, a new gear phase, a
  light change. A 5.5 s beat must contain at least two visual events.
- Transitions: a 16-frame crossfade between scenes plus a skewed light wipe in the accent colour. The shared
  `#070B14` base and the wipe make four styles feel like one documentary.
- Depth comes from `THREE.Fog` and painted scrims. Keep `multisampling={2}`. **No heavy `lensblur` pass.**
- Never clip the camera into geometry; never let text sit on a busy high-contrast area without a scrim.

---

## 6. Type and chrome

| Role | Size | Weight | Case | Colour |
|---|---|---|---|---|
| Caption (burned later) | 56 px | Black | UPPER | white + amber/cyan active word |
| Kicker | 23 px, tracking 4.2 | Mono Bold | UPPER | muted blue-grey |
| Headline | 60–90 px | Black | UPPER | white, one accent word |
| Supporting line | 31 px | SemiBold | Sentence | muted blue-grey |
| Evidence chip | 19 px, tracking 1.6 | Mono Bold | UPPER | white |
| Footer / source | 14–17 px | Mono Bold | UPPER | white 40–55% |

- Headlines are heavy grotesque (Inter Black), tight tracking, left aligned, never centred.
- One word per headline is the accent colour: the number if there is one, otherwise the longest word.
- Kicker: a small accent square, a mono line, and a short accent rule that draws in.
- Chips: dark translucent panel, 1 px accent border, a 5 px accent square, mono text.
- Footer: `DRYLY TOLD` left; scene number + style right; source above it when present.
- No rounded-rectangle “YouTube” furniture, no emoji, no drop-shadow app cards, no duplicated text.

---

## 7. Beat grammar (8–12 beats, 50–58 s)

| # | Beat | Scene | What changes on screen |
|---|---|---|---|
| 1 | Hook | Globe or Layers | a route draws / the drill bites; stakes in one line |
| 2 | Place + scale | Globe or Layers | camera tightens, second pin or second layer |
| 3–5 | Escalation | alternate the four | each beat adds one fact and one new visual event |
| 6 | The turn | Blueprint or Cutaway | the mechanism fails / the room reacts |
| 7 | Receipt | Blueprint or Cutaway | the clock, the rule, the document made visible |
| 8 | Explanation | Layers or Globe | the cause shown as depth or distance |
| 9 | Consequence | Globe or Blueprint | the standard, the law, the rebuilt course |
| 10 | Callback | Globe | return to the opening route, changed |

- One idea per beat. If a beat needs two headlines, split it.
- Alternate styles; never use the same style three beats in a row.
- Hook first, resolution last. Sentence 1 opens a question and never reveals the twist.
- The scene changes 0–3 frames before its line lands.
- The last line is a dry callback, not a summary and not a moral.

---

## 8. Copy hierarchy — say it once

- The headline states the beat's claim. The supporting line is a **second read**: evidence, a number, a quote,
  or the consequence. It must add a fact the headline does not state.
- **Never repeat the headline in the supporting line, chips, or body copy.** `beats.ts` throws at build time
  if a beat echoes its headline.
- If the supporting line only makes sense by restating the headline, rewrite it or split the beat.
- Chips are labels, not sentences: 1–4 words, uppercase, no punctuation.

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
- SFX: arc whoosh, drill servo, blueprint pen ticks, relay clicks, room tone, one low hit at the turn.
- Music ducks −3 dB under speech using `words.json` spans; SFX sit −6 dB; voice unchanged.
- Master ≈ −15 LUFS, true peak ≤ −1.5 dBTP, 48 kHz stereo, **0.5 s fade-out at the very end**.

---

## 11. Do / don't

**Do**
- Let one strong live visual carry a beat; keep the type short.
- Put the number and its unit in the same frame as the claim.
- Match every scene to the `#070B14` base, the same accents and the same type.
- Keep labels horizontal, readable, and inside the safe zone.
- Use depth fog and additive glow instead of expensive blur passes.

**Don't**
- Don't ship a static card, a mascot, a paper texture, or a cream/plum frame.
- Don't use a locked camera or a linear robot pan.
- Don't repeat the headline in the supporting line.
- Don't stack two headlines, two caption lines, or two competing focal points.
- Don't use coral for decoration; it means failure or danger.
- Don't use metric in the narration.
- Don't generate imagery with AI, use stock footage, or trace another creator's frames.
- Don't ship a frame you have not gated with `out/all_shots_sheet.jpg` + `sheet_qa.py`.

---

## 12. Quick self-check (10 seconds per frame)

1. Deep navy base with cyan/amber/coral accents? (not cream, not plum, not grey)
2. Is the camera moving, and is something in the scene moving besides the camera?
3. One focal idea, one headline, one supporting line?
4. Does the supporting line add a fact instead of echoing the headline?
5. Is coral rationed to the actual failure?
6. Caption band clear, chips above it, footer below it?
7. If 3D: fog on, `multisampling={2}`, no lens blur, no clipping, no 3D text?
8. Would this cut against the previous beat without feeling like a different channel?
