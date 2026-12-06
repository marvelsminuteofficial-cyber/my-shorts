import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeBurst, makeEpisodeLights, makeGlowSprite, makeSpray, poseCamera, shake } from "../rig";
import {
  makeBomb,
  makeField,
} from "../subjects";
import { easeInOutCubic, span } from "../textures";

/**
 * IMPACT — bomb no. 2. No parachute: it comes down fast and digs its own hole in
 * the January mud, five feet deep and nine feet wide. A whip-pan follows the bomb
 * to the ground; the hit buys a coral flash and a decaying shake.
 */

const HIT = 58;

export type SceneProps = { local: number; duration: number };

const ImpactInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, ATMO.dawnSky, 20, 120);
    scene.background = new THREE.Color(ATMO.dawnHigh);
  }, [scene]);

  const build = useMemo(() => {
    const field = makeField({ size: 120, dawn: true });

    const bomb = makeBomb();
    bomb.group.position.set(0, 26, 0);
    bomb.group.scale.setScalar(1.1);

    // The crater: a dish pressed into the mud, plus a spoil rim.
    const crater = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.42),
      new THREE.MeshStandardMaterial({ map: undefined, color: "#33291A", roughness: 1 }),
    );
    crater.rotation.x = Math.PI;
    crater.position.y = -0.4;
    crater.scale.set(1, 0.55, 0.8);

    // The collapsed parachute pack, thrown clear.
    const pack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.7, 12),
      new THREE.MeshStandardMaterial({ color: "#7E8B9E", roughness: 0.6 }),
    );
    pack.position.set(1.6, 0.25, 1.2);
    pack.rotation.set(1.2, 0.6, 0.4);

    const mudColumn = makeBurst({
      count: 190,
      origin: [0, 0.6, 0],
      power: 9,
      seed: 111,
      color: "#8A7448",
      size: 0.2,
      gravity: -12,
      life: 2.0,
    });
    const splatter = makeSpray({
      count: 80,
      origin: [0, 0.2, 0],
      velocity: [4, 3.4, 4],
      gravity: -8,
      size: 0.15,
      color: "#6B5A3A",
      opacity: 0.55,
      life: 1.6,
      seed: 112,
    });
    const flash = makeGlowSprite("#FFE9C8", 5.0, 0.0);

    const lights = makeEpisodeLights({
      sky: ATMO.dawnSky,
      ground: ATMO.field,
      rimColor: "#FFD9A0",
      keyAngle: 0.3,
    });
    lights.alarm.position.set(0, 1.2, 0);

    const group = new THREE.Group();
    group.add(field.group, crater, pack, bomb.group, mudColumn.points, splatter.points, flash, lights.group);
    return { group, field, bomb, crater, pack, mudColumn, splatter, flash, lights };
  }, []);

  const t = local / 30;
  build.field.update(t);
  build.mudColumn.update(t, HIT / 30);
  build.splatter.update(t);
  build.splatter.points.visible = local > HIT;

  // The fall: a hard tumble, faster as it nears the mud.
  const fall = easeInOutCubic(span(local, 0, HIT - 6));
  const y = 26 - fall * 24.5;
  build.bomb.group.position.set(Math.sin(t * 2.6) * 0.4, y, 0);
  build.bomb.group.rotation.set(y * 0.06, y * 0.04, y * 0.09);

  // The hit: flash, buried angle, ejecta.
  const hit = span(local, HIT, HIT + 4);
  build.flash.material.opacity = hit * (1 - span(local, HIT + 4, HIT + 10)) * 0.95;
  build.flash.scale.setScalar(4 + hit * 3);
  build.lights.alarm.intensity = hit * 12;
  const buried = span(local, HIT, HIT + 30);
  build.bomb.group.position.y = 26 - 24.5 + buried * 0.9;
  build.bomb.group.rotation.set(0.75 + buried * 0.05, 0.3, 0.4);
  const packThrow = span(local, HIT, HIT + 40);
  build.pack.position.set(1.6 + packThrow * 4.5, 0.25 + Math.sin(packThrow * Math.PI) * 2.4, 1.2 + packThrow * 2.0);
  build.pack.rotation.x += 0.05;

  // Whip-pan: from high above down to ground level as the bomb lands.
  const arc = easeInOutCubic(local / duration);
  const [sx, sy] = shake(local, HIT, 0.42);
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        Math.sin(-2.4 + arc * 1.1) * 8.5,
        21 - 19.6 * arc,
        Math.cos(-2.4 + arc * 1.1) * 8.5 - 1,
      ),
      lookAt: new THREE.Vector3(0, y - 0.4 + arc * 1.4, 0),
      fov: 52,
    },
    [sx, sy],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const ImpactScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 52, near: 0.1, far: 240, position: [-6, 21, 8] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <ImpactInner {...props} />
  </ThreeCanvas>
);