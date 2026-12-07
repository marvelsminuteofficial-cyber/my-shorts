import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeEpisodeLights, makeGlowSprite, makeSpray, poseCamera } from "../rig";
import { asphaltMat, makeBarricade, makeBridge, makeDumpTruck, makeStreetlight, sidewalkMat, steelMat } from "../subjects";
import { makeBidPageTexture, easeInOutCubic } from "../textures";

/**
 * THE BID — spring 1992, the same spot, no emergency. The city had seen the
 * tape, called it nothing serious, and opened a formal bidding process for the
 * repair, so the crews idled, the barricades stood, the river moved under the
 * bridge and the clay kept creeping through the lining below. A slow push with
 * a gentle arc; the only new motion is a hazard light, a clipboard and clouds.
 */

export type SceneProps = { local: number; duration: number };

const AprilBridgeInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, ATMO.sky, 30, 190);
    scene.background = new THREE.Color(ATMO.sky);
  }, [scene]);

  const build = useMemo(() => {
    const group = new THREE.Group();

    // Street, sidewalks, kerbs, lamps: an ordinary Loop morning.
    const street = new THREE.Mesh(new THREE.BoxGeometry(120, 0.3, 44), asphaltMat());
    street.position.set(0, 0.05, 0);
    street.receiveShadow = true;
    group.add(street);
    for (const side of [-1, 1]) {
      const walk = new THREE.Mesh(new THREE.BoxGeometry(120, 0.44, 9), sidewalkMat());
      walk.position.set(0, 0.32, side * 24);
      walk.receiveShadow = true;
      group.add(walk);
      const kerb = new THREE.Mesh(new THREE.BoxGeometry(120, 0.44, 0.7), new THREE.MeshStandardMaterial({ color: "#B7B3AA", roughness: 0.95 }));
      kerb.position.set(0, 0.32, side * 19.6);
      group.add(kerb);
      for (let i = -2; i <= 2; i += 1) {
        const light = makeStreetlight();
        light.position.set(i * 17, 0.5, side * 21.5);
        group.add(light);
      }
    }

    const bridge = makeBridge();
    bridge.group.position.set(10, -1.4, 0);
    group.add(bridge.group);

    // The river in its walls, flat and slow.
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 17),
      new THREE.MeshStandardMaterial({ color: ATMO.river, roughness: 0.35, metalness: 0.25, transparent: true, opacity: 0.95 }),
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, -1.6, 0);
    group.add(water);

    // Idled trucks, barricades, a clipboard on a post.
    const trucks: THREE.Group[] = [];
    for (let i = 0; i < 3; i += 1) {
      const truck = makeDumpTruck({ tipped: 0 });
      truck.group.position.set(6 + i * 5.4, -1.4, -9 + (i % 2) * 4);
      truck.group.rotation.y = i === 1 ? 0.2 : -0.1;
      trucks.push(truck.group);
      group.add(truck.group);
    }
    const rotary = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.2, 12),
      new THREE.MeshBasicMaterial({ color: ATMO.amber }),
    );
    rotary.rotation.z = Math.PI / 2;
    rotary.position.set(8.6, 1.3, -8.2);
    group.add(rotary);

    const posts: THREE.Group[] = [];
    for (let i = 0; i < 5; i += 1) {
      const barricade = makeBarricade();
      barricade.position.set(4 + i * 2.6, -1.4, 7.6);
      barricade.rotation.y = i % 2 ? 0.12 : -0.12;
      posts.push(barricade);
      group.add(barricade);
    }

    // The clipboard: the bid package the city was quietly waiting on.
    const clipboard = new THREE.Group();
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.5, 0.06), new THREE.MeshStandardMaterial({ color: "#6E4E32", roughness: 0.9 }));
    board.castShadow = true;
    clipboard.add(board);
    const page = new THREE.Mesh(
      new THREE.PlaneGeometry(1.0, 1.4),
      new THREE.MeshBasicMaterial({ map: makeBidPageTexture(), transparent: true }),
    );
    page.position.z = 0.04;
    clipboard.add(page);
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.06), steelMat());
    clip.position.set(0, 0.66, 0.06);
    clipboard.add(clip);
    clipboard.position.set(5.2, -0.6, 6.4);
    clipboard.rotation.set(-0.35, -0.5, 0.06);
    group.add(clipboard);

    // Clouds, gulls, exhaust, silt still weeping below.
    const clouds: THREE.Sprite[] = [];
    for (let i = 0; i < 5; i += 1) {
      const cloud = makeGlowSprite("#F8FAFC", 10 + (i % 3) * 5, 0.5);
      cloud.position.set(-40 + i * 18, 16 + (i % 3) * 5, -52 - (i % 2) * 14);
      clouds.push(cloud);
      group.add(cloud);
    }

    const gulls: THREE.Sprite[] = [];
    for (let i = 0; i < 3; i += 1) {
      const gull = makeGlowSprite("#F8FAFC", 0.5, 0.8);
      gull.position.set(-16 + i * 9, 7 + (i % 3) * 2, -6 - (i % 2) * 6);
      gulls.push(gull);
      group.add(gull);
    }

    const exhaust = makeSpray({
      count: 60,
      origin: [6.4, 0.4, -7.6],
      velocity: [0.6, 1.6, 0.6],
      gravity: 0.4,
      size: 0.14,
      color: "#9AA3AD",
      opacity: 0.22,
      life: 2.6,
      seed: 53,
    });

    const weep = makeSpray({
      count: 40,
      origin: [11.4, -3.6, 1.4],
      velocity: [0.5, 0.6, 0.5],
      gravity: -1.6,
      size: 0.05,
      color: "#6B7480",
      opacity: 0.4,
      life: 2.0,
      seed: 59,
    });

    const lights = makeEpisodeLights({ sky: ATMO.sky, ground: ATMO.sidewalk, rimColor: "#7DD3FC", keyAngle: -2.6 });
    lights.key.intensity = 3.0;
    lights.hemisphere.intensity = 1.5;
    group.add(lights.group);

    return { group, water, clouds, gulls, trucks, exhaust, weep, rotary, clipboard, lights };
  }, []);

  const t = local / 30;
  build.exhaust.update(t);
  build.weep.update(t);

  // Water motion, clouds drifting, gulls wheeling.
  const pos = build.water.geometry.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i += 1) {
    pos.setZ(i, Math.sin(pos.getX(i) * 0.3 + t * 0.9) * 0.05 + Math.cos(pos.getY(i) * 0.5 - t * 0.7) * 0.04);
  }
  pos.needsUpdate = true;

  build.clouds.forEach((cloud, i) => {
    cloud.position.x = -40 + i * 18 + t * 1.1;
    if (cloud.position.x > 60) cloud.position.x = -60;
  });
  build.gulls.forEach((gull, i) => {
    gull.position.x = -16 + i * 9 + Math.sin(t * 0.5 + i * 2) * 6;
    gull.position.y = 7 + (i % 3) * 2 + Math.sin(t * 1.4 + i) * 0.6;
  });

  // The only real action: a hazard light and a clipboard page flapping.
  const blink = Math.sin(t * 4.2) > 0 ? 1 : 0.15;
  (build.rotary.material as THREE.MeshBasicMaterial).opacity = blink;
  build.rotary.rotation.y = t * 9;
  build.clipboard.rotation.z = 0.06 + Math.sin(t * 3.3) * 0.05;

  // Slow push along the bridge with a 30-degree arc; never parked.
  const push = easeInOutCubic(local / duration);
  const ang = -0.55 + push * 0.5;
  const radius = 26 - push * 9;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        6 + Math.sin(ang) * radius * 0.45,
        3.4 + push * 2.6,
        Math.cos(ang) * radius * 0.9,
      ),
      lookAt: new THREE.Vector3(9.4, 0.4 + push * 1.2, -1.5),
      fov: 46 + push * 6,
    },
    [Math.sin(t * 1.1) * 0.02, Math.cos(t * 0.9) * 0.02],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const AprilBridgeScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 46, near: 0.1, far: 320, position: [14, 5, 22] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <AprilBridgeInner {...props} />
  </ThreeCanvas>
);