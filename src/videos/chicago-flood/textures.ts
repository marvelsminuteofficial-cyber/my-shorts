import * as THREE from "three";

/**
 * Procedural canvas textures for the Chicago flood episode: Chicago common
 * brick, limestone and terra cotta, asphalt and sidewalk, blue Chicago clay,
 * tunnel concrete and rails, creosoted timber, steel plate, river water,
 * hazard stripes, cable bundles and glowing fibre. Every map is drawn once and
 * cached, reused as map / roughnessMap / bumpMap / emissiveMap.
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

/** Soft round dot: water, silt, sparks, foam. */
export const makeDotTexture = (): THREE.CanvasTexture =>
  paint(64, (g) => {
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.42, "rgba(255,255,255,0.9)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
  });

/** Filled halo: sun, lamps, plugs, dawn. */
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

/** Hollow ring: the breach shockwave and the drain vortex. */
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

/** Chicago common brick: four courses, sooty patina, mortar joints. */
export const makeBrickTexture = (): THREE.CanvasTexture => {
  const key = "brick";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = paint(256, (g) => {
    g.fillStyle = "#8E544A";
    g.fillRect(0, 0, 256, 256);
    const h = 12;
    const w = 30;
    for (let row = 0; row < 256 / h; row += 1) {
      for (let col = -1; col < 256 / w + 1; col += 1) {
        const x = col * w + (row % 2 ? w / 2 : 0);
        const y = row * h;
        const t = (Math.abs(Math.sin(row * 7.1 + col * 3.3)) * 26) | 0;
        g.fillStyle = `rgb(${138 + t},${78 + t * 0.7},${66 + t * 0.6})`;
        g.fillRect(x + 1, y + 1, w - 2, h - 2);
        g.fillStyle = "rgba(20,14,12,0.22)";
        g.fillRect(x + 1, y + h - 3, w - 2, 2);
      }
    }
    // soot and weather streaks
    for (let i = 0; i < 40; i += 1) {
      const x = (Math.abs(Math.sin(i * 4.7)) * 256) | 0;
      g.fillStyle = `rgba(28,24,20,${0.04 + Math.abs(Math.sin(i * 2.3)) * 0.05})`;
      g.fillRect(x, 0, 6, 256);
    }
    noise(g, 256, 900, 0.05, true);
  });
  tex.repeat.set(3, 3);
  cache.set(key, tex);
  return tex;
};

/** Indiana limestone base, cornice and sills. */
export const makeLimestoneTexture = (): THREE.CanvasTexture => {
  const key = "limestone";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = paint(256, (g) => {
    g.fillStyle = "#C6B8A2";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(150,138,116,0.55)";
    g.lineWidth = 2;
    for (let i = 0; i < 5; i += 1) {
      g.beginPath();
      g.moveTo(0, i * 52 + 26);
      g.lineTo(256, i * 52 + 26);
      g.stroke();
    }
    for (let i = 0; i < 260; i += 1) {
      const x = (Math.abs(Math.sin(i * 9.1)) * 256) | 0;
      const y = (Math.abs(Math.cos(i * 5.3)) * 256) | 0;
      g.fillStyle = "rgba(120,110,94,0.16)";
      g.beginPath();
      g.arc(x, y, 1 + (i % 3), 0, Math.PI * 2);
      g.fill();
    }
    noise(g, 256, 700, 0.05, true);
  });
  cache.set(key, tex);
  return tex;
};

/** Terra cotta trim, cornice caps and corbels. */
export const makeTerraTexture = (): THREE.CanvasTexture => {
  const key = "terra";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = paint(128, (g) => {
    g.fillStyle = "#C4785A";
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 1200; i += 1) {
      const x = (Math.abs(Math.sin(i * 3.7)) * 128) | 0;
      const y = (Math.abs(Math.cos(i * 8.9)) * 128) | 0;
      g.fillStyle = "rgba(120,60,44,0.12)";
      g.fillRect(x, y, 2, 2);
    }
  });
  cache.set(key, tex);
  return tex;
};

/** Asphalt street with tar seams and a worn brick tram line. */
export const makeAsphaltTexture = (): THREE.CanvasTexture => {
  const key = "asphalt";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = paint(256, (g) => {
    g.fillStyle = "#3C4249";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i += 1) {
      const x = (Math.abs(Math.sin(i * 2.13)) * 256) | 0;
      const y = (Math.abs(Math.cos(i * 7.71)) * 256) | 0;
      g.fillStyle = i % 2 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.09)";
      g.fillRect(x, y, 2, 2);
    }
    g.strokeStyle = "rgba(18,20,24,0.7)";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, 128);
    g.lineTo(256, 112);
    g.stroke();
  });
  tex.repeat.set(8, 4);
  cache.set(key, tex);
  return tex;
};

/** Limestone sidewalk slabs with curb lines. */
export const makeSidewalkTexture = (): THREE.CanvasTexture => {
  const key = "sidewalk";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = paint(256, (g) => {
    g.fillStyle = "#ADA9A0";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(90,88,82,0.6)";
    g.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) {
      g.beginPath();
      g.moveTo(0, i * 64);
      g.lineTo(256, i * 64);
      g.stroke();
      g.beginPath();
      g.moveTo(i * 64, 0);
      g.lineTo(i * 64, 256);
      g.stroke();
    }
    noise(g, 256, 1200, 0.06, true);
    noise(g, 256, 800, 0.05, false);
  });
  tex.repeat.set(6, 6);
  cache.set(key, tex);
  return tex;
};

/** Soft blue Chicago clay: the soil the subway and the tunnel were cut through. */
export const makeClayTexture = (): THREE.CanvasTexture => {
  const key = "clay";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = paint(256, (g) => {
    g.fillStyle = "#6E7B88";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 70; i += 1) {
      const y = i * 4;
      g.fillStyle = i % 2 ? "rgba(88,100,114,0.5)" : "rgba(120,134,148,0.4)";
      g.fillRect(0, y, 256, 2);
    }
    for (let i = 0; i < 40; i += 1) {
      const x = (Math.abs(Math.sin(i * 6.1)) * 256) | 0;
      const y = (Math.abs(Math.cos(i * 3.3)) * 256) | 0;
      const r = 6 + Math.abs(Math.sin(i * 1.9)) * 22;
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, "rgba(40,50,60,0.35)");
      grad.addColorStop(1, "rgba(40,50,60,0)");
      g.fillStyle = grad;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    noise(g, 256, 1500, 0.09, true);
  });
  tex.repeat.set(2, 6);
  cache.set(key, tex);
  return tex;
};

/** Wet clay: slick, glossier, the clay that liquefied inside the breach. */
export const makeWetClayTexture = (): THREE.CanvasTexture => {
  const key = "wetclay";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = paint(256, (g) => {
    g.fillStyle = "#48505C";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 56; i += 1) {
      const a = Math.abs(Math.sin(i * 2.7));
      const grad = g.createRadialGradient(a * 256, Math.abs(Math.cos(i * 1.7)) * 256, 0, a * 256, Math.abs(Math.cos(i * 1.7)) * 256, 40 + a * 70);
      grad.addColorStop(0, "rgba(112,126,140,0.45)");
      grad.addColorStop(1, "rgba(20,26,34,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 256, 256);
    }
    noise(g, 256, 1800, 0.1, true);
  });
  cache.set(key, tex);
  return tex;
};

/** Tunnel lining: coarse concrete with the waterproofed lime plaster skin. */
export const makeTunnelConcreteTexture = (): THREE.CanvasTexture => {
  const key = "tunnelconcrete";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = paint(256, (g) => {
    g.fillStyle = "#8E8C86";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i += 1) {
      const x = (Math.abs(Math.sin(i * 4.1)) * 256) | 0;
      const y = (Math.abs(Math.cos(i * 9.4)) * 256) | 0;
      g.fillStyle = i % 3 ? "rgba(120,118,112,0.4)" : "rgba(160,158,150,0.3)";
      g.fillRect(x, y, 3, 3);
    }
    g.strokeStyle = "rgba(70,68,62,0.4)";
    g.lineWidth = 2;
    for (let i = 0; i < 6; i += 1) {
      g.beginPath();
      g.moveTo(0, i * 44);
      g.lineTo(256, i * 44);
      g.stroke();
    }
    noise(g, 256, 1000, 0.07, true);
  });
  tex.repeat.set(3, 1);
  cache.set(key, tex);
  return tex;
};

/** Creosoted timber piles: split grain, round bolt heads. */
export const makeTimberTexture = (): THREE.CanvasTexture => {
  const key = "timber";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = paint(128, (g) => {
    g.fillStyle = "#6E5236";
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 60; i += 1) {
      g.strokeStyle = i % 2 ? "rgba(48,34,22,0.5)" : "rgba(150,120,84,0.35)";
      g.lineWidth = 1 + (i % 3);
      const x = (i * 13) % 128;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + 8, 128);
      g.stroke();
    }
    noise(g, 128, 600, 0.08, true);
  });
  cache.set(key, tex);
  return tex;
};

/** Brushed steel plate with mill scale and rust blooms. */
export const makeSteelTexture = (): THREE.CanvasTexture => {
  const key = "steel";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = paint(256, (g) => {
    g.fillStyle = "#8C9AAC";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i += 1) {
      const y = (Math.abs(Math.sin(i * 1.7)) * 256) | 0;
      g.fillStyle = i % 2 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)";
      g.fillRect(0, y, 256, 1);
    }
    for (let i = 0; i < 46; i += 1) {
      const x = (Math.abs(Math.sin(i * 8.3)) * 256) | 0;
      const y = (Math.abs(Math.cos(i * 2.9)) * 256) | 0;
      const r = 3 + Math.abs(Math.sin(i * 5.1)) * 12;
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, "rgba(140,78,36,0.5)");
      grad.addColorStop(1, "rgba(140,78,36,0)");
      g.fillStyle = grad;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });
  cache.set(key, tex);
  return tex;
};

/** River surface: ripple bands for map + roughnessMap, foam flecks. */
export const makeWaterTexture = (): THREE.CanvasTexture => {
  const key = "water";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = paint(256, (g) => {
    g.fillStyle = "#7FA8BC";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 110; i += 1) {
      const y = (i * 2.4 + Math.abs(Math.sin(i * 3.1)) * 6) | 0;
      g.strokeStyle = i % 2 ? "rgba(200,230,244,0.24)" : "rgba(40,90,120,0.22)";
      g.lineWidth = 1 + (i % 3);
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(64, y + 4, 192, y - 4, 256, y);
      g.stroke();
    }
    for (let i = 0; i < 500; i += 1) {
      const x = (Math.abs(Math.sin(i * 5.7)) * 256) | 0;
      const y = (Math.abs(Math.cos(i * 3.1)) * 256) | 0;
      g.fillStyle = "rgba(248,252,255,0.3)";
      g.fillRect(x, y, 2, 1);
    }
  });
  tex.repeat.set(4, 4);
  cache.set(key, tex);
  return tex;
};

/** Murky floodwater: dirty, silt-laden, deeper. */
export const makeFloodwaterTexture = (): THREE.CanvasTexture => {
  const key = "floodwater";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = paint(256, (g) => {
    g.fillStyle = "#3B4A45";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 90; i += 1) {
      const y = (i * 3 + Math.abs(Math.sin(i * 4.7)) * 5) | 0;
      g.strokeStyle = i % 2 ? "rgba(90,110,100,0.3)" : "rgba(20,28,26,0.3)";
      g.lineWidth = 1 + (i % 2);
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(256, y + 2);
      g.stroke();
    }
    noise(g, 256, 1400, 0.1, true);
  });
  tex.repeat.set(3, 3);
  cache.set(key, tex);
  return tex;
};

/** Hazard stripes on barricades and dump beds. */
export const makeHazardTexture = (): THREE.CanvasTexture => {
  const key = "hazard";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = paint(128, (g) => {
    g.fillStyle = "#E8B23A";
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = "#1F232B";
    for (let i = -2; i < 6; i += 1) {
      g.save();
      g.translate(i * 32, 0);
      g.rotate(0.5);
      g.fillRect(0, -40, 16, 200);
      g.restore();
    }
    noise(g, 128, 400, 0.06, true);
  });
  tex.repeat.set(3, 1);
  cache.set(key, tex);
  return tex;
};

/** Bundle of copper telephone cables hanging from the tunnel wall. */
export const makeCableTexture = (): THREE.CanvasTexture => {
  const key = "cable";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = paint(128, (g) => {
    g.fillStyle = "#2B2A26";
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 22; i += 1) {
      const y = (i * 6.1 + Math.abs(Math.sin(i * 3.3)) * 4) | 0;
      g.strokeStyle = i % 2 ? "rgba(196,150,74,0.9)" : "rgba(148,108,52,0.9)";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(48, y + 6, 88, y - 6, 128, y);
      g.stroke();
    }
    noise(g, 128, 400, 0.08, true);
  });
  tex.repeat.set(4, 1);
  cache.set(key, tex);
  return tex;
};

/** Glowing fibre strands: the tunnel's second life as a conduit. */
export const makeFibreTexture = (): THREE.CanvasTexture => {
  const key = "fibre";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = paint(128, (g) => {
    g.fillStyle = "#1B2530";
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 26; i += 1) {
      const y = (i * 5.2) | 0;
      g.strokeStyle = i % 3 ? "rgba(56,189,248,0.95)" : "rgba(120,220,255,0.95)";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(40, y + 4, 90, y - 4, 128, y);
      g.stroke();
    }
    noise(g, 128, 300, 0.05, true);
  });
  tex.repeat.set(4, 1);
  cache.set(key, tex);
  return tex;
};

/** Terrazzo tile floor of the Merchandise Mart basement. */
export const makeTileTexture = (): THREE.CanvasTexture => {
  const key = "tile";
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = paint(256, (g) => {
    g.fillStyle = "#9AA0A4";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 24; i += 1) {
      for (let j = 0; j < 24; j += 1) {
        const x = i * 10.6;
        const y = j * 10.6;
        g.fillStyle = `rgba(${150 + ((i * 7 + j * 3) % 40)},${155 + ((i * 5 + j * 11) % 30)},${158 + ((i + j) % 26) % 30},0.5)`;
        g.fillRect(x, y, 10, 10);
        g.fillStyle = "rgba(60,64,68,0.5)";
        g.fillRect(x, y + 10, 10, 1);
        g.fillRect(x + 10, y, 1, 10);
      }
    }
    noise(g, 256, 900, 0.05, true);
  });
  tex.repeat.set(4, 4);
  cache.set(key, tex);
  return tex;
};

/** Window grid for the Loop facades: tall sash windows with mullions. */
export const makeWindowGridTexture = (cols: number, rows: number, lit: number): THREE.CanvasTexture => {
  const key = `windows-${cols}-${rows}-${lit}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const W = Math.max(64, cols * 40);
  const H = Math.max(64, rows * 34);
  const tex = paint(W, (g) => {
    g.fillStyle = "#8A5B4E";
    g.fillRect(0, 0, W, H);
    const padX = 10;
    const padTop = 8;
    const cw = (W - padX * 2) / cols;
    const rh = (H - padTop) / rows;
    for (let c = 0; c < cols; c += 1) {
      for (let r = 0; r < rows; r += 1) {
        const x = padX + c * cw + cw * 0.16;
        const y = padTop + r * rh + rh * 0.18;
        const w = cw * 0.68;
        const h = rh * 0.62;
        const on = ((c * 7 + r * 3) % Math.max(2, lit)) === 0;
        g.fillStyle = on ? "#F3D9A6" : "#2A3340";
        g.fillRect(x, y, w, h);
        g.strokeStyle = "rgba(240,236,226,0.85)";
        g.lineWidth = 2;
        g.strokeRect(x, y, w, h);
        g.beginPath();
        g.moveTo(x + w / 2, y);
        g.lineTo(x + w / 2, y + h);
        g.moveTo(x, y + h * 0.42);
        g.lineTo(x + w, y + h * 0.42);
        g.stroke();
      }
    }
    noise(g, W, 500, 0.05, true);
  });
  cache.set(key, tex);
  return tex;
};

/** Page of the repair bid: a clipboard the city was quietly waiting on. */
export const makeBidPageTexture = (): THREE.CanvasTexture =>
  paint(256, (g) => {
    g.fillStyle = "#EDE6D2";
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "rgba(30,34,44,0.85)";
    g.font = "bold 26px monospace";
    g.fillText("BID", 22, 40);
    g.font = "18px monospace";
    g.fillText("TUNNEL REPAIR", 22, 68);
    for (let i = 0; i < 12; i += 1) {
      g.globalAlpha = i % 5 === 0 ? 0.14 : 0.72;
      g.fillRect(22, 96 + i * 14, 150 + Math.abs(Math.sin(i * 4.1)) * 70, 5);
    }
    g.globalAlpha = 1;
    g.fillStyle = "rgba(120,110,90,0.5)";
    g.fillRect(18, 250, 220, 2);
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