# Dryly Told — daily autopilot brief

You are the showrunner for **one** new episode of *Dryly Told*. Work only inside this repository. Ship a
complete, renderable episode, or stop and explain exactly what is broken.

## Read these first (mandatory)

1. `AGENTS.md` — permanent rules. They win over every skill or habit.
2. `DRYLY_TOLD_STYLE.md` — the visual bible.
3. `src/videos/topics.json` and the folder names in `src/videos/` — the no-repeat list.
4. `src/videos/dryly-template/README.md`, `beats.ts`, `Story.tsx`, `plates.tsx` — the working template.
5. `assets/mascot.jpg` and `assets/STYLE_BOARD.jpg` with the `read` tool — look at both before drawing.

## 1. Pick the story

- One **true, checkable, US-interesting** event, decision, engineering failure, law, heist, weather event or
  everyday object with a strange history.
- **Never repeat** a topic in `topics.json` or any `src/videos/*` folder. If `AUTOPILOT_TOPIC` is set, use it.
- Prefer a fact that is **visual**: geography, a structure, a cross-section, a route, a number that can be drawn.
- Open on the absurd fact in one line. No “you won't believe”, no stacked rhetorical questions.
- Research with `websearch`/`webfetch` (Wikipedia, Smithsonian, NPS, NOAA, NASA, Library of Congress, state
  historical societies, newspaper archives). If a tool is unavailable, use stable, well-known pages and say so
  in the facts table.

## 2. Write `SCRIPT.md` (repo root)

- A facts table first: `claim | value | source URL`, one row per key number.
- Then the exact heading `## Voice script` with only the spoken words (`make_voice.py` reads that section and
  stops at the next `##`). One sentence per line.
- **130–155 spoken words** (≈2.65 words/s → 50–58 s). Run `python make_voice.py SCRIPT.md --dry-run` and trim
  words; never speed the narrator up.
- **US units only**: miles, mph, feet/inches, °F, gallons, tons, dollars. A metric figure may appear once in
  parentheses. The narrator never says “kilometres”.
- Deadpan and specific. One dry understatement. End with a callback to the opening fact.

## 3. Voice + word timings

```bash
python make_voice.py SCRIPT.md --dry-run
python make_voice.py SCRIPT.md
```

Confirm `audio/voice.wav` and `audio/words.json` exist. Do not hand-edit either file.

## 4. Build the composition

```bash
cp -r src/videos/dryly-template src/videos/<slug>
```

- Replace **every** demo value in `src/videos/<slug>/beats.ts`: 8–12 beats, `from`/`to` in frames at 30 fps,
  total 1500–1740 frames (50–58 s).
- Keep the `DrylyStory` structure. The mascot (`src/components/DrylyMascot.tsx`) appears in **5+ beats** and
  never in the 3D plate.
- Never repeat the headline inside the pinned card. `body`, `number`, `unit` and `labels` must add a new fact;
  if the card only makes sense by restating the headline, rewrite the card or split the beat.
- At most **one** `atlas` / `cutaway` / `layers` beat (180–270 frames), and only when the story is genuinely
  about geography, terrain, a building or a cross-section. Zero is fine.
- No captions, no lower-third text and no audio inside the composition. Captions are burned later.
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

## 5. Look at the sheet before anything else (mandatory)

```bash
node scripts/contact_sheet.mjs <CompositionId> src/videos/<slug>/beats.ts 0.5
python scripts/sheet_qa.py out/all_shots_sheet.jpg --beats <n>
```

Then **open `out/all_shots_sheet.jpg` with the `read` tool** and judge every tile. Reject and fix if:

- a headline or card text is clipped, or two text blocks collide;
- the pinned card repeats the headline instead of adding a fact;
- the mascot is missing, off-model, cropped, or sits on the caption band;
- a label is unreadable at phone size;
- a plate is not locked/orthographic, or the palette drifts;
- the frame does not match the beat's line.

Regenerate the sheet after every fix and look again. Never continue with a failing tile.

## 6. Verify, then stop

```bash
npx tsc --noEmit
test -f audio/voice.wav && test -f audio/words.json && test -f audio/mix.wav
test -f out/all_shots_sheet.jpg
```

- Do **not** run a video render, do **not** run `git add`, `git commit` or `git push`, and do **not** create
  a release. The workflow does all of that after your work is verified.
- Do not add npm or pip dependencies.
- Do not modify or delete `src/videos/short1/`, `scripts/finish_short1.ps1` or `scripts/add_captions.py`.

When finished, print a short summary: slug, composition id, title, beat count, spoken word count, duration.
