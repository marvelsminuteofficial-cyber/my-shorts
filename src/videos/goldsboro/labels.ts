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
    { text: "12:35 A.M.", x: 380, y: 170, at: 10, accent: "cyan" },
  ],
  leak: [
    { text: "FUEL LEAK", x: 690, y: 890, at: 8, accent: "coral" },
  ],
  jump: [
    { text: "9,000 FT", x: 96, y: 520, at: 10, accent: "cyan" },
  ],
  release: [
    { text: "BOMB NO. 1", x: 650, y: 660, at: 12, accent: "amber" },
  ],
  chain: [
    { text: "42 SECONDS", x: 660, y: 560, at: 14, accent: "cyan" },
  ],
  landing: [
    { text: "BOMB NO. 1", x: 640, y: 930, at: 8, accent: "amber" },
    { text: "18 INCHES", x: 640, y: 1040, at: 52, accent: "cyan" },
  ],
  switch: [
    { text: "SAFE", x: 620, y: 900, at: 10, accent: "cyan" },
    { text: "28 VOLTS", x: 620, y: 1000, at: 46, accent: "amber" },
  ],
  mud: [
    { text: "BOMB NO. 2", x: 120, y: 760, at: 10, accent: "amber" },
  ],
  clocks: [
    { text: "ARM", x: 660, y: 620, at: 12, accent: "coral" },
    { text: "12 SECONDS", x: 660, y: 710, at: 52, accent: "coral" },
  ],
  dig: [
    { text: "42 FT DUG", x: 120, y: 830, at: 12, accent: "cyan" },
    { text: "180 FT DOWN", x: 150, y: 960, at: 84, accent: "amber" },
  ],
  report: [
    { text: "1969 REPORT", x: 96, y: 330, at: 14, accent: "amber" },
  ],
  callback: [
    { text: "200-FT CIRCLE", x: 96, y: 880, at: 10, accent: "cyan" },
    { text: "STILL THERE", x: 110, y: 990, at: 52, accent: "amber" },
  ],
};

export const labelsForBeat = (beat: Beat): FloatLabel[] => LABELS[beat.id] ?? [];