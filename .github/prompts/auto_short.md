# Dryly Told — daily autopilot brief

You are the showrunner for **one** new episode of *Dryly Told*. Work only inside this repository. Ship a
complete, renderable episode, or stop and explain exactly what is broken.

## Read these first (mandatory)

1. `AGENTS.md` — permanent rules. They win over every skill or habit.
2. `DRYLY_TOLD_STYLE.md` — the Dark Studio Explainer visual bible.
3. `src/videos/topics.json` and the folder names in `src/videos/` — the no-repeat list.
4. `src/videos/dryly-template/` — reference only for the palette, font loading, the `BEATS` manifest shape and
   the QA plumbing. **You must not copy or import its scenes.** **Never call `Read` on `.jpg` or `.png` files**
   (NVIDIA rejects image inputs); the sheet is verified by script in §5.

## 1. Pick the story

- One **true, checkable, US-interesting** event, decision, engineering failure, law, heist, weather event or
  everyday object with a strange history.
- **Never repeat** a topic in `topics.json` or any `src/videos/*` folder. If `AUTOPILOT_TOPIC` is set, use it.
- **Ad-safe topics only.** No mass-casualty school tragedies, shootings, terrorist attacks or stories built on
  dead children — they trigger YouTube Limited Ads. Pick wild non-fatal engineering fails, daring heists,
  bizarre disasters, weird true mysteries, record attempts, animal escapes or infrastructure near-misses. If
  danger is the point, keep the harm non-fatal and show the mechanism and aftermath, never bodies or funerals.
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

## 4. Build the composition — bespoke scenes only

Create `src/videos/<slug>/` yourself. **Do not** `cp -r src/videos/dryly-template`, **do not** import
`../dryly-template/scenes/*`, and **do not** reuse generic gears, pistons, dollhouses, globes or drill rigs.
The template is reference only for palette constants, font loading, the `BEATS` manifest shape and the QA
plumbing.

- Write a `beats.ts` manifest: 8–12 beats, `from`/`to` in frames at 30 fps, total 1500–1740 frames (50–58 s).
  `scene` is a bespoke scene id you define (e.g. `"pipe-run"`, `"crawlspace"`, `"switch-panel"`, `"roof-blast"`),
  not one of the template's prebuilt four. `contact_sheet.mjs` only reads `id`, `from`, `to`.
- Write every scene component from scratch in `src/videos/<slug>/scenes/`, modelling the story's actual subject:
  the real pipes, valves, crawlspaces, switches, roofs, vehicles, terrain, rooms or instruments. Build the
  mechanism that failed, the space it failed in, and the consequence. **Zero static text or number cards.**
- Every beat needs a dramatic camera move (snap push-in, 90–180° orbital arc, low-angle hero tilt, pull-back
  reveal or crash zoom) plus camera-shake (`shakeX`/`shakeY`) on impacts. No gentle pans, no static angles.
- Every beat needs rim lighting, `THREE.Fog`, at least one dynamic particle system (sparks, dust, water, smoke,
  debris) and continuous secondary animation. Keep `multisampling={2}`; no heavy `lensblur`.
- All Blueprint/telemetry/HUD callouts and chips must finish above `y=1240` or be omitted. The band
  `y≈1240–1400` is reserved for burned captions.
- Fill `headline`, `body`, `labels`, `accent` for every beat. `body` must add a new fact, never repeat the
  headline.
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
- Do not import or copy `src/videos/dryly-template/` scenes, generic gears or dollhouses. Every scene must be
  bespoke to this story.
- Do not add npm or pip dependencies.
- Do not modify or delete `src/videos/short1/`, `scripts/finish_short1.ps1` or `scripts/add_captions.py`.

When finished, print a short summary: slug, composition id, title, beat count, spoken word count, duration.
