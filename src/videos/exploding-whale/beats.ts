export type SceneKind =
  | "beach"
  | "carcass"
  | "swell"
  | "division"
  | "dynamite"
  | "warning"
  | "blast"
  | "fallout"
  | "gulls"
  | "shovels"
  | "burial";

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
 * EXPLODING WHALE — November 9–12, 1970, Florence, Oregon.
 *
 * A 45-foot, 8-ton sperm whale carcass washed ashore; the state Highway
 Division owned the beach, an engineer whose boss was out hunting picked
 half a ton of dynamite over a veteran's 20 sticks, and the blast rained
 blubber 800 feet onto a brand-new car. Beat boundaries follow audio/words.json.
 */
export const FPS = 30;

export const BEATS: Beat[] = [
  {
    id: "hook",
    from: 0,
    to: 170,
    scene: "beach",
    camera: "push",
    kicker: "FLORENCE, OREGON · NOVEMBER 1970",
    headline: "THE SMELL WAS THE EASY PROBLEM.",
    body: "A dead whale sat on the beach for three days, and it was not getting better.",
    labels: ["SPERM WHALE", "8 SHORT TONS", "PACIFIC BEACH"],
    accent: "amber",
  },
  {
    id: "carcass",
    from: 170,
    to: 324,
    scene: "carcass",
    camera: "orbit",
    kicker: "NOVEMBER 9, 1970",
    headline: "45 FEET OF BAD NEWS WASHED ASHORE.",
    body: "The carcass beached at Florence on the central Oregon Coast, weighed at eight tons.",
    labels: ["BEACHED NOV 9", "FLORENCE, OREGON", "45 FT LONG"],
    accent: "cyan",
    source: "SOURCE: WIKIPEDIA, EXPLODING WHALE",
  },
  {
    id: "swell",
    from: 324,
    to: 415,
    scene: "swell",
    camera: "zoom",
    kicker: "THE MECHANISM",
    headline: "DEAD WHALES BLOAT WITH GAS.",
    body: "Decomposition builds pressure under the hide, and the carcass got worse by the hour.",
    labels: ["DECOMPOSITION", "BUILDING PRESSURE"],
    accent: "coral",
  },
  {
    id: "division",
    from: 415,
    to: 522,
    scene: "division",
    camera: "tilt",
    kicker: "WHO OWNS A BEACH",
    headline: "THE HIGHWAY DIVISION GOT THE JOB.",
    body: "Oregon beaches were Highway Division property, and the division consulted the U.S. Navy.",
    labels: ["HIGHWAY DIVISION", "CONSULTED THE NAVY"],
    accent: "cyan",
  },
  {
    id: "dynamite",
    from: 522,
    to: 675,
    scene: "dynamite",
    camera: "zoom",
    kicker: "THE DECISION",
    headline: "HALF A TON OF DYNAMITE.",
    body: "Engineer George Thornton took the job because his supervisor had gone hunting.",
    labels: ["GEORGE THORNTON", "20 CASES", "SUPERVISOR HUNTING"],
    accent: "amber",
  },
  {
    id: "warning",
    from: 675,
    to: 798,
    scene: "warning",
    camera: "orbit",
    kicker: "THE WARNING",
    headline: "AN EXPERT SAID 20 STICKS.",
    body: "An explosives-trained veteran warned the charge was far too much; the advice went unheeded.",
    labels: ["8.4 LBS WOULD DO", "ADVICE IGNORED"],
    accent: "coral",
  },
  {
    id: "blast",
    from: 798,
    to: 936,
    scene: "blast",
    camera: "push",
    kicker: "NOVEMBER 12 · 3:45 P.M.",
    headline: "THE CHARGE WENT OFF.",
    body: "Cameraman Doug Brazil filmed the half-ton blast for KATU news in Portland.",
    labels: ["3:45 P.M.", "FILMED BY KATU"],
    accent: "coral",
    source: "SOURCE: WIKIPEDIA, EXPLODING WHALE",
  },
  {
    id: "fallout",
    from: 936,
    to: 1104,
    scene: "fallout",
    camera: "tilt",
    kicker: "THE AFTERMATH",
    headline: "BLUBBER RAINED 800 FEET.",
    body: "One chunk crushed the roof of a brand-new car in a parking lot downrange.",
    labels: ["UP TO 800 FT", "ONE CAR CRUSHED"],
    accent: "coral",
    source: "SOURCE: WIKIPEDIA, EXPLODING WHALE",
  },
  {
    id: "gulls",
    from: 1104,
    to: 1254,
    scene: "gulls",
    camera: "pull",
    kicker: "THE PLAN",
    headline: "THE SEAGULLS NEVER CAME.",
    body: "Scavenger birds were supposed to eat the leftovers; the noise scared them away.",
    labels: ["SCAVENGER PLAN", "BIRDS SCARED OFF"],
    accent: "amber",
  },
  {
    id: "shovels",
    from: 1254,
    to: 1350,
    scene: "shovels",
    camera: "orbit",
    kicker: "THE RECEIPT",
    headline: "THE WHALE WAS STILL THERE.",
    body: "Most of the carcass remained on the sand, waiting for Highway Division shovels.",
    labels: ["MOST REMAINED", "CLEARED BY HAND"],
    accent: "cyan",
  },
  {
    id: "burial",
    from: 1350,
    to: 1530,
    scene: "burial",
    camera: "pull",
    kicker: "DRYLY TOLD · TODAY",
    headline: "OREGON BURIES WHALES NOW.",
    body: "State Parks buries carcasses where they land, and moves them if the sand is too shallow.",
    labels: ["BURIED IN PLACE", "STATE PARKS POLICY"],
    accent: "amber",
    source: "SOURCE: WIKIPEDIA, EXPLODING WHALE",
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
  slug: "exploding-whale",
  title: "The State That Blew Up a Whale With Half a Ton of Dynamite",
  description:
    "In November 1970, a rotting 45-foot sperm whale washed ashore at Florence, Oregon, and the state Highway Division decided the fix was half a ton of dynamite. The blast threw blubber up to 800 feet, crushed the roof of a brand-new car, scared off every seagull assigned to eat the leftovers, and left most of the whale still on the beach. Today Oregon buries whales where they land.",
};
