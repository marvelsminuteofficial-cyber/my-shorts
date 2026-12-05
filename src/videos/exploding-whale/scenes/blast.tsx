import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { STUDIO } from "../palette";
import { makeBeach, makeWhale } from "../subjects";
import { applyFog, makeChunks, makeSpray, makeStudioLights, poseCamera, shake } from "../rig";
import { easeInOutCubic, makeHaloTexture, makeRingTexture, span } from "../textures";

/**
 * BLAST — the turn. November 12, 3:45 p.m. Snap push-in on the wired carcass,
 * detonation at frame 26: exposure flash, coral light, an expanding shock ring,
 * a sand column, and blubber chunks on ballistic arcs. Camera shake is mandatory.
 */
const DETONATE = 26;

export type SceneProps = { local: number; duration: number };

const BlastInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => applyFog(scene, 9, 46), [scene]);

  const build = useMemo(() => {
    const beach = makeBeach({ duneZ: -9, seaZ: 18 });
    const whale = makeWhale({ scale: 1.15, rot: -0.1 });
    whale.group.position.set(0, 0, 0);
    const lights = makeStudioLights();

    const haloTex = makeHaloTexture();
    const ringTex = makeRingTexture();

    // The flash: a screen-facing sprite keyed to the detonation frame.
    const flashMat = new THREE.SpriteMaterial({
      map: haloTex,
      color: "#FFE9C8",
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const flashSprite = new THREE.Sprite(flashMat);
    flashSprite.position.set(0, 1.6, 0);
    flashSprite.scale.setScalar(7);

    // The shock ring: expands and fades over ~34 frames.
    const ringMat = new THREE.SpriteMaterial({
      map: ringTex,
      color: STUDIO.coral,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const shockRing = new THREE.Sprite(ringMat);
    shockRing.position.set(0, 1.4, 0);
    shockRing.scale.setScalar(1);

    const sandColumn = makeSpray({
      count: 160,
      origin: [0, 0.6, 0],
      spread: [3, 9, 3],
      velocity: [4.2, 11.0, 3.6],
      gravity: -8.5,
      size: 0.2,
      color: "#93A9CC",
      opacity: 0.4,
      life: 2.8,
      seed: 111,
    });
    const smoke = makeSpray({
      count: 90,
      origin: [0, 2.4, 0],
      spread: [4, 5, 4],
      velocity: [3.0, 4.2, 2.6],
      gravity: 0.7,
      size: 0.5,
      color: "#5E7396",
      opacity: 0.16,
      life: 3.4,
      seed: 121,
    });
    const chunks = makeChunks({
      count: 46,
      origin: [0, 1.6, 0],
      power: 7.5,
      size: 0.24,
      color: STUDIO.blubber,
      seed: 131,
      gravity: -13.5,
    });

    const group = new THREE.Group();
    group.add(
      beach.group, whale.group, lights.group,
      flashSprite, shockRing, sandColumn.points, smoke.points, chunks.group,
    );
    return { group, beach, whale, flashMat, ringMat, shockRing, sandColumn, smoke, chunks };
  }, []);

  const t = local / 30;
  const gone = span(local, DETONATE, DETONATE + 4);
  build.beach.update(t);
  build.whale.update(t, 0.9);
  build.whale.group.visible = gone < 0.6;
  build.sandColumn.update(t, 1 / 30);
  build.smoke.update(t, 1 / 30);
  build.chunks.update(t, DETONATE / 30, duration / 30);

  if (local >= DETONATE) {
    const dt = local - DETONATE;
    build.flashMat.opacity = Math.max(0, 1 - dt / 6) * 0.95;
    build.ringMat.opacity = Math.max(0, 1 - dt / 34) * 0.8;
    build.shockRing.scale.setScalar(1 + (dt / 34) * 16);
  } else {
    build.flashMat.opacity = 0;
    build.ringMat.opacity = 0;
  }

  // Snap push-in, detonation, then a slow awed retreat.
  const push = easeInOutCubic(span(local, 0, DETONATE - 6));
  const retreat = easeInOutCubic(span(local, DETONATE + 6, duration));
  const radius = 12.5 - 4.5 * push + retreat * 4.5;
  const [sx, sy] = shake(local, DETONATE, 0.34);
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(Math.sin(0.35) * radius, 2.6 + retreat * 1.6, Math.cos(0.35) * radius),
      lookAt: new THREE.Vector3(0, 1.6 + retreat * 0.8, 0),
      fov: 44 + push * 6,
    },
    [sx + Math.sin(t * 2.2) * 0.02, sy + Math.cos(t * 1.8) * 0.015],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const BlastScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 44, near: 0.1, far: 90, position: [4.3, 2.6, 11.7] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <BlastInner {...props} />
  </ThreeCanvas>
);
