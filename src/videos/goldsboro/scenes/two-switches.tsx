import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeEpisodeLights, makeSpray, poseCamera } from "../rig";
import {
  makeArmSafeSwitch,
  makeField,
} from "../subjects";
import { easeInOutCubic, span } from "../textures";

/**
 * TWO SWITCHES — the receipt scene. On the mud-stained tarpaulin: bomb no. 1's
 * switch reads SAFE with its clock at forty-two of forty-two seconds; bomb no.
 * 2's switch came out of the mud reading ARM with its clock stopped at twelve.
 * The camera orbits the pair and settles on the ARM drum.
 */

export type SceneProps = { local: number; duration: number };

const TwoSwitchesInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, ATMO.dawnSky, 14, 70);
    scene.background = new THREE.Color(ATMO.dawnHigh);
  }, [scene]);

  const build = useMemo(() => {
    const field = makeField({ size: 80, dawn: true });

    // Tarpaulin on the churned ground.
    const tarp = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 8, 12, 8),
      new THREE.MeshStandardMaterial({ color: "#2A3140", roughness: 1 }),
    );
    tarp.rotation.x = -Math.PI / 2;
    tarp.position.y = 0.06;
    // a few wrinkles
    const pos = tarp.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i += 1) {
      pos.setZ(i, Math.sin(i * 0.7) * 0.04 + Math.cos(i * 1.3) * 0.03);
    }
    pos.needsUpdate = true;

    const switchA = makeArmSafeSwitch("SAFE");
    switchA.group.position.set(-1.9, 0.75, 0.4);
    switchA.group.scale.setScalar(1.5);
    const switchB = makeArmSafeSwitch("ARM");
    switchB.group.position.set(1.9, 0.75, 0.4);
    switchB.group.scale.setScalar(1.5);

    // Two clocks: drum + hand. A has swept the full 42 s; B stopped at 12 s.
    const makeClock = (fraction: number): { group: THREE.Group; hand: THREE.Mesh } => {
      const group = new THREE.Group();
      const drum = new THREE.Mesh(
        new THREE.CylinderGeometry(0.8, 0.8, 0.16, 26),
        new THREE.MeshStandardMaterial({ color: "#C9D2DE", roughness: 0.4, metalness: 0.6 }),
      );
      group.add(drum);
      const ticks: THREE.Mesh[] = [];
      for (let i = 0; i < 42; i += 1) {
        const tick = new THREE.Mesh(
          new THREE.BoxGeometry(i % 7 === 0 ? 0.14 : 0.07, 0.02, i % 7 === 0 ? 0.3 : 0.16),
          new THREE.MeshStandardMaterial({ color: "#3A4457", roughness: 0.6 }),
        );
        const a = (i / 42) * Math.PI * 2;
        tick.position.set(Math.cos(a) * 0.62, 0.09, -Math.sin(a) * 0.62);
        tick.rotation.y = a;
        ticks.push(tick);
        group.add(tick);
      }
      const hand = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.03, 0.62),
        new THREE.MeshStandardMaterial({ color: "#1B2230", roughness: 0.5 }),
      );
      hand.position.set(Math.cos(fraction * Math.PI * 2) * 0.3, 0.1, -Math.sin(fraction * Math.PI * 2) * 0.3);
      hand.rotation.y = -fraction * Math.PI * 2;
      group.add(hand);
      return { group, hand };
    };
    const clockA = makeClock(1.0);
    clockA.group.position.set(-1.9, 0.35, 2.4);
    const clockB = makeClock(12 / 42);
    clockB.group.position.set(1.9, 0.35, 2.4);

    // A brass probe laid across the tarp.
    const probe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 3.4, 8),
      new THREE.MeshStandardMaterial({ color: "#B78A3A", roughness: 0.35, metalness: 0.8 }),
    );
    probe.rotation.set(0, 0.4, Math.PI / 2);
    probe.position.set(0, 0.2, 4.0);

    const motes = makeSpray({
      count: 60,
      origin: [0, 1, 4],
      velocity: [1.2, 0.4, -1.2],
      gravity: 0,
      size: 0.06,
      color: "#F3E3BE",
      opacity: 0.4,
      life: 3.0,
      seed: 121,
    });

    const lights = makeEpisodeLights({
      sky: ATMO.dawnSky,
      ground: ATMO.field,
      rimColor: "#FFD9A0",
      keyAngle: 0.4,
    });
    lights.alarm.position.set(1.9, 1.2, 0.4);

    const group = new THREE.Group();
    group.add(
      field.group, tarp,
      switchA.group, switchB.group, clockA.group, clockB.group, probe,
      motes.points, lights.group,
    );
    return { group, switchA, switchB, clockA, clockB, motes, lights };
  }, []);

  const t = local / 30;
  build.motes.update(t);

  // The SAFE drum breathes green; the ARM drum burns coral. One failure colour.
  const warm = span(local, 4, 30);
  build.switchA.glow.material.opacity = warm * 0.45;
  (build.switchA.drum.material as THREE.MeshStandardMaterial).emissive = new THREE.Color("#8FD6A0");
  (build.switchA.drum.material as THREE.MeshStandardMaterial).emissiveIntensity = warm * 0.5;
  build.switchB.glow.material.opacity = warm * (0.6 + Math.sin(t * 3.4) * 0.12);
  (build.switchB.drum.material as THREE.MeshStandardMaterial).emissive = new THREE.Color(ATMO.coral);
  (build.switchB.drum.material as THREE.MeshStandardMaterial).emissiveIntensity = warm * 0.9;
  build.lights.alarm.intensity = warm * 5;

  // Clock B's hand jumps to its resting place, then holds: twelve seconds.
  const settle = span(local, 26, 44);
  build.clockB.hand.position.set(Math.cos((12 / 42) * Math.PI * 2 - settle * 1.4) * 0.3, 0.1, -Math.sin((12 / 42) * Math.PI * 2 - settle * 1.4) * 0.3);
  build.clockB.hand.rotation.y = -(12 / 42) * Math.PI * 2 + settle * 1.4;

  // Orbit 100 degrees around the pair, settling on the ARM drum.
  const arc = easeInOutCubic(local / duration);
  const radius = 8.5 - 3.0 * arc;
  poseCamera(camera as THREE.PerspectiveCamera, {
    position: new THREE.Vector3(
      Math.sin(-2.5 + arc * 1.75) * radius,
      3.4 - 1.9 * arc,
      Math.cos(-2.5 + arc * 1.75) * radius,
    ),
    lookAt: new THREE.Vector3(-0.5 + arc * 2.0, 0.8 - 0.15 * arc, 0.6),
    fov: 44,
  });

  return <primitive object={build.group} dispose={null} />;
};

export const TwoSwitchesScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 44, near: 0.1, far: 200, position: [-6, 3.4, 7] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <TwoSwitchesInner {...props} />
  </ThreeCanvas>
);