import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { makeBeach, makeWhale } from "../subjects";
import { applyFog, makeSpray, makeStudioLights, poseCamera } from "../rig";
import { easeOutBack, span } from "../textures";

/**
 * BEACH — the hook. The real subject wide: Florence, Oregon, night surf,
 * and a dark 45-foot shape on the sand. Camera snaps in, then settles.
 */
export type SceneProps = { local: number; duration: number };

const WhaleBeachInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  const fog = useMemo(() => applyFog(scene, 10, 46), [scene]);

  const build = useMemo(() => {
    const beach = makeBeach({ duneZ: -10, seaZ: 18 });
    const whale = makeWhale({ scale: 0.85, rot: -0.5 });
    whale.group.position.set(1.5, 0, -2);
    const lights = makeStudioLights();
    // Cold moon rim over the water; the carcass stays a silhouette.
    const moon = new THREE.DirectionalLight("#BFE3FF", 1.35);
    moon.position.set(4, 12, 16);
    lights.group.add(moon);
    const surf = makeSpray({
      count: 90,
      origin: [0, -0.4, -2.5],
      spread: [10, 2, 3],
      velocity: [2.6, 3.4, 1.2],
      gravity: -5.2,
      size: 0.075,
      color: "#8FD0FF",
      opacity: 0.34,
      life: 2.0,
      seed: 21,
    });
    const group = new THREE.Group();
    group.add(beach.group, whale.group, lights.group, surf.points);
    return { group, beach, whale, surf };
  }, []);

  const t = local / 30;
  build.beach.update(t);
  build.whale.update(t, 0.4);
  build.surf.update(t, 1 / 30);

  // Snap push-in across 12 frames with overshoot, then a slow uneasy drift.
  const push = span(local, 0, 14);
  const settle = easeOutBack(Math.min(1, push));
  const radius = 21 - 9.5 * settle + Math.sin(t * 0.5) * 0.35;
  const angle = -0.42 + t * 0.035;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(Math.sin(angle) * radius, 3.4 - push * 1.1, Math.cos(angle) * radius),
      lookAt: new THREE.Vector3(1.2, 1.0, -1.5),
      fov: 46 - 4 * push,
    },
    [Math.sin(t * 1.7) * 0.02, Math.cos(t * 1.3) * 0.015],
  );
  fog.near = 10 - span(local, 0, duration * 0.8) * 3;

  return <primitive object={build.group} dispose={null} />;
};

export const BeachScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 50, near: 0.1, far: 90, position: [0, 3.4, 21] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <WhaleBeachInner {...props} />
  </ThreeCanvas>
);
