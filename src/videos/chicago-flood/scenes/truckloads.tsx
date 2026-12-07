import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeBurst, makeEpisodeLights, makeGlowSprite, makeSpray, poseCamera } from "../rig";
import { makeBarricade, makeBridge, makeDumpTruck, limestoneMat, makeStreetlight, sidewalkMat } from "../subjects";
import { makeHazardTexture, easeInOutCubic, span } from "../textures";

/**
 * SIXTY-FIVE TRUCKLOADS — the fight back. Crews dump rock, cement and old
 * mattresses into a hole twenty feet wide. The river level is dropped by opening
 * the locks downstream, and Kenny Construction pushes quick-setting concrete
 * into drilled shafts to form emergency plugs, police escorting the delivery
 * trucks. A low-angle push past a tipping truck into the plug, dust rolling.
 */

export type SceneProps = { local: number; duration: number };

const DUMP = 16;
const PLUG = 74;

const TruckloadsInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, ATMO.skyLow, 22, 170);
    scene.background = new THREE.Color(ATMO.sky);
  }, [scene]);

  const build = useMemo(() => {
    const group = new THREE.Group();

    // The bridge, the abutment and the river at a lower level.
    const bridge = makeBridge();
    bridge.group.position.set(9, -1.9, 0);
    group.add(bridge.group);

    const channel = new THREE.Mesh(new THREE.BoxGeometry(110, 3.0, 20), new THREE.MeshStandardMaterial({ color: "#5D6672", roughness: 1 }));
    channel.position.set(0, -4.6, 0);
    group.add(channel);

    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 19),
      new THREE.MeshStandardMaterial({ color: ATMO.river, roughness: 0.32, metalness: 0.25, transparent: true, opacity: 0.92 }),
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, -2.4, 0);
    group.add(water);

    // The rock pile, mattresses and cement bags stacked at the breach.
    const rock = new THREE.Group();
    const lump = new THREE.MeshStandardMaterial({ color: "#7E8894", roughness: 1 });
    for (let i = 0; i < 26; i += 1) {
      const r = new THREE.Mesh(new THREE.SphereGeometry(0.42 + (i % 4) * 0.12, 8, 6), lump);
      const a = hashish(i * 3.1) * Math.PI * 2;
      const rad = 0.6 + hashish(i * 7.7) * 3.2;
      r.position.set(Math.cos(a) * rad, -2.2 + hashish(i * 5.3) * 1.4, Math.sin(a) * rad);
      r.scale.set(1, 0.7 + hashish(i * 2.2) * 0.5, 1);
      r.castShadow = true;
      rock.add(r);
    }
    rock.position.set(9.6, 0, 2.4);
    group.add(rock);

    const mattresses = new THREE.Group();
    const matMat = new THREE.MeshStandardMaterial({ map: makeHazardTexture(), color: "#E4E7EB", roughness: 0.95 });
    for (let i = 0; i < 6; i += 1) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.34, 0.8), matMat);
      m.position.set(7.4 + (i % 3) * 1.7, -1.4 + (i % 2) * 0.4, 4.2 + (i % 2) * 0.9);
      m.rotation.y = i * 0.4;
      mattresses.add(m);
    }
    group.add(mattresses);

    // The concrete plug going into drilled shafts: grey cylinders, wet shine.
    const plug = new THREE.Group();
    const plugMat = new THREE.MeshStandardMaterial({ color: "#9AA0A4", roughness: 0.35, metalness: 0.1 });
    for (let i = 0; i < 4; i += 1) {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 3.4, 10), plugMat);
      shaft.position.set(8.2 + (i % 2) * 2.4, -2.0, 1.2 + (i % 3) * 1.6);
      plug.add(shaft);
    }
    const cap = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.6, 3.2), plugMat);
    cap.position.set(9.4, -0.4, 2.0);
    plug.add(cap);
    group.add(plug);

    // Trucks at the breach, one tipping its bed.
    const truckA = makeDumpTruck({ tipped: 1 });
    truckA.group.position.set(6.4, -2.0, 7.2);
    truckA.group.rotation.y = -0.35;
    group.add(truckA.group);

    const truckB = makeDumpTruck({ tipped: 0 });
    truckB.group.position.set(12.6, -2.0, 7.8);
    truckB.group.rotation.y = 0.22;
    group.add(truckB.group);

    // Street, barricades and a streetlight for scale.
    const walk = new THREE.Mesh(new THREE.BoxGeometry(110, 0.5, 26), sidewalkMat());
    walk.position.set(0, 0.1, 22);
    walk.receiveShadow = true;
    group.add(walk);
    const kerb = new THREE.Mesh(new THREE.BoxGeometry(110, 0.5, 0.8), limestoneMat());
    kerb.position.set(0, 0.1, 9.4);
    group.add(kerb);

    for (let i = 0; i < 6; i += 1) {
      const b = makeBarricade();
      b.position.set(2 + i * 2.8, 0.1, 10.6);
      b.rotation.y = i % 2 ? 0.1 : -0.1;
      group.add(b);
    }
    const lamp = makeStreetlight();
    lamp.position.set(16, 0.1, 12);
    group.add(lamp);

    // Dust, chips, river spray off the work.
    const dust = makeSpray({
      count: 180,
      origin: [9.4, -0.6, 2.0],
      velocity: [3.4, 3.0, 3.4],
      gravity: -3.2,
      size: 0.2,
      color: "#C4BCA8",
      opacity: 0.4,
      life: 2.6,
      seed: 83,
    });
    const chips = makeBurst({
      count: 120,
      origin: [9.2, 0.4, 2.2],
      power: 6,
      seed: 89,
      color: "#C9BFA6",
      size: 0.18,
      gravity: -12,
      life: 1.6,
    });
    const foam = makeSpray({
      count: 70,
      origin: [9.4, -1.4, 1.2],
      velocity: [1.6, 2.2, 1.6],
      gravity: -7,
      size: 0.1,
      color: "#DDEBF5",
      opacity: 0.55,
      life: 1.3,
      seed: 97,
    });

    const bulb = makeGlowSprite("#FFF6DC", 14, 0.5);
    bulb.position.set(30, 24, -54);
    group.add(bulb);

    const lights = makeEpisodeLights({ sky: ATMO.sky, ground: ATMO.sidewalk, rimColor: "#7DD3FC", keyAngle: -2.65 });
    lights.key.intensity = 3.0;
    lights.hemisphere.intensity = 1.5;
    group.add(lights.group);

    return { group, water, rock, mattresses, plug, truckA, dust, chips, foam, lights };
  }, []);

  const t = local / 30;
  build.dust.update(t);
  build.chips.update(t, DUMP / 30);
  build.foam.update(t);

  // Water motion, and the lowered river level: the locks downstream are open.
  const pos = build.water.geometry.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i += 1) {
    pos.setZ(i, Math.sin(pos.getX(i) * 0.35 + t * 1.2) * 0.05);
  }
  pos.needsUpdate = true;

  // One truck tips its load; the plug grows as concrete goes in.
  const tip = span(local, DUMP, DUMP + 26);
  build.truckA.bed.rotation.x = tip * -0.7;
  const raise = span(local, DUMP + 6, DUMP + 30);
  build.rock.position.y = raise * 0.6;
  build.rock.children.forEach((r, i) => {
    r.position.y += Math.sin(t * 2 + i) * 0.02 * raise;
  });

  const set = span(local, PLUG, PLUG + 40);
  build.plug.children.forEach((p) => {
    p.position.y = (p.position.y < -1 ? -2.0 : -0.4) + set * 0.5;
    (p as THREE.Mesh).scale.set(1 + set * 0.15, 1 + set * 0.3, 1 + set * 0.15);
  });

  // Low-angle push from the street past the truck into the plug at the wall.
  const push = easeInOutCubic(local / duration);
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        16.5 - push * 9.0,
        1.4 + push * 0.8,
        12.5 - push * 8.6,
      ),
      lookAt: new THREE.Vector3(10.2, -1.6 + push * 0.6, 2.2),
      fov: 40 + push * 8,
    },
    [Math.sin(t * 2.0) * 0.018, Math.cos(t * 1.8) * 0.018],
  );

  return <primitive object={build.group} dispose={null} />;
};

/** Deterministic jitter for the rock pile, never Math.random in a render. */
const hashish = (seed: number): number => {
  const v = Math.sin(seed * 91.7 + 13.13) * 4375.5453;
  return v - Math.floor(v);
};

export const TruckloadsScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 40, near: 0.1, far: 260, position: [16, 2, 13] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <TruckloadsInner {...props} />
  </ThreeCanvas>
);