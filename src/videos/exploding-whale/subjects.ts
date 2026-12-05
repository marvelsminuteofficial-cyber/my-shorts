import * as THREE from "three";
import { STUDIO } from "./palette";
import { hash } from "./textures";

/**
 * The episode's actual subjects, built once per scene that needs them:
 * the Florence dune + Pacific surf, the 45-foot sperm whale carcass,
 * the Highway Division truck, the dynamite crates, and the parking-lot cars.
 * These are not a scene library — every scene composes its own shot from them.
 */

/* --------------------------------------------------------------- ocean + dune */

export type BeachRig = {
  group: THREE.Group;
  update: (t: number) => void;
};

/** The real place: a Pacific beach at night — dark dune ridge, live surf, wet sand. */
export const makeBeach = (opts?: { duneZ?: number; seaZ?: number }): BeachRig => {
  const group = new THREE.Group();
  const duneZ = opts?.duneZ ?? -6;
  const seaZ = opts?.seaZ ?? 14;

  // Wet sand shelf.
  const sand = new THREE.Mesh(
    new THREE.PlaneGeometry(120, 70, 48, 24),
    new THREE.MeshStandardMaterial({
      color: STUDIO.sand,
      roughness: 0.95,
      metalness: 0.05,
    }),
  );
  sand.rotation.x = -Math.PI / 2;
  sand.position.set(0, -0.6, 2);
  const sandPos = sand.geometry.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < sandPos.count; i += 1) {
    const x = sandPos.getX(i);
    const y = sandPos.getY(i);
    sandPos.setZ(i, hash(i * 1.7) * 0.22 + Math.sin(x * 0.14) * 0.5 + Math.cos(y * 0.2 + 2) * 0.35);
  }
  sand.geometry.computeVertexNormals();
  group.add(sand);

  // Dune ridge with beach grass tufts.
  const dune = new THREE.Mesh(
    new THREE.PlaneGeometry(130, 26, 40, 8),
    new THREE.MeshStandardMaterial({
      color: "#101C30",
      roughness: 1,
      metalness: 0,
    }),
  );
  dune.rotation.x = -Math.PI / 2;
  dune.position.set(0, 0.2, duneZ - 8);
  const dunePos = dune.geometry.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < dunePos.count; i += 1) {
    const x = dunePos.getX(i);
    dunePos.setZ(i, Math.max(0, 2.6 - Math.abs(x) * 0.045) + hash(i * 3.3) * 0.6);
  }
  dune.geometry.computeVertexNormals();
  group.add(dune);

  // Live surf: a displaced plane whose vertices roll toward the shore.
  const sea = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 46, 56, 14),
    new THREE.MeshStandardMaterial({
      color: STUDIO.sea,
      roughness: 0.42,
      metalness: 0.28,
      emissive: new THREE.Color(STUDIO.seaLit),
      emissiveIntensity: 0.22,
    }),
  );
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(0, -0.75, seaZ);
  const seaBase = (sea.geometry.getAttribute("position") as THREE.BufferAttribute).clone();
  group.add(sea);

  // Foam line: a pale strip where surf meets sand.
  const foam = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 1.6),
    new THREE.MeshBasicMaterial({
      color: "#7FB6DD",
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  foam.rotation.x = -Math.PI / 2;
  foam.position.set(0, -0.68, seaZ - 21);
  group.add(foam);

  const update = (t: number): void => {
    const pos = sea.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i += 1) {
      const bx = seaBase.getX(i);
      const by = seaBase.getY(i);
      const z =
        Math.sin(bx * 0.24 + t * 1.5) * 0.34 +
        Math.cos(by * 0.36 + t * 1.05) * 0.24 +
        Math.sin((bx + by) * 0.12 - t * 0.8) * 0.3;
      pos.setZ(i, z);
    }
    pos.needsUpdate = true;
    sea.geometry.computeVertexNormals();
    const roll = (Math.sin(t * 0.9) * 0.5 + 0.5) * 3.2;
    foam.position.z = seaZ - 21 - roll;
    (foam.material as THREE.MeshBasicMaterial).opacity = 0.14 + 0.22 * (Math.sin(t * 0.9) * 0.5 + 0.5);
  };
  return { group, update };
};

/* --------------------------------------------------------------- the whale */

export type WhaleRig = {
  group: THREE.Group;
  /** The rotting bulge that pulses with decomposition gas. */
  bulge: THREE.Mesh;
  update: (t: number, gasPulse?: number) => void;
};

/** A 45-foot sperm whale carcass: blunt block head, tapering body, fluke, rotting lumps. */
export const makeWhale = (opts?: { scale?: number; rot?: number }): WhaleRig => {
  const group = new THREE.Group();
  const scale = opts?.scale ?? 1;
  const rot = opts?.rot ?? 0;

  const skin = new THREE.MeshStandardMaterial({
    color: "#31445F",
    roughness: 0.72,
    metalness: 0.08,
    emissive: new THREE.Color("#101B2C"),
    emissiveIntensity: 0.9,
    flatShading: true,
  });

  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 42, 26), skin);
  body.scale.set(4.6 * scale, 1.35 * scale, 1.55 * scale);
  const bodyPos = body.geometry.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < bodyPos.count; i += 1) {
    const x = bodyPos.getX(i);
    const n = hash(i * 2.9) * 0.1 + Math.sin(x * 2.1 + 1) * 0.05;
    bodyPos.setXYZ(
      i,
      x,
      bodyPos.getY(i) * (1 + n),
      bodyPos.getZ(i) * (1 + n * 0.8),
    );
  }
  body.geometry.computeVertexNormals();
  body.position.y = 0.95 * scale;
  group.add(body);

  // The bloated gas bulge — this is the thing that makes dynamite "the plan".
  const bulge = new THREE.Mesh(
    new THREE.SphereGeometry(0.72 * scale, 26, 18),
    new THREE.MeshStandardMaterial({
      color: "#42557A",
      roughness: 0.6,
      metalness: 0.05,
      emissive: new THREE.Color("#1E3050"),
      emissiveIntensity: 1.1,
      flatShading: true,
    }),
  );
  bulge.position.set(0.5 * scale, 1.5 * scale, 0.2 * scale);
  bulge.scale.set(1.5, 0.9, 1.15);
  group.add(bulge);

  // Fluke.
  const flukeMat = skin.clone();
  const fluke = new THREE.Mesh(new THREE.ConeGeometry(0.85 * scale, 1.6 * scale, 5), flukeMat);
  fluke.rotation.z = Math.PI / 2;
  fluke.rotation.y = Math.PI / 2;
  fluke.scale.set(0.24, 1, 1);
  fluke.position.set(-4.9 * scale, 0.7 * scale, 0);
  group.add(fluke);

  // Blunt snout.
  const snout = new THREE.Mesh(new THREE.BoxGeometry(1.7 * scale, 1.5 * scale, 1.9 * scale), flukeMat);
  snout.position.set(4.3 * scale, 1.05 * scale, 0);
  snout.rotation.z = -0.08;
  group.add(snout);

  group.rotation.y = rot;

  const update = (t: number, gasPulse = 1): void => {
    const pulse = 1 + 0.06 * Math.sin(t * 2.6) * gasPulse;
    bulge.scale.set(1.5 * pulse, 0.9 * pulse, 1.15 * pulse);
    body.rotation.z = Math.sin(t * 0.5) * 0.004;
  };
  return { group, bulge, update };
};

/* --------------------------------------------------------------- the truck */

export type TruckRig = {
  group: THREE.Group;
  update: (t: number, rolling?: boolean) => void;
};

/** The Oregon Highway Division dump truck: cab, bed, wheels, headlight beams. */
export const makeTruck = (): TruckRig => {
  const group = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({
    color: "#25405E",
    roughness: 0.55,
    metalness: 0.3,
  });
  const dark = new THREE.MeshStandardMaterial({
    color: "#0C1524",
    roughness: 0.9,
    metalness: 0.1,
  });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.55, 1.7), dark);
  chassis.position.set(0, 0.75, 0);
  group.add(chassis);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 1.8), paint);
  cab.position.set(1.5, 1.8, 0);
  group.add(cab);

  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.2, 1.9), paint);
  bed.position.set(-0.8, 2.0, 0);
  group.add(bed);

  const load = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.7, 1.7),
    new THREE.MeshStandardMaterial({
      color: "#3A2C18",
      roughness: 1,
      emissive: new THREE.Color("#241A0C"),
      emissiveIntensity: 0.8,
      flatShading: true,
    }),
  );
  load.position.set(-0.8, 2.9, 0);
  group.add(load);

  const wheels: THREE.Mesh[] = [];
  [[2.1, 0.9], [2.1, -0.9], [-1.5, 0.9], [-1.5, -0.9]].forEach(([x, z]) => {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 14), dark);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(x, 0.55, z);
    group.add(wheel);
    wheels.push(wheel);
  });

  const headlight = new THREE.PointLight(STUDIO.amber, 3.2, 14, 1.6);
  headlight.position.set(2.4, 1.4, 0);
  group.add(headlight);
  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(1.5, 7, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: STUDIO.amber,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  beam.rotation.z = Math.PI / 2;
  beam.rotation.y = Math.PI / 2;
  beam.position.set(5.6, 1.2, 0);
  group.add(beam);

  const update = (t: number, rolling = false): void => {
    wheels.forEach((wheel) => {
      wheel.rotation.y = rolling ? -t * 2.4 : 0;
    });
    chassis.position.y = 0.75 + (rolling ? Math.sin(t * 9) * 0.035 : 0);
    cab.position.y = 1.8 + (rolling ? Math.sin(t * 9 + 0.6) * 0.04 : 0);
    beam.rotation.z = Math.PI / 2 + Math.sin(t * 1.2) * 0.02;
  };
  return { group, update };
};

/* --------------------------------------------------------------- crates + sticks */

export type CrateRig = {
  group: THREE.Group;
  cases: THREE.Mesh[];
};

/** One case of dynamite — the 20-case half-ton stack is built from these. */
export const makeCrate = (glow?: string): THREE.Mesh => {
  const crate = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.62, 0.66),
    new THREE.MeshStandardMaterial({
      color: glow ?? "#4A3418",
      roughness: 0.85,
      metalness: 0.06,
      emissive: new THREE.Color("#2A1C08"),
      emissiveIntensity: 0.9,
      flatShading: true,
    }),
  );
  return crate;
};

/** A single dynamite stick, the veteran's "20 sticks would do" argument. */
export const makeStick = (glow?: string): THREE.Group => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.8, 10),
    new THREE.MeshStandardMaterial({
      color: glow ?? "#7A5A22",
      roughness: 0.7,
      metalness: 0.1,
      emissive: new THREE.Color("#3A2A0C"),
      emissiveIntensity: 0.9,
      flatShading: true,
    }),
  );
  g.add(body);
  const bandMat = new THREE.MeshStandardMaterial({
    color: "#B8935A",
    roughness: 0.6,
    metalness: 0.4,
  });
  [0.22, -0.22].forEach((y) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.018, 6, 14), bandMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = y;
    g.add(band);
  });
  return g;
};

/* --------------------------------------------------------------- cars */

export type CarRig = {
  group: THREE.Group;
  roof: THREE.Mesh;
  update: (t: number, crushAt?: number) => void;
};

/** A parked sedan: body, cabin, roof that can be crushed by falling blubber. */
export const makeCar = (color = "#20406A"): CarRig => {
  const group = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.42,
    metalness: 0.42,
  });
  const glass = new THREE.MeshStandardMaterial({
    color: "#0A1626",
    roughness: 0.2,
    metalness: 0.6,
    emissive: new THREE.Color("#12283F"),
    emissiveIntensity: 0.6,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.85, 1.6), paint);
  body.position.y = 0.72;
  group.add(body);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.72, 1.45), glass);
  cabin.position.set(-0.15, 1.45, 0);
  group.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.12, 1.5), paint);
  roof.position.set(-0.15, 1.85, 0);
  group.add(roof);

  [[1.2, 0.85], [1.2, -0.85], [-1.2, 0.85], [-1.2, -0.85]].forEach(([x, z]) => {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.26, 12),
      new THREE.MeshStandardMaterial({ color: "#060B14", roughness: 1 }),
    );
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(x, 0.34, z);
    group.add(wheel);
  });

  const update = (t: number, crushAt?: number): void => {
    if (crushAt !== undefined && t >= crushAt) {
      const k = clampLocal(t - crushAt);
      roof.scale.y = 1 - 0.85 * k;
      roof.position.y = 1.85 - 0.45 * k;
      cabin.scale.y = 1 - 0.35 * k;
      body.position.y = 0.72 - 0.08 * k;
    }
  };
  return { group, roof, update };
};

const clampLocal = (v: number): number => Math.min(1, Math.max(0, v / 0.25));

/* --------------------------------------------------------------- figures */

/** A worker silhouette: simple tapered body + head, arms that swing when given a phase. */
export const makeWorker = (accent: string): THREE.Group => {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: "#101B2E",
    roughness: 0.9,
    metalness: 0.05,
    emissive: new THREE.Color(accent),
    emissiveIntensity: 0.12,
    flatShading: true,
  });
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.95, 8), mat);
  torso.position.y = 0.95;
  g.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mat);
  head.position.y = 1.58;
  g.add(head);
  const legs = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.5, 0.24), mat);
  legs.position.y = 0.25;
  g.add(legs);
  return g;
};

/** A gull: two flat wing planes that flap. */
export const makeGull = (color = "#5E7396"): THREE.Group => {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
  const wingL = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.16), mat);
  wingL.position.x = 0.26;
  const wingR = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.16), mat);
  wingR.position.x = -0.26;
  g.add(wingL, wingR);
  (g as THREE.Group & { wings?: [THREE.Mesh, THREE.Mesh] }).wings = [wingL, wingR];
  return g;
};
