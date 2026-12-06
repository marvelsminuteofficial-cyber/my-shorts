import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeEpisodeLights, makeGlowSprite, makeSpray, poseCamera } from "../rig";
import {
  makeBomber,
  makeBomb,
} from "../subjects";
import { easeInOutCubic, span } from "../textures";

/**
 * RELEASE — aft bay, 9,000 feet, first light. The accident does what a drop
 * would: the safing pins shear, the arming rod rips out of the bomb, and the
 * weapon tumbles away from the airframe. The camera starts macro on the bay and
 * follows the bomb out into the dawn.
 */

const RIP = 24;

export type SceneProps = { local: number; duration: number };

const ReleaseInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, ATMO.dawnSky, 14, 90);
    scene.background = new THREE.Color(ATMO.dawnHigh);
  }, [scene]);

  const build = useMemo(() => {
    const bomber = makeBomber();
    bomber.group.position.set(0, 0, 0);
    bomber.group.rotation.y = 0.2;

    // Bomb bay doors hanging open under the fuselage.
    const doorMat = new THREE.MeshStandardMaterial({ color: "#8E9BB0", roughness: 0.6, metalness: 0.5 });
    const doorL = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 2.4), doorMat);
    doorL.position.set(-0.85, -1.75, -2.4);
    const doorR = doorL.clone();
    doorR.position.x = 0.85;

    const bomb1 = makeBomb();
    bomb1.group.position.set(0, -1.15, -2.4);
    const bomb2 = makeBomb();
    bomb2.group.position.set(0, -1.15, -3.6);

    // The pin spark: a bright pop where the safing pin shears.
    const pinSpark = makeGlowSprite("#FFF0C8", 0.9, 0.0);

    const shards = makeSpray({
      count: 60,
      origin: [0, -1.6, -2.4],
      velocity: [2.4, 1.6, 3.0],
      gravity: -0.5,
      size: 0.08,
      color: "#D8E4F2",
      opacity: 0.5,
      life: 1.5,
      seed: 71,
    });
    const dawnMotes = makeSpray({
      count: 120,
      origin: [0, 2, 6],
      velocity: [2.0, 0.4, -2.0],
      gravity: 0,
      size: 0.07,
      color: "#F3E3BE",
      opacity: 0.45,
      life: 3.0,
      seed: 72,
    });

    const lights = makeEpisodeLights({
      sky: ATMO.dawnSky,
      ground: ATMO.field,
      rimColor: "#FFD9A0",
      keyAngle: 0.35,
    });

    const group = new THREE.Group();
    group.add(
      bomber.group, doorL, doorR,
      bomb1.group, bomb2.group, pinSpark,
      shards.points, dawnMotes.points, lights.group,
    );
    return { group, bomber, doorL, doorR, bomb1, bomb2, pinSpark, shards, dawnMotes };
  }, []);

  const t = local / 30;
  build.shards.update(t);
  build.dawnMotes.update(t);
  const blink = (phase: number): number => (Math.sin(t * 2.6 + phase) > 0.86 ? 0.95 : 0.06);
  build.bomber.portStrobe.material.opacity = blink(0);
  build.bomber.starStrobe.material.opacity = blink(Math.PI);
  build.bomber.bellyGlow.material.opacity = 0.5;

  // Bay doors swing down and open.
  const open = span(local, 6, 34);
  build.doorL.rotation.z = open * 0.7;
  build.doorR.rotation.z = -open * 0.7;
  build.doorL.position.y = -1.75 - open * 0.9;
  build.doorR.position.y = -1.75 - open * 0.9;

  // The rod rips out of the bomb and the bomb falls away.
  const rip = span(local, RIP - 6, RIP + 40);
  build.bomb1.rod.position.y = -1.1 - rip * 1.9;
  build.bomb1.rod.rotation.x = rip * 1.4;
  build.bomb1.group.position.set(
    0,
    -1.15 - easeInOutCubic(rip) * 3.4,
    -2.4 - easeInOutCubic(rip) * 3.0,
  );
  build.bomb1.group.rotation.set(rip * 0.5, rip * 0.9, rip * 0.35);
  build.pinSpark.position.set(0.2, -1.5, -2.4);
  const spark = span(local, RIP - 4, RIP + 2);
  build.pinSpark.material.opacity = spark * (1 - span(local, RIP + 2, RIP + 14));

  // The second bomb starts to stir in the forward bay.
  const stir = span(local, duration - 26, duration);
  build.bomb2.group.position.set(0, -1.15 - stir * 0.7, -3.6 - stir * 0.6);
  build.bomb2.group.rotation.z = stir * 0.25;

  build.bomber.group.rotation.y = 0.2 + Math.sin(t * 0.6) * 0.02;

  // Macro on the bay, then follow the bomb out into open sky.
  const arc = easeInOutCubic(local / duration);
  const radius = 5.5 + 12 * arc;
  poseCamera(camera as THREE.PerspectiveCamera, {
    position: new THREE.Vector3(
      Math.sin(-1.9 + arc * 1.2) * radius,
      0.4 + arc * 1.6,
      Math.cos(-1.9 + arc * 1.2) * radius - 1.0,
    ),
    lookAt: new THREE.Vector3(0, -1.4 - arc * 1.4, -2.4 - arc * 1.5),
    fov: 44 + arc * 6,
  });

  return <primitive object={build.group} dispose={null} />;
};

export const ReleaseScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 44, near: 0.1, far: 200, position: [-3, 1, 4] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <ReleaseInner {...props} />
  </ThreeCanvas>
);