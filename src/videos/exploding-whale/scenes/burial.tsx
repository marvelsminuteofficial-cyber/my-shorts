import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { STUDIO } from "../palette";
import { makeBeach, makeWhale, makeWorker } from "../subjects";
import { applyFog, makeSpray, makeStudioLights, poseCamera } from "../rig";
import { easeInOutCubic, span } from "../textures";

/**
 * BURIAL — the callback, today. Oregon's policy: bury the whale where it
 * lands. A whale rests in an open trench; a backhoe pours sand over it in a
 * steady cyan-lit stream. Pull back to show the quiet, orderly grave.
 */
export type SceneProps = { local: number; duration: number };

const BurialInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => applyFog(scene, 9, 46), [scene]);

  const build = useMemo(() => {
    const beach = makeBeach({ duneZ: -9, seaZ: 18 });
    const lights = makeStudioLights();

    // The trench: a raised dune with a rectangular cut, whale resting inside.
    const dune = new THREE.Mesh(
      new THREE.BoxGeometry(16, 1.6, 10),
      new THREE.MeshStandardMaterial({ color: "#16243D", roughness: 1 }),
    );
    dune.position.set(0, 0.2, -1);

    const whale = makeWhale({ scale: 0.95, rot: 0 });
    whale.group.position.set(0, -0.35, -1);

    // Backhoe arm: boom + stick + bucket, hinged, pouring sand.
    const machine = new THREE.Group();
    const bodyBox = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.5, 1.7),
      new THREE.MeshStandardMaterial({ color: "#22344E", roughness: 0.6, metalness: 0.3 }),
    );
    bodyBox.position.set(0, 0.9, 0);
    machine.add(bodyBox);
    const boom = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.3, 0.3),
      new THREE.MeshStandardMaterial({ color: "#2C4260", roughness: 0.55, metalness: 0.35 }),
    );
    boom.position.set(-1.6, 2.0, 0);
    boom.rotation.z = 0.55;
    machine.add(boom);
    const stick = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.24, 0.24),
      new THREE.MeshStandardMaterial({ color: "#2C4260", roughness: 0.55, metalness: 0.35 }),
    );
    stick.position.set(-3.4, 2.3, 0);
    stick.rotation.z = -0.5;
    machine.add(stick);
    const bucket = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.5, 0.7),
      new THREE.MeshStandardMaterial({ color: "#31445F", roughness: 0.5, metalness: 0.4 }),
    );
    bucket.position.set(-4.5, 1.7, 0);
    machine.add(bucket);
    machine.position.set(6.5, 0, -4);
    machine.rotation.y = 0.5;

    const pour = makeSpray({
      count: 140,
      origin: [-4.5, 1.4, -4],
      spread: [0.6, 2.6, 0.6],
      velocity: [0.5, -0.4, 0.4],
      gravity: -9,
      size: 0.09,
      color: "#8FA6C2",
      opacity: 0.42,
      life: 1.3,
      seed: 181,
    });

    const surveyor = makeWorker(STUDIO.cyan);
    surveyor.position.set(3.4, 0, 3.4);
    surveyor.rotation.y = -0.7;

    // Measuring stakes, cyan, marking the grave like a survey.
    const stakes = new THREE.Group();
    [-4.5, 4.5].forEach((x) => {
      [-3, 2.6].forEach((z) => {
        const stake = new THREE.Mesh(
          new THREE.CylinderGeometry(0.04, 0.04, 1.3, 6),
          new THREE.MeshStandardMaterial({ color: STUDIO.cyan, emissive: STUDIO.cyan, emissiveIntensity: 0.5 }),
        );
        stake.position.set(x, 0.9, z + 1.6);
        stakes.add(stake);
      });
    });

    const group = new THREE.Group();
    group.add(beach.group, dune, whale.group, machine, lights.group, pour.points, surveyor, stakes);
    return { group, beach, whale, machine, boom, stick, bucket, pour, surveyor };
  }, []);

  const t = local / 30;
  build.beach.update(t);
  build.whale.update(t, 0);
  build.pour.update(t, 1 / 30);

  // The arm dips and lifts on a slow cycle, feeding the sand stream.
  const dip = Math.sin(t * 1.1);
  build.boom.rotation.z = 0.55 + dip * 0.1;
  build.stick.rotation.z = -0.5 - dip * 0.16;
  build.bucket.rotation.z = dip * 0.2;
  build.pour.setOrigin(-4.5 + dip * 0.3, 1.4, -4);
  build.surveyor.position.y = Math.abs(Math.sin(t * 2.2)) * 0.03;

  // Pull back from the whale's eye view to the whole quiet operation.
  const pull = easeInOutCubic(span(local, 6, duration));
  const radius = 6.5 + pull * 7.5;
  const angle = -0.55 + pull * 1.15;
  const height = 1.8 + pull * 3.6;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(Math.sin(angle) * radius, height, Math.cos(angle) * radius),
      lookAt: new THREE.Vector3(-0.5, -0.2 + pull * 0.9, -1),
      fov: 42 + pull * 4,
    },
    [Math.sin(t * 1.6) * 0.022, Math.cos(t * 1.3) * 0.016 + (local > 20 ? Math.sin(t * 2.4) * 0.008 : 0)],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const BurialScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 42, near: 0.1, far: 90, position: [-3.4, 1.8, 5.6] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <BurialInner {...props} />
  </ThreeCanvas>
);
