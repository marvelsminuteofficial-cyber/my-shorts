import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { STUDIO } from "../palette";
import { makeBeach, makeCrate, makeStick, makeWhale } from "../subjects";
import { applyFog, makeSpray, makeStudioLights, poseCamera } from "../rig";
import { easeInOutCubic, span } from "../textures";

/**
 * WARNING — the receipt of good advice. One glowing amber stick (the veteran's
 * 20 sticks) sits on a plinth, dwarfed by the coral-lit 20-case half-ton stack
 * that actually went in. A slow 120-degree orbital swings between the two.
 */
export type SceneProps = { local: number; duration: number };

const WarningInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => applyFog(scene, 8, 40), [scene]);

  const build = useMemo(() => {
    const beach = makeBeach({ duneZ: -8, seaZ: 17 });
    const whale = makeWhale({ scale: 0.95, rot: -0.2 });
    whale.group.position.set(0, 0, -6);
    const lights = makeStudioLights();

    // The veteran's count: one stick, up on a raised panel, amber.
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.62, 0.16, 20),
      new THREE.MeshStandardMaterial({ color: STUDIO.bgLift, roughness: 0.6, metalness: 0.15 }),
    );
    plinth.position.set(-2.6, 0.08, 1.8);
    const stick = makeStick("#E8B54A");
    stick.position.set(-2.6, 0.62, 1.8);
    const stickLight = new THREE.PointLight(STUDIO.amber, 2.4, 5, 2);
    stickLight.position.set(-2.6, 1.5, 2.4);

    // The actual charge: 20 cases, 8.4 lb each, coral rim light.
    const stack = new THREE.Group();
    for (let i = 0; i < 20; i += 1) {
      const col = i % 5;
      const layer = Math.floor(i / 5);
      const crate = makeCrate("#5C2418");
      crate.position.set(col * 1.02 - 2.04, 0.32 + layer * 0.66, 0);
      crate.rotation.y = (Math.sin(i * 7.3) - 0.5) * 0.2;
      stack.add(crate);
    }
    stack.position.set(2.4, 0, 1.8);
    const stackLight = new THREE.PointLight(STUDIO.coral, 2.2, 8, 2);
    stackLight.position.set(2.4, 3.4, 3.0);

    const sparks = makeSpray({
      count: 30,
      origin: [2.4, 2.4, 1.8],
      spread: [1.4, 0.8, 1.0],
      velocity: [1.6, 2.4, 1.2],
      gravity: -7,
      size: 0.055,
      color: "#FFB08A",
      opacity: 0.8,
      life: 0.65,
      seed: 97,
    });

    const group = new THREE.Group();
    group.add(
      beach.group, whale.group, lights.group,
      plinth, stick, stickLight, stack, stackLight, sparks.points,
    );
    return { group, beach, whale, sparks, stick };
  }, []);

  const t = local / 30;
  build.beach.update(t);
  build.whale.update(t, 0.6);
  build.sparks.update(t, 1 / 30);
  build.stick.rotation.y = t * 0.7;

  // Orbital comparison: swing from the lone stick to the stack and back.
  const swing = Math.sin(easeInOutCubic(span(local, 0, duration)) * Math.PI) * 1.05;
  const angle = -0.95 + swing + t * 0.03;
  const radius = 7.6 - span(local, 0, duration) * 0.8;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        Math.sin(angle) * radius,
        1.7 + Math.sin(t * 0.8) * 0.25,
        Math.cos(angle) * radius,
      ),
      lookAt: new THREE.Vector3(0, 1.1, 1.8),
      fov: 42,
    },
    [Math.sin(t * 2.0) * 0.026, Math.cos(t * 1.6) * 0.02],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const WarningScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 42, near: 0.1, far: 80, position: [-6, 1.7, 6] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <WarningInner {...props} />
  </ThreeCanvas>
);
