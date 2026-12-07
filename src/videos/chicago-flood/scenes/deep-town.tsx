import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeEpisodeLights, makeGlowSprite, makeSpray, poseCamera } from "../rig";
import { asphaltMat, brickMat, limestoneMat, makeCar, makePedestrian, makeTunnelLamp, makeTunnelRun, sidewalkMat, makeStreetlight } from "../subjects";
import { makeClayTexture, makeWindowGridTexture, easeInOutCubic, span } from "../textures";

/**
 * FORTY FEET DOWN — the scale beat. A vertical pull-back that starts inside the
 * tunnel at the rails and climbs through forty feet of blue Chicago clay, past
 * the watertight fire door, the sidewalk and the street, until the whole Loop
 * block and the sixty miles of tunnel running under it are one picture.
 */

export type SceneProps = { local: number; duration: number };

const Row: React.FC<{ x: number; z: number; w: number; h: number }> = ({ x, z, w, h }) => {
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

const DepthInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, ATMO.sky, 26, 170);
    scene.background = new THREE.Color(ATMO.sky);
  }, [scene]);

  const build = useMemo(() => {
    const group = new THREE.Group();

    // The clay column: forty feet of soft blue Chicago clay between the street
    // and the tunnel roof, with a sand seam and a few clay lumps.
    const clay = new THREE.Mesh(
      new THREE.BoxGeometry(90, 40, 60),
      new THREE.MeshStandardMaterial({ map: makeClayTexture(), color: ATMO.clay, roughness: 1 }),
    );
    clay.position.set(0, -21, 0);
    group.add(clay);

    const tunnel = makeTunnelRun(30);
    tunnel.group.position.set(-15, -6.2, 0);
    group.add(tunnel.group);

    const lamp = makeTunnelLamp();
    lamp.position.set(-6, -5.2, 1.15);
    group.add(lamp);

    // Street level: sidewalk, asphalt, kerb, lamp posts and a crossing signal.
    const street = new THREE.Mesh(new THREE.BoxGeometry(90, 0.3, 60), asphaltMat());
    street.position.set(0, 0.05, 0);
    street.receiveShadow = true;
    group.add(street);

    for (const side of [-1, 1]) {
      const walk = new THREE.Mesh(new THREE.BoxGeometry(90, 0.42, 8), sidewalkMat());
      walk.position.set(0, 0.3, side * 24);
      walk.receiveShadow = true;
      group.add(walk);
      const kerb = new THREE.Mesh(new THREE.BoxGeometry(90, 0.42, 0.6), limestoneMat());
      kerb.position.set(0, 0.3, side * 19.9);
      group.add(kerb);
      for (let i = -2; i <= 2; i += 1) {
        const light = makeStreetlight();
        light.position.set(i * 16, 0.5, side * 21.5);
        group.add(light);
      }
    }

    const cars: THREE.Group[] = [];
    for (let i = 0; i < 4; i += 1) {
      const car = makeCar(i % 2 ? "#8E3B3B" : i === 1 ? "#2F5C86" : "#D8D3C6", i === 0);
      car.position.set(-26 + i * 15, 0, i % 2 ? -7 : 6);
      cars.push(car);
      group.add(car);
    }

    const people: THREE.Group[] = [];
    for (let i = 0; i < 7; i += 1) {
      const p = makePedestrian(i % 2 ? "#4C5A6B" : i % 3 ? "#7A4A3A" : "#C4BBA4", i % 2 ? "#2E343D" : "#8A7A6A");
      p.position.set(-18 + i * 6, 0.5, i % 2 ? 21.5 : -21.5);
      people.push(p);
      group.add(p);
    }

    // Two rings on the clay column: street level and tunnel roof, the dimension.
    const rings: THREE.Mesh[] = [];
    for (const [y, color] of [[-5.4, ATMO.cyan], [0.1, ATMO.amber]] as [number, string][]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(13, 0.22, 8, 48),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75 }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = y;
      rings.push(ring);
      group.add(ring);
    }

    // Receding tunnel branches in the haze: sixty miles, running both ways.
    const branches: THREE.Group[] = [];
    for (let i = 0; i < 7; i += 1) {
      const run = makeTunnelRun(26);
      run.group.position.set(-34 + i * 11, -6.2, -14 - (i % 3) * 9);
      branches.push(run.group);
      group.add(run.group);
    }

    const motes = makeSpray({
      count: 130,
      origin: [0, -3, 0],
      velocity: [1.2, 0.8, 1.2],
      gravity: 0,
      size: 0.05,
      color: "#C9D8E8",
      opacity: 0.4,
      life: 3.4,
      seed: 23,
    });

    const bulb = makeGlowSprite("#FFF6DC", 14, 0.5);
    bulb.position.set(34, 26, -60);
    group.add(bulb);

    const lights = makeEpisodeLights({ sky: ATMO.sky, ground: ATMO.clay, rimColor: "#7DD3FC", keyAngle: -2.7 });
    lights.key.intensity = 3.0;
    lights.hemisphere.intensity = 1.5;
    group.add(lights.group);

    return { group, clay, tunnel, cars, people, branches, motes, lights };
  }, []);

  const t = local / 30;
  build.motes.update(t);

  // The one continuous secondary motion: the Loop keeps working while we climb.
  build.cars.forEach((car, i) => {
    car.position.x = -26 + i * 15 + t * (5 + i * 1.4);
    if (car.position.x > 44) car.position.x = -44;
  });
  build.people.forEach((p, i) => {
    p.position.x = -18 + i * 6 + Math.sin(t * 0.7 + i) * 2.4;
    p.position.y = 0.5 + Math.abs(Math.sin(t * 2.2 + i * 1.4)) * 0.05;
  });
  build.branches.forEach((b, i) => {
    b.position.x = -34 + i * 11 + Math.sin(t * 0.4 + i) * 0.4;
  });

  // Vertical pull-back out of the clay into the daylight over the Loop.
  const climb = easeInOutCubic(local / duration);
  const shakeY = Math.sin(t * 26) * 0.012 * span(local, 0, 6);
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        -8 + climb * 4,
        -8.6 + climb * 26,
        10 + climb * 24,
      ),
      lookAt: new THREE.Vector3(0, -5.2 + climb * 8, 0),
      fov: 34 + climb * 24,
    },
    [Math.sin(t * 1.2) * 0.03, shakeY],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const DeepTownScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 34, near: 0.1, far: 320, position: [-8, -8, 12] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <DepthInner {...props} />
    <>
      <Row x={-16} z={-16} w={16} h={14} />
      <Row x={6} z={-16} w={14} h={11} />
      <Row x={-16} z={16} w={15} h={17} />
      <Row x={8} z={16} w={13} h={12} />
    </>
  </ThreeCanvas>
);