import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeEpisodeLights, makeGlowSprite, makeSpray, poseCamera, shake } from "../rig";
import {
  makeArmSafeSwitch,
} from "../subjects";
import { easeInOutCubic, span } from "../textures";

/**
 * THE SWITCH — the turn. A macro on the MC-772 Arm/Safe switch: its drum reads
 * SAFE, the wire runs off toward the X-unit and stays dead. For ten frames a
 * coral ray shows what twenty-eight stray volts would have released, then the
 * light dies. Push-in, slow drift, one coral event.
 */

const RAY = 74;

export type SceneProps = { local: number; duration: number };

const SwitchInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, ATMO.nightHaze, 8, 40);
    scene.background = new THREE.Color("#0D1726");
  }, [scene]);

  const build = useMemo(() => {
    // Workbench: a dark cloth over a steel bench.
    const bench = new THREE.Mesh(
      new THREE.BoxGeometry(9, 0.4, 5),
      new THREE.MeshStandardMaterial({ map: undefined, color: "#232B3A", roughness: 0.95 }),
    );
    bench.receiveShadow = true;
    bench.position.y = -1.2;

    const switchUnit = makeArmSafeSwitch("SAFE");
    switchUnit.group.position.set(-1.1, -0.05, 0.4);
    switchUnit.group.scale.setScalar(2.1);

    // The X-unit bank, waiting in shadow at the far end of the wire.
    const xunit = new THREE.Group();
    for (let i = 0; i < 5; i += 1) {
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.16, 0.7, 12),
        new THREE.MeshStandardMaterial({ color: "#3A4457", roughness: 0.5, metalness: 0.6 }),
      );
      cap.position.set(1.4 + i * 0.4, -0.62, 1.3);
      xunit.add(cap);
    }
    const xunitGlow = makeGlowSprite(ATMO.coral, 1.6, 0.0);
    xunitGlow.position.set(2.4, 0.15, 1.3);
    xunit.add(xunitGlow);

    // The ray that would have run down the wire: additive, off until RAY.
    const rayMat = new THREE.MeshBasicMaterial({
      color: ATMO.coral,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ray = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.4, 6), rayMat);
    ray.rotation.z = Math.PI / 2 - 0.35;
    ray.position.set(0.4, -0.2, 1.0);

    // Shaft of light with dust motes in it.
    const shaft = new THREE.Mesh(
      new THREE.ConeGeometry(0.8, 4.2, 18, 1, true),
      new THREE.MeshBasicMaterial({ color: "#DCE9F7", transparent: true, opacity: 0.09, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    shaft.position.set(-4.0, 2.2, -1.4);
    shaft.rotation.z = 0.35;

    const motes = makeSpray({
      count: 90,
      origin: [-2, 2, 0],
      velocity: [0.6, -1.6, 0.6],
      gravity: 0,
      size: 0.05,
      color: "#E8F1FB",
      opacity: 0.6,
      life: 3.0,
      seed: 101,
    });

    const macro = new THREE.SpotLight("#FFF3DC", 26, 12, 0.44, 0.55, 1.2);
    macro.position.set(-1.0, 3.4, -1.2);
    macro.target.position.set(-1.1, -0.05, 0.4);
    macro.castShadow = true;
    macro.shadow.mapSize.set(2048, 2048);

    const lights = makeEpisodeLights({
      sky: ATMO.nightSky,
      ground: "#050A14",
      rimColor: "#7DD3FC",
      keyAngle: -0.6,
    });
    lights.key.intensity = 2.6;
    lights.hemisphere.intensity = 2.4;
    lights.rim.intensity = 1.7;
    lights.fill.intensity = 0.7;
    lights.alarm.position.set(2.4, 0.15, 1.3);

    const group = new THREE.Group();
    group.add(bench, switchUnit.group, xunit, ray, shaft, motes.points, macro, macro.target, lights.group);
    return { group, switchUnit, xunit, xunitGlow, ray, rayMat, motes, lights };
  }, []);

  const t = local / 30;
  build.motes.update(t);

  // The one part that stays quiet: a soft green pulse on the drum.
  const safe = span(local, 6, duration);
  build.switchUnit.glow.material.opacity = safe * (0.4 + Math.sin(t * 2.2) * 0.12);
  (build.switchUnit.drum.material as THREE.MeshStandardMaterial).emissive = new THREE.Color("#8FD6A0");
  (build.switchUnit.drum.material as THREE.MeshStandardMaterial).emissiveIntensity = safe * 0.45;

  // The what-if: a coral ray for ten frames, an X-unit flare, a shake, then nothing.
  const rayOn = span(local, RAY, RAY + 10) * (1 - span(local, RAY + 10, RAY + 22));
  build.rayMat.opacity = rayOn * 0.9;
  build.xunitGlow.material.opacity = rayOn * 0.95;
  build.lights.alarm.intensity = rayOn * 14;

  const arc = easeInOutCubic(local / duration);
  const [sx, sy] = shake(local, RAY, 0.22);
  poseCamera(camera as THREE.PerspectiveCamera, {
    position: new THREE.Vector3(
      -1.35 + arc * 1.15 + Math.sin(arc * 0.9) * 0.5,
      1.15 - arc * 0.55,
      -3.1 + arc * 1.7,
    ),
    lookAt: new THREE.Vector3(-0.6 + arc * 0.5, -0.2, 0.7),
    fov: 40,
  }, [sx, sy]);

  return <primitive object={build.group} dispose={null} />;
};

export const SwitchScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 40, near: 0.1, far: 120, position: [-1.35, 1.15, -3.1] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <SwitchInner {...props} />
  </ThreeCanvas>
);