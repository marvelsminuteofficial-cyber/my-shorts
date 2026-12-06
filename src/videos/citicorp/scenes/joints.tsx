import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { makeJoint } from "../subjects";
import { applyFog, makeSpray, makeStudioLights, poseCamera } from "../rig";
import { easeInOutCubic, span } from "../textures";

/**
 * JOINTS — the mechanism. A 100-degree orbital arc around the gusset plate while
 * the eight bolts pulse amber in sequence: welded in the drawings, bolted in the steel.
 */
export type SceneProps = { local: number; duration: number };

const JointsInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => applyFog(scene, 5, 26), [scene]);

  const build = useMemo(() => {
    const joint = makeJoint();
    const lights = makeStudioLights();
    // Fine machine-shop dust around the plate.
    const dust = makeSpray({
      count: 80,
      origin: [-1.9, 4.5, -1.5],
      spread: [6, 7, 4],
      velocity: [1.0, 1.6, 1.0],
      gravity: 0.12,
      size: 0.055,
      color: "#9FC8E8",
      opacity: 0.35,
      life: 3.6,
      seed: 63,
    });
    const group = new THREE.Group();
    group.add(joint.group, lights.group, dust.points);
    return { group, joint, dust };
  }, []);

  const t = local / 30;
  build.joint.update(t);
  build.dust.update(t, 1 / 30);

  // Orbital arc around the plate plus a slow push-in.
  const arc = -1.05 + easeInOutCubic(span(local, 0, duration * 0.82)) * 1.85;
  const radius = 11.5 - span(local, 12, duration) * 3.6;
  const height = 5.6 + Math.sin(t * 0.7) * 1.6;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        -1.9 + Math.sin(arc) * radius,
        height,
        Math.cos(arc) * radius,
      ),
      lookAt: new THREE.Vector3(-1.7, 6.4, 0),
      fov: 44,
    },
    [Math.sin(t * 1.9) * 0.012, Math.cos(t * 1.5) * 0.01],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const JointsScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 44, near: 0.1, far: 60, position: [0, 5.6, 11.5] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <JointsInner {...props} />
  </ThreeCanvas>
);
