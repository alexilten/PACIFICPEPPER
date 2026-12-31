import { InstancedBufferAttribute, InstancedBufferGeometry, BufferAttribute } from 'three';
import { toWorld, type Terrain } from './geo';

/** Small seeded generator so the planting is identical on every visit. */
export const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const OAK = 0, ORCHARD = 1, VINE = 2, GRASS = 3;

export function plantFlora(T: Terrain, density: number) {
  const r = rng(7);
  const out: number[][] = [];
  const slope = (x: number, z: number) =>
    Math.hypot(T.height(x + 0.3, z) - T.height(x - 0.3, z), T.height(x, z + 0.3) - T.height(x, z - 0.3)) / 0.6;
  const put = (x: number, z: number, s: number, k: number, maxSlope = 0.12, shore = 0.5) => {
    if (T.coast(x, z) < shore || slope(x, z) > maxSlope) return;
    out.push([x, z, s, k]);
  };
  // Orderly planting around the farmed places: rows that follow a local bearing.
  const rows = (lat: number, lon: number, rx: number, rz: number, dx: number, dz: number, ang: number, s: number, k: number, keep: number) => {
    const [cx, cz] = toWorld(lat, lon);
    const c = Math.cos(ang), n = Math.sin(ang);
    for (let u = -rx; u <= rx; u += dx) for (let v = -rz; v <= rz; v += dz) {
      const e = (u / rx) ** 2 + (v / rz) ** 2;
      const block = Math.sin(Math.floor(u / 1.6) * 12.99 + Math.floor(v / 1.2) * 78.2) * 0.5 + 0.5;
      if (e > 1 || block > keep) continue;
      if (Math.abs((u / 1.6) % 1) < 0.12 || Math.abs((v / 1.2) % 1) < 0.1) continue;
      put(cx + u * c - v * n + (r() - 0.5) * 0.04, cz + u * n + v * c + (r() - 0.5) * 0.04, s, k, 0.09);
    }
  };
  rows(34.4495, -119.262, 5.4, 2.7, 0.36, 0.36, -0.12, 0.125, ORCHARD, 0.72);
  rows(34.425, -119.17, 4.2, 1.8, 0.36, 0.36, 0.1, 0.12, ORCHARD, 0.6);
  rows(34.401, -119.503, 3.6, 1.8, 0.4, 0.4, 0.45, 0.115, ORCHARD, 0.55);
  rows(34.665, -120.125, 5.8, 3.2, 0.34, 0.42, 0.3, 0.13, VINE, 0.62);
  rows(34.615, -120.19, 5.0, 2.2, 0.34, 0.42, -0.2, 0.12, VINE, 0.55);

  // Oaks gather in clumps through the valleys and foothills.
  const clumps = Math.round(520 * density);
  const [ax, az] = toWorld(34.83, -120.45), [bx, bz] = toWorld(34.33, -119.1);
  for (let i = 0; i < clumps; i++) {
    const x = ax + r() * (bx - ax), z = az + r() * (bz - az), h = T.height(x, z);
    if (h < 0.03 || h > 0.75) continue;
    const m = 2 + Math.floor(r() * 7), spread = 0.5 + r() * 1.4;
    for (let j = 0; j < m; j++) put(x + (r() - 0.5) * 2 * spread, z + (r() - 0.5) * 2 * spread, 0.13 + r() * 0.1, OAK, 0.3, 0.6);
  }
  // Wind-bent grass on the Jalama and Gaviota ranchland, sycamores at El Cap.
  const [jx, jz] = toWorld(34.52, -120.47);
  for (let i = 0; i < 620 * density; i++) put(jx + (r() + r() - 1) * 11, jz + (r() + r() - 1) * 7, 0.10 + r() * 0.05, GRASS, 0.3, 0.3);
  const [ex, ez] = toWorld(34.468, -120.02);
  for (let i = 0; i < 90; i++) put(ex + (r() + r() - 1) * 7, ez + (r() - 0.7) * 1.8, 0.14 + r() * 0.08, OAK, 0.3, 0.12);

  out.sort((a, b) => a[1] - b[1]);
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aAt', new InstancedBufferAttribute(new Float32Array(out.flat()), 4));
  g.setAttribute('aRnd', new InstancedBufferAttribute(new Float32Array(out.flatMap(() => [r(), r()])), 2));
  g.instanceCount = out.length;
  return g;
}
