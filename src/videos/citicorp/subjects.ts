import * as THREE from "three";
import { STUDIO } from "./palette";
import { hash, makeWindowTexture } from "./textures";

/**
 * The real subjects of the Citicorp episode, built from scratch:
 * the 59-story tower on its four mid-side stilts, the Midtown block around it,
 * St. Peter's Lutheran Church on the northwest corner, the bolted brace joint,
 * and the eight tiers of inverted-chevron wind braces.
 */

/* --------------------------------------------------------------- window materials */

const towerWindows = makeWindowTexture({ cols: 9, rows: 26, litRatio: 0.42, seed: 41 });
const blockWindows = makeWindowTexture({ cols: 6, rows: 12, litRatio: 0.3, seed: 97 });

const facadeMaterial = (map: THREE.Texture, emissive: number): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({
    map,
    emissiveMap: map,
    emissive: new THREE.Color("#FFFFFF"),
    emissiveIntensity: emissive,
    color: new THREE.Color("#0E1830"),
    roughness: 0.85,
    metalness: 0.1,
  });

const steelMaterial = (emissive = "#0A2233", intensity = 0.35): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({
    color: new THREE.Color(STUDIO.steel),
    roughness: 0.6,
    metalness: 0.35,
    emissive: new THREE.Color(emissive),
    emissiveIntensity: intensity,
  });

/* --------------------------------------------------------------- the tower */

export type TowerRig = {
  group: THREE.Group;
  update: (t: number) => void;
};

export const makeTower = (opts: { damper?: boolean; weldRings?: boolean } = {}): TowerRig => {
  const group = new THREE.Group();

  // The four stilts: one under the centre of each side, 9 stories of open air.
  const half = 5.2;
  const stiltMat = steelMaterial("#123C5C", 0.5);
  const stiltGeo = new THREE.BoxGeometry(1.6, 13, 1.6);
  [
    [0, half + 0.8],
    [0, -(half + 0.8)],
    [half + 0.8, 0],
    [-(half + 0.8), 0],
  ].forEach(([x, z]) => {
    const stilt = new THREE.Mesh(stiltGeo, stiltMat);
    stilt.position.set(x, 6.5, z);
    group.add(stilt);
  });

  // The shaft: 21 stories of curtain wall above the stilts.
  const shaftMat = facadeMaterial(towerWindows, 0.9);
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(10.4, 21, 10.4), shaftMat);
  shaft.position.set(0, 23.5, 0);
  group.add(shaft);

  // Chevron wind braces on each face, from the stilts up.
  const braceMat = steelMaterial("#134A6E", 0.55);
  const braceGeo = new THREE.BoxGeometry(0.42, 8.9, 0.42);
  for (let face = 0; face < 4; face += 1) {
    const spin = new THREE.Group();
    spin.rotation.y = (face * Math.PI) / 2;
    for (const dir of [-1, 1]) {
      const brace = new THREE.Mesh(braceGeo, braceMat);
      brace.position.set(dir * 2.75, 18, half + 0.28);
      brace.rotation.z = dir * 0.72;
      spin.add(brace);
    }
    group.add(spin);
  }

  // The slanted roof crown.
  const crown = new THREE.Mesh(
    new THREE.BoxGeometry(10.4, 0.5, 13.4),
    steelMaterial("#0F3450", 0.4),
  );
  crown.position.set(0, 34.1, -1.4);
  crown.rotation.x = -0.785;
  group.add(crown);

  // Roof beacon: the one always-moving light.
  const beaconMat = new THREE.MeshBasicMaterial({ color: STUDIO.cyan });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), beaconMat);
  beacon.position.set(0, 36.2, -1.4);
  group.add(beacon);
  const beaconHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: beaconHaloTexture(),
      color: STUDIO.cyan,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  beaconHalo.scale.setScalar(2.2);
  beaconHalo.position.copy(beacon.position);
  group.add(beaconHalo);

  // Optional tuned mass damper: the amber block that rides the top floor.
  let damper: THREE.Mesh | null = null;
  if (opts.damper) {
    const damperMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(STUDIO.amberDim),
      emissive: new THREE.Color(STUDIO.amber),
      emissiveIntensity: 1.1,
      roughness: 0.4,
      metalness: 0.3,
    });
    damper = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.9, 2.6), damperMat);
    damper.position.set(0, 32.4, 0);
    group.add(damper);
  }

  // Optional weld rings: cyan glowing collars where the plates went in.
  const rings: THREE.Mesh[] = [];
  if (opts.weldRings) {
    const ringMat = new THREE.MeshBasicMaterial({ color: STUDIO.cyan });
    const ringGeo = new THREE.TorusGeometry(1.15, 0.09, 8, 24);
    [
      [0, 13.4, half + 0.85],
      [0, 13.4, -(half + 0.85)],
    ].forEach(([x, y, z]) => {
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(x, y, z);
      ring.rotation.x = Math.PI / 2;
      group.add(ring);
      rings.push(ring);
    });
    [
      [half + 0.85, 13.4, 0],
      [-(half + 0.85), 13.4, 0],
    ].forEach(([x, y, z]) => {
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(x, y, z);
      ring.rotation.z = 0;
      ring.rotation.y = Math.PI / 2;
      group.add(ring);
      rings.push(ring);
    });
  }

  const update = (t: number): void => {
    beaconMat.color.setScalar(0);
    beaconMat.color.set(STUDIO.cyan);
    beaconHalo.material.opacity = 0.35 + 0.4 * (0.5 + 0.5 * Math.sin(t * 2.6));
    beacon.scale.setScalar(0.9 + 0.25 * Math.sin(t * 2.6));
    if (damper) {
      damper.position.x = Math.sin(t * 0.9) * 0.55;
      damper.position.z = Math.cos(t * 0.7) * 0.35;
    }
    rings.forEach((ring, i) => {
      const mat = ring.material as THREE.MeshBasicMaterial;
      mat.color.set(STUDIO.cyan);
      mat.color.multiplyScalar(0.75 + 0.25 * Math.sin(t * 2 + i));
    });
  };

  return { group, update };
};

let haloTexture: THREE.CanvasTexture | null = null;
const beaconHaloTexture = (): THREE.CanvasTexture => {
  if (!haloTexture) {
    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const g = canvas.getContext("2d");
    if (g) {
      const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      grad.addColorStop(0, "rgba(255,255,255,0.9)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, size, size);
    }
    haloTexture = new THREE.CanvasTexture(canvas);
    haloTexture.colorSpace = THREE.SRGBColorSpace;
  }
  return haloTexture;
};

/* --------------------------------------------------------------- the block */

export type BlockRig = {
  group: THREE.Group;
  update: (t: number) => void;
};

/** The Midtown block around the tower: deterministic neighbour buildings + street glow. */
export const makeCityBlock = (): BlockRig => {
  const group = new THREE.Group();

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 150),
    new THREE.MeshStandardMaterial({ color: new THREE.Color("#060C18"), roughness: 0.95 }),
  );
  ground.rotation.x = -Math.PI / 2;
  group.add(ground);

  const mat = facadeMaterial(blockWindows, 0.55);
  const plan: [number, number, number, number][] = [
    [-14, -6, 3.4, 7], [15, 4, 4.2, 10], [-12, 8, 3.8, 5.5], [12, -10, 3, 8],
    [-18, -14, 4.6, 12], [19, 12, 3.6, 9], [-9, 15, 3.2, 6], [8, 16, 4.4, 11],
    [-16, 3, 3, 9.5], [16, -4, 2.8, 6.5], [-6, -17, 4, 7.5], [5, -18, 3.4, 10],
    [-20, 12, 3.4, 8], [21, -12, 4, 13], [-22, -4, 3.2, 6], [22, 6, 3.2, 7],
    [-3, 20, 4, 9], [3, -22, 3.6, 8],
  ];
  plan.forEach(([x, z, w, h], i) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, w * (0.8 + hash(i * 3.3) * 0.6)), mat);
    box.position.set(x, h / 2, z);
    group.add(box);
  });

  // Street lamps: warm dots that keep the block alive.
  const lampMat = new THREE.MeshBasicMaterial({ color: STUDIO.amber });
  const lampGeo = new THREE.SphereGeometry(0.12, 8, 8);
  const lamps: THREE.Mesh[] = [];
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2;
    const r = 9.5 + hash(i * 7.7) * 8;
    const lamp = new THREE.Mesh(lampGeo, lampMat);
    lamp.position.set(Math.cos(a) * r, 1.6, Math.sin(a) * r);
    group.add(lamp);
    lamps.push(lamp);
  }

  const update = (t: number): void => {
    lamps.forEach((lamp, i) => {
      const mat = lamp.material as THREE.MeshBasicMaterial;
      mat.color.set(STUDIO.amber);
      mat.color.multiplyScalar(0.7 + 0.3 * Math.sin(t * 1.7 + i * 1.3));
    });
  };

  return { group, update };
};

/* --------------------------------------------------------------- the church */

export type ChurchRig = {
  group: THREE.Group;
  update: (t: number) => void;
};

/** St. Peter's Lutheran Church on the northwest corner: the reason the tower gave up its corner columns. */
export const makeChurch = (): ChurchRig => {
  const group = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 2.6, 3.4),
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#131F35"),
      roughness: 0.8,
      emissive: new THREE.Color("#1A2B47"),
      emissiveIntensity: 0.4,
    }),
  );
  body.position.y = 1.3;
  group.add(body);

  // Gable roof: two tilted slabs.
  const roofMat = steelMaterial("#2A3E63", 0.3);
  for (const dir of [-1, 1]) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 2.3), roofMat);
    slab.position.set(0, 3.25, dir * 0.95);
    slab.rotation.x = dir * 0.62;
    group.add(slab);
  }

  // Stained glass: the one warm glow on the corner.
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 1.1),
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#241A08"),
      emissive: new THREE.Color(STUDIO.amber),
      emissiveIntensity: 1.0,
      roughness: 0.5,
    }),
  );
  glass.position.set(0, 1.25, 1.72);
  group.add(glass);

  // Cross on a small steeple.
  const steeple = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.4, 0.5), roofMat);
  steeple.position.set(0, 3.9, 0);
  group.add(steeple);
  const crossMat = new THREE.MeshBasicMaterial({ color: STUDIO.white });
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.62, 0.09), crossMat);
  crossV.position.set(0, 5.0, 0);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.09, 0.09), crossMat);
  crossH.position.set(0, 5.08, 0);
  group.add(crossV, crossH);

  const glow = new THREE.PointLight(STUDIO.amber, 1.2, 9, 1.7);
  glow.position.set(0, 1.4, 2.4);
  group.add(glow);

  const update = (t: number): void => {
    glow.intensity = 1.0 + 0.25 * Math.sin(t * 1.9);
  };

  return { group, update };
};

/* --------------------------------------------------------------- the bolted joint */

export type JointRig = {
  group: THREE.Group;
  bolts: THREE.Mesh[];
  update: (t: number) => void;
};

/**
 * The joint that failed: a stilt column, a top chord, a diagonal brace, and the
 * gusset plate with its circle of bolts (welded in the drawings, bolted in the steel).
 */
export const makeJoint = (): JointRig => {
  const group = new THREE.Group();

  const column = new THREE.Mesh(new THREE.BoxGeometry(1.3, 9, 1.3), steelMaterial("#16405F", 0.45));
  column.position.set(-3.4, 4.5, 0);
  group.add(column);

  const chord = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.85, 1.1), steelMaterial("#16405F", 0.45));
  chord.position.set(-1.0, 8.2, 0);
  group.add(chord);

  // Diagonal brace: from the chord end down to the column foot.
  const braceLen = 9.2;
  const brace = new THREE.Mesh(new THREE.BoxGeometry(braceLen, 0.72, 1.0), steelMaterial("#16405F", 0.45));
  brace.position.set(0.15, 4.4, 0);
  brace.rotation.z = 0.76;
  group.add(brace);

  // Gusset plate where the three members meet.
  const plateMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(STUDIO.steelLift),
    roughness: 0.5,
    metalness: 0.5,
    emissive: new THREE.Color("#1E5F86"),
    emissiveIntensity: 0.35,
  });
  const plate = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.9, 0.14), plateMat);
  plate.position.set(-1.9, 6.4, 0.62);
  group.add(plate);

  const bolts: THREE.Mesh[] = [];
  const boltGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.34, 10);
  boltGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const boltMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#8FA6C4"),
      roughness: 0.35,
      metalness: 0.8,
      emissive: new THREE.Color(STUDIO.amber),
      emissiveIntensity: 0,
    });
    const bolt = new THREE.Mesh(boltGeo, boltMat);
    bolt.position.set(-1.9 + Math.cos(a) * 0.62, 6.4 + Math.sin(a) * 0.62, 0.78);
    group.add(bolt);
    bolts.push(bolt);
  }

  const update = (t: number): void => {
    bolts.forEach((bolt, i) => {
      const mat = bolt.material as THREE.MeshStandardMaterial;
      const wave = Math.max(0, Math.sin(t * 1.6 - i * 0.55));
      mat.emissiveIntensity = wave * 1.5;
    });
  };

  return { group, bolts, update };
};

/* --------------------------------------------------------------- the chevron frame */

export type FrameRig = {
  group: THREE.Group;
  tierMats: THREE.MeshStandardMaterial[];
  update: (t: number) => void;
};

/** Eight tiers of inverted-chevron wind braces on two visible faces — the building's skeleton. */
export const makeChevronFrame = (): FrameRig => {
  const group = new THREE.Group();

  const tierMats: THREE.MeshStandardMaterial[] = [];
  for (let tier = 0; tier < 8; tier += 1) {
    const mat = steelMaterial("#1A4A6E", 0.45);
    tierMats.push(mat);
  }

  const braceGeo = new THREE.BoxGeometry(0.4, 3.1, 0.4);
  for (let face = 0; face < 2; face += 1) {
    const spin = new THREE.Group();
    spin.rotation.y = (face * Math.PI) / 2;
    for (let tier = 0; tier < 8; tier += 1) {
      const y = 2.4 + tier * 3.35;
      for (const dir of [-1, 1]) {
        const brace = new THREE.Mesh(braceGeo, tierMats[tier]);
        brace.position.set(dir * 2.6, y + 0.55, 5.35);
        brace.rotation.z = dir * 0.68;
        spin.add(brace);
      }
      // Floor band every tier.
      const band = new THREE.Mesh(
        new THREE.BoxGeometry(10.8, 0.28, 0.5),
        steelMaterial("#0E2C44", 0.3),
      );
      band.position.set(0, y + 2.2, 5.5);
      spin.add(band);
    }
    // Corner columns.
    for (const dir of [-1, 1]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.55, 28, 0.55), steelMaterial("#123C5C", 0.35));
      col.position.set(dir * 5.2, 14, 5.3);
      spin.add(col);
    }
    group.add(spin);
  }

  const update = (t: number): void => {
    tierMats.forEach((mat, i) => {
      mat.emissiveIntensity = 0.4 + 0.18 * Math.sin(t * 1.3 + i * 0.7);
    });
  };

  return { group, tierMats, update };
};
