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
 * CENTRALIA — May 27, 1962. The town's own fire crew burned the landfill, and the ground caught.
 *
 * Migrated from the retired index-card template to the Dark Studio Explainer scenes.
 * Timings still follow audio/words.json; every beat now has a camera move and a live mechanism.
 */
export const FPS = 30;

export const BEATS: Beat[] = [
  {
    id: "hook",
    from: 0,
    to: 216,
    scene: "globe",
    camera: "orbit",
    kicker: "CENTRALIA, PENNSYLVANIA · MAY 1962",
    headline: "A TRASH FIRE WENT OUT. THE GROUND DIDN'T.",
    body: "The borough's volunteer crew set the landfill burning, as it did every Memorial Day.",
    labels: ["MAY 27, 1962", "CENTRALIA, PA", "UNSEALED OPENING"],
    accent: "amber",
    pins: [
      { label: "CENTRALIA", lat: 40.8, lon: -76.34 },
      { label: "HARRISBURG", lat: 40.27, lon: -76.88 },
    ],
  },
  {
    id: "seam",
    from: 216,
    to: 411,
    scene: "layers",
    camera: "dive",
    kicker: "THE MECHANISM",
    headline: "THE DUMP SAT ON AN OLD STRIP MINE.",
    body: "Bootleg miners had robbed the coal pillars for decades; the collapsed workings hid the fire's path.",
    labels: ["UNSEALED OPENING", "ABANDONED TUNNELS", "ANTHRACITE SEAM"],
    accent: "coral",
    source: "SOURCE: WIKIPEDIA, CENTRALIA, PENNSYLVANIA",
  },
  {
    id: "warning",
    from: 411,
    to: 578,
    scene: "blueprint",
    camera: "zoom",
    kicker: "THE WARNING · 1979",
    headline: "THE GAS IN A STATION TANK WENT HOT.",
    body: "Mayor John Coddington lowered a thermometer on a string into his own underground tank.",
    labels: ["172 °F IN FUEL", "GAS STATION OWNER", "ALSO THE MAYOR"],
    accent: "coral",
    mechanism: "piston",
  },
  {
    id: "turn",
    from: 578,
    to: 800,
    scene: "layers",
    camera: "dive",
    kicker: "THE TURN",
    headline: "THE GROUND OPENED UNDER A 12-YEAR-OLD.",
    body: "Four feet wide. One hundred fifty feet deep. Lethal carbon monoxide at the bottom.",
    labels: ["GRANDMOTHER'S BACKYARD", "FEBRUARY 14, 1981"],
    accent: "coral",
  },
  {
    id: "rescue",
    from: 800,
    to: 874,
    scene: "cutaway",
    camera: "iso",
    kicker: "FEBRUARY 14, 1981",
    headline: "HE HELD A TREE ROOT.",
    body: "Fourteen-year-old Eric Wolfgang grabbed his cousin's wrist and hauled him out of the hole.",
    labels: ["TODD DOMBOSKI, 12", "ERIC WOLFGANG, 14"],
    accent: "amber",
  },
  {
    id: "receipt",
    from: 874,
    to: 999,
    scene: "blueprint",
    camera: "zoom",
    kicker: "THE RECEIPT",
    headline: "CONGRESS MOVED THE TOWN OUT.",
    body: "More than 1,000 residents took the money; 500 buildings came down.",
    labels: ["$42 MILLION, 1983", "RELOCATION FUND", "COLUMBIA COUNTY, PA"],
    accent: "cyan",
    mechanism: "gears",
  },
  {
    id: "exodus",
    from: 999,
    to: 1115,
    scene: "cutaway",
    camera: "iso",
    kicker: "THE EXODUS",
    headline: "A THOUSAND PEOPLE LEFT.",
    body: "By 1990, the census counted 63 residents in the whole borough.",
    labels: ["500 BUILDINGS DOWN", "63 BY 1990"],
    accent: "cyan",
  },
  {
    id: "paperwork",
    from: 1115,
    to: 1330,
    scene: "blueprint",
    camera: "zoom",
    kicker: "THE PAPERWORK",
    headline: "THE STATE TOOK THE REST.",
    body: "Governor Bob Casey condemned what was left. The post office closed the ZIP behind it.",
    labels: ["EMINENT DOMAIN, 1992", "ZIP RETIRED, 2002"],
    accent: "cyan",
    mechanism: "gears",
  },
  {
    id: "layers",
    from: 1330,
    to: 1524,
    scene: "layers",
    camera: "dive",
    kicker: "SECTION A–A · UNDER THE TOWN",
    headline: "400 ACRES STILL BURN UNDERGROUND.",
    body: "The fire moves along four fronts through the seam, and steam vents rise through empty lawns.",
    labels: ["LAWNS AND STREETS", "STRIP-MINE OPENING", "ANTHRACITE SEAM ON FIRE", "ABANDONED WORKINGS"],
    accent: "coral",
    source: "SOURCE: WIKIPEDIA, CENTRALIA, PENNSYLVANIA",
  },
  {
    id: "callback",
    from: 1524,
    to: 1662,
    scene: "globe",
    camera: "orbit",
    kicker: "DRYLY TOLD",
    headline: "THE GROUND IS STILL BURNING.",
    body: "The trash fire went out in an afternoon.",
    labels: ["5 RESIDENTS, 2020", "CENTRALIA, PA"],
    accent: "amber",
    source: "SOURCE: WIKIPEDIA, CENTRALIA, PENNSYLVANIA",
    pins: [
      { label: "CENTRALIA", lat: 40.8, lon: -76.34 },
      { label: "HARRISBURG", lat: 40.27, lon: -76.88 },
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
  slug: "centralia",
  title: "The Trash Fire That Never Stopped Burning Under Centralia",
  description:
    "In 1962, Centralia, Pennsylvania's volunteer fire crew set the town landfill burning in an old strip mine, and the fire slipped through an unsealed opening into the coal seams below. It is still burning — about 400 acres on four fronts, with an expected 250 years of coal left. The $42 million buyout, the 1992 eminent domain condemnation and a retired ZIP code emptied a town of 1,000 down to five residents.",
};
