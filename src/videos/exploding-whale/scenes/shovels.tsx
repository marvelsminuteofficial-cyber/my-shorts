import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { STUDIO } from "../palette";
import { makeBeach, makeTruck, makeWhale, makeWorker } from "../subjects";
import { applyFog, makeSpray, makeStudioLights, poseCamera } from "../rig";
import { easeInOutCubic, span } from "../textures";

/**
 * SHOVELS — the receipt of the failure. The whale is still there. Two workers
 * work the remains under an amber work lamp while the truck waits; a slow
 * orbit shows the mound barely shrinking.
 */
export type SceneProps = { local: number; duration: number };

const ShovelsInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => applyFog(scene, 8, 40), [scene]);

  const build = useMemo(() => {
    const beach = makeBeach({ duneZ: -8, seaZ: 17 });
    const mound = makeWhale({ scale: 0.95, rot: 0.5 });
    mound.group.position.set(0, 0, 0);
    mound.group.scale.set(0.85, 0.6, 0.85);
    const lights = makeStudioLights();

    const lamp = new THREE.PointLight(STUDIO.amber, 4.0, 16, 1.8);
    lamp.position.set(-4, 5, 3);
    lights.group.add(lamp);
    const lampGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 8),
      new THREE.MeshBasicMaterial({ color: "#FFE2A8" }),
    );
    lampGlow.position.set(-4, 5, 3);
    lights.group.add(lampGlow);

    const workers = [makeWorker(STUDIO.amber), makeWorker(STUDIO.cyan)];
    workers[0].position.set(-1.6, 0, 1.6);
    workers[0].rotation.y = 0.6;
    workers[1].position.set(1.7, 0, 1.2);
    workers[1].rotation.y = -0.5;

    const shovels: THREE.Mesh[] = [];
    workers.forEach((worker, i) => {
      const shovel = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 1.1, 0.03),
        new THREE.MeshStandardMaterial({ color: "#3A4A66", roughness: 0.5, metalness: 0.6 }),
      );
      shovel.position.set(i === 0 ? -1.15 : 2.15, 0.85, i === 0 ? 1.5 : 1.15);
      shovel.rotation.z = i === 0 ? 0.5 : -0.5;
      workers[i].add(shovel);
      shovel.position.set(i === 0 ? 0.45 : -0.45, 0.6, 0);
      shovels.push(shovel);
    });

    const dust = makeSpray({
      count: 50,
      origin: [0, 0.8, 1.2],
      spread: [3, 1.6, 2],
      velocity: [2.0, 2.4, 1.4],
      gravity: -2.8,
      size: 0.08,
      color: "#9FB4D4",
      opacity: 0.3,
      life: 1.6,
      seed: 171,
    });

    const truck = makeTruck();
    truck.group.position.set(-8, 0, -3);
    truck.group.rotation.y = 0.8;

    const group = new THREE.Group();
    group.add(beach.group, mound.group, lights.group, dust.points, truck.group);
    workers.forEach((worker) => group.add(worker));
    return { group, beach, mound, dust, workers, shovels };
  }, []);

  const t = local / 30;
  build.beach.update(t);
  // The mound barely shrinks: that is the joke. 4% across the whole beat.
  const shrink = 1 - span(local, 10, duration) * 0.04;
  build.mound.group.scale.set(0.85 * shrink, 0.6 * shrink, 0.85 * shrink);
  build.mound.update(t, 0.15);
  build.dust.update(t, 1 / 30);

  // Shovels swing; workers bob with the swing.
  build.workers.forEach((worker, i) => {
    const swing = Math.sin(t * 3.1 + i * 1.7);
    worker.position.y = Math.abs(swing) * 0.06;
    const shovel = build.shovels[i];
    shovel.rotation.z = (i === 0 ? 0.5 : -0.5) + swing * 0.45;
  });

  // Slow 160-degree orbit around the work site.
  const orbit = easeInOutCubic(span(local, 0, duration)) * 2.8 - 1.4;
  const radius = 7.8 - span(local, 0, duration) * 0.7;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(Math.sin(orbit) * radius, 2.4 + Math.sin(t * 0.7) * 0.3, Math.cos(orbit) * radius),
      lookAt: new THREE.Vector3(0, 0.9, 0),
      fov: 42,
    },
    [Math.sin(t * 2.0) * 0.025, Math.cos(t * 1.6) * 0.02],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const ShovelsScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 42, near: 0.1, far: 80, position: [-7.5, 2.4, 1] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <ShovelsInner {...props} />
  </ThreeCanvas>
);
