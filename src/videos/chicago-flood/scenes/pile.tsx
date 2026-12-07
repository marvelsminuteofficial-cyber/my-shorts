import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeEpisodeLights, makeGlowSprite, makeSpray, poseCamera, shake } from "../rig";
import { makeBridge, makeCraneBarge, makeTimberPiles, riverSurface } from "../subjects";
import { makeBrickTexture, makeLimestoneTexture, makeWindowGridTexture } from "../textures";
import { easeInOutCubic, easeOutCubic } from "../textures";

/**
 * COLD OPEN — 6 a.m., the Kinzie Street bridge, April 1992. Frame 0 is already
 * mid-strike: the diesel hammer drops on the steel piling, river spray jumps off
 * the water, and nobody on the barge knows what is four units under the mud. The
 * camera runs a low 120-degree arc around the pile from the water line up to the
 * hammer, so the very first frames show the mechanism that starts everything.
 */

export type SceneProps = { local: number; duration: number };

const Skyline: React.FC = () => {
  const group = useMemo(() => {
    const g = new THREE.Group();
    const brick = new THREE.MeshStandardMaterial({ map: makeBrickTexture(), color: ATMO.brick, roughness: 0.92 });
    const stone = new THREE.MeshStandardMaterial({ map: makeLimestoneTexture(), color: ATMO.limestone, roughness: 0.85 });
    const specs: [number, number, number, number][] = [
      [-26, -20, 9, 16],
      [-14, -22, 7, 12],
      [16, -21, 10, 18],
      [26, -19, 8, 14],
      [-30, -8, 6, 10],
      [-20, -6, 7, 13],
      [22, -6, 8, 15],
      [30, -8, 6, 11],
    ];
    specs.forEach(([x, z, w, h], i) => {
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, 11), brick);
      body.position.set(x, h / 2 - 1.6, z);
      body.castShadow = true;
      body.receiveShadow = true;
      g.add(body);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.7, 11.6), stone);
      cap.position.set(x, h - 1.2, z);
      g.add(cap);
      const face = new THREE.Mesh(
        new THREE.PlaneGeometry(w - 1.2, h - 3),
        new THREE.MeshBasicMaterial({ map: makeWindowGridTexture(Math.max(3, Math.round(w / 3)), Math.max(3, Math.round(h / 3.2)), 4 + (i % 3)) }),
      );
      face.position.set(x, h / 2 - 1.4, z + 5.6);
      g.add(face);
    });
    return g;
  }, []);
  return <primitive object={group} dispose={null} />;
};

const ColdOpenInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, ATMO.skyLow, 30, 190);
    scene.background = new THREE.Color(ATMO.sky);
  }, [scene]);

  const build = useMemo(() => {
    const group = new THREE.Group();

    // Sun low over the lakefront, one bright key plus the sky dome fill.
    const sun = makeGlowSprite("#FFF6DC", 22, 0.75);
    sun.position.set(-30, 9, -78);
    group.add(sun);

    // The river channel: limestone walls, water surface, a bridge abutment row.
    const channel = new THREE.Mesh(new THREE.BoxGeometry(120, 3.2, 17), new THREE.MeshStandardMaterial({ color: "#5D6672", roughness: 1 }));
    channel.position.set(0, -3.3, 0);
    group.add(channel);

    const water = riverSurface(120, 16);
    water.position.set(0, -1.6, 0);
    group.add(water);

    for (const side of [-1, 1]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(120, 2.4, 0.8), new THREE.MeshStandardMaterial({ map: makeLimestoneTexture(), color: ATMO.limestone, roughness: 0.9 }));
      wall.position.set(0, -0.4, side * 8.4);
      wall.castShadow = true;
      wall.receiveShadow = true;
      group.add(wall);
    }

    const bridge = makeBridge();
    bridge.group.position.set(8, -1.2, 0);
    group.add(bridge.group);

    const dolphin = makeTimberPiles(6);
    dolphin.position.set(9.6, -0.6, 4.6);
    group.add(dolphin);

    const barge = makeCraneBarge();
    barge.group.position.set(7.4, -1.4, 3.4);
    barge.group.rotation.y = -0.12;
    group.add(barge.group);

    // Spray off the water at each strike, and silt boiling at the pile foot.
    const splash = makeSpray({
      count: 150,
      origin: [8.6, -1.5, 2.6],
      velocity: [3.2, 7.4, 3.2],
      gravity: -12,
      size: 0.16,
      color: "#DDEBF5",
      opacity: 0.8,
      life: 1.1,
      seed: 5,
    });
    const silt = makeSpray({
      count: 90,
      origin: [8.9, -1.4, 2.9],
      velocity: [1.2, 3.4, 1.2],
      gravity: -6,
      size: 0.1,
      color: "#8E7A5C",
      opacity: 0.65,
      life: 2.0,
      seed: 9,
    });

    // Gulls working the channel.
    const gulls: THREE.Sprite[] = [];
    for (let i = 0; i < 4; i += 1) {
      const gull = makeGlowSprite("#F8FAFC", 0.5 + (i % 3) * 0.12, 0.85);
      gull.position.set(-22 + i * 8, 6 + (i % 4) * 1.4, -10 - (i % 3) * 5);
      gulls.push(gull);
      group.add(gull);
    }

    const lights = makeEpisodeLights({ sky: ATMO.sky, ground: ATMO.sidewalk, rimColor: "#7DD3FC", keyAngle: -2.5 });
    lights.key.intensity = 3.1;
    lights.hemisphere.intensity = 1.55;
    lights.rim.intensity = 1.2;
    group.add(lights.group);

    return { group, water, splash, silt, gulls, barge, bridge, lights };
  }, []);

  const t = local / 30;
  build.splash.update(t);
  build.silt.update(t);

  // Water motion: a slow chop plus a wake under the barge.
  const chop = (build.water.material as THREE.MeshStandardMaterial);
  const pos = build.water.geometry.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, Math.sin(x * 0.55 + t * 2.1) * 0.09 + Math.cos(y * 0.8 - t * 1.6) * 0.06);
  }
  pos.needsUpdate = true;
  chop.emissive = new THREE.Color(ATMO.riverFoam);
  chop.emissiveIntensity = 0.06;

  // Gulls drift and bank.
  build.gulls.forEach((gull, i) => {
    const p = (t * 0.7 + i * 2.1) % 6;
    gull.position.x = -24 + p * 5 + Math.sin(t * 0.6 + i) * 1.6;
    gull.position.y = 6 + (i % 4) * 1.4 + Math.sin(t * 1.3 + i * 2) * 0.5;
    gull.material.opacity = 0.5 + Math.abs(Math.sin(t * 1.1 + i)) * 0.4;
  });

  // The hammer cycle: strike every 22 frames, pile advancing a hair each time.
  // Frame 0 lands on the bottom of a stroke, so the first rendered frame is
  // already mid-impact with river spray in the air.
  const strike = (local + 4) % 22;
  const drop = Math.min(1, strike / 5);
  const hit = strike < 4;
  build.barge.hammer.position.y = 4.4 - easeOutCubic(drop) * 0.9 + (hit ? Math.sin(strike * 6) * 0.06 : 0);
  build.barge.pile.position.y = 4.0 - (Math.floor(local / 22) * 0.02);

  // The barge rocks against the wall, the pile shudders.
  build.barge.group.rotation.z = Math.sin(t * 1.7) * 0.012;
  build.barge.leads.position.x = Math.sin(t * 34) * 0.03 * (hit ? 1 : 0.4);

  // Low 120-degree arc: from the waterline at the east wall, round under the
  // hammer, up the pile toward the truss.
  const arc = easeInOutCubic(local / duration);
  const ang = -1.15 + arc * 2.1;
  const radius = 11.5 - arc * 5.2;
  const [sx, sy] = shake(local, 11, 0.055);
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        8 + Math.sin(ang) * radius * 0.5,
        -1.0 + arc * 2.6 + Math.sin(arc * 0.7) * 0.8,
        4.4 + Math.cos(ang) * radius,
      ),
      lookAt: new THREE.Vector3(7.6, -1.4 + arc * 3.4, 3.2),
      fov: 44 + arc * 6,
    },
    [sx + Math.sin(t * 3.1) * 0.02, sy + Math.cos(t * 2.7) * 0.02],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const PileScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 44, near: 0.1, far: 320, position: [13, -0.6, 12] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <ColdOpenInner {...props} />
    <Skyline />
  </ThreeCanvas>
);