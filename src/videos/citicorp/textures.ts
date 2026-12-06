import * as THREE from "three";

/**
 * Shared canvas textures + easing for the Citicorp episode. Each texture is drawn
 * once on a deterministic canvas (no Math.random in a render) and reused.
 */

/** A soft round dot: dust, motes, spray, rain. */
export const makeDotTexture = (): THREE.CanvasTexture => {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d");
  if (g) {
    const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.42, "rgba(255,255,255,0.92)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.beginPath();
    g.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    g.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

/** A filled halo: bright centre, transparent edge. Lamps, flashes, welding arcs. */
export const makeHaloTexture = (): THREE.CanvasTexture => {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d");
  if (g) {
    const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.25, "rgba(255,255,255,0.55)");
    grad.addColorStop(0.55, "rgba(255,255,255,0.16)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

/** A hollow ring: transparent centre, glowing rim. Pins, markers, shockwaves. */
export const makeRingTexture = (): THREE.CanvasTexture => {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d");
  if (g) {
    const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(255,255,255,0)");
    grad.addColorStop(0.36, "rgba(255,255,255,0)");
    grad.addColorStop(0.47, "rgba(255,255,255,0.85)");
    grad.addColorStop(0.55, "rgba(255,255,255,0.28)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

/**
 * A curtain-wall window grid for the tower and the block around it.
 * Deterministic lit windows (seeded), used as map + emissiveMap.
 */
export const makeWindowTexture = (opts: {
  cols: number;
  rows: number;
  litRatio: number;
  seed: number;
  base?: string;
  warm?: string;
  cool?: string;
}): THREE.CanvasTexture => {
  const w = 256;
  const h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d");
  if (g) {
    g.fillStyle = opts.base ?? "#0A1322";
    g.fillRect(0, 0, w, h);
    const cw = w / opts.cols;
    const ch = h / opts.rows;
    for (let r = 0; r < opts.rows; r += 1) {
      for (let c = 0; c < opts.cols; c += 1) {
        const v = hash(opts.seed + r * 7.31 + c * 3.77);
        if (v < opts.litRatio) {
          const warm = hash(opts.seed + r * 11.13 + c * 5.19) < 0.62;
          g.fillStyle = warm ? opts.warm ?? "#D9B87A" : opts.cool ?? "#7FC4E8";
          g.globalAlpha = 0.55 + v * 0.45;
        } else {
          g.fillStyle = "#101B2E";
          g.globalAlpha = 0.8;
        }
        g.fillRect(c * cw + cw * 0.22, r * ch + ch * 0.24, cw * 0.56, ch * 0.52);
      }
    }
    g.globalAlpha = 1;
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

/* --------------------------------------------------------------- math */

export const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

export const easeOutCubic = (value: number): number => 1 - Math.pow(1 - clamp01(value), 3);

export const easeInOutCubic = (value: number): number => {
  const t = clamp01(value);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

export const easeOutBack = (value: number): number => {
  const t = clamp01(value);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

export const easeOutExpo = (value: number): number => {
  const t = clamp01(value);
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
};

/** Deterministic pseudo-random in [0,1) — no Math.random in a render. */
export const hash = (seed: number): number => {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
};

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Map a local frame onto [0,1] across [from,to], clamped. */
export const span = (local: number, from: number, to: number): number =>
  clamp01((local - from) / Math.max(1, to - from));
