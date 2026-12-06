import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeEpisodeLights, makeGlowSprite, makeSpray, poseCamera } from "../rig";
import {
  makeArmSafeSwitch,
} from "../subjects";
import { easeInOutCubic, span } from "../textures";

/**
 * FUSE — the mechanism, cut open. Once the arming rod is out, the Mark 39 runs
 * its own firing chain: a generator spins up, a 42-second timer counts down, a
 * high-voltage thermal battery charges, and a crush switch waits on the nose.
 * Cyan light passes along the chain in order; the sequencer hand sweeps a full
 * circle. The camera pushes through the open shell from tail to nose.
 */

/** Stages in frames: each component lights in order. */
const T_ROD = 8;
const T_GEN = 26;
const T_TIMER = 40;
const T_BATT = 58;
const T_SWITCH = 78;
const T_XUNIT = 108;
const T_CRUSH = 126;

export type SceneProps = { local: number; duration: number };

const FuseInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, "#4E7FA8", 12, 70);
    scene.background = new THREE.Color("#4E7FA8");
  }, [scene]);

  const build = useMemo(() => {
    const shellMat = new THREE.MeshStandardMaterial({
      color: "#AEB9CC",
      transparent: true,
      opacity: 0.14,
      roughness: 0.35,
      metalness: 0.7,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const innerMat = new THREE.MeshStandardMaterial({ color: "#4E5A70", roughness: 0.5, metalness: 0.6 });
    const copperMat = new THREE.MeshStandardMaterial({ color: "#9A6B3A", roughness: 0.35, metalness: 0.85 });
    const wireMat = new THREE.MeshStandardMaterial({ color: "#2A3140", roughness: 0.8 });

    // Open shell: a slice of the bomb's side so the chain is visible.
    const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 3.1, 24, 1, true, 0.6, Math.PI * 1.35), shellMat);
    const noseProfile: THREE.Vector2[] = [];
    noseProfile.push(new THREE.Vector2(0.02, 0));
    noseProfile.push(new THREE.Vector2(0.3, 0.1));
    noseProfile.push(new THREE.Vector2(0.46, 0.42));
    noseProfile.push(new THREE.Vector2(0.52, 0.9));
    const noseShell = new THREE.Mesh(
      new THREE.LatheGeometry(noseProfile, 20, 0.6, Math.PI * 1.35),
      shellMat,
    );
    noseShell.position.y = 1.5;
    const noseCap = new THREE.Mesh(new THREE.LatheGeometry(noseProfile, 20, 0.6, Math.PI * 0.5), innerMat);
    noseCap.position.y = 1.5;

    // 1. Arming rod, aft.
    const rod = new THREE.Group();
    const rodBar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 8), innerMat);
    rod.add(rodBar);
    rod.position.y = -1.85;

    // 2. Bisch generator (single-pulse dynamo).
    const gen = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.5, 14), copperMat);
    gen.position.y = -1.2;

    // 3. MC-543 timer: drum + sweeping hand.
    const timer = new THREE.Group();
    const timerDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.24, 20), copperMat);
    timer.add(timerDrum);
    const timerHand = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.03), new THREE.MeshStandardMaterial({ color: "#E8EEF6", emissive: "#FFFFFF", emissiveIntensity: 0.2, roughness: 0.4 }));
    timerHand.position.y = 0.14;
    timer.add(timerHand);
    timer.position.y = -0.4;

    // 4. MC-641 high-voltage thermal battery.
    const battery = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.7, 14), innerMat);
    battery.position.y = 0.45;

    // 5. The MC-772 Arm/Safe switch, mid-body.
    const switchUnit = makeArmSafeSwitch("SAFE");
    switchUnit.group.position.set(0.05, 0.05, 0.35);
    switchUnit.group.scale.setScalar(0.55);

    // 6. X-unit capacitor bank.
    const xunit = new THREE.Group();
    for (let i = 0; i < 4; i += 1) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.42, 12), innerMat);
      cap.position.set(-0.24 + i * 0.16, 1.05, 0.2);
      xunit.add(cap);
    }
    const xunitGlow = makeGlowSprite(ATMO.cyan, 1.1, 0.0);
    xunitGlow.position.y = 1.05;
    xunit.add(xunitGlow);

    // 7. Crush switch on the nose.
    const crush = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), copperMat);
    crush.position.set(0, 2.35, 0.25);

    // Wires between stages, each with its own emissive material.
    const wireSpecs: [number, number][] = [
      [-1.5, -1.2],
      [-1.2, -0.4],
      [-0.4, 0.45],
      [0.45, 1.05],
      [1.05, 2.35],
    ];
    const wires: THREE.Mesh[] = [];
    for (const [y0, y1] of wireSpecs) {
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, Math.abs(y1 - y0) || 0.1, 6), wireMat.clone());
      wire.position.set(0.18, (y0 + y1) / 2, 0.18);
      wires.push(wire);
    }

    const dust = makeSpray({
      count: 90,
      origin: [0, 0, 3],
      velocity: [1.0, 0.6, -1.0],
      gravity: 0,
      size: 0.06,
      color: "#DCE9F7",
      opacity: 0.4,
      life: 3.2,
      seed: 81,
    });

    const lights = makeEpisodeLights({
      sky: ATMO.dawnSky,
      ground: ATMO.field,
      rimColor: "#7DD3FC",
      keyAngle: 0.5,
    });

    const group = new THREE.Group();
    group.add(
      shell, noseShell, noseCap,
      rod, gen, timer, battery, switchUnit.group, xunit, crush,
      ...wires, dust.points, lights.group,
    );
    return { group, shell, rod, gen, timer, timerDrum, timerHand, battery, switchUnit, xunit, xunitGlow, crush, wires, dust };
  }, []);

  const t = local / 30;
  build.dust.update(t);

  // The rod pulls out, the generator spins, the timer counts.
  build.rod.position.y = -1.85 - span(local, T_ROD, T_ROD + 30) * 0.8;
  build.rod.rotation.y = span(local, T_ROD, T_ROD + 30) * 2.4;
  const genHeat = span(local, T_GEN, T_GEN + 20);
  (build.gen.material as THREE.MeshStandardMaterial).emissive = new THREE.Color(ATMO.cyan);
  (build.gen.material as THREE.MeshStandardMaterial).emissiveIntensity = genHeat * 1.4 + Math.sin(t * 14) * 0.15 * genHeat;
  build.gen.rotation.y = t * (2 + genHeat * 26);

  // The 42-second timer: the hand sweeps a complete circle.
  const timerRun = span(local, T_TIMER, T_TIMER + 52);
  build.timerHand.rotation.y = timerRun * Math.PI * 2;
  (build.timerDrum.material as THREE.MeshStandardMaterial).emissive = new THREE.Color(ATMO.cyan);
  (build.timerDrum.material as THREE.MeshStandardMaterial).emissiveIntensity = timerRun * 0.7;

  // The high-voltage battery charges.
  const charge = span(local, T_BATT, T_BATT + 46);
  (build.battery.material as THREE.MeshStandardMaterial).emissive = new THREE.Color(ATMO.cyan);
  (build.battery.material as THREE.MeshStandardMaterial).emissiveIntensity = charge * 1.5;

  // The switch: the one part that never lights. Its drum reads SAFE.
  const [safeGlow] = [span(local, T_SWITCH, T_SWITCH + 20)];
  build.switchUnit.glow.material.opacity = safeGlow * 0.5;
  (build.switchUnit.drum.material as THREE.MeshStandardMaterial).emissive = new THREE.Color("#8FD6A0");
  (build.switchUnit.drum.material as THREE.MeshStandardMaterial).emissiveIntensity = safeGlow * 0.5;

  // Current never reaches the X-unit: its wires stay dead, the bank stays dark,
  // and the crush switch waits on the nose.
  build.xunitGlow.material.opacity = span(local, T_XUNIT, T_XUNIT + 8) * 0.12 * (1 - span(local, T_XUNIT + 10, T_XUNIT + 40));
  const crush = span(local, T_CRUSH, T_CRUSH + 14);
  build.crush.position.y = 2.35 - crush * 0.1;
  (build.crush.material as THREE.MeshStandardMaterial).emissive = new THREE.Color("#8FD6A0");
  (build.crush.material as THREE.MeshStandardMaterial).emissiveIntensity = crush * 0.8;

  // Wires carry the chain in order: each segment lights when its stage fires.
  const stages = [T_ROD, T_GEN, T_TIMER, T_BATT, T_XUNIT];
  build.wires.forEach((wire, i) => {
    const on = span(local, stages[i], stages[i] + 14) * (1 - span(local, stages[i] + 26, stages[i] + 40));
    (wire.material as THREE.MeshStandardMaterial).emissive = new THREE.Color(ATMO.cyan);
    (wire.material as THREE.MeshStandardMaterial).emissiveIntensity = on * 1.2;
  });

  build.shell.rotation.y = Math.sin(t * 0.4) * 0.06;

  // Push through the shell from tail to nose, with a slow 110-degree orbit.
  const arc = easeInOutCubic(local / duration);
  const radius = 7.5 - 3.4 * arc;
  poseCamera(camera as THREE.PerspectiveCamera, {
    position: new THREE.Vector3(
      Math.sin(-2.6 + arc * 1.95) * radius,
      1.4 - arc * 0.9,
      Math.cos(-2.6 + arc * 1.95) * radius,
    ),
    lookAt: new THREE.Vector3(0, 0.4 - arc * 0.5, 0),
    fov: 46,
  });

  return <primitive object={build.group} dispose={null} />;
};

export const FuseScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 46, near: 0.1, far: 160, position: [-5, 1.4, 6] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <FuseInner {...props} />
  </ThreeCanvas>
);