/**
 * Dryly Told — Dark Studio Explainer palette (Citicorp episode).
 * Same studio palette as every episode: one base, three accents, two type colours.
 */
export const STUDIO = {
  bg: "#070B14",
  bgDeep: "#04070D",
  bgLift: "#0B1424",
  panel: "#0D1728",
  panelLift: "#122036",
  cyan: "#38BDF8",
  cyanDim: "#1E5F86",
  amber: "#F59E0B",
  amberDim: "#8A5A12",
  coral: "#EF4444",
  coralDim: "#7F1D1D",
  white: "#F8FAFC",
  muted: "#94A7C4",
  ink: "#02050A",
  steel: "#1B2A44",
  steelLift: "#26395C",
} as const;

export type Accent = "cyan" | "amber" | "coral";

export const accentColor = (accent: Accent = "cyan"): string => STUDIO[accent];

/** `#RRGGBB` + alpha -> `rgba(r,g,b,a)`. Keeps the palette in one place. */
export const withAlpha = (hex: string, alpha: number): string => {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
};
