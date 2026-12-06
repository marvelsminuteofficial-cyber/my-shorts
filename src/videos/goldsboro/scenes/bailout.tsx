import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeEpisodeLights, makeGlowSprite, makeSpray, poseCamera } from "../rig";
import {
  makeBomber,
  makeParachute,
} from "../subjects";
import { clamp01, easeOutCubic, span } from "../textures";

/**
 * BAILOUT — nine thousand feet, 12:30 a.m. The crew goes out the doors and one
 * out of the top hatch; the bomber falls away empty in a gyrating spin while the
 * canopies bloom below. The camera sits low under the wreck and tilts up as the
 * plane and the chutes separate.
 */

export type SceneProps = { local: number; duration: number };

const BailoutInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, ATMO.nightSky, 24, 110);
    scene.background = new THREE.Color(ATMO.nightSky);
  }, [scene]);

  const build = useMemo(() => {
    const bomber = makeBomber();
    bomber.group.position.set(0, 0, 0);

    // Eight crew: four visible canopies with suspended figures.
    const crew: { chute: ReturnType<typeof makeParachute>; body: THREE.Mesh; angle: number; radius: number }[] = [];
    for (let i = 0; i < 4; i += 1) {
      const chute = makeParachute(1.15, "#E3EAF3");
      chute.group.position.set(0, -3 - i * 1.4, -2 - i * 0.4);
      const bodyMat = new THREE.MeshStandardMaterial({ color: "#2A3140", roughness: 0.8 });
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.5, 4, 8), bodyMat);
      body.position.set(0, -3 - i * 1.4 - 0.85, -2 - i * 0.4);
      crew.push({ chute, body, angle: (i / 4) * Math.PI * 2, radius: 4 + i * 1.6 });
    }

    const wind = makeSpray({
      count: 160,
      origin: [0, 2, 0],
      velocity: [7, 1.2, 7],
      gravity: 0,
      size: 0.09,
      color: "#8FB0D4",
      opacity: 0.5,
      life: 1.4,
      seed: 61,
    });

    const moon = makeGlowSprite("#DCEBFA", 20, 0.34);
    moon.position.set(24, 26, -60);

    // The dark land nine thousand feet below.
    const landMat = new THREE.MeshStandardMaterial({ color: "#141A26", roughness: 1 });
    const land = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), landMat);
    land.rotation.x = -Math.PI / 2;
    land.position.y = -46;

    const lights = makeEpisodeLights({
      sky: ATMO.nightSky,
      ground: ATMO.nightDeep,
      rimColor: "#7DD3FC",
    });
    lights.key.intensity = 3.0;

    const group = new THREE.Group();
    group.add(bomber.group, land, moon, wind.points, lights.group);
    for (const c of crew) group.add(c.chute.group, c.body);
    return { group, bomber, crew, wind, moon };
  }, []);

  const t = local / 30;
  build.wind.update(t);

  const blink = (phase: number): number => (Math.sin(t * 2.6 + phase) > 0.86 ? 0.95 : 0.06);
  build.bomber.portStrobe.material.opacity = blink(0);
  build.bomber.starStrobe.material.opacity = blink(Math.PI);
  build.bomber.bellyGlow.material.opacity = 0.6;

  // The spin: gyration with a slow precession, plus the falling descent.
  const descent = span(local, 0, duration);
  build.bomber.group.rotation.z = 1.15 + Math.sin(t * 1.1) * 0.05;
  build.bomber.group.rotation.y = 0.7 + t * 0.55;
  build.bomber.group.rotation.x = -0.25 + Math.sin(t * 0.8) * 0.04;
  build.bomber.group.position.set(
    Math.sin(t * 0.9) * 1.2,
    -descent * 2.2,
    Math.sin(t * 0.6) * 1.6,
  );

  // Canopies drift down and away, swaying under a full bloom.
  build.crew.forEach((c, i) => {
    const bloom = easeOutCubic(span(local, i * 4, i * 4 + 22));
    const drift = span(local, i * 4, duration);
    c.chute.group.position.set(
      Math.cos(c.angle) * c.radius * (1 + drift * 0.3),
      -3 - i * 1.4 - drift * 5.5,
      Math.sin(c.angle) * c.radius * 0.7 - drift * 9,
    );
    c.chute.group.scale.setScalar(bloom);
    c.chute.update(t, 1);
    c.body.position.set(
      c.chute.group.position.x,
      c.chute.group.position.y - 0.9,
      c.chute.group.position.z,
    );
    c.body.rotation.x = Math.sin(t * 0.9 + i) * 0.12;
  });

  // Low angle from below the wreck, tilting up as it falls away.
  const rise = clamp01(local / duration);
  poseCamera(camera as THREE.PerspectiveCamera, {
    position: new THREE.Vector3(
      -7 + rise * 1.5,
      -8.5 + rise * 1.2,
      9 + rise * 1.4,
    ),
    lookAt: new THREE.Vector3(0, -1 + rise * 3.5, -2 - rise * 5),
    fov: 56,
  });

  return <primitive object={build.group} dispose={null} />;
};

export const BailoutScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 56, near: 0.1, far: 240, position: [-7, -8.5, 9] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <BailoutInner {...props} />
  </ThreeCanvas>
);