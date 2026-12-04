import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { STUDIO } from "../palette";
import { clamp01, easeInOutCubic, hash, makeHaloTexture } from "../textures";

/**
 * DEEP LAYERS — a cross-section block of ground: topsoil, clay, rock and glowing
 * hot rock, with a tiny house and trees on top. A drill line pushes down while
 * the camera dives with it and the lens tightens. Sparks climb the hole.
 */

const BLOCK = 4;

const standard = (
  color: string,
  options: Partial<THREE.MeshStandardMaterialParameters> = {},
): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.86, metalness: 0.06, ...options });

const edgeLines = (geometry: THREE.BufferGeometry, color: string, opacity = 0.3): THREE.LineSegments =>
  new THREE.LineSegments(
    new THREE.EdgesGeometry(geometry),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity }),
  );

const block = (w: number, h: number, d: number, color: string, edgeColor?: string): THREE.Mesh => {
  const geometry = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geometry, standard(color));
  if (edgeColor) mesh.add(edgeLines(geometry, edgeColor, 0.32));
  return mesh;
};

type LayersBuild = {
  root: THREE.Group;
  drill: THREE.Group;
  shaft: THREE.Mesh;
  bit: THREE.Mesh;
  collar: THREE.Mesh;
  tipHalo: THREE.Sprite;
  hot: THREE.Mesh;
  particles: THREE.Points;
  particleBase: Float32Array;
  stars: THREE.Points;
};

const buildLayers = (): LayersBuild => {
  const root = new THREE.Group();

  /* ---- strata ------------------------------------------------------------- */
  const strata = [
    { top: 0, bottom: -0.5, color: "#4A3520", edge: "#C79A5A" },
    { top: -0.5, bottom: -1.0, color: "#5A3822", edge: "#D07C42" },
    { top: -1.0, bottom: -1.62, color: "#1E3452", edge: STUDIO.cyan },
    { top: -1.62, bottom: -2.35, color: "#4A1512", edge: STUDIO.coral },
  ];

  let hot: THREE.Mesh | null = null;
  strata.forEach((layer) => {
    const height = layer.top - layer.bottom;
    const mesh = block(BLOCK, height, BLOCK, layer.color, layer.edge);
    mesh.position.y = (layer.top + layer.bottom) / 2;
    root.add(mesh);
    if (layer.bottom < -1.6) {
      (mesh.material as THREE.MeshStandardMaterial).emissive = new THREE.Color(STUDIO.coral);
      (mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.55;
      hot = mesh;
    }
  });

  /* ---- grass cap ---------------------------------------------------------- */
  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(BLOCK, BLOCK),
    standard("#23402E", { roughness: 1 }),
  );
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = 0.004;
  root.add(grass);
  const grassEdge = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.PlaneGeometry(BLOCK, BLOCK)),
    new THREE.LineBasicMaterial({ color: "#4ADE80", transparent: true, opacity: 0.28 }),
  );
  grassEdge.rotation.x = -Math.PI / 2;
  grassEdge.position.y = 0.006;
  root.add(grassEdge);

  /* ---- tiny house + trees -------------------------------------------------- */
  const house = new THREE.Group();
  const walls = block(0.78, 0.52, 0.66, "#22334C", STUDIO.cyan);
  walls.position.y = 0.26;
  house.add(walls);
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(0.62, 0.4, 4),
    standard("#B45309", { roughness: 0.7 }),
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 0.72;
  house.add(roof);
  const windowPane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.2, 0.2),
    new THREE.MeshBasicMaterial({ color: STUDIO.amber }),
  );
  windowPane.position.set(0, 0.3, 0.336);
  house.add(windowPane);
  house.position.set(0.85, 0, -0.7);
  root.add(house);

  const treeAt = (x: number, z: number, scale: number) => {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.3, 6), standard("#4A3320"));
    trunk.position.y = 0.15;
    tree.add(trunk);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.62, 7), standard("#1F5A3D"));
    crown.position.y = 0.58;
    tree.add(crown);
    tree.position.set(x, 0, z);
    tree.scale.setScalar(scale);
    root.add(tree);
  };
  treeAt(-1.35, 0.9, 1.05);
  treeAt(-0.9, 1.25, 0.75);
  treeAt(1.35, 0.85, 0.9);

  /* ---- drill --------------------------------------------------------------- */
  const drill = new THREE.Group();
  root.add(drill);
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 1, 10),
    standard("#BFE9FF", { emissive: STUDIO.cyan, emissiveIntensity: 0.8, roughness: 0.4 }),
  );
  drill.add(shaft);
  const bit = new THREE.Mesh(
    new THREE.ConeGeometry(0.085, 0.26, 10),
    standard("#E6F6FF", { emissive: STUDIO.cyan, emissiveIntensity: 1.4, roughness: 0.3 }),
  );
  bit.rotation.x = Math.PI;
  drill.add(bit);
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.058, 0.012, 6, 20),
    new THREE.MeshBasicMaterial({ color: STUDIO.cyan }),
  );
  collar.rotation.x = Math.PI / 2;
  drill.add(collar);
  const tipHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeHaloTexture(),
      color: STUDIO.cyan,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  tipHalo.scale.setScalar(0.7);
  drill.add(tipHalo);

  /* ---- hot-rock glow ------------------------------------------------------- */
  const hotGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeHaloTexture(),
      color: STUDIO.coral,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  hotGlow.scale.setScalar(3.4);
  hotGlow.position.set(0, -2.1, 0);
  root.add(hotGlow);

  /* ---- measurement ruler --------------------------------------------------- */
  const tickPoints: number[] = [];
  for (let i = 0; i <= 9; i += 1) {
    const y = -i * 0.26;
    const width = i % 4 === 0 ? 0.16 : 0.08;
    tickPoints.push(2.08, y, 2.08, 2.08 + width, y, 2.08);
  }
  const ruler = new THREE.LineSegments(
    new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(tickPoints, 3)),
    new THREE.LineBasicMaterial({ color: STUDIO.cyan, transparent: true, opacity: 0.45 }),
  );
  root.add(ruler);

  /* ---- sparks -------------------------------------------------------------- */
  const sparkCount = 150;
  const sparkPositions = new Float32Array(sparkCount * 3);
  const sparkColors = new Float32Array(sparkCount * 3);
  const amber = new THREE.Color(STUDIO.amber);
  const coral = new THREE.Color(STUDIO.coral);
  for (let i = 0; i < sparkCount; i += 1) {
    const color = i % 3 === 0 ? coral : amber;
    sparkColors.set([color.r, color.g, color.b], i * 3);
  }
  const particleBase = new Float32Array(sparkCount * 4);
  for (let i = 0; i < sparkCount; i += 1) {
    particleBase.set([hash(i + 1), hash(i + 11), hash(i + 21), hash(i + 31)], i * 4);
  }
  const sparkGeometry = new THREE.BufferGeometry();
  sparkGeometry.setAttribute("position", new THREE.BufferAttribute(sparkPositions, 3));
  sparkGeometry.setAttribute("color", new THREE.BufferAttribute(sparkColors, 3));
  const particles = new THREE.Points(
    sparkGeometry,
    new THREE.PointsMaterial({
      size: 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    }),
  );
  root.add(particles);

  /* ---- stars --------------------------------------------------------------- */
  const starPositions = new Float32Array(420 * 3);
  for (let i = 0; i < 420; i += 1) {
    starPositions.set(
      [(hash(i + 41) - 0.5) * 26, 2 + hash(i + 51) * 14, (hash(i + 61) - 0.5) * 26],
      i * 3,
    );
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({
      color: "#CFE8FF",
      size: 0.05,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  root.add(stars);

  /* ---- light --------------------------------------------------------------- */
  root.add(new THREE.AmbientLight(0x35486a, 2.0));
  const key = new THREE.DirectionalLight(0xffb066, 3.0);
  key.position.set(5, 8, 6);
  root.add(key);
  const cyanFill = new THREE.PointLight(0x38bdf8, 24, 9);
  cyanFill.position.set(1.6, 2.6, 3.2);
  root.add(cyanFill);
  const lavaLight = new THREE.PointLight(0xef4444, 30, 7);
  lavaLight.position.set(0, -2.1, 0);
  root.add(lavaLight);

  return {
    root,
    drill,
    shaft,
    bit,
    collar,
    tipHalo,
    hot: hot ?? block(BLOCK, 0.1, BLOCK, STUDIO.coral),
    particles,
    particleBase,
    stars,
  };
};

const updateLayers = (
  build: LayersBuild,
  local: number,
  duration: number,
  camera: THREE.PerspectiveCamera,
): void => {
  const s = local / 30;
  const progress = easeInOutCubic(clamp01((local - 10) / Math.max(1, duration - 24)));
  const tipY = 0.32 - progress * 2.32;

  const height = 2.6 - tipY;
  build.shaft.scale.y = height;
  build.shaft.position.y = tipY + height / 2;
  build.bit.position.y = tipY - 0.12;
  build.collar.position.y = tipY + 0.22;
  build.tipHalo.position.y = tipY - 0.03;
  build.drill.rotation.y = s * 1.5;

  (build.hot.material as THREE.MeshStandardMaterial).emissiveIntensity =
    0.5 + 0.28 * (0.5 + 0.5 * Math.sin(s * 1.8));
  build.stars.rotation.y = s * 0.01;

  const positions = build.particles.geometry.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < build.particleBase.length / 4; i += 1) {
    const angle = build.particleBase[i * 4] * Math.PI * 2;
    const radius = 0.08 + build.particleBase[i * 4 + 1] * 0.3;
    const speed = 0.35 + build.particleBase[i * 4 + 2] * 0.75;
    const offset = build.particleBase[i * 4 + 3];
    const life = (s * speed * 0.32 + offset) % 1;
    positions.setXYZ(
      i,
      Math.cos(angle + s * 0.45) * radius * (1 - life * 0.35),
      tipY + 0.02 + life * 0.95,
      Math.sin(angle + s * 0.45) * radius * (1 - life * 0.35),
    );
  }
  positions.needsUpdate = true;

  const camX = 4.0 - progress * 1.55;
  const camY = 2.7 - progress * 2.35;
  const camZ = 5.0 - progress * 1.35;
  camera.position.set(camX + Math.sin(s * 0.6) * 0.08, camY, camZ);
  camera.fov = 46 - 14 * progress;
  camera.updateProjectionMatrix();
  camera.lookAt(0, 0.25 - progress * 2.0, 0);
};

const LayersInner: React.FC<{ local: number; duration: number }> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  const build = useMemo(() => buildLayers(), []);
  const fog = useMemo(() => new THREE.Fog(STUDIO.bg, 6, 17), []);
  scene.fog = fog;
  updateLayers(build, local, duration, camera as THREE.PerspectiveCamera);
  return <primitive object={build.root} dispose={null} />;
};

export type LayersSceneProps = { local: number; duration: number };

export const LayersScene: React.FC<LayersSceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 46, near: 0.1, far: 60, position: [4, 2.7, 5] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <LayersInner {...props} />
  </ThreeCanvas>
);
