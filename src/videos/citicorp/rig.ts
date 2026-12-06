import * as THREE from "three";
import { STUDIO } from "./palette";
import { clamp01, hash, makeDotTexture } from "./textures";

/**
 * Shared studio rig for the Citicorp episode: lighting, fog, camera math, impact
 * shake, and the looping deterministic particle system. Every scene builds its own
 * geometry; only the plumbing is shared.
 */

/* --------------------------------------------------------------- lighting */

export type StudioLights = {
  group: THREE.Group;
  flash: THREE.PointLight;
};

/** Rim lighting law: strong cyan back light + amber kicker + low fill, so silhouettes read on #070B14. */
export const makeStudioLights = (): StudioLights => {
  const group = new THREE.Group();

  const rim = new THREE.DirectionalLight("#7DD3FC", 2.1);
  rim.position.set(-7, 9, -10);
  group.add(rim);

  const kicker = new THREE.DirectionalLight(STUDIO.amber, 0.8);
  kicker.position.set(9, 5, 6);
  group.add(kicker);

  const fill = new THREE.HemisphereLight("#16243D", "#04070D", 0.75);
  group.add(fill);

  // The one alarm light: coral, reserved for failure beats, usually intensity 0.
  const flash = new THREE.PointLight(STUDIO.coral, 0, 60, 1.6);
  flash.position.set(0, 4, 3);
  group.add(flash);

  return { group, flash };
};

export const applyFog = (scene: THREE.Scene, near = 10, far = 46): THREE.Fog => {
  const fog = new THREE.Fog(STUDIO.bg, near, far);
  scene.fog = fog;
  return fog;
};

/* --------------------------------------------------------------- camera */

export type CamPose = {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  fov?: number;
};

/** Decaying impact shake: amp falls to zero over ~14 frames. */
export const shake = (local: number, start: number, amp: number): [number, number] => {
  const t = local - start;
  if (t < 0) return [0, 0];
  const decay = Math.max(0, 1 - t / 14);
  const a = amp * decay * decay;
  return [Math.sin(t * 90) * a, Math.cos(t * 77) * a];
};

/** Apply a pose + shake to the camera. */
export const poseCamera = (
  camera: THREE.PerspectiveCamera,
  pose: CamPose,
  shakeXY: [number, number] = [0, 0],
): void => {
  camera.position.set(
    pose.position.x + shakeXY[0],
    pose.position.y + shakeXY[1],
    pose.position.z,
  );
  camera.lookAt(pose.lookAt);
  if (pose.fov !== undefined) {
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
  }
};

/* --------------------------------------------------------------- particles */

export type ParticleRig = {
  points: THREE.Points;
  material: THREE.PointsMaterial;
  update: (t: number, dt: number) => void;
  setOrigin: (x: number, y: number, z: number) => void;
};

type SprayOpts = {
  count: number;
  origin: [number, number, number];
  spread: [number, number, number];
  velocity: [number, number, number];
  gravity?: number;
  size?: number;
  color?: string;
  opacity?: number;
  life?: number;
  seed?: number;
};

/**
 * A looping deterministic spray: dust, motes, rain, sparks or smoke.
 * Particles follow a seeded ballistic cycle and respawn, so the system never
 * dies and never renders differently between renders.
 */
export const makeSpray = (opts: SprayOpts): ParticleRig => {
  const count = opts.count;
  const life = opts.life ?? 2.4;
  const gravity = opts.gravity ?? -2.4;
  const seed = opts.seed ?? 7;
  const positions = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const velocities: [number, number, number][] = [];
  for (let i = 0; i < count; i += 1) {
    const h1 = hash(seed + i * 3.1);
    const h2 = hash(seed + i * 7.7);
    const h3 = hash(seed + i * 13.3);
    phases[i] = h1;
    velocities.push([
      (h1 - 0.5) * opts.velocity[0],
      (h2 - 0.35) * opts.velocity[1],
      (h3 - 0.5) * opts.velocity[2],
    ]);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    size: opts.size ?? 0.08,
    map: makeDotTexture(),
    color: opts.color ?? "#9FC8E8",
    transparent: true,
    opacity: opts.opacity ?? 0.5,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;

  const origin = new THREE.Vector3(...opts.origin);
  const step = (t: number, _dt: number): void => {
    const arr = geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < count; i += 1) {
      const v = velocities[i];
      // Normalised life cycle 0..1, staggered by phase.
      const cycle = (t / life + phases[i]) % 1;
      const x = origin.x + (v[0] * cycle * life);
      const y = origin.y + (v[1] * cycle * life) + (0.5 * gravity * cycle * cycle * life * life);
      const z = origin.z + (v[2] * cycle * life);
      if (y < origin.y - opts.spread[1] * 0.25) {
        arr.setXYZ(i, origin.x, origin.y, origin.z);
      } else {
        arr.setXYZ(i, x, y, z);
      }
    }
    arr.needsUpdate = true;
  };
  step(0, 0);
  return {
    points,
    material,
    update: step,
    setOrigin: (x, y, z) => {
      origin.set(x, y, z);
    },
  };
};

/** One-shot spark burst, hidden until `t0`, decaying ballistic streaks. */
export const makeSparkBurst = (opts: {
  count: number;
  origin: [number, number, number];
  power: number;
  seed?: number;
  color?: string;
  size?: number;
}): { points: THREE.Points; update: (t: number, t0: number) => void } => {
  const count = opts.count;
  const seed = opts.seed ?? 21;
  const positions = new Float32Array(count * 3);
  const dirs: THREE.Vector3[] = [];
  const speeds: number[] = [];
  for (let i = 0; i < count; i += 1) {
    const a = hash(seed + i * 2.13) * Math.PI * 2;
    const up = 0.2 + hash(seed + i * 5.7) * 0.9;
    const out = 0.5 + hash(seed + i * 9.1) * 0.8;
    dirs.push(new THREE.Vector3(Math.cos(a) * out, up, Math.sin(a) * out).normalize());
    speeds.push(opts.power * (0.5 + hash(seed + i * 17.3) * 0.8));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    size: opts.size ?? 0.14,
    map: makeDotTexture(),
    color: opts.color ?? "#FFC46B",
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.visible = false;

  const update = (t: number, t0: number): void => {
    const dt = Math.max(0, t - t0);
    points.visible = dt > 0 && dt < 2.2;
    if (!points.visible) return;
    const arr = geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < count; i += 1) {
      const d = dirs[i];
      const s = speeds[i];
      arr.setXYZ(
        i,
        opts.origin[0] + d.x * s * dt,
        opts.origin[1] + d.y * s * dt - 4.5 * dt * dt,
        opts.origin[2] + d.z * s * dt,
      );
    }
    arr.needsUpdate = true;
    material.opacity = clamp01(1 - dt / 2.2) * 0.95;
  };
  return { points, update };
};
