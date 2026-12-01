# DRYLY TOLD — style bible

The single visual and tonal reference for every short. Pair this with `assets/STYLE_BOARD.jpg` and
`assets/mascot.jpg`. If a frame does not look like it belongs on that style board, it is wrong.

---

## 1. The one-sentence look

**A bored fact-checker's evidence board came to life:** warm cream paper, plum ink, red pins and dashed routes,
polaroids and stamps, with a navy-cap deadpan mascot reacting — and, only when the story needs a map or a
cross-section, one clean low-poly atlas or cutaway in the same palette.

Tone: dry, precise, quietly funny. The facts are the joke. The mascot is the audience's poker face.

---

## 2. Palette

| Swatch | Hex | Name | Share | Notes |
|---|---|---|---|---|
| ▢ | `#F5EFE6` | warm cream paper | ~55% | background, cards, polaroid borders |
| ▣ | `#241726` | dark plum ink | ~25% | linework, type, mascot outline, silhouettes |
| ▣ | `#D94E41` | editorial red | ~8% | pins, routes, stamps, one alarm accent |
| ▣ | `#2E6F73` | muted teal | ~7% | secondary arrows, water, factual labels |
| ▣ | `#E8A838` | mustard gold | ~5% | caption keyword, highlighter, small seals |
| ▢ | `#C9A46A` | cork | support | evidence board only |
| ▢ | `#E8D8B8` | manila | support | folders, secondary paper |
| ▢ | `#FFFDF8` | chalk white | support | polaroid photo area, paper highlights |

Rules:

- Red is the loudest colour and is **rationed**: one red element per composition area, plus the caption never
  uses red. If two reds fight, one becomes plum.
- Teal is the quiet counter-voice: water, “before” arrows, secondary facts.
- Gold is a marker, not a fill: keyword, underline, small circled number. Never large gold panels.
- No colour outside this table except skin/cream in the mascot (#FBF6DC highlight, #EFE7C8 shade) and
  photographic colours inside a polaroid, which are desaturated and warm.
- Shadows are plum hatching at 15–30% opacity, never grey or black.

---

## 3. Canvas and safe zones (1080 × 1920, 30 fps)

```
┌──────────────────────────────┐  y=0
│  editorial margin 64 px      │
│  ┌────────────────────────┐  │  y=64
│  │  label strip / kicker  │  │
│  │                        │  │
│  │      MAIN EVIDENCE     │  │  y=220 … 1180
│  │      (card / map /     │  │
│  │       polaroid / 3D)   │  │
│  │                        │  │
│  │   mascot lower corner  │  │  y=980 … 1380
│  ├────────────────────────┤  │
│  │  CAPTION ZONE          │  │  y=1400 … 1620
│  │  one line, 2–4 words   │  │
│  └────────────────────────┘  │
│  source / episode mark       │  y=1760
└──────────────────────────────┘  y=1920
```

- Side margins ≥ 64 px; top ≥ 64 px; keep platform UI (right rail, bottom 280 px) free of critical content.
- Caption baseline sits around y = 1560; cap height 58–74 px; max width 88%.
- Mascot in a corner: head 22–32% of frame height, anchored left or right, shoulders cropped by the frame.
  Reaction close-up: head 55–70% of frame height, centred slightly off-axis, captions still clear.
- Main evidence panel occupies 60–75% of the width; unused space is paper, not clutter.
- Registration crosshairs and thin border rules sit at 32 px from the edge, like a print proof.

---

## 4. 2D construction recipes

### 4.1 Paper base

1. Fill `#F5EFE6`.
2. Add a procedural grain: per-pixel noise ±3–5%, blurred 0.6 px, multiplied. Add 2–3 faint long fibres
   (1 px, 4% opacity) and a barely visible warm blotch at 2–3% opacity.
3. Optional deckle edge: a 2–3 px irregular cream border, no drop shadow.
4. No vignette. No radial gradient. No “cinematic” colour grade.

### 4.2 Ink line

- Colour `#241726`, never `#000`.
- Variable width: 5–7 px outer contour at 1080 wide, 2–3 px interior detail, 1–2 px hatching.
- Ends rounded, joins rounded. Slight wobble (±0.5 px) so it reads hand-inked, not CAD.
- Shading is hatching or a flat plum tint at 18%; no soft gradients, no inner glow.
- Every object gets an ink outline, including paper cards and polaroids.

### 4.3 Polaroid

- White border `#FFFDF8`, 18 px sides, 54 px bottom; 3 px plum outline; corner radius 3 px (almost square).
- Photo area: desaturated warm image or a flat 2–3 colour illustration; add a faint horizontal sheen at 4%.
- Hand-written caption in the bottom border, plum, 26–30 px, slightly rotated (−2° to +2°).
- Tape: two manila strips at 35% opacity, rotated ±8°, or one red pin at the top centre.
- It may be pinned to the board, held by the mascot, or slid in from the frame edge.

### 4.4 Red push-pin

- Head: circle 26–34 px, `#D94E41` with a 4 px plum outline and a small white specular dot at 10 o'clock.
- Neck: 8 px stem, 10 px long; tiny plum shadow ellipse under the head.
- Pin drop: 4–6 frames, ease-in, 1-frame overshoot of 1.5 px, tiny paper bounce. No big spring.

### 4.5 Dashed route

- Stroke `#D94E41`, 7 px, dash 16/12, rounded caps, slight hand wobble.
- Draw-on animation over 12–20 frames, left to right or origin to destination.
- Arrowhead: two 18 px strokes at 35°, not a filled triangle.
- Teal is used for the “actual” or “before” route when red is the claim/legend.

### 4.6 Rubber stamp

- Rotated −8° to +6°, 4–5 px outline, slightly broken ink (mask 3–5% noise).
- Text: heavy sans, uppercase, letter-spaced; “TRUE”, “VERIFIED”, “CASE CLOSED”, “PAID”, “DENIED”.
- Press animation: scale 1.12 → 1.0 in 3 frames, 1-frame paper squash, small dust puff (3 dots).
- One stamp per short, at the receipt or final button. Not decoration on every card.

### 4.7 Evidence board / corkboard

- Cork `#C9A46A` with 2–4% speckle, 1 px darker fibres, thin plum frame.
- Cards are manila `#E8D8B8` or cream, pinned at corners, slightly rotated (±3°).
- Red string connects 2–4 pins, 3 px, slack curve (quadratic), sag 8–16 px.
- Keep the board readable: max 5 cards, max 6 labels, one focal card.

### 4.8 Labels and kickers

- Kicker strip: plum rectangle, cream uppercase text, 28–34 px, letter-spacing 2 px. Sits above the subject.
- Fact label: cream card, 3 px plum outline, 24–30 px text, one gold underline for the key number.
- Date chips: manila tab with a punched hole, plum mono text; never a rounded pill.
- Source line: 22–26 px mono, 70% plum, bottom-left, e.g. `SOURCE: NATIONAL ARCHIVES, 1919`.

### 4.9 Copy hierarchy — say it once

- The headline above the panel states the beat's claim. The pinned card underneath is a **second read**:
  evidence, a number, a quote, or the consequence.
- **Never repeat the headline inside the pinned card** — not the whole line, not a long phrase from it, not the
  same words split across a label and a big number. The viewer has already read it.
- The card must add a fact the headline does not state. If the card only makes sense by restating the headline,
  the beat is split wrong; rewrite the card or cut the beat.
- This applies to `body`, `number`, `unit`, `labels`, and any hard-coded card line in `Story.tsx`.

---

## 5. The mascot

### 5.1 Exact geometry (front view, 2D vector)

Design canvas 600 × 800. Head is an upright bean/egg: narrower at the top, widest at 55% height, softly
squared chin. Shoulders are a navy trapezoid cropped by the frame.

| Part | Spec |
|---|---|
| Head fill | `#FBF6DC` (cream), 6 px plum outline |
| Head shade | `#EFE7C8` flat crescent on the right cheek, 18% |
| Cap | navy `#2C3444`, 5 px plum outline, wide soft dome, short brim to the viewer's right; a small button on top; two seam curves |
| Cap band | darker navy `#232A38`, 10 px, follows the brim |
| Eyes | two large cream-white almonds `#FFFDF8`, 5 px plum outline, heavy upper lids covering 45–55% of the eye, plum pupils offset slightly to the viewer's left, tiny white catchlight |
| Brows | 3 px plum, flat or one raised; never both angry |
| Mouth | one 34–46 px horizontal plum stroke, 4 px, slight down-turn; opens to a small dark O only when alarmed |
| Collar | navy `#2C3444`, two pointed lapels, 5 px plum outline, cream shirt notch |
| Hands | simple cream mittens with 4 px plum outline, only when holding a prop |

Never add: hair, ears, nose, teeth, blush, sweat drops, anime sparkles, eyebrows floating off the head, a
different hat, a different head shape, or a visible neck.

### 5.2 Expressions

| Name | Eyes | Brows | Mouth | Body |
|---|---|---|---|---|
| `deadpan` | half-lidded, pupils centred | flat | flat line | still, slow blink |
| `skeptical` | one eye narrower, pupils to the side | one raised | short flat line | head tilt 2° |
| `alarmed` | wide circles, pupils small | both high | small O | lean back 3°, cap lifts 2 px |
| `explaining` | normal, blink | flat | small open line | one mitten up, cap tilt |
| `sipping` | half-lidded | flat | hidden by mug | mug at mouth, steam curl |
| `smug` | half-lidded, pupils to camera | one low | 8 px upward tick on one side | shoulders settle |
| `exhausted` | almost closed | flat | flat line | slow 12-frame blink, head drop 4 px |

Reaction timing: the expression changes 0–3 frames **before** the motivating word, holds through the phrase,
then relaxes. Blink every 4–6 s. Never lip-sync.

### 5.3 Placement

- Default: lower-left or lower-right corner, shoulders cropped, face clear of the caption.
- It can peek from behind a card, hold a polaroid, pin a note, sip from a mug, or stand at the edge of a map.
- In a reaction close-up, the background simplifies to paper + one label; no competing evidence.
- At least one close-up per short, usually on the turn or the callback.

---

## 6. Type scale (1080 × 1920)

| Role | Size | Weight | Case | Colour |
|---|---|---|---|---|
| Caption | 62–74 px | Black | UPPER | white + one gold keyword |
| Kicker | 30–34 px | ExtraBold | UPPER | cream on plum |
| Headline | 78–110 px | Black | UPPER | plum |
| Fact number | 120–180 px | Black | — | plum or red |
| Label | 24–30 px | Bold | UPPER | plum |
| Hand note | 26–32 px | Medium | Sentence | plum |
| Source | 22–24 px | Mono Bold | UPPER | plum 70% |

Caption face: a heavy grotesque (Inter Black class). No outline blur, no glow, no second copy underneath.
Outline: 6–8 px plum, single pass; optional 2 px cream inner keyline for separation on busy paper.

---

## 7. Beat grammar (8–12 beats, 50–58 s)

| # | Beat | Picture | Mascot |
|---|---|---|---|
| 1 | Hook | the absurd fact as an evidence card / headline, one number circled | alarmed, then deadpan |
| 2 | Place + time | map plate or postcard, date chip, source line | skeptical |
| 3–5 | Escalation | three concrete evidence cards: object, measurement, quote | deadpan → explaining → skeptical |
| 6 | The turn | the failure/decision; red route or cutaway | alarmed |
| 7 | 3D evidence (optional) | Low-Poly Atlas / Iso Cutaway / Deep Layers, locked camera | not in 3D; cut back to it |
| 8 | Receipt | document/polaroid/source stamp | smug or exhausted |
| 9 | Explanation | one analogy on a clean card, 2–3 labels max | explaining |
| 10 | Consequence | rule/law/aftermath card | deadpan |
| 11 | Callback | return to the hook image, changed | smug or sipping |
| 12 | Button | stamp + source, 1.2–2 s hold | deadpan stare |

Every beat gets one idea. If a frame needs two headlines to make sense, split the beat.
The picture changes 0–3 frames before its line; the mascot reacts before the word, not after.

---

## 8. The 3D evidence beat

One 6–9 s beat (or two 4 s beats) per short, only for geography/terrain/building/earth cross-sections.

### 8.1 Low-Poly Atlas

- A map plate 1.4:1, extruded terrain (8–14 height steps), flat-shaded triangles, no smooth normals.
- Palette: paper base, teal water, manila land, plum contour lines, red route, gold pins.
- Camera: orthographic, 28° elevation, fixed; optional 1.5% dolly-in over the beat.
- Overlay: dashed red route drawing on, 2–3 labels, a north arrow, a scale bar in **miles**.
- Paper grain and a thin plum frame over the render so it sits on the board.

### 8.2 Iso Cutaway

- A building/vehicle/tank block cut on two faces, interior visible as flat rooms/levels.
- Orthographic 3/4 view, 25–30° elevation, no interior camera move.
- Cut faces get a manila “section” fill and plum hatching; labels point with 1 px leaders.
- Explode by translating 2–3 slabs apart by 4–8% of the model height, then settle.

### 8.3 Deep Layers

- 5–8 stacked strata slabs (soil, clay, rock, aquifer, tunnel) with irregular low-poly edges.
- Orthographic side/iso view; layers lift vertically 40–120 px apart, hold, settle.
- Labels sit in the paper margin, not on the slabs; one gold depth marker in feet.
- Water/aquifer uses muted teal at 70%; never glossy.

### 8.4 Forbidden in 3D

Free-orbit cameras, first-person walkthroughs, perspective interiors, camera clipping, motion blur, bloom,
screen-space reflections, glossy PBR, HDRI reflections, 3D people, 3D mascots, 3D text, floating particles.

---

## 9. Motion and transitions

- Default shot length 2.0–4.5 s; hook 1.8–2.4 s; 3D beat 6–9 s; final button 1.2–2.0 s.
- Entrances: card slides 40–80 px with 6–8 frame ease-out; polaroid drops with a 1-frame bounce; pin presses.
- Exits: paper wipe (a cream card sweeps 12 frames), hard cut on a beat, or match cut on the same object.
- Camera in 2D: 100–104% slow push or 20–40 px drift; never both plus rotation.
- Impact: 2–3 frame 1–2 px jitter + one SFX; no long shake.
- Text never animates letter-by-letter; it appears as a printed block or is revealed by a wipe.
- No crossfades longer than 6 frames. No zoom-blur transitions. No whoosh on every cut.

---

## 10. Captions

- Source: `audio/words.json` only.
- One line, 2–4 words, uppercase, heavy grotesque, white `#FFFDF8`; exactly one keyword in gold `#E8A838`.
- 6–8 px plum outline, single pass. No second copy, no shadow layer, no background box.
- Chunked on breath/punctuation, not every single word. The spoken word is the one highlighted.
- Position: centred, baseline ≈ y 1560, max width 88%, never over the mascot's eyes.
- Burned once into the final mux; the Remotion composition contains no caption text.

---

## 11. Sound world

- Score: dry felt piano, marimba, pizzicato, soft brushed pulse; 70–95 BPM; sparse, 2–4 instruments.
- SFX: paper slide, pin tap, stamp thud, typewriter key, card flip, mug clink, low room tone.
- The turn gets one restrained rising two-note motif, not a braam.
- Music ducks −3 dB under speech using `words.json` spans; SFX sit −6 dB; voice unchanged.
- Master ≈ −15 LUFS, true peak ≤ −1.5 dBTP, 48 kHz stereo, **0.5 s fade-out at the very end**.

---

## 12. Do / don't

**Do**
- Let one strong image carry a beat; leave paper breathing room.
- Use the mascot as the reaction, not as a presenter.
- Put the number and its unit on screen in the same frame as the claim.
- Keep every label horizontal, readable, and inside the safe zone.
- Match the 3D beat's palette and grain to the 2D board.

**Don't**
- Don't make a “3D town” or a cinematic fly-through.
- Don't repeat the headline inside the pinned card; the card must add information, not echo the claim.
- Don't stack two caption lines, two headlines, or two competing focal points.
- Don't use red for decoration; it means attention or alarm.
- Don't use metric in the narration.
- Don't generate imagery with AI, use stock footage, or trace another creator's frames.
- Don't ship a frame you have not seen on `out/all_shots_sheet.jpg`.

---

## 13. Quick self-check (10 seconds per frame)

1. Cream paper + plum ink? (not grey, not black)
2. One focal evidence object, one mascot reaction, one caption line?
3. Does the pinned card add a fact, or does it repeat the headline?
4. Red rationed to one meaning?
5. Caption clear of the face and platform UI?
6. If 3D: orthographic/locked, palette-tinted, no clipping, no people?
7. Does the frame state the fact without the narrator?
8. Would this sit on `assets/STYLE_BOARD.jpg` without looking pasted in?
