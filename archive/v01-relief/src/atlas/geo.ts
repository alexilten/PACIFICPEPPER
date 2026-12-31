import { DataTexture, DataUtils, HalfFloatType, LinearFilter, RGFormat } from 'three';
import geo from './geo.json';

/** World units are kilometres: +x east, +z south, +y up. */
const LON0 = -119.87;
export const toWorld = (lat: number, lon: number): [number, number] => [
  (lon - LON0) * geo.kx,
  -(lat - geo.lat0) * geo.ky,
];
const [x0, z0] = toWorld(geo.north, geo.west);
export const extent = { x0, z0, w: geo.widthKm, h: geo.heightKm };

export interface Terrain {
  texture: DataTexture;
  /** Elevation in km, negative under water. */
  height: (x: number, z: number) => number;
  /** Distance to the coast in km, positive on land. */
  coast: (x: number, z: number) => number;
}

export async function loadTerrain(url: string): Promise<Terrain> {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error('terrain unavailable');
  let bytes = new Uint8Array(await res.arrayBuffer());
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
    const s = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    bytes = new Uint8Array(await new Response(s).arrayBuffer());
  }
  const { width: W, height: H } = geo;
  const n = W * H;
  const plane = (o: number) => {
    const a = new Uint16Array(n);
    for (let i = 0; i < n; i++) {
      const v = bytes[o + i] | (bytes[o + n + i] << 8);
      const d = v & 1 ? -((v + 1) >> 1) : v >> 1;
      const c = i % W, r = i >= W;
      a[i] = d + (c ? a[i - 1] : 0) + (r ? a[i - W] : 0) - (c && r ? a[i - W - 1] : 0);
    }
    return a;
  };
  const hRaw = plane(0), sRaw = plane(2 * n);
  // Row 0 predicts from the left, column 0 from above: matches build_geo.py.
  const km = new Float32Array(65536), sd = new Float32Array(65536);
  const kmH = new Uint16Array(65536), sdH = new Uint16Array(65536);
  for (let i = 0; i < 65536; i++) {
    const v = i - geo.heightOffset;
    km[i] = (v > 0 ? v * geo.landScale : v * geo.seaScale) / 1000;
    sd[i] = (i - geo.sdfOffset) * geo.sdfScale;
    kmH[i] = DataUtils.toHalfFloat(km[i]);
    sdH[i] = DataUtils.toHalfFloat(sd[i]);
  }
  const data = new Uint16Array(n * 2);
  for (let i = 0; i < n; i++) { data[2 * i] = kmH[hRaw[i]]; data[2 * i + 1] = sdH[sRaw[i]]; }
  const texture = new DataTexture(data, W, H, RGFormat, HalfFloatType);
  texture.minFilter = texture.magFilter = LinearFilter;
  texture.needsUpdate = true;

  const sample = (raw: Uint16Array, lut: Float32Array) => (x: number, z: number) => {
    const u = Math.min(W - 1.001, Math.max(0, ((x - extent.x0) / extent.w) * W - 0.5));
    const v = Math.min(H - 1.001, Math.max(0, ((z - extent.z0) / extent.h) * H - 0.5));
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * W + i;
    return (lut[raw[k]] * (1 - a) + lut[raw[k + 1]] * a) * (1 - b)
      + (lut[raw[k + W]] * (1 - a) + lut[raw[k + W + 1]] * a) * b;
  };
  return { texture, height: sample(hRaw, km), coast: sample(sRaw, sd) };
}
