import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeEpisodeLights, makeGlowSprite, makeSpray, poseCamera } from "../rig";
import { makeCableBundle, makeCableWorker, makeTunnelLamp, makeTunnelRun } from "../subjects";
import { makeClayTexture, easeInOutCubic } from "../textures";

/**
 * WEEKS OF MUD — late 1991 into April. For months the tunnel passed only mud.
 * A telecommunications worker inspecting a cable filmed it and sent the tape to
 * the city, which saw nothing serious and opened a formal bidding process. The
 * camera drifts slowly along the run with the worker's lamp, the mud oozing and
 * the tape playing back in his small monitor.
 */

export type SceneProps = { local: number; duration: number };

const MudWeeksInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, ATMO.clayDark, 7, 40);
    scene.background = new THREE.Color(ATMO.clayDark);
  }, [scene]);

  const build = useMemo(() => {
    const group = new THREE.Group();

    const run = makeTunnelRun(24);
    run.group.position.set(-12, -4.4, 0);
    group.add(run.group);

    // Lamps dimming along the run — the tunnel has been dark since 1959.
    const lamps: THREE.Sprite[] = [];
    for (let i = 0; i < 4; i += 1) {
      const lamp = makeTunnelLamp();
      lamp.position.set(-8 + i * 5.5, -3.3, 1.15);
      lamps.push(lamp);
      group.add(lamp);
    }

    const cables = makeCableBundle(20);
    cables.position.set(-2, -3.0, -1.2);
    group.add(cables);

    // The clay lump bulging through the roof, and the grey mud under it.
    const lump = new THREE.Mesh(new THREE.SphereGeometry(1.0, 20, 16), new THREE.MeshStandardMaterial({ map: makeClayTexture(), color: ATMO.clay, roughness: 0.4, metalness: 0.12 }));
    lump.scale.set(1.5, 0.7, 1.6);
    lump.position.set(1.5, -3.1, 0);
    group.add(lump);

    const mudRibbon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.22, 3.0, 10),
      new THREE.MeshStandardMaterial({ color: "#4A4238", roughness: 0.35 }),
    );
    mudRibbon.rotation.z = Math.PI / 2 - 0.7;
    mudRibbon.position.set(0.2, -3.5, 0);
    group.add(mudRibbon);

    const mudLake = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 4.2),
      new THREE.MeshStandardMaterial({ color: "#4A4238", roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.9 }),
    );
    mudLake.rotation.x = -Math.PI / 2;
    mudLake.position.set(2, -5.9, 0);
    group.add(mudLake);

    // The worker, lamp on, camcorder on the tape.
    const worker = makeCableWorker();
    worker.group.position.set(-0.6, -6.2, 1.5);
    worker.group.rotation.y = -0.4;
    group.add(worker.group);

    // His monitor: the tape playing back, a small bright rec light.
    const monitor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 0.09), new THREE.MeshStandardMaterial({ color: "#20252E", roughness: 0.6 }));
    monitor.position.set(2.4, -5.1, 2.4);
    monitor.rotation.y = -0.7;
    group.add(monitor);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.66), new THREE.MeshBasicMaterial({ color: "#9FB8CC", transparent: true, opacity: 0.6 }));
    screen.position.set(2.35, -5.1, 2.44);
    screen.rotation.y = -0.7;
    group.add(screen);
    const rec = makeGlowSprite(ATMO.coral, 0.5, 0.9);
    rec.position.set(2.95, -4.72, 2.52);
    group.add(rec);

    // The dripping rhythm of mud and water.
    const drips = makeSpray({
      count: 80,
      origin: [0.2, -3.6, 0],
      velocity: [1.2, -1.0, 1.2],
      gravity: -7,
      size: 0.06,
      color: "#6E6656",
      opacity: 0.6,
      life: 1.5,
      seed: 43,
    });

    const klaxon = makeGlowSprite(ATMO.lamp, 2.6, 0.0);
    klaxon.position.set(-6, -3.2, 0);
    group.add(klaxon);

    const lights = makeEpisodeLights({ sky: ATMO.clay, ground: ATMO.clayDark, rimColor: "#7DD3FC", keyAngle: 1.1 });
    lights.key.intensity = 2.3;
    lights.hemisphere.intensity = 1.2;
    lights.rim.intensity = 0.8;
    group.add(lights.group);

    return { group, lamps, lump, mudRibbon, mudLake, drips, klaxon, monitor, screen, rec, worker, cables };
  }, []);

  const t = local / 30;
  build.drips.update(t);

  build.lamps.forEach((lamp, i) => {
    lamp.material.opacity = 0.35 + Math.sin(t * 2.1 + i * 2.3) * 0.12;
  });

  // The clay lump breathes as pore pressure builds; the ribbon thickens.
  const breathe = 1 + Math.sin(t * 1.4) * 0.05;
  build.lump.scale.set(1.5 * breathe, 0.7 * (2 - breathe), 1.6 * breathe);
  build.mudRibbon.scale.set(1, 1 + Math.sin(t * 1.9) * 0.15, 1);
  build.lump.rotation.z = Math.sin(t * 0.9) * 0.03;

  // The tape: a rolling scan line across the little monitor.
  const scan = (t * 0.9) % 1;
  (build.screen.material as THREE.MeshBasicMaterial).opacity = 0.4 + (scan < 0.5 ? 0.25 : 0);
  build.rec.material.opacity = (t % 2) < 1 ? 0.9 : 0.1;

  // The worker pans his camcorder to keep the leak in frame.
  build.worker.group.rotation.y = -0.4 + Math.sin(t * 0.6) * 0.14;
  build.worker.lamp.material.opacity = 0.7 + Math.sin(t * 3.4) * 0.1;

  // Slow drifting orbit: 100 degrees around the worker, easing in and out.
  const orbit = easeInOutCubic(local / duration);
  const ang = -1.3 + orbit * 1.75;
  const radius = 8.6 - orbit * 2.6;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        Math.sin(ang) * radius,
        -4.6 + orbit * 0.8,
        Math.cos(ang) * radius,
      ),
      lookAt: new THREE.Vector3(0.6, -4.2 + orbit * 0.2, 0.4),
      fov: 44 + Math.sin(orbit * Math.PI) * 4,
    },
    [Math.sin(t * 1.4) * 0.015, Math.cos(t * 1.2) * 0.015],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const MudWeeksScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 44, near: 0.1, far: 140, position: [-7, -4.5, 6] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <MudWeeksInner {...props} />
  </ThreeCanvas>
);