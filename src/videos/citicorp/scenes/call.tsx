import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { STUDIO } from "../palette";
import { applyFog, makeSpray, makeStudioLights, poseCamera } from "../rig";
import { easeOutExpo, span } from "../textures";

/**
 * CALL — the question. An engineer's desk diorama: a phone, papers, a lamp, and a
 * standing wind-rose with one amber arrow driven into the corner at 45 degrees.
 * Crash zoom onto the rose, then a slow push.
 */
export type SceneProps = { local: number; duration: number };

const CallInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => applyFog(scene, 6, 30), [scene]);

  const build = useMemo(() => {
    const group = new THREE.Group();

    // Desk.
    const wood = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#152238"),
      roughness: 0.7,
      emissive: new THREE.Color("#101E36"),
      emissiveIntensity: 0.5,
    });
    const desk = new THREE.Mesh(new THREE.BoxGeometry(7, 0.32, 3.4), wood);
    desk.position.set(0, 2.3, 0);
    group.add(desk);
    for (const [x, z] of [[-3.1, -1.3], [3.1, -1.3], [-3.1, 1.3], [3.1, 1.3]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.3, 0.22), wood);
      leg.position.set(x, 1.15, z);
      group.add(leg);
    }

    // Rotary phone: base + handset.
    const phoneMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#1B2A44"),
      roughness: 0.45,
      emissive: new THREE.Color(STUDIO.cyanDim),
      emissiveIntensity: 0.5,
    });
    const phone = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.34, 0.85), phoneMat);
    phone.position.set(-1.7, 2.64, 0.2);
    group.add(phone);
    const handset = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.16, 0.3), phoneMat);
    handset.position.set(-1.7, 2.9, 0.2);
    group.add(handset);

    // Loose papers.
    const paperMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#94A7C4"),
      roughness: 0.9,
      emissive: new THREE.Color("#3D4F6E"),
      emissiveIntensity: 0.35,
    });
    for (let i = 0; i < 5; i += 1) {
      const sheet = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.02, 0.8), paperMat);
      sheet.position.set(0.7 + (i % 2) * 0.16, 2.48 + i * 0.022, 0.5 + i * 0.09);
      sheet.rotation.y = 0.2 + i * 0.11;
      group.add(sheet);
    }

    // Lamp: stem, shade, and the actual light.
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 1.2, 8), phoneMat);
    stem.position.set(2.5, 3.0, -0.9);
    group.add(stem);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.5, 14, 1, true), phoneMat);
    shade.position.set(2.5, 3.75, -0.9);
    group.add(shade);
    const lamp = new THREE.PointLight(STUDIO.amber, 3.2, 9, 1.6);
    lamp.position.set(2.5, 3.5, -0.7);
    group.add(lamp);

    // The wind-rose: a standing square frame, muted N/E/S/W arrows, one amber
    // arrow driven diagonally into the corner — the quartering wind.
    const frameMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(STUDIO.steelLift),
      roughness: 0.4,
      metalness: 0.5,
      emissive: new THREE.Color("#1E5F86"),
      emissiveIntensity: 0.5,
    });
    const rose = new THREE.Group();
    const bar = 1.5;
    for (const rot of [0, Math.PI / 2]) {
      const edge = new THREE.Mesh(new THREE.BoxGeometry(bar, 0.06, 0.06), frameMat);
      edge.rotation.z = rot;
      rose.add(edge);
    }
    rose.position.set(-0.4, 4.35, -0.4);
    rose.rotation.y = -0.34;
    rose.rotation.x = 0.12;
    group.add(rose);

    const arrowMat = new THREE.MeshBasicMaterial({ color: STUDIO.muted });
    const quarterMat = new THREE.MeshBasicMaterial({ color: STUDIO.amber });
    for (const [dx, dy, mat] of [
      [0, 0.62, arrowMat],
      [0, -0.62, arrowMat],
      [0.62, 0, arrowMat],
      [-0.62, 0, arrowMat],
      [0.44, 0.44, quarterMat],
    ] as [number, number, THREE.MeshBasicMaterial][]) {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.5, 8), mat);
      shaft.rotation.z = Math.PI / 2 - Math.atan2(dy, dx);
      shaft.position.set(dx * 0.72, dy * 0.72, 0.05);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 10), mat);
      tip.rotation.z = Math.PI / 2 - Math.atan2(dy, dx);
      tip.position.set(dx * 1.04, dy * 1.04, 0.05);
      rose.add(shaft, tip);
    }

    const lights = makeStudioLights();
    // Dust drifting through the lamp cone.
    const dust = makeSpray({
      count: 70,
      origin: [2.2, 2.6, -0.6],
      spread: [3.2, 2.6, 2.2],
      velocity: [0.6, 0.9, 0.6],
      gravity: 0.06,
      size: 0.05,
      color: "#D9B87A",
      opacity: 0.4,
      life: 3.0,
      seed: 88,
    });
    group.add(lights.group, dust.points);

    return { group, rose, lamp, dust };
  }, []);

  const t = local / 30;
  build.dust.update(t, 1 / 30);
  build.lamp.intensity = 2.9 + 0.5 * Math.sin(t * 7.3) * Math.sin(t * 2.1);
  build.rose.rotation.z = Math.sin(t * 1.1) * 0.02;

  // Crash zoom onto the rose in 9 frames, then a slow push.
  const slam = easeOutExpo(span(local, 0, 9));
  const creep = span(local, 10, duration) * 1.4;
  const z = 13.5 - slam * 7.4 - creep;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        1.4 - slam * 1.8 + Math.sin(t * 0.9) * 0.35,
        3.4 + slam * 0.7,
        z,
      ),
      lookAt: new THREE.Vector3(-0.4, 4.35, -0.4),
      fov: 44,
    },
    [Math.sin(t * 1.8) * 0.01, Math.cos(t * 1.4) * 0.008],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const CallScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 44, near: 0.1, far: 60, position: [1.4, 3.4, 13.5] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <CallInner {...props} />
  </ThreeCanvas>
);
