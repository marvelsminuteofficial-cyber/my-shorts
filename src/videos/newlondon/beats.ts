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
 * NEW LONDON — March 18, 1937, 3:17 pm. A rich school, a free waste-gas tap with no smell,
 * one spark — and the odorant in every gas line today.
 *
 * Beat boundaries follow audio/words.json (sentence starts, scene changes land 0–3 frames early).
 */
export const FPS = 30;

export const BEATS: Beat[] = [
  {
    id: "hook",
    from: 0,
    to: 180,
    scene: "globe",
    camera: "orbit",
    kicker: "NEW LONDON, TEXAS · MARCH 1937",
    headline: "THE SCHOOL WAS HEATED BY A GAS NOBODY COULD SMELL.",
    body: "New London had oil money, a million-dollar building, and one shortcut.",
    labels: ["MARCH 18, 1937", "3:17 PM", "$1,000,000 SCHOOL"],
    accent: "amber",
    pins: [
      { label: "NEW LONDON", lat: 32.0, lon: -94.93 },
      { label: "DALLAS", lat: 32.78, lon: -96.8 },
      { label: "HOUSTON", lat: 29.76, lon: -95.37 },
    ],
  },
  {
    id: "oilfield",
    from: 180,
    to: 280,
    scene: "layers",
    camera: "dive",
    kicker: "RUSK COUNTY, EAST TEXAS",
    headline: "THE TOWN SAT ON AN OIL FIELD.",
    body: "Fifteen oil wells on district land paid the bills, and the fields flared their waste gas day and night.",
    labels: ["1930 BOOMTOWN", "15 DISTRICT WELLS"],
    accent: "cyan",
  },
  {
    id: "school",
    from: 280,
    to: 450,
    scene: "cutaway",
    camera: "iso",
    kicker: "THE LONDON SCHOOL · 1932",
    headline: "A MILLION-DOLLAR BUILDING ON A CHEAP HEAT PLAN.",
    body: "The board overrode the architect's boiler plan and ordered seventy-two gas heaters instead.",
    labels: ["STEEL + CONCRETE", "72 GAS HEATERS"],
    accent: "cyan",
  },
  {
    id: "tap",
    from: 450,
    to: 565,
    scene: "blueprint",
    camera: "zoom",
    kicker: "EARLY 1937 · THE SHORTCUT",
    headline: "THEY TAPPED THE OIL FIELD'S WASTE LINE.",
    body: "The board canceled its gas contract, and plumbers connected the school to Parade Gasoline's residue line.",
    labels: ["RAW WET GAS", "COST: $0"],
    accent: "amber",
    mechanism: "piston",
  },
  {
    id: "leak",
    from: 565,
    to: 705,
    scene: "layers",
    camera: "dive",
    kicker: "UNDER THE BUILDING",
    headline: "ODORLESS GAS FILLED A 253-FOOT CRAWLSPACE.",
    body: "Raw gas is invisible and has no smell, so the leak had weeks to pool beneath the floors.",
    labels: ["COLORLESS", "NO WARNING SMELL", "WEEKS OF LEAKS"],
    accent: "coral",
    source: "SOURCE: WIKIPEDIA, NEW LONDON SCHOOL EXPLOSION",
  },
  {
    id: "warning",
    from: 705,
    to: 830,
    scene: "cutaway",
    camera: "iso",
    kicker: "THE WARNING SIGN",
    headline: "STUDENTS COMPLAINED OF HEADACHES.",
    body: "Classes ran on. Nobody connected the sick kids to the air under the floor.",
    labels: ["PTA MEETING IN THE GYM", "YOUNGER GRADES OUT EARLY"],
    accent: "amber",
  },
  {
    id: "switch",
    from: 830,
    to: 985,
    scene: "blueprint",
    camera: "zoom",
    kicker: "3:17 PM · MANUAL TRAINING SHOP",
    headline: "A SHOP TEACHER FLIPPED A SWITCH.",
    body: "Lemmie Butler's electric sander threw one spark into a perfect gas-air mixture.",
    labels: ["ONE SPARK", "SANDER SWITCH"],
    accent: "coral",
    mechanism: "gears",
  },
  {
    id: "blast",
    from: 985,
    to: 1150,
    scene: "cutaway",
    camera: "iso",
    kicker: "THE EXPLOSION",
    headline: "THE SCHOOL LIFTED, THEN FELL.",
    body: "A two-ton concrete slab landed on a Chevrolet two hundred feet away, and the blast was heard four miles out.",
    labels: ["2-TON SLAB", "200 FEET", "HEARD 4 MILES"],
    accent: "coral",
  },
  {
    id: "toll",
    from: 1150,
    to: 1235,
    scene: "cutaway",
    camera: "iso",
    kicker: "THE TOLL",
    headline: "ABOUT THREE HUNDRED NEVER WENT HOME.",
    body: "Most were fifth through eleventh graders. A young Walter Cronkite filed his first big story here.",
    labels: ["EST. 294", "CRONKITE'S FIRST STORY"],
    accent: "amber",
    source: "SOURCE: WIKIPEDIA, NEW LONDON SCHOOL EXPLOSION",
  },
  {
    id: "receipt",
    from: 1235,
    to: 1400,
    scene: "blueprint",
    camera: "zoom",
    kicker: "THE RECEIPT · 1937",
    headline: "TEXAS MADE ODOR A LAW.",
    body: "Within weeks, mercaptan went into every gas line, and engineers needed a state license to practice.",
    labels: ["MERCAPTAN ADDED", "ENGINEERING ACT, 1937"],
    accent: "cyan",
    mechanism: "piston",
  },
  {
    id: "callback",
    from: 1400,
    to: 1680,
    scene: "globe",
    camera: "orbit",
    kicker: "DRYLY TOLD",
    headline: "THE STINK NEAR YOUR STOVE IS A MESSAGE.",
    body: "The smell was never in the gas. It was added for New London.",
    labels: ["TRUE", "1937"],
    source: "SOURCE: WIKIPEDIA, NEW LONDON SCHOOL EXPLOSION",
    accent: "amber",
    pins: [
      { label: "NEW LONDON", lat: 32.0, lon: -94.93 },
      { label: "DALLAS", lat: 32.78, lon: -96.8 },
    ],
  },
];

const normalizeCopy = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** The supporting line is a second read, never a restatement of the headline. */
const assertNoHeadlineRepeat = (beat: Beat): void => {
  const headline = normalizeCopy(beat.headline);
  for (const text of [beat.body, ...(beat.labels ?? [])]) {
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
          `The supporting line must add a new fact instead.`,
      );
    }
  }
};

BEATS.forEach(assertNoHeadlineRepeat);

export const TOTAL = BEATS[BEATS.length - 1].to;

export const TOPIC = {
  slug: "newlondon",
  title: "The Explosion That Made Every Gas Leak Smell Like Rotten Eggs",
  description:
    "In 1937, a rich East Texas school district tapped a free oil-field waste gas line to heat its new million-dollar school. The raw gas was odorless, a leak hid in the crawlspace for weeks, and one spark from a shop sander destroyed the building and killed about 300 students and teachers. Within weeks Texas required mercaptan in natural gas — the rotten-egg smell in every leak today is this disaster's receipt.",
};
