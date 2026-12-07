import React, { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { staticFile } from "remotion";
import * as THREE from "three";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";
import catalogJson from "../../public/models/catalog.json";

export type ModelSpec = {
  name: string;
  file: string;
  category: string;
  width: number;
  height: number;
  depth: number;
  centerOffset: [number, number, number];
  min: [number, number, number];
  max: [number, number, number];
  license: string;
  source: string;
};

type Catalog = { models: ModelSpec[] };

const catalog = catalogJson as unknown as Catalog;
const BY_NAME = new Map(catalog.models.map((model) => [model.name, model]));

/** Exact bounds and provenance for a catalog model. Throws early if the name is wrong. */
export const getModelSpec = (name: string): ModelSpec => {
  const spec = BY_NAME.get(name);
  if (!spec) {
    throw new Error(
      `ModelAsset: "${name}" is not in public/models/catalog.json. ` +
        `Known models: ${catalog.models.map((m) => m.name).join(", ")}`,
    );
  }
  return spec;
};

export const modelUrl = (name: string): string => staticFile(`/models/${getModelSpec(name).file}`);

/** Warm the GLTF cache before a beat needs it. Safe to call at module scope. */
export const preloadModel = (name: string): void => {
  useGLTF.preload(modelUrl(name));
};

type ModelAssetProps = {
  /** Catalog name, e.g. "sedan", "worker", "oak-tree". */
  name: string;
  /** Ground anchor: the model's bottom-centre lands here. */
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** Target world height. Overrides scale and keeps the model proportional. */
  height?: number;
  /** Uniform scale when height is omitted. Defaults to 1 (catalog units). */
  scale?: number;
  /** Optional flat colour applied to every material (livery, rust, snow). */
  tint?: string;
  opacity?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
};

/**
 * Loads one CC0 GLB from public/models through the catalog, plants its bottom-centre on `position`,
 * and enables shadows. Clone materials before tinting so cached GLTFs are never mutated between beats.
 */
export const ModelAsset: React.FC<ModelAssetProps> = ({
  name,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  height,
  scale,
  tint,
  opacity,
  castShadow = true,
  receiveShadow = true,
}) => {
  const spec = getModelSpec(name);
  const { scene } = useGLTF(modelUrl(name));

  const object = useMemo(() => {
    const cloned = cloneSkeleton(scene);
    cloned.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
      if (tint === undefined && opacity === undefined) return;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const next = materials.map((material) => {
        const copy = material.clone();
        const coloured = copy as THREE.MeshStandardMaterial;
        if (tint !== undefined && coloured.color) coloured.color.set(tint);
        if (opacity !== undefined) {
          copy.transparent = true;
          copy.opacity = opacity;
        }
        return copy;
      });
      mesh.material = Array.isArray(mesh.material) ? next : next[0];
    });
    return cloned;
  }, [scene, castShadow, receiveShadow, tint, opacity]);

  const uniform = height !== undefined ? height / spec.height : (scale ?? 1);

  return (
    <group position={position} rotation={rotation}>
      <primitive
        object={object}
        scale={uniform}
        position={[-spec.centerOffset[0] * uniform, -spec.min[1] * uniform, -spec.centerOffset[2] * uniform]}
      />
    </group>
  );
};
