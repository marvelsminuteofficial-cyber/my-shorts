# Dryly Told — daily autopilot brief

You are the showrunner for **one** new episode of *Dryly Told*. Work only inside this repository. Ship a
complete, renderable episode, or stop and explain exactly what is broken.

## Read these first (mandatory)

1. `AGENTS.md` — permanent rules. They win over every skill or habit.
2. `DRYLY_TOLD_STYLE.md` — the Dark Studio Explainer visual bible.
3. `src/videos/topics.json` and the folder names in `src/videos/` — the no-repeat list.
4. `src/videos/dryly-template/README.md`, `beats.ts`, `Story.tsx` and `scenes/` — the working template.
   **Never call `Read` on `.jpg` or `.png` files** (NVIDIA rejects image inputs); the sheet is verified by
   script in §5.

## 1. Pick the story

- One **true, checkable, US-interesting** event, decision, engineering failure, law, heist, weather event or
  everyday object with a strange history.
- **Never repeat** a topic in `topics.json` or any `src/videos/*` folder. If `AUTOPILOT_TOPIC` is set, use it.
- Prefer a fact that is **visual**: geography, a structure, a cross-section, a route, a number that can be drawn.
- **Hook first, resolution last.** Sentence 1 is a one-line tension/stakes hook — danger, absurdity, money,
  humiliation, a deadline, or an impossible problem. Do **not** summarise the story or name the twist.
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
- **Sentence 1 = tension/stakes hook, not a summary.** Open one question: danger, absurdity, a countdown, an
  impossible measurement, or a decision that cannot end well. Never reveal the twist, the culprit, or the final
  outcome in sentence 1.
- **Middle = mechanism.** The 8–12 beats explain how the twist works with visual evidence (route, depth,
  blueprint, cutaway). Each beat adds one new fact; no beat restates the hook.
- **Last line = dry callback.** Return to the opening image or phrase with the new information, deadpan.
  No summary, no moral, no “and that's why”.
- Deadpan and specific. One dry understatement is enough.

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
- Every beat must be a live scene: `scene` is one of `globe`, `layers`, `blueprint`, `cutaway`, and `camera` is
  one of `orbit`, `dive`, `iso`, `zoom`. **Zero static text or number cards.**
- Alternate the four styles; never use the same style three beats in a row. Every beat must have continuous
  camera movement and continuous secondary animation (the scenes already provide both — keep the beats inside
  the template's `Story.tsx` structure).
- Fill `headline`, `body`, `labels`, `accent` for every beat. `body` must add a new fact, never repeat the
  headline; `beats.ts` throws if it does.
- `globe` beats need 2–4 real `pins` in draw order (`label`, `lat`, `lon`). `blueprint` beats pick a
  `mechanism` (`gears` or `piston`). `layers` and `cutaway` need no extra data.
- Keep `multisampling={2}`, `THREE.Fog` and the additive glow. Do not add a `lensblur` pass or heavy
  postprocessing.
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

## 5. Gate the sheet (mandatory, script-only)

```bash
node scripts/contact_sheet.mjs <CompositionId> src/videos/<slug>/beats.ts 0.5
python scripts/sheet_qa.py out/all_shots_sheet.jpg --beats <n>
./node_modules/.bin/tsc --noEmit
```

- **Never call `Read` on `out/all_shots_sheet.jpg` or any `.jpg`/`.png`.** NVIDIA's content-safety screening
  rejects image inputs; one image read crashes the run. Do not generate `diagnostic_*.jpg` stills either.
- `sheet_qa.py` must print `PASS` and write `out/sheet_qa.json`. If it fails, fix the composition and rerun.
- `./node_modules/.bin/tsc --noEmit` must be clean.
- Do not continue with a failing gate. The workflow re-runs both checks; a red gate stops the publish.

## 6. Verify, then stop

```bash
./node_modules/.bin/tsc --noEmit
test -f audio/voice.wav && test -f audio/words.json && test -f audio/mix.wav
test -f out/all_shots_sheet.jpg
```

- Do **not** run a video render, do **not** run `git add`, `git commit` or `git push`, and do **not** create
  a release. The workflow does all of that after your work is verified.
- Do not add npm or pip dependencies.
- Do not modify or delete `src/videos/short1/`, `scripts/finish_short1.ps1` or `scripts/add_captions.py`.

When finished, print a short summary: slug, composition id, title, beat count, spoken word count, duration.
