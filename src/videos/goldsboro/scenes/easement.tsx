import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeEpisodeLights, makeGlowSprite, poseCamera } from "../rig";
import {
  makeField,
} from "../subjects";
import { easeInOutCubic } from "../textures";

/**
 * EASEMENT — the callback. Today: a plowed North Carolina field, a survey post
 * at the edge of the two-hundred-foot circle the United States still holds, and
 * a cut-away wedge of earth showing what never came up. Wide pull-back rising
 * into a slow orbit, the sun now high.
 */

export type SceneProps = { local: number; duration: number };

const EasementInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, ATMO.dawnSky, 30, 160);
    scene.background = new THREE.Color(ATMO.dawnHigh);
  }, [scene]);

  const build = useMemo(() => {
    const field = makeField({ size: 160, dawn: true });

    // The two-hundred-foot circle: a marker ring drawn in the stubble.
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(9, 0.08, 8, 64),
      new THREE.MeshStandardMaterial({ color: "#D8C49A", roughness: 0.9 }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.05;

    // Survey post with a federal plate.
    const post = new THREE.Group();
    const stake = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 3.2, 8),
      new THREE.MeshStandardMaterial({ color: "#6B5A3A", roughness: 0.9 }),
    );
    stake.position.y = 1.6;
    post.add(stake);
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.5, 0.04),
      new THREE.MeshStandardMaterial({ color: "#C9D2DE", roughness: 0.5, metalness: 0.4 }),
    );
    plate.position.y = 2.9;
    post.add(plate);
    post.position.set(9.1, 0, 0.2);

    // Cut-away wedge of earth: the soil column that still holds the secondary.
    const wedge = new THREE.Mesh(
      new THREE.CylinderGeometry(10, 10, 26, 40, 1, true, 0.35, Math.PI * 0.5),
      new THREE.MeshStandardMaterial({ map: undefined, color: "#4A3F2E", roughness: 1, side: THREE.DoubleSide }),
    );
    wedge.position.y = -13;

    const buried = new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 18, 14),
      new THREE.MeshStandardMaterial({ color: "#7A5A22", emissive: ATMO.amber, emissiveIntensity: 0.55, roughness: 0.6 }),
    );
    buried.position.set(0, -13.5, 0);
    const buriedGlow = makeGlowSprite(ATMO.amber, 2.0, 0.55);
    buriedGlow.position.copy(buried.position);

    const sun = makeGlowSprite("#FFF0CC", 30, 0.5);
    sun.position.set(-30, 40, -50);

    const lights = makeEpisodeLights({
      sky: ATMO.dawnSky,
      ground: ATMO.field,
      rimColor: "#FFD9A0",
      keyAngle: 0.2,
    });

    const group = new THREE.Group();
    group.add(field.group, ring, post, wedge, buried, buriedGlow, sun, lights.group);
    return { group, field, buried, buriedGlow };
  }, []);

  const t = local / 30;
  build.field.update(t);
  build.buriedGlow.material.opacity = 0.45 + Math.sin(t * 0.9) * 0.1;

  // Wide pull-back rising into a slow orbit.
  const arc = easeInOutCubic(local / duration);
  const radius = 15 + 22 * arc;
  poseCamera(camera as THREE.PerspectiveCamera, {
    position: new THREE.Vector3(
      Math.sin(-2.2 + arc * 1.05) * radius,
      3.5 + arc * 12,
      Math.cos(-2.2 + arc * 1.05) * radius,
    ),
    lookAt: new THREE.Vector3(0, 1 - arc * 3, 0),
    fov: 46 + arc * 6,
  });

  return <primitive object={build.group} dispose={null} />;
};

export const EasementScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 46, near: 0.1, far: 320, position: [-12, 3.5, 10] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <EasementInner {...props} />
  </ThreeCanvas>
);