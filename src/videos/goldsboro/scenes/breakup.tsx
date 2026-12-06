import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeEpisodeLights, makeGlowSprite, poseCamera, shake, makeSpray } from "../rig";
import { makeBomber, makeBomb, makeParachute } from "../subjects";
import { easeInOutCubic, easeOutCubic, span } from "../textures";

/**
 * BREAKUP — the cold open. 12:35 a.m., nine thousand feet. Frame 0 is already
 * mid-spin: the fuel fire burns in the right wing root, the starboard wing is
 * tearing away, and the first bomb is already falling from the aft bay. The
 * camera sweeps a 130-degree arc from astern round to the nose as the wing
 * departs with an impact flash and shake.
 */

const TEAR = 58;

export type SceneProps = { local: number; duration: number };

const BreakupInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, ATMO.nightSky, 30, 150);
    scene.background = new THREE.Color(ATMO.nightSky);
  }, [scene]);

  const build = useMemo(() => {
    const bomber = makeBomber();
    bomber.group.position.set(0, 0, 0);
    bomber.group.rotation.z = 0.32;
    bomber.group.rotation.x = -0.12;

    const bomb1 = makeBomb();
    bomb1.group.position.set(0, 0.4, -2.6);
    const bomb2 = makeBomb();
    bomb2.group.position.set(0, -0.6, -3.4);

    const chute = makeParachute(4);

    // Wing-root fire and streaming fuel.
    const fire = makeGlowSprite("#FFB05C", 3.4, 0.9);
    fire.position.set(1.6, -0.1, 0.6);
    const fuelFlare = makeGlowSprite(ATMO.coral, 2.4, 0.0);
    fuelFlare.position.set(1.8, 0.1, 1.2);

    // Embers and fuel droplets trailing aft.
    const embers = makeSpray({
      count: 130,
      origin: [1.8, 0, 1],
      velocity: [1.4, 2.6, -6.0],
      gravity: -1.6,
      size: 0.13,
      color: "#FFB866",
      opacity: 0.85,
      life: 1.6,
      seed: 31,
    });
    const splinters = makeSpray({
      count: 70,
      origin: [0, 0, -4],
      velocity: [3.2, 1.2, -2.0],
      gravity: -0.6,
      size: 0.1,
      color: "#9FC8E8",
      opacity: 0.5,
      life: 2.6,
      seed: 33,
    });

    // Moon over the alert route.
    const moon = makeGlowSprite("#DCEBFA", 26, 0.4);
    moon.position.set(-30, 26, -80);

    const lights = makeEpisodeLights({
      sky: ATMO.nightSky,
      ground: ATMO.nightDeep,
      rimColor: "#7DD3FC",
    });
    // The moon is the key at altitude: brighter than the solar key.
    lights.key.intensity = 3.2;
    lights.alarm.position.set(2, 0.5, 1);

    const group = new THREE.Group();
    group.add(
      bomber.group,
      bomb1.group, bomb2.group, chute.group,
      fire, fuelFlare, embers.points, splinters.points, moon,
      lights.group,
    );
    return { group, bomber, bomb1, bomb2, chute, fire, fuelFlare, embers, splinters, moon, lights };
  }, []);

  const t = local / 30;
  build.embers.update(t);
  build.splinters.update(t);

  // Strobe law: wingtips blink on a slow cadence, belly glows steady.
  const blink = (phase: number): number => (Math.sin(t * 2.6 + phase) > 0.86 ? 0.95 : 0.06);
  build.bomber.portStrobe.material.opacity = blink(0);
  build.bomber.starStrobe.material.opacity = blink(Math.PI);
  build.bomber.bellyGlow.material.opacity = 0.55;

  // The wing departs: a clean tear at TEAR, then it tumbles away.
  const tear = span(local, TEAR - 8, TEAR + 34);
  const wingTumble = span(local, TEAR, TEAR + 60);
  build.bomber.wingR.position.set(
    -tear * 3.4 + wingTumble * 2.0,
    -tear * 1.4 + wingTumble * 0.4,
    -tear * 1.2 - wingTumble * 3.0,
  );
  build.bomber.wingR.rotation.z = tear * 0.5 + wingTumble * 1.3;
  build.bomber.wingR.rotation.y = wingTumble * 0.9;

  // Fire grows through the tear, then gutters.
  const flare = span(local, TEAR - 20, TEAR + 6) * (1 - span(local, TEAR + 26, TEAR + 90) * 0.65);
  build.fire.material.opacity = 0.55 + flare * 0.45;
  build.fire.scale.setScalar(3.2 + flare * 1.6 + Math.sin(t * 9) * 0.22);
  build.fuelFlare.material.opacity = span(local, TEAR, TEAR + 12) * (1 - span(local, TEAR + 16, TEAR + 60));

  // Bomb one leaves the aft bay immediately; bomb two follows later, tumbling.
  const drop1 = span(local, 6, duration);
  build.bomb1.group.position.set(
    Math.sin(t * 1.3) * 0.4,
    0.4 - drop1 * 5.5,
    -2.6 - drop1 * 5.0,
  );
  build.bomb1.group.rotation.set(drop1 * 0.8, drop1 * 1.1, drop1 * 0.5);
  const drop2 = span(local, TEAR + 10, duration);
  build.bomb2.group.position.set(
    Math.cos(t * 1.7) * 0.5,
    -0.6 - drop2 * 7.5,
    -3.4 - drop2 * 6.0,
  );
  build.bomb2.group.rotation.set(-drop2 * 1.2, drop2 * 0.7, drop2 * 1.6);

  // Bomb one's parachute blooms as it falls away.
  const chuteOpen = span(local, 96, 132);
  build.chute.group.visible = local > 96;
  build.chute.group.position.set(
    Math.sin(local / 30 * 1.3) * 0.4,
    0.4 - easeOutCubic(chuteOpen) * 5.5 - 1.9,
    -2.6 - easeOutCubic(chuteOpen) * 5.0,
  );
  build.chute.group.scale.setScalar(0.6 + chuteOpen * 0.8);
  build.chute.update(t, chuteOpen);

  // Continuous secondary motion: the whole airframe keeps rotating.
  build.bomber.group.rotation.y = 0.34 + Math.sin(t * 0.5) * 0.05;
  build.bomber.group.rotation.z = 0.32 - Math.sin(t * 0.7) * 0.03;

  // Sweeping 130-degree orbital arc, pushing from astern to the nose.
  const arc = easeInOutCubic(local / duration);
  const radius = 30 - 15 * arc;
  const [sx, sy] = shake(local, TEAR, 0.4);
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        Math.sin(-2.4 + arc * 2.3) * radius,
        5.5 + arc * 2.6,
        Math.cos(-2.4 + arc * 2.3) * radius,
      ),
      lookAt: new THREE.Vector3(0, 0.6 + arc * 0.4, 0),
      fov: 52 + arc * 4,
    },
    [sx + Math.sin(t * 2.4) * 0.03, sy + Math.cos(t * 2.1) * 0.025],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const BreakupScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 52, near: 0.1, far: 260, position: [-24, 5.5, 20] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <BreakupInner {...props} />
  </ThreeCanvas>
);