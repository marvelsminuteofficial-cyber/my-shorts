import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { STUDIO } from "../palette";
import { makeBeach, makeWhale } from "../subjects";
import { applyFog, makeSpray, makeStudioLights, poseCamera } from "../rig";
import { easeInOutCubic, span } from "../textures";

/**
 * SWELL — the mechanism closing in. A crash zoom onto the gas bulge, which
 * pulses harder and harder; coral heat rises under the hide; flies keep circling.
 */
export type SceneProps = { local: number; duration: number };

const SwellInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => applyFog(scene, 5, 26), [scene]);

  const build = useMemo(() => {
    const beach = makeBeach({ duneZ: -8, seaZ: 16 });
    const whale = makeWhale({ scale: 1.25, rot: 0.9 });
    whale.group.position.set(0, 0, 0);
    const lights = makeStudioLights();

    // Rot heat: a coral glow under the hide, reserved for the danger beat.
    const heat = new THREE.PointLight(STUDIO.coral, 0, 8, 2);
    heat.position.set(0.8, 1.6, 0.6);
    lights.group.add(heat);

    const gas = makeSpray({
      count: 80,
      origin: [0.7, 2.0, 0.2],
      spread: [1.4, 2.4, 1.2],
      velocity: [1.4, 3.6, 1.0],
      gravity: 0.9,
      size: 0.11,
      color: "#9FE8C8",
      opacity: 0.24,
      life: 2.6,
      seed: 44,
    });
    const flies = makeSpray({
      count: 60,
      origin: [0.7, 1.9, 0.2],
      spread: [2.4, 1.2, 1.6],
      velocity: [3.4, 1.2, 2.6],
      gravity: 0.2,
      size: 0.04,
      color: "#E8F2FF",
      opacity: 0.55,
      life: 1.1,
      seed: 55,
    });

    const group = new THREE.Group();
    group.add(beach.group, whale.group, lights.group, gas.points, flies.points);
    return { group, beach, whale, heat, gas, flies };
  }, []);

  const t = local / 30;
  const urgency = span(local, 0, duration);
  build.beach.update(t);
  build.whale.update(t, 1 + urgency * 1.6);
  build.gas.update(t, 1 / 30);
  build.flies.update(t, 1 / 30);
  (build.heat as THREE.PointLight).intensity = 0.4 + urgency * 2.6 + Math.sin(t * 6) * 0.25 * urgency;

  // Crash zoom: slam in over 10 frames, then creep closer as the bulge swells.
  const slam = easeInOutCubic(span(local, 0, 10));
  const creep = span(local, 12, duration) * 1.1;
  const radius = 9.5 - 5.4 * slam - creep;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        2.6 - slam * 1.2 + Math.sin(t * 0.8) * 0.25,
        2.4 + slam * 0.5,
        radius,
      ),
      lookAt: new THREE.Vector3(0.65, 1.7, 0.2),
      fov: 40 - creep * 4,
    },
    [Math.sin(t * 2.4) * 0.03, Math.cos(t * 2.0) * 0.025],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const SwellScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 40, near: 0.1, far: 60, position: [2.6, 2.4, 9.5] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <SwellInner {...props} />
  </ThreeCanvas>
);
