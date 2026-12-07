import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeEpisodeLights, makeSpray, poseCamera } from "../rig";
import { makeTunnelLamp, makeTunnelRun, steelMat, timberMat, wetClayMat } from "../subjects";
import { makeClayTexture, makeTimberTexture, easeInOutCubic, span } from "../textures";

/**
 * THE WALL — the mechanism, in macro. Three and a half feet from the old tunnel,
 * a steel piling was driven into the river bed. It never punched through: it
 * packed the wet clay tight against the lining, and clay can flow. The camera
 * pushes in on the crack where the pore pressure is already squeezing a grey
 * sausage of liquefied clay through the roof.
 */

export type SceneProps = { local: number; duration: number };

const SQUEEZE = 34;

const WallInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, ATMO.clayDark, 5, 34);
    scene.background = new THREE.Color(ATMO.clayDark);
  }, [scene]);

  const build = useMemo(() => {
    const group = new THREE.Group();

    // The tunnel: one short run, so the camera can be right in it.
    const run = makeTunnelRun(16);
    run.group.position.set(-8, -4.4, 0);
    group.add(run.group);

    const lamp = makeTunnelLamp();
    lamp.position.set(-2, -3.3, 1.15);
    group.add(lamp);

    // River bed above: silt, water, and the old timber dolphin.
    const riverbed = new THREE.Mesh(new THREE.BoxGeometry(40, 1.2, 26), new THREE.MeshStandardMaterial({ color: "#4E5460", roughness: 1 }));
    riverbed.position.set(0, 1.2, 0);
    group.add(riverbed);

    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 26),
      new THREE.MeshStandardMaterial({ map: makeClayTexture(), color: ATMO.river, roughness: 0.4, metalness: 0.2, transparent: true, opacity: 0.55 }),
    );
    water.rotation.x = -Math.PI / 2;
    water.position.y = 1.4;
    group.add(water);

    // The new steel piling, driven three and a half feet from the tunnel wall.
    const newPile = new THREE.Mesh(new THREE.BoxGeometry(0.36, 9, 0.36), steelMat());
    newPile.position.set(2.9, -3.0, 0);
    newPile.castShadow = true;
    group.add(newPile);
    const newPileTip = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.6, 4), steelMat());
    newPileTip.position.set(2.9, 0.9, 0);
    newPileTip.rotation.y = Math.PI / 4;
    group.add(newPileTip);

    // The old wooden piles of the dolphin, weathered and cracked.
    const oldPiles: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i += 1) {
      const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 10, 8), timberMat());
      pile.position.set(4.6 + i * 0.9, -3.0, -2.4 + i * 2.4);
      group.add(pile);
      oldPiles.push(pile);
    }

    // Wet clay squeezed against the lining: the pressure building.
    const claySkin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.4, 5.2), wetClayMat());
    claySkin.position.set(2.2, -0.6, 0);
    claySkin.rotation.z = 0.06;
    claySkin.castShadow = true;
    group.add(claySkin);

    // The crack: a lens of liquefied clay bulging into the tunnel, plus the
    // grey ribbon it squirts through.
    const crackMat = new THREE.MeshStandardMaterial({ color: "#3E4A57", roughness: 0.35, metalness: 0.1 });
    const crack = new THREE.Mesh(new THREE.SphereGeometry(0.9, 18, 14), crackMat);
    crack.scale.set(0.55, 0.32, 1.5);
    crack.position.set(1.35, -2.55, 0);
    group.add(crack);

    const ribbon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.26, 2.6, 10),
      new THREE.MeshStandardMaterial({ color: "#333C48", roughness: 0.3, metalness: 0.15 }),
    );
    ribbon.rotation.z = Math.PI / 2 - 0.55;
    ribbon.position.set(0.6, -3.0, 0);
    group.add(ribbon);

    // Silt pump and a mud pile growing on the tunnel floor.
    const mudPile = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 12), new THREE.MeshStandardMaterial({ map: makeTimberTexture(), color: "#5A4E3C", roughness: 1 }));
    mudPile.scale.set(1, 0.35, 1);
    mudPile.position.set(-0.4, -6.0, 0);
    group.add(mudPile);

    const silt = makeSpray({
      count: 90,
      origin: [0.6, -3.0, 0],
      velocity: [1.6, 0.5, 1.6],
      gravity: -1.2,
      size: 0.07,
      color: "#6B7480",
      opacity: 0.55,
      life: 1.6,
      seed: 31,
    });

    const weeps = makeSpray({
      count: 60,
      origin: [1.4, -2.5, 0],
      velocity: [1.0, -1.4, 1.0],
      gravity: -5,
      size: 0.06,
      color: "#9FB2C4",
      opacity: 0.5,
      life: 1.2,
      seed: 37,
    });

    const lights = makeEpisodeLights({ sky: ATMO.clay, ground: ATMO.clayDark, rimColor: "#7DD3FC", keyAngle: 1.4 });
    lights.key.intensity = 2.5;
    lights.hemisphere.intensity = 1.25;
    lights.rim.intensity = 0.9;
    group.add(lights.group);

    return { group, crack, ribbon, mudPile, silt, weeps, lights, claySkin, run, oldPiles, newPile, water };
  }, []);

  const t = local / 30;
  build.silt.update(t);
  build.weeps.update(t);

  // The squeeze: the clay lens swells, the ribbon thickens, mud piles up.
  const squeeze = span(local, SQUEEZE, SQUEEZE + 40);
  const pulse = 1 + Math.sin(t * 3.1) * 0.06;
  build.crack.scale.set(0.55 + squeeze * 0.5, 0.32 + squeeze * 0.34, 1.5 + squeeze * 0.7);
  build.crack.scale.multiplyScalar(pulse);
  build.crack.position.x = 1.35 - squeeze * 0.28;
  build.ribbon.scale.set(1 + squeeze * 1.4, 1 + squeeze * 0.6, 1 + squeeze * 1.4);
  build.mudPile.scale.set(1 + squeeze * 1.6, 0.35 + squeeze * 0.5, 1 + squeeze * 1.6);
  build.mudPile.position.x = -0.4 - squeeze * 0.3;
  build.claySkin.position.x = 2.2 - squeeze * 0.18;

  // Water sweeps the bed, silt drifts off the piles.
  const wpos = build.water.geometry.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < wpos.count; i += 1) {
    wpos.setZ(i, Math.sin(wpos.getX(i) * 0.8 + t * 2.6) * 0.07);
  }
  wpos.needsUpdate = true;

  // Aggressive push-in from the rails to the crack, easing out, then a drift.
  const push = easeInOutCubic(local / duration);
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        -3.4 + push * 3.0,
        -5.0 + push * 2.2,
        6.6 - push * 4.6,
      ),
      lookAt: new THREE.Vector3(0.4 + push * 0.5, -2.5 + push * 0.3, 0),
      fov: 38 + push * 10,
    },
    [Math.sin(t * 0.9) * 0.02, Math.cos(t * 1.1) * 0.02],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const WallScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 38, near: 0.1, far: 120, position: [-3, -5, 7] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <WallInner {...props} />
  </ThreeCanvas>
);