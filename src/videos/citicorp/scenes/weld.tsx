import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { makeJoint } from "../subjects";
import { applyFog, makeSpray, makeStudioLights, poseCamera } from "../rig";
import { easeInOutCubic, makeHaloTexture, span } from "../textures";

/**
 * WELD — the fix. Night shift on the joint: the arc light flares coral-white at
 * the plate, a spark curtain falls, and a slow orbit watches the plate go in
 * while the offices above keep their lights on.
 */
const ARC = 18;

export type SceneProps = { local: number; duration: number };

const WeldInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => applyFog(scene, 5, 30), [scene]);

  const build = useMemo(() => {
    const joint = makeJoint();
    const lights = makeStudioLights();

    // The welding arc: a hot sprite + a flickering point light at the plate.
    const haloTex = makeHaloTexture();
    const arcSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: haloTex,
        color: "#FFE2B0",
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    arcSprite.position.set(-1.9, 6.4, 0.95);
    arcSprite.scale.setScalar(3.2);
    const arcLight = new THREE.PointLight("#FFC46B", 0, 14, 1.5);
    arcLight.position.set(-1.9, 6.4, 1.4);

    // Weld slag: a falling curtain of sparks from the joint.
    const slag = makeSpray({
      count: 140,
      origin: [-1.9, 6.6, 0.95],
      spread: [0.6, 0.4, 0.6],
      velocity: [2.6, 1.2, 2.6],
      gravity: -9.0,
      size: 0.08,
      color: "#FFB14E",
      opacity: 0.85,
      life: 1.5,
      seed: 152,
    });

    // Night air: slow drifting smoke from the fresh welds.
    const smoke = makeSpray({
      count: 60,
      origin: [-1.9, 6.8, 0.9],
      spread: [1.2, 0.5, 1.2],
      velocity: [0.9, 2.4, 0.9],
      gravity: 0.3,
      size: 0.3,
      color: "#7E93B4",
      opacity: 0.16,
      life: 4.2,
      seed: 163,
    });

    const group = new THREE.Group();
    group.add(joint.group, lights.group, arcSprite, arcLight, slag.points, smoke.points);
    return { group, joint, arcSprite, arcLight, slag, smoke };
  }, []);

  const t = local / 30;
  build.joint.update(t);
  build.slag.update(t, 1 / 30);
  build.smoke.update(t, 1 / 30);

  // Arc flares at frame 18 and keeps crackling.
  const on = span(local, ARC, ARC + 3);
  const flicker = 0.72 + 0.28 * Math.sin(t * 47) * Math.sin(t * 13.7);
  (build.arcSprite.material as THREE.SpriteMaterial).opacity = on * flicker;
  build.arcSprite.scale.setScalar(2.6 + 0.9 * flicker);
  build.arcLight.intensity = on * flicker * 5.5;
  build.slag.material.opacity = on * 0.85;
  build.smoke.material.opacity = on * 0.16;

  // Slow 95-degree orbit around the plate with a late push-in.
  const arc = -0.8 + easeInOutCubic(span(local, 0, duration * 0.8)) * 1.7;
  const radius = 12.5 - span(local, 16, duration) * 3.0;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        -1.9 + Math.sin(arc) * radius,
        6.6 + Math.sin(t * 0.65) * 1.7,
        Math.cos(arc) * radius,
      ),
      lookAt: new THREE.Vector3(-1.7, 6.2, 0),
      fov: 45,
    },
    [Math.sin(t * 2.1) * 0.012, Math.cos(t * 1.7) * 0.01],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const WeldScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 45, near: 0.1, far: 60, position: [0, 6.6, 12.5] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <WeldInner {...props} />
  </ThreeCanvas>
);


