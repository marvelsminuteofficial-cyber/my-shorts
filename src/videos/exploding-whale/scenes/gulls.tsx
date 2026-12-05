import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { makeBeach, makeGull, makeWhale } from "../subjects";
import { applyFog, makeSpray, makeStudioLights, poseCamera } from "../rig";
import { easeInOutCubic, hash, span } from "../textures";

/**
 * GULLS — the plan's flaw. Seagulls were supposed to eat the leftovers; the
 * blast scared them off. A pull-back reveal: close on the scattered remains,
 * then retreat to show the empty sky and the gulls veering away.
 */
export type SceneProps = { local: number; duration: number };

const GullsInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => applyFog(scene, 9, 48), [scene]);

  const build = useMemo(() => {
    const beach = makeBeach({ duneZ: -9, seaZ: 18 });
    const remains = makeWhale({ scale: 0.8, rot: 0.2 });
    remains.group.position.set(0, 0, 0);
    remains.group.scale.set(0.9, 0.75, 0.9);
    const lights = makeStudioLights();

    // Scattered debris field around the carcass.
    const scraps = new THREE.Group();
    for (let i = 0; i < 26; i += 1) {
      const scrap = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.1 + hash(i * 3.3) * 0.22, 0),
        new THREE.MeshStandardMaterial({
          color: "#6E829E",
          roughness: 0.9,
          emissive: new THREE.Color("#1A2638"),
          emissiveIntensity: 0.8,
          flatShading: true,
        }),
      );
      const a = hash(i * 7.7) * Math.PI * 2;
      const r = 2.4 + hash(i * 11.9) * 5.5;
      scrap.position.set(Math.cos(a) * r, 0.12, Math.sin(a) * r * 0.7);
      scrap.rotation.set(hash(i * 13.1) * 3, hash(i * 17.3) * 3, 0);
      scraps.add(scrap);
    }

    // The gulls that never came down: veering away into the fog.
    const gulls: { g: THREE.Group; wings: [THREE.Mesh, THREE.Mesh]; phase: number; r: number; h: number }[] = [];
    for (let i = 0; i < 9; i += 1) {
      const g = makeGull(i % 3 === 0 ? "#42597C" : "#5E7396");
      gulls.push({
        g,
        wings: (g as THREE.Group & { wings?: [THREE.Mesh, THREE.Mesh] }).wings ?? [g.children[0] as THREE.Mesh, g.children[1] as THREE.Mesh],
        phase: hash(i * 19.7) * Math.PI * 2,
        r: 7 + hash(i * 23.1) * 5,
        h: 4.5 + hash(i * 29.3) * 3.5,
      });
      g.scale.setScalar(0.9 + hash(i * 31.9) * 0.5);
    }

    const drift = makeSpray({
      count: 60,
      origin: [0, 0.3, 0],
      spread: [8, 1.2, 5],
      velocity: [2.2, 0.7, 1.6],
      gravity: -0.15,
      size: 0.09,
      color: "#8FA6C2",
      opacity: 0.2,
      life: 2.6,
      seed: 161,
    });

    const group = new THREE.Group();
    group.add(beach.group, remains.group, lights.group, scraps, drift.points);
    gulls.forEach((item) => group.add(item.g));
    return { group, beach, remains, scraps, drift, gulls };
  }, []);

  const t = local / 30;
  build.beach.update(t);
  build.remains.update(t, 0.2);
  build.drift.update(t, 1 / 30);

  build.gulls.forEach((item, i) => {
    // Circle outward and away — gulls leaving, never landing.
    const a = item.phase + t * (0.28 + i * 0.012);
    const r = item.r + span(local, 0, duration) * 6;
    item.g.position.set(Math.cos(a) * r, item.h + Math.sin(t * 1.1 + item.phase) * 0.5, Math.sin(a) * r * 0.7 - 2);
    item.g.rotation.y = -a;
    const flap = Math.sin(t * 7 + item.phase);
    item.wings[0].rotation.z = flap * 0.5;
    item.wings[1].rotation.z = -flap * 0.5;
  });

  build.scraps.children.forEach((scrap, i) => {
    scrap.rotation.x += 0.001 + hash(i * 2.1) * 0.002;
  });

  // Pull-back reveal: tight on the remains, then retreat under the empty sky.
  const pull = easeInOutCubic(span(local, 8, duration));
  const radius = 4.6 + pull * 9.5;
  const angle = 0.4 + pull * 0.7;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(Math.sin(angle) * radius, 1.6 + pull * 3.4, Math.cos(angle) * radius),
      lookAt: new THREE.Vector3(0, 0.8 + pull * 1.4, 0),
      fov: 44 + pull * 6,
    },
    [Math.sin(t * 1.8) * 0.024, Math.cos(t * 1.4) * 0.018],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const GullsScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 44, near: 0.1, far: 90, position: [1.8, 1.6, 4.2] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <GullsInner {...props} />
  </ThreeCanvas>
);
