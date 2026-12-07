import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeBurst, makeEpisodeLights, makeGlowSprite, makeSpray, poseCamera, shake } from "../rig";
import { makeTunnelRun } from "../subjects";
import { makeWaterTexture, makeWetClayTexture, easeInOutCubic, span } from "../textures";

/**
 * THE BREACH — 5:57 a.m., April 13, 1992. The clay between the river and the
 * crack liquefies and lets go: 250 million gallons of river pour straight into
 * the tunnel. Coral alarm light, a 20-foot hole in the bed, silt and brick dust
 * in a jet, decaying camera shake and a two-frame exposure flash. This is the
 * one event every beat has been waiting for.
 */

export type SceneProps = { local: number; duration: number };

const GIVE = 26;

const BreachInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, ATMO.riverDeep, 8, 46);
    scene.background = new THREE.Color(ATMO.riverDeep);
  }, [scene]);

  const build = useMemo(() => {
    const group = new THREE.Group();

    // The tunnel, breached at its roof.
    const run = makeTunnelRun(20);
    run.group.position.set(-10, -4.4, 0);
    group.add(run.group);

    // The river bed above, and the hole torn through it.
    const bed = new THREE.Mesh(new THREE.BoxGeometry(46, 1.6, 28), new THREE.MeshStandardMaterial({ color: "#4E5460", roughness: 1 }));
    bed.position.set(0, 0.5, 0);
    bed.castShadow = true;
    bed.receiveShadow = true;
    group.add(bed);

    const hole = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 2.4, 2.4, 20, 1, true),
      new THREE.MeshStandardMaterial({ map: makeWetClayTexture(), color: "#4A5460", roughness: 0.4, side: THREE.DoubleSide }),
    );
    hole.position.set(0, 0.5, 0);
    group.add(hole);

    // The river in two strips either side of the breach, so the hole reads.
    const waterMat = new THREE.MeshStandardMaterial({
      map: makeWaterTexture(),
      color: ATMO.river,
      roughness: 0.25,
      metalness: 0.3,
      transparent: true,
      opacity: 0.9,
    });
    const water = new THREE.Group();
    for (const x of [-13.4, 13.4]) {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(19.2, 28, 12, 14), waterMat);
      strip.rotation.x = -Math.PI / 2;
      strip.position.set(x, 1.32, 0);
      water.add(strip);
    }
    group.add(water);

    const jet = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 2.6, 7.4, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: "#BFE0F2",
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    );
    jet.position.set(0, -4.6, 0);
    group.add(jet);

    const jetCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.8, 1.5, 8.2, 12),
      new THREE.MeshBasicMaterial({ color: "#E8F4FC", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    jetCore.position.set(0, -4.8, 0);
    group.add(jetCore);

    // Water already standing in the tunnel, rising.
    const flood = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 5, 16, 6),
      new THREE.MeshStandardMaterial({ color: "#3B4A45", roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.94 }),
    );
    flood.rotation.x = -Math.PI / 2;
    flood.position.set(1, -6.1, 0);
    group.add(flood);

    // Silt, brick dust, spray, chunks of lining blowing out of the hole.
    const silt = makeSpray({
      count: 220,
      origin: [0, -1.0, 0],
      velocity: [4.2, 5.0, 4.2],
      gravity: -4,
      size: 0.13,
      color: "#8E8570",
      opacity: 0.8,
      life: 1.5,
      seed: 61,
    });

    const burst = makeBurst({
      count: 160,
      origin: [0, -1.4, 0],
      power: 9,
      seed: 67,
      color: "#C9BFA6",
      size: 0.22,
      gravity: -13,
      life: 2.2,
    });

    const cloud = makeGlowSprite("#DCE9F2", 7, 0.0);
    cloud.position.set(0, 0.6, 0);
    group.add(cloud);

    // Two-frame exposure flash: an additive sprite bolted in front of the lens.
    const flash = makeGlowSprite("#FFFFFF", 34, 0);
    flash.position.set(0, 0, -6);
    camera.add(flash);

    const shock = new THREE.Mesh(
      new THREE.RingGeometry(0.6, 0.9, 48),
      new THREE.MeshBasicMaterial({ color: "#DDEBF5", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
    );
    shock.rotation.x = -Math.PI / 2;
    shock.position.set(0, 0.6, 0);
    group.add(shock);

    const lights = makeEpisodeLights({ sky: ATMO.riverDeep, ground: ATMO.clayDark, rimColor: "#7DD3FC", keyAngle: 1.3 });
    lights.key.intensity = 2.6;
    lights.hemisphere.intensity = 1.3;
    lights.rim.intensity = 1.0;
    lights.alarm.position.set(0, -2.0, 0);
    group.add(lights.group);

    return { group, water, jet, jetCore, flood, silt, burst, cloud, shock, flash, lights, hole };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const t = local / 30;
  build.silt.update(t);
  build.burst.update(t, GIVE / 30);

  // The jet: nothing, then the river going in, then sustained roar.
  const give = span(local, GIVE, GIVE + 10);
  build.jet.material.opacity = give * 0.5;
  build.jet.scale.set(1 + Math.sin(t * 22) * 0.06, 1, 1 + Math.cos(t * 19) * 0.06);
  build.jetCore.material.opacity = give * (0.7 + Math.sin(t * 26) * 0.15);
  build.cloud.material.opacity = give * 0.55;
  build.cloud.scale.setScalar(6 + give * 5 + Math.sin(t * 7) * 0.5);
  build.lights.alarm.intensity = give * 16;

  // Water stands in the tunnel: it climbs as the beat runs.
  const rise = span(local, GIVE, duration);
  build.flood.position.y = -6.1 + rise * 1.5;
  build.flood.material.opacity = 0.6 + rise * 0.34;

  // Bed water collapsing toward the hole, and the shock ring leaving it.
  build.water.children.forEach((strip) => {
    const geo = (strip as THREE.Mesh).geometry;
    const pos = geo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const d = Math.max(0.4, Math.sqrt(x * x + y * y));
      pos.setZ(i, -give * (1.2 / d) * (1 + Math.sin(d * 3 - t * 6) * 0.3));
      pos.needsUpdate = true;
    }
  });

  const ring = span(local, GIVE, GIVE + 22);
  build.shock.scale.setScalar(1 + ring * 26);
  build.shock.material.opacity = ring * (1 - ring) * 0.9;

  // Camera: pull back to take in the scale, shake on the give, two-frame flash.
  const pull = easeInOutCubic(local / duration);
  const [sx, sy] = shake(local, GIVE, 0.34);
  const flash = span(local, GIVE, GIVE + 3) * (1 - span(local, GIVE + 3, GIVE + 6));
  build.flash.material.opacity = flash * 0.9;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        -6 + pull * 5.5,
        4.4 - pull * 3.0,
        13 - pull * 6.5,
      ),
      lookAt: new THREE.Vector3(0, -1.2, 0),
      fov: 40 + pull * 14,
    },
    [sx + Math.sin(t * 30) * 0.02, sy + Math.cos(t * 27) * 0.02],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const BreachScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 40, near: 0.1, far: 160, position: [-6, 4, 13] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <BreachInner {...props} />
  </ThreeCanvas>
);