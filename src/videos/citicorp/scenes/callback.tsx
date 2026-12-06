import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { makeCityBlock, makeTower } from "../subjects";
import { applyFog, makeSpray, makeStudioLights, poseCamera } from "../rig";
import { easeInOutCubic, span } from "../textures";

/**
 * CALLBACK — the tower, changed. Pull-back reveal that starts tight on the amber
 * tuned-mass damper riding the top floor, then retreats to the full four-legged
 * silhouette with its cyan weld collars at the stilts. The opening image, repaired.
 */
export type SceneProps = { local: number; duration: number };

const CallbackInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => applyFog(scene, 14, 95), [scene]);

  const build = useMemo(() => {
    const block = makeCityBlock();
    const tower = makeTower({ damper: true, weldRings: true });
    const lights = makeStudioLights();
    const motes = makeSpray({
      count: 90,
      origin: [-16, 4, -12],
      spread: [32, 28, 26],
      velocity: [2.2, 1.7, 2.0],
      gravity: 0.14,
      size: 0.09,
      color: "#8FB4DC",
      opacity: 0.32,
      life: 5.4,
      seed: 201,
    });
    const group = new THREE.Group();
    group.add(block.group, tower.group, lights.group, motes.points);
    return { group, block, tower, motes };
  }, []);

  const t = local / 30;
  build.block.update(t);
  build.tower.update(t);
  build.motes.update(t, 1 / 30);

  // Pull-back reveal: start at the damper glass, retreat to the hero wide.
  const pull = easeInOutCubic(span(local, 0, duration * 0.7));
  const z = 24 + pull * 40;
  const y = 31.5 - pull * 15;
  const lookY = 31.5 - pull * 16.5;
  const drift = Math.sin(t * 0.45) * 2.6;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(drift, y, z),
      lookAt: new THREE.Vector3(0, lookY, 0),
      fov: 47 - pull * 2,
    },
    [Math.sin(t * 1.6) * 0.012, Math.cos(t * 1.3) * 0.01],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const CallbackScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 47, near: 0.1, far: 170, position: [0, 31.5, 24] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <CallbackInner {...props} />
  </ThreeCanvas>
);
