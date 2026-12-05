import * as THREE from "three";
import { STUDIO } from "./palette";
import { clamp01, hash, makeDotTexture } from "./textures";

/**
 * Shared studio rig for the Florence whale episode: lighting, fog, camera math,
 * impact shake, and the two particle systems most beats reuse (sand spray and
 * ballistic debris). Every scene builds its own geometry; only the plumbing is shared.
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
  rim.position.set(-6, 7, -9);
  group.add(rim);

  const kicker = new THREE.DirectionalLight(STUDIO.amber, 0.85);
  kicker.position.set(8, 4, 5);
  group.add(kicker);

  const fill = new THREE.HemisphereLight("#16243D", "#04070D", 0.75);
  group.add(fill);

  // The one alarm light: coral, reserved for failure beats, usually intensity 0.
  const flash = new THREE.PointLight(STUDIO.coral, 0, 60, 1.6);
  flash.position.set(0, 3, 2);
  group.add(flash);

  return { group, flash };
};

export const applyFog = (scene: THREE.Scene, near = 9, far = 42): THREE.Fog => {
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

/** Orbit around a target: angle in radians, radius, height. */
export const orbitPose = (
  target: THREE.Vector3,
  angle: number,
  radius: number,
  height: number,
): CamPose => ({
  position: new THREE.Vector3(
    target.x + Math.sin(angle) * radius,
    height,
    target.z + Math.cos(angle) * radius,
  ),
  lookAt: target,
});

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
  rate?: number;
};

/**
 * A looping deterministic spray: dust, spray, steam, smoke or sparks.
 * Particles rise/fall with gravity and respawn on a seeded phase, so the
 * system never dies and never renders differently between renders.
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
  const step = (t: number, dt: number): void => {
    const arr = geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < count; i += 1) {
      const v = velocities[i];
      // Normalised life cycle 0..1, staggered by phase.
      const cycle = (t / life + phases[i] * (opts.rate ?? 1)) % 1;
      const x = origin.x + v[0] * cycle * life;
      const y = origin.y + v[1] * cycle * life + 0.5 * gravity * cycle * cycle * life * life;
      const z = origin.z + v[2] * cycle * life;
      if (y < origin.y - opts.spread[1] * 0.2) {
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

/* --------------------------------------------------------------- debris */

export type ChunkRig = {
  group: THREE.Group;
  update: (t: number, t0: number, duration: number) => void;
};

type ChunkOpts = {
  count: number;
  origin: [number, number, number];
  power: number;
  size?: number;
  color?: string;
  seed?: number;
  gravity?: number;
};

/**
 * Ballistic debris: the blubber chunks. Hidden before detonation time t0, then
 * each chunk flies a deterministic parabola, spinning, and settles.
 */
export const makeChunks = (opts: ChunkOpts): ChunkRig => {
  const count = opts.count;
  const seed = opts.seed ?? 11;
  const gravity = opts.gravity ?? -14;
  const size = opts.size ?? 0.22;
  const group = new THREE.Group();
  const geometry = new THREE.IcosahedronGeometry(1, 0);
  const material = new THREE.MeshStandardMaterial({
    color: opts.color ?? STUDIO.blubber,
    roughness: 0.85,
    metalness: 0.04,
    emissive: new THREE.Color("#26364E"),
    emissiveIntensity: 0.5,
    flatShading: true,
  });
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.frustumCulled = false;
  group.add(mesh);

  const params: { dir: THREE.Vector3; speed: number; spin: THREE.Vector3; scale: number }[] = [];
  for (let i = 0; i < count; i += 1) {
    const a = hash(seed + i * 2.13) * Math.PI * 2;
    const up = 0.55 + hash(seed + i * 5.7) * 0.75;
    const out = 0.45 + hash(seed + i * 9.1) * 0.85;
    params.push({
      dir: new THREE.Vector3(Math.cos(a) * out, up, Math.sin(a) * out).normalize(),
      speed: opts.power * (0.55 + hash(seed + i * 17.3) * 0.75),
      spin: new THREE.Vector3(hash(seed + i * 23.9) - 0.5, hash(seed + i * 31.7) - 0.5, hash(seed + i * 41.3) - 0.5).multiplyScalar(9),
      scale: size * (0.5 + hash(seed + i * 53.1) * 1.1),
    });
  }

  const dummy = new THREE.Object3D();
  const update = (t: number, t0: number, _duration: number): void => {
    const dt = Math.max(0, t - t0);
    for (let i = 0; i < count; i += 1) {
      const p = params[i];
      const s = p.speed;
      const x = opts.origin[0] + p.dir.x * s * dt;
      const y = opts.origin[1] + p.dir.y * s * dt + 0.5 * gravity * dt * dt;
      const z = opts.origin[2] + p.dir.z * s * dt;
      const settle = Math.max(0.12, y);
      dummy.position.set(x, settle, z);
      dummy.rotation.set(p.spin.x * dt, p.spin.y * dt, p.spin.z * dt);
      dummy.scale.setScalar(clamp01(dt) * p.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.visible = dt > 0;
  };
  update(0, 0, 0);
  return { group, update };
};
