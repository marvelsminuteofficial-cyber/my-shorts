import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { STUDIO } from "../palette";
import { clamp01, easeInOutCubic, makeDotTexture, makeRingTexture } from "../textures";

/**
 * GLOBE ARCS — a dot-matrix Earth in a starfield, turning under a slow orbital
 * camera, with amber route arcs that draw themselves between pins. The globe
 * never stops: the dots drift, the arcs grow, the pins pulse, the camera orbits.
 */

export type GlobePin = { label: string; lat: number; lon: number };

const GLOBE_R = 1;

const toVector = (lat: number, lon: number, radius = GLOBE_R): THREE.Vector3 => {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
};

type ArcRig = {
  mesh: THREE.Mesh;
  curve: THREE.QuadraticBezierCurve3;
  comet: THREE.Mesh;
  delay: number;
};

type PinRig = { ring: THREE.Mesh };

type GlobeBuild = {
  root: THREE.Group;
  globe: THREE.Group;
  stars: THREE.Points;
  halo: THREE.Sprite;
  scan: THREE.Mesh;
  arcs: ArcRig[];
  pins: PinRig[];
};

const landAt = (x: number, y: number, z: number): boolean => {
  const broad = Math.sin(x * 3.2 + 1.7) * Math.sin(y * 2.6 + 0.4) * Math.sin(z * 3.9 + 2.2);
  const detail = 0.45 * Math.sin(x * 7.1 - 0.8) * Math.sin(z * 6.3 + 1.1);
  return broad + detail > 0.1;
};

const buildGlobe = (pins: GlobePin[]): GlobeBuild => {
  const root = new THREE.Group();
  const globe = new THREE.Group();
  root.add(globe);

  /* ---- dot-matrix Earth -------------------------------------------------- */
  const dotCount = 2600;
  const positions = new Float32Array(dotCount * 3);
  const colors = new Float32Array(dotCount * 3);
  const ocean = new THREE.Color("#24608A");
  const land = new THREE.Color("#9BE3FF");
  for (let i = 0; i < dotCount; i += 1) {
    const y = 1 - (i / (dotCount - 1)) * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = i * 2.399963229728653;
    const x = Math.cos(theta) * radius;
    const z = Math.sin(theta) * radius;
    positions.set([x * GLOBE_R, y * GLOBE_R, z * GLOBE_R], i * 3);
    const color = landAt(x, y, z) ? land : ocean;
    colors.set([color.r, color.g, color.b], i * 3);
  }
  const dotGeometry = new THREE.BufferGeometry();
  dotGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  dotGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const dotMaterial = new THREE.PointsMaterial({
    size: 0.016,
    map: makeDotTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  globe.add(new THREE.Points(dotGeometry, dotMaterial));

  /* ---- atmosphere + rim glow -------------------------------------------- */
  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(GLOBE_R * 1.045, 48, 32),
    new THREE.MeshBasicMaterial({
      color: "#1E6FA8",
      transparent: true,
      opacity: 0.18,
      side: THREE.BackSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  globe.add(atmosphere);

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeRingTexture(),
      color: STUDIO.cyan,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  halo.scale.setScalar(2.35);
  globe.add(halo);

  /* ---- scanning ring ------------------------------------------------------ */
  const scan = new THREE.Mesh(
    new THREE.TorusGeometry(GLOBE_R * 1.012, 0.003, 6, 120),
    new THREE.MeshBasicMaterial({
      color: STUDIO.cyan,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  scan.rotation.x = Math.PI / 2;
  globe.add(scan);

  /* ---- starfield ---------------------------------------------------------- */
  const starCount = 1400;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i += 1) {
    const theta = i * 2.399963229728653;
    const y = 1 - (i / (starCount - 1)) * 2;
    const radius = 5 + ((i * 37) % 100) / 100 * 6;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    starPositions.set([Math.cos(theta) * ring * radius, y * radius, Math.sin(theta) * ring * radius], i * 3);
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({
      color: "#CFE8FF",
      size: 0.055,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    }),
  );
  root.add(stars);

  /* ---- pins + arcs -------------------------------------------------------- */
  const pinRigs: PinRig[] = [];
  const arcRigs: ArcRig[] = [];
  const pinVectors = pins.map((pin) => toVector(pin.lat, pin.lon));

  pins.forEach((_, index) => {
    const position = pinVectors[index].clone().multiplyScalar(1.012);
    const pin = new THREE.Group();
    pin.position.copy(position);
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 10, 10),
      new THREE.MeshBasicMaterial({ color: STUDIO.amber }),
    );
    pin.add(dot);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.042, 0.005, 6, 26),
      new THREE.MeshBasicMaterial({
        color: STUDIO.amber,
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    ring.lookAt(position.clone().multiplyScalar(2));
    pin.add(ring);
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0025, 0.0025, 0.13, 5),
      new THREE.MeshBasicMaterial({
        color: STUDIO.amber,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    beam.position.copy(position.clone().multiplyScalar(1.05));
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), position.clone().normalize());
    pin.add(beam);
    globe.add(pin);
    pinRigs.push({ ring });
  });

  for (let i = 0; i < pinVectors.length - 1; i += 1) {
    const from = pinVectors[i].clone().multiplyScalar(1.015);
    const to = pinVectors[i + 1].clone().multiplyScalar(1.015);
    const distance = from.distanceTo(to);
    const mid = from.clone().add(to).multiplyScalar(0.5);
    mid.normalize().multiplyScalar(1 + distance * 0.55);
    const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 64, 0.0065, 6, false),
      new THREE.MeshBasicMaterial({
        color: STUDIO.amber,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    globe.add(mesh);
    const comet = new THREE.Mesh(
      new THREE.SphereGeometry(0.014, 8, 8),
      new THREE.MeshBasicMaterial({
        color: "#FFE3A3",
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    globe.add(comet);
    arcRigs.push({ mesh, curve, comet, delay: 14 + i * 14 });
  }

  return { root, globe, stars, halo, scan, arcs: arcRigs, pins: pinRigs };
};

const updateGlobe = (
  build: GlobeBuild,
  local: number,
  duration: number,
  camera: THREE.PerspectiveCamera,
): void => {
  const t = clamp01(local / Math.max(1, duration));
  const s = local / 30;

  build.globe.rotation.y = 0.35 + s * 0.2 + Math.sin(s * 0.7) * 0.035;
  build.globe.rotation.x = -0.14 + Math.sin(s * 0.55) * 0.025;
  build.stars.rotation.y = s * 0.008;
  build.halo.material.opacity = 0.42 + 0.08 * Math.sin(s * 1.4);
  build.scan.rotation.z = Math.sin(s * 0.8) * 0.35;
  (build.scan.material as THREE.MeshBasicMaterial).opacity =
    0.16 + 0.16 * (0.5 + 0.5 * Math.sin(s * 2.2));

  build.arcs.forEach((arc, index) => {
    const progress = clamp01((local - arc.delay) / 46);
    const count = arc.mesh.geometry.index?.count ?? 0;
    arc.mesh.geometry.setDrawRange(0, Math.max(0, Math.floor(count * progress)));
    arc.mesh.visible = progress > 0;
    arc.comet.visible = progress > 0.8;
    if (progress > 0.8) {
      const along = (s * 0.18 + index * 0.37) % 1;
      arc.comet.position.copy(arc.curve.getPointAt(along));
    }
  });

  build.pins.forEach((pin, index) => {
    const phase = (s * 0.55 + index * 0.27) % 1;
    pin.ring.scale.setScalar(1 + phase * 0.85);
    (pin.ring.material as THREE.MeshBasicMaterial).opacity = 0.75 * (1 - phase);
  });

  const angle = -0.6 + s * 0.11 + Math.sin(s * 0.42) * 0.05;
  const radius = 5.7 - 0.5 * easeInOutCubic(t);
  const height = 0.75 + 0.22 * Math.sin(s * 0.5 + 0.4);
  camera.position.set(Math.sin(angle) * radius, height, Math.cos(angle) * radius);
  camera.lookAt(0, 0.02, 0);
};

type InnerProps = { local: number; duration: number; pins: GlobePin[] };

const GlobeInner: React.FC<InnerProps> = ({ local, duration, pins }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  const pinKey = pins.map((pin) => `${pin.label}:${pin.lat}:${pin.lon}`).join("|");
  // Rebuild only when the route changes, never per frame.
  const build = useMemo(() => buildGlobe(pins), [pinKey]);
  const fog = useMemo(() => new THREE.Fog(STUDIO.bg, 7, 30), []);
  scene.fog = fog;
  updateGlobe(build, local, duration, camera as THREE.PerspectiveCamera);
  return <primitive object={build.root} dispose={null} />;
};

export type GlobeSceneProps = {
  local: number;
  duration: number;
  pins: GlobePin[];
};

export const GlobeScene: React.FC<GlobeSceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 42, near: 0.1, far: 60, position: [0, 0.8, 5.7] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <GlobeInner {...props} />
  </ThreeCanvas>
);
