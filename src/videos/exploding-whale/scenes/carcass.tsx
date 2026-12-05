import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { STUDIO } from "../palette";
import { makeBeach, makeWhale } from "../subjects";
import { applyFog, makeSpray, makeStudioLights, poseCamera } from "../rig";
import { easeInOutCubic, span } from "../textures";

/**
 * CARCASS — place and scale. A slow 140-degree orbital arc around the real
 * 45-foot whale, with a cyan measurement line drawn across its full length
 * while the surf keeps rolling behind it.
 */
export type SceneProps = { local: number; duration: number };

const CarcassInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => applyFog(scene, 8, 40), [scene]);

  const build = useMemo(() => {
    const beach = makeBeach({ duneZ: -9, seaZ: 17 });
    const whale = makeWhale({ scale: 1, rot: 0.35 });
    whale.group.position.set(0, 0, 0);
    const lights = makeStudioLights();

    // The measurement line: 45 feet, tip to tail, drawn in cyan.
    const lineMat = new THREE.LineBasicMaterial({ color: STUDIO.cyan, transparent: true, opacity: 0.9 });
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(5.6, 0.06, 2.6),
      new THREE.Vector3(-5.6, 0.06, 2.6),
    ]);
    const line = new THREE.Line(lineGeo, lineMat);
    line.geometry.setDrawRange(0, 0);

    const ticks = new THREE.Group();
    [[5.6, 2.2], [5.6, 3.0], [-5.6, 2.2], [-5.6, 3.0]].forEach(([x, z]) => {
      const tick = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.02, 0.9),
        new THREE.MeshBasicMaterial({ color: STUDIO.cyan }),
      );
      tick.position.set(x, 0.06, z - 0.1);
      ticks.add(tick);
    });

    // Blowfly haze — the smell is the easy problem, the flies are not.
    const flies = makeSpray({
      count: 70,
      origin: [0, 1.6, 0],
      spread: [6, 2, 2],
      velocity: [3.2, 1.6, 2.4],
      gravity: 0.4,
      size: 0.045,
      color: "#D8E8FF",
      opacity: 0.5,
      life: 1.4,
      seed: 33,
    });

    const group = new THREE.Group();
    group.add(beach.group, whale.group, lights.group, line, ticks, flies.points);
    return { group, beach, whale, line, flies };
  }, []);

  const t = local / 30;
  build.beach.update(t);
  build.whale.update(t, 0.7);
  build.flies.update(t, 1 / 30);

  const draw = span(local, 16, 70);
  build.line.geometry.setDrawRange(0, Math.floor(2 * draw));

  // Sweeping orbital arc, 140 degrees, horizon dipping as it goes.
  const arc = easeInOutCubic(span(local, 0, duration)) * 2.45 - 1.22;
  const radius = 12.5 - span(local, 20, duration * 0.75) * 3.4;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(Math.sin(arc) * radius, 2.6 + Math.sin(t * 0.6) * 0.3, Math.cos(arc) * radius),
      lookAt: new THREE.Vector3(0, 1.0, 0),
      fov: 44,
    },
    [Math.sin(t * 1.9) * 0.025, Math.cos(t * 1.5) * 0.02],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const CarcassScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 44, near: 0.1, far: 80, position: [0, 2.6, 12.5] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <CarcassInner {...props} />
  </ThreeCanvas>
);
