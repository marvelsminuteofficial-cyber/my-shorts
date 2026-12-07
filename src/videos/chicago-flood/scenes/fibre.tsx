import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeEpisodeLights, makeGlowSprite, makeSpray, poseCamera } from "../rig";
import { concreteMat, makeBridge, makeFibreBundle, makeTunnelLamp, makeTunnelRun, steelMat, riverSurface } from "../subjects";
import { easeInOutCubic } from "../textures";

/**
 * CALLBACK — the same bridge, the same river, the same piling in the mud, and
 * nobody died. The watertight hatches the city bolted on afterwards are at the
 * river crossings, and the tunnel runs quietly on as fibre conduit. The camera
 * starts on the pile at dawn, pulls back over the water, and rises into the
 * daylight with the cyan strands glowing under the Loop.
 */

export type SceneProps = { local: number; duration: number };

const FibreInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, ATMO.sky, 30, 200);
    scene.background = new THREE.Color(ATMO.sky);
  }, [scene]);

  const build = useMemo(() => {
    const group = new THREE.Group();

    // The bridge, exactly where it was.
    const bridge = makeBridge();
    bridge.group.position.set(9, -1.5, 0);
    group.add(bridge.group);

    const channel = new THREE.Mesh(new THREE.BoxGeometry(120, 3.2, 20), new THREE.MeshStandardMaterial({ color: "#5D6672", roughness: 1 }));
    channel.position.set(0, -4.4, 0);
    group.add(channel);

    const water = riverSurface(120, 19);
    water.position.set(0, -2.6, 0);
    group.add(water);

    // The pile is still in the river bed, weathered, with the plug beside it.
    const pile = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.0, 0.36), steelMat());
    pile.position.set(10.4, -2.0, 1.6);
    pile.rotation.z = 0.03;
    pile.castShadow = true;
    group.add(pile);
    const plug = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.8, 1.2, 12), concreteMat());
    plug.position.set(10.9, -2.4, 1.0);
    group.add(plug);

    // The watertight hatch now bolted at the river crossing.
    const hatch = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.9, 0.2), new THREE.MeshStandardMaterial({ color: "#6C7688", roughness: 0.6, metalness: 0.4 }));
    frame.castShadow = true;
    hatch.add(frame);
    const door = new THREE.Mesh(new THREE.BoxGeometry(3.0, 3.5, 0.12), new THREE.MeshStandardMaterial({ color: "#9AA6B4", roughness: 0.55, metalness: 0.35 }));
    door.position.z = 0.12;
    hatch.add(door);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 8, 20), steelMat());
    wheel.position.set(0.9, 0, 0.3);
    hatch.add(wheel);
    hatch.position.set(0, -6.6, 0);
    hatch.rotation.y = Math.PI / 2;
    group.add(hatch);

    // The tunnel, quiet now, with fibre running the length of it.
    const run = makeTunnelRun(30);
    run.group.position.set(-15, -8.6, 0);
    group.add(run.group);

    const lamp = makeTunnelLamp();
    lamp.position.set(-8, -7.4, 1.15);
    group.add(lamp);

    const fibre = makeFibreBundle(28);
    fibre.position.set(-1, -7.0, -1.15);
    group.add(fibre);
    const fibre2 = makeFibreBundle(28);
    fibre2.position.set(-1, -7.0, 1.15);
    group.add(fibre2);

    // A trickle where the wall was patched, and motes in the air.
    const drip = makeSpray({
      count: 40,
      origin: [9.2, -5.4, 1.2],
      velocity: [0.4, -0.8, 0.4],
      gravity: -4,
      size: 0.05,
      color: "#9FB8CC",
      opacity: 0.35,
      life: 1.6,
      seed: 103,
    });
    const motes = makeSpray({
      count: 90,
      origin: [0, -4, 0],
      velocity: [1.2, 0.6, 1.2],
      gravity: 0,
      size: 0.05,
      color: "#D8E8F4",
      opacity: 0.3,
      life: 3.2,
      seed: 107,
    });

    const sun = makeGlowSprite("#FFF6DC", 24, 0.7);
    sun.position.set(-26, 11, -80);
    group.add(sun);

    const glint = makeGlowSprite(ATMO.cyan, 6, 0.5);
    glint.position.set(-1, -7.0, 0);
    group.add(glint);

    const lights = makeEpisodeLights({ sky: ATMO.sky, ground: ATMO.sidewalk, rimColor: "#7DD3FC", keyAngle: -2.85 });
    lights.key.intensity = 3.2;
    lights.hemisphere.intensity = 1.6;
    group.add(lights.group);

    return { group, water, pile, plug, hatch, fibre, fibre2, drip, motes, sun, glint, wheel, lights };
  }, []);

  const t = local / 30;
  build.drip.update(t);
  build.motes.update(t);

  // Water motion, the wheel on the hatch, the fibre pulsing.
  const pos = build.water.geometry.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i += 1) {
    pos.setZ(i, Math.sin(pos.getX(i) * 0.3 + t * 0.9) * 0.06 + Math.cos(pos.getY(i) * 0.4 - t * 0.7) * 0.05);
  }
  pos.needsUpdate = true;

  build.wheel.rotation.z = Math.sin(t * 0.4) * 0.2;
  const pulse = 0.55 + Math.sin(t * 1.6) * 0.14;
  (build.fibre.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse;
  (build.fibre2.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse;
  build.glint.material.opacity = 0.3 + Math.sin(t * 1.6) * 0.1;

  // Pull back and up: from the pile in the river to the bright daylight over
  // the Loop, with the tunnel glowing below.
  const back = easeInOutCubic(local / duration);
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        9.6 + back * 3.0,
        -3.2 + back * 22,
        4.6 + back * 18,
      ),
      lookAt: new THREE.Vector3(9.0, -2.4 + back * 5.0, 1.0),
      fov: 40 + back * 18,
    },
    [Math.sin(t * 1.0) * 0.015, Math.cos(t * 0.9) * 0.015],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const FibreScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 40, near: 0.1, far: 320, position: [9, -3, 5] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <FibreInner {...props} />
  </ThreeCanvas>
);