# Dryly Told — legacy template (reference only, do not copy)

> **Do not copy this folder.** `AGENTS.md` and `DRYLY_TOLD_STYLE.md` ban `cp -r src/videos/dryly-template` and
> ban importing or adapting its scenes. New episodes build bespoke scenes from scratch in
> `src/videos/<slug>/scenes/` for their own subject.

This folder is kept only as a reference for four things:

- the palette constants in `palette.ts` (colours and alpha helpers, not the dark-navy base),
- font loading in `Story.tsx`,
- the shape of the `BEATS` manifest in `beats.ts` (`id`, `from`, `to`, `scene`, `camera`),
- the QA plumbing (`contact_sheet.mjs` reads `id`/`from`/`to`).

Everything else here is **legacy**. The old dark studio look — one `#070B14` sky, kicker/headline stack,
evidence chips, footer and the four prebuilt scenes — is retired and must not be reproduced.

## What new episodes must do instead

- Pick a story atmosphere palette (bright coastal daylight, golden-hour desert, stormy teal, industrial slate,
  icy arctic, wildfire amber, forest green or night city violet). Never reuse the same navy sky.
- Build one continuous 3D world and travel through it: wide establishing shot → tight detail → wide aftermath.
- Use a bold continuous camera move on every beat (wide push-in or 90–150° sweep). No parked camera.
- Frame 0 is mid-crisis, bright and already moving.
- Generate procedural `CanvasTexture` materials (concrete, brushed steel, wood grain, hazard stripes, water
  ripples, terrain contours) and use extrusions, lathes, tubes and bevels — no flat single-colour boxes.
- Enable `ACESFilmicToneMapping` at exposure `1.15`, soft shadows, hemisphere ≥ 1.2, key directional ≥ 2.5,
  a coloured rim light and `multisampling={2}`. No heavy `lensblur`.
- Render **no persistent text**. No pill badge, headline, subtitle, body copy, telemetry bars, chips, footer or
  source line. At most 1–2 ultra-brief floating labels may appear inside the 3D space.
- Captions are burned later from `audio/words.json` at 56 px with 2–3 words per cue.

The `BEATS` entries in a new episode need only `id`, `from`, `to`, `scene` and `camera`. `scene` is a bespoke
scene id you define, not one of the four legacy ids in this folder.
