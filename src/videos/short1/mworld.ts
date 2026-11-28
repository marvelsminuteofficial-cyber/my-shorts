// One three.js world for "Slow as Molasses": the North End street (cobbles, brick tenements, the elevated railway),
// the steel tank on its yard, the molasses height-field, a warm office / courtroom, a kitchen table, and the same
// corner as a 2026 Little League field. update(id, f, camera) poses everything from the shot timeline (mstory.ts).
import * as THREE from "three";
import { Batch, boxGeo, quad, V, lam, prop, Kit } from "./build";
import { cobbleHD, stoneHD, grassHD, planksHD, beamHD, facadeHD, ctex, waterNear, waterFar, cloudHD, rep } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, LFB, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx } from "./cast";
import { stage } from "./mcast";
import { FPS, SHOTS, TANK, TR, TH, SPLIT, FRONT0, frontX, camAt, floodH, bulge, crackW, elBuckle, carFall, ShotDef, smooth, clamp01 } from "./mstory";

export const loadKit = (): Promise<Kit> => Promise.resolve({} as Kit);

const C = TANK;
const EL_Z = 9.6;
const TEN_Z = 14;

// ---------------- painted textures ----------------
const tankTex = () => ctex("tankPaint", 1024, 1024, (g, r) => {
  g.fillStyle = "#8a5632"; g.fillRect(0, 0, 1024, 1024);
  // vertical plate seams + rivet rows
  for (let x = 0; x < 1024; x += 128) {
    g.fillStyle = "rgba(30,16,8,0.45)"; g.fillRect(x, 0, 4, 1024);
    g.fillStyle = "rgba(255,220,180,0.10)"; g.fillRect(x + 4, 0, 2, 1024);
    for (let y = 18; y < 1024; y += 34) { g.fillStyle = "#4a2c18"; g.beginPath(); g.arc(x + 10, y, 3.2, 0, 7); g.fill(); }
  }
  for (let y = 0; y < 1024; y += 256) {
    g.fillStyle = "rgba(30,16,8,0.4)"; g.fillRect(0, y, 1024, 4);
    for (let x = 8; x < 1024; x += 30) { g.fillStyle = "#4a2c18"; g.beginPath(); g.arc(x, y + 10, 3, 0, 7); g.fill(); }
  }
  // rust runs and repainted patches
  for (let i = 0; i < 34; i++) {
    const x = r() * 1024, y = r() * 900, w = 3 + r() * 10, h = 40 + r() * 260;
    g.fillStyle = `rgba(30,14,6,${0.08 + r() * 0.16})`; g.fillRect(x, y, w, h);
  }
  for (let i = 0; i < 12; i++) {
    const x = r() * 980, y = r() * 940, w = 60 + r() * 120, h = 40 + r() * 90;
    g.fillStyle = `rgba(120,76,40,${0.10 + r() * 0.10})`; g.fillRect(x, y, w, h);
  }
  g.fillStyle = "rgba(20,10,4,0.30)"; g.fillRect(0, 960, 1024, 64); // grime at the base
});
const brickTex = () => ctex("brickWall", 512, 512, (g, r) => {
  g.fillStyle = "#d8c0a0"; g.fillRect(0, 0, 512, 512);
  for (let y = 0, row = 0; y < 512; y += 18, row++) for (let x = -(row % 2) * 22; x < 512; x += 44) {
    const c = 128 + Math.floor(r() * 34);
    g.fillStyle = `rgb(${c},${Math.floor(c * 0.62)},${Math.floor(c * 0.52)})`;
    g.fillRect(x + 2, y + 2, 40, 14);
  }
});
const windowTex = () => ctex("roomWindow", 512, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#9cc4ec"); gr.addColorStop(0.62, "#d8e6f4"); gr.addColorStop(1, "#f4e6cc");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "rgba(255,255,255,0.55)";
  for (const [x, y, w, h] of [[60, 90, 150, 34], [300, 150, 120, 26], [180, 260, 90, 20]] as const) g.fillRect(x, y, w, h);
  g.fillStyle = "rgba(70,80,110,0.28)";
  for (let x = 0; x < 512; x += 64) g.fillRect(x, 360, 30, 152);
});
const chainLink = () => ctex("chainLink", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(150,158,168,0.95)"; g.lineWidth = 5;
  for (let k = -256; k < 512; k += 32) {
    g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 256, 256); g.stroke();
    g.beginPath(); g.moveTo(k + 256, 0); g.lineTo(k, 256); g.stroke();
  }
});
/** the molasses surface: warm light base with long flow streaks (multiplies the vertex colour) */
const floodTex = () => ctex("floodTex", 1024, 1024, (g, r) => {
  g.fillStyle = "#e2cdb4"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 90; i++) {
    const x = r() * 1024, w = 6 + r() * 40, a = 0.04 + r() * 0.16, dark = r() < 0.62;
    const gr = g.createLinearGradient(x, 0, x + w, 0);
    const c = dark ? "80,40,16" : "255,236,210";
    gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(0.5, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr; g.fillRect(x, 0, w, 1024);
  }
  for (let i = 0; i < 26; i++) { // broad slow swirls
    const x = r() * 1024, y = r() * 1024, rr = 40 + r() * 160;
    const gr = g.createRadialGradient(x, y, rr * 0.2, x, y, rr);
    gr.addColorStop(0, `rgba(${r() < 0.5 ? "70,34,14" : "255,240,215"},${0.03 + r() * 0.06})`);
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rr, rr * (0.5 + r()), 0, 0, 7); g.fill();
  }
  for (let i = 0; i < 2200; i++) { // bubbles / grit
    const x = r() * 1024, y = r() * 1024, rr = 0.8 + r() * 2.4;
    g.fillStyle = `rgba(${r() < 0.5 ? "255,244,226" : "60,28,12"},${0.05 + r() * 0.16})`;
    g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();
  }
});

// ---------------- helpers ----------------
const quadUpY = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y: number) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(Array(6).fill([0, 1, 0]).flat(), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
};
const faceQuad = (x0: number, x1: number, y0: number, y1: number, z: number, dir: number, u = 1, v = 1) => {
  const g = new THREE.BufferGeometry(), n = dir > 0 ? [0, 0, 1] : [0, 0, -1];
  const a = dir > 0 ? [x0, y0, z] : [x1, y0, z], b = dir > 0 ? [x1, y0, z] : [x0, y0, z];
  g.setAttribute("position", new THREE.Float32BufferAttribute([...a, ...b, b[0], y1, z, a[0], y1, z, ...a, b[0], y1, z, a[0], y1, z], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(Array(6).fill(n).flat(), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
};
const beamBetween = (a: THREE.Vector3, b: THREE.Vector3, th: number) => {
  const g = new THREE.BoxGeometry(th, a.distanceTo(b), th);
  return g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5),
    new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()), V(1, 1, 1)));
};
const discTex = () => ctex("mSun", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("mHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});

// ---------------- world ----------------
export class MWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private WU: Record<string, THREE.IUniform>;
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden" | "interior", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();
  private frustum = new THREE.Frustum();
  // sets
  private gStreet = new THREE.Group(); private gTank = new THREE.Group(); private gEl = new THREE.Group();
  private gFlood = new THREE.Group(); private gAfter = new THREE.Group(); private gTruck = new THREE.Group();
  private gRoom = new THREE.Group(); private gOffice = new THREE.Group(); private gCourt = new THREE.Group();
  private gKitchen = new THREE.Group(); private gPark = new THREE.Group(); private gScaffold = new THREE.Group();
  private gIcic = new THREE.Group();
  // tank
  private tankWall: THREE.Mesh; private crack: THREE.Mesh; private burst: THREE.Mesh;
  // el
  private hitCol: THREE.Mesh; private car: THREE.Group;
  // flood
  private floodGeo: THREE.BufferGeometry; private floodBase: Float32Array; private floodCol: Float32Array;
  // park / kitchen
  private sausage: THREE.Group[] = []; private pan!: THREE.Mesh;
  private icicles: THREE.Mesh[] = [];

  constructor(kit: Kit) {
    const R = this.root;
    R.add(this.gStreet, this.gTank, this.gEl, this.gFlood, this.gAfter, this.gTruck, this.gRoom, this.gKitchen, this.gPark, this.gScaffold, this.gIcic);
    this.gRoom.add(this.gOffice, this.gCourt);

    // ---- sky + light ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true, transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)), interior: [0].map((k) => cloudHD(k, LOOK.day.cloud)) };
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.3, d = 640 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 140 + (i % 4) * 30;
      m.position.set(Math.cos(a) * d, 130 + (i % 4) * 40, Math.sin(a) * d); m.scale.set(w, w / 2, 1); m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    const M: Record<string, THREE.Material> = {};
    M.cobble = lam("mCobble", () => ({ map: cobbleHD() }));
    M.stone = lam("mStone", () => ({ map: stoneHD("mStone", ["#c9bcaa", "#bfb19f", "#d1c5b4", "#b8aa97"], "#958776") }));
    M.plank = lam("mPlank", () => ({ map: planksHD() }));
    M.wood = lam("mWood", () => ({ map: beamHD() }));
    M.brick = lam("mBrick", () => ({ map: rep(brickTex(), 3, 3) }));
    M.grass = lam("mGrass", () => ({ map: grassHD() }));
    M.dirt = lam("mDirt", () => ({ color: "#c8a878" }));
    M.steel = twoTone(new THREE.MeshPhongMaterial({ color: "#4c515c", specular: "#9aa0aa", shininess: 55 }), 0.15);
    M.dark = lam("mDark", () => ({ color: "#2a2a32" }));
    M.tank = twoTone(new THREE.MeshPhongMaterial({ map: rep(tankTex(), 5, 2), shininess: 24, specular: "#6a5642" }), 0.2);
    M.tankTop = lam("mTankTop", () => ({ color: "#6e4a2c" }));
    M.concrete = lam("mConc", () => ({ color: "#b0a89a" }));
    M.hole = new THREE.MeshBasicMaterial({ color: "#1c0f06" });
    M.burst = new THREE.MeshPhongMaterial({ color: "#4a2a12", shininess: 80, specular: "#a8794f" });
    M.glass = new THREE.MeshBasicMaterial({ map: windowTex() });
    M.awningA = lam("mAwnA", () => ({ color: "#b83a3a" }));
    M.awningB = lam("mAwnB", () => ({ color: "#2f6a4a" }));
    M.iron = lam("mIron", () => ({ color: "#3a3a44" }));

    // ---- street + tenements ----
    {
      const b = new Batch();
      b.add(quadUpY(-90, 90, -14, 14, 180, 28, 0), M.cobble);
      for (const z of [-14, 10]) b.add(quadUpY(-90, 90, z, z + 4, 180, 4, 0.14), M.stone);
      for (const z of [-14, 14]) b.add(boxGeo(V(-90, 0, z - 0.2), V(90, 0.18, z + 0.2), 2), M.stone);
      // tram rails
      for (const z of [-3.4, 3.4]) b.add(boxGeo(V(-88, 0.02, z - 0.05), V(88, 0.07, z + 0.05), 0), M.iron);
      // tenement row on the far side
      const facades = [
        { w: 30, h: 12.5, wall: "#c47a5c", shutter: "#2f5f6a", brick: true },
        { w: 34, h: 14.0, wall: "#d8a95f", shutter: "#3f6fb5", brick: false },
        { w: 28, h: 11.5, wall: "#e2c49a", shutter: "#8c3b4a", brick: true },
        { w: 36, h: 15.0, wall: "#cc9a6c", shutter: "#3f6fb5", brick: false },
        { w: 32, h: 13.0, wall: "#c47a5c", shutter: "#2f5f6a", brick: true },
      ];
      let x0 = -80;
      facades.forEach((f, i) => {
        const x1 = x0 + f.w;
        b.add(boxGeo(V(x0, 0, TEN_Z), V(x1, f.h, TEN_Z + 15), 0), M.brick);
        const tex = facadeHD(`mol${i}`, f.w, f.h, { wall: f.wall, shutter: f.shutter, door: true, brick: f.brick });
        b.add(faceQuad(x0, x1, 0, f.h, TEN_Z + 0.02, -1), lam(`facmol${i}`, () => ({ map: tex })));
        // parapet + chimney
        b.add(boxGeo(V(x0, f.h, TEN_Z - 0.2), V(x1, f.h + 0.7, TEN_Z + 0.5), 2), M.brick);
        b.add(boxGeo(V(x0 + f.w * 0.62, f.h, TEN_Z + 4), V(x0 + f.w * 0.62 + 1.1, f.h + 3.2, TEN_Z + 5.1), 0), M.brick);
        // ground-floor shopfront (no floating awning: the facade texture carries the shop)
        x0 = x1;
      });
      // yard wall + gate on the near side of the street
      b.add(boxGeo(V(-34, 0, -14.4), V(24, 1.3, -14.0), 2), M.brick);
      for (const x of [-34, -10, 12, 24]) b.add(boxGeo(V(x - 0.3, 0, -14.6), V(x + 0.3, 1.8, -14.0), 0), M.stone);
      b.build(this.gStreet);
      // street furniture
      for (let x = -72; x <= 72; x += 24) if (Math.abs(x) > 6) prop(b, kit, "lantern", x, 0.14, 10.6, 3.0);
      prop(b, kit, "cart", 12, 0.14, 12.2, 1.1, 0.4);
      prop(b, kit, "stall-red", -18, 0.14, 12.4, 2.6);
      prop(b, kit, "stall-green", 30, 0.14, 12.4, 2.6);
    }

    // ---- tank yard ----
    {
      const b = new Batch();
      b.add(quadUpY(-36, 28, -46, -14, 16, 8, 0.01), M.dirt);
      // concrete ring base
      const base = new THREE.CylinderGeometry(TR + 0.9, TR + 1.1, 0.85, 64);
      b.add(base, M.concrete, new THREE.Matrix4().makeTranslation(C[0], 0.42, C[2]));
      // wall
      const wall = new THREE.CylinderGeometry(TR, TR, TH, 72, 1, true);
      this.tankWall = new THREE.Mesh(wall, M.tank);
      this.tankWall.position.set(C[0], TH / 2 + 0.85, C[2]);
      this.tankWall.castShadow = true; this.tankWall.receiveShadow = true;
      this.gTank.add(this.tankWall);
      const top = new THREE.CylinderGeometry(TR, TR, 0.35, 72);
      const tm = new THREE.Mesh(top, M.tankTop); tm.position.set(C[0], TH + 1.0, C[2]); tm.castShadow = true; this.gTank.add(tm);
      const roof = new THREE.ConeGeometry(TR, 1.1, 72);
      const rm = new THREE.Mesh(roof, M.tankTop); rm.position.set(C[0], TH + 1.7, C[2]); this.gTank.add(rm);
      // rivet rings
      for (const y of [2.2, 5.6, 9.0, 12.4, 14.6]) {
        const t = new THREE.TorusGeometry(TR + 0.02, 0.055, 6, 72);
        const m = new THREE.Mesh(t, M.dark); m.rotation.x = Math.PI / 2; m.position.set(C[0], y + 0.85, C[2]); this.gTank.add(m);
      }
      // ladder
      for (const s of [-1, 1]) {
        const g = new THREE.BoxGeometry(0.07, TH, 0.07);
        const m = new THREE.Mesh(g, M.dark); m.position.set(C[0] + 9.2 + s * 0.28, TH / 2 + 0.85, C[2] + 10.0); this.gTank.add(m);
      }
      for (let y = 1.2; y < TH; y += 0.42) {
        const g = new THREE.BoxGeometry(0.63, 0.05, 0.05);
        const m = new THREE.Mesh(g, M.dark); m.position.set(C[0] + 9.2, y + 0.85, C[2] + 10.0); this.gTank.add(m);
      }
      // the crack: a dark card on the front surface, scaled open
      this.crack = new THREE.Mesh(new THREE.PlaneGeometry(7, TH), M.hole);
      this.crack.position.set(C[0], TH / 2 + 0.85, C[2] + TR + 0.05); this.crack.visible = false; this.gTank.add(this.crack);
      // the burst: a brown dome at the base
      this.burst = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), M.burst);
      this.burst.position.set(C[0], 0.8, C[2] + TR + 0.4); this.burst.visible = false; this.gTank.add(this.burst);
      b.build(this.gTank);
      // barrels + crates in the yard
      for (const [x, z] of [[-16, -18], [-15, -19.4], [12, -17], [13.2, -18.4], [11.8, -20]] as const) {
        const g = new THREE.CylinderGeometry(0.42, 0.42, 1.05, 14);
        const m = new THREE.Mesh(g, M.wood); m.position.set(x, 0.53, z); m.castShadow = true; this.gTank.add(m);
      }
      // painter's scaffold
      const sb = new Batch();
      for (const x of [-2.0, 0.8]) sb.add(beamBetween(V(x, 0, -15.1), V(x, 3.4, -15.1), 0.12), M.wood);
      sb.add(boxGeo(V(-2.2, 3.4, -15.4), V(1.0, 3.55, -14.6), 0), M.plank);
      sb.add(boxGeo(V(-2.2, 3.55, -15.42), V(1.0, 3.9, -15.34), 0), M.wood);
      sb.build(this.gScaffold);
    }

    // ---- elevated railway ----
    {
      const b = new Batch();
      for (let x = -72; x <= 72; x += 24) {
        b.add(boxGeo(V(x - 0.28, 0, EL_Z - 0.28), V(x + 0.28, 8.9, EL_Z + 0.28), 0), M.steel);
        b.add(boxGeo(V(x - 0.9, 0, EL_Z - 0.06), V(x + 0.9, 0.35, EL_Z + 0.06), 0), M.steel);
      }
      b.add(boxGeo(V(-84, 8.9, EL_Z - 3.4), V(84, 9.7, EL_Z + 3.4), 0), M.steel);
      b.add(boxGeo(V(-84, 9.7, EL_Z - 3.5), V(84, 9.9, EL_Z - 3.2), 0), M.dark);
      b.add(boxGeo(V(-84, 9.7, EL_Z + 3.2), V(84, 9.9, EL_Z + 3.5), 0), M.dark);
      for (let x = -84; x <= 84; x += 12) b.add(boxGeo(V(x - 0.16, 9.7, EL_Z - 3.3), V(x + 0.16, 10.0, EL_Z + 3.3), 0), M.steel);
      b.build(this.gEl);
      // the hit column is its own mesh so it can buckle
      this.hitCol = new THREE.Mesh(new THREE.BoxGeometry(0.56, 8.9, 0.56), M.steel);
      this.hitCol.position.set(36, 4.45, EL_Z); this.hitCol.castShadow = true; this.gEl.add(this.hitCol);
      // streetcar
      this.car = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(12, 2.7, 2.5), lam("mCar", () => ({ color: "#d8b45a" })));
      body.position.y = 1.35; body.castShadow = true; this.car.add(body);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.25, 2.7), lam("mCarRoof", () => ({ color: "#e8e0cc" }))); roof.position.y = 2.8; this.car.add(roof);
      for (let i = 0; i < 8; i++) {
        const w = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.9), new THREE.MeshBasicMaterial({ color: "#2a3444" }));
        w.position.set(-5.2 + i * 1.5, 1.8, 1.26); this.car.add(w);
        const w2 = w.clone(); w2.position.z = -1.26; w2.rotation.y = Math.PI; this.car.add(w2);
      }
      this.car.position.set(44, 9.9, EL_Z); this.gEl.add(this.car);
    }

    // ---- molasses height-field ----
    {
      const SX = 110, SZ = 60;
      const g = new THREE.PlaneGeometry(220, 120, SX, SZ);
      g.rotateX(-Math.PI / 2); g.translate(0, 0, 30);
      this.floodBase = new Float32Array(g.attributes.position.count * 2);
      const p = g.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { this.floodBase[i * 2] = p.getX(i); this.floodBase[i * 2 + 1] = p.getZ(i); }
      this.floodCol = new Float32Array(p.count * 3);
      g.setAttribute("color", new THREE.BufferAttribute(this.floodCol, 3));
      const ft = floodTex(); ft.wrapS = ft.wrapT = THREE.RepeatWrapping;
      const mat = twoTone(new THREE.MeshPhongMaterial({ map: ft, vertexColors: true, shininess: 90, specular: "#b98a5a", side: THREE.DoubleSide }), 0.2);
      const mesh = new THREE.Mesh(g, mat); mesh.receiveShadow = true; mesh.castShadow = false; mesh.frustumCulled = false;
      this.floodGeo = g; this.gFlood.add(mesh);
    }

    // ---- aftermath debris ----
    {
      const b = new Batch();
      b.add(boxGeo(V(-6, 0.02, 1), V(4, 0.06, 7), 0), M.dark);
      const puddle = new THREE.Mesh(new THREE.CircleGeometry(5.5, 40), new THREE.MeshPhongMaterial({ color: "#4a2a12", shininess: 70, specular: "#8a6a4a" }));
      puddle.rotation.x = -Math.PI / 2; puddle.position.set(0, 0.05, 1.5); this.gAfter.add(puddle);
      const cart = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 1.2), M.wood); cart.position.set(8, 0.3, 5); cart.rotation.z = 0.5; this.gAfter.add(cart);
      for (const [x, z, r] of [[-2, 3, 0.4], [3, 5, 0.9], [-4, -1, 1.5]] as const) {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.05, 14), M.wood);
        m.position.set(x, 0.45, z); m.rotation.z = r; this.gAfter.add(m);
      }
      b.build(this.gAfter);
      // the truck the wave picks up
      const tb = new Batch();
      tb.add(boxGeo(V(-1.4, 0.3, -0.9), V(1.4, 2.1, 0.9), 0), lam("mTruck", () => ({ color: "#7a3a2a" })));
      tb.add(boxGeo(V(-1.5, 2.1, -1.0), V(1.5, 2.3, 1.0), 0), M.dark);
      tb.build(this.gTruck);
      for (const [x, z] of [[-1, -0.9], [1, -0.9], [-1, 0.9], [1, 0.9]] as const) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 12), M.dark);
        w.rotation.x = Math.PI / 2; w.position.set(x, 0.34, z); this.gTruck.add(w);
      }
      this.gTruck.position.set(9, 0, 3);
    }

    // ---- icicles under the tenement eaves ----
    for (let i = 0; i < 14; i++) {
      const h = 0.5 + (i % 4) * 0.22;
      const m = new THREE.Mesh(new THREE.ConeGeometry(0.09, h, 6), new THREE.MeshPhongMaterial({ color: "#cfe8f4", transparent: true, opacity: 0.9, shininess: 90 }));
      m.rotation.x = Math.PI; m.position.set(-24 + i * 4.2, 11.2 - h / 2, TEN_Z - 0.25); this.gIcic.add(m); this.icicles.push(m);
    }

    // ---- office / courtroom ----
    this.buildRoom(kit, M);
    // ---- kitchen ----
    this.buildKitchen(M);
    // ---- park ----
    this.buildPark(kit, M);
    // ---- harbour (beyond the tank yard, down the hill) ----
    this.WU = addHarbour(this.gStreet);
  }

  private buildRoom(kit: Kit, M: Record<string, THREE.Material>) {
    const b = new Batch();
    b.add(boxGeo(V(-6, -0.12, -6), V(6, 0, 6), 0), M.plank);
    b.add(quad(V(6, 0, 6), V(-6, 0, 6), V(-6, 4.5, 6), V(6, 4.5, 6), 3, 2), lam("mRoomWall", () => ({ color: "#a8866a" })));
    b.add(quad(V(-6, 0, 6), V(-6, 0, -6), V(-6, 4.5, -6), V(-6, 4.5, 6), 3, 2), lam("mRoomWall2", () => ({ color: "#96765c" })));
    b.add(quad(V(6, 0, -6), V(6, 0, 6), V(6, 4.5, 6), V(6, 4.5, -6), 3, 2), lam("mRoomWall3", () => ({ color: "#96765c" })));
    b.add(boxGeo(V(-6, 4.5, -6), V(6, 4.7, 6), 0), M.dark);
    b.add(boxGeo(V(-6, 0, 6), V(6, 0.18, 6.1), 0), M.wood);
    // window on the back wall
    b.add(faceQuad(-1.5, 1.5, 1.3, 3.6, 5.94, -1), M.glass);
    for (const [x0, x1, y0, y1] of [[-1.62, -1.5, 1.18, 3.72], [1.5, 1.62, 1.18, 3.72], [-1.62, 1.62, 3.6, 3.72], [-1.62, 1.62, 1.18, 1.3]] as const)
      b.add(boxGeo(V(x0, y0, 5.86), V(x1, y1, 5.96), 0), M.wood);
    b.add(boxGeo(V(-0.04, 1.3, 5.9), V(0.04, 3.6, 5.96), 0), M.wood);
    b.add(boxGeo(V(-1.5, 2.42, 5.9), V(1.5, 2.5, 5.96), 0), M.wood);
    // bookshelf, left wall
    b.add(boxGeo(V(-5.8, 0, 1.2), V(-5.2, 3.4, 4.8), 0), M.wood);
    for (let i = 0; i < 4; i++) b.add(boxGeo(V(-5.75, 0.5 + i * 0.7, 1.25), V(-5.3, 0.55 + i * 0.7, 4.75), 0), M.dark);
    // rug
    b.add(quadUpY(-3.2, 3.2, -1.8, 3.2, 1, 1, 0.02), lam("mRug", () => ({ color: "#8a3a3a" })));
    b.build(this.gRoom);
    // office: desk, chair, papers, certificate, lamp
    const o = new Batch();
    o.add(boxGeo(V(-1.3, 0.72, 1.4), V(1.3, 0.86, 2.6), 0), M.wood);
    for (const [x, z] of [[-1.15, 1.5], [1.15, 1.5], [-1.15, 2.5], [1.15, 2.5]] as const) o.add(boxGeo(V(x - 0.06, 0, z - 0.06), V(x + 0.06, 0.72, z + 0.06), 0), M.wood);
    o.add(faceQuad(-0.55, 0.55, 0.0, 0.7, 2.62, -1), lam("mDeskFront", () => ({ color: "#6a4a32" })));
    o.add(quadUpY(-1.0, 1.0, 1.6, 2.4, 1, 1, 0.87), lam("mPapers", () => ({ color: "#f4eeda" })));
    o.add(boxGeo(V(0.75, 0.86, 1.7), V(1.0, 1.0, 1.95), 0), M.dark);
    o.add(faceQuad(-0.45, 0.45, 2.0, 2.7, 5.95, -1), lam("mCert", () => ({ color: "#e8dcb8" })));
    o.add(boxGeo(V(-0.5, 2.75, 5.9), V(0.5, 2.82, 5.96), 0), M.wood);
    const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.3, 16, 1, true), new THREE.MeshPhongMaterial({ color: "#2f6a4a", side: THREE.DoubleSide }));
    lamp.position.set(0, 3.9, 2.0); this.gOffice.add(lamp);
    o.build(this.gOffice);
    // the desk model: a column of molasses held by a ring of steel (shot 12)
    {
      const mg = new THREE.Group();
      const fluid = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.42, 24), new THREE.MeshPhongMaterial({ color: "#7a4a1e", shininess: 90, specular: "#c8a070" }));
      fluid.position.y = 0.21; mg.add(fluid);
      const steel = new THREE.MeshPhongMaterial({ color: "#8a909c", shininess: 60, specular: "#c8ced8" });
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.46, 6), steel);
        rod.position.set(Math.cos(a) * 0.24, 0.23, Math.sin(a) * 0.24); mg.add(rod);
      }
      for (const y of [0.03, 0.43]) {
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 6, 28), steel);
        hoop.rotation.x = Math.PI / 2; hoop.position.y = y; mg.add(hoop);
      }
      mg.position.set(0, 0.87, 1.95); mg.scale.setScalar(1.15); this.gOffice.add(mg);
    }
    // court: bench, rail, chairs, gavel block
    const c = new Batch();
    c.add(boxGeo(V(-1.8, 0, 2.2), V(1.8, 1.1, 3.4), 0), M.wood);
    c.add(boxGeo(V(-1.9, 1.1, 2.1), V(1.9, 1.22, 3.5), 0), M.wood);
    c.add(faceQuad(-1.8, 1.8, 0.0, 1.1, 2.18, -1), lam("mBenchFront", () => ({ color: "#6a4a32" })));
    c.add(boxGeo(V(-3.2, 0.9, -0.6), V(3.2, 1.0, -0.45), 0), M.wood);
    for (const x of [-3.2, -1.1, 1.1, 3.2]) c.add(boxGeo(V(x - 0.05, 0, -0.55), V(x + 0.05, 0.9, -0.45), 0), M.wood);
    for (let i = 0; i < 6; i++) {
      const x = -2.8 + i * 1.12;
      c.add(boxGeo(V(x - 0.32, 0, 4.2), V(x + 0.32, 0.45, 4.75), 0), M.wood);
      c.add(boxGeo(V(x - 0.32, 0.45, 4.6), V(x + 0.32, 1.1, 4.78), 0), M.wood);
    }
    c.build(this.gCourt);
  }

  private buildKitchen(M: Record<string, THREE.Material>) {
    const b = new Batch();
    b.add(boxGeo(V(-6, -0.12, -6), V(6, 0, 6), 0), M.plank);
    b.add(quad(V(6, 0, 6), V(-6, 0, 6), V(-6, 4.5, 6), V(6, 4.5, 6), 3, 2), lam("mKitWall", () => ({ color: "#b08a62" })));
    b.add(quad(V(-6, 0, 6), V(-6, 0, -6), V(-6, 4.5, -6), V(-6, 4.5, 6), 3, 2), lam("mKitWall2", () => ({ color: "#a07a54" })));
    b.add(quad(V(6, 0, -6), V(6, 0, 6), V(6, 4.5, 6), V(6, 4.5, -6), 3, 2), lam("mKitWall3", () => ({ color: "#a07a54" })));
    b.add(faceQuad(-1.4, 1.4, 1.4, 3.5, 5.94, -1), M.glass);
    for (const [x0, x1, y0, y1] of [[-1.52, -1.4, 1.28, 3.62], [1.4, 1.52, 1.28, 3.62], [-1.52, 1.52, 3.5, 3.62], [-1.52, 1.52, 1.28, 1.4]] as const)
      b.add(boxGeo(V(x0, y0, 5.86), V(x1, y1, 5.96), 0), M.wood);
    // table
    b.add(boxGeo(V(-1.9, 0.82, 0.4), V(1.9, 0.94, 2.2), 0), M.wood);
    for (const [x, z] of [[-1.7, 0.6], [1.7, 0.6], [-1.7, 2.0], [1.7, 2.0]] as const) b.add(boxGeo(V(x - 0.07, 0, z - 0.07), V(x + 0.07, 0.82, z + 0.07), 0), M.wood);
    // stove
    b.add(boxGeo(V(2.2, 0, 2.6), V(4.2, 1.0, 4.2), 0), M.dark);
    b.add(boxGeo(V(2.1, 1.0, 2.5), V(4.3, 1.08, 4.3), 0), M.iron);
    // shelf + jars
    b.add(boxGeo(V(-5.8, 1.8, 1.0), V(-5.2, 1.9, 4.4), 0), M.wood);
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.28, 10), new THREE.MeshPhongMaterial({ color: i % 2 ? "#8a4a2a" : "#c8a24a" }));
      m.position.set(-5.55, 2.04, 1.3 + i * 0.5); this.gKitchen.add(m);
    }
    b.build(this.gKitchen);
    // pan + two-lobed sausage
    this.pan = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.45, 0.12, 40), new THREE.MeshPhongMaterial({ color: "#3a3a42", shininess: 70, specular: "#8a8a92" }));
    this.pan.position.set(0, 1.0, 1.3); this.gKitchen.add(this.pan);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.06, 8, 40), new THREE.MeshPhongMaterial({ color: "#5a5a62" }));
    rim.rotation.x = Math.PI / 2; rim.position.set(0, 1.08, 1.3); this.gKitchen.add(rim);
    for (const s of [-1, 1]) {
      const g = new THREE.Group();
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshPhongMaterial({ color: "#b8543a", shininess: 40, specular: "#e8a080" }));
      m.scale.set(1.45, 0.5, 0.5); g.add(m);
      const seam = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.04, 0.04), new THREE.MeshBasicMaterial({ color: "#6a2a18" }));
      seam.position.y = 0.48; g.add(seam);
      g.position.set(0, 1.32, 1.3 + s * 0.2); g.userData.side = s; this.gKitchen.add(g); this.sausage.push(g);
    }
  }

  private buildPark(kit: Kit, M: Record<string, THREE.Material>) {
    const b = new Batch();
    b.add(quadUpY(-70, 50, -60, 16, 12, 7.6, 0.03), M.grass);
    b.add(quadUpY(-32, 30, -48, -12, 7.5, 4.5, 0.05), lam("mParkGrass", () => ({ map: grassHD() })));
    const infield = new THREE.Mesh(new THREE.CircleGeometry(9.5, 40), M.dirt);
    infield.rotation.x = -Math.PI / 2; infield.position.set(0, 0.07, -22); this.gPark.add(infield);
    for (const [x, z] of [[0, -16], [7, -22], [0, -28], [-7, -22]] as const) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.5), new THREE.MeshBasicMaterial({ color: "#f4f0e2" }));
      m.position.set(x, 0.1, z); this.gPark.add(m);
    }
    // backstop
    const fence = new THREE.Mesh(new THREE.PlaneGeometry(20, 6), new THREE.MeshBasicMaterial({ map: rep(chainLink(), 6, 2), transparent: true, alphaTest: 0.2, side: THREE.DoubleSide }));
    fence.position.set(0, 3, -44); this.gPark.add(fence);
    for (const x of [-10, -5, 0, 5, 10]) b.add(boxGeo(V(x - 0.08, 0, -44.1), V(x + 0.08, 6, -43.9), 0), M.dark);
    // bench + bleachers
    b.add(boxGeo(V(11, 0.4, -14.5), V(15, 0.55, -13.9), 0), M.wood);
    for (const x of [11.3, 14.7]) b.add(boxGeo(V(x - 0.08, 0, -14.4), V(x + 0.08, 0.4, -14.0), 0), M.dark);
    for (let i = 0; i < 3; i++) b.add(boxGeo(V(13, 0.35 + i * 0.35, -9 + i * 0.7), V(20, 0.5 + i * 0.35, -8.6 + i * 0.7), 0), M.wood);
    b.build(this.gPark);
    // round trees (procedural, no kit dependency): a trunk + three ink-lined canopy lobes
    const trunk = lam("mTrunk", () => ({ color: "#8a5a3c" }));
    const leafA = lam("mLeafA", () => ({ color: "#5aa04a" }));
    const leafB = lam("mLeafB", () => ({ color: "#6cb454" }));
    const tree = (x: number, z: number, h: number, seed: number) => {
      const tb = new Batch();
      tb.add(new THREE.CylinderGeometry(0.16 * h, 0.22 * h, 0.42 * h, 7), trunk, new THREE.Matrix4().makeTranslation(x, 0.21 * h, z));
      for (let k = 0; k < 3; k++) {
        const a = seed + (k / 3) * Math.PI * 2, rr = 0.26 * h;
        tb.add(new THREE.SphereGeometry(0.34 * h, 10, 7), k % 2 ? leafA : leafB,
          new THREE.Matrix4().compose(V(x + Math.cos(a) * rr, 0.62 * h + (k === 2 ? 0.14 * h : 0), z + Math.sin(a) * rr), new THREE.Quaternion(), V(1, 0.86, 1)));
      }
      tb.add(new THREE.SphereGeometry(0.3 * h, 10, 7), leafA, new THREE.Matrix4().compose(V(x, 0.88 * h, z), new THREE.Quaternion(), V(1, 0.8, 1)));
      tb.build(this.gPark);
    };
    tree(-24, -40, 7, 0.4);
    tree(26, -37, 6.5, 1.1);
    tree(23, -16, 6.2, 2.2);
    tree(-27, -20, 6.8, 3.1);
    tree(-14, -50, 7.4, 0.9);
    tree(14, -52, 7, 1.7);
  }

  /** camera-relative sun, frozen per shot */
  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], tau = s.tau?.(t) ?? t, L = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);

    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 30);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[s.light].bounce); TONE.uSat.value = LOOK[s.light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);

    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.visible = s.light !== "interior";
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }
    const W = this.WU, wc = K.water;
    untone(wc.near, W.wNearC.value); untone(wc.mid, W.wMidC.value); untone(wc.far, W.wFarC.value);
    untone(wc.crest, W.wCrest.value); untone(wc.trough, W.wTrough.value); untone(wc.glint, W.wGlint.value);
    W.wShade.value.set(...wc.shade); W.wTime.value = t;

    // ---- set visibility ----
    const street = s.set === "street", room = s.set === "room", kitchen = s.set === "kitchen", park = s.set === "park";
    this.gStreet.visible = street;
    this.gTank.visible = street;
    this.gEl.visible = street;
    this.gScaffold.visible = street && !!s.paint;
    this.gIcic.visible = street && (id === 3 || id === 7);
    this.gFlood.visible = street && s.flood;
    this.gAfter.visible = street && id === 2;
    this.gTruck.visible = street && id === 9;
    this.gRoom.visible = room;
    this.gOffice.visible = room && (id === 6 || id === 12);
    this.gCourt.visible = room && (id === 14 || id === 15);
    this.gKitchen.visible = kitchen;
    this.gPark.visible = park;

    // ---- tank / El / street state ----
    if (street) {
      const b = bulge(tau), cw = crackW(tau);
      this.tankWall.scale.set(1 + 0.008 * b, 1, 1 + 0.008 * b);
      this.crack.visible = cw > 0.03;
      this.crack.scale.set(Math.max(0.001, cw / 7), 1, 1);
      const u = clamp01((tau - SPLIT) / 0.75);
      this.burst.visible = tau >= SPLIT && tau < SPLIT + 2.4;
      this.burst.scale.set(0.02 + 9 * u, 0.02 + 5.5 * u, 0.02 + 7 * u);
      const k = elBuckle(tau);
      this.hitCol.rotation.z = -0.4 * k; this.hitCol.position.y = 4.45 - 0.5 * k;
      this.car.rotation.x = -1.35 * carFall(tau); this.car.position.y = 9.9 - 4.2 * carFall(tau);
      // icicles shrink as it thaws
      const melt = 1 - 0.85 * smooth((t - 20.5) / 3.0);
      this.icicles.forEach((m) => { m.scale.y = Math.max(0.05, melt); });
      // the truck the wave picks up
      if (id === 9) {
        const lift = clamp01((tau - 29.2) / 1.6);
        this.gTruck.position.set(9 + 2 * lift, 0.2 + 2.4 * lift, 3 - 0.8 * lift);
        this.gTruck.rotation.z = 0.55 * lift; this.gTruck.rotation.x = 0.2 * lift;
      }
      if (this.gFlood.visible) this.poseFlood(tau);
    }
    if (kitchen) {
      const pop = smooth((t - 47.5) / 0.35);
      this.sausage.forEach((g) => {
        const side = g.userData.side as number;
        g.position.z = 1.3 + side * (0.2 + 0.42 * pop);
        g.rotation.x = side * 0.18 * pop;
        g.rotation.z = side * 0.05 * pop;
      });
      this.pan.rotation.z = 0.02 * Math.sin(t * 2.0);
    }

    // ---- cast ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, { pos: cam.position, right, sun: sunDir });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = s.light === "golden" ? "#ffcf9e" : "#ffffff";
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      if (a.mat.emissiveMap) a.mat.emissive.set(tint);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w, p.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    return focus;
  }

  /** the molasses tongue: a near-vertical front sweeping down +x, a churned surface, a lighter crest band */
  private poseFlood(t: number) {
    const xf = frontX(t), H = floodH(t);
    const pos = this.floodGeo.attributes.position as THREE.BufferAttribute;
    const uv = this.floodGeo.attributes.uv as THREE.BufferAttribute;
    const col = this.floodGeo.attributes.color as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = this.floodBase[i * 2], z = this.floodBase[i * 2 + 1];
      const zp = 1 - smooth((Math.abs(z) - 13) / 5);
      const d = xf - x;
      let y = -0.4, cr = 0.16, cg = 0.075, cb = 0.035;
      if (d > -0.5 && zp > 0.01) {
        const edge = smooth(d / 1.2);
        const taper = 1 - 0.34 * clamp01((x - FRONT0) / 95);
        const churn = 0.26 * Math.sin(x * 0.5 + t * 2.4) * Math.cos(z * 0.45 - t * 2.0);
        const crestW = Math.exp(-((d - 1.2) ** 2) / 7);
        const crestWave = 1.15 * crestW * (Math.sin(z * 0.42 + t * 2.2) + 0.45 * Math.sin(z * 0.93 - t * 1.4));
        y = H * zp * taper * edge + churn * edge * zp + crestWave - 0.02;
        const crest = 1 - clamp01(d / 6);
        const st = 0.84 + 0.3 * (0.5 + 0.5 * Math.sin(x * 0.7 + z * 0.4 + t * 1.7));
        cr = (0.16 + 0.26 * crest) * st; cg = (0.075 + 0.15 * crest) * st; cb = (0.035 + 0.065 * crest) * st;
        cr += 0.40 * crestW; cg += 0.34 * crestW; cb += 0.26 * crestW;
      }
      pos.setY(i, y);
      uv.setXY(i, x / 12, (z - y) / 12);
      col.setXYZ(i, cr, cg, cb);
    }
    pos.needsUpdate = true; col.needsUpdate = true;
    this.floodGeo.computeVertexNormals();
    this.floodGeo.computeBoundingSphere();
  }
}

const WATER_DECL = `#include <common>
varying vec3 vWP;
uniform vec3 wNearC, wMidC, wFarC, wCrest, wTrough, wGlint, wShade;
uniform sampler2D wNearTex, wFarTex;
uniform float wTime;`;
const WATER_COL = `
  vec3 wV = vWP - cameraPosition;
  float wd = length(wV);
  float wDep = asin(clamp(-wV.y / wd, 0.0, 1.0));
  float wf = 1.0 - smoothstep(0.0, 0.42, wDep);
  vec3 wc = mix(mix(wNearC, wMidC, smoothstep(0.0, 0.55, wf)), wFarC, smoothstep(0.55, 1.0, wf));
  vec2 wp = vWP.xz + vec2(0.35 * wTime, 0.0);
  vec4 mk = mix(texture2D(wNearTex, wp / 8.0), texture2D(wFarTex, wp / 40.0 + 0.37), smoothstep(25.0, 90.0, wd));
  wc = mix(wc, wTrough, mk.g * 0.6);
  wc = mix(wc, wCrest, mk.r * 0.7);
  wc = mix(wc, wGlint, mk.b * (0.3 + 0.5 * wf));
  diffuseColor.rgb = wc;`;

/** the harbour, built once and attached to the street set */
export const addHarbour = (root: THREE.Object3D): Record<string, THREE.IUniform> => {
  const wNear = waterNear(), wFar = waterFar();
  for (const tt of [wNear, wFar]) { tt.colorSpace = THREE.NoColorSpace; tt.anisotropy = 16; tt.needsUpdate = true; }
  const WU: Record<string, THREE.IUniform> = {
    wNearC: { value: new THREE.Color() }, wMidC: { value: new THREE.Color() }, wFarC: { value: new THREE.Color() },
    wCrest: { value: new THREE.Color() }, wTrough: { value: new THREE.Color() }, wGlint: { value: new THREE.Color() },
    wShade: { value: new THREE.Vector3(0.5, 0.56, 0.72) }, wNearTex: { value: wNear }, wFarTex: { value: wFar }, wTime: { value: 0 },
  };
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, WU);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWP;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", WATER_DECL)
      .replace("#include <map_fragment>", WATER_COL)
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n  reflectedLight.directDiffuse = diffuseColor.rgb * mix(wShade, vec3(1.0), sunVis);\n  reflectedLight.indirectDiffuse = vec3(0.0);");
  };
  mat.customProgramCacheKey = () => "mharbour1";
  const g = quadUpY(-260, 260, -260, -46, 60, 50, -1.2);
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; root.add(m);
  // pier + ships
  const b = new Batch();
  const wood = lam("mPier", () => ({ color: "#8a6a4a" }));
  b.add(boxGeo(V(-40, -1.2, -52), V(40, 0.1, -46), 0), wood);
  for (const x of [-34, -12, 12, 34]) b.add(boxGeo(V(x - 0.3, -1.2, -51.8), V(x + 0.3, 1.2, -51.2), 0), wood);
  b.build(root);
  const hull = new Batch();
  const dark = lam("mHull", () => ({ color: "#3a3440" }));
  for (const [x, z, w] of [[-46, -78, 14], [18, -96, 20], [64, -70, 12]] as const) {
    hull.add(boxGeo(V(x - w / 2, -0.8, z - 3), V(x + w / 2, 2.2, z + 3), 0), dark);
    for (const dx of [-w / 4, 0, w / 4]) hull.add(boxGeo(V(x + dx - 0.15, 2.2, z - 0.15), V(x + dx + 0.15, 15, z + 0.15), 0), wood);
  }
  hull.build(root);
  return WU;
};
