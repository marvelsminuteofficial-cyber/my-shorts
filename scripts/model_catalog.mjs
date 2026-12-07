// Build public/models/catalog.json from the files listed in scripts/model_manifest.json.
// The bounds are the exact world-space AABB of every mesh primitive in the GLB (node transforms applied),
// so ModelAsset can plant a model on the ground without guessing.
//
// usage: node scripts/model_catalog.mjs
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve("public", "models");
const MANIFEST = path.resolve("scripts", "model_manifest.json");
const OUT = path.join(ROOT, "catalog.json");

const readGlbJson = (file) => {
  const buf = fs.readFileSync(file);
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error(`${file}: not a GLB (bad magic)`);
  let offset = 12;
  while (offset + 8 <= buf.length) {
    const length = buf.readUInt32LE(offset);
    const type = buf.readUInt32LE(offset + 4);
    const start = offset + 8;
    if (type === 0x4e4f534a) {
      return JSON.parse(buf.subarray(start, start + length).toString("utf8"));
    }
    offset = start + length;
  }
  throw new Error(`${file}: no JSON chunk`);
};

const TRS = (node) => {
  const m = new Float64Array(16);
  if (node.matrix) {
    for (let i = 0; i < 16; i++) m[i] = node.matrix[i];
    return m;
  }
  const [tx, ty, tz] = node.translation ?? [0, 0, 0];
  const [x, y, z, w] = node.rotation ?? [0, 0, 0, 1];
  const [sx, sy, sz] = node.scale ?? [1, 1, 1];
  const xx = x * x, yy = y * y, zz = z * z;
  const xy = x * y, xz = x * z, yz = y * z;
  const wx = w * x, wy = w * y, wz = w * z;
  m[0] = (1 - 2 * (yy + zz)) * sx;
  m[1] = 2 * (xy + wz) * sx;
  m[2] = 2 * (xz - wy) * sx;
  m[3] = 0;
  m[4] = 2 * (xy - wz) * sy;
  m[5] = (1 - 2 * (xx + zz)) * sy;
  m[6] = 2 * (yz + wx) * sy;
  m[7] = 0;
  m[8] = 2 * (xz + wy) * sz;
  m[9] = 2 * (yz - wx) * sz;
  m[10] = (1 - 2 * (xx + yy)) * sz;
  m[11] = 0;
  m[12] = tx;
  m[13] = ty;
  m[14] = tz;
  m[15] = 1;
  return m;
};

const multiply = (a, b) => {
  const out = new Float64Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      let sum = 0;
      for (let k = 0; k < 4; k++) sum += a[k * 4 + r] * b[c * 4 + k];
      out[c * 4 + r] = sum;
    }
  }
  return out;
};

const apply = (m, x, y, z) => [
  m[0] * x + m[4] * y + m[8] * z + m[12],
  m[1] * x + m[5] * y + m[9] * z + m[13],
  m[2] * x + m[6] * y + m[10] * z + m[14],
];

const boundsFor = (gltf) => {
  const nodes = gltf.nodes ?? [];
  const meshes = gltf.meshes ?? [];
  const accessors = gltf.accessors ?? [];
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  const parent = new Array(nodes.length).fill(-1);
  nodes.forEach((node, i) => (node.children ?? []).forEach((child) => (parent[child] = i)));

  const worldCache = new Map();
  const worldOf = (index, stack = new Set()) => {
    if (worldCache.has(index)) return worldCache.get(index);
    if (stack.has(index)) throw new Error(`node cycle at ${index}`);
    stack.add(index);
    const local = TRS(nodes[index]);
    const world = parent[index] >= 0 ? multiply(worldOf(parent[index], stack), local) : local;
    worldCache.set(index, world);
    return world;
  };

  const roots = nodes.map((_, i) => i).filter((i) => parent[i] < 0);
  for (const root of roots) worldOf(root);

  let primitives = 0;
  nodes.forEach((node, nodeIndex) => {
    if (node.mesh === undefined) return;
    const mesh = meshes[node.mesh];
    const world = worldOf(nodeIndex);
    for (const primitive of mesh.primitives ?? []) {
      const position = primitive.attributes?.POSITION;
      if (position === undefined) continue;
      const accessor = accessors[position];
      if (!accessor?.min || !accessor?.max) {
        throw new Error(`POSITION accessor ${position} has no min/max`);
      }
      primitives += 1;
      const [ax, ay, az] = accessor.min;
      const [bx, by, bz] = accessor.max;
      for (const x of [ax, bx]) {
        for (const y of [ay, by]) {
          for (const z of [az, bz]) {
            const p = apply(world, x, y, z);
            for (let i = 0; i < 3; i++) {
              min[i] = Math.min(min[i], p[i]);
              max[i] = Math.max(max[i], p[i]);
            }
          }
        }
      }
    }
  });

  if (!primitives) throw new Error("no mesh primitives found");
  const round = (v) => Math.round(v * 10000) / 10000;
  return {
    min: min.map(round),
    max: max.map(round),
    width: round(max[0] - min[0]),
    height: round(max[1] - min[1]),
    depth: round(max[2] - min[2]),
    centerOffset: [round((min[0] + max[0]) / 2), round((min[1] + max[1]) / 2), round((min[2] + max[2]) / 2)],
  };
};

const manifest = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
const models = [];
let totalBytes = 0;

for (const entry of manifest.models) {
  const file = path.join(ROOT, entry.file);
  if (!fs.existsSync(file)) throw new Error(`missing model: ${file}`);
  const bytes = fs.statSync(file).size;
  totalBytes += bytes;
  const bounds = boundsFor(readGlbJson(file));
  models.push({ ...entry, ...bounds, bytes });
  console.log(
    `${entry.name.padEnd(22)} ${String(bytes).padStart(8)} B  ` +
      `${bounds.width.toFixed(2)} x ${bounds.height.toFixed(2)} x ${bounds.depth.toFixed(2)}`,
  );
}

models.sort((a, b) => a.name.localeCompare(b.name));
const catalog = {
  license: "CC0-1.0",
  note: "Exact world-space AABB of every mesh primitive. Regenerate with node scripts/model_catalog.mjs.",
  totalBytes,
  totalMB: Math.round((totalBytes / 1024 / 1024) * 100) / 100,
  models,
};
fs.writeFileSync(OUT, JSON.stringify(catalog, null, 2) + "\n");
console.log(`\nwrote ${OUT}: ${models.length} models, ${catalog.totalMB} MB`);
