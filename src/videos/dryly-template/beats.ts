import type { MascotExpression } from "../../components/DrylyMascot";

export type BeatKind = "hook" | "card" | "polaroid" | "atlas" | "cutaway" | "layers" | "receipt" | "quote" | "callback";

export type Beat = {
  id: string;
  from: number;
  to: number;
  kind: BeatKind;
  kicker: string;
  headline: string;
  body?: string;
  number?: string;
  unit?: string;
  labels?: string[];
  source?: string;
  mascot: MascotExpression;
  hold?: "none" | "mug" | "polaroid" | "pin";
  tilt?: number;
  accent?: "red" | "teal" | "gold";
};

/**
 * DEMO BEAT PLAN — replace every field with the new story.
 *
 * Rules (AGENTS.md / DRYLY_TOLD_STYLE.md):
 * - 8–12 beats, 50–58 s total at 30 fps, one idea per beat.
 * - at most one 6–9 s atlas/cutaway/layers beat, and only if the story is about geography or a cross-section.
 * - the mascot reacts in 5+ beats; it is never in the 3D beat.
 * - captions are NOT drawn here; the mux burns them from audio/words.json.
 */
export const FPS = 30;

export const BEATS: Beat[] = [
  {
    id: "hook",
    from: 0,
    to: 150,
    kind: "hook",
    kicker: "ST. LOUIS · AUGUST 19, 1904",
    headline: "THE OLYMPIC MARATHON WAS WON BY A MAN WHO HITCHED A RIDE.",
    body: "Then the real winner was carried across the line on strychnine and brandy.",
    number: "24.85",
    unit: "MILES",
    mascot: "alarmed",
    tilt: -2,
  },
  {
    id: "place",
    from: 150,
    to: 300,
    kind: "card",
    kicker: "THE COURSE",
    headline: "DUST ROADS, OPEN FIELDS, AND 90°F.",
    body: "Thirty-two men started. The finish line was five miles from the nearest water.",
    labels: ["START: 3:00 PM", "SURFACE: DIRT", "HEAT: 90°F"],
    mascot: "skeptical",
    tilt: 2,
  },
  {
    id: "escalation-1",
    from: 300,
    to: 450,
    kind: "polaroid",
    kicker: "THE FIELD",
    headline: "ONE RUNNER WAS A CUBAN POSTMAN.",
    body: "Félix Carvajal arrived in a suit, cut the legs off, and stopped for apples.",
    labels: ["APPLES: A MISTAKE"],
    mascot: "explaining",
    hold: "polaroid",
  },
  {
    id: "escalation-2",
    from: 450,
    to: 600,
    kind: "card",
    kicker: "MILE 9",
    headline: "ANOTHER RUNNER WAS CHASED BY DOGS.",
    body: "Len Taunyane ran much of it barefoot. The dogs were not part of the course.",
    number: "9",
    unit: "DOGS?",
    mascot: "deadpan",
  },
  {
    id: "turn",
    from: 600,
    to: 750,
    kind: "quote",
    kicker: "THE TURN",
    headline: "“I FELT LIKE I WAS RUNNING ON HOT COALS.”",
    body: "Fred Lorz stepped off the course at mile 9 and accepted a lift in a car.",
    mascot: "alarmed",
    tilt: 3,
  },
  {
    id: "atlas",
    from: 750,
    to: 990,
    kind: "atlas",
    kicker: "LOW-POLY ATLAS",
    headline: "THE COURSE CROSSED 24.85 MILES OF MISSOURI.",
    labels: ["ST. LOUIS", "FRANCIS FIELD", "MISSISSIPPI RIVER"],
    source: "SOURCE: OLYMPICS.COM / SMITHSONIAN",
    mascot: "deadpan",
  },
  {
    id: "receipt",
    from: 990,
    to: 1140,
    kind: "receipt",
    kicker: "THE RECEIPT",
    headline: "LORZ FINISHED FIRST. THEN THE CAR WAS SEEN.",
    body: "He was disqualified. Thomas Hicks was declared the winner at 3:28:53.",
    labels: ["DISQUALIFIED", "WINNER: HICKS"],
    mascot: "smug",
    hold: "none",
  },
  {
    id: "explain",
    from: 1140,
    to: 1290,
    kind: "card",
    kicker: "THE SURFACE",
    headline: "THE ROAD WAS DUST OVER PACKED DIRT.",
    body: "Runners breathed it for twenty-four miles. The ruts were deep enough to twist an ankle.",
    number: "90",
    unit: "°F IN THE SHADE",
    labels: ["SURFACE: DUST", "RUTS: ANKLE-DEEP"],
    mascot: "deadpan",
    accent: "teal",
  },
  {
    id: "consequence",
    from: 1290,
    to: 1470,
    kind: "card",
    kicker: "THE RULE",
    headline: "THE 1904 COURSE HELPED END DIRT-ROAD MARATHONS.",
    body: "The next Games moved to a measured, closed course with medical checks.",
    number: "14",
    unit: "OF 32 FINISHED",
    mascot: "exhausted",
  },
  {
    id: "callback",
    from: 1470,
    to: 1650,
    kind: "callback",
    kicker: "DRYLY TOLD",
    headline: "THE FIRST MAN ACROSS THE LINE ARRIVED BY CAR.",
    body: "The second arrived on brandy and a pair of helping hands.",
    labels: ["TRUE"],
    source: "SOURCE: SMITHSONIAN MAGAZINE, 2012",
    mascot: "sipping",
    hold: "mug",
    tilt: -2,
  },
];

const normalizeCopy = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/**
 * DRYLY_TOLD_STYLE.md §4.9: the pinned card is a second read, never a restatement.
 * Fail the render/build loudly if a beat echoes its headline in the card copy.
 */
const assertNoHeadlineRepeat = (beat: Beat) => {
  const headline = normalizeCopy(beat.headline);
  const cardText = [beat.body, beat.number, beat.unit, ...(beat.labels ?? [])];
  for (const text of cardText) {
    if (!text) continue;
    const card = normalizeCopy(text);
    if (!card) continue;
    const echoes =
      card === headline ||
      (card.length >= 24 && headline.includes(card)) ||
      (headline.length >= 24 && card.includes(headline));
    if (echoes) {
      throw new Error(
        `Beat "${beat.id}" repeats its headline inside the pinned card. ` +
          `Headline: "${beat.headline}" / card: "${text}". ` +
          `The card must add a new fact instead (DRYLY_TOLD_STYLE.md §4.9).`,
      );
    }
  }
};

BEATS.forEach(assertNoHeadlineRepeat);

export const TOTAL = BEATS[BEATS.length - 1].to;

export const TOPIC = {
  slug: "dryly-demo",
  title: "The 1904 Olympic Marathon Was Won by a Car",
  description:
    "In 1904, the Olympic marathon crossed 24.85 miles of Missouri dust in 90°F heat. One runner hitched a ride, one was chased by dogs, and the winner was carried over the line on strychnine and brandy.",
};
