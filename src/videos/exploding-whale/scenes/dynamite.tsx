import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { STUDIO } from "../palette";
import { makeBeach, makeCrate, makeWhale } from "../subjects";
import { applyFog, makeSpray, makeStudioLights, poseCamera } from "../rig";
import { easeInOutCubic, easeOutBack, hash, span } from "../textures";

/**
 * DYNAMITE — the decision. A half-ton stack of cases grows case by case beside
 * the whale, and a fuse line snakes into the sand. Crash zoom onto the stack,
 * then a pull-back reveal that shows the whole plan at once.
 */
export type SceneProps = { local: number; duration: number };

const DynamiteInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => applyFog(scene, 8, 40), [scene]);

  const build = useMemo(() => {
    const beach = makeBeach({ duneZ: -8, seaZ: 17 });
    const whale = makeWhale({ scale: 1.05, rot: -0.15 });
    whale.group.position.set(6.5, 0, -2);
    const lights = makeStudioLights();

    const stack = new THREE.Group();
    const cases: THREE.Mesh[] = [];
    // 20 cases: 5 columns x 4 layers. Each lands with its own cue frame.
    for (let i = 0; i < 20; i += 1) {
      const col = i % 5;
      const layer = Math.floor(i / 5);
      const crate = makeCrate();
      crate.position.set(col * 1.02 - 2.04, 0.32 + layer * 0.66, (hash(i * 3.7) - 0.5) * 0.12);
      crate.rotation.y = (hash(i * 9.1) - 0.5) * 0.22;
      crate.scale.setScalar(0.001);
      stack.add(crate);
      cases.push(crate);
    }
    stack.position.set(-3.5, 0, 1);

    // Fuse: an amber line from the stack into the sand toward the charges.
    const fuse = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-1.2, 0.5, 1),
        new THREE.Vector3(1.5, 0.15, 0.2),
        new THREE.Vector3(4.5, 0.05, -0.6),
        new THREE.Vector3(7.0, 0.05, -1.4),
      ]),
      new THREE.LineBasicMaterial({ color: STUDIO.amber, transparent: true, opacity: 0.95 }),
    );

    const sparks = makeSpray({
      count: 40,
      origin: [-1.2, 0.5, 1],
      spread: [0.4, 0.6, 0.4],
      velocity: [1.2, 2.2, 1.0],
      gravity: -6,
      size: 0.06,
      color: "#FFD27A",
      opacity: 0.85,
      life: 0.7,
      seed: 83,
    });

    const group = new THREE.Group();
    group.add(beach.group, whale.group, lights.group, stack, fuse, sparks.points);
    return { group, beach, whale, cases, sparks };
  }, []);

  const t = local / 30;
  build.beach.update(t);
  build.whale.update(t, 0.6);
  build.sparks.update(t, 1 / 30);

  // The stack assembles across the beat — a new case every ~12 frames.
  build.cases.forEach((crate, i) => {
    const land = 6 + i * 9;
    const k = easeOutBack(span(local, land, land + 12));
    crate.scale.setScalar(0.001 + k * 0.999);
    crate.position.y += (1 - k) * 2.2;
  });

  // Crash zoom onto the stack, then the pull-back reveals whale + stack + fuse.
  const zoom = easeInOutCubic(span(local, 0, 10));
  const reveal = easeInOutCubic(span(local, 44, duration));
  const radius = 4.6 + reveal * 8.2;
  const angle = 0.5 - zoom * 0.2 + reveal * 0.85;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        -3.5 + Math.sin(angle) * radius,
        1.4 + zoom * 0.6 + reveal * 1.7,
        1 + Math.cos(angle) * radius,
      ),
      lookAt: new THREE.Vector3(reveal * 2.4, 1.1, -0.4),
      fov: 42 - zoom * 5,
    },
    [Math.sin(t * 2.2) * 0.028, Math.cos(t * 1.8) * 0.022],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const DynamiteScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 42, near: 0.1, far: 80, position: [-3.5, 1.4, 4.6] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <DynamiteInner {...props} />
  </ThreeCanvas>
);
