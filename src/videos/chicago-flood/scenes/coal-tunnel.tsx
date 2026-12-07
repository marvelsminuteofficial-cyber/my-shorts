import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeEpisodeLights, makeGlowSprite, makeSpray, poseCamera } from "../rig";
import { brickMat, limestoneMat, makeCableBundle, makeTunnelLamp, makeTunnelRun } from "../subjects";
import { makeWindowGridTexture, easeInOutCubic, span } from "../textures";

/**
 * THE FORGOTTEN TUNNEL — April 1992, but the thing itself is 1899: sixty miles of
 * egg-shaped freight tunnel forty feet under the Loop, dug through soft blue clay
 * to haul coal by electric locomotive. A warm sweeping orbit carries the camera
 * down the main run and across a lattice of junctions, with lamps, rails, cable
 * bundles and a coal train still running in memory.
 */

export type SceneProps = { local: number; duration: number };

/** One street block above the tunnel: facade, sidewalk and the cut earth. */
const Block: React.FC<{ x: number; z: number; w: number }> = ({ x, z, w }) => {
  const group = useMemo(() => {
    const g = new THREE.Group();
    const h = 9 + ((Math.abs(x * 3.1 + z * 1.7) % 5) | 0);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, 11), brickMat());
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.7, 0.75, 11.7), limestoneMat());
    cap.position.y = h + 0.35;
    g.add(cap);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(w - 1.4, h - 2.6),
      new THREE.MeshBasicMaterial({ map: makeWindowGridTexture(Math.max(3, Math.round(w / 3)), Math.max(3, Math.round(h / 3)), 4) }),
    );
    face.position.set(0, h / 2, 5.55);
    g.add(face);
    g.position.set(x, 0, z);
    return g;
  }, [x, z, w]);
  return <primitive object={group} dispose={null} />;
};

const TunnelInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, ATMO.clayDark, 12, 78);
    scene.background = new THREE.Color(ATMO.clayDark);
  }, [scene]);

  const build = useMemo(() => {
    const group = new THREE.Group();

    // The lattice: a main run along X, cross runs, and the branch that reaches
    // the river near the bridge.
    const runs: THREE.Object3D[] = [];
    const main = makeTunnelRun(34);
    main.group.position.set(-17, -4.6, 0);
    runs.push(main.group);

    for (let i = 0; i < 4; i += 1) {
      const len = 12 + (i % 3) * 5;
      const cross = makeTunnelRun(len);
      cross.group.position.set(-14 + i * 8, -4.6, -9 - (i % 2) * 4);
      runs.push(cross.group);
    }

    // Lamps every few metres, copper cables draped on the wall.
    const lamps: THREE.Sprite[] = [];
    const cables: THREE.Mesh[] = [];
    runs.forEach((run) => {
      for (let i = 0; i < 3; i += 1) {
        const lamp = makeTunnelLamp();
        lamp.position.set(run.position.x - 5 + i * 6, run.position.y + 1.0, run.position.z + 1.15);
        lamps.push(lamp);
        group.add(lamp);
      }
      const cable = makeCableBundle(9);
      cable.position.set(run.position.x, run.position.y + 1.1, run.position.z - 1.15);
      cables.push(cable);
      group.add(cable);
    });

    // The 1899 memory: a small electric locomotive with a coal car behind it.
    const loco = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.0, 0.9), new THREE.MeshStandardMaterial({ color: "#2C3A4A", roughness: 0.6, metalness: 0.4 }));
    box.castShadow = true;
    loco.add(box);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 0.85), new THREE.MeshStandardMaterial({ color: "#434E5E", roughness: 0.5, metalness: 0.3 }));
    cab.position.set(-0.1, 0.8, 0);
    loco.add(cab);
    for (const z of [-0.45, 0.45]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 10), new THREE.MeshStandardMaterial({ color: "#1B222C", roughness: 0.9 }));
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(0.5, -0.55, z);
      loco.add(wheel);
    }
    const lamp = makeGlowSprite(ATMO.lamp, 1.4, 0.95);
    lamp.position.set(0.95, 0.1, 0);
    loco.add(lamp);
    loco.position.set(2, -4.9, 0);
    group.add(loco);

    const car = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, 0.95), new THREE.MeshStandardMaterial({ color: "#3A3128", roughness: 0.95 }));
    body.castShadow = true;
    car.add(body);
    const coal = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.4, 0.8), new THREE.MeshStandardMaterial({ color: ATMO.coal, roughness: 1 }));
    coal.position.y = 0.7;
    car.add(coal);
    car.position.set(5.2, -4.9, 0);
    group.add(car);

    // Blue clay everywhere the tunnel is not.
    const clay = new THREE.Mesh(new THREE.BoxGeometry(120, 26, 60), new THREE.MeshStandardMaterial({ map: undefined, color: ATMO.clay, roughness: 1 }));
    clay.position.set(0, -20, 0);
    group.add(clay);

    const dust = makeSpray({
      count: 120,
      origin: [0, -4.6, 0],
      velocity: [1.6, 0.4, 1.6],
      gravity: 0,
      size: 0.05,
      color: "#9FB2C4",
      opacity: 0.35,
      life: 4,
      seed: 17,
    });

    const lights = makeEpisodeLights({ sky: ATMO.clay, ground: ATMO.clayDark, rimColor: "#FFD9A0", keyAngle: 1.2 });
    lights.key.intensity = 2.6;
    lights.hemisphere.intensity = 1.3;
    lights.rim.intensity = 1.1;
    group.add(lights.group);

    return { group, lamps, cables, loco, car, dust, lights };
  }, []);

  const t = local / 30;
  build.dust.update(t);

  // Lamps warm-flicker; the coal car shudders behind the locomotive.
  build.lamps.forEach((lamp, i) => {
    lamp.material.opacity = 0.55 + Math.sin(t * 2.6 + i * 1.7) * 0.12;
  });
  const drive = span(local, 0, duration);
  build.loco.position.x = 2 + drive * 8;
  build.car.position.x = 5.2 + drive * 8;
  build.car.position.y = -4.9 + Math.sin(t * 6) * 0.02;

  // Sweeping orbit: 130 degrees around the lattice, tightening as it goes.
  const arc = easeInOutCubic(local / duration);
  const ang = -1.0 + arc * 2.3;
  const radius = 26 - arc * 12;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        Math.sin(ang) * radius,
        -2.4 + arc * 1.8,
        Math.cos(ang) * radius,
      ),
      lookAt: new THREE.Vector3(0, -4.5 + arc * 0.4, 0),
      fov: 52 - arc * 8,
    },
    [Math.sin(t * 1.9) * 0.02, Math.cos(t * 1.7) * 0.02],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const CoalTunnelScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 52, near: 0.1, far: 260, position: [-24, -3, 22] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <TunnelInner {...props} />
    <>
      <Block x={-8} z={-16} w={12} />
      <Block x={6} z={-16} w={13} />
    </>
  </ThreeCanvas>
);