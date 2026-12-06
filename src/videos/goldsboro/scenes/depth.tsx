import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { ATMO } from "../palette";
import { applyFog, makeEpisodeLights, makeSpray, poseCamera } from "../rig";
import {
  makeDigWell,
  makeField,
} from "../subjects";
import { easeInOutCubic, span } from "../textures";

/**
 * DEPTH — the January dig, cut open. Shored in plywood, pumped against a high
 * water table, the shaft reaches forty-two feet and stops; the fusion secondary
 * is still down there, a hundred and eighty feet under the field. The camera
 * rides down the shaft and then pulls back to the surface.
 */

export type SceneProps = { local: number; duration: number };

const DepthInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => {
    applyFog(scene, ATMO.dawnSky, 12, 90);
    scene.background = new THREE.Color(ATMO.dawnHigh);
  }, [scene]);

  const build = useMemo(() => {
    const field = makeField({ size: 90, dawn: true });
    const well = makeDigWell();
    well.group.position.y = 0;

    // Surface ring: torn earth at the mouth of the shaft, and a pump rig.
    const rimMat = new THREE.MeshStandardMaterial({ map: undefined, color: "#4A3F2E", roughness: 1 });
    const rim = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.5, 10, 28), rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.05;

    const pump = new THREE.Group();
    const pumpBody = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.2, 12), new THREE.MeshStandardMaterial({ color: "#3A4457", roughness: 0.6, metalness: 0.4 }));
    pumpBody.position.set(-3.6, 0.6, -1.5);
    pump.add(pumpBody);
    const hose = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-3.6, 1.2, -1.5),
          new THREE.Vector3(-2.4, 1.5, -0.6),
          new THREE.Vector3(-1.2, 0.4, 0.2),
          new THREE.Vector3(0, -0.9, 0.4),
        ]),
        30,
        0.09,
        8,
        false,
      ),
      new THREE.MeshStandardMaterial({ color: "#22283A", roughness: 0.85 }),
    );
    pump.add(hose);

    // Water dripping back down the shaft.
    const drip = makeSpray({
      count: 60,
      origin: [0, -0.8, 0.4],
      velocity: [0.3, -3.4, 0.3],
      gravity: -4,
      size: 0.07,
      color: ATMO.cyan,
      opacity: 0.6,
      life: 1.5,
      seed: 131,
    });

    const lights = makeEpisodeLights({
      sky: ATMO.dawnSky,
      ground: ATMO.field,
      rimColor: "#7DD3FC",
      keyAngle: 0.5,
    });
    lights.key.intensity = 1.3;
    lights.rim.intensity = 1.1;

    const group = new THREE.Group();
    group.add(field.group, well.group, rim, pump, drip.points, lights.group);
    return { group, field, well, drip };
  }, []);

  const t = local / 30;
  build.drip.update(t);

  // The water table breathes; the secondary waits in the deep mud.
  build.well.water.position.y = -0.8 + Math.sin(t * 1.4) * 0.07;
  (build.well.water.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.45 + Math.sin(t * 1.4) * 0.18;
  (build.well.secondary.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.4 + Math.sin(t * 0.9) * 0.15;

  // Ride down the shaft, hold on the secondary, then pull back to daylight.
  const down = easeInOutCubic(span(local, 4, 108));
  const up = easeInOutCubic(span(local, 108, duration));
  const camY = 5.5 - down * 11.5 + up * 7.0;
  const radius = 7.5 - down * 1.2 + up * 5.5;
  const arc = (local / duration) * 1.5;
  poseCamera(camera as THREE.PerspectiveCamera, {
    position: new THREE.Vector3(Math.sin(arc) * radius, camY, Math.cos(arc) * radius),
    lookAt: new THREE.Vector3(0, -0.5 - down * 6.0 + up * 4.0, 0),
    fov: 46,
  });

  return <primitive object={build.group} dispose={null} />;
};

export const DepthScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    shadows="soft"
    camera={{ fov: 46, near: 0.1, far: 220, position: [6, 5.5, 4] }}
    gl={{
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }}
  >
    <DepthInner {...props} />
  </ThreeCanvas>
);