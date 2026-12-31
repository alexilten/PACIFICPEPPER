import { toWorld, type Terrain } from './geo';
import { rng } from './rng';
import { condor, dolphin, fluke, golf, motorcyclist, paddler, pads, pelican, rider, school, shield, sitter, sloop, sprites, yacht, type C } from './sprites';
import { sauces } from '../content/sauces';
import { paper as PAPER, ranges as R, tone as T } from './palette';
import roads from './roads.json';

/** Everything drawn by hand on top of the flat map: hills, figures, and the things that move. */
export interface View {
  project: (x: number, z: number) => [number, number];
  kmPx: number; w: number; h: number; portrait: boolean;
  /** Figure scale: 1 at the composed desktop view. */
  s: number;
}
type Pt = [number, number];
interface Item { x: number; z: number; draw: (c: C, t: number) => void; scale: number; minor?: boolean; ph: number }
/** `weight` sets how often: 2 and up is everyday, near 1 occasional, under 0.5 a rare find. */
interface Moment { id: string; dur: number; weight: number; draw: (c: C, v: View, p: number, t: number, a: number, luck: number) => void }

export class Life {
  private items: Item[] = [];
  private strokes: { x: number; z: number; k: number; path: Path2D }[] = [];
  private slabs: { z: number; body: Path2D; shade: Path2D; foot: Path2D; ink: readonly [string, string] }[] = [];
  private ridges: [Path2D, string][] = [];
  private roads: { path: Path2D; main: boolean }[] = [];
  private signs: { n: string; at: Pt; us: boolean }[] = [];
  private active: { m: Moment; t0: number; luck: number }[] = [];
  private nextAt = 4; private last = ''; private focus: string | null = null; private focusAt = 0;
  private moments: Moment[];
  private ranch: Pt[] = [];
  /** The 154 across the Santa Ynez Valley, west to east. */
  private pass: Pt[] = [];

  constructor(private land: Terrain) {
    this.hills(); this.route(); this.cast(); this.sea(); this.items.sort((a, b) => a.z - b.z);
    this.moments = this.build();
  }

  /**
   * Ranges are cut from flat color along their true lines. Each skyline is the real one,
   * read off the elevation data west to east, then loosened by hand.
   */
  private hills() {
    const { height } = this.land;
    const cut = (from: Pt, to: Pt, ink: readonly [string, string], tall: number, seed: number) => {
      const [x0, a0] = toWorld(...from), [x1, a1] = toWorld(...to), lean = (a1 - a0) * 0.28, mid = (a0 + a1) / 2, z0 = mid - lean, z1 = mid + lean, r = rng(seed), n = Math.max(12, Math.round((x1 - x0) / 0.35)), e: number[] = [];
      for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, z = a0 + ((a1 - a0) * i) / n; let m = 0; for (let d = -5; d < 3; d += 0.5) m = Math.max(m, height(x, z + d)); e.push(m); }
      const blur = (a: number[], s: number) => a.map((_, i) => { let v = 0, w = 0; for (let j = -s * 3; j <= s * 3; j++) { const q = Math.exp((-j * j) / (2 * s * s)); v += q * a[Math.min(n, Math.max(0, i + j))]; w += q; } return v / w; });
      const fine = blur(e, 2), broad = blur(e, 14), top = Math.max(...fine), p1 = r() * 6, p2 = r() * 6, L = x1 - x0;
      const y = fine.map((v, i) => {
        const u = i / n, x = u * L, end = Math.min(1, (u * L) / Math.min(7, L * 0.42), ((1 - u) * L) / Math.min(7, L * 0.42)), taper = end * end * (3 - 2 * end);
        const own = (broad[i] / top) * 0.62 + ((v - broad[i]) / top) * 2.4, hand = 0.17 * Math.sin(x * 0.92 + p1) + 0.10 * Math.sin(x * 1.73 + p2);
        return tall * Math.max(0.16, 0.34 + own * 0.72 + hand) * taper;
      }), sm = blur(y, 2);
      const X = (i: number) => x0 + (L * i) / n, Z = (i: number) => z0 + ((z1 - z0) * i) / n;
      const body = new Path2D(), shade = new Path2D(); body.moveTo(X(0), Z(0)); for (let i = 1; i <= n; i++) body.lineTo(X(i), Z(i) - sm[i]);
      const foot = new Path2D(), low = (u: number) => tall * (0.10 + 0.07 * Math.sin(u * L * 0.42 + p2) + 0.05 * Math.sin(u * L * 0.93 + p1)) * Math.min(1, u * 6, (1 - u) * 6);
      for (let i = n; i >= 0; i--) body.lineTo(X(i), Z(i) + low(i / n)); body.closePath();
      foot.moveTo(X(0), Z(0)); for (let i = 0; i <= n; i++) { const u = i / n; foot.lineTo(X(i), Z(i) - sm[i] * (0.24 + 0.12 * Math.sin(u * L * 0.55 + p1 * 2))); } for (let i = n; i >= 0; i--) foot.lineTo(X(i), Z(i) + low(i / n)); foot.closePath();
      // the side turned from the light: from each summit down its right shoulder, back along a loose spur
      for (let i = 2; i < n - 2; i++) if (sm[i] > sm[i - 1] && sm[i] >= sm[i + 1] && sm[i] > tall * 0.3) {
        let j = i; while (j < n && sm[j + 1] <= sm[j]) j++;
        const h = sm[i], w = X(j) - X(i); if (w < 0.8) continue;
        shade.moveTo(X(i), Z(i) - h); for (let q = i + 1; q <= j; q++) shade.lineTo(X(q), Z(q) - sm[q]);
        const lo = sm[j] * 0.30; shade.quadraticCurveTo(X(j) - w * 0.1, Z(j) - lo, X(i) + w * 0.52, Z(i) - h * 0.10); shade.quadraticCurveTo(X(i) + w * 0.42, Z(i) - h * 0.34, X(i) + w * 0.16, Z(i) - h * 0.44); shade.quadraticCurveTo(X(i) + w * 0.2, Z(i) - h * 0.72, X(i), Z(i) - h); shade.closePath();
      }
      this.slabs.push({ z: Math.max(z0, z1), body, shade, foot, ink });
    };
    cut([34.955, -120.02], [34.90, -119.50], R.far, 6.2, 3); cut([34.80, -119.98], [34.745, -119.42], R.far, 6.6, 7);
    cut([34.685, -119.95], [34.632, -119.40], R.back, 7.2, 11); cut([34.70, -119.30], [34.66, -118.86], R.far, 6.6, 15);
    cut([34.605, -119.30], [34.575, -118.80], R.back, 6.2, 19); cut([34.502, -119.215], [34.478, -118.80], R.dusk, 7, 23);
    cut([34.83, -120.36], [34.80, -120.12], R.valley, 3.4, 27); cut([34.685, -120.47], [34.675, -120.235], R.valley, 3.4, 31); cut([34.56, -120.41], [34.545, -120.245], R.valley, 3.1, 35);
    cut([34.492, -120.40], [34.492, -120.245], R.coast, 3.4, 39); cut([34.497, -120.215], [34.492, -119.835], R.coast, 5.0, 43); cut([34.482, -119.815], [34.458, -119.335], R.coast, 6.0, 47);
    cut([34.392, -119.215], [34.375, -118.96], R.valley, 3.0, 51); cut([34.33, -118.98], [34.32, -118.66], R.valley, 3.6, 55); cut([34.105, -119.01], [34.075, -118.64], R.coast, 4.6, 59);
    cut([33.988, -119.86], [34.0, -119.665], R.island, 4.0, 63); cut([33.935, -120.165], [33.945, -120.03], R.island, 3.2, 67);
    this.slabs.sort((a, b) => a.z - b.z);
    // lone ridgelines, one press of a brush each
    const brush = (lat: number, lon: number, len: number, color: string, seed: number) => {
      const [x, z] = toWorld(lat, lon), r = rng(seed), p = new Path2D(), a = 0.35 + r() * 0.3, f = (u: number) => -len * 0.17 * (Math.exp(-(((u - a) / 0.17) ** 2)) + 0.5 * Math.exp(-(((u - a - 0.33) / 0.12) ** 2))) + len * 0.07 * u, up: Pt[] = [], dn: Pt[] = [];
      for (let i = 0; i <= 30; i++) { const u = i / 30, w = 0.024 * len * Math.sin(Math.PI * u) ** 0.7 * (0.65 + 0.5 * Math.sin(u * 5 + seed)); up.push([x + (u - 0.5) * len, z + f(u) - w]); dn.unshift([x + (u - 0.5) * len, z + f(u) + w]); }
      [...up, ...dn].forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](...q)); p.closePath(); this.ridges.push([p, color]);
    };
    ([[34.755, -120.44, 8, R.valley[1]], [34.735, -120.235, 7, R.valley[1]], [34.60, -120.335, 7, R.coast[1]], [34.645, -120.51, 6, R.valley[1]], [34.545, -119.62, 9, R.coast[1]], [34.555, -119.44, 8, R.back[1]], [34.43, -119.035, 7, R.dusk[1]], [34.30, -119.13, 7, R.valley[1]], [34.265, -119.03, 7, R.coast[1]], [34.735, -120.01, 6, R.valley[1]], [34.89, -120.27, 8, R.valley[1]], [33.965, -119.74, 6, R.island[1]]] as const).forEach(([a, b, l, col], i) => brush(a, b, l, col, i * 5 + 2));
  }

  /** The highways, kept a pen's width inside the drawn shoreline. */
  private route() {
    const { coast } = this.land;
    for (const [id, line] of Object.entries(roads as unknown as Record<string, Pt[]>)) {
      const q = line.map(([lon, lat]) => { let [x, z] = toWorld(lat, lon); for (let i = 0; i < 14 && coast(x, z) < 0.95; i++) { const gx = coast(x + 0.4, z) - coast(x - 0.4, z), gz = coast(x, z + 0.4) - coast(x, z - 0.4), m = Math.hypot(gx, gz) || 1; x += (gx / m) * 0.16; z += (gz / m) * 0.16; } return [x, z] as Pt; });
      const p = new Path2D(); p.moveTo(...q[0]); for (let i = 1; i < q.length - 1; i++) p.quadraticCurveTo(...q[i], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); p.lineTo(...q[q.length - 1]);
      this.roads.push({ path: p, main: id === '101' }); if (id === 'jalama') this.ranch = q.slice().reverse(); if (id === '154') { const [e] = toWorld(34.5, -119.88); this.pass = q.filter(([x]) => x < e); }
    }
    this.roads.sort((a, b) => +a.main - +b.main);
    const near = (id: string, lat: number, lon: number) => { const l = (roads as unknown as Record<string, Pt[]>)[id], [a, b] = l.reduce((m, q) => (Math.hypot(q[0] - lon, q[1] - lat) < Math.hypot(m[0] - lon, m[1] - lat) ? q : m)); return toWorld(b, a) as Pt; };
    this.signs = [['101', 34.70, -120.24, 1], ['101', 34.27, -119.24, 1], ['1', 34.57, -120.33, 0], ['1', 34.12, -119.10, 0], ['154', 34.56, -119.95, 0], ['33', 34.56, -119.26, 0], ['150', 34.40, -119.13, 0]].map(([n, a, b, us]) => ({ n: n as string, at: near(n === '1' && (b as number) > -120 ? '1s' : (n as string), a as number, b as number), us: !!us }));
  }

  private cast() {
    const put = (name: string, lat: number, lon: number, scale = 1, flip = false, minor = false) => { const [x, z] = toWorld(lat, lon), d = sprites[name], ph = (x * 7.3) % 6; this.items.push({ x, z, scale, minor, ph, draw: (c, t) => { if (flip) c.scale(-1, 1); d(c, t); } }); };
    put('lighthouse', 34.4486, -120.462, 1.05);
    put('cow', 34.60, -120.475, 1.05); put('cow', 34.572, -120.262, 0.85, true); put('barn', 34.725, -120.335, 1);
    put('vines', 34.70, -120.005, 0.9); put('vines', 34.655, -120.27, 0.7); put('oak', 34.543, -120.072, 0.95); put('oak', 34.548, -120.142, 0.72, true); put('oak', 34.62, -119.98, 0.7);
    put('oak', 34.87, -120.42, 1); put('oak', 34.855, -120.36, 0.75, true); put('cow', 34.90, -120.18, 0.9);
    put('mission', 34.440, -119.715, 1); put('palm', 34.424, -119.785, 0.88); put('palm', 34.424, -119.648, 1, true);
    put('orange', 34.418, -119.335, 0.9); put('orange', 34.405, -119.30, 0.72); put('orange', 34.445, -119.13, 0.85); put('orange', 34.46, -119.095, 0.7);
    put('cypress', 34.487, -120.155, 0.7); put('cypress', 34.488, -120.135, 0.9); put('greenhouse', 34.365, -119.345, 0.9);
    put('heron', 34.175, -119.195, 1.05); put('palm', 34.245, -119.09, 0.9); put('quail', 34.535, -119.70, 1); put('oak', 34.572, -119.56, 0.85, true); put('oak', 34.585, -119.50, 0.65); put('oak', 34.555, -119.525, 0.6, true);
    put('fox', 33.965, -119.775, 0.85); put('olive', 34.018, -119.662, 0.66); put('buoy', 34.262, -119.842, 0.9); put('sycamore', 34.505, -119.985, 0.72); put('oak', 34.018, -120.36, 0.5);
    // kelp stands just off the beach
    const r = rng(5); for (const [lat, lon, n, sx] of [[34.44, -119.92, 2, 5], [34.44, -120.28, 2, 9], [34.37, -119.62, 1, 5], [34.06, -119.60, 1, 5]] as const) { const [cx, cz] = toWorld(lat, lon); for (let i = 0, k = 0; i < n && k < 800; k++) { const x = cx + (r() * 2 - 1) * sx, z = cz + (r() * 2 - 1) * 6, d = this.land.coast(x, z); if (d < -4.2 && d > -5.6 && !this.items.some((q) => Math.hypot(q.x - x, q.z - z) < 4.2)) { i++; this.items.push({ x, z, scale: 0.85 + r() * 0.2, ph: r() * 6, minor: i % 2 === 0, draw: sprites.kelp }); } } }
  }

  /** Dry-brush marks on the water: a loaded stroke, then the bristles letting go. */
  private sea() {
    const r = rng(77);
    for (let x = -108; x < 84; x += 21) for (let z = -48; z < 66; z += 10.5) {
      const X = x + (r() - 0.5) * 15 + ((z / 10.5) & 1) * 9, Z = z + (r() - 0.5) * 6, len = 4.5 + r() * 5; if (this.land.coast(X, Z) > -6.5 || this.land.coast(X + len / 2, Z) > -5.5 || this.land.coast(X - len / 2, Z) > -5.5 || r() < 0.22) continue;
      if ([[34.128, -119.985, 31], [34.335, -120.50, 14], [34.246, -119.842, 11]].some(([a, b, w]) => { const [lx, lz] = toWorld(a, b); return Math.abs(X - lx) < w && Math.abs(Z - lz) < 5.5; })) continue;
      const p = new Path2D(), n = 6;
      for (let i = 0; i < n; i++) { const y = (i / (n - 1) - 0.5) * 0.82, e = 1 - Math.abs(y) * 0.7, a = -len / 2 * e + (r() - 0.5) * 0.9, b = len / 2 * e - r() * len * 0.34; p.moveTo(a, y); p.quadraticCurveTo((a + b) / 2, y - 0.16, b, y + 0.04); if (r() > 0.45) { const g = b + 0.3 + r() * 0.5; p.moveTo(g, y); p.lineTo(g + 0.4 + r() * 1.1, y + 0.03); } }
      this.strokes.push({ x: X, z: Z, k: r() * 6.28, path: p });
    }
  }

  /** Where the mainland beach is at a given easting. */
  private shore(x: number, off: number) { let z = -22; while (z < 34 && this.land.coast(x, z) > off) z += 0.25; return z; }
  private along(pts: Pt[], p: number): Pt {
    const n = pts.length - 1, u = Math.min(0.9999, Math.max(0, p)) * n, i = Math.floor(u), f = u - i, g = (k: number) => pts[Math.min(n, Math.max(0, k))];
    const cr = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3), [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    return [cr(a[0], b[0], c[0], d[0]), cr(a[1], b[1], c[1], d[1])];
  }
  private stamp(c: C, v: View, x: number, z: number, scale: number, a: number, f: (c: C) => void, flip = false) { const [px, py] = v.project(x, z); c.save(); c.translate(px, py); c.scale(v.s * scale * (flip ? -1 : 1), v.s * scale); c.globalAlpha = a; f(c); c.restore(); }

  private build(): Moment[] {
    const w = (lat: number, lon: number) => toWorld(lat, lon) as Pt, harbour = [w(34.13, -119.66), w(34.21, -119.60), w(34.31, -119.64), w(34.375, -119.685)];
    const crossing = [w(34.33, -119.42), w(34.22, -119.42), w(34.10, -119.45), w(34.035, -119.50)], wharf = [w(34.392, -119.575), w(34.35, -119.60), w(34.29, -119.52), w(34.21, -119.40)], rail = [w(34.728, -120.225), w(34.716, -120.19), w(34.694, -120.158), w(34.672, -120.128)], breaks = [-120.03, -119.90, -119.475], cruise = [w(34.215, -119.33), w(34.185, -119.45), w(34.205, -119.59), w(34.285, -119.66)], race = [w(34.265, -120.31), w(34.215, -120.24), w(34.225, -120.13), w(34.265, -120.03)], ends = (p: number) => Math.min(1, p * 9, (1 - p) * 9);
    return [
      { id: 'pelicans', dur: 34, weight: 3, draw: (c, v, p, t, a) => { for (let i = 0; i < 4; i++) { const x = -64 + p * 122 - i * 3.6; this.stamp(c, v, x, this.shore(x, -0.4) + 5.2 + (i % 2) * 1.5 + Math.sin(t * 0.5 + i) * 0.5, 1.35 - i * 0.09, a, (q) => pelican(q, t - i * 0.35)); } } },
      { id: 'dolphins', dur: 11, weight: 2, draw: (c, v, p, _t, a) => { for (let i = 0; i < 3; i++) { const q = p * 4 - i * 0.27, n = Math.floor(q); if (q < 0 || n > 3) continue; this.stamp(c, v, -30 + n * 5.4 + i * 1.1, 13.5 + i * 1.4, 0.9 - i * 0.08, a, (k) => dolphin(k, q - n)); } } },
      { id: 'boat', dur: 52, weight: 1.6, draw: (c, v, p, t, a) => { const q = this.along(harbour, p); this.stamp(c, v, q[0], q[1], 0.82, a, (k) => sprites.boat(k, t), true); } },
      { id: 'surfer', dur: 15, weight: 1.2, draw: (c, v, p, t, a) => { const x = toWorld(34, -120.135)[0] + p * 3; this.stamp(c, v, x, this.shore(x, -0.35) + 2.9, 0.82, a, (k) => sprites.surfer(k, t)); } },
      { id: 'tractor', dur: 32, weight: 1.2, draw: (c, v, p, t, a) => { const o = w(34.688, -120.06); this.stamp(c, v, o[0] + p * 7, o[1] + p, 0.74, a, (k) => sprites.tractor(k, t)); } },
      { id: 'pickup', dur: 34, weight: 1.2, draw: (c, v, p, t, a) => { const q = this.along(this.ranch, 1 - p); this.stamp(c, v, q[0], q[1] + 0.3, 0.62, a, (k) => sprites.pickup(k, t), true); } },
      { id: 'schooner', dur: 70, weight: 0.9, draw: (c, v, p, t, a) => { const q = this.along(crossing, p); this.stamp(c, v, q[0], q[1], 0.72, a * ends(p), (k) => sprites.schooner(k, t), true); } },
      // rare finds
      { id: 'train', dur: 30, weight: 0.3, draw: (c, v, p, t, a) => { const q = this.along(rail, p); this.stamp(c, v, q[0], q[1], 0.6, a * ends(p), (k) => sprites.train(k, t)); } },
      { id: 'wharf', dur: 60, weight: 0.35, draw: (c, v, p, t, a) => { this.stamp(c, v, wharf[0][0] - 1.5, wharf[0][1] + 0.2, 0.62, a, (k) => sprites.wharf(k, t)); const q = this.along(wharf, p * p); this.stamp(c, v, q[0] + 2, q[1] + 1, 0.66, a * ends(p), (k) => sprites.schooner(k, t)); } },
      { id: 'school', dur: 22, weight: 0.45, draw: (c, v, p, t, a) => { const o = w(34.335, -120.06); this.stamp(c, v, o[0] + p * 13, o[1] + Math.sin(p * 5) * 1.6, 1.15, a * ends(p) * 0.85, (k) => school(k, t)); } },
      { id: 'swell', dur: 14, weight: 0.5, draw: (c, v, p, _t, a) => { const [x, y] = v.project(...w(34.246, -119.842)); c.save(); c.strokeStyle = PAPER; for (let i = 0; i < 4; i++) { const u = p * 2.2 - i * 0.3; if (u <= 0 || u >= 1) continue; c.globalAlpha = a * (1 - u); c.lineWidth = 2.4 * v.s * (1 - u * 0.5); c.beginPath(); c.ellipse(x, y, (5 + u * 17) / v.kmPx * 0.8, (2.2 + u * 8) / v.kmPx * 0.8, 0, 0, 7); c.stroke(); } c.restore(); } },
      { id: 'golden', dur: 26, weight: 0.4, draw: (c, v, p, _t, a) => { const [x, y] = v.project(...w(34.452, -119.20)), r = 1 / v.kmPx, u = Math.sin(p * Math.PI); c.save(); for (let i = 0; i < 5; i++) { const q = 1 - i * 0.17; c.globalAlpha = a * 0.12 * u; c.fillStyle = '#F2B84A'; c.beginPath(); c.ellipse(x, y, 19 * r * q, 6.2 * r * q, -0.06, 0, 7); c.fill(); c.fillStyle = '#E58C7E'; c.beginPath(); c.ellipse(x + 11 * r, y - 7.4 * r, 14 * r * q, 3.6 * r * q, 0.04, 0, 7); c.fill(); } c.restore(); } },
      { id: 'cyclist', dur: 40, weight: 1.2, draw: (c, v, p, t, a) => { const x = toWorld(34, -120.33)[0] + p * 17; this.stamp(c, v, x, this.shore(x, 0.7), 0.76, a, (k) => sprites.cyclist(k, t)); } },
      // a set comes through one of the point breaks: two up, one waiting, one paddling back
      { id: 'surfers', dur: 24, weight: 1.8, draw: (c, v, p, t, a, luck) => {
        const x = toWorld(34, breaks[Math.floor(luck * breaks.length)])[0], y = this.shore(x, -0.35) + 2.6, ride = (at: number, out: number, size: number, k: number, col: string) => this.stamp(c, v, at, this.shore(at + 1.6, -0.35) + out, size, a, (q) => rider(q, t + k, col));
        ride(x - 2.6 + p * 4.2, 2.8, 0.66, 0, T.ochre); ride(x + 3.6 + p * 4, 3.8, 0.72, 1.7, T.clay);
        this.stamp(c, v, x - 3.4, y + 4.6, 0.72, a, (k) => sitter(k, t, PAPER)); this.stamp(c, v, x + 1.6 - p * 2.6, y + 6.2, 0.72, a, (k) => paddler(k, t, '#A6BFC0'), true); } },
      { id: 'yacht', dur: 58, weight: 1.3, draw: (c, v, p, t, a) => { const q = this.along(cruise, p); this.stamp(c, v, q[0], q[1], 0.74, a * ends(p), (k) => yacht(k, t), true); } },
      { id: 'sloop', dur: 60, weight: 1.3, draw: (c, v, p, t, a) => { const q = this.along(race, p); this.stamp(c, v, q[0], q[1], 0.8, a * ends(p), (k) => sloop(k, t)); } },
      { id: 'motorcyclists', dur: 26, weight: 1.6, draw: (c, v, p, t, a, luck) => {
        const west = luck < 0.4; [T.clay, '#5E7678'].forEach((col, i) => { const u = p * 1.12 - i * 0.12; if (u <= 0 || u >= 1) return; const q = this.along(this.pass, west ? 1 - u : u); this.stamp(c, v, q[0], q[1] + 0.2, 0.66, a * ends(u), (k) => motorcyclist(k, t + i * 0.7, col), west); }); } },
      // Vandenberg: mostly just standing there, and one time in three, not
      { id: 'rockets', dur: 30, weight: 1.5, draw: (c, v, p, t, a, luck) => this.stamp(c, v, ...w(34.618, -120.553), 0.78, a, (k) => pads(k, t, luck < 0.34 ? Math.min(1, Math.max(0, (p - 0.5) / 0.4)) : 0)) },
      { id: 'golf', dur: 27, weight: 1.6, draw: (c, v, p, t, a) => this.stamp(c, v, ...w(34.362, -119.235), 0.86, a, (k) => golf(k, p, t)) },
    ];
  }

  start(id: string, t: number) { const m = this.moments.find((q) => q.id === id); if (m && !this.active.some((q) => q.m.id === id)) { this.active.push({ m, t0: t, luck: Math.random() }); this.last = id; } }
  setFocus(id: string | null, t: number) { if (id !== this.focus) { this.focus = id; this.focusAt = t; } }

  /** The printed sheet itself: ranges, ridgelines, highways, water marks. Drawn in kilometres. */
  ground(c: C, v: View, t: number) {
    const o = v.project(0, 0), a = v.project(50, 0), b = v.project(0, 50), px = v.kmPx;
    c.save(); c.transform((a[0] - o[0]) / 50, (a[1] - o[1]) / 50, (b[0] - o[0]) / 50, (b[1] - o[1]) / 50, o[0], o[1]); c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = PAPER; c.lineWidth = 0.15;
    for (const q of this.strokes) { c.save(); c.translate(q.x + Math.sin(t * 0.11 + q.k) * 1.3, q.z); c.globalAlpha = (0.5 + 0.38 * Math.sin(t * 0.33 + q.k)); c.stroke(q.path); c.restore(); }
    c.globalAlpha = 1;
    for (const [p, col] of this.ridges) { c.fillStyle = col; c.fill(p); }
    for (const q of this.slabs) { c.fillStyle = q.ink[0]; c.fill(q.body); c.fillStyle = q.ink[1]; c.fill(q.shade); c.fillStyle = q.ink[0]; c.fill(q.foot); c.save(); c.globalAlpha *= 0.3; c.fillStyle = PAPER; c.fill(q.foot); c.restore(); }
    const w = Math.min(1.5, (v.s / 0.95) ** 0.8);
    for (const q of this.roads) { c.lineWidth = (q.main ? 3.6 : 2.1) * w * px; c.strokeStyle = q.main ? T.highway : T.road; c.stroke(q.path); }
    c.restore();
    for (const q of this.signs) this.stamp(c, v, q.at[0], q.at[1], 0.86, 1, (k) => shield(k, q.n, q.us));
  }

  /** `clear` keeps the ground open around a growing botanical: x, y, radius, amount. */
  draw(c: C, v: View, t: number, clear: [number, number, number, number][]) {
    c.lineCap = c.lineJoin = 'round';
    const alpha = 1, room = (x: number, y: number) => clear.reduce((m, [cx, cy, r, k]) => m * (1 - k * Math.max(0, Math.min(1, (r - Math.hypot(x - cx, (y - cy) * 0.95)) / 26 + 0.5))), 1);
    for (const q of this.items) {
      const [x, y] = v.project(q.x, q.z); if (x < -80 || y < -40 || x > v.w + 80 || y > v.h + 90) continue;
      const s = v.s * q.scale, a = alpha * room(x, y - 16 * s); if (a < 0.02) continue;
      c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = a; q.draw(c, t + q.ph); c.restore();
    }
    // residents: a sailboat that is always out, and a whale that keeps to the deep channel
    const u = (t % 280) / 280, out = u < 0.5, p = out ? u * 2 : 2 - u * 2, q = this.along([[34.30, -120.28], [34.33, -120.12], [34.31, -119.92], [34.335, -119.74]].map(([a, b]) => toWorld(a, b) as Pt), p);
    this.stamp(c, v, q[0], q[1], 0.95, alpha * room(...v.project(q[0], q[1])), (k) => sprites.sailboat(k, t), !out);
    const ca = t * 0.16, [ox, oz] = toWorld(34.655, -119.56); this.stamp(c, v, ox + Math.cos(ca) * 5, oz + Math.sin(ca) * 2.4, 1.2, alpha * room(...v.project(ox, oz)), (k) => condor(k, t, ca + Math.PI / 2));
    const wt = t % 19, [wx, wz] = toWorld(34.19, -119.99); if (wt < 9) this.stamp(c, v, wx, wz, 0.95, alpha, (k) => fluke(k, wt / 9, t));

    if (this.focus && t > this.focusAt + 1.2 && t < this.focusAt + 1.4) { const near = sauces.find((s) => s.id === this.focus)?.ambientEvents ?? []; if (near.length) this.start(near[Math.floor(Math.random() * near.length)], t); this.focusAt -= 9; }
    if (t > this.nextAt && this.active.length < 3) { const pool = this.moments.filter((m) => m.id !== this.last && !this.active.some((k) => k.m === m)); let k = Math.random() * pool.reduce((a, m) => a + m.weight, 0); const m = pool.find((n) => (k -= n.weight) <= 0) ?? pool[0]; this.start(m.id, t); this.nextAt = t + 8 + Math.random() * 11; }
    this.active = this.active.filter((k) => t - k.t0 < k.m.dur);
    for (const k of this.active) { const e = Math.min(1, (t - k.t0) / 1.2, (k.m.dur - (t - k.t0)) / 1.2); k.m.draw(c, v, (t - k.t0) / k.m.dur, t, alpha * e, k.luck); }
    c.globalAlpha = 1;
  }
}
