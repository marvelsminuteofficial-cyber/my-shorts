// Timeline of "Slow as Molasses": shots timed to audio/words.json (175 words, 62.54 s), the tank failure
// (bulge, vertical split, rivet burst, 8 m wave) and the camera grammar of the channel: continuous slow push-ins,
// symmetric smootherstep glides, hard cuts on big reframes, 7-frame sign-flipping kicks on impacts.
export const FPS = 30;
export const TOTAL = 1889;

export type V3 = [number, number, number];
export type Light = "day" | "golden" | "interior";
export type SetName = "street" | "room" | "kitchen" | "park";

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

// ---------------- the tank and the flood ----------------
/** tank centre on the ground plane (x, y, z), radius and wall height in metres */
export const TANK: V3 = [-4, 0, -30];
export const TR = 13.7;
export const TH = 15;
/** story seconds: the wall tears, a tank panel reaches the El, the streetcar goes over, the sausage pops */
export const SPLIT = 24.6;
export const EL_HIT = 31.15;
export const CAR_TIP = 32.4;
export const POP = 47.5;
export const GAVEL: number[] = [53.9, 54.5];

/** the molasses front sweeps down the street along +x: front line x (m) and peak depth (m) */
export const FRONT0 = -14;
export const FRONT_V = 7;
export const frontX = (t: number) => (t < SPLIT ? FRONT0 : FRONT0 + FRONT_V * (t - SPLIT));
export const floodH = (t: number) => (t < SPLIT ? 0 : 8.0 * smooth((t - SPLIT) / 0.9) * (1 - smooth((t - 44) / 10)));
/** wall bulge before the split (0..1) and the open crack width (m) */
export const bulge = (t: number) => smooth((t - 22.6) / 2.0) * (1 - smooth((t - SPLIT) / 0.25));
export const crackW = (t: number) => (t < SPLIT ? 0 : 1.6 + 5.4 * smooth((t - SPLIT) / 0.9));
/** rivets start firing a beat before the wall opens */
export const rivetT = SPLIT - 0.12;
export const elBuckle = (t: number) => smooth((t - EL_HIT) / 0.45);
export const carFall = (t: number) => smooth((t - CAR_TIP) / 1.1);

// ---------------- shots ----------------
export type ShotDef = {
  id: number; a: number; b: number; set: SetName; light: Light; era: "1919" | "2026";
  flood: boolean; paint?: boolean; tau?: (t: number) => number;
};
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 182, set: "street", light: "day", era: "1919", flood: true, tau: (t) => 28.0 + t * 0.9 },
  { id: 2, a: 182, b: 237, set: "street", light: "day", era: "1919", flood: false },
  { id: 3, a: 237, b: 283, set: "street", light: "day", era: "1919", flood: false },
  { id: 4, a: 283, b: 372, set: "street", light: "day", era: "1919", flood: false },
  { id: 5, a: 372, b: 528, set: "street", light: "day", era: "1919", flood: false },
  { id: 6, a: 528, b: 612, set: "room", light: "day", era: "1919", flood: false },
  { id: 7, a: 612, b: 711, set: "street", light: "day", era: "1919", flood: false },
  { id: 8, a: 711, b: 864, set: "street", light: "day", era: "1919", flood: false },
  { id: 9, a: 864, b: 1090, set: "street", light: "day", era: "1919", flood: true },
  // shots 10-11 are the paint flashback ("Luckily the company had fixed the leaks ... with paint"), so they run
  // their own story clock held BEFORE the split: without tau the tank still showed the 7 m x 15 m open-crack card
  // and both shots rendered as a black wall (fix 2, frames 1080-1470).
  { id: 10, a: 1090, b: 1161, set: "street", light: "day", era: "1919", flood: false, paint: true, tau: (t) => 20.0 + (t - 1090 / FPS) * 0.5 },
  { id: 11, a: 1161, b: 1239, set: "street", light: "day", era: "1919", flood: false, paint: true, tau: (t) => 20.0 + (t - 1090 / FPS) * 0.5 },
  { id: 12, a: 1239, b: 1345, set: "room", light: "interior", era: "1919", flood: false },
  { id: 13, a: 1345, b: 1492, set: "kitchen", light: "interior", era: "1919", flood: false },
  { id: 14, a: 1492, b: 1578, set: "room", light: "interior", era: "1919", flood: false },
  { id: 15, a: 1578, b: 1754, set: "room", light: "interior", era: "1919", flood: false },
  { id: 16, a: 1754, b: TOTAL, set: "park", light: "golden", era: "2026", flood: false },
];
/** place / time changes crossfade; impacts and punchlines cut */
export const XFADE: Record<number, number> = { 3: 8, 7: 8, 12: 8, 16: 8 };

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
/** story time of a shot: the hook is a flash-forward with its own accelerated clock */
export const storyT = (id: number, t: number) => SHOTS[id - 1].tau?.(t) ?? t;

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
export { zoom };

// shot 1 (hook, flash-forward): low in the street, the 8 m wall of molasses rolling at the lens
const S1a = (f: number) => dolly([58, 2.6, 4], [-24, 4.5, 1], pushK(f, 0, 0.0014), { fov: 44, roll: -0.012 });
// shot 2: the quiet street after it passed
const S2a = (f: number) => dolly([14, 2.3, 7], [-2, 1.0, -4], pushK(f, 182, 0.0012), { fov: 42 });
// shot 3: the North End in January, tank over the roofs, then street level
const S3a = (f: number) => dolly([24, 2.2, 9], [-6, 7, -22], pushK(f, 237, 0.0014), { fov: 46 });
const S3b = (f: number) => dolly([12, 1.6, 8], [-4, 4, -12], pushK(f, 258, 0.0018), { fov: 42 });
// shot 4: the tank from the street, then a 3/4 from the left
const S4a = (f: number) => dolly([34, 1.7, 2], [-4, 9, -30], pushK(f, 283, 0.0016), { fov: 50 });
const S4b = (f: number) => dolly([-34, 1.6, 4], [-4, 9, -30], pushK(f, 330, 0.0016), { fov: 46 });
// shot 5: the leaking seam, the foreman, the drip
const S5a = (f: number) => dolly([-2, 2.3, -13.2], [-3.2, 2.1, -16.2], pushK(f, 372, 0.0015), { fov: 36 });
const S5b = (f: number) => dolly([1, 1.8, -10], [-3, 3.5, -16.2], pushK(f, 440, 0.0012), { fov: 40 });
const S5c = (f: number) => dolly([-6, 1.4, -12.4], [-3.5, 1.6, -16.2], pushK(f, 486, 0.0016), { fov: 34 });
// shot 6: the man in charge, at his desk
const S6a = (f: number) => dolly([0, 1.55, -4.2], [0, 1.35, 2.0], pushK(f, 528, 0.0012), { fov: 40 });
const S6b = (f: number) => dolly([0.9, 1.5, 0.2], [0.2, 1.5, 2.2], pushK(f, 566, 0.0018), { fov: 36 });
// shot 7: the thaw: icicles, steam, a kid in shirtsleeves, the seam ticking.
// S7a used to sit 4 m off the tenement facade and filled the frame with flat brick; it now pulls well back into
// the street so the frame carries the sunlit sky and the steel tank behind it (fix 1, frames 590-655).
const S7a = (f: number) => dolly([19, 3.1, 12], [-6, 7.2, -21], pushK(f, 612, 0.0014), { fov: 48 });
const S7b = (f: number) => dolly([18, 2.0, 6], [-4, 3.0, -16], pushK(f, 652, 0.0016), { fov: 44 });
const S7c = (f: number) => dolly([2, 1.6, -9], [-4, 4, -16.3], pushK(f, 684, 0.0018), { fov: 38 });
// shot 8: the seam bulges, tears, rivets fire, the wall opens
const S8a = (f: number) => dolly([-2, 2.1, -12.6], [-3.5, 3.2, -16.3], pushK(f, 711, 0.0014), { fov: 36 });
const S8b = (f: number) => dolly([22, 14, 10], [-4, 5, -24], pushK(f, 752, 0.0012), { fov: 46 });
const S8c = (f: number) => dolly([34, 17, 16], [-4, 3, -20], pushK(f, 812, 0.0012), { fov: 46 });
// shot 9: the wave down Commercial Street, the El support folding, the streetcar going over (cameras ahead of the front)
const S9a = (f: number) => dolly([56, 2.8, 1], [18, 5, 7], pushK(f, 864, 0.0012), { fov: 46 });
const S9b = (f: number) => dolly([74, 3.4, 2], [34, 5.5, 8], pushK(f, 930, 0.0012), { fov: 44 });
const S9c = (f: number) => dolly([86, 4.0, 3], [44, 6.5, 9.6], pushK(f, 1000, 0.0014), { fov: 40 });
const S9d = (f: number) => dolly([96, 4.6, 3], [50, 6, 9.6], pushK(f, 1040, 0.0012), { fov: 44 });
// shot 10: flashback, the painter covering the leaks. Pulled well outside the tank (the old lenses sat 2-3 m off
// the wall): a 3/4 wide of the whole painted tank with the scaffold at its base, then a mid on the painted plates.
const S10a = (f: number) => dolly([22, 3.2, 4], [-4, 6.5, -19], pushK(f, 1090, 0.0012), { fov: 50 });
const S10b = (f: number) => dolly([12, 2.6, -6.5], [-2, 3.2, -16], pushK(f, 1128, 0.0016), { fov: 42 });
// shot 11: the fresh paint bleeds. Still well outside the tank, close enough that the repainted patches and the
// brown streaks running down the plates read clearly.
const S11a = (f: number) => dolly([8, 2.2, -8], [-2.5, 2.6, -15.8], pushK(f, 1161, 0.0014), { fov: 40 });
const S11b = (f: number) => dolly([4.5, 2.4, -9.5], [-2.8, 2.4, -15.9], pushK(f, 1200, 0.0018), { fov: 36 });
// shot 12: the desk model: a ring of steel holding a column of liquid (pulled back so the whole ring reads)
const S12a = (f: number) => dolly([0, 1.75, -1.9], [0, 1.0, 2.0], pushK(f, 1239, 0.0012), { fov: 40 });
const S12b = (f: number) => dolly([1.3, 1.65, -0.9], [0, 0.98, 2.0], pushK(f, 1290, 0.0016), { fov: 38 });
// shot 13: the sausage. Pulled back and swung to a 3/4 from the front-left, above the pan, so the sausage splits
// lengthwise ON SCREEN (the halves part along +z, which only reads from the side, never down the barrel).
const S13a = (f: number) => dolly([-3.0, 2.3, -0.8], [0, 1.0, 1.35], pushK(f, 1345, 0.001), { fov: 44 });
const S13b = (f: number) => dolly([-3.4, 2.0, 0.2], [0, 0.95, 1.35], pushK(f, 1420, 0.0016), { fov: 42 });
// shot 14: the residents in court. The bench top (1.22 m) sat exactly on the old 1.5 m lenses and cut every face
// off at the eyes; the lenses now ride at ~2.5 m and look at the row's upper bodies (fix 3, frames 1500-1715).
const S14a = (f: number) => dolly([0, 2.55, -0.6], [0, 1.35, 4.6], pushK(f, 1492, 0.0012), { fov: 44 });
const S14b = (f: number) => dolly([0.9, 2.45, 0.4], [0, 1.3, 4.8], pushK(f, 1550, 0.0016), { fov: 42 });
// shot 15: the investigator, the stamp, the cheque
const S15a = (f: number) => dolly([0, 2.6, -0.7], [0, 1.3, 4.2], pushK(f, 1578, 0.0012), { fov: 44 });
const S15b = (f: number) => dolly([1.0, 2.5, 0.3], [0.1, 1.3, 4.3], pushK(f, 1660, 0.0018), { fov: 42 });
const S15c = (f: number) => dolly([-1.1, 2.5, 0.4], [0.4, 1.25, 4.0], pushK(f, 1700, 0.0016), { fov: 42 });
// shot 16: the park now, then the grass and the ball
const S16a = (f: number) => dolly([9, 2.2, -13], [-2, 1.1, -25], pushK(f, 1754, 0.0012), { fov: 46 });
const S16b = (f: number) => dolly([2, 0.7, -8], [-2, 0.4, -14], pushK(f, 1826, 0.001), { fov: 34 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 182, s: S2a }],
  3: [{ f: 237, s: S3a }, { f: 258, cut: true, s: S3b }],
  4: [{ f: 283, s: S4a }, { f: 330, cut: true, s: S4b }],
  5: [{ f: 372, s: S5a }, { f: 440, cut: true, s: S5b }, { f: 486, cut: true, s: S5c }],
  6: [{ f: 528, s: S6a }, { f: 566, cut: true, s: S6b }],
  7: [{ f: 612, s: S7a }, { f: 652, cut: true, s: S7b }, { f: 684, cut: true, s: S7c }],
  8: [{ f: 711, s: S8a }, { f: 752, cut: true, s: S8b }, { f: 812, cut: true, s: S8c }],
  9: [{ f: 864, s: S9a }, { f: 930, cut: true, s: S9b }, { f: 1000, cut: true, s: S9c }, { f: 1040, cut: true, s: S9d }],
  10: [{ f: 1090, s: S10a }, { f: 1128, cut: true, s: S10b }],
  11: [{ f: 1161, s: S11a }, { f: 1200, cut: true, s: S11b }],
  12: [{ f: 1239, s: S12a }, { f: 1290, cut: true, s: S12b }],
  13: [{ f: 1345, s: S13a }, { f: 1420, cut: true, s: S13b }],
  14: [{ f: 1492, s: S14a }, { f: 1550, cut: true, s: S14b }],
  15: [{ f: 1578, s: S15a }, { f: 1660, cut: true, s: S15b }, { f: 1700, cut: true, s: S15c }],
  16: [{ f: 1754, s: S16a }, { f: 1826, cut: true, s: S16b }],
};

const KICKS: [number, number][] = [[SPLIT, 1.7], [EL_HIT, 1.2], [CAR_TIP, 1.0], [POP, 0.7], [GAVEL[0], 0.5], [GAVEL[1], 0.5]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
/** per-shot visibility helpers used by the world */
export const isFloodShot = (id: number) => SHOTS[id - 1].flood;
export const isPaintShot = (id: number) => !!SHOTS[id - 1].paint;
