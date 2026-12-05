import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { makeBeach, makeTruck, makeWhale } from "../subjects";
import { applyFog, makeSpray, makeStudioLights, poseCamera } from "../rig";
import { easeInOutCubic, span } from "../textures";

/**
 * DIVISION — the state arrives. The Highway Division dump truck rolls across
 * the sand toward the carcass. Low-angle hero tilt: the truck towers over the
 * camera while dust plumes off the rear wheels.
 */
export type SceneProps = { local: number; duration: number };

const DivisionInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => applyFog(scene, 9, 44), [scene]);

  const build = useMemo(() => {
    const beach = makeBeach({ duneZ: -9, seaZ: 18 });
    const truck = makeTruck();
    truck.group.rotation.y = Math.PI / 2 + 0.25;
    truck.group.position.set(-14, 0, 3);
    const whale = makeWhale({ scale: 1.1, rot: -0.35 });
    whale.group.position.set(5, 0, -3);
    const lights = makeStudioLights();

    // Work-zone lighting: the truck's own lamps and a cold survey glow keep
    // this night shot readable without breaking the studio base.
    const workLamp = new THREE.PointLight("#FFE2A8", 5.0, 22, 1.6);
    workLamp.position.set(0, 6, 6);
    lights.group.add(workLamp);
    const survey = new THREE.DirectionalLight("#9FD0FF", 1.5);
    survey.position.set(3, 8, 9);
    lights.group.add(survey);

    const dustA = makeSpray({
      count: 70,
      origin: [-14, 0.4, 4.1],
      spread: [3, 2, 2],
      velocity: [3.4, 2.8, 1.6],
      gravity: -1.2,
      size: 0.14,
      color: "#7E93B8",
      opacity: 0.3,
      life: 2.0,
      seed: 61,
    });
    const dustB = makeSpray({
      count: 70,
      origin: [-14, 0.4, 1.9],
      spread: [3, 2, 2],
      velocity: [3.0, 2.6, -1.4],
      gravity: -1.2,
      size: 0.14,
      color: "#7E93B8",
      opacity: 0.3,
      life: 2.0,
      seed: 71,
    });

    const group = new THREE.Group();
    group.add(beach.group, whale.group, truck.group, lights.group, dustA.points, dustB.points);
    return { group, beach, whale, truck, dustA, dustB };
  }, []);

  const t = local / 30;
  const roll = easeInOutCubic(span(local, 4, duration - 14));
  const x = -14 + roll * 11.5;
  build.beach.update(t);
  build.whale.update(t, 0.5);
  build.truck.update(t, roll > 0.02 && roll < 0.98);
  build.truck.group.position.set(x, 0, 3);
  build.dustA.setOrigin(x, 0.4, 4.1);
  build.dustB.setOrigin(x, 0.4, 1.9);
  build.dustA.update(t, 1 / 30);
  build.dustB.update(t, 1 / 30);

  // Low-angle hero tilt: camera starts low near the wheels and cranes up as
  // the truck passes, so the machine towers over the lens.
  const tilt = span(local, 10, duration - 8);
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        x + 3.6 - tilt * 1.8,
        2.2 + tilt * 3.2,
        5.2 + Math.sin(t * 0.7) * 0.2,
      ),
      lookAt: new THREE.Vector3(x - 1.5, 1.9 + tilt * 0.8, 3),
      fov: 44 + tilt * 6,
    },
    [Math.sin(t * 2.1) * 0.03, Math.cos(t * 1.7) * 0.02 + (roll > 0.02 && roll < 0.98 ? Math.sin(t * 11) * 0.02 : 0)],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const DivisionScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 42, near: 0.1, far: 80, position: [-11, 0.7, 1.4] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <DivisionInner {...props} />
  </ThreeCanvas>
);
