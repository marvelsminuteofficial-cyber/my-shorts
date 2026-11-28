// The molasses cast: flat cards in the 3D street. Outfits are ours (1919 North End workers, a company clerk, a
// court investigator, residents, 2026 kids). Effects are unlit cards: rivets, drips, foam, dust, a cheque, a ball.
import { Pen, Outfit, Expr, FrontOpts, SideOpts } from "./toon";
import { Stage, CamInfo, person, viewOf, lidAt, blob, prepare, Who } from "./cast";
import { SHOTS, SPLIT, rivetT, EL_HIT, CAR_TIP, GAVEL, clamp01, TANK, TR, frontX } from "./mstory";

const SKIN = ["#ffe2c2", "#f5c9a0", "#ecd0b6", "#c99067"];
const FOLK: Outfit[] = [
  { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#4a3426", skin: SKIN[0], hat: "cap", cap: "#2f4a6a" },
  { jacket: "#8c3b4a", pants: "#3b3f52", boots: "#4a3426", skin: SKIN[1], hat: "bonnet", dress: "#c25a7a" },
  { jacket: "#5d7a3a", pants: "#3b3f52", boots: "#4a3426", skin: SKIN[2], hat: "tophat" },
  { jacket: "#b5653f", pants: "#3b3f52", boots: "#4a3426", skin: SKIN[3], hat: "bonnet", dress: "#d9a441" },
  { jacket: "#2f5f6a", pants: "#3b3f52", boots: "#4a3426", skin: SKIN[0], hat: "cap", cap: "#5a3b2a" },
  { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#4a3426", skin: SKIN[1], hat: "tophat" },
];
export const FOREMAN: Outfit = { jacket: "#5a6b7a", pants: "#3a3f4a", boots: "#2a211c", hat: "cap", cap: "#3d4a5a", belt: "#6b4a2c", build: "stout", skin: SKIN[0], moustache: "#4a3020" };
const PAINTER: Outfit = { jacket: "#e8e4d8", pants: "#4a5a6a", boots: "#3a2a20", hat: "cap", cap: "#c8b88a", skin: SKIN[2] };
const CLERK: Outfit = { jacket: "#2f3a4a", pants: "#2a2f3a", boots: "#1a1a1a", hat: "tophat", buttons: "#d9b04a", moustache: "#3a2a20", skin: SKIN[0], build: "stout" };
const INVESTIGATOR: Outfit = { jacket: "#3a3a44", pants: "#2a2a34", boots: "#1a1a1a", hat: "tophat", moustache: "#6a6a6a", skin: SKIN[1], build: "stout" };
const KID1919: Outfit = { jacket: "#c85a3a", pants: "#3a4a6a", boots: "#3a2a20", hat: "cap", cap: "#4a6a8a", build: "kid", skin: SKIN[0] };
const MODERN: Outfit[] = [
  { jacket: "#e86a3a", pants: "#3a5a8a", boots: "#f0f0f0", hat: "cap", cap: "#2a5a9a", build: "kid", skin: SKIN[0] },
  { jacket: "#4a9a5a", pants: "#3a3f4a", boots: "#f0f0f0", hat: "cap", cap: "#c83a3a", build: "kid", skin: SKIN[3] },
  { jacket: "#e8c84a", pants: "#3a4a6a", boots: "#f0f0f0", hat: "cap", cap: "#3a3a44", build: "kid", skin: SKIN[1] },
];

const q = (v: number, n = 120) => Math.round(v * n) / n;
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

type Opt = { side?: boolean; mirror?: boolean; scale?: number; shadow?: boolean; yaw?: number };
/** cards are drawn 2.16 m tall; the 1919 sets are built to real human scale, so people stand ~1.73 m */
const HUMAN = 0.8;
const put = (out: Stage, cam: CamInfo, who: Who, x: number, y: number, z: number, fo: FrontOpts, so: SideOpts, o: Opt = {}) => {
  const view = o.side !== undefined ? { side: o.side, mirror: o.mirror ?? false } : viewOf(cam, x, z, 0, -1);
  const sc = (o.scale ?? 1) * HUMAN;
  const p = person(cam, who, x, y, z, view, fo, so, sc);
  if (o.yaw !== undefined) p.yaw = o.yaw;
  out.places.push(p);
  if (o.shadow !== false) blob(out, x, y, z, sc);
};

// ---------------- effects ----------------
const fxRivet = (p: Pen) => {
  p.poly([[30, 50], [50, 30], [70, 50], [50, 70]], "#2a2a30", 6);
  p.ell(50, 50, 12, 12, "#8a8f98", 4);
};
const fxDrop = (p: Pen) => {
  p.poly([[30, 10], [52, 60], [46, 96], [30, 112], [14, 96], [8, 60]], "#5a3418", 4);
  p.ell(24, 66, 7, 12, "#a9743f", 0);
};
const fxFoam = (p: Pen) => {
  for (const [x, y, r] of [[70, 110, 44], [120, 96, 38], [156, 112, 30], [96, 76, 30]] as const) p.ell(x, y, r, r * 0.8, "#e2c49a", 0);
  for (const [x, y, r] of [[84, 104, 20], [132, 100, 16]] as const) p.ell(x, y, r, r * 0.8, "#f4e2c2", 0);
};
const fxDust = (p: Pen) => {
  for (const [x, y, r, c] of [[100, 120, 70, "#b08a62"], [150, 100, 52, "#c8a078"], [60, 104, 48, "#9a7450"]] as const) p.ell(x, y, r, r * 0.85, c, 0);
};
const fxCheque = (p: Pen) => {
  p.poly([[20, 26], [220, 20], [224, 118], [24, 124]], "#f6f1e2", 5);
  for (let i = 0; i < 3; i++) p.stroke([[44, 52 + i * 20], [150 - i * 18, 50 + i * 20]], 5, "#8a8f9a");
  p.ell(190, 92, 16, 16, "#c8a03a", 4);
  p.stroke([[190, 78], [190, 106]], 3, "#8a6a2a");
};
const fxBall = (p: Pen) => {
  p.ell(50, 50, 40, 40, "#f8f4ea", 5);
  p.arc(50, 50, 30, 30, -60, 60, 3, "#c83a3a");
  p.arc(50, 50, 30, 30, 120, 240, 3, "#c83a3a");
};
const fxPaint = (p: Pen) => {
  p.poly([[40, 0], [96, 0], [90, 150], [74, 210], [62, 150], [54, 240], [40, 150]], "#4a2a12", 0);
  p.poly([[46, 0], [88, 0], [84, 120], [72, 160], [62, 120]], "#6b4426", 0);
};

/** 30 rivets fired from the seam: deterministic, ballistic, gone after ~1 s */
const rivets = (t: number, out: Stage) => {
  for (let i = 0; i < 30; i++) {
    const birth = rivetT + (i % 7) * 0.055 + hh(i) * 0.05, age = t - birth;
    if (age <= 0 || age > 1.05) continue;
    const vx = (hh(i, 2) - 0.35) * 11, vy = 3 + hh(i, 3) * 8, vz = 4 + hh(i, 4) * 10;
    const y = 1.4 + hh(i, 5) * 11 + vy * age - 4.9 * age * age;
    if (y < 0.1) continue;
    const x = TANK[0] + 0.3 + vx * age, z = TANK[2] + TR + 0.12 + vz * age;
    out.fx.push({ key: "rivet", cw: 100, ch: 100, draw: fxRivet, x, y, z, w: 0.11, h: 0.11, rot: age * 7 + i });
  }
};

// ---------------- per-shot staging ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  prepare(cam, s.light);

  if (id === 1) {
    // fleeing the wall: three cards in the street, running at the lens
    const spots: [number, number, number][] = [[42, 0, 3], [39, 0, 8], [45, 0, 5.5]];
    spots.forEach(([x, y, z], i) => {
      const ph = (t * 2.1 + i * 0.37) % 1;
      put(out, cam, { i: i + 10, o: FOLK[i], okey: `run${i}` }, x + t * 0.6, y, z,
        { mode: "march", phase: ph, expr: i === 1 ? "shock" : "nervous", look: 0, lift: 100, blink: lidAt(t, i + 10) },
        { mode: "march", phase: ph, expr: "nervous", stomp: 1.5, stride: 1.6 }, { side: false });
    });
    for (let i = 0; i < 5; i++) {
      const x = 22 + hh(i, 2) * 18, z = -6 + hh(i, 3) * 12;
      out.fx.push({ key: `foam${i % 3}`, cw: 200, ch: 200, draw: fxFoam, x, y: 0.4 + hh(i, 4) * 1.2, z, w: 2.2 + hh(i, 5) * 1.5, h: 1.4, soft: true });
    }
  }

  if (id === 2) {
    // one fireman standing in the empty street; a hat and a puddle do the rest (world props)
    put(out, cam, { i: 20, o: FOREMAN, okey: "fireman" }, 6, 0, 7,
      { mode: "stand", expr: "pained", look: -1, headTilt: 0.12, blink: lidAt(t, 20) },
      { mode: "stand", expr: "pained", blink: lidAt(t, 20) }, { side: false });
    out.fx.push({ key: "puddle", cw: 300, ch: 160, draw: (p) => { p.ell(150, 80, 140, 60, "#4a2a12", 0); p.ell(110, 70, 60, 20, "#6b4426", 0); }, x: 2, y: 0.02, z: 2, w: 6, h: 3.2, flat: true });
  }

  if (id === 3) {
    put(out, cam, { i: 21, o: FOLK[4], okey: "dock1" }, 16, 0, 7, { mode: "stand", expr: "neutral", look: 1, blink: lidAt(t, 21) }, { mode: "stand", expr: "neutral" }, { side: false });
    put(out, cam, { i: 22, o: FOLK[2], okey: "dock2" }, 18.2, 0, 7.8, { mode: "stand", expr: "stern", look: -1, blink: lidAt(t, 22) }, { mode: "stand", expr: "stern" }, { side: false });
    put(out, cam, { i: 23, o: FOLK[3], okey: "shawl" }, 8, 0, 12, { mode: "stand", expr: "neutral", blink: lidAt(t, 23) }, { mode: "stand", expr: "neutral" }, { side: false });
    for (let i = 0; i < 4; i++) {
      const u = ((t * 0.22 + i * 0.25) % 1);
      out.fx.push({ key: `steam${q(u, 20)}`, cw: 200, ch: 200, draw: fxDust, x: 12 + i * 0.8, y: 0.3 + u * 1.6, z: 9, w: 0.9 + u * 0.9, h: 0.9 + u * 0.9, soft: true });
    }
  }

  if (id === 4) {
    put(out, cam, { i: 24, o: FOREMAN, okey: "foreman" }, 3, 0, -8,
      { mode: "stand", expr: "stern", look: 0, headTilt: -0.16, blink: lidAt(t, 24) }, { mode: "stand", expr: "stern" }, { side: false });
    put(out, cam, { i: 25, o: FOLK[0], okey: "clerk4" }, 6.5, 0, -5.5, { mode: "stand", expr: "neutral", look: 0, headTilt: -0.12, blink: lidAt(t, 25) }, { mode: "stand", expr: "neutral" }, { side: false });
  }

  if (id === 5) {
    put(out, cam, { i: 26, o: FOREMAN, okey: "foreman5" }, 1.2, 0, -13,
      { mode: "stand", expr: t > 13.2 ? "nervous" : "neutral", look: -1, blink: lidAt(t, 26) },
      { mode: "stand", expr: "nervous", blink: lidAt(t, 26) }, { side: false });
    // the drip: one bead falls every 0.9 s from the seam at 4.4 m
    for (let k = 0; k < 3; k++) {
      const u = ((t * 1.1 + k * 0.33) % 1);
      out.fx.push({ key: `drop${q(u, 30)}`, cw: 60, ch: 120, draw: fxDrop, x: -3.2 + k * 0.12, y: 4.4 - u * 3.9, z: -16.1, w: 0.1, h: 0.2 });
    }
    out.fx.push({ key: "paintstreak", cw: 120, ch: 300, draw: fxPaint, x: -3.3, y: 2.9, z: -16.12, w: 0.5, h: 1.5 });
  }

  if (id === 6) {
    put(out, cam, { i: 27, o: CLERK, okey: "jell" }, 0, 0, 3.0,
      { mode: "stand", expr: t > 17.9 ? "grin" : "neutral", look: 0, blink: lidAt(t, 27, [17.9]) },
      { mode: "stand", expr: "neutral" }, { side: false });
    put(out, cam, { i: 28, o: FOLK[5], okey: "assistant" }, -2.4, 0, 2.3,
      { mode: "stand", expr: "nervous", look: 1, blink: lidAt(t, 28) }, { mode: "stand", expr: "nervous" }, { side: false });
  }

  if (id === 7) {
    put(out, cam, { i: 29, o: KID1919, okey: "kid7" }, 8, 0, 11.5,
      { mode: "stand", expr: "grin", look: 0, headTilt: -0.18, blink: lidAt(t, 29) }, { mode: "stand", expr: "grin" }, { side: false, scale: 0.72 });
    put(out, cam, { i: 30, o: FOLK[1], okey: "woman7" }, 14, 0, 8, { mode: "stand", expr: "smile", look: 0, blink: lidAt(t, 30) }, { mode: "stand", expr: "smile" }, { side: false });
    for (let i = 0; i < 6; i++) {
      const u = ((t * 1.3 + i * 0.19) % 1);
      out.fx.push({ key: `thaw${q(u, 30)}`, cw: 60, ch: 120, draw: fxDrop, x: 4 + i * 0.7, y: 5.1 - u * 4.6, z: 13.9, w: 0.09, h: 0.18 });
    }
    for (let i = 0; i < 3; i++) {
      const u = ((t * 0.25 + i * 0.33) % 1);
      out.fx.push({ key: `steam7${q(u, 20)}`, cw: 200, ch: 200, draw: fxDust, x: 16 + i * 1.2, y: 0.3 + u * 1.8, z: 6, w: 1.1 + u, h: 1.1 + u, soft: true });
    }
  }

  if (id === 8) {
    rivets(t, out);
    const u = clamp01((t - SPLIT) / 0.5);
    if (t >= SPLIT) out.fx.push({ key: `burst${q(u, 20)}`, cw: 200, ch: 200, draw: fxDust, x: TANK[0], y: 2.2, z: TANK[2] + TR + 0.4, w: 5 + 7 * u, h: 4 + 5 * u, soft: true });
    if (t > 27.2) {
      const ph = (t * 2.4) % 1;
      put(out, cam, { i: 31, o: FOLK[0], okey: "runner8" }, 8, 0, -6,
        { mode: "march", phase: ph, expr: "shock", look: 0, lift: 100, blink: lidAt(t, 31) },
        { mode: "march", phase: ph, expr: "shock", stomp: 1.5, stride: 1.6 }, { side: false });
    }
  }

  if (id === 9) {
    const fx0 = frontX(t);
    // people running just ahead of the wall, toward the lens
    const spots: [number, number][] = [[7, -3], [9.5, 4], [12, 0], [14.5, 6]];
    spots.forEach(([dx, z], i) => {
      const ph = (t * 2.2 + i * 0.29) % 1;
      put(out, cam, { i: 40 + i, o: FOLK[i], okey: `flee${i}` }, fx0 + dx, 0, z,
        { mode: "march", phase: ph, expr: i % 2 ? "shock" : "nervous", look: 0, lift: 105, blink: lidAt(t, 40 + i) },
        { mode: "march", phase: ph, expr: "shock", stomp: 1.6, stride: 1.7 }, { side: false });
    });
    for (let i = 0; i < 7; i++) {
      const u = ((t * 1.6 + i * 0.17) % 1);
      out.fx.push({ key: `foam9${q(u, 20)}`, cw: 200, ch: 200, draw: fxFoam, x: fx0 - 1.5 - hh(i) * 5, y: 2 + u * 4.5, z: -6 + hh(i, 2) * 14, w: 2.4 + u * 2, h: 1.6 + u, soft: true });
    }
    if (t >= EL_HIT) {
      const u = clamp01((t - EL_HIT) / 0.6);
      out.fx.push({ key: `eldust${q(u, 20)}`, cw: 200, ch: 200, draw: fxDust, x: 36, y: 8.6, z: 11.8, w: 3 + 4 * u, h: 2.4 + 3 * u, soft: true });
    }
    if (t >= CAR_TIP) {
      const u = clamp01((t - CAR_TIP) / 0.8);
      out.fx.push({ key: `cardust${q(u, 20)}`, cw: 200, ch: 200, draw: fxDust, x: 44, y: 7.2, z: 10, w: 3 + 4 * u, h: 2.4 + 3 * u, soft: true });
    }
  }

  if (id === 10 || id === 11) {
    const expr: Expr = id === 10 ? (t < 36.6 ? "grin" : "smile") : t < 39.2 ? "nervous" : "shock";
    put(out, cam, { i: 50, o: PAINTER, okey: "painter" }, -0.6, 3.35, -15.3,
      { mode: "stand", expr, look: id === 10 ? -1 : 1, prop: "brush", blink: lidAt(t, 50), headTilt: -0.05 },
      { mode: "stand", expr, blink: lidAt(t, 50) }, { side: false, shadow: false });
    // the fresh brown stroke he is laying down
    out.fx.push({ key: "stroke", cw: 120, ch: 300, draw: fxPaint, x: -3.3, y: 3.25, z: -16.11, w: 0.7, h: 1.7 });
    if (id === 11) {
      const u = clamp01((t - 38.7) / 2.0);
      out.fx.push({ key: `bleed${q(u, 30)}`, cw: 120, ch: 300, draw: fxPaint, x: -3.2, y: 3.4 - u * 0.9, z: -16.1, w: 0.55, h: 1.2 + u * 0.9 });
      out.fx.push({ key: `drop11${q((t * 1.4) % 1, 30)}`, cw: 60, ch: 120, draw: fxDrop, x: -3.2, y: 3.0 - ((t * 1.4) % 1) * 2.2, z: -16.05, w: 0.12, h: 0.24 });
    }
  }

  if (id === 14) {
    // the residents in court, the city's investigator at the end of the row
    for (let i = 0; i < 4; i++) {
      const x = -1.65 + i * 1.1;
      put(out, cam, { i: 70 + i, o: FOLK[i], okey: `res${i}` }, x, 0, 5.05 + (i % 2) * 0.12,
        { mode: "stand", expr: i % 3 === 1 ? "pained" : "stern", look: 0, blink: lidAt(t, 70 + i) },
        { mode: "stand", expr: "stern" }, { side: false });
    }
    put(out, cam, { i: 60, o: INVESTIGATOR, okey: "inv" }, -2.9, 0, 4.9,
      { mode: "stand", expr: "stern", look: 1, blink: lidAt(t, 60) }, { mode: "stand", expr: "stern" }, { side: false });
  }

  if (id === 15) {
    const k = Math.max(0, ...GAVEL.map((g) => 1 - Math.abs(t - g + 0.03) / 0.22));
    put(out, cam, { i: 62, o: INVESTIGATOR, okey: "inv15" }, 0, 0, 4.3,
      { mode: "stand", expr: "stern", look: 0, prop: ["hammer", q(1 - k, 30)], blink: lidAt(t, 62) },
      { mode: "stand", expr: "stern" }, { side: false });
    put(out, cam, { i: 63, o: CLERK, okey: "company15" }, 1.9, 0, 3.6,
      { mode: "stand", expr: t > 55.2 ? "relief" : "nervous", look: -1, blink: lidAt(t, 63) },
      { mode: "stand", expr: "nervous" }, { side: false });
    if (t > 55.2) out.fx.push({ key: "cheque", cw: 240, ch: 140, draw: fxCheque, x: 1.55, y: 1.3, z: 3.4, w: 0.55, h: 0.32, rot: -0.12 });
    for (const g of GAVEL) if (t >= g && t < g + 0.2) {
      const u = (t - g) / 0.2;
      out.fx.push({ key: `gavel${q(u, 20)}`, cw: 200, ch: 200, draw: fxDust, x: 0.5, y: 1.15, z: 4.1, w: 0.9 + u * 0.5, h: 0.9 + u * 0.5, soft: true });
    }
  }

  if (id === 16) {
    if (t < 60.8) {
      // a Little League diamond on the old tank footprint: batter, pitcher, catcher, a fielder, a runner, a coach
      put(out, cam, { i: 80, o: MODERN[0], okey: "batter" }, 6, 0, -18,
        { mode: "stand", expr: "grin", look: 0, prop: "bat", blink: lidAt(t, 80) }, { mode: "stand", expr: "grin" }, { side: false, scale: 0.74 });
      put(out, cam, { i: 81, o: MODERN[1], okey: "pitcher" }, -5, 0, -26,
        { mode: "stand", expr: "grin", look: 0, blink: lidAt(t, 81) }, { mode: "stand", expr: "grin" }, { side: false, scale: 0.74 });
      put(out, cam, { i: 82, o: MODERN[2], okey: "catcher" }, 6, 0, -21,
        { mode: "sit", expr: "grin", look: 0, blink: lidAt(t, 82) }, { mode: "stand", expr: "grin" }, { side: false, scale: 0.7 });
      put(out, cam, { i: 83, o: MODERN[1], okey: "fielder" }, 13, 0, -30,
        { mode: "stand", expr: "smile", look: 0, blink: lidAt(t, 83) }, { mode: "stand", expr: "smile" }, { side: false, scale: 0.72 });
      const ph = (t * 2.3) % 1;
      put(out, cam, { i: 84, o: MODERN[0], okey: "runner" }, -1 + (t - 58.5) * 1.6, 0, -22,
        { mode: "march", phase: ph, expr: "laugh", look: 0, lift: 80, blink: lidAt(t, 84) },
        { mode: "march", phase: ph, expr: "laugh", stomp: 1.2, stride: 1.1 }, { side: false, scale: 0.72 });
      put(out, cam, { i: 85, o: FOLK[5], okey: "coach" }, 17, 0, -19,
        { mode: "stand", expr: "smile", look: -1, blink: lidAt(t, 85) }, { mode: "stand", expr: "smile" }, { side: false });
      out.fx.push({ key: "ball", cw: 100, ch: 100, draw: fxBall, x: 1.5, y: 0.06, z: -14.2, w: 0.12, h: 0.12, flat: true });
    } else {
      out.fx.push({ key: "ball", cw: 100, ch: 100, draw: fxBall, x: -1.4, y: 0.06, z: -14.6, w: 0.12, h: 0.12, flat: true });
    }
  }

  return out;
};
