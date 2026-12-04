# Dryly Told — Dark Studio starter composition

Copy this folder to `src/videos/<slug>/`, rename the composition in `meta.json`, replace every beat in
`beats.ts`, then register it in `src/Root.tsx`.

## What is already built

- `beats.ts` — typed 10-beat plan (55 s at 30 fps) with the four scene kinds, camera moves, accents, globe pins
  and blueprint mechanism choice.
- `Story.tsx` — the composition: dark studio backdrop, star dust, studio frame, animated kicker/headline,
  evidence chips, footer, crossfades and the accent light wipe. Captions are **not** drawn here.
- `scenes/globe.tsx` — dot-matrix Earth, starfield, cyan atmosphere, amber route arcs and pulsing pins.
- `scenes/layers.tsx` — cross-section ground block, tiny house and trees, diving drill, sparks, hot-rock glow.
- `scenes/blueprint.tsx` — technical sheet with fine grid, dimension arrows, dashed amber axis, mono callouts,
  title block, moving gears / piston / valve and a scan band.
- `scenes/cutaway.tsx` — orthographic doll-house building, warm rooms, walking people, running clock chip,
  night-to-morning sky.
- `palette.ts` — the one Dark Studio palette. `textures.ts` — shared dot/halo/ring textures and easing.
- `meta.json` — the machine-readable slug/title/description the workflow reads after the build.

## Rules baked in

- **No static text or number cards.** Every beat is a live Three.js or animated vector scene.
- **No mascot, no cream paper, no plum ink, no paper textures.** The old editorial look is retired.
- **Every beat has a camera move and secondary animation.** Orbit, dive, iso pan or push; arcs, drill, gears,
  people, clock hands, sky.
- **One base colour for all four styles:** `#070B14`, with cyan `#38BDF8`, amber `#F59E0B`, coral `#EF4444`.
- **Cheap to render:** `multisampling={2}`, `THREE.Fog`, additive sprites/points, no `lensblur`.
- The headline states the claim; `body` adds a new fact and must never repeat the headline (`beats.ts` throws).
- Captions are burned once from `audio/words.json` at 56 px with 2–3 words per cue.
- Keep the beat count at 8–12 and the total at 50–58 s.

## Beat fields

| Field | Meaning |
|---|---|
| `scene` | `globe` · `layers` · `blueprint` · `cutaway` |
| `camera` | `orbit` · `dive` · `iso` · `zoom` (the scene interprets it) |
| `kicker` | mono place/date/topic line |
| `headline` | the beat's claim, uppercase, one accent word |
| `body` | a second read that adds a fact |
| `labels` | 1–4 word evidence chips |
| `accent` | `cyan` · `amber` · `coral` |
| `pins` | globe only: `{ label, lat, lon }[]`, 2–4, draw order |
| `mechanism` | blueprint only: `gears` · `piston` |
| `source` | optional footer source line |
