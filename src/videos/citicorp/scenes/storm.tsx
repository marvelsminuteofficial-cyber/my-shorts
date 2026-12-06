import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { STUDIO } from "../palette";
import { applyFog, makeSpray, makeStudioLights, poseCamera, shake } from "../rig";
import { easeInOutCubic, makeRingTexture, span } from "../textures";

/**
 * STORM — the countdown. A plan-view map of the seaboard: coastline trace, the
 * tower pinned at New York, and a rotating hurricane spiral that tracks north
 * from Cape Hatteras toward the city, then hooks east. Rain streaks the whole plate.
 */
const LAND = 34;

export type SceneProps = { local: number; duration: number };

const StormInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => applyFog(scene, 16, 90), [scene]);

  const build = useMemo(() => {
    const group = new THREE.Group();

    // Ocean plate with a faint survey grid.
    const ocean = new THREE.Mesh(
      new THREE.PlaneGeometry(90, 66),
      new THREE.MeshStandardMaterial({ color: new THREE.Color("#081120"), roughness: 0.95 }),
    );
    ocean.rotation.x = -Math.PI / 2;
    group.add(ocean);
    const grid = new THREE.GridHelper(90, 22, "#16283F", "#0E1B2E");
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.5;
    grid.position.y = 0.02;
    group.add(grid);

    // Landmass slab west of the coastline trace (shape y maps to -world z).
    const coast: [number, number][] = [
      [-14, -33], [-11, -24], [-13, -16], [-9, -8], [-11, 0], [-7, 8], [-9, 16],
      [-5, 24], [-7, 33],
    ];
    const landMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#0D1830"),
      roughness: 0.9,
      emissive: new THREE.Color("#12203A"),
      emissiveIntensity: 0.5,
    });
    const coastShape = new THREE.Shape();
    coast.forEach(([x, z], i) => {
      if (i === 0) coastShape.moveTo(x, -z);
      else coastShape.lineTo(x, -z);
    });
    for (let i = coast.length - 1; i >= 0; i -= 1) {
      coastShape.lineTo(coast[i][0] - 60, -coast[i][1]);
    }
    const landGeo = new THREE.ExtrudeGeometry(coastShape, { depth: 0.5, bevelEnabled: false });
    const land = new THREE.Mesh(landGeo, landMat);
    land.rotation.x = -Math.PI / 2;
    land.position.y = 0.12;
    group.add(land);

    // Coastline trace.
    const lineMat = new THREE.LineBasicMaterial({ color: STUDIO.cyan, transparent: true, opacity: 0.8 });
    const lineGeo = new THREE.BufferGeometry().setFromPoints(
      coast.map(([x, z]) => new THREE.Vector3(x, 0.2, z)),
    );
    group.add(new THREE.Line(lineGeo, lineMat));

    // New York: a miniature of the four-legged tower + amber pin ring.
    const city = new THREE.Group();
    const shaft = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 4.2, 1.1),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(STUDIO.steelLift),
        emissive: new THREE.Color("#2C4E78"),
        emissiveIntensity: 0.9,
        roughness: 0.6,
      }),
    );
    shaft.position.y = 2.1;
    city.add(shaft);
    for (const [dx, dz] of [[0, 0.8], [0, -0.8], [0.8, 0], [-0.8, 0]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.2, 0.22), shaft.material);
      leg.position.set(dx, 0.6, dz);
      city.add(leg);
    }
    city.position.set(-11, 0, 9.5);
    group.add(city);

    const ringTex = makeRingTexture();
    const pin = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: ringTex,
        color: STUDIO.amber,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    pin.position.set(-11, 5.2, 9.5);
    pin.scale.setScalar(3.4);
    group.add(pin);

    // The hurricane: three spiral arms of points, rotating as one body.
    const arms = 3;
    const perArm = 90;
    const count = arms * perArm;
    const positions = new Float32Array(count * 3);
    const phases: number[] = [];
    for (let i = 0; i < count; i += 1) {
      phases.push((i % perArm) / perArm);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const spiralMat = new THREE.PointsMaterial({
      size: 0.34,
      color: "#BFD9F2",
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    const spiral = new THREE.Points(geometry, spiralMat);
    spiral.frustumCulled = false;
    group.add(spiral);

    // Eye marker.
    const eye = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: ringTex,
        color: STUDIO.coral,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    eye.scale.setScalar(2.6);
    group.add(eye);

    // Rain streaks over the whole plate.
    const rain = makeSpray({
      count: 220,
      origin: [-18, 9, -12],
      spread: [40, 2, 30],
      velocity: [7.5, -0.5, 2.5],
      gravity: -1.2,
      size: 0.07,
      color: "#7FA6CC",
      opacity: 0.3,
      life: 1.7,
      seed: 71,
    });
    group.add(rain.points);

    const lights = makeStudioLights();
    group.add(lights.group);

    // Storm track: north from Hatteras toward the city, then the eastward hook.
    const track = (p: number): [number, number] => {
      if (p < 0.62) {
        const q = easeInOutCubic(p / 0.62);
        return [-6.4 + (1 - q) * 4.5 + q * 0.0, -18 + q * 25.5];
      }
      const q = easeInOutCubic((p - 0.62) / 0.38);
      return [-6.4 + q * 14, 7.5 + q * 2.5];
    };

    return { group, spiral, spiralMat, eye, rain, pin, track };
  }, []);

  const t = local / 30;

  // The spiral approaches over the beat; after LAND it veers east and fades.
  const approach = Math.min(1, span(local, 4, LAND));
  const veer = span(local, LAND, duration);
  const [ex, ez] = build.track(approach + veer * 0.38);
  const positions = build.spiral.geometry.getAttribute("position") as THREE.BufferAttribute;
  const count = positions.count;
  const perArm = count / 3;
  const swirl = t * 1.35;
  for (let i = 0; i < count; i += 1) {
    const arm = Math.floor(i / perArm);
    const p = (i % perArm) / perArm;
    const r = 0.5 + p * 7.5;
    const a = arm * ((Math.PI * 2) / 3) + p * 3.6 - swirl;
    positions.setXYZ(
      i,
      ex + Math.cos(a) * r,
      0.4 + p * 1.6,
      ez + Math.sin(a) * r * 0.85,
    );
  }
  positions.needsUpdate = true;
  build.spiralMat.opacity = (0.8 - veer * 0.65) * 0.95;
  build.eye.position.set(ex, 1.2, ez);
  (build.eye.material as THREE.SpriteMaterial).opacity = 0.9 - veer * 0.8;
  build.rain.update(t, 1 / 30);
  build.pin.scale.setScalar(3.0 + Math.sin(t * 2.4) * 0.6);

  // Threat ping when the eye nears the city.
  const [sx, sy] = shake(local, LAND - 4, 0.05);

  // High orbital arc: a slow 120-degree sweep that tightens as the storm closes.
  const arc = -0.9 + easeInOutCubic(span(local, 0, duration * 0.85)) * 2.1;
  const radius = 44 - span(local, 8, duration) * 12;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        Math.sin(arc) * radius,
        30 + Math.sin(t * 0.5) * 3 - span(local, 0, duration) * 6,
        Math.cos(arc) * radius,
      ),
      lookAt: new THREE.Vector3(-2, 0, 4),
      fov: 50,
    },
    [sx, sy],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const StormScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 50, near: 0.1, far: 160, position: [0, 30, 44] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <StormInner {...props} />
  </ThreeCanvas>
);
