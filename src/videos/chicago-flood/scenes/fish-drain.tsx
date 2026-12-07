import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeEpisodeLights, makeGlowSprite, makeSpray, poseCamera } from "../rig";
import { brickMat, limestoneMat, makeFish, makeRadioVan } from "../subjects";
import { makeTileTexture, easeInOutCubic, span } from "../textures";

/**
 * THE FISH — the clue that ends the argument. A WMAQ radio reporter hears the
 * Merchandise Mart's security crew report fish in their basement water, drives
 * over, and watches it swirl down toward a piling like a bathtub drain. Minutes
 * later the emergency crews are converging on the bridge. Orbit into the vortex
 * with the fish turning in it.
 */

export type SceneProps = { local: number; duration: number };

const FishDrainInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, ATMO.clayDark, 10, 60);
    scene.background = new THREE.Color(ATMO.clayDark);
  }, [scene]);

  const build = useMemo(() => {
    const group = new THREE.Group();

    // The Mart's sub-basement: terrazzo floor, brick piers, a low ceiling.
    const floor = new THREE.Mesh(new THREE.BoxGeometry(40, 0.4, 26), new THREE.MeshStandardMaterial({ map: makeTileTexture(), color: "#9AA0A4", roughness: 0.8 }));
    floor.position.y = -7.2;
    floor.receiveShadow = true;
    group.add(floor);

    for (let i = 0; i < 4; i += 1) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(1.2, 8, 1.2), brickMat());
      pier.position.set(-12 + i * 8, -3.2, -9 + (i % 2) * 18);
      pier.castShadow = true;
      pier.receiveShadow = true;
      group.add(pier);
    }
    for (const side of [-1, 1]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(40, 8, 0.6), new THREE.MeshStandardMaterial({ color: "#7A6A58", roughness: 0.95 }));
      wall.position.set(0, -3.2, side * 13);
      wall.castShadow = true;
      wall.receiveShadow = true;
      group.add(wall);
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(40, 0.8, 0.8), limestoneMat());
    beam.position.set(0, 1.0, -12);
    group.add(beam);

    // The water, and the drain: a whirlpool funneling down toward a piling.
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(38, 24, 40, 26),
      new THREE.MeshStandardMaterial({ color: "#3B4A45", roughness: 0.15, metalness: 0.15, transparent: true, opacity: 0.95 }),
    );
    water.rotation.x = -Math.PI / 2;
    water.position.y = -5.6;
    group.add(water);

    const funnel = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 0.7, 3.0, 28, 1, true),
      new THREE.MeshBasicMaterial({
        color: "#BFE0F2",
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    funnel.position.set(0, -6.8, 0);
    group.add(funnel);

    // The piling at the bottom of the funnel, and the hole around it.
    const piling = new THREE.Mesh(new THREE.BoxGeometry(0.34, 4.0, 0.34), new THREE.MeshStandardMaterial({ color: "#6C7688", roughness: 0.7, metalness: 0.4 }));
    piling.position.set(0, -8.6, 0);
    group.add(piling);

    // Fish turning in the current.
    const fishes: THREE.Group[] = [];
    for (let i = 0; i < 5; i += 1) {
      const fish = makeFish();
      const a = (i / 5) * Math.PI * 2;
      fish.position.set(Math.cos(a) * 3.4, -5.4, Math.sin(a) * 3.4);
      fish.rotation.y = -a + Math.PI / 2;
      fishes.push(fish);
      group.add(fish);
    }

    // The reporter with a mic, watching from the edge of the floor.
    const reporter = new THREE.Group();
    const coat = new THREE.MeshStandardMaterial({ color: "#7A4A3A", roughness: 0.9 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.8, 0.3), coat);
    torso.position.y = 1.1;
    torso.castShadow = true;
    reporter.add(torso);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.24), new THREE.MeshStandardMaterial({ color: "#C9A88A", roughness: 0.8 }));
    head.position.y = 1.7;
    reporter.add(head);
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.74, 0.19), new THREE.MeshStandardMaterial({ color: "#2E343D", roughness: 0.95 }));
      leg.position.set(s * 0.13, 0.37, 0);
      reporter.add(leg);
    }
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.7, 0.14), coat);
    arm.position.set(0.36, 1.15, 0.3);
    arm.rotation.x = -0.4;
    reporter.add(arm);
    const mic = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.5), new THREE.MeshStandardMaterial({ color: "#22262C", roughness: 0.6 }));
    mic.position.set(0.4, 0.95, 0.75);
    reporter.add(mic);
    const foam = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), new THREE.MeshStandardMaterial({ color: "#D8DEE4", roughness: 0.9 }));
    foam.position.set(0.4, 0.95, 1.0);
    reporter.add(foam);
    reporter.position.set(5.2, -7.0, 6.4);
    reporter.rotation.y = -0.55;
    group.add(reporter);

    // The van up on the street, visible through the slot window.
    const van = makeRadioVan();
    van.position.set(13, -0.6, 16);
    van.rotation.y = -0.2;
    group.add(van);
    const window = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.6), new THREE.MeshBasicMaterial({ color: "#9FC0D8", transparent: true, opacity: 0.3 }));
    window.position.set(0, -0.4, 13.4);
    group.add(window);

    // Silt, bubbles, the works.
    const silt = makeSpray({
      count: 140,
      origin: [0, -6.4, 0],
      velocity: [1.6, 0.2, 1.6],
      gravity: -1.2,
      size: 0.07,
      color: "#6E7B72",
      opacity: 0.5,
      life: 1.5,
      seed: 73,
    });
    const bubbles = makeSpray({
      count: 70,
      origin: [0, -6.0, 0],
      velocity: [0.6, 1.1, 0.6],
      gravity: 1.4,
      size: 0.06,
      color: "#CFE4F2",
      opacity: 0.5,
      life: 2.0,
      seed: 79,
    });

    const poolGlow = makeGlowSprite("#CFE4F2", 5, 0.3);
    poolGlow.position.set(0, -5.2, 0);
    group.add(poolGlow);

    const lights = makeEpisodeLights({ sky: ATMO.clay, ground: ATMO.clayDark, rimColor: "#7DD3FC", keyAngle: 1.25 });
    lights.key.intensity = 2.5;
    lights.hemisphere.intensity = 1.3;
    lights.rim.intensity = 0.9;
    group.add(lights.group);

    return { group, water, funnel, fishes, silt, bubbles, poolGlow, reporter, lights };
  }, []);

  const t = local / 30;
  build.silt.update(t);
  build.bubbles.update(t);

  // The vortex: water drawn in, funnel pulsing, fish orbiting faster as they
  // are pulled toward the piling.
  const swirl = span(local, 6, duration);
  const spin = t * (1.2 + swirl * 1.4);
  const pos = build.water.geometry.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const d = Math.max(0.5, Math.sqrt(x * x + y * y));
    const drop = -swirl * (2.6 / d);
    pos.setZ(i, Math.sin(d * 1.6 - spin * 3.0) * 0.06 + drop);
  }
  pos.needsUpdate = true;

  build.funnel.rotation.y = spin * 0.8;
  build.funnel.scale.set(1 + Math.sin(spin * 3) * 0.04, 1, 1 + Math.cos(spin * 2.6) * 0.04);
  build.poolGlow.material.opacity = 0.2 + swirl * 0.2;

  build.fishes.forEach((fish, i) => {
    const a = spin * 1.1 + (i / 5) * Math.PI * 2;
    const r = 3.6 - swirl * 1.6 + Math.sin(spin * 4 + i) * 0.2;
    fish.position.set(Math.cos(a) * r, -5.5 + swirl * 0.4, Math.sin(a) * r);
    fish.rotation.y = -a + Math.PI / 2;
    fish.rotation.z = Math.sin(a * 2) * 0.2;
  });

  // Orbit in: 120 degrees around the drain, tightening to the piling.
  const orbit = easeInOutCubic(local / duration);
  const ang = -1.4 + orbit * 2.1;
  const radius = 15 - orbit * 7;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        Math.sin(ang) * radius,
        -4.4 + orbit * 0.6,
        Math.cos(ang) * radius,
      ),
      lookAt: new THREE.Vector3(0, -6.0, 0),
      fov: 44 - orbit * 6,
    },
    [Math.sin(t * 1.5) * 0.015, Math.cos(t * 1.3) * 0.015],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const FishDrainScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 44, near: 0.1, far: 140, position: [-11, -4, 10] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <FishDrainInner {...props} />
  </ThreeCanvas>
);