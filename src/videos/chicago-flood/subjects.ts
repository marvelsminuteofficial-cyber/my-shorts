import * as THREE from "three";
import { ATMO } from "./palette";
import {
  makeAsphaltTexture,
  makeBrickTexture,
  makeCableTexture,
  makeClayTexture,
  makeFibreTexture,
  makeHazardTexture,
  makeLimestoneTexture,
  makeSidewalkTexture,
  makeSteelTexture,
  makeTimberTexture,
  makeTunnelConcreteTexture,
  makeWaterTexture,
  makeWetClayTexture,
  makeWindowGridTexture,
} from "./textures";
import { makeGlowSprite } from "./rig";

/**
 * Bespoke subject builders for the Chicago flood episode. Everything here is
 * this story's own hardware: the Loop facades above street level, the Kinzie
 * Street truss bridge and its tender's house, the crane barge and the diesel
 * pile-hammer, the 1899 freight tunnel (egg-shaped, 6 ft wide, 7 ft 6 in tall)
 * with its rails, lamps and cable bundles, the dump trucks, the barricades and
 * the fibre that runs there today.
 */

export const brickMat = (): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ map: makeBrickTexture(), color: ATMO.brick, roughness: 0.92, metalness: 0.03 });

export const limestoneMat = (): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ map: makeLimestoneTexture(), color: ATMO.limestone, roughness: 0.85, metalness: 0.02 });

export const terraMat = (): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ map: makeLimestoneTexture(), color: ATMO.terra, roughness: 0.8, metalness: 0.03 });

export const concreteMat = (): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ map: makeTunnelConcreteTexture(), color: "#A5A39C", roughness: 0.95 });

export const clayMat = (): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ map: makeClayTexture(), color: ATMO.clay, roughness: 1.0 });

export const wetClayMat = (): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ map: makeWetClayTexture(), color: ATMO.clayWet, roughness: 0.55, metalness: 0.08 });

export const steelMat = (): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ map: makeSteelTexture(), color: ATMO.steel, roughness: 0.5, metalness: 0.65 });

export const timberMat = (): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ map: makeTimberTexture(), color: ATMO.wood, roughness: 0.95 });

export const asphaltMat = (): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ map: makeAsphaltTexture(), color: "#454A52", roughness: 0.98 });

export const sidewalkMat = (): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ map: makeSidewalkTexture(), color: "#B4B0A8", roughness: 0.95 });

/* --------------------------------------------------------------- facades */

export type BuildingOpts = {
  width: number;
  depth: number;
  floors: number;
  cols: number;
  style?: "commercial" | "mart" | "office";
};

/** A Loop building: limestone base, brick shaft, terra-cotta cornice, sashes. */
export const makeBuilding = (opts: BuildingOpts): THREE.Group => {
  const group = new THREE.Group();
  const floorH = 3.1;
  const height = opts.floors * floorH;
  const w = opts.width;
  const d = opts.depth;

  const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 1.6, d + 0.6), limestoneMat());
  base.position.y = 0.8;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const shaft = new THREE.Mesh(new THREE.BoxGeometry(w, height, d), brickMat());
  shaft.position.y = 1.6 + height / 2;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  group.add(shaft);

  // Window band on the street face (facing +z).
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(w - 1.2, height - 2.4),
    new THREE.MeshBasicMaterial({ map: makeWindowGridTexture(opts.cols, Math.max(2, opts.floors - 1), 3) }),
  );
  face.position.set(0, 1.6 + height / 2, d / 2 + 0.02);
  group.add(face);

  const faceN = face.clone();
  faceN.position.z = -d / 2 - 0.02;
  faceN.rotation.y = Math.PI;
  group.add(faceN);

  const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.7, d + 0.8), terraMat());
  cornice.position.y = 1.6 + height + 0.35;
  cornice.castShadow = true;
  group.add(cornice);

  // Roofline: parapet, bulkhead, a water tank and a cornice shadow line.
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.9, d + 0.2), limestoneMat());
  parapet.position.y = 1.6 + height + 1.3;
  group.add(parapet);

  if (opts.style === "mart") {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.7, 12), timberMat());
    tank.position.set(w * 0.3, 1.6 + height + 2.2, -d * 0.2);
    tank.castShadow = true;
    group.add(tank);
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.3, 0.16), timberMat());
    legs.position.set(w * 0.3, 1.6 + height + 1.9, -d * 0.2);
    group.add(legs);
  }

  return group;
};

/* --------------------------------------------------------------- the bridge */

export const makeBridge = (): { group: THREE.Group; deck: THREE.Group; tender: THREE.Group } => {
  const group = new THREE.Group();
  const span = 13;

  const deck = new THREE.Group();
  const deckPlate = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.5, span), steelMat());
  deckPlate.castShadow = true;
  deck.add(deckPlate);

  // Roadway: asphalt surface, plank sidewalk, iron railing.
  const road = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, span), asphaltMat());
  road.position.y = 0.3;
  road.receiveShadow = true;
  deck.add(road);

  for (const side of [-1, 1]) {
    const walk = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.14, span), timberMat());
    walk.position.set(side * 1.75, 0.36, 0);
    deck.add(walk);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, span), steelMat());
    rail.position.set(side * 2.05, 0.9, 0);
    rail.castShadow = true;
    deck.add(rail);
    for (let i = 0; i < 7; i += 1) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 0.12), steelMat());
      post.position.set(side * 2.05, 0.9, -span / 2 + (i * span) / 6);
      deck.add(post);
    }
  }

  // Through-truss on both sides: chords, verticals, diagonals.
  for (const side of [-1, 1]) {
    const x = side * 1.7;
    for (const y of [1.2, 3.2]) {
      const chord = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, span + 0.4), steelMat());
      chord.position.set(x, y, 0);
      chord.castShadow = true;
      deck.add(chord);
    }
    const bays = 6;
    for (let i = 0; i <= bays; i += 1) {
      const z = -span / 2 + (i * span) / bays;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 0.14), steelMat());
      post.position.set(x, 2.2, z);
      deck.add(post);
      if (i < bays) {
        const diag = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.6, 0.09), steelMat());
        diag.position.set(x, 2.2, z + span / bays / 2);
        diag.rotation.x = i % 2 ? 0.68 : -0.68;
        deck.add(diag);
      }
    }
  }

  // Portal bracing over the deck and the tender's house at the west abutment.
  const portal = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.3, 0.3), steelMat());
  portal.position.set(0, 3.4, -span / 2);
  deck.add(portal);

  const tender = new THREE.Group();
  const house = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.6, 2.6), limestoneMat());
  house.castShadow = true;
  tender.add(house);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.24, 2.9), terraMat());
  roof.position.y = 1.4;
  tender.add(roof);
  const window = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 1.0),
    new THREE.MeshBasicMaterial({ color: "#26313F" }),
  );
  window.position.set(0, 0.2, 1.32);
  tender.add(window);

  deck.position.y = 1.6;
  tender.position.set(0.2, 1.6, -span / 2 - 1.9);
  group.add(deck, tender);
  return { group, deck, tender };
};

/* --------------------------------------------------------------- the work */

/** Crane barge with a diesel vibratory hammer driving one steel pile. */
export const makeCraneBarge = (): {
  group: THREE.Group;
  hammer: THREE.Group;
  pile: THREE.Group;
  leads: THREE.Group;
} => {
  const group = new THREE.Group();

  const hull = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.1, 8.6), steelMat());
  hull.castShadow = true;
  hull.receiveShadow = true;
  hull.position.y = 0.2;
  group.add(hull);

  const gunnel = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.22, 8.9), new THREE.MeshStandardMaterial({ color: "#6C7688", roughness: 0.8 }));
  gunnel.position.y = 0.78;
  group.add(gunnel);

  // Crane pedestal, cab and boom.
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 0.5, 16), new THREE.MeshStandardMaterial({ color: "#4E5666", roughness: 0.6, metalness: 0.4 }));
  base.position.set(0, 1.1, 1.6);
  group.add(base);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.4, 2.0), new THREE.MeshStandardMaterial({ color: ATMO.amber, roughness: 0.6 }));
  cab.position.set(0, 2.0, 1.6);
  cab.castShadow = true;
  group.add(cab);

  const boom = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 7.4), new THREE.MeshStandardMaterial({ color: ATMO.amber, roughness: 0.65 }));
  boom.position.set(0, 2.5, -2.4);
  boom.rotation.x = -0.34;
  boom.castShadow = true;
  group.add(boom);

  // The leads that hold the pile straight, and the hammer that drives it.
  const leads = new THREE.Group();
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 7.2, 0.16), steelMat());
    rail.position.set(side * 0.55, 3.6, 0);
    rail.castShadow = true;
    leads.add(rail);
  }
  leads.position.set(0, 0, -4.6);
  group.add(leads);

  const hammer = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.5, 1.2), new THREE.MeshStandardMaterial({ color: "#E0A52E", roughness: 0.5, metalness: 0.35 }));
  body.castShadow = true;
  hammer.add(body);
  const clamp = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.3, 1.5), steelMat());
  clamp.position.y = 0.9;
  hammer.add(clamp);
  hammer.position.set(0, 4.4, -4.6);
  group.add(hammer);

  const pile = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.42, 8.6, 0.42), steelMat());
  shaft.castShadow = true;
  pile.add(shaft);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.7, 4), steelMat());
  tip.position.y = -4.65;
  tip.rotation.y = Math.PI / 4;
  pile.add(tip);
  pile.position.set(0, 4.0, -4.6);
  group.add(pile);

  return { group, hammer, pile, leads };
};

/** The old wooden dolphin: weathered piles the new work was driven beside. */
export const makeTimberPiles = (count: number): THREE.Group => {
  const group = new THREE.Group();
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2;
    const r = 1.1 + (i % 3) * 0.22;
    const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 4.6, 8), timberMat());
    pile.position.set(Math.cos(a) * r, -1.4, Math.sin(a) * r);
    pile.rotation.z = Math.cos(a) * 0.08;
    pile.rotation.x = -Math.sin(a) * 0.08;
    pile.castShadow = true;
    group.add(pile);
  }
  return group;
};

/* --------------------------------------------------------------- the tunnel */

/** Egg-shaped cross-section profile (6 ft wide, 7 ft 6 in tall, walls 10 in). */
const eggProfile = (width: number, height: number, inset: number): THREE.Shape => {
  const w = width / 2 - inset;
  const h = height / 2 - inset;
  const s = new THREE.Shape();
  s.moveTo(-w, 0);
  s.bezierCurveTo(-w, h * 0.9, -w * 0.75, h, 0, h);
  s.bezierCurveTo(w * 0.75, h, w, h * 0.9, w, 0);
  s.bezierCurveTo(w * 1.05, -h * 0.55, w * 0.6, -h, 0, -h);
  s.bezierCurveTo(-w * 0.6, -h, -w * 1.05, -h * 0.55, -w, 0);
  return s;
};

export type TunnelRun = {
  group: THREE.Group;
  /** Center of the run, in local coords, for lamps, breaks and labels. */
  center: THREE.Vector3;
  length: number;
};

/** One egg-shaped tunnel run, laid along +X from x=0 to x=length. */
export const makeTunnelRun = (length: number): TunnelRun => {
  const group = new THREE.Group();
  const wall = 0.22;
  const profile = eggProfile(3.0, 3.6, 0);
  const hole = eggProfile(3.0, 3.6, wall);
  profile.holes.push(new THREE.Path(hole.getPoints(32)));

  const geo = new THREE.ExtrudeGeometry(profile, { depth: length, bevelEnabled: false, steps: 1 });
  geo.rotateY(Math.PI / 2);
  geo.translate(0, 0, -length / 2);
  const shell = new THREE.Mesh(geo, concreteMat());
  shell.castShadow = true;
  shell.receiveShadow = true;
  group.add(shell);

  // Floor slab, two rails, and a bed of ballast.
  const floor = new THREE.Mesh(new THREE.BoxGeometry(length, 0.3, 2.4), concreteMat());
  floor.position.y = -1.75;
  floor.receiveShadow = true;
  group.add(floor);

  for (const x of [-0.55, 0.55]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(length, 0.14, 0.09), steelMat());
    rail.position.set(0, -1.48, x);
    group.add(rail);
  }

  return { group, center: new THREE.Vector3(0, 0, 0), length };
};

/** A lamp on the tunnel wall, and the cable bundle it hangs from. */
export const makeTunnelLamp = (): THREE.Sprite => {
  const lamp = makeGlowSprite(ATMO.lamp, 1.5, 0.85);
  return lamp;
};

export const makeCableBundle = (length: number): THREE.Mesh => {
  const bundle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, length, 8),
    new THREE.MeshStandardMaterial({ map: makeCableTexture(), color: "#C8B48A", roughness: 0.85 }),
  );
  bundle.rotation.z = Math.PI / 2;
  return bundle;
};

export const makeFibreBundle = (length: number): THREE.Mesh => {
  const bundle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, length, 8),
    new THREE.MeshStandardMaterial({
      map: makeFibreTexture(),
      color: "#9FE4FF",
      roughness: 0.5,
      emissive: new THREE.Color(ATMO.cyan),
      emissiveIntensity: 0.9,
      emissiveMap: makeFibreTexture(),
    }),
  );
  bundle.rotation.z = Math.PI / 2;
  return bundle;
};

/* --------------------------------------------------------------- equipment */

/** Dump truck with a hazard-striped bed, loading or tipping a load. */
export const makeDumpTruck = (opts: { tipped?: number } = {}): { group: THREE.Group; bed: THREE.Group } => {
  const group = new THREE.Group();
  const bed = new THREE.Group();

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.34, 4.2), new THREE.MeshStandardMaterial({ color: "#2E343D", roughness: 0.7, metalness: 0.35 }));
  chassis.position.y = 0.9;
  chassis.castShadow = true;
  group.add(chassis);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.35, 1.5), new THREE.MeshStandardMaterial({ color: "#E8B23A", roughness: 0.55 }));
  cab.position.set(0, 1.75, 1.4);
  cab.castShadow = true;
  group.add(cab);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.7), new THREE.MeshBasicMaterial({ color: "#26313F" }));
  glass.position.set(0, 1.95, 2.16);
  group.add(glass);

  for (const [x, z] of [[-0.8, 1.4], [0.8, 1.4], [-0.8, -1.4], [0.8, -1.4]]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.36, 12), new THREE.MeshStandardMaterial({ color: "#1B1F26", roughness: 0.95 }));
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(x, 0.5, z);
    wheel.castShadow = true;
    group.add(wheel);
  }

  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 2.6), steelMat());
  bed.add(floor);
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, 2.6), steelMat());
  sideL.position.x = -0.72;
  bed.add(sideL);
  const sideR = sideL.clone();
  sideR.position.x = 0.72;
  bed.add(sideR);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.9, 0.14), steelMat());
  tail.position.z = -1.3;
  bed.add(tail);

  const stripe = new THREE.Mesh(
    new THREE.PlaneGeometry(1.45, 0.9),
    new THREE.MeshBasicMaterial({ map: makeHazardTexture(), transparent: true, opacity: 0.95 }),
  );
  stripe.position.set(0, 0.45, -1.25);
  bed.add(stripe);

  bed.position.set(0, 1.2, -1.0);
  bed.rotation.x = (opts.tipped ?? 0) * -0.7;
  group.add(bed);

  return { group, bed };
};

/** Striped barricade with a hazard panel on a stand. */
export const makeBarricade = (): THREE.Group => {
  const group = new THREE.Group();
  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.5, 0.12), steelMat());
  leg.position.y = 0.75;
  group.add(leg);
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.6, 0.08),
    new THREE.MeshBasicMaterial({ map: makeHazardTexture() }),
  );
  board.position.y = 1.4;
  board.castShadow = true;
  group.add(board);
  return group;
};

/** Radio van with a mast and a dish. */
export const makeRadioVan = (): THREE.Group => {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.1, 5.0), new THREE.MeshStandardMaterial({ color: "#D8DEE6", roughness: 0.5 }));
  body.position.y = 1.4;
  body.castShadow = true;
  group.add(body);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.3, 5.02), new THREE.MeshBasicMaterial({ color: "#2F6FA0" }));
  stripe.position.y = 1.2;
  group.add(stripe);
  for (const [x, z] of [[-0.9, 1.8], [0.9, 1.8], [-0.9, -1.8], [0.9, -1.8]]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 10), new THREE.MeshStandardMaterial({ color: "#1B1F26", roughness: 0.95 }));
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(x, 0.45, z);
    group.add(wheel);
  }
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.4, 6), steelMat());
  mast.position.set(0.8, 3.6, -2.0);
  group.add(mast);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2.6), new THREE.MeshStandardMaterial({ color: "#E8ECF0", roughness: 0.5, side: THREE.DoubleSide }));
  dish.position.set(0.8, 5.2, -2.0);
  dish.rotation.x = -0.4;
  group.add(dish);
  return group;
};

/** A worker: a figure with a helmet lamp, holding a camcorder on the tape. */
export const makeCableWorker = (): { group: THREE.Group; lamp: THREE.Sprite } => {
  const group = new THREE.Group();
  const suit = new THREE.MeshStandardMaterial({ color: "#C4762A", roughness: 0.85 });
  const helmet = new THREE.MeshStandardMaterial({ color: "#E8EDF2", roughness: 0.5 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.95, 0.36), suit);
  torso.position.y = 1.35;
  torso.castShadow = true;
  group.add(torso);

  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.85, 0.24), new THREE.MeshStandardMaterial({ color: "#33404E", roughness: 0.9 }));
    leg.position.set(s * 0.17, 0.45, 0);
    leg.castShadow = true;
    group.add(leg);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.78, 0.17), suit);
    arm.position.set(s * 0.42, 1.35, 0.18);
    arm.rotation.x = -0.7;
    group.add(arm);
  }

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.32), helmet);
  head.position.y = 2.0;
  group.add(head);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.06, 12), helmet);
  brim.position.y = 1.86;
  group.add(brim);

  const cam = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.46), new THREE.MeshStandardMaterial({ color: "#1F242C", roughness: 0.6, metalness: 0.3 }));
  cam.position.set(0.42, 1.02, 0.5);
  group.add(cam);

  const lamp = makeGlowSprite(ATMO.lamp, 1.1, 0.9);
  lamp.position.set(0, 2.16, 0.22);
  group.add(lamp);

  return { group, lamp };
};

/** A fish, drifting in a flooded basement. */
export const makeFish = (): THREE.Group => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.06, 0.5, 8),
    new THREE.MeshStandardMaterial({ color: "#C8A24A", roughness: 0.45 }),
  );
  body.rotation.z = Math.PI / 2;
  g.add(body);
  const tail = new THREE.Mesh(
    new THREE.ConeGeometry(0.12, 0.22, 3),
    new THREE.MeshStandardMaterial({ color: "#C8A24A", roughness: 0.45 }),
  );
  tail.position.x = -0.34;
  tail.rotation.z = Math.PI / 2;
  g.add(tail);
  return g;
};

/** The Chicago River surface: one plane, procedural ripples, soft shadows. */
export const riverSurface = (w: number, d: number): THREE.Mesh => {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d, 24, 24),
    new THREE.MeshStandardMaterial({
      map: makeWaterTexture(),
      color: ATMO.river,
      roughness: 0.35,
      metalness: 0.25,
      transparent: true,
      opacity: 0.92,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = true;
  return mesh;
};
/** A Loop street: cars, a cab, a streetlamp and a crossing signal. */
export const makeCar = (color: string, cab = false): THREE.Group => {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.62, 4.2), new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.35 }));
  body.position.y = 0.82;
  body.castShadow = true;
  group.add(body);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.34, 4.0), new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.3 }));
  hood.position.y = 1.28;
  group.add(hood);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.5, 1.9), new THREE.MeshStandardMaterial({ color: "#26313F", roughness: 0.2, metalness: 0.6 }));
  glass.position.set(0, 1.4, cab ? -0.2 : 0.1);
  group.add(glass);
  for (const [x, z] of [[-0.82, 1.4], [0.82, 1.4], [-0.82, -1.4], [0.82, -1.4]]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.28, 10), new THREE.MeshStandardMaterial({ color: "#161A20", roughness: 0.95 }));
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(x, 0.36, z);
    group.add(wheel);
  }
  if (cab) {
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.22, 0.2), new THREE.MeshStandardMaterial({ color: ATMO.amber, emissive: new THREE.Color(ATMO.amber), emissiveIntensity: 0.7 }));
    sign.position.set(0, 1.75, 0.4);
    group.add(sign);
  }
  return group;
};

export const makeStreetlight = (): THREE.Group => {
  const group = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 8.4, 8), new THREE.MeshStandardMaterial({ color: "#2A3038", roughness: 0.7, metalness: 0.4 }));
  pole.position.y = 4.2;
  pole.castShadow = true;
  group.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, 0.16), new THREE.MeshStandardMaterial({ color: "#2A3038", roughness: 0.7, metalness: 0.4 }));
  arm.position.set(0.75, 8.3, 0);
  group.add(arm);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.28, 0.5), new THREE.MeshStandardMaterial({ color: "#D8DEE4", roughness: 0.4, emissive: new THREE.Color("#FFE9B8"), emissiveIntensity: 0.35 }));
  head.position.set(1.4, 8.15, 0);
  group.add(head);
  return group;
};

export const makePedestrian = (coat: string, hat: string): THREE.Group => {
  const group = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.78, 0.3), new THREE.MeshStandardMaterial({ color: coat, roughness: 0.9 }));
  torso.position.y = 1.12;
  torso.castShadow = true;
  group.add(torso);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.24), new THREE.MeshStandardMaterial({ color: hat, roughness: 0.85 }));
  head.position.y = 1.68;
  group.add(head);
  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.74, 0.19), new THREE.MeshStandardMaterial({ color: "#2E343D", roughness: 0.95 }));
    leg.position.set(s * 0.13, 0.37, 0);
    leg.castShadow = true;
    group.add(leg);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.62, 0.15), new THREE.MeshStandardMaterial({ color: coat, roughness: 0.9 }));
    arm.position.set(s * 0.34, 1.12, 0);
    group.add(arm);
  }
  return group;
};
