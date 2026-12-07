import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeEpisodeLights, makeGlowSprite, makeSpray, poseCamera } from "../rig";
import { asphaltMat, brickMat, limestoneMat, makeCar, makeDumpTruck, makePedestrian, makeStreetlight, sidewalkMat } from "../subjects";
import { makeWindowGridTexture, easeInOutCubic, span } from "../textures";

/**
 * THREE DAYS LATER — the receipt. Downtown reopens: pumps still working the
 * basements, the Loop back to work, a damage bill near two billion dollars and
 * an insurance argument that runs for years over one word. The camera sweeps
 * the block from the sidewalk up to the cornices, with the pumps, the traffic
 * and the workers carrying on.
 */

export type SceneProps = { local: number; duration: number };

const Front: React.FC<{ x: number; z: number; w: number; h: number }> = ({ x, z, w, h }) => {
  const group = useMemo(() => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, 12), brickMat());
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.85, 12.8), limestoneMat());
    cap.position.y = h + 0.42;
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

const ReopenInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, ATMO.sky, 34, 210);
    scene.background = new THREE.Color(ATMO.sky);
  }, [scene]);

  const build = useMemo(() => {
    const group = new THREE.Group();

    const street = new THREE.Mesh(new THREE.BoxGeometry(110, 0.3, 50), asphaltMat());
    street.position.set(0, 0.05, 0);
    street.receiveShadow = true;
    group.add(street);
    for (const side of [-1, 1]) {
      const walk = new THREE.Mesh(new THREE.BoxGeometry(110, 0.46, 11), sidewalkMat());
      walk.position.set(0, 0.34, side * 24);
      walk.receiveShadow = true;
      group.add(walk);
      for (let i = -2; i <= 2; i += 1) {
        const light = makeStreetlight();
        light.position.set(i * 18, 0.5, side * 21.5);
        group.add(light);
      }
    }

    // Pumps and hoses still working the basements: a truck, a hose, a puddle.
    const pump = makeDumpTruck({ tipped: 0 });
    pump.group.position.set(-4, 0, 6.5);
    pump.group.rotation.y = 0.25;
    group.add(pump.group);

    const hose = new THREE.Mesh(
      new THREE.TorusGeometry(2.4, 0.16, 8, 24, Math.PI * 1.4),
      new THREE.MeshStandardMaterial({ color: "#2A3038", roughness: 0.85 }),
    );
    hose.position.set(-1.5, 0.4, 5.4);
    hose.rotation.x = Math.PI / 2;
    group.add(hose);

    const puddle = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 4),
      new THREE.MeshStandardMaterial({ color: "#3B4A45", roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.85 }),
    );
    puddle.rotation.x = -Math.PI / 2;
    puddle.position.set(-2, 0.32, 5.6);
    group.add(puddle);

    // The Loop at work again: traffic, cabs, people, a delivery van.
    const cars: THREE.Group[] = [];
    for (let i = 0; i < 6; i += 1) {
      const car = makeCar(i % 2 ? "#8E3B3B" : i === 1 ? "#2F5C86" : "#D8D3C6", i === 1 || i === 4);
      car.position.set(-34 + i * 13, 0, i % 2 ? -7 : 6);
      cars.push(car);
      group.add(car);
    }
    const people: THREE.Group[] = [];
    for (let i = 0; i < 10; i += 1) {
      const p = makePedestrian(i % 2 ? "#4C5A6B" : "#7A4A3A", i % 2 ? "#2E343D" : "#8A7A6A");
      p.position.set(-26 + i * 5.6, 0.5, i % 2 ? 21.6 : -21.6);
      people.push(p);
      group.add(p);
    }

    // The paper trail: a clipboard and a stack of files on a folding chair.
    const clipboard = new THREE.Group();
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.4, 0.06), new THREE.MeshStandardMaterial({ color: "#6E4E32", roughness: 0.9 }));
    board.castShadow = true;
    clipboard.add(board);
    const page = new THREE.Mesh(
      new THREE.PlaneGeometry(0.9, 1.3),
      new THREE.MeshBasicMaterial({ color: "#EDE6D2", transparent: true, opacity: 0.95 }),
    );
    page.position.z = 0.04;
    clipboard.add(page);
    clipboard.position.set(2.4, 1.0, 7.2);
    clipboard.rotation.set(-0.3, -0.6, 0.05);
    group.add(clipboard);

    const files = new THREE.Group();
    for (let i = 0; i < 4; i += 1) {
      const file = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.14, 2.2),
        new THREE.MeshStandardMaterial({ color: i % 2 ? "#D8CFB8" : "#C4BBA4", roughness: 0.95 }),
      );
      file.position.y = i * 0.16;
      file.rotation.y = i * 0.12;
      files.add(file);
    }
    files.position.set(4.2, 0.7, 8.0);
    group.add(files);

    // Puddles drying, grit washing down the kerb.
    const grit = makeSpray({
      count: 90,
      origin: [-2, 0.4, 6],
      velocity: [1.2, 1.4, 1.2],
      gravity: -5,
      size: 0.07,
      color: "#8E8570",
      opacity: 0.45,
      life: 1.4,
      seed: 101,
    });

    const bulb = makeGlowSprite("#FFF6DC", 18, 0.42);
    bulb.position.set(-38, 30, -66);
    group.add(bulb);

    const lights = makeEpisodeLights({ sky: ATMO.sky, ground: ATMO.sidewalk, rimColor: "#7DD3FC", keyAngle: -2.75 });
    lights.key.intensity = 3.1;
    lights.hemisphere.intensity = 1.55;
    group.add(lights.group);

    return { group, cars, people, grit, clipboard, files, hose, puddle, lights };
  }, []);

  const t = local / 30;
  build.grit.update(t);

  build.cars.forEach((car, i) => {
    car.position.x = -34 + i * 13 + t * (5.5 + i * 0.9);
    if (car.position.x > 54) car.position.x = -54;
  });
  build.people.forEach((p, i) => {
    p.position.x = -26 + i * 5.6 + Math.sin(t * 0.75 + i * 1.1) * 3.4;
    p.position.y = 0.5 + Math.abs(Math.sin(t * 2.3 + i * 0.9)) * 0.06;
  });
  build.clipboard.rotation.z = 0.05 + Math.sin(t * 3.1) * 0.05;
  build.hose.rotation.z = Math.sin(t * 1.3) * 0.03;

  const dry = span(local, 30, duration);
  (build.puddle.material as THREE.MeshStandardMaterial).opacity = 0.85 * (1 - dry * 0.7);

  // Sweeping 110-degree arc from the kerb up to the cornice line.
  const arc = easeInOutCubic(local / duration);
  const ang = -1.0 + arc * 1.9;
  const radius = 30 - arc * 11;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        Math.sin(ang) * radius * 0.5,
        1.2 + arc * 15,
        Math.cos(ang) * radius,
      ),
      lookAt: new THREE.Vector3(0, 1.0 + arc * 12, 0),
      fov: 40 + arc * 8,
    },
    [Math.sin(t * 1.1) * 0.02, Math.cos(t * 0.9) * 0.02],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const ReopenScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 40, near: 0.1, far: 340, position: [-12, 2, 26] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <ReopenInner {...props} />
    <>
      <Front x={-14} z={-16} w={16} h={16} />
      <Front x={10} z={-16} w={15} h={19} />
      <Front x={-14} z={16} w={15} h={12} />
      <Front x={12} z={16} w={14} h={15} />
    </>
  </ThreeCanvas>
);