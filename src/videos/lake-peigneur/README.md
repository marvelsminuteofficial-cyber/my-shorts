# Lake Peigneur — Dark Studio Explainer episode

True story: the 1980 Texaco drill that broke into a salt mine under Lake Peigneur, Louisiana.

- `beats.ts` — 10-beat plan (57 s at 30 fps) in the shared schema: `scene` (`globe` · `layers` ·
  `blueprint` · `cutaway`), `camera`, `accent`, globe `pins`, blueprint `mechanism`.
- `Story.tsx`, `palette.ts`, `textures.ts`, `scenes/` — the Dark Studio engine copied from
  `src/videos/dryly-template/`.
- `meta.json` — slug, composition id, title and description read by the workflow.

Every beat is a live Remotion + Three.js scene with a camera move and secondary animation. No mascot, no
paper cards, no static text plates. Captions are burned later from `audio/words.json`; the composition draws
none. See `AGENTS.md` and `DRYLY_TOLD_STYLE.md` for the permanent rules.
