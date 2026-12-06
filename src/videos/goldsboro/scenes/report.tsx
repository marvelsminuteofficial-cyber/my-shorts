import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { applyFog, makeEpisodeLights, makeSpray, poseCamera } from "../rig";
import {
  makeArmSafeSwitch,
  makeDesk,
} from "../subjects";
import { easeInOutCubic, span } from "../textures";

/**
 * REPORT — the receipt. A dim room, a desk lamp, the typed pages of the Sandia
 * reassessment, and the switch that started it all sitting on the bench beside
 * them. Push-in on the page, then the switch, as the lamp flickers once.
 */

export type SceneProps = { local: number; duration: number };

const ReportInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, "#0B1220", 6, 34);
    scene.background = new THREE.Color("#0B1220");
  }, [scene]);

  const build = useMemo(() => {
    const desk = makeDesk();
    desk.group.position.set(0, -0.4, 0);

    const switchUnit = makeArmSafeSwitch("SAFE");
    switchUnit.group.position.set(-2.4, 0.05, -0.4);
    switchUnit.group.scale.setScalar(0.7);

    const motes = makeSpray({
      count: 110,
      origin: [2.2, 2.4, -0.6],
      velocity: [0.5, -2.4, 0.5],
      gravity: 0,
      size: 0.05,
      color: "#FFE8BC",
      opacity: 0.65,
      life: 2.6,
      seed: 141,
    });

    const lights = makeEpisodeLights({
      sky: "#131C2E",
      ground: "#05080F",
      rimColor: "#7DD3FC",
      keyAngle: -0.4,
    });
    lights.key.intensity = 0.55;
    lights.rim.intensity = 0.7;
    lights.fill.intensity = 0.3;

    const group = new THREE.Group();
    group.add(desk.group, switchUnit.group, motes.points, lights.group);
    return { group, desk, switchUnit, motes };
  }, []);

  const t = local / 30;
  build.motes.update(t);

  // The lamp flickers once, as a fluorescent ballast would.
  const flicker = span(local, 30, 34) * (1 - span(local, 34, 44));
  build.desk.lampGlow.material.opacity = 0.92 - flicker * 0.5;

  // The drum holds SAFE; the paper holds the words.
  const warm = span(local, 6, 30);
  build.switchUnit.glow.material.opacity = warm * 0.35;
  (build.switchUnit.drum.material as THREE.MeshStandardMaterial).emissive = new THREE.Color("#8FD6A0");
  (build.switchUnit.drum.material as THREE.MeshStandardMaterial).emissiveIntensity = warm * 0.4;

  // Push-in across the desk from the lamp toward the pages and the switch.
  const arc = easeInOutCubic(local / duration);
  poseCamera(camera as THREE.PerspectiveCamera, {
    position: new THREE.Vector3(
      2.4 - arc * 3.4,
      2.6 - arc * 1.5,
      5.6 - arc * 3.4,
    ),
    lookAt: new THREE.Vector3(-0.4 - arc * 1.4, 0.2, -0.6),
    fov: 42,
  });

  return <primitive object={build.group} dispose={null} />;
};

export const ReportScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 42, near: 0.1, far: 90, position: [2.4, 2.6, 5.6] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <ReportInner {...props} />
  </ThreeCanvas>
);