import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { makeCityBlock, makeTower } from "../subjects";
import { applyFog, makeSpray, makeStudioLights, poseCamera } from "../rig";
import { easeOutBack, span } from "../textures";

/**
 * TOWER — the hook. Snap push-in on the midtown block, settling with overshoot
 * on the four-legged tower while street lamps breathe and dust drifts.
 */
export type SceneProps = { local: number; duration: number };

const TowerInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => applyFog(scene, 14, 90), [scene]);

  const build = useMemo(() => {
    const block = makeCityBlock();
    const tower = makeTower();
    tower.group.position.set(0, 0, 0);
    const lights = makeStudioLights();
    const motes = makeSpray({
      count: 90,
      origin: [-16, 2, -12],
      spread: [32, 26, 26],
      velocity: [2.4, 1.8, 2.0],
      gravity: 0.15,
      size: 0.09,
      color: "#8FB4DC",
      opacity: 0.34,
      life: 5.2,
      seed: 12,
    });
    const group = new THREE.Group();
    group.add(block.group, tower.group, lights.group, motes.points);
    return { group, block, tower, motes };
  }, []);

  const t = local / 30;
  build.block.update(t);
  build.tower.update(t);
  build.motes.update(t, 1 / 30);

  // Snap push-in across 12 frames with a small overshoot, then a slow drift-in.
  const slam = easeOutBack(span(local, 0, 12));
  const drift = span(local, 14, duration) * 6;
  const z = 74 - slam * 24 - drift;
  const y = 7 + slam * 8 + drift * 0.3;
  const sway = Math.sin(t * 0.5) * 2.2;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(sway, y, z),
      lookAt: new THREE.Vector3(0, 16, 0),
      fov: 46 - slam * 4,
    },
    [Math.sin(t * 1.7) * 0.012, Math.cos(t * 1.4) * 0.01],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const TowerScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 46, near: 0.1, far: 160, position: [0, 7, 74] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <TowerInner {...props} />
  </ThreeCanvas>
);


