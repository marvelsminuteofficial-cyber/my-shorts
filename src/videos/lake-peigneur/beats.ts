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
 * LAKE PEIGNEUR — November 20, 1980. A Texaco drill pierced a salt mine under a 10 ft lake.
 *
 * Migrated from the retired index-card template to the Dark Studio Explainer scenes.
 * Timings still follow audio/words.json; every beat now has a camera move and a live mechanism.
 */
export const FPS = 30;

export const BEATS: Beat[] = [
  {
    id: "hook",
    from: 0,
    to: 152,
    scene: "globe",
    camera: "orbit",
    kicker: "JEFFERSON ISLAND, LOUISIANA · NOVEMBER 20, 1980",
    headline: "AN OIL RIG ON A TEN-FOOT LAKE.",
    body: "Straight down, 1,300 feet of salt and men at work.",
    labels: ["10 FEET DEEP", "LAKE PEIGNEUR", "DRILLING FOR TEXACO"],
    accent: "amber",
    pins: [
      { label: "LAKE PEIGNEUR", lat: 29.98, lon: -91.85 },
      { label: "NEW IBERIA", lat: 30.0, lon: -91.82 },
      { label: "GULF OF MEXICO", lat: 28.5, lon: -90.2 },
    ],
  },
  {
    id: "surveys",
    from: 152,
    to: 324,
    scene: "blueprint",
    camera: "zoom",
    kicker: "THE PAPERWORK",
    headline: "A SALT MINE RAN BENEATH THE LAKE.",
    body: "Nobody had checked the rig's survey against the mine's maps.",
    labels: ["1,300 FEET DOWN", "MINE: DIAMOND CRYSTAL", "OPEN SINCE 1919", "TUNNELS: 100 X 80 FT"],
    accent: "cyan",
    mechanism: "gears",
    source: "SOURCE: MINE SAFETY AND HEALTH ADMINISTRATION, 1981",
  },
  {
    id: "drill",
    from: 324,
    to: 500,
    scene: "layers",
    camera: "dive",
    kicker: "THE DRILL STRING",
    headline: "THE 14-INCH BIT JAMMED, THEN BROKE THROUGH.",
    body: "It opened an abandoned level of the mine. Two and a half hours later, the rig began to tilt.",
    labels: ["1,228 FEET DOWN", "JAMMED AT 1,228 FT", "RIG TILT: +2.5 HRS"],
    accent: "coral",
  },
  {
    id: "layers",
    from: 500,
    to: 680,
    scene: "layers",
    camera: "dive",
    kicker: "SECTION A–A · UNDER THE LAKE",
    headline: "THE LAKE FOUND THE HOLE.",
    body: "Water dissolved the salt pillars that held the tunnels open.",
    labels: ["LAKE: 10 FT", "SALT DOME", "MINE LEVELS", "1,300 FT"],
    accent: "coral",
    source: "SOURCE: WIKIPEDIA / MSHA REPORT, AUGUST 1981",
  },
  {
    id: "whirlpool",
    from: 680,
    to: 878,
    scene: "globe",
    camera: "orbit",
    kicker: "THAT AFTERNOON",
    headline: "THE WHIRLPOOL TOOK THE RIG.",
    body: "Trees, roads, and the shoreline went down with it.",
    labels: ["NOV. 20, 1980", "RIG", "11 BARGES", "TUGBOAT", "65 ACRES"],
    accent: "coral",
    pins: [
      { label: "LAKE PEIGNEUR", lat: 29.98, lon: -91.85 },
      { label: "GULF OF MEXICO", lat: 28.5, lon: -90.2 },
    ],
  },
  {
    id: "escape",
    from: 878,
    to: 992,
    scene: "cutaway",
    camera: "iso",
    kicker: "THE COUNT",
    headline: "THE ELECTRICIAN HIT THE ALARM.",
    body: "All 55 men rode the one elevator out.",
    labels: ["ALL 55 OUT", "MSHA REPORT, AUGUST 1981"],
    accent: "amber",
  },
  {
    id: "reversal",
    from: 992,
    to: 1258,
    scene: "layers",
    camera: "dive",
    kicker: "THE TURN",
    headline: "THE CANAL RAN BACKWARDS.",
    body: "The empty lakebed refilled from the Gulf, over the tallest waterfall Louisiana ever grew.",
    labels: ["164 FEET HIGH", "GULF IN, LAKE OUT: REVERSED", "GEYSERS: 400 FT"],
    accent: "cyan",
  },
  {
    id: "barges",
    from: 1258,
    to: 1356,
    scene: "cutaway",
    camera: "iso",
    kicker: "THE RECEIPT",
    headline: "NINE OF THE ELEVEN BARGES CAME BACK.",
    body: "Once the water pressure equalized, the lake let them go.",
    labels: ["REFLOATED: 9", "STILL DOWN: 2"],
    accent: "amber",
  },
  {
    id: "settlement",
    from: 1356,
    to: 1580,
    scene: "blueprint",
    camera: "zoom",
    kicker: "THE BILL",
    headline: "TEXACO SETTLED IN 1983.",
    body: "The lake never went back to ten feet. Today it is 200 feet deep.",
    labels: ["$32 MILLION", "DEEPEST LAKE IN LOUISIANA"],
    accent: "cyan",
    mechanism: "piston",
    source: "SOURCE: WIKIPEDIA, LAKE PEIGNEUR",
  },
  {
    id: "callback",
    from: 1580,
    to: 1710,
    scene: "globe",
    camera: "orbit",
    kicker: "DRYLY TOLD",
    headline: "TEN FEET OF WATER.",
    body: "Nobody thought to check.",
    labels: ["LAKE PEIGNEUR, LOUISIANA", "10 FT → 200 FT"],
    accent: "amber",
    source: "SOURCE: WIKIPEDIA, LAKE PEIGNEUR",
    pins: [
      { label: "LAKE PEIGNEUR", lat: 29.98, lon: -91.85 },
      { label: "NEW IBERIA", lat: 30.0, lon: -91.82 },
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
  slug: "lake-peigneur",
  title: "The Day a Lake Drained Backwards Into a Salt Mine",
  description:
    "In 1980, a Texaco drill bit jammed 1,228 feet under a ten-foot Louisiana lake and broke into an abandoned salt mine. The lake drained into the tunnels, and the canal that emptied it ran backwards, pouring a 164-foot waterfall into the empty bed for days. All 55 miners escaped; nine of the eleven sunken barges later floated back up.",
};
