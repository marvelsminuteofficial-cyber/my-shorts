# DRYLY TOLD — style bible (Dark Studio Explainer)

The single visual and tonal reference for every short. If a frame does not look like it belongs in the same
documentary as the last one, it is wrong. The cloud agent never `Read`s image files; this document and the
QA scripts are the reference.

---

## 1. The one-sentence look

**A dark studio documentary that builds the actual thing in front of you:** a deep-space navy field, glowing
cyan data, warm amber routes, alert coral failures — and a bespoke miniature of the story's real subject, shot
with a camera that pushes, orbits, dives and shakes. No borrowed scene, no generic stand-in.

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

- The base is **always** `#070B14`. Every bespoke scene shares it so the film reads as one documentary.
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
│        LIVE SCENE            │  y=520 … 1240
│  bespoke 3D/2D subject       │
│  telemetry + chips end here  │  y≤1240
│                              │
│  burned caption band         │  y≈1240 … 1400
│  footer / source / scene id  │  y≈1860
└──────────────────────────────┘  y=1920
```

- Side margins 72 px; the frame rule sits 26 px from the edge.
- Headline block is top-left, max width 936 px, 3 lines maximum.
- The scene is **full-bleed** behind the type; scrims (not boxes) keep the top and bottom readable.
- Captions are burned later at `MarginV 620`; the composition draws no captions and no lower-third dialogue.
- **All Blueprint/telemetry/HUD callouts and evidence chips must finish above `y=1240` or be omitted.** The
  band `y≈1240–1400` is reserved for burned captions, so no label may enter it.
- Labels are horizontal chips, never rotated, never smaller than 18 px at 1080 wide.
- Keep the bottom 120 px free of critical content for platform UI.

---

## 4. Bespoke scenes — build the real thing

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

Each scene file lives in `src/videos/<slug>/scenes/` and exports one component. `Story.tsx` maps the beat's
`scene` id to that component. If a beat cannot show the real mechanism, build the closest physical model of it.
A generic stand-in is a failed beat.

---

## 5. Cinematic camera and motion law

- **Dramatic camera choreography in every beat.** Use at least one of: snap push-in (FOV/dolly slams in
  8–14 frames), sweeping 90–180° orbital arc, low-angle hero tilt, pull-back reveal, or crash zoom. Combine two
  where the beat allows. No gentle pans, no static angles, no locked plates.
- **Impact shake is mandatory.** Every explosion, collision, burst or collapse drives `shakeX`/`shakeY` with a
  decaying amplitude (`sin(t*90)` / `cos(t*77)`, 10–16 frames) and a 2–4 frame exposure flash.
- **Every beat has continuous secondary animation.** The real mechanism, particles, debris, water, smoke or
  crowd keeps moving. If only the camera moves, the beat is broken.
- **Rim light every hero object.** A strong cyan/amber back light plus a low fill so the silhouette reads on
  `#070B14`. No flat lighting.
- **At least one dynamic particle system per beat** — sparks, dust, water, smoke or debris — tied to the story.
- Easing is cubic or spring with overshoot allowed, never a linear robot move.
- The picture changes every **2.5–3.5 s** even inside a beat: a new break, a new layer, a new spark burst, a
  light change. A 5.5 s beat must contain at least two visual events.
- Transitions: a 16-frame crossfade between scenes plus a skewed light wipe in the accent colour. The shared
  `#070B14` base and the wipe make the film feel like one documentary.
- Depth comes from `THREE.Fog` and painted scrims. Keep `multisampling={2}`. **No heavy `lensblur` pass.**
- **Overlay safe line:** all Blueprint/telemetry/HUD callouts and chips finish above `y=1240` or are omitted.
  The band `y≈1240–1400` is reserved for burned captions.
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
- Footer: `DRYLY TOLD` left; scene number + scene id right; source above it when present.
- No rounded-rectangle “YouTube” furniture, no emoji, no drop-shadow app cards, no duplicated text.

---

## 7. Beat grammar (8–12 beats, 50–58 s)

| # | Beat | Bespoke scene | What changes on screen |
|---|---|---|---|
| 1 | Hook | the real subject, wide | a snap push-in; stakes in one line |
| 2 | Place + scale | the real place or route | an orbital arc exposes scale; second pin or layer |
| 3–5 | Escalation | the actual mechanism | each beat adds one fact and one new physical event |
| 6 | The turn | the failure point | impact shake, flash, debris |
| 7 | Receipt | the record or instrument | the clock, rule or document made visible |
| 8 | Explanation | the cause | a pull-back or dive shows how it happened |
| 9 | Consequence | the aftermath or standard | the rebuilt thing, the law, the new route |
| 10 | Callback | the opening subject, changed | return to the first image with the new fact |

- One idea per beat. If a beat needs two headlines, split it.
- Change visual scale and subject every beat; never reuse the same stand-in three beats in a row.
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
- Build the actual subject for every beat: the real pipe, roof, vault, levee, room or instrument.
- Let one strong live visual carry a beat; keep the type short.
- Put the number and its unit in the same frame as the claim.
- Use a dramatic camera move and rim light on every beat; add impact shake on every hit.
- Match every scene to the `#070B14` base, the same accents and the same type.
- Keep labels horizontal, readable, and above `y=1240`.
- Use depth fog and additive glow instead of expensive blur passes.

**Don't**
- Don't import or copy template scenes, generic gears, dollhouses, globes or drill rigs.
- Don't ship a static card, a mascot, a paper texture, or a cream/plum frame.
- Don't use a gentle pan, a static angle or a locked camera.
- Don't let telemetry or chips enter the caption band (`y≈1240–1400`).
- Don't pick a mass-casualty school tragedy, a shooting or a story built on dead children.
- Don't repeat the headline in the supporting line.
- Don't stack two headlines, two caption lines, or two competing focal points.
- Don't use coral for decoration; it means failure or danger.
- Don't use metric in the narration.
- Don't generate imagery with AI, use stock footage, or trace another creator's frames.
- Don't ship a frame you have not gated with `out/all_shots_sheet.jpg` + `sheet_qa.py`.

---

## 12. Quick self-check (10 seconds per frame)

1. Deep navy base with cyan/amber/coral accents? (not cream, not plum, not grey)
2. Is this the actual subject — not a template scene, generic gear or dollhouse?
3. Is the camera doing something dramatic (push-in, orbit, low-angle, pull-back), and is something else moving?
4. One focal idea, one headline, one supporting line?
5. Does the supporting line add a fact instead of echoing the headline?
6. Is coral rationed to the actual failure, and does every impact shake the camera?
7. Caption band clear, telemetry above `y=1240`, footer below it?
8. If 3D: rim light on, fog on, `multisampling={2}`, particles alive, no lens blur, no clipping, no 3D text?
9. Would this cut against the previous beat without feeling like a different channel?
