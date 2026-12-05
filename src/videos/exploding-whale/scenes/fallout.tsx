import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { STUDIO } from "../palette";
import { makeCar } from "../subjects";
import { applyFog, makeChunks, makeStudioLights, poseCamera, shake } from "../rig";
import { easeInOutCubic, hash, span } from "../textures";

/**
 * FALLOUT — the consequence, 800 feet downrange. Blubber chunks rain onto a
 * dark parking lot; at frame 62 one chunk lands on a brand-new roof and the
 * roof folds. Low-angle up-tilt, then a decaying shake on the impact.
 */
const CAR_HIT = 62;

export type SceneProps = { local: number; duration: number };

const FalloutInner: React.FC<SceneProps> = ({ local, duration }) => {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  useMemo(() => applyFog(scene, 10, 50), [scene]);

  const build = useMemo(() => {
    const lot = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 60, 24, 12),
      new THREE.MeshStandardMaterial({ color: "#0A1322", roughness: 0.7, metalness: 0.2 }),
    );
    lot.rotation.x = -Math.PI / 2;
    const lotPos = lot.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < lotPos.count; i += 1) {
      lotPos.setZ(i, hash(i * 2.3) * 0.06);
    }
    lot.geometry.computeVertexNormals();

    // Painted stalls, cyan, like a survey grid — the lot as evidence.
    const stalls = new THREE.Group();
    for (let i = -3; i <= 3; i += 1) {
      const stripe = new THREE.Mesh(
        new THREE.PlaneGeometry(0.14, 7),
        new THREE.MeshBasicMaterial({ color: STUDIO.cyan, transparent: true, opacity: 0.16 }),
      );
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(i * 3.1, 0.015, 0);
      stalls.add(stripe);
    }

    const cars: ReturnType<typeof makeCar>[] = [];
    [[-4.7, -1, "#1E3C60"], [-1.6, 1.2, "#252F44"], [1.6, -0.8, "#1A3450"], [4.8, 0.9, "#20345A"]].forEach(
      ([x, z, color], index) => {
        const car = makeCar(color as string);
        car.group.position.set(x as number, 0, z as number);
        car.group.rotation.y = (hash(index * 5.1) - 0.5) * 0.14;
        cars.push(car);
      },
    );
    // The unlucky brand-new car, dead centre front.
    const victim = makeCar("#2C5288");
    victim.group.position.set(0, 0, 3.4);
    victim.group.rotation.y = 0.06;

    const lights = makeStudioLights();
    const lotLamp = new THREE.PointLight("#9FD0FF", 2.2, 30, 1.8);
    lotLamp.position.set(0, 9, -6);
    lights.group.add(lotLamp);

    // The rain of blubber, targeted so one chunk lands on the victim's roof.
    const rain = makeChunks({
      count: 30,
      origin: [2, 9, -6],
      power: 4.2,
      size: 0.2,
      color: STUDIO.blubber,
      seed: 141,
      gravity: -9.5,
    });
    const victimChunk = makeChunks({
      count: 1,
      origin: [0.1, 10.5, 3.4],
      power: 0.6,
      size: 0.42,
      color: STUDIO.blubber,
      seed: 151,
      gravity: -9.5,
    });

    const group = new THREE.Group();
    group.add(lot, stalls, lights.group, rain.group, victimChunk.group);
    cars.forEach((car) => group.add(car.group));
    group.add(victim.group);
    return { group, cars, victim, rain, victimChunk };
  }, []);

  const t = local / 30;
  build.rain.update(t, 0.5, duration / 30);
  build.victimChunk.update(t, (CAR_HIT - 40) / 30, duration / 30);
  build.cars.forEach((car) => car.update(t));
  build.victim.update(t, CAR_HIT / 30);

  const [sx, sy] = shake(local, CAR_HIT, 0.3);
  // Low-angle up-tilt: chunks fall out of a dark sky toward the lens, then the
  // camera whips down to the crushed roof.
  const tiltDown = easeInOutCubic(span(local, 30, CAR_HIT + 8));
  const lookY = 7.5 - tiltDown * 6.2;
  poseCamera(
    camera as THREE.PerspectiveCamera,
    {
      position: new THREE.Vector3(
        0.4 + Math.sin(t * 0.5) * 0.6,
        2.1 + tiltDown * 1.1,
        10.5 - tiltDown * 4.6,
      ),
      lookAt: new THREE.Vector3(0, lookY, 2.4),
      fov: 46 - tiltDown * 8,
    },
    [sx + Math.sin(t * 1.9) * 0.02, sy + Math.cos(t * 1.5) * 0.016],
  );

  return <primitive object={build.group} dispose={null} />;
};

export const FalloutScene: React.FC<SceneProps> = (props) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    camera={{ fov: 46, near: 0.1, far: 90, position: [0.4, 2.1, 10.5] }}
    gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
  >
    <FalloutInner {...props} />
  </ThreeCanvas>
);
