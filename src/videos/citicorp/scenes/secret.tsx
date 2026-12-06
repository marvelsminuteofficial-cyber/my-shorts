import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { STUDIO } from "../palette";
import { applyFog, makeSpray, makeStudioLights, poseCamera } from "../rig";
import { easeInOutCubic, span } from "../textures";

/**
 * SECRET — the silence. The press room after dark: bundled newspapers the city
 * never read, a swaying work lamp, paper dust. Pull-back reveal from one bundle
 * to the whole dead quiet desk.
 */
export type SceneProps = { local: number; duration: number };

const SecretInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => applyFog(scene, 6, 32), [scene]);

  const build = useMemo(() => {
    const group = new THREE.Group();

    const table = new THREE.Mesh(
      new THREE.BoxGeometry(9, 0.4, 4.6),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#111E33"),
        roughness: 0.8,
        emissive: new THREE.Color("#0E1B30"),
        emissiveIntensity: 0.5,
      }),
    );
    table.position.set(0, 1.7, 0);
    group.add(table);

    // Bundled newspapers: stacked bricks with a printed band.
    const paperMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#7E93B4"),
      roughness: 0.95,
      emissive: new THREE.Color("#31415E"),
      emissiveIntensity: 0.4,
    });
    const bandMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#1B2A44"),
      roughness: 0.6,
      emissive: new THREE.Color(STUDIO.cyanDim),
      emissiveIntensity: 0.55,
    });
    const stackAt = (cx: number, cz: number, count: number, tiltSeed: number): void => {
      for (let i = 0; i < count; i += 1) {
        const bundle = new THREE.Group();
        const brick = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.34, 1.15), paperMat);
        bundle.add(brick);
        const band = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.36, 0.34), bandMat);
        band.position.z = 0.18;
        bundle.add(band);
        bundle.position.set(
          cx + Math.sin(tiltSeed + i * 2.7) * 0.1,
          2.07 + i * 0.36,
          cz + Math.cos(tiltSeed + i * 1.9) * 0.08,
        );
        bundle.rotation.y = Math.sin(tiltSeed + i * 3.3) * 0.16;
        group.add(bundle);
      }
    };
    stackAt(-2.4, 0.2, 6, 1.1);
    stackAt(2.2, -0.4, 4, 4.7);
    stackAt(0.1, 1.4, 3, 8.2);

    // Hanging work lamp: cord, shade, light.
    const cordMat = new THREE.MeshStandardMaterial({ color: new THREE.Color("#0A1322") });
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.4, 6), cordMat);
    cord.position.set(0, 5.6, 0.2);
    group.add(cord);
    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.85, 0.7, 16, 1, true),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#22354F"),
        roughness: 0.5,
        metalness: 0.4,
        side: THREE.DoubleSide,
        emissive: new THREE.Color("#31415E"),
        emissiveIntensity: 0.4,
      }),
    );
    shade.position.set(0, 4.4, 0.2);
    group.add(shade);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 10),
      new THREE.MeshBasicMaterial({ color: "#FFE2B0" }),
    );
    bulb.position.set(0, 4.22, 0.2);
    group.add(bulb);
    const lamp = new THREE.PointLight(STUDIO.amber, 4.2, 12, 1.5);
    lamp.position.set(0, 4.0, 0.6);
    group.add(lamp);

    // Lamp rig: sway the cord + shade + bulb together.
    const lampRig = new THREE.Group();
    group.add(lampRig);

    const lights = makeStudioLights();
    const dust = makeSpray({
      count: 90,
      origin: [-2, 2.2, -0.5],
      spread: [6, 3.4, 4],
      velocity: [0.7, 0.8, 0.7],
      gravity: 0.05,
      size: 0.05,
      color: "#D9B87A",
      opacity: 0.38,
      life: 3.4,
      seed: 177,
    });
    group.add(lights.group, dust.points);

    return { group, cord, shade, bulb, lamp, dust };
  }, []);

  const t = local / 30;
  build.dust.update(t, 1 / 30);

  // The lamp sways on its cord, dragging its light with it.
  const sway = Math.sin(t * 1.15) * 0.16;
  const swayZ = Math.sin(t * 0.85 + 1.2) * 0.1;
  build.cord.rotation.z = sway * 0.5;
  build.cord.rotation.x = swayZ * 0.5;
  build.shade.position.x = sway * 2.2;
  build.shade.position.z = 0.2 + swayZ * 2.2;
  build.bulb.position.x = sway * 2.2;
  build.bulb.position.z = 0.2 + swayZ * 2.2;
  build.lamp.position.x = sway * 2.2;
  build.lamp.position.z = 0.6 + swayZ * 2.2;
  build.lamp.intensity = 3.9 + 0.5 * Math.sin(t * 5.1) * Math.sin(t * 1.7);

  // Pull-back reveal: tight on the top bundle, then out to the whole desk.
  const pull = easeInOutCubic(span(local, 0, duration * 0.78));
  const z = 5.2 + pull * 7.5;
  const y = 4.6 + pull * 0.6;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        -2.4 + pull * 2.6 + Math.sin(t * 0.5) * 0.9,
        y,
        z,
      ),
      lookAt: new THREE.Vector3(0, 2.6 - pull * 0.5, 0),
      fov: 47,
    },
    [Math.sin(t * 1.8) * 0.011, Math.cos(t * 1.4) * 0.009],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const SecretScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 47, near: 0.1, far: 60, position: [-2.4, 4.6, 5.2] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <SecretInner {...props} />
  </ThreeCanvas>
);
