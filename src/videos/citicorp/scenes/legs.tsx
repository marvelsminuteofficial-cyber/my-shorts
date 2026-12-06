import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { makeTower } from "../subjects";
import { applyFog, makeSpray, makeStudioLights, poseCamera } from "../rig";
import { easeInOutCubic, span } from "../textures";

/**
 * LEGS — place and scale. The camera drops below the cantilever and looks straight
 * up at the four mid-side stilts, rising in a hero tilt while dust climbs the columns.
 */
export type SceneProps = { local: number; duration: number };

const LegsInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => applyFog(scene, 8, 70), [scene]);

  const build = useMemo(() => {
    const tower = makeTower();
    tower.group.position.set(0, 0, 0);
    const lights = makeStudioLights();
    // Dust climbing the underside of the cantilever.
    const dust = makeSpray({
      count: 110,
      origin: [-5, 0.6, -5],
      spread: [10, 2, 10],
      velocity: [1.4, 4.6, 1.4],
      gravity: 0.4,
      size: 0.075,
      color: "#9FC8E8",
      opacity: 0.4,
      life: 3.4,
      seed: 27,
    });
    const group = new THREE.Group();
    group.add(tower.group, lights.group, dust.points);
    return { group, tower, dust };
  }, []);

  const t = local / 30;
  build.tower.update(t);
  build.dust.update(t, 1 / 30);

  // Low-angle hero tilt: rise from under the cantilever, tilting up with it.
  const rise = easeInOutCubic(span(local, 0, duration * 0.85));
  const arc = -0.5 + easeInOutCubic(span(local, 6, duration)) * 0.55;
  const radius = 21 - rise * 5;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        Math.sin(arc) * radius,
        2.2 + rise * 7.5,
        Math.cos(arc) * radius,
      ),
      lookAt: new THREE.Vector3(0, 24 - rise * 8, 0),
      fov: 52,
    },
    [Math.sin(t * 1.9) * 0.014, Math.cos(t * 1.5) * 0.011],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const LegsScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 52, near: 0.1, far: 120, position: [0, 2.2, 21] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <LegsInner {...props} />
  </ThreeCanvas>
);
