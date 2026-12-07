import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeEpisodeLights, makeGlowSprite, makeSpray, poseCamera } from "../rig";
import { asphaltMat, brickMat, limestoneMat, makeCar, makePedestrian, makeTunnelLamp, makeTunnelRun, sidewalkMat, makeStreetlight } from "../subjects";
import { makeTileTexture, makeWindowGridTexture, easeInOutCubic } from "../textures";

/**
 * UNDER THE LOOP — the consequence. Water in the basements rises to forty feet
 * while the street above stays bone dry, because the river went in forty feet
 * down, not at the kerb. The camera pulls back from a flooded sub-basement up
 * through the elevator shaft and out into the daylight of a busy block.
 */

export type SceneProps = { local: number; duration: number };

const FacadeRow: React.FC<{ x: number; z: number; w: number; h: number }> = ({ x, z, w, h }) => {
  const group = useMemo(() => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, 12), brickMat());
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.8, 12.8), limestoneMat());
    cap.position.y = h + 0.4;
    g.add(cap);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(w - 1.6, h - 3),
      new THREE.MeshBasicMaterial({ map: makeWindowGridTexture(Math.max(3, Math.round(w / 3.2)), Math.max(3, Math.round(h / 3)), 4) }),
    );
    face.position.set(0, h / 2, 6.05);
    g.add(face);
    g.position.set(x, 0, z);
    return g;
  }, [x, z, w, h]);
  return <primitive object={group} dispose={null} />;
};

const UnderLoopInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, ATMO.sky, 30, 190);
    scene.background = new THREE.Color(ATMO.sky);
  }, [scene]);

  const build = useMemo(() => {
    const group = new THREE.Group();

    // Street level, dry and busy.
    const street = new THREE.Mesh(new THREE.BoxGeometry(110, 0.3, 50), asphaltMat());
    street.position.set(0, 0.05, 0);
    street.receiveShadow = true;
    group.add(street);
    for (const side of [-1, 1]) {
      const walk = new THREE.Mesh(new THREE.BoxGeometry(110, 0.44, 10), sidewalkMat());
      walk.position.set(0, 0.32, side * 24);
      walk.receiveShadow = true;
      group.add(walk);
      const kerb = new THREE.Mesh(new THREE.BoxGeometry(110, 0.44, 0.7), new THREE.MeshStandardMaterial({ color: "#B7B3AA", roughness: 0.95 }));
      kerb.position.set(0, 0.32, side * 19.5);
      group.add(kerb);
      for (let i = -2; i <= 2; i += 1) {
        const light = makeStreetlight();
        light.position.set(i * 18, 0.5, side * 21.6);
        group.add(light);
      }
    }

    // The clay the basements sit in, and the tunnel under everything.
    const clay = new THREE.Mesh(new THREE.BoxGeometry(110, 42, 50), new THREE.MeshStandardMaterial({ color: ATMO.clay, roughness: 1 }));
    clay.position.set(0, -22, 0);
    group.add(clay);

    const run = makeTunnelRun(34);
    run.group.position.set(-17, -9.4, 0);
    group.add(run.group);
    const lamp = makeTunnelLamp();
    lamp.position.set(-6, -8.2, 1.15);
    group.add(lamp);

    // One building in section: three basement levels and the elevator shaft.
    const sec = new THREE.Group();
    const floors: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i += 1) {
      const floor = new THREE.Mesh(
        new THREE.BoxGeometry(24, 0.4, 16),
        new THREE.MeshStandardMaterial({ map: makeTileTexture(), color: "#9AA0A4", roughness: 0.8 }),
      );
      floor.position.set(6, -3.4 - i * 3.4, 0);
      floor.receiveShadow = true;
      floors.push(floor);
      sec.add(floor);
    }
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.8, 12, 0.8), new THREE.MeshStandardMaterial({ color: "#8E8C86", roughness: 0.95 }));
    pillar.position.set(0, -8, -6);
    pillar.castShadow = true;
    sec.add(pillar);
    const pillar2 = pillar.clone();
    pillar2.position.set(12, -8, 6);
    sec.add(pillar2);

    // The elevator shaft: brick walls from the lowest basement to the street.
    for (const [x, z] of [[-5.4, -5.4], [5.4, 5.4]] as [number, number][]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 12, 11), brickMat());
      wall.position.set(x, -6, z);
      wall.castShadow = true;
      wall.receiveShadow = true;
      sec.add(wall);
    }
    for (const [x, z] of [[-5.4, 5.4], [5.4, -5.4]] as [number, number][]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(11, 12, 0.6), brickMat());
      wall.position.set(x, -6, z);
      wall.castShadow = true;
      wall.receiveShadow = true;
      sec.add(wall);
    }
    group.add(sec);

    // The water: standing in the basements, rising to forty feet, with debris.
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(22, 14, 18, 12),
      new THREE.MeshStandardMaterial({ color: "#3B4A45", roughness: 0.18, metalness: 0.12, transparent: true, opacity: 0.95 }),
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(6, -10.4, 0);
    group.add(water);

    const debris: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i += 1) {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.5 + (i % 3) * 0.3, 0.3, 0.4 + (i % 2) * 0.3),
        new THREE.MeshStandardMaterial({ color: i % 2 ? "#8E7A5C" : "#6C5A44", roughness: 0.9 }),
      );
      box.position.set(-1 + (i % 4) * 7, 0, -5 + (i % 3) * 5);
      box.rotation.y = i * 0.7;
      debris.push(box);
      group.add(box);
    }

    // Street life above, unworried and dry.
    const cars: THREE.Group[] = [];
    for (let i = 0; i < 5; i += 1) {
      const car = makeCar(i % 2 ? "#7A3A3A" : "#2F5C86", i === 1);
      car.position.set(-30 + i * 14, 0, i % 2 ? -7 : 6);
      cars.push(car);
      group.add(car);
    }
    const people: THREE.Group[] = [];
    for (let i = 0; i < 8; i += 1) {
      const p = makePedestrian(i % 2 ? "#4C5A6B" : "#7A4A3A", i % 2 ? "#2E343D" : "#8A7A6A");
      p.position.set(-20 + i * 6, 0.5, i % 2 ? 21.6 : -21.6);
      people.push(p);
      group.add(p);
    }

    // Cable bundles and lamps in the tunnel, dark and dripping.
    const drips = makeSpray({
      count: 90,
      origin: [0, -11.5, 0],
      velocity: [1.0, 0.6, 1.0],
      gravity: -3,
      size: 0.06,
      color: "#9FB8CC",
      opacity: 0.4,
      life: 1.8,
      seed: 71,
    });

    const bulb = makeGlowSprite("#FFF6DC", 16, 0.45);
    bulb.position.set(36, 28, -58);
    group.add(bulb);

    const lights = makeEpisodeLights({ sky: ATMO.sky, ground: ATMO.clay, rimColor: "#7DD3FC", keyAngle: -2.8 });
    lights.key.intensity = 3.1;
    lights.hemisphere.intensity = 1.55;
    group.add(lights.group);

    return { group, water, debris, cars, people, drips, lights };
  }, []);

  const t = local / 30;
  build.drips.update(t);

  // The water climbs, the debris bobs, the street keeps moving above.
  const rise = easeInOutCubic(local / duration);
  build.water.position.y = -10.4 + rise * 1.4;
  (build.water.material as THREE.MeshStandardMaterial).opacity = 0.9 + rise * 0.1;

  const pos = build.water.geometry.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i += 1) {
    pos.setZ(i, Math.sin(pos.getX(i) * 0.4 + t * 2.0) * 0.06 + Math.cos(pos.getY(i) * 0.6 - t * 1.4) * 0.05);
  }
  pos.needsUpdate = true;

  build.debris.forEach((box, i) => {
    box.position.y = -9.6 + rise * 1.2 + Math.sin(t * 1.6 + i) * 0.08;
    box.rotation.z = Math.sin(t * 0.9 + i) * 0.08;
  });

  build.cars.forEach((car, i) => {
    car.position.x = -30 + i * 14 + t * (6 + i);
    if (car.position.x > 50) car.position.x = -50;
  });
  build.people.forEach((p, i) => {
    p.position.x = -20 + i * 6 + Math.sin(t * 0.8 + i * 1.3) * 3;
    p.position.y = 0.5 + Math.abs(Math.sin(t * 2.4 + i)) * 0.05;
  });

  // Pull-back reveal: from the lowest flooded basement, up the shaft, out to
  // the dry street and the bright Loop.
  const reveal = easeInOutCubic(local / duration);
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        -3.2 + reveal * 9.0,
        -11.2 + reveal * 25.2,
        2.0 + reveal * 20.0,
      ),
      lookAt: new THREE.Vector3(4.5, -9.6 + reveal * 14.0, 0),
      fov: 34 + reveal * 26,
    },
    [Math.sin(t * 1.0) * 0.025, Math.cos(t * 0.8) * 0.025],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const UnderLoopScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 34, near: 0.1, far: 340, position: [-3.2, -11.2, 2.0] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <UnderLoopInner {...props} />
    <>
      <FacadeRow x={-14} z={-16} w={16} h={14} />
      <FacadeRow x={10} z={-16} w={15} h={17} />
      <FacadeRow x={-14} z={16} w={15} h={11} />
      <FacadeRow x={12} z={16} w={14} h={13} />
    </>
  </ThreeCanvas>
);