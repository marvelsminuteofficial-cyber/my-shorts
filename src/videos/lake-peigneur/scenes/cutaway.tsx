import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { STUDIO } from "../palette";
import { clamp01, hash, makeHaloTexture } from "../textures";

/**
 * ISO CUTAWAY — a doll-house building with three floors cut open, warm rooms,
 * tiny people walking, a clock chip running, and a sky that turns from night
 * blue to morning amber. Orthographic isometric camera with a slow iso pan.
 */

const FLOORS = 3;
const FH = 1.2;
const FW = 3.4;
const FD = 3.4;

const standard = (
  color: string,
  options: Partial<THREE.MeshStandardMaterialParameters> = {},
): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.05, ...options });

const edgeLines = (geometry: THREE.BufferGeometry, color: string, opacity = 0.3): THREE.LineSegments =>
  new THREE.LineSegments(
    new THREE.EdgesGeometry(geometry),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity }),
  );

const box = (
  w: number,
  h: number,
  d: number,
  color: string,
  edgeColor?: string,
  options: Partial<THREE.MeshStandardMaterialParameters> = {},
): THREE.Mesh => {
  const geometry = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geometry, standard(color, options));
  if (edgeColor) mesh.add(edgeLines(geometry, edgeColor, 0.3));
  return mesh;
};

type PersonRig = { group: THREE.Group; baseX: number; z: number; phase: number; speed: number };
type RoomLight = { light: THREE.PointLight; floor: number };

type CutawayBuild = {
  root: THREE.Group;
  people: PersonRig[];
  clockMinute: THREE.Group;
  clockHour: THREE.Group;
  antennaTip: THREE.Mesh;
  roomLights: RoomLight[];
  stars: THREE.Points;
  keyLight: THREE.DirectionalLight;
  ambient: THREE.AmbientLight;
  sky: THREE.Color;
};

const wallColors = ["#6B4A2C", "#5A3E24", "#7A5230"];

const addPerson = (
  parent: THREE.Group,
  people: PersonRig[],
  x: number,
  y: number,
  z: number,
  color: string,
  phase: number,
): void => {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.16, 4, 8), standard(color));
  body.position.y = 0.14;
  group.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), standard("#D9A066"));
  head.position.y = 0.3;
  group.add(head);
  group.position.set(x, y, z);
  parent.add(group);
  people.push({ group, baseX: x, z, phase, speed: 0.55 + hash(x * 7 + z * 13) * 0.5 });
};

const buildCutaway = (): CutawayBuild => {
  const root = new THREE.Group();
  const people: PersonRig[] = [];
  const roomLights: RoomLight[] = [];

  /* ---- plinth + ground grid ----------------------------------------------- */
  const plinth = box(5.6, 0.16, 5.6, "#0B1424", STUDIO.cyan);
  plinth.position.y = -0.08;
  root.add(plinth);
  const grid = new THREE.GridHelper(14, 14, STUDIO.cyanDim, "#122033");
  grid.position.y = 0.01;
  const gridMaterial = grid.material as THREE.Material;
  gridMaterial.transparent = true;
  gridMaterial.opacity = 0.32;
  root.add(grid);

  /* ---- doll-house floors --------------------------------------------------- */
  for (let floor = 0; floor < FLOORS; floor += 1) {
    const base = floor * FH;
    const slab = box(FW + 0.14, 0.1, FD + 0.14, "#22314A", STUDIO.cyan);
    slab.position.y = base + 0.05;
    root.add(slab);

    const backWall = box(FW, FH, 0.1, wallColors[floor], STUDIO.amber);
    backWall.position.set(0, base + FH / 2, -FD / 2);
    root.add(backWall);

    const leftWall = box(0.1, FH, FD, wallColors[floor], STUDIO.amber);
    leftWall.position.set(-FW / 2, base + FH / 2, 0);
    root.add(leftWall);

    const floorSurface = box(FW - 0.2, 0.04, FD - 0.2, "#2A3A52");
    floorSurface.position.set(0, base + 0.12, 0);
    root.add(floorSurface);

    // ceiling strip light
    const strip = box(0.52, 0.035, 0.16, "#3A2A18", undefined, {
      emissive: STUDIO.amber,
      emissiveIntensity: 1.1,
    });
    strip.position.set(0.5, base + FH - 0.09, 0.7);
    root.add(strip);
    const lamp = new THREE.PointLight(0xffb066, 7, 3.2);
    lamp.position.set(0.4, base + FH - 0.25, 0.4);
    root.add(lamp);
    roomLights.push({ light: lamp, floor });
  }

  /* ---- furniture ----------------------------------------------------------- */
  // floor 0: living room
  const sofa = box(1.0, 0.32, 0.42, "#7F2D2D", STUDIO.coral);
  sofa.position.set(-0.7, 0.3, -0.95);
  root.add(sofa);
  const sofaBack = box(1.0, 0.34, 0.12, "#5E2020");
  sofaBack.position.set(-0.7, 0.48, -1.14);
  root.add(sofaBack);
  const table = box(0.56, 0.06, 0.5, "#3B2A18");
  table.position.set(0.55, 0.34, -0.35);
  root.add(table);
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), standard("#1E3A5F", { roughness: 1 }));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.145, 0.15);
  root.add(rug);

  // floor 1: bedroom / study
  const bed = box(1.1, 0.26, 0.7, "#1E3A5F", STUDIO.cyan);
  bed.position.set(0.62, 1.2 + 0.28, -0.85);
  root.add(bed);
  const pillow = box(0.4, 0.12, 0.26, "#CFE8FF");
  pillow.position.set(0.35, 1.2 + 0.44, -0.85);
  root.add(pillow);
  const desk = box(0.8, 0.06, 0.42, "#3B2A18");
  desk.position.set(-0.8, 1.2 + 0.42, -0.75);
  root.add(desk);
  const monitor = box(0.34, 0.24, 0.03, "#0B1424", STUDIO.cyan, {
    emissive: STUDIO.cyan,
    emissiveIntensity: 0.7,
  });
  monitor.position.set(-0.8, 1.2 + 0.6, -0.86);
  root.add(monitor);

  // floor 2: kitchen
  const counter = box(1.2, 0.5, 0.44, "#3E2C1C", STUDIO.amber);
  counter.position.set(-0.55, 2.4 + 0.37, -0.95);
  root.add(counter);
  const fridge = box(0.5, 0.92, 0.5, "#22314A", STUDIO.cyan);
  fridge.position.set(0.9, 2.4 + 0.58, -0.95);
  root.add(fridge);
  const plantPot = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.14, 8), standard("#7C4A2A"));
  plantPot.position.set(1.2, 2.4 + 0.19, 0.2);
  root.add(plantPot);
  const plant = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), standard("#1F5A3D"));
  plant.position.set(1.2, 2.4 + 0.38, 0.2);
  root.add(plant);

  /* ---- tiny people --------------------------------------------------------- */
  addPerson(root, people, -0.2, 0.14, 0.35, STUDIO.amber, 0.2);
  addPerson(root, people, 0.9, 0.14, 0.55, STUDIO.cyan, 1.4);
  addPerson(root, people, -1.0, 1.34, 0.2, STUDIO.cyan, 2.1);
  addPerson(root, people, 0.5, 1.34, -0.4, STUDIO.amber, 3.3);
  addPerson(root, people, -0.9, 2.54, 0.5, STUDIO.coral, 0.8);
  addPerson(root, people, 0.6, 2.54, 0.15, STUDIO.cyan, 2.7);

  /* ---- roof ---------------------------------------------------------------- */
  const roof = box(FW + 0.24, 0.12, FD + 0.24, "#22314A", STUDIO.cyan);
  roof.position.y = FLOORS * FH + 0.06;
  root.add(roof);
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.5, 12), standard("#1E3A5F"));
  tank.position.set(0.85, FLOORS * FH + 0.37, -0.75);
  root.add(tank);
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.9, 6), standard("#7C8DA6"));
  antenna.position.set(-1.15, FLOORS * FH + 0.57, -1.1);
  root.add(antenna);
  const antennaTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 10, 10),
    new THREE.MeshBasicMaterial({ color: STUDIO.coral }),
  );
  antennaTip.position.set(-1.15, FLOORS * FH + 1.04, -1.1);
  root.add(antennaTip);

  /* ---- clock chip on the top-floor back wall -------------------------------- */
  const clockZ = -FD / 2 + 0.075;
  const clockY = 2 * FH + 0.6;
  const clockPanel = box(0.86, 0.86, 0.06, "#08111F", STUDIO.cyan, {
    emissive: STUDIO.cyan,
    emissiveIntensity: 0.25,
  });
  clockPanel.position.set(0, clockY, clockZ);
  root.add(clockPanel);
  const clockRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.018, 8, 40),
    new THREE.MeshBasicMaterial({ color: STUDIO.cyan }),
  );
  clockRing.position.set(0, clockY, clockZ + 0.045);
  root.add(clockRing);
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    const tick = box(0.014, i % 3 === 0 ? 0.07 : 0.04, 0.012, "#BFE9FF");
    tick.position.set(Math.cos(angle) * 0.27, clockY + Math.sin(angle) * 0.27, clockZ + 0.05);
    tick.rotation.z = angle;
    root.add(tick);
  }
  const clockMinute = new THREE.Group();
  const minuteHand = box(0.022, 0.24, 0.014, "#F8FAFC");
  minuteHand.position.y = 0.1;
  clockMinute.add(minuteHand);
  clockMinute.position.set(0, clockY, clockZ + 0.06);
  root.add(clockMinute);
  const clockHour = new THREE.Group();
  const hourHand = box(0.028, 0.15, 0.014, STUDIO.amber);
  hourHand.position.y = 0.06;
  clockHour.add(hourHand);
  clockHour.position.set(0, clockY, clockZ + 0.065);
  root.add(clockHour);
  const clockGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeHaloTexture(),
      color: STUDIO.cyan,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  clockGlow.scale.setScalar(1.4);
  clockGlow.position.set(0, clockY, clockZ + 0.1);
  root.add(clockGlow);

  /* ---- stars + sky ---------------------------------------------------------- */
  const starPositions = new Float32Array(520 * 3);
  for (let i = 0; i < 520; i += 1) {
    const theta = hash(i + 1) * Math.PI * 2;
    const phi = Math.acos(2 * hash(i + 71) - 1);
    const radius = 17 + hash(i + 131) * 6;
    starPositions.set(
      [
        Math.sin(phi) * Math.cos(theta) * radius,
        Math.abs(Math.cos(phi)) * radius,
        Math.sin(phi) * Math.sin(theta) * radius,
      ],
      i * 3,
    );
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({
      color: "#CFE8FF",
      size: 0.08,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  root.add(stars);

  /* ---- light ---------------------------------------------------------------- */
  const ambient = new THREE.AmbientLight(0x40527a, 1.8);
  root.add(ambient);
  const keyLight = new THREE.DirectionalLight(0x8fb6ff, 2.2);
  keyLight.position.set(6, 9, 6);
  root.add(keyLight);

  return {
    root,
    people,
    clockMinute,
    clockHour,
    antennaTip,
    roomLights,
    stars,
    keyLight,
    ambient,
    sky: new THREE.Color(STUDIO.bg),
  };
};

const NIGHT = new THREE.Color(STUDIO.bg);
const DAWN = new THREE.Color("#3A2412");
const COOL = new THREE.Color("#8FB6FF");
const WARM = new THREE.Color("#FFC98A");

const updateCutaway = (
  build: CutawayBuild,
  local: number,
  duration: number,
  camera: THREE.OrthographicCamera,
  scene: THREE.Scene,
): void => {
  const s = local / 30;
  const progress = clamp01(local / Math.max(1, duration));
  const morning = clamp01((progress - 0.28) / 0.6);

  build.sky.copy(NIGHT).lerp(DAWN, morning);
  scene.background = build.sky;

  (build.stars.material as THREE.PointsMaterial).opacity = 0.75 * (1 - morning * 0.9);
  build.stars.rotation.y = s * 0.006;
  build.keyLight.intensity = 1.0 + morning * 1.5;
  build.keyLight.color.copy(COOL).lerp(WARM, morning);
  build.ambient.intensity = 1.8 + morning * 0.8;

  build.roomLights.forEach(({ light, floor }) => {
    const on = clamp01((morning - floor * 0.18) * 3);
    light.intensity = 4 + on * 7 + Math.sin(s * 1.3 + floor * 1.7) * 1.2;
  });

  build.people.forEach((person) => {
    const walk = Math.sin(s * person.speed + person.phase);
    person.group.position.x = person.baseX + walk * 0.34;
    person.group.position.z = person.z + Math.cos(s * person.speed * 0.7 + person.phase) * 0.1;
    person.group.rotation.y = walk > 0 ? Math.PI / 2 : -Math.PI / 2;
  });

  build.clockMinute.rotation.z = -s * 1.4;
  build.clockHour.rotation.z = -s * 0.12;
  const blink = 0.5 + 0.5 * Math.sin(s * 4.2);
  (build.antennaTip.material as THREE.MeshBasicMaterial).color.setRGB(0.94, 0.27 + blink * 0.2, 0.27);

  const angle = -Math.PI / 4 + Math.sin(s * 0.3) * 0.1;
  const radius = 11;
  camera.position.set(
    Math.cos(angle) * radius,
    8.6 + Math.sin(s * 0.4) * 0.35,
    Math.sin(angle) * radius,
  );
  camera.zoom = 198 + 14 * Math.sin(s * 0.42);
  camera.updateProjectionMatrix();
  camera.lookAt(0, 1.9, 0);
};

const CutawayInner: React.FC<{ local: number; duration: number }> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  const build = useMemo(() => buildCutaway(), []);
  updateCutaway(build, local, duration, camera as THREE.OrthographicCamera, scene);
  return <primitive object={build.root} dispose={null} />;
};

export type CutawaySceneProps = { local: number; duration: number };

export const CutawayScene: React.FC<CutawaySceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    orthographic
    camera={{ zoom: 200, position: [7.8, 8.6, 7.8], near: 0.1, far: 120 }}
    gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
  >
    <CutawayInner {...props} />
  </ThreeCanvas>
);
