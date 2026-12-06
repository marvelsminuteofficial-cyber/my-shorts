import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeEpisodeLights, makeGlowSprite, makeSpray, poseCamera } from "../rig";
import {
  makeBomb,
  makeField,
  makeParachute,
} from "../subjects";
import { easeInOutCubic, span } from "../textures";

/**
 * PARACHUTE — bomb no. 1 lands soft. The chute blooms, the bomb floats down into
 * the January field and stands upright with its nose eighteen inches in the
 * soil, canopy caught on the pines. The camera drops from above the descent to a
 * low hero angle on the standing bomb.
 */

const TOUCHDOWN = 108;

export type SceneProps = { local: number; duration: number };

const ParachuteInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, "#5E93BC", 18, 110);
    scene.background = new THREE.Color("#5E93BC");
  }, [scene]);

  const build = useMemo(() => {
    const field = makeField({ size: 130, dawn: true });
    const chute = makeParachute(2.2);
    chute.group.position.set(0, 18, 0);
    const bomb = makeBomb();
    bomb.group.position.set(0, 18 - 2.4, 0);

    const touchdownMotes = makeSpray({
      count: 70,
      origin: [0, 0.2, 0],
      velocity: [3.4, 1.6, 3.4],
      gravity: -1.2,
      size: 0.12,
      color: "#D8C49A",
      opacity: 0.5,
      life: 1.4,
      seed: 91,
    });

    const sun = makeGlowSprite("#FFF0CC", 24, 0.4);
    sun.position.set(-40, 30, -60);

    const lights = makeEpisodeLights({
      sky: ATMO.dawnSky,
      ground: ATMO.field,
      rimColor: "#FFD9A0",
      keyAngle: 0.25,
    });

    const group = new THREE.Group();
    group.add(field.group, chute.group, bomb.group, touchdownMotes.points, sun, lights.group);
    return { group, field, chute, bomb, touchdownMotes };
  }, []);

  const t = local / 30;
  build.field.update(t);
  build.touchdownMotes.update(t);

  // Descent, then settle: the canopy checks the fall near the ground.
  const fall = easeInOutCubic(span(local, 0, TOUCHDOWN));
  const settled = span(local, TOUCHDOWN, TOUCHDOWN + 22);
  const bombY = 15.6 - fall * 15.4 + settled * 0.35;
  build.bomb.group.position.set(
    Math.sin(t * 0.9) * 0.18,
    bombY,
    Math.sin(t * 0.7) * 0.12,
  );
  build.bomb.group.rotation.set(Math.sin(t * 0.8) * 0.04, Math.sin(t * 0.6) * 0.05, Math.cos(t * 0.7) * 0.03);
  build.chute.group.position.set(
    Math.sin(t * 0.9) * 0.3,
    bombY + 2.5,
    Math.sin(t * 0.7) * 0.25,
  );
  build.chute.update(t, 1);
  // The canopy collapses onto the tree line after touchdown.
  const collapse = span(local, TOUCHDOWN + 20, duration);
  build.chute.group.scale.setScalar(1 - collapse * 0.25);
  build.chute.group.position.x = collapse * 5.5;
  build.chute.group.position.z = collapse * 3.0;

  build.touchdownMotes.points.visible = local > TOUCHDOWN - 6;

  // Camera: high follow, then drop to a low hero tilt on the standing bomb.
  const arc = easeInOutCubic(local / duration);
  const radius = 16 - 6.5 * arc;
  poseCamera(camera as THREE.PerspectiveCamera, {
    position: new THREE.Vector3(
      Math.sin(-2.0 + arc * 1.5) * radius,
      13 - 11.6 * arc,
      Math.cos(-2.0 + arc * 1.5) * radius,
    ),
    lookAt: new THREE.Vector3(0, bombY - 0.6 + arc * 0.5, 0),
    fov: 48,
  });

  return <primitive object={build.group} dispose={null} />;
};

export const ParachuteScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 48, near: 0.1, far: 240, position: [-12, 13, 10] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <ParachuteInner {...props} />
  </ThreeCanvas>
);