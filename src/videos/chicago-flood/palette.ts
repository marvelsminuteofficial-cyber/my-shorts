/**
 * Dryly Told — "The Piling That Flooded Downtown Chicago" palette.
 *
 * One story, one sky: a bright April morning over the Chicago River and the
 * Loop. Coastal-daylight blue above, teal water below, Chicago brick and
 * limestone on the street, blue-grey Chicago clay forty feet down. Accents stay
 * on-channel: cyan = water, cable and later fibre, amber = the hero pile and the
 * concrete plug, coral = the one failure. Ink is for shadows and outlines only.
 */
export const ATMO = {
  sky: "#8ECAE6",
  skyHigh: "#C4E4F2",
  skyLow: "#E8F2F8",
  cloud: "#F8FAFC",
  riverDeep: "#1D3557",
  river: "#2E6E8E",
  riverFoam: "#9FD4E8",
  brick: "#9A5B4E",
  brickDark: "#6E3F37",
  limestone: "#CBBBA6",
  limestoneDeep: "#A79A85",
  terra: "#C97B5A",
  asphalt: "#3A3F47",
  sidewalk: "#A9A9A0",
  clay: "#6E7B88",
  clayDark: "#47535F",
  clayWet: "#3E4A57",
  concrete: "#8E8C86",
  rust: "#8A5A32",
  steel: "#93A1B8",
  steelDeep: "#5B6880",
  wood: "#7A5A3A",
  coal: "#23262C",
  lamp: "#FFD9A0",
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