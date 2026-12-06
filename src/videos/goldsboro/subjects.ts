import * as THREE from "three";
import { ATMO } from "./palette";
import {
  makeAirframeTexture,
  makeBarkTexture,
  makeCanopyTexture,
  makeDotTexture,
  makeFieldTexture,
  makeMudTexture,
  makePaperTexture,
  makeDrumFaceTexture,
  makePlywoodTexture,
} from "./textures";
import { hash } from "./textures";
import { makeGlowSprite } from "./rig";

/**
 * Bespoke subject builders for the Goldsboro episode: the B-52 as a real airframe,
 * the Mark 39 as a real bomb (nose, rack, arming rod, parachute pack), the North
 * Carolina field at dawn, the January dig, the MC-772 switch and the Sandia desk.
 * No scene imports another episode's geometry; everything here is this story's.
 */

/* --------------------------------------------------------------- the B-52 */

export type Bomber = {
  group: THREE.Group;
  wingL: THREE.Group;
  wingR: THREE.Group;
  tail: THREE.Group;
  portStrobe: THREE.Sprite;
  starStrobe: THREE.Sprite;
  bellyGlow: THREE.Sprite;
};

const airframeMaterial = (): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({
    map: makeAirframeTexture(),
    color: "#AEB9CC",
    roughness: 0.62,
    metalness: 0.55,
  });

export const makeBomber = (): Bomber => {
  const group = new THREE.Group();
  const skin = airframeMaterial();
  const darkSkin = new THREE.MeshStandardMaterial({ color: "#4E5A70", roughness: 0.7, metalness: 0.4 });

  // Fuselage: lathe profile nose + tube body + tail cone, laid along Z.
  const profile: THREE.Vector2[] = [];
  profile.push(new THREE.Vector2(0.02, 0));
  profile.push(new THREE.Vector2(0.55, 0.1));
  profile.push(new THREE.Vector2(1.05, 0.5));
  profile.push(new THREE.Vector2(1.42, 1.2));
  profile.push(new THREE.Vector2(1.62, 2.2));
  const nose = new THREE.Mesh(new THREE.LatheGeometry(profile, 14), skin);
  nose.position.set(0, 0, 6.2);
  group.add(nose);

  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.5, 9.4, 14, 1), skin);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0, 0.6);
  group.add(body);

  const tailCone = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 0.5, 4.2, 12, 1), skin);
  tailCone.rotation.x = Math.PI / 2;
  tailCone.position.set(0, 0.1, -6.7);
  group.add(tailCone);

  // Cockpit glazing band + a lit cockpit plate behind it.
  const canopy = new THREE.Mesh(
    new THREE.SphereGeometry(0.85, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2.6),
    new THREE.MeshStandardMaterial({ color: "#1B2A44", roughness: 0.15, metalness: 0.8 }),
  );
  canopy.position.set(0, 1.1, 5.4);
  group.add(canopy);

  // Swept wings: extruded airfoil plates with bevels, mirrored.
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, -0.9);
  wingShape.quadraticCurveTo(2.6, -0.4, 6.4, 3.1);
  wingShape.lineTo(6.9, 4.1);
  wingShape.quadraticCurveTo(3.2, 1.1, 0.1, 1.05);
  wingShape.quadraticCurveTo(0.05, 0.1, 0, -0.9);
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.5,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.18,
    bevelSegments: 2,
  });
  wingGeo.rotateX(Math.PI / 2);

  const makeWing = (mirror: boolean): THREE.Group => {
    const wing = new THREE.Group();
    const plate = new THREE.Mesh(wingGeo, skin);
    plate.castShadow = true;
    wing.add(plate);
    // inner wing sags slightly, as a real planform does
    wing.rotation.z = mirror ? 0.035 : -0.035;

    // two engine pods per wing, hung fore and aft
    for (const z of [-2.6, 2.2]) {
      const pod = new THREE.Group();
      const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.55, 2.6, 12), skin);
      nacelle.rotation.x = Math.PI / 2;
      pod.add(nacelle);
      const intake = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 12), darkSkin);
      intake.rotation.x = Math.PI / 2;
      intake.position.z = 1.4;
      pod.add(intake);
      const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.3, 12), skin);
      inner.rotation.x = Math.PI / 2;
      inner.position.z = -1.3;
      pod.add(inner);
      pod.position.set(mirror ? -4.2 : 4.2, -0.85, z);
      wing.add(pod);
    }
    return wing;
  };

  const wingL = makeWing(true);
  const wingR = makeWing(false);
  group.add(wingL, wingR);

  const tail = new THREE.Group();
  const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(wingShape, { depth: 0.28, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 1 }), skin);
  fin.scale.set(0.55, 1.1, 1);
  fin.position.set(0, 0.9, -8.6);
  tail.add(fin);
  const stab = new THREE.Mesh(wingGeo, skin);
  stab.scale.set(2.4, 1.5, 0.8);
  stab.position.set(0, 0.1, -8.4);
  stab.scale.x = 0.9;
  tail.add(stab);
  group.add(tail);

  // Nav lights: wingtip strobes and a red anti-collision beacon.
  const portStrobe = makeGlowSprite("#FF6B6B", 1.1, 0.95);
  portStrobe.position.set(-7.4, 4.6, -2.4);
  const starStrobe = makeGlowSprite("#8FE3FF", 1.1, 0.95);
  starStrobe.position.set(7.4, 4.6, -2.4);
  group.add(portStrobe, starStrobe);
  const bellyGlow = makeGlowSprite(ATMO.amber, 1.6, 0.8);
  bellyGlow.position.set(0, -1.5, 0);
  group.add(bellyGlow);

  return { group, wingL, wingR, tail, portStrobe, starStrobe, bellyGlow };
};

/* --------------------------------------------------------------- the bomb */

export type Bomb = {
  group: THREE.Group;
  /** The arming rod: pulled out of the bomb on release. */
  rod: THREE.Group;
  chute: THREE.Group;
  noseGlow: THREE.Sprite;
};

const bombSkin = (): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color: "#C9D2DE", roughness: 0.38, metalness: 0.72 });

/** Mark 39 Mod 2: ogive nose, slender body, four box fins, rear rack pylon. */
export const makeBomb = (): Bomb => {
  const group = new THREE.Group();
  const skin = bombSkin();

  const profile: THREE.Vector2[] = [];
  profile.push(new THREE.Vector2(0.02, 0));
  profile.push(new THREE.Vector2(0.34, 0.12));
  profile.push(new THREE.Vector2(0.5, 0.5));
  profile.push(new THREE.Vector2(0.56, 1.05));
  profile.push(new THREE.Vector2(0.58, 1.8));
  const nose = new THREE.Mesh(new THREE.LatheGeometry(profile, 16), skin);
  nose.position.y = 2.1;
  nose.castShadow = true;
  group.add(nose);

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 2.1, 16), skin);
  body.position.y = 0;
  body.castShadow = true;
  group.add(body);

  const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.16, 16), new THREE.MeshStandardMaterial({ color: "#5A6880", roughness: 0.5, metalness: 0.6 }));
  mid.position.y = -1.15;
  group.add(mid);

  for (let i = 0; i < 4; i += 1) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 0.08), skin);
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    fin.position.set(Math.cos(angle) * 0.42, -1.5, Math.sin(angle) * 0.42);
    fin.rotation.y = -angle;
    fin.rotation.x = 0.2;
    fin.castShadow = true;
    group.add(fin);
  }

  // The arming rod: a thin rod that projects aft and yanks out on release.
  const rod = new THREE.Group();
  const rodBar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.5, 8), new THREE.MeshStandardMaterial({ color: "#8C99AA", roughness: 0.4, metalness: 0.8 }));
  rod.add(rodBar);
  const rodHead = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 6, 14), new THREE.MeshStandardMaterial({ color: "#6E7B90", roughness: 0.4, metalness: 0.8 }));
  rodHead.rotation.x = Math.PI / 2;
  rodHead.position.y = 0.72;
  rod.add(rodHead);
  rod.position.set(0, -1.1, 0);
  group.add(rod);

  // Rear rack pylon + parachute pack (grey canister).
  const pack = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.7, 12), new THREE.MeshStandardMaterial({ color: "#7E8B9E", roughness: 0.6, metalness: 0.4 }));
  pack.position.y = -2.15;
  group.add(pack);

  const noseGlow = makeGlowSprite(ATMO.coral, 0.9, 0.0);
  noseGlow.position.y = 2.4;
  group.add(noseGlow);

  return { group, rod, chute: new THREE.Group(), noseGlow };
};

/* --------------------------------------------------------------- parachute */

export type Chute = {
  group: THREE.Group;
  update: (t: number, sway: number) => void;
};

/** Drogue/mainsail: a lathe canopy on suspension lines, breathing in the wind. */
export const makeParachute = (radius: number, color = "#DDE6EE"): Chute => {
  const group = new THREE.Group();

  const profile: THREE.Vector2[] = [];
  const segs = 16;
  for (let i = 0; i <= segs; i += 1) {
    const a = (i / segs) * Math.PI * 0.5;
    const r = Math.sin(a) * 0.28 + 0.04;
    profile.push(new THREE.Vector2(r, -Math.cos(a) * 0.34));
  }
  const canopy = new THREE.Mesh(
    new THREE.LatheGeometry(profile, 24),
    new THREE.MeshStandardMaterial({
      map: makeCanopyTexture(),
      color,
      roughness: 0.85,
      metalness: 0.05,
      side: THREE.DoubleSide,
    }),
  );
  canopy.castShadow = true;
  group.add(canopy);

  // suspension lines: 12 cords from the canopy rim to the apex point below
  const linePositions: number[] = [];
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    linePositions.push(Math.cos(a) * 0.32, -0.02, Math.sin(a) * 0.32, 0, -1.35, 0);
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));
  group.add(new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: "#B9C4D2", transparent: true, opacity: 0.75 })));

  const sway = new THREE.Group();
  sway.add(canopy, group.children[group.children.length - 1]);
  group.clear();
  group.add(sway);

  const update = (t: number, amount: number): void => {
    sway.rotation.z = Math.sin(t * 1.1) * 0.09 * amount;
    sway.rotation.x = Math.cos(t * 0.9) * 0.07 * amount;
    canopy.position.y = Math.sin(t * 2.6) * 0.015 * amount;
  };
  update(0, 0);

  return { group, update };
};

/* --------------------------------------------------------------- the field */

export type Field = {
  group: THREE.Group;
  trees: THREE.Group;
  dust: THREE.Points;
  update: (t: number) => void;
};

/** January farmland at dawn: tilled soil, stubble rows, a pine tree line, drifting dust. */
export const makeField = (opts: { size: number; dawn: boolean }): Field => {
  const group = new THREE.Group();

  const soilMat = new THREE.MeshStandardMaterial({
    map: makeFieldTexture(),
    color: opts.dawn ? "#9A8A5C" : "#6E6340",
    roughness: 0.95,
    metalness: 0,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(opts.size, opts.size, 1, 1), soilMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // stubble rows: thin angled boxes catching the light
  const rows = new THREE.Group();
  const stubbleMat = new THREE.MeshStandardMaterial({ color: opts.dawn ? "#B39A66" : "#6B5F3E", roughness: 0.9 });
  for (let i = 0; i < 60; i += 1) {
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.06), stubbleMat);
    const a = hash(i * 3.3) * Math.PI * 2;
    const r = 6 + hash(i * 7.7) * 22;
    stalk.position.set(Math.cos(a) * r, 0.25, Math.sin(a) * r);
    stalk.rotation.z = (hash(i * 11.1) - 0.5) * 0.4;
    rows.add(stalk);
  }
  group.add(rows);

  const trees = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ map: makeBarkTexture(), color: "#5C5040", roughness: 0.95 });
  const needleMat = new THREE.MeshStandardMaterial({ color: opts.dawn ? "#3F6242" : "#22331F", roughness: 0.9 });
  for (let i = 0; i < 22; i += 1) {
    const tree = new THREE.Group();
    const h = 3 + hash(i * 5.1) * 2.6;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, h, 6), trunkMat);
    trunk.position.y = h / 2;
    tree.add(trunk);
    for (let k = 0; k < 3; k += 1) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.5 - k * 0.35, 2.4 - k * 0.5, 7), needleMat);
      cone.position.y = h * 0.55 + k * 0.9;
      tree.add(cone);
    }
    const a = hash(i * 13.7) * Math.PI * 2;
    const r = 34 + hash(i * 2.9) * 10;
    tree.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    trees.add(tree);
  }
  group.add(trees);

  // cold January dust drifting across the rows
  const dustCount = 240;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i += 1) {
    dustPos[i * 3] = (hash(i * 1.7) - 0.5) * 40;
    dustPos[i * 3 + 1] = hash(i * 3.9) * 4;
    dustPos[i * 3 + 2] = (hash(i * 9.3) - 0.5) * 40;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      size: 0.09,
      map: makeDotTexture(),
      color: opts.dawn ? "#E8D9B8" : "#7C90AD",
      transparent: true,
      opacity: opts.dawn ? 0.34 : 0.4,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  dust.frustumCulled = false;
  group.add(dust);

  const update = (t: number): void => {
    dust.rotation.y = t * 0.012;
    dust.position.y = Math.sin(t * 0.4) * 0.2;
  };

  return { group, trees, dust, update };
};

/* --------------------------------------------------------------- the dig */

export type DigWell = {
  group: THREE.Group;
  water: THREE.Mesh;
  secondary: THREE.Mesh;
  plaques: THREE.Mesh[];
};

/**
 * The January excavation, drawn as a cut-away soil block: plywood shoring, pumps,
 * a high water table glowing cyan, and depth plaques at 20, 42 and 180 feet.
 */
export const makeDigWell = (): DigWell => {
  const group = new THREE.Group();

  const soilMat = new THREE.MeshStandardMaterial({ map: makeMudTexture(), color: "#6B5C40", roughness: 0.98 });
  // soil block with a square shaft cut out: build four walls + floor slab
  const walls: THREE.Mesh[] = [];
  const wallSpecs: [number, number, number, [number, number, number]][] = [
    [8, 12, 4.2, [0, -6, -1.9]],
    [8, 12, 4.2, [0, -6, 1.9]],
    [4.6, 12, 8, [-1.9, -6, 0]],
    [4.6, 12, 8, [1.9, -6, 0]],
  ];
  for (const [w, h, d, pos] of wallSpecs) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), soilMat);
    wall.position.set(...pos);
    wall.receiveShadow = true;
    walls.push(wall);
    group.add(wall);
  }

  // plywood shoring inside the shaft
  const plyMat = new THREE.MeshStandardMaterial({ map: makePlywoodTexture(), color: "#A98F62", roughness: 0.9 });
  const plySpecs: [number, number, number, [number, number, number]][] = [
    [0.16, 11, 3.2, [-1.7, -5.5, 0]],
    [0.16, 11, 3.2, [1.7, -5.5, 0]],
    [3.4, 11, 0.16, [0, -5.5, -1.7]],
    [3.4, 11, 0.16, [0, -5.5, 1.7]],
  ];
  for (const [w, h, d, pos] of plySpecs) {
    const ply = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), plyMat);
    ply.position.set(...pos);
    group.add(ply);
  }

  // the high water table: a cyan emissive sheet with a ripple ring
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 3.2),
    new THREE.MeshStandardMaterial({
      color: "#0E2A3E",
      emissive: ATMO.cyan,
      emissiveIntensity: 0.55,
      roughness: 0.25,
      metalness: 0.1,
      transparent: true,
      opacity: 0.9,
    }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, -0.8, 0);
  group.add(water);

  // depth plaques: 20 ft (primary), 42 ft (dig stopped), 180 ft (secondary)
  const plaqueMat = new THREE.MeshStandardMaterial({ color: "#C9D2DE", roughness: 0.5, metalness: 0.5 });
  const plaqueTexts: [number, string][] = [
    [-1.0, "20"],
    [-2.6, "42"],
    [-9.0, "180"],
  ];
  const plaques: THREE.Mesh[] = [];
  for (const [y, text] of plaqueTexts) {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.5, 0.06), plaqueMat);
    plate.position.set(1.55, y, 0);
    plate.rotation.y = -Math.PI / 2;
    group.add(plate);
    plaques.push(plate);
    void text;
  }

  // the lost primary's neighbour: the fusion secondary, far below, still amber
  const secondary = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 18, 14),
    new THREE.MeshStandardMaterial({ color: "#7A5A22", emissive: ATMO.amber, emissiveIntensity: 0.5, roughness: 0.6 }),
  );
  secondary.position.set(0, -10.6, 0);
  group.add(secondary);

  return { group, water, secondary, plaques };
};

/* --------------------------------------------------------------- the switch */

export type SwitchUnit = {
  group: THREE.Group;
  drum: THREE.Mesh;
  glow: THREE.Sprite;
};

/** The MC-772 Arm/Safe switch: housing, rotary indicator drum, terminals, a wire. */
export const makeArmSafeSwitch = (face: "SAFE" | "ARM"): SwitchUnit => {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({ color: "#6E7B90", roughness: 0.42, metalness: 0.55 });
  const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.7, 20), bodyMat);
  housing.castShadow = true;
  group.add(housing);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 0.12, 20), bodyMat);
  base.position.y = -0.4;
  group.add(base);

  // rotary indicator drum: a disc whose face carries the words
  const drumMat = new THREE.MeshStandardMaterial({
    map: makeDrumFaceTexture(face),
    roughness: 0.6,
    metalness: 0.2,
  });
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 24), drumMat);
  drum.position.y = 0.4;
  group.add(drum);

  const pointer = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.04), new THREE.MeshStandardMaterial({ color: "#E8EEF6", roughness: 0.4 }));
  pointer.position.y = 0.46;
  group.add(pointer);

  // terminal posts on the base, and the long 28-volt wire that ran the length of the bomb
  for (let i = 0; i < 2; i += 1) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.22, 10), new THREE.MeshStandardMaterial({ color: "#B78A3A", roughness: 0.4, metalness: 0.7 }));
    post.position.set(i === 0 ? -0.2 : 0.2, -0.44, 0.24);
    group.add(post);
  }
  const wireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.2, -0.42, 0.24),
    new THREE.Vector3(0.7, -0.55, 0.9),
    new THREE.Vector3(1.6, -0.5, 1.8),
    new THREE.Vector3(2.8, -0.45, 2.6),
  ]);
  const wire = new THREE.Mesh(
    new THREE.TubeGeometry(wireCurve, 24, 0.035, 6, false),
    new THREE.MeshStandardMaterial({ color: "#2A3140", roughness: 0.8 }),
  );
  group.add(wire);

  const glow = makeGlowSprite(face === "SAFE" ? "#8FD6A0" : ATMO.coral, 1.5, 0.0);
  glow.position.y = 0.4;
  group.add(glow);

  return { group, drum, glow };
};

/* --------------------------------------------------------------- the desk */

export type Desk = {
  group: THREE.Group;
  lampGlow: THREE.Sprite;
  pages: THREE.Group;
};

/** The receipt: a dim Sandia/NNSA desk, typed pages, the switch on the bench. */
export const makeDesk = (): Desk => {
  const group = new THREE.Group();

  const woodMat = new THREE.MeshStandardMaterial({ map: makePlywoodTexture(), color: "#7A6547", roughness: 0.85 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(7, 0.24, 4), woodMat);
  top.receiveShadow = true;
  group.add(top);
  for (const x of [-3.2, 3.2]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.4, 3.6), woodMat);
    leg.position.set(x, -1.8, 0);
    group.add(leg);
  }

  const pages = new THREE.Group();
  const paperMat = new THREE.MeshStandardMaterial({ map: makePaperTexture(), color: "#EFE7D2", roughness: 0.9 });
  for (let i = 0; i < 4; i += 1) {
    const page = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.2), paperMat);
    page.rotation.x = -Math.PI / 2;
    page.position.set(-0.9 + (i % 2) * 1.9, 0.13 + i * 0.006, -1.1 + i * 0.3);
    page.rotation.z = (hash(i * 4.1) - 0.5) * 0.16;
    pages.add(page);
  }
  group.add(pages);

  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 0.95, 0.8, 18, 1, true),
    new THREE.MeshStandardMaterial({ color: "#2E3A4E", roughness: 0.5, metalness: 0.5, side: THREE.DoubleSide }),
  );
  lampShade.position.set(2.2, 2.2, -0.6);
  group.add(lampShade);
  const lampGlow = makeGlowSprite(ATMO.amber, 2.2, 0.95);
  lampGlow.position.set(2.2, 1.7, -0.6);
  group.add(lampGlow);
  const lampLight = new THREE.PointLight(ATMO.amber, 2.4, 14, 1.5);
  lampLight.position.set(2.2, 1.7, -0.6);
  group.add(lampLight);

  return { group, lampGlow, pages };
};