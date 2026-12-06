import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeEpisodeLights, makeGlowSprite, makeSpray, poseCamera } from "../rig";
import {
  makeBomber,
} from "../subjects";
import { easeInOutCubic, span } from "../textures";

/**
 * WING LEAK — the cause. The refueling is aborted, the boom pulls out, and the
 * right wing root starts jetting jet fuel: a dense amber curtain streaming aft
 * in the moonlight. The camera sweeps 140 degrees around the leaking wing while
 * the airframe shudders in the disturbed air.
 */

const LEAK_Z = 1.2;

export type SceneProps = { local: number; duration: number };

const WingLeakInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, ATMO.nightSky, 26, 130);
    scene.background = new THREE.Color(ATMO.nightSky);
  }, [scene]);

  const build = useMemo(() => {
    const bomber = makeBomber();
    bomber.group.position.set(0, 0, 0);

    // The KC-135 boom, disconnecting ahead of the bomber.
    const boom = new THREE.Group();
    const boomMat = new THREE.MeshStandardMaterial({ color: "#9AA6BC", roughness: 0.4, metalness: 0.7 });
    const boomTube = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 9, 10), boomMat);
    boomTube.rotation.x = Math.PI / 2;
    boom.add(boomTube);
    for (let i = 0; i < 4; i += 1) {
      const vane = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.7), boomMat);
      const angle = (i / 4) * Math.PI * 2;
      vane.position.set(Math.cos(angle) * 1.1, Math.sin(angle) * 1.1, 4.2);
      vane.rotation.z = angle;
      boom.add(vane);
    }
    boom.position.set(0, 0.2, 10.5);

    // The leaking wing root: bright source, falling curtain, droplets.
    const source = makeGlowSprite("#DCE8F5", 1.5, 0.85);
    source.position.set(1.5, -0.05, LEAK_Z);
    const coldSource = makeGlowSprite("#F5C98A", 1.1, 0.6);
    coldSource.position.set(1.5, -0.05, LEAK_Z - 0.3);

    const veilMat = new THREE.MeshBasicMaterial({
      color: "#C9A56A",
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const veil = new THREE.Mesh(new THREE.ConeGeometry(1.5, 16, 18, 1, true), veilMat);
    veil.rotation.x = Math.PI / 2;
    veil.position.set(1.5, -0.4, LEAK_Z - 8);

    const curtain = makeSpray({
      count: 240,
      origin: [1.5, -0.05, LEAK_Z],
      velocity: [0.9, 1.3, -13],
      gravity: -1.1,
      size: 0.14,
      color: "#E8C48A",
      opacity: 0.5,
      life: 1.5,
      seed: 47,
    });
    const mist = makeSpray({
      count: 90,
      origin: [1.5, -0.4, LEAK_Z - 3],
      velocity: [1.6, 0.6, -5],
      gravity: 0.4,
      size: 0.5,
      color: "#7E93B4",
      opacity: 0.1,
      life: 3.0,
      seed: 48,
    });

    const moon = makeGlowSprite("#DCEBFA", 24, 0.36);
    moon.position.set(-26, 22, -70);

    const lights = makeEpisodeLights({
      sky: ATMO.nightSky,
      ground: ATMO.nightDeep,
      rimColor: "#7DD3FC",
    });
    lights.key.intensity = 3.1;

    const group = new THREE.Group();
    group.add(
      bomber.group, boom, source, coldSource, veil, curtain.points, mist.points, moon,
      lights.group,
    );
    return { group, bomber, boom, source, curtain, mist, moon };
  }, []);

  const t = local / 30;
  build.curtain.update(t);
  build.mist.update(t);

  const blink = (phase: number): number => (Math.sin(t * 2.6 + phase) > 0.86 ? 0.95 : 0.06);
  build.bomber.portStrobe.material.opacity = blink(0);
  build.bomber.starStrobe.material.opacity = blink(Math.PI);
  build.bomber.bellyGlow.material.opacity = 0.5;

  // The boom retreats out of the way.
  const retreat = span(local, 0, duration) * 6;
  build.boom.position.z = 10.5 + retreat;
  build.boom.rotation.y = retreat * 0.05;

  // Turbulence: the airframe shudders in the disturbed flow.
  const shudder = span(local, 20, duration);
  build.bomber.group.rotation.z = Math.sin(t * 6.2) * 0.02 * shudder;
  build.bomber.group.rotation.y = Math.PI + Math.sin(t * 0.8) * 0.05;
  build.source.material.opacity = 0.75 + Math.sin(t * 8) * 0.12;
  build.source.scale.setScalar(1.4 + Math.sin(t * 7) * 0.14);

  // Sweeping 140-degree arc around the leaking wing root.
  const arc = easeInOutCubic(local / duration);
  const radius = 15 - 6 * arc;
  const focus = new THREE.Vector3(1.2, 0, LEAK_Z - 2);
  poseCamera(camera as THREE.PerspectiveCamera, {
    position: new THREE.Vector3(
      focus.x + Math.sin(-2.2 + arc * 2.45) * radius,
      1.4 + arc * 3.4,
      focus.z + Math.cos(-2.2 + arc * 2.45) * radius,
    ),
    lookAt: focus,
    fov: 50 + arc * 6,
  });

  return <primitive object={build.group} dispose={null} />;
};

export const WingLeakScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 50, near: 0.1, far: 260, position: [-12, 2, 12] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <WingLeakInner {...props} />
  </ThreeCanvas>
);