import type { Beat } from "./beats";

export type FloatLabel = {
  /** Ultra-brief: a number with units or a 1-3 word object name. */
  text: string;
  /** Anchor position in the 1080x1920 frame, above the caption band (y < 1240). */
  x: number;
  y: number;
  /** Local frame inside the beat when the label fades in. */
  at: number;
  accent?: "cyan" | "amber" | "coral";
};

/**
 * Floating labels, kept out of beats.ts. At most two per beat, <= 3 words,
 * 1.4 s on screen, every one anchored where its 3D subject actually stands.
 */
export const LABELS: Record<string, FloatLabel[]> = {
  hook: [
    { text: "KINZIE ST. BRIDGE", x: 250, y: 300, at: 8, accent: "cyan" },
    { text: "5:57 A.M.", x: 300, y: 392, at: 52, accent: "cyan" },
  ],
  "coal-tunnel": [
    { text: "1899", x: 380, y: 470, at: 10, accent: "amber" },
    { text: "FREIGHT TUNNEL", x: 300, y: 560, at: 56, accent: "amber" },
  ],
  "forty-feet": [
    { text: "60 MILES", x: 330, y: 420, at: 12, accent: "cyan" },
    { text: "40 FT DOWN", x: 330, y: 520, at: 58, accent: "amber" },
  ],
  clay: [
    { text: "3.5 FEET", x: 250, y: 620, at: 10, accent: "amber" },
    { text: "NO HOLE", x: 620, y: 760, at: 62, accent: "coral" },
  ],
  "mud-weeks": [
    { text: "MUD ONLY", x: 620, y: 520, at: 12, accent: "coral" },
    { text: "ON VIDEO", x: 330, y: 900, at: 66, accent: "cyan" },
  ],
  bid: [
    { text: "BID PACKAGE", x: 330, y: 760, at: 14, accent: "cyan" },
  ],
  breach: [
    { text: "250 MILLION GAL", x: 250, y: 460, at: 14, accent: "coral" },
    { text: "IN THE TUNNEL", x: 300, y: 560, at: 78, accent: "coral" },
  ],
  basements: [
    { text: "40 FT DEEP", x: 300, y: 500, at: 12, accent: "cyan" },
    { text: "STREET DRY", x: 330, y: 380, at: 64, accent: "amber" },
  ],
  fish: [
    { text: "LIKE A DRAIN", x: 330, y: 520, at: 14, accent: "cyan" },
  ],
  truckloads: [
    { text: "65 TRUCKLOADS", x: 250, y: 560, at: 14, accent: "amber" },
    { text: "CONCRETE PLUG", x: 300, y: 470, at: 80, accent: "cyan" },
  ],
  bill: [
    { text: "THREE DAYS", x: 330, y: 470, at: 12, accent: "cyan" },
    { text: "$2 BILLION", x: 330, y: 570, at: 62, accent: "amber" },
  ],
  callback: [
    { text: "NOBODY DIED", x: 300, y: 460, at: 16, accent: "amber" },
    { text: "STILL CARRYING FIBRE", x: 250, y: 570, at: 78, accent: "cyan" },
  ],
};

export const labelsForBeat = (beat: Beat): FloatLabel[] => LABELS[beat.id] ?? [];