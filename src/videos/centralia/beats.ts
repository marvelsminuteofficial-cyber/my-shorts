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
 * CENTRALIA — May 27, 1962. The town's own fire crew burned the landfill, and the ground caught.
 *
 * Timings are cut to the real sentence boundaries in audio/words.json (see SCRIPT.md):
 * each beat starts 3-6 frames before its first spoken word and holds a few frames after the last.
 * One layers plate (194 frames, 6.5 s); the mascot is hidden inside it.
 */
export const FPS = 30;

export const BEATS: Beat[] = [
  {
    id: "hook",
    from: 0,
    to: 216,
    kind: "hook",
    kicker: "CENTRALIA, PENNSYLVANIA · MAY 1962",
    headline: "A TRASH FIRE WENT OUT. THE GROUND DIDN'T.",
    body: "The borough's volunteer crew set the landfill burning, as it did every Memorial Day.",
    number: "1962",
    unit: "CENTRALIA, PA",
    labels: ["MAY 27, 1962", "UNSEELED OPENING"],
    mascot: "alarmed",
    tilt: -2,
  },
  {
    id: "seam",
    from: 216,
    to: 411,
    kind: "card",
    kicker: "THE MECHANISM",
    headline: "THE DUMP SAT ON AN OLD STRIP MINE.",
    body: "Bootleg miners had robbed the coal pillars for decades; the collapsed workings hid the fire's path.",
    labels: ["UNSEALED OPENING", "ABANDONED TUNNELS", "ANTHRACITE SEAM"],
    mascot: "skeptical",
    tilt: 2,
    source: "SOURCE: WIKIPEDIA, CENTRALIA, PENNSYLVANIA",
  },
  {
    id: "warning",
    from: 411,
    to: 578,
    kind: "card",
    kicker: "THE WARNING · 1979",
    headline: "THE GAS IN A STATION TANK WENT HOT.",
    body: "Mayor John Coddington lowered a thermometer on a string into his own underground tank.",
    number: "172",
    unit: "°F IN THE FUEL",
    labels: ["GAS STATION OWNER", "ALSO THE MAYOR"],
    mascot: "explaining",
  },
  {
    id: "turn",
    from: 578,
    to: 800,
    kind: "quote",
    kicker: "THE TURN",
    headline: "THE GROUND OPENED UNDER A 12-YEAR-OLD.",
    body: "Four feet wide. One hundred fifty feet deep. Lethal carbon monoxide at the bottom.",
    labels: ["GRANDMOTHER'S BACKYARD", "FEBRUARY 14, 1981"],
    mascot: "alarmed",
    tilt: 3,
  },
  {
    id: "rescue",
    from: 800,
    to: 874,
    kind: "polaroid",
    kicker: "FEBRUARY 14, 1981",
    headline: "HE HELD A TREE ROOT.",
    body: "Fourteen-year-old Eric Wolfgang grabbed his cousin's wrist and hauled him out of the hole.",
    labels: ["TODD DOMBOSKI, 12", "ERIC WOLFGANG, 14"],
    mascot: "explaining",
    hold: "polaroid",
  },
  {
    id: "receipt",
    from: 874,
    to: 999,
    kind: "receipt",
    kicker: "THE RECEIPT",
    headline: "CONGRESS MOVED THE TOWN OUT.",
    body: "More than 1,000 residents took the money; 500 buildings came down.",
    number: "$42",
    unit: "MILLION · 1983",
    labels: ["RELOCATION FUND", "COLUMBIA COUNTY, PA"],
    mascot: "smug",
    hold: "none",
  },
  {
    id: "exodus",
    from: 999,
    to: 1115,
    kind: "card",
    kicker: "THE EXODUS",
    headline: "A THOUSAND PEOPLE LEFT.",
    body: "By 1990, the census counted 63 residents in the whole borough.",
    labels: ["500 BUILDINGS DOWN", "63 BY 1990"],
    mascot: "exhausted",
  },
  {
    id: "paperwork",
    from: 1115,
    to: 1330,
    kind: "card",
    kicker: "THE PAPERWORK",
    headline: "THE STATE TOOK THE REST.",
    body: "Governor Bob Casey condemned what was left. The post office closed the ZIP behind it.",
    labels: ["EMINENT DOMAIN, 1992", "ZIP RETIRED, 2002"],
    mascot: "deadpan",
  },
  {
    id: "layers",
    from: 1330,
    to: 1524,
    kind: "layers",
    kicker: "SECTION A–A · UNDER THE TOWN",
    headline: "400 ACRES STILL BURN UNDERGROUND.",
    body: "The fire moves along four fronts through the seam, and steam vents rise through empty lawns.",
    labels: ["LAWNS AND STREETS", "STRIP-MINE OPENING", "ANTHRACITE SEAM · ON FIRE", "ABANDONED WORKINGS"],
    source: "SOURCE: WIKIPEDIA, CENTRALIA, PENNSYLVANIA",
    mascot: "deadpan",
  },
  {
    id: "callback",
    from: 1524,
    to: 1662,
    kind: "callback",
    kicker: "DRYLY TOLD",
    headline: "THE GROUND IS STILL BURNING.",
    body: "The trash fire went out in an afternoon.",
    labels: ["5 RESIDENTS, 2020", "CENTRALIA, PA"],
    source: "SOURCE: WIKIPEDIA, CENTRALIA, PENNSYLVANIA",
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
  slug: "centralia",
  title: "The Trash Fire That Never Stopped Burning Under Centralia",
  description:
    "In 1962, Centralia, Pennsylvania's volunteer fire crew set the town landfill burning in an old strip mine, and the fire slipped through an unsealed opening into the coal seams below. It is still burning — about 400 acres on four fronts, with an expected 250 years of coal left. The $42 million buyout, the 1992 eminent domain condemnation and a retired ZIP code emptied a town of 1,000 down to five residents.",
};
