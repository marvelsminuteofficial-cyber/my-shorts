import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { STUDIO } from "../palette";
import { makeChurch, makeCityBlock, makeTower } from "../subjects";
import { applyFog, makeSpray, makeStudioLights, poseCamera } from "../rig";
import { easeInOutCubic, makeRingTexture, span } from "../textures";

/**
 * CHURCH — why the legs are where they are. A 130-degree orbital arc swings around
 * the northwest corner: St. Peter's under an amber marker ring, the tower's open
 * corner, the stilts parked at the middle of each side.
 */
export type SceneProps = { local: number; duration: number };

const ChurchInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => applyFog(scene, 12, 80), [scene]);

  const build = useMemo(() => {
    const block = makeCityBlock();
    const tower = makeTower();
    const church = makeChurch();
    // Northwest corner, just off the tower footprint.
    church.group.position.set(-8.4, 0, -8.4);
    const lights = makeStudioLights();

    const ringTex = makeRingTexture();
    const marker = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: ringTex,
        color: STUDIO.amber,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    marker.position.set(-8.4, 5.6, -8.4);
    marker.scale.setScalar(3.2);

    const dust = makeSpray({
      count: 70,
      origin: [-14, 1, -14],
      spread: [26, 8, 26],
      velocity: [2.0, 1.2, 2.0],
      gravity: 0.1,
      size: 0.08,
      color: "#8FB4DC",
      opacity: 0.3,
      life: 4.4,
      seed: 44,
    });

    const group = new THREE.Group();
    group.add(block.group, tower.group, church.group, lights.group, marker, dust.points);
    return { group, block, tower, church, marker, dust };
  }, []);

  const t = local / 30;
  build.block.update(t);
  build.tower.update(t);
  build.church.update(t);
  build.dust.update(t, 1 / 30);

  build.marker.scale.setScalar(2.6 + Math.sin(t * 2.2) * 0.7);

  // Sweeping orbital arc around the corner, settling on the church.
  const arc = -1.15 + easeInOutCubic(span(local, 0, duration * 0.8)) * 2.3;
  const radius = 30 - span(local, 10, duration * 0.7) * 9;
  const height = 12 + Math.sin(t * 0.55) * 2.4 - span(local, 0, duration) * 4;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        -8.4 + Math.sin(arc) * radius,
        height,
        -8.4 + Math.cos(arc) * radius,
      ),
      lookAt: new THREE.Vector3(-6.4, 4.2, -6.4),
      fov: 48,
    },
    [Math.sin(t * 1.8) * 0.014, Math.cos(t * 1.5) * 0.011],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const ChurchScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 48, near: 0.1, far: 140, position: [0, 12, 30] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <ChurchInner {...props} />
  </ThreeCanvas>
);
