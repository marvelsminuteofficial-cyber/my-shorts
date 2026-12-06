/**
 * Dryly Told — Goldsboro episode palette.
 *
 * One story, one sky that moves: a moonlit teal January night over the
 * North Carolina alert route, rising to cold dawn over the tobacco fields
 * where two Mark 39 bombs came to earth. Accents stay on-channel:
 * cyan = the electrical chain, amber = the hero bomb and the desk lamp,
 * coral = the failure. Ink is for shadows and outlines only.
 */
export const ATMO = {
  nightSky: "#1D3557",
  nightDeep: "#101E33",
  nightHaze: "#2C4F7C",
  dawnSky: "#8ECAE6",
  dawnHigh: "#C4E4F2",
  dawnLow: "#E8D9B8",
  sunLow: "#F4D9A6",
  field: "#8A7A4E",
  fieldDeep: "#5C5133",
  stubble: "#A08B58",
  mud: "#463C29",
  trunk: "#3A3226",
  steel: "#93A1B8",
  steelDeep: "#5B6880",
  panel: "#737F95",
  ink: "#0B1220",
  cyan: "#38BDF8",
  amber: "#F59E0B",
  coral: "#EF4444",
  white: "#F8FAFC",
} as const;

export type Accent = "cyan" | "amber" | "coral";

export const accentColor = (accent: Accent = "cyan"): string => ATMO[accent];

/** `#RRGGBB` + alpha -> `rgba(r,g,b,a)`. */
export const withAlpha = (hex: string, alpha: number): string => {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
};