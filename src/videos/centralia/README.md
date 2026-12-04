# Dryly Told starter composition

Copy this folder to `src/videos/<slug>/`, rename the composition in `meta.json`, replace every beat in
`beats.ts`, then register it in `src/Root.tsx`.

What is already built:

- `beats.ts` — typed 10-beat plan (50–58 s at 30 fps), demo story, mascot expression per beat.
- `Story.tsx` — the composition: paper base, kicker/headline, evidence cards, polaroid, quote, receipt,
  stamp, callback, mascot corner reactions.
- `plates.tsx` — reusable paper texture, cards, pins, stamp, polaroid, dashed route, and three locked
  orthographic evidence plates: `AtlasPlate`, `CutawayPlate`, `LayersPlate`.
- `meta.json` — the machine-readable slug/title/description the workflow reads after the build.

Rules baked in:

- No captions inside the composition. Captions are burned once from `audio/words.json`.
- The pinned card never repeats the headline; it adds the next fact. `beats.ts` throws if a card echoes its headline.
- The mascot is hidden during atlas/cutaway/layers beats.
- Atlas/cutaway/layers are fixed, orthographic, palette-tinted plates — no camera moves. The atlas sits on a solid plinth.
- 1080×1920, 30 fps.

Replace the demo text, keep the structure. Delete unused plate imports if the story has no geography beat.
