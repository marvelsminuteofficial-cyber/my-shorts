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
 * LAKE PEIGNEUR — November 20, 1980. A Texaco drill pierced a salt mine under a 10 ft lake.
 *
 * Timings are cut to the real sentence boundaries in audio/words.json (see SCRIPT.md):
 * each beat starts 3-6 frames before its first spoken word and holds a few frames after the last.
 * One layers plate (180 frames, 6 s); the mascot is hidden inside it.
 */
export const FPS = 30;

export const BEATS: Beat[] = [
  {
    id: "hook",
    from: 0,
    to: 152,
    kind: "hook",
    kicker: "JEFFERSON ISLAND, LOUISIANA · NOVEMBER 20, 1980",
    headline: "AN OIL RIG ON A TEN-FOOT LAKE.",
    body: "Straight down, 1,300 feet of salt and men at work.",
    number: "10",
    unit: "FEET DEEP",
    labels: ["LAKE PEIGNEUR", "DRILLING FOR TEXACO"],
    mascot: "alarmed",
    tilt: -2,
  },
  {
    id: "surveys",
    from: 152,
    to: 324,
    kind: "card",
    kicker: "THE PAPERWORK",
    headline: "A SALT MINE RAN BENEATH THE LAKE.",
    body: "Nobody had checked the rig's survey against the mine's maps.",
    number: "1,300",
    unit: "FEET DOWN",
    labels: ["MINE: DIAMOND CRYSTAL", "OPEN SINCE 1919", "TUNNELS: 100 X 80 FT"],
    mascot: "skeptical",
    tilt: 2,
    source: "SOURCE: MINE SAFETY AND HEALTH ADMINISTRATION, 1981",
  },
  {
    id: "drill",
    from: 324,
    to: 500,
    kind: "card",
    kicker: "THE DRILL STRING",
    headline: "THE 14-INCH BIT JAMMED, THEN BROKE THROUGH.",
    body: "It opened an abandoned level of the mine. Two and a half hours later, the rig began to tilt.",
    number: "1,228",
    unit: "FEET DOWN",
    labels: ["JAMMED AT 1,228 FT", "RIG TILT: +2.5 HRS"],
    mascot: "deadpan",
  },
  {
    id: "layers",
    from: 500,
    to: 680,
    kind: "layers",
    kicker: "SECTION A–A · UNDER THE LAKE",
    headline: "THE LAKE FOUND THE HOLE.",
    body: "Water dissolved the salt pillars that held the tunnels open.",
    labels: ["LAKE: 10 FT", "SALT DOME", "MINE LEVELS", "1,300 FT"],
    source: "SOURCE: WIKIPEDIA / MSHA REPORT, AUGUST 1981",
    mascot: "deadpan",
  },
  {
    id: "whirlpool",
    from: 680,
    to: 878,
    kind: "polaroid",
    kicker: "THAT AFTERNOON",
    headline: "THE WHIRLPOOL TOOK THE RIG.",
    body: "Trees, roads, and the shoreline went down with it.",
    labels: ["NOV. 20, 1980", "RIG", "11 BARGES", "TUGBOAT", "65 ACRES"],
    mascot: "alarmed",
    hold: "polaroid",
    tilt: -2,
  },
  {
    id: "escape",
    from: 878,
    to: 992,
    kind: "quote",
    kicker: "THE COUNT",
    headline: "THE ELECTRICIAN HIT THE ALARM.",
    body: "ALL 55 MEN RODE THE ONE ELEVATOR OUT.",
    labels: ["MSHA REPORT, AUGUST 1981"],
    mascot: "smug",
  },
  {
    id: "reversal",
    from: 992,
    to: 1258,
    kind: "card",
    kicker: "THE TURN",
    headline: "THE CANAL RAN BACKWARDS.",
    body: "The empty lakebed refilled from the Gulf, over the tallest waterfall Louisiana ever grew.",
    number: "164",
    unit: "FEET HIGH",
    labels: ["GULF IN, LAKE OUT: REVERSED", "GEYSERS: 400 FT"],
    mascot: "explaining",
    accent: "teal",
  },
  {
    id: "barges",
    from: 1258,
    to: 1356,
    kind: "receipt",
    kicker: "THE RECEIPT",
    headline: "NINE OF THE ELEVEN BARGES CAME BACK.",
    body: "Once the water pressure equalized, the lake let them go.",
    labels: ["REFLOATED: 9", "STILL DOWN: 2"],
    mascot: "exhausted",
    hold: "none",
  },
  {
    id: "settlement",
    from: 1356,
    to: 1580,
    kind: "card",
    kicker: "THE BILL",
    headline: "TEXACO SETTLED IN 1983.",
    body: "The lake never went back to ten feet. Today it is 200 feet deep.",
    number: "32",
    unit: "MILLION DOLLARS",
    labels: ["DEEPEST LAKE IN LOUISIANA"],
    mascot: "deadpan",
    source: "SOURCE: WIKIPEDIA, LAKE PEIGNEUR",
  },
  {
    id: "callback",
    from: 1580,
    to: 1710,
    kind: "callback",
    kicker: "DRYLY TOLD",
    headline: "TEN FEET OF WATER.",
    body: "Nobody thought to check.",
    labels: ["LAKE PEIGNEUR, LOUISIANA"],
    source: "SOURCE: WIKIPEDIA, LAKE PEIGNEUR",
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
  slug: "lake-peigneur",
  title: "The Day a Lake Drained Backwards Into a Salt Mine",
  description:
    "In 1980, a Texaco drill bit jammed 1,228 feet under a ten-foot Louisiana lake and broke into an abandoned salt mine. The lake drained into the tunnels, and the canal that emptied it ran backwards, pouring a 164-foot waterfall into the empty bed for days. All 55 miners escaped; nine of the eleven sunken barges later floated back up.",
};
