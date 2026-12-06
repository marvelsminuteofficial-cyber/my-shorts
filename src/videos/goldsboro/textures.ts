import * as THREE from "three";

/**
 * Procedural canvas textures for the Goldsboro episode: painted bomber skin,
 * riveted panels, winter soil, wet mud, woven parachute canopy, bark and the
 * typed page of the Sandia reassessment. Every texture is drawn once and cached.
 */

const cache = new Map<string, THREE.CanvasTexture>();

const paint = (size: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture => {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const g = canvas.getContext("2d");
  if (g) draw(g);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

const noise = (g: CanvasRenderingContext2D, size: number, count: number, alpha: number, dark: boolean): void => {
  for (let i = 0; i < count; i += 1) {
    const a = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const b = (Math.sin(i * 78.233) * 12543.187) % 1;
    const x = Math.abs(a) * size;
    const y = Math.abs(b) * size;
    const r = 1 + Math.abs(Math.sin(i * 3.7)) * 2.6;
    g.fillStyle = dark ? `rgba(10,14,22,${alpha})` : `rgba(255,255,255,${alpha})`;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
};

/** Soft round dot: dust, motes, spray. */
export const makeDotTexture = (): THREE.CanvasTexture =>
  paint(64, (g) => {
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.42, "rgba(255,255,255,0.9)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
  });

/** Filled halo: flashes, lamps, beacons. */
export const makeHaloTexture = (): THREE.CanvasTexture =>
  paint(256, (g) => {
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.25, "rgba(255,255,255,0.55)");
    grad.addColorStop(0.55, "rgba(255,255,255,0.16)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
  });

/** Hollow ring: shockwaves and pressure waves. */
export const makeRingTexture = (): THREE.CanvasTexture =>
  paint(256, (g) => {
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, "rgba(255,255,255,0)");
    grad.addColorStop(0.38, "rgba(255,255,255,0)");
    grad.addColorStop(0.47, "rgba(255,255,255,0.85)");
    grad.addColorStop(0.56, "rgba(255,255,255,0.26)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
  });

/** Painted aluminium bomber skin: panels, seams, rivets, weathering. */
export const makeAirframeTexture = (): THREE.CanvasTexture => {
  const key = "airframe";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = paint(512, (g) => {
    g.fillStyle = "#8E9BB0";
    g.fillRect(0, 0, 512, 512);
    // sun-bleached vertical panel variation
    for (let i = 0; i < 26; i += 1) {
      const x = (i / 26) * 512 + (Math.abs(Math.sin(i * 9.1)) * 12 - 6);
      g.fillStyle = `rgba(${120 + (i % 3) * 8},${132 + (i % 4) * 6},${152 + (i % 5) * 5},0.28)`;
      g.fillRect(x, 0, 34, 512);
    }
    // seams
    g.strokeStyle = "rgba(40,50,66,0.55)";
    g.lineWidth = 2;
    for (let i = 0; i < 8; i += 1) {
      g.beginPath();
      g.moveTo(0, (i + 0.5) * 64);
      g.lineTo(512, (i + 0.5) * 64);
      g.stroke();
    }
    // rivets
    g.fillStyle = "rgba(52,62,80,0.5)";
    for (let row = 0; row < 16; row += 1) {
      for (let col = 0; col < 40; col += 1) {
        const x = col * 13 + 6 + (row % 2) * 4;
        const y = row * 32 + 8;
        g.beginPath();
        g.arc(x, y, 1.3, 0, Math.PI * 2);
        g.fill();
      }
    }
    noise(g, 512, 900, 0.05, true);
    noise(g, 512, 500, 0.05, false);
  });
  cache.set(key, tex);
  return tex;
};

/** Winter farmland: tilled rows, stubble, tractor scars. */
export const makeFieldTexture = (): THREE.CanvasTexture => {
  const key = "field";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = paint(512, (g) => {
    g.fillStyle = "#8A7A4E";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i += 1) {
      const y = i * 6 + Math.abs(Math.sin(i * 5.1)) * 4;
      g.fillStyle = i % 2 ? "rgba(146,130,84,0.5)" : "rgba(92,82,51,0.5)";
      g.fillRect(0, y, 512, 3);
    }
    // broken clods
    noise(g, 512, 1400, 0.12, true);
    noise(g, 512, 800, 0.1, false);
  });
  cache.set(key, tex);
  return tex;
};

/** Wet river-bottom mud: dark, glossy-wet speckle. */
export const makeMudTexture = (): THREE.CanvasTexture => {
  const key = "mud";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = paint(512, (g) => {
    g.fillStyle = "#463C29";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 60; i += 1) {
      const a = Math.abs(Math.sin(i * 1.37));
      const rad = 20 + a * 90;
      const grad = g.createRadialGradient(a * 512, Math.abs(Math.cos(i * 2.1)) * 512, 0, a * 512, Math.abs(Math.cos(i * 2.1)) * 512, rad);
      grad.addColorStop(0, "rgba(74,63,43,0.5)");
      grad.addColorStop(1, "rgba(30,26,17,0.0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 512, 512);
    }
    noise(g, 512, 2200, 0.14, true);
  });
  cache.set(key, tex);
  return tex;
};

/** Pine bark for the tree line. */
export const makeBarkTexture = (): THREE.CanvasTexture => {
  const key = "bark";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = paint(256, (g) => {
    g.fillStyle = "#3A3226";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 64; i += 1) {
      const x = (i * 97) % 256;
      g.strokeStyle = i % 2 ? "rgba(24,20,14,0.6)" : "rgba(88,76,56,0.35)";
      g.lineWidth = 1 + (i % 3);
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + 6, 256);
      g.stroke();
    }
  });
  cache.set(key, tex);
  return tex;
};

/** Woven parachute canopy: bright nylon with warp threads. */
export const makeCanopyTexture = (): THREE.CanvasTexture =>
  paint(256, (g) => {
    g.fillStyle = "#DDE6EE";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 256; i += 4) {
      g.fillStyle = i % 8 ? "rgba(196,208,220,0.55)" : "rgba(246,250,253,0.55)";
      g.fillRect(i, 0, 2, 256);
    }
    for (let i = 0; i < 256; i += 4) {
      g.fillStyle = i % 8 ? "rgba(196,208,220,0.35)" : "rgba(246,250,253,0.35)";
      g.fillRect(0, i, 256, 2);
    }
  });

/** Typed page: the Sandia post-mortem, warm paper and dark type. */
export const makePaperTexture = (): THREE.CanvasTexture => {
  const key = "paper";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = paint(512, (g) => {
    g.fillStyle = "#E7DFCB";
    g.fillRect(0, 0, 512, 512);
    noise(g, 512, 1600, 0.05, true);
    g.fillStyle = "rgba(30,34,44,0.82)";
    const head = ["SANDIA", "POST-MORTEM", "1969"];
    head.forEach((word, i) => {
      g.font = "bold 30px monospace";
      g.fillText(word, 40, 58 + i * 36);
    });
    g.fillRect(40, 170, 200, 14);
    for (let i = 0; i < 22; i += 1) {
      const w = 300 + Math.abs(Math.sin(i * 7.3)) * 150;
      g.globalAlpha = i % 7 === 0 ? 0.15 : 0.72;
      g.fillRect(40, 200 + i * 13, w, 5);
    }
    g.globalAlpha = 1;
  });
  cache.set(key, tex);
  return tex;
};

/** Switch drum face: the words SAFE and ARM around a rotary selector. */
export const makeDrumFaceTexture = (text: "SAFE" | "ARM"): THREE.CanvasTexture => {
  const key = `drum-${text}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = paint(256, (g) => {
    g.fillStyle = "#22293A";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(190,205,230,0.5)";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(128, 128, 92, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = text === "SAFE" ? "#8FD6A0" : "#F3A0A0";
    g.font = "bold 54px monospace";
    g.textAlign = "center";
    g.fillText(text, 128, 146);
    g.textAlign = "left";
    g.fillStyle = "rgba(56,189,248,0.85)";
    g.fillRect(40, 40, 40, 6);
  });
  cache.set(key, tex);
  return tex;
};

/** Biological-shaft plywood: the dig's shoring walls. */
export const makePlywoodTexture = (): THREE.CanvasTexture =>
  paint(256, (g) => {
    g.fillStyle = "#9A8256";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 10; i += 1) {
      g.fillStyle = i % 2 ? "rgba(120,96,58,0.5)" : "rgba(176,152,104,0.5)";
      g.fillRect(0, i * 26 + 3, 256, 20);
    }
    noise(g, 256, 800, 0.09, true);
  });

/* --------------------------------------------------------------- easing */

export const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

export const easeOutCubic = (value: number): number => 1 - Math.pow(1 - clamp01(value), 3);

export const easeInOutCubic = (value: number): number => {
  const t = clamp01(value);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

export const easeInCubic = (value: number): number => Math.pow(clamp01(value), 3);

/** Deterministic pseudo-random in [0,1) — never Math.random in a render. */
export const hash = (seed: number): number => {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
};

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Map a local frame onto [0,1] across [from,to], clamped. */
export const span = (local: number, from: number, to: number): number =>
  clamp01((local - from) / Math.max(1, to - from));