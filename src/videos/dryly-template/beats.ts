import type { GlobePin } from "./scenes/globe";

export type SceneKind = "globe" | "layers" | "blueprint" | "cutaway";
export type CameraMove = "orbit" | "dive" | "iso" | "zoom";
export type BeatAccent = "cyan" | "amber" | "coral";

export type Beat = {
  id: string;
  from: number;
  to: number;
  /** Which Dark Studio visual language carries the beat. */
  scene: SceneKind;
  /** The continuous camera move; the scene interprets it and never sits still. */
  camera: CameraMove;
  kicker: string;
  headline: string;
  body?: string;
  labels?: string[];
  source?: string;
  accent?: BeatAccent;
  /** Globe Arcs route pins, in draw order. */
  pins?: GlobePin[];
  /** Blueprint mechanism emphasis. */
  mechanism?: "gears" | "piston";
};

/**
 * DEMO BEAT PLAN — replace every field with the new story.
 *
 * Rules (AGENTS.md / DRYLY_TOLD_STYLE.md):
 * - 8–12 beats, 50–58 s total at 30 fps, one idea per beat.
 * - Every beat is a live Remotion + Three.js scene: no static text cards, no numbers-on-paper.
 * - Every beat has continuous camera movement AND continuous secondary animation.
 * - Captions are NOT drawn here; the mux burns them from audio/words.json.
 */
export const FPS = 30;

export const BEATS: Beat[] = [
  {
    id: "hook",
    from: 0,
    to: 165,
    scene: "globe",
    camera: "orbit",
    kicker: "ST. LOUIS · AUGUST 19, 1904",
    headline: "THE FIRST MAN ACROSS THE LINE ARRIVED BY CAR.",
    body: "Thirty-two runners started the Olympic marathon. One of them took a lift.",
    labels: ["32 STARTERS", "24.85 MILES", "90°F"],
    accent: "amber",
    pins: [
      { label: "ST. LOUIS", lat: 38.63, lon: -90.2 },
      { label: "CHICAGO", lat: 41.88, lon: -87.63 },
      { label: "HAVANA", lat: 23.13, lon: -82.38 },
    ],
  },
  {
    id: "course",
    from: 165,
    to: 330,
    scene: "layers",
    camera: "dive",
    kicker: "THE COURSE",
    headline: "DUST ROADS. OPEN FIELDS. NO WATER.",
    body: "The finish line sat five miles from the nearest tap.",
    labels: ["SURFACE: DUST", "RUTS: ANKLE-DEEP", "HEAT: 90°F"],
    accent: "cyan",
  },
  {
    id: "field",
    from: 330,
    to: 495,
    scene: "globe",
    camera: "zoom",
    kicker: "THE FIELD",
    headline: "ONE RUNNER WAS A CUBAN POSTMAN.",
    body: "Félix Carvajal reached St. Louis with no coach, no gear, and a suit.",
    labels: ["HAVANA → ST. LOUIS", "APPLES: A MISTAKE"],
    accent: "amber",
    pins: [
      { label: "HAVANA", lat: 23.13, lon: -82.38 },
      { label: "ST. LOUIS", lat: 38.63, lon: -90.2 },
    ],
  },
  {
    id: "finish",
    from: 495,
    to: 660,
    scene: "cutaway",
    camera: "iso",
    kicker: "THE FINISH",
    headline: "THE LEADER ENTERED THE STADIUM FRESH.",
    body: "Fred Lorz looked suspiciously rested for a man who had run twenty-four miles.",
    labels: ["STADIUM: 8,000", "MILE 9: THE LIFT"],
    accent: "cyan",
  },
  {
    id: "timing",
    from: 660,
    to: 825,
    scene: "blueprint",
    camera: "zoom",
    kicker: "THE SPLITS",
    headline: "HIS TIME WAS TOO GOOD TO BE TRUE.",
    body: "Officials checked the clock. Lorz had covered nine miles, then stopped.",
    labels: ["SPLIT: 9 MI", "CLOCK: 3:13"],
    accent: "amber",
    mechanism: "gears",
  },
  {
    id: "heat",
    from: 825,
    to: 990,
    scene: "layers",
    camera: "dive",
    kicker: "THE HEAT",
    headline: "THE DUST DID THE REST.",
    body: "Runners breathed it for hours. The winner was carried the last mile.",
    labels: ["90°F IN THE SHADE", "DUST: ANKLE-DEEP", "FINISHERS: 14"],
    accent: "coral",
  },
  {
    id: "medical",
    from: 990,
    to: 1155,
    scene: "cutaway",
    camera: "iso",
    kicker: "THE REAL WINNER",
    headline: "HE NEEDED BRANDY AND RAT POISON.",
    body: "Thomas Hicks was fed egg whites, brandy, and a dose of strychnine.",
    labels: ["3:28:53", "STRYCHNINE: 1 MG"],
    accent: "coral",
  },
  {
    id: "rule",
    from: 1155,
    to: 1320,
    scene: "blueprint",
    camera: "zoom",
    kicker: "THE RULE",
    headline: "THE COURSE WAS REBUILT BECAUSE OF IT.",
    body: "The next Games used a measured, closed loop with medics on the route.",
    labels: ["NEXT: 26.2 MI", "MEDICS: ON COURSE"],
    accent: "cyan",
    mechanism: "piston",
  },
  {
    id: "consequence",
    from: 1320,
    to: 1485,
    scene: "globe",
    camera: "orbit",
    kicker: "THE CONSEQUENCE",
    headline: "ONE RACE MADE THE MARATHON A STANDARD.",
    body: "The distance was fixed at 26.2 miles. The dust was not invited back.",
    labels: ["26.2 MILES", "1908 → TODAY"],
    accent: "cyan",
    pins: [
      { label: "ST. LOUIS", lat: 38.63, lon: -90.2 },
      { label: "LONDON", lat: 51.5, lon: -0.12 },
      { label: "PARIS", lat: 48.86, lon: 2.35 },
    ],
  },
  {
    id: "callback",
    from: 1485,
    to: 1650,
    scene: "globe",
    camera: "orbit",
    kicker: "DRYLY TOLD",
    headline: "THE FIRST MAN ACROSS THE LINE ARRIVED BY CAR.",
    body: "The second arrived on brandy, egg whites, and a pair of helping hands.",
    labels: ["TRUE", "1904"],
    source: "SOURCE: SMITHSONIAN MAGAZINE, 2012",
    accent: "amber",
    pins: [
      { label: "ST. LOUIS", lat: 38.63, lon: -90.2 },
      { label: "CHICAGO", lat: 41.88, lon: -87.63 },
    ],
  },
];

const normalizeCopy = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/**
 * The supporting line is a second read, never a restatement of the headline.
 * Fail the render/build loudly if a beat echoes its headline in the body copy.
 */
const assertNoHeadlineRepeat = (beat: Beat): void => {
  const headline = normalizeCopy(beat.headline);
  const cardText = [beat.body, ...(beat.labels ?? [])];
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
        `Beat "${beat.id}" repeats its headline in the supporting copy. ` +
          `Headline: "${beat.headline}" / copy: "${text}". ` +
          `The supporting line must add a new fact instead (DRYLY_TOLD_STYLE.md §4).`,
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
