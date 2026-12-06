export type SceneKind =
  | "tower"
  | "legs"
  | "church"
  | "joints"
  | "call"
  | "math"
  | "storm"
  | "weld"
  | "secret"
  | "callback";

export type CameraMove = "push" | "orbit" | "zoom" | "tilt" | "pull";
export type BeatAccent = "cyan" | "amber" | "coral";

export type Beat = {
  id: string;
  from: number;
  to: number;
  /** The bespoke scene id for this beat — a component in ./scenes. */
  scene: SceneKind;
  /** The dominant camera choreography; the scene interprets it. */
  camera: CameraMove;
  kicker: string;
  headline: string;
  body?: string;
  labels?: string[];
  source?: string;
  accent?: BeatAccent;
};

/**
 * CITICORP CENTER ENGINEERING CRISIS — New York City, June–October 1978.
 *
 * A 59-story tower stands on four mid-side stilts because a church owns the corner;
 * its chevron wind braces went up with bolted joints instead of welded ones; a student's
 * question about quartering winds exposed joints at 160% of their load; welders fixed
 * the tower in secret at night while Hurricane Ella bore down on Manhattan.
 * Beat boundaries follow audio/words.json (sentence starts, scene cuts land 4-6 frames early).
 */
export const FPS = 30;

export const BEATS: Beat[] = [
  {
    id: "hook",
    from: 0,
    to: 183,
    scene: "tower",
    camera: "push",
    kicker: "NEW YORK CITY · JUNE 1978",
    headline: "A HOMEWORK QUESTION REACHED A SKYSCRAPER.",
    body: "An engineering student was studying the Citicorp Center, the newest tower in midtown Manhattan.",
    labels: ["601 LEXINGTON", "59 STORIES", "DEDICATED 1977"],
    accent: "amber",
  },
  {
    id: "legs",
    from: 183,
    to: 306,
    scene: "legs",
    camera: "tilt",
    kicker: "THE STILTS",
    headline: "IT STOOD ON FOUR LEGS.",
    body: "The stilts sit under the middle of each side, leaving nine stories of open air.",
    labels: ["4 STILTS", "MID-SIDE ONLY"],
    accent: "cyan",
  },
  {
    id: "church",
    from: 306,
    to: 435,
    scene: "church",
    camera: "orbit",
    kicker: "THE CORNER",
    headline: "A CHURCH OWNED THE CORNER.",
    body: "St. Peter's kept its spot, so the tower gave up its corner columns.",
    labels: ["ST. PETER'S", "NO CORNER COLUMNS"],
    accent: "cyan",
  },
  {
    id: "joints",
    from: 435,
    to: 570,
    scene: "joints",
    camera: "orbit",
    kicker: "THE JOINTS",
    headline: "THE WELDS CAME BACK AS BOLTS.",
    body: "Bethlehem Steel proposed bolted joints to save money; the change cleared without the engineer.",
    labels: ["BOLTED JOINTS", "FIVE PER BRACE"],
    accent: "amber",
  },
  {
    id: "call",
    from: 570,
    to: 700,
    scene: "call",
    camera: "zoom",
    kicker: "THE QUESTION",
    headline: "THE STUDENT ASKED ABOUT CORNER WINDS.",
    body: "Her thesis math put more stress on the frame than the firm's own numbers allowed.",
    labels: ["QUARTERING WINDS", "45° HIT", "JUNE 1978"],
    accent: "cyan",
  },
  {
    id: "math",
    from: 700,
    to: 834,
    scene: "math",
    camera: "push",
    kicker: "JULY 24, 1978",
    headline: "THE NUMBERS FELL APART.",
    body: "For four of the eight brace tiers, a corner wind raised the joint load by 160 percent.",
    labels: ["+40% WIND LOAD", "+160% JOINT LOAD", "70 MPH WIND"],
    accent: "coral",
  },
  {
    id: "storm",
    from: 834,
    to: 1058,
    scene: "storm",
    camera: "orbit",
    kicker: "THE COUNTDOWN",
    headline: "A STORM LIKE THAT COMES EVERY 16 YEARS.",
    body: "Without power for the roof damper, one storm in sixteen could topple it, and Hurricane Ella was closing in.",
    labels: ["HURRICANE ELLA", "CAPE HATTERAS", "EVACUATION PLANS"],
    accent: "coral",
  },
  {
    id: "weld",
    from: 1058,
    to: 1202,
    scene: "weld",
    camera: "orbit",
    kicker: "AUGUST 1978",
    headline: "THE FIX HAPPENED AT NIGHT.",
    body: "Welding crews stitched steel plates over the joints floor by floor while the offices worked above.",
    labels: ["NIGHT CREWS", "STEEL PLATES"],
    accent: "amber",
  },
  {
    id: "secret",
    from: 1202,
    to: 1349,
    scene: "secret",
    camera: "pull",
    kicker: "THE SILENCE",
    headline: "THE CITY NEVER KNEW.",
    body: "The newspapers were on strike, officials called the work routine, and Ella turned east to sea.",
    labels: ["PRESS ON STRIKE", "ELLA VEERED AWAY", "WATCH ENDED SEPT 13"],
    accent: "cyan",
  },
  {
    id: "callback",
    from: 1349,
    to: 1600,
    scene: "callback",
    camera: "pull",
    kicker: "DRYLY TOLD · TODAY",
    headline: "THE TOWER STILL STANDS ON ITS LEGS.",
    body: "The secret held until 1995, and the legs now carry welds that were almost bolts.",
    labels: ["REVEALED 1995", "700-YEAR WIND"],
    source: "SOURCE: WIKIPEDIA · THE NEW YORKER, 1995",
    accent: "amber",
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
  slug: "citicorp",
  title: "The Skyscraper That Was Secretly Fixed at Night",
  description:
    "New York's Citicorp Center stood on four mid-side stilts because a church owned the corner, and its wind braces went up with bolted joints instead of welded ones. In 1978 a student's question about corner winds exposed joints loaded to 160 percent of their capacity, so welders quietly plated the tower at night while Hurricane Ella headed for Manhattan. The city never heard a word until 1995.",
};
