import * as THREE from "three";
import { ATMO } from "./palette";
import { clamp01, hash, makeDotTexture, makeHaloTexture } from "./textures";

/**
 * Shared rig for the Chicago flood episode: bright three-point lighting matched to
 * the April-morning river atmosphere, fog, camera poses with decaying impact shake,
 * and looping deterministic particle systems. Every scene builds its own geometry:
 * this file holds only the light key, the lens and the weather.
 */

/* --------------------------------------------------------------- lighting */

export type EpisodeLights = {
  group: THREE.Group;
  /** The one alarm light: coral, reserved for the breach. */
  alarm: THREE.PointLight;
  hemisphere: THREE.HemisphereLight;
  key: THREE.DirectionalLight;
  rim: THREE.DirectionalLight;
  fill: THREE.DirectionalLight;
};

/**
 * Bright Blender-style key: hemisphere 1.4 (>=1.2), key 2.8 (>=2.5), coloured rim,
 * soft fill. The sky colour feeds the hemisphere so every scene reads as one world.
 */
export const makeEpisodeLights = (opts: {
  sky: string;
  ground: string;
  keyIntensity?: number;
  rimColor?: string;
  keyAngle?: number;
}): EpisodeLights => {
  const group = new THREE.Group();
  const keyIntensity = opts.keyIntensity ?? 2.8;

  const hemisphere = new THREE.HemisphereLight(opts.sky, opts.ground, 1.4);
  group.add(hemisphere);

  const key = new THREE.DirectionalLight("#FFF3DC", keyIntensity);
  const angle = opts.keyAngle ?? 0.7;
  key.position.set(Math.sin(angle) * 12, 9 + Math.cos(angle) * 4, Math.cos(angle) * 10);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 60;
  key.shadow.camera.left = -20;
  key.shadow.camera.right = 20;
  key.shadow.camera.top = 20;
  key.shadow.camera.bottom = -20;
  key.shadow.bias = -0.0006;
  group.add(key);

  const rim = new THREE.DirectionalLight(opts.rimColor ?? ATMO.cyan, 1.4);
  rim.position.set(-9, 6, -12);
  group.add(rim);

  const fill = new THREE.DirectionalLight("#DCEEF8", 0.75);
  fill.position.set(-6, 3, 9);
  group.add(fill);

  const alarm = new THREE.PointLight(ATMO.coral, 0, 40, 1.4);
  alarm.position.set(0, 3, 2);
  group.add(alarm);

  return { group, alarm, hemisphere, key, rim, fill };
};

export const applyFog = (scene: THREE.Scene, color: string, near: number, far: number): THREE.Fog => {
  const fog = new THREE.Fog(color, near, far);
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

export const poseCamera = (
  camera: THREE.PerspectiveCamera,
  pose: CamPose,
  shakeXY: [number, number] = [0, 0],
): void => {
  camera.position.set(pose.position.x + shakeXY[0], pose.position.y + shakeXY[1], pose.position.z);
  camera.lookAt(pose.lookAt);
  if (pose.fov !== undefined && Math.abs(camera.fov - pose.fov) > 0.0001) {
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
  }
};

/* --------------------------------------------------------------- particles */

export type SprayOpts = {
  count: number;
  origin: [number, number, number];
  velocity: [number, number, number];
  gravity?: number;
  size?: number;
  color?: string;
  opacity?: number;
  life?: number;
  seed?: number;
};

/** A looping deterministic spray: silt, motes, dust, river spray. */
export const makeSpray = (opts: SprayOpts) => {
  const count = opts.count;
  const life = opts.life ?? 2.4;
  const gravity = opts.gravity ?? -2.2;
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
    size: opts.size ?? 0.09,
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
  const step = (t: number): void => {
    const arr = geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < count; i += 1) {
      const v = velocities[i];
      const cycle = (t / life + phases[i]) % 1;
      const x = origin.x + v[0] * cycle * life;
      const y = origin.y + v[1] * cycle * life + 0.5 * gravity * cycle * cycle * life * life;
      const z = origin.z + v[2] * cycle * life;
      if (y < origin.y - 12) {
        arr.setXYZ(i, origin.x, origin.y, origin.z);
      } else {
        arr.setXYZ(i, x, y, z);
      }
    }
    arr.needsUpdate = true;
  };
  step(0);
  return { points, material, update: step };
};

/** One-shot burst: brick dust, silt, spray, concrete chips. */
export const makeBurst = (opts: {
  count: number;
  origin: [number, number, number];
  power: number;
  seed?: number;
  color?: string;
  size?: number;
  gravity?: number;
  life?: number;
}) => {
  const count = opts.count;
  const seed = opts.seed ?? 21;
  const life = opts.life ?? 2;
  const gravity = opts.gravity ?? -9.5;
  const positions = new Float32Array(count * 3);
  const dirs: THREE.Vector3[] = [];
  const speeds: number[] = [];
  for (let i = 0; i < count; i += 1) {
    const a = hash(seed + i * 2.13) * Math.PI * 2;
    const up = 0.25 + hash(seed + i * 5.7) * 0.9;
    const out = 0.45 + hash(seed + i * 9.1) * 0.85;
    dirs.push(new THREE.Vector3(Math.cos(a) * out, up, Math.sin(a) * out).normalize());
    speeds.push(opts.power * (0.45 + hash(seed + i * 17.3) * 0.85));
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
    points.visible = dt > 0 && dt < life;
    if (!points.visible) return;
    const arr = geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < count; i += 1) {
      const d = dirs[i];
      const s = speeds[i];
      arr.setXYZ(
        i,
        opts.origin[0] + d.x * s * dt,
        opts.origin[1] + d.y * s * dt + 0.5 * gravity * dt * dt,
        opts.origin[2] + d.z * s * dt,
      );
    }
    arr.needsUpdate = true;
    material.opacity = clamp01(1 - dt / life) * 0.95;
  };
  return { points, material, update };
};

/** A soft additive sprite: sun, lamps, plugs, dawn. */
export const makeGlowSprite = (color: string, scale: number, opacity = 0.9): THREE.Sprite => {
  const material = new THREE.SpriteMaterial({
    map: makeHaloTexture(),
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.setScalar(scale);
  return sprite;
};