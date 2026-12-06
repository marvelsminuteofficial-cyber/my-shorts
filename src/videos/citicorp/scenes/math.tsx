import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { STUDIO } from "../palette";
import { makeChevronFrame } from "../subjects";
import { applyFog, makeSparkBurst, makeSpray, makeStudioLights, poseCamera, shake } from "../rig";
import { easeOutBack, makeHaloTexture, span } from "../textures";

/**
 * MATH — the turn. July 24, 1978. Snap push-in on the chevron skeleton while amber
 * force arrows lean in at 45 degrees; at frame 62 the four critical tiers flash
 * coral, a spark burst fires at a joint, and the camera takes the impact shake.
 */
const OVERLOAD = 62;

export type SceneProps = { local: number; duration: number };

const MathInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => applyFog(scene, 9, 44), [scene]);

  const build = useMemo(() => {
    const frame = makeChevronFrame();
    const lights = makeStudioLights();

    // Corner-wind pressure: a rank of amber arrows leaning into the face at 45°.
    const arrows = new THREE.Group();
    const shaftGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.6, 8);
    const tipGeo = new THREE.ConeGeometry(0.16, 0.42, 10);
    const arrowMat = new THREE.MeshBasicMaterial({ color: STUDIO.amber });
    for (let i = 0; i < 5; i += 1) {
      const y = 3.2 + i * 6.2;
      for (const [x, tilt] of [[-5.4, 1], [-2.2, 1]] as [number, number][]) {
        const shaft = new THREE.Mesh(shaftGeo, arrowMat);
        shaft.position.set(x + 1.0, y + 0.9, 8.6);
        shaft.rotation.z = -0.785 * tilt;
        const tip = new THREE.Mesh(tipGeo, arrowMat);
        tip.position.set(x + 2.1, y + 2.0, 8.6);
        tip.rotation.z = -0.785 * tilt;
        arrows.add(shaft, tip);
      }
    }

    // The four critical tiers glow coral once the numbers land.
    const haloTex = makeHaloTexture();
    const flash = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: haloTex,
        color: STUDIO.coral,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    flash.position.set(0, 17.5, 7);
    flash.scale.setScalar(16);

    const sparks = makeSparkBurst({
      count: 90,
      origin: [2.6, 15.9, 6.4],
      power: 7.5,
      seed: 131,
      color: "#FFB14E",
      size: 0.12,
    });

    const motes = makeSpray({
      count: 60,
      origin: [-6, 2, -4],
      spread: [14, 24, 10],
      velocity: [1.6, 1.2, 1.2],
      gravity: 0.08,
      size: 0.07,
      color: "#8FB4DC",
      opacity: 0.28,
      life: 4.2,
      seed: 99,
    });

    const group = new THREE.Group();
    group.add(frame.group, arrows, lights.group, flash, sparks.points, motes.points);
    return { group, frame, flash, sparks, motes };
  }, []);

  const t = local / 30;
  build.frame.update(t);
  build.motes.update(t, 1 / 30);
  build.sparks.update(t, OVERLOAD / 30);

  // Overload event: coral light + tier flash, then decay.
  const hit = span(local, OVERLOAD, OVERLOAD + 4);
  const decay = Math.max(0, 1 - span(local, OVERLOAD, OVERLOAD + 40));
  (build.flash.material as THREE.SpriteMaterial).opacity = hit * decay * 0.85;
  build.frame.tierMats.forEach((mat, i) => {
    const critical = i >= 4;
    mat.emissive.set(new THREE.Color(critical ? STUDIO.coral : "#1A4A6E"));
    mat.emissiveIntensity =
      (critical ? 0.4 + decay * 1.6 : 0.4) + 0.15 * Math.sin(t * 1.3 + i * 0.7);
  });

  // Snap push-in with overshoot, then slow orbital drift.
  const slam = easeOutBack(span(local, 0, 12));
  const drift = span(local, 14, duration) * 0.5;
  const [sx, sy] = shake(local, OVERLOAD, 0.16);
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        4.5 - slam * 2.2 + Math.sin(t * 0.6 + drift) * 2.6,
        13.5 + slam * 2.4,
        24 - slam * 5.5,
      ),
      lookAt: new THREE.Vector3(0, 15, 5),
      fov: 46 - slam * 3,
    },
    [sx, sy],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const MathScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 46, near: 0.1, far: 90, position: [4.5, 13.5, 24] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <MathInner {...props} />
  </ThreeCanvas>
);
