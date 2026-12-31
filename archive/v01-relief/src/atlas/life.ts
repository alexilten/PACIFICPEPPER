import { toWorld, type Terrain } from './geo';
import { rng } from './flora';

/**
 * The small living things: drawn as pen-and-ink chart symbols on a 2-D canvas
 * above the terrain. One sailboat is always out; everything else takes turns.
 */
export interface View {
  project: (x: number, z: number, lift?: number) => [number, number];
  kmPx: number;
  w: number; h: number;
}
type Pt = [number, number];
const INK = '#4a4d48', PAPER = '#fbfaf6';

interface Moment { id: string; dur: number; near?: string; weight: number; draw: (c: CanvasRenderingContext2D, v: View, p: number, t: number, a: number) => void }

export class Life {
  private active: { m: Moment; t0: number }[] = [];
  private nextAt = 3.5;
  private last = '';
  private moments: Moment[];
  private kelp: { x: number; z: number; s: number; k: number }[] = [];
  focus: string | null = null;

  constructor(private T: Terrain) {
    const r = rng(23);
    for (const [lat, lon, n, sx] of [[34.452, -120.02, 26, 11], [34.40, -119.86, 10, 6], [34.385, -119.53, 12, 5], [34.44, -120.35, 12, 10], [34.03, -119.55, 7, 6]] as const) {
      const [cx, cz] = toWorld(lat, lon);
      for (let i = 0, tries = 0; i < n && tries < 900; tries++) {
        const x = cx + (r() * 2 - 1) * sx, z = cz + (r() * 2 - 1) * 5, d = T.coast(x, z);
        if (d < -0.7 && d > -1.9) { this.kelp.push({ x, z, s: 0.7 + r() * 0.6, k: r() * 9 }); i++; }
      }
    }
    this.moments = this.build();
  }

  /** Latitude line of the mainland coast at a given easting. */
  private shore(x: number, off: number) {
    let z = -22;
    while (z < 34 && this.T.coast(x, z) > off) z += 0.25;
    return z;
  }
  private along(pts: Pt[], p: number): [Pt, number] {
    const n = pts.length - 1, u = Math.min(0.9999, Math.max(0, p)) * n, i = Math.floor(u), f = u - i;
    const g = (k: number) => pts[Math.min(n, Math.max(0, k))];
    const cr = (a: number, b: number, c: number, d: number) =>
      0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3);
    const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    const q: Pt = [cr(a[0], b[0], c[0], d[0]), cr(a[1], b[1], c[1], d[1])];
    return [q, c[0] - b[0]];
  }

  private size = (v: View) => Math.min(2.3, Math.max(0.85, (0.104 / v.kmPx) ** 0.55));

  private sail(c: CanvasRenderingContext2D, v: View, pts: Pt[], p: number, t: number, a: number) {
    const [q, dir] = this.along(pts, p), [x, y] = v.project(q[0], q[1]);
    const [x2] = v.project(q[0] + Math.sign(dir) * 0.5, q[1]);
    const s = this.size(v), f = x2 >= x ? 1 : -1;
    c.save(); c.translate(x, y); c.scale(s * f, s); c.globalAlpha = a;
    // wake
    c.strokeStyle = '#ffffff'; c.lineWidth = 0.9; c.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.22 + i / 3) % 1; c.globalAlpha = a * (1 - u) * 0.9;
      c.beginPath(); c.moveTo(-7 - u * 22, 2.4 + u * 2.6); c.lineTo(-13 - u * 26, 2.8 + u * 3.4); c.stroke();
    }
    c.globalAlpha = a; c.rotate(Math.sin(t * 0.9) * 0.035 - 0.05);
    c.strokeStyle = INK; c.fillStyle = PAPER; c.lineWidth = 0.75; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-0.6, -16.5); c.quadraticCurveTo(-1.8, -6, -6.8, -2.2); c.lineTo(-0.6, -2.2); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(0.9, -14.6); c.quadraticCurveTo(4.6, -7, 6.4, -2.2); c.lineTo(0.9, -2.2); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-7.4, -0.8); c.lineTo(7.8, -0.8); c.quadraticCurveTo(6.2, 2.3, 3.8, 2.4); c.lineTo(-5.6, 2.4); c.closePath(); c.fillStyle = INK; c.fill();
    c.globalAlpha = a * 0.16; c.beginPath(); c.moveTo(-5.4, 3.4); c.lineTo(5, 3.4); c.lineTo(1, 9); c.closePath(); c.fill();
    c.restore();
  }

  private build(): Moment[] {
    const w = (lat: number, lon: number) => toWorld(lat, lon) as Pt;
    const harbour: Pt[] = [w(34.13, -119.52), w(34.22, -119.56), w(34.33, -119.63), w(34.392, -119.685)];
    return [
      {
        id: 'birds', dur: 26, weight: 3,
        draw: (c, v, p, t, a) => {
          const x = -52 + p * 104, s = this.size(v);
          c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 0.95 * Math.sqrt(s);
          for (let i = 0; i < 7; i++) {
            const bx = x - i * 1.05, z = this.shore(bx, -0.4) + 1.4 + Math.sin(t * 0.5 + i * 0.5) * 0.35 + (i % 2) * 0.3;
            const [sx, sy] = v.project(bx, z, 0.8);
            const flap = Math.sin(t * 5.2 - i * 0.55) * (Math.sin(t * 0.7 - i * 0.12) > 0 ? 1 : 0.15);
            const q = (3.7 - i * 0.12) * s;
            c.globalAlpha = a * 0.85; c.beginPath();
            c.moveTo(sx - q, sy - q * 0.42 * (flap + 0.35)); c.quadraticCurveTo(sx - q * 0.4, sy - q * 0.5, sx, sy);
            c.quadraticCurveTo(sx + q * 0.4, sy - q * 0.5, sx + q, sy - q * 0.42 * (flap + 0.35)); c.stroke();
          }
        },
      },
      {
        id: 'whale', dur: 13, weight: 1.6,
        draw: (c, v, p, t, a) => {
          const seed = Math.floor(this.whaleAt * 3) % 3;
          const q = [w(34.27, -120.12), w(34.16, -119.72), w(34.31, -119.83)][seed];
          const [x, y] = v.project(q[0] + p * 1.8, q[1]); const s = this.size(v) * 1.05;
          c.save(); c.translate(x, y); c.scale(s, s);
          c.strokeStyle = '#fff'; c.lineWidth = 0.8;
          for (let i = 0; i < 3; i++) { const u = (p * 2.4 + i / 3) % 1; c.globalAlpha = a * (1 - u) * 0.85; c.beginPath(); c.ellipse(0, 1.5, 7 + u * 19, 1.6 + u * 4.6, 0, 0, 7); c.stroke(); }
          const up = Math.sin(Math.min(1, p / 0.62) * Math.PI);                 // back rises, then the fluke
          c.globalAlpha = a; c.fillStyle = '#5c6668';
          c.save(); c.beginPath(); c.rect(-30, -40, 60, 41.4); c.clip();
          if (p < 0.62) {
            c.beginPath(); c.moveTo(-12, 7 - up * 6); c.quadraticCurveTo(-3, -5.5 * up + 3, 7, 3 - up * 3.5); c.quadraticCurveTo(11, 3 - up * 2.4, 12.5, 7 - up * 4); c.lineTo(-12, 9); c.fill();
            c.beginPath(); c.moveTo(-5.6, 2 - 3.6 * up); c.lineTo(-7.4, 0 - 4.2 * up); c.lineTo(-3.6, 1.4 - 3.7 * up); c.fill();
            const sp = Math.max(0, Math.min(1, (p - 0.1) / 0.14)) * (1 - Math.max(0, Math.min(1, (p - 0.3) / 0.2)));
            c.strokeStyle = '#fff'; c.lineWidth = 1.05; c.globalAlpha = a * sp; c.lineCap = 'round';
            for (const k of [-1, -0.35, 0.35, 1]) { c.beginPath(); c.moveTo(6.4, -2); c.quadraticCurveTo(6.4 + k * 1.2, -8 * sp - 3, 6.4 + k * 4.2, -10.5 * sp - 2 + Math.abs(k) * 2.4); c.stroke(); }
          } else {
            const f = Math.sin(((p - 0.62) / 0.38) * Math.PI);
            c.translate(-5, 9 - f * 9.5);
            c.beginPath(); c.moveTo(-0.9, 8); c.quadraticCurveTo(-0.9, 1, -0.7, -1); c.quadraticCurveTo(-4.5, -1.6, -8, -5.6); c.quadraticCurveTo(-3.4, -5.4, 0, -3.1);
            c.quadraticCurveTo(3.4, -5.4, 8, -5.6); c.quadraticCurveTo(4.5, -1.6, 0.7, -1); c.quadraticCurveTo(0.9, 1, 0.9, 8); c.fill();
          }
          c.restore(); c.restore();
        },
      },
      {
        id: 'boat', dur: 46, weight: 1.4,
        draw: (c, v, p, t, a) => {
          const [q] = this.along(harbour, p), [x, y] = v.project(q[0], q[1]), s = this.size(v);
          c.save(); c.translate(x, y); c.scale(-s, s); c.lineCap = 'round';
          c.strokeStyle = '#fff'; c.lineWidth = 0.9;
          for (let i = 0; i < 4; i++) { const u = (t * 0.35 + i / 4) % 1; c.globalAlpha = a * (1 - u) * 0.85; c.beginPath(); c.moveTo(-6 - u * 15, 2 + u * 7); c.lineTo(-8.6 - u * 17, 2.3 + u * 8.6); c.stroke(); }
          c.globalAlpha = a; c.translate(0, Math.sin(t * 1.5) * 0.35); c.strokeStyle = INK; c.lineWidth = 0.75; c.fillStyle = PAPER;
          c.beginPath(); c.rect(-1.6, -5.2, 4, 3.6); c.fill(); c.stroke();
          c.beginPath(); c.moveTo(-2.6, -1.6); c.lineTo(-2.6, -9.6); c.lineTo(-6.6, -4.2); c.stroke();
          c.beginPath(); c.moveTo(-6.4, -1.6); c.lineTo(7.2, -2.2); c.quadraticCurveTo(5.6, 1.7, 4, 1.9); c.lineTo(-5.6, 1.9); c.closePath(); c.fillStyle = INK; c.fill();
          c.restore();
        },
      },
      {
        id: 'surfer', dur: 12, weight: 1.1, near: 'el-cap',
        draw: (c, v, p, _t, a) => {
          const x0 = toWorld(34.46, -120.035)[0] + p * 1.5, [x, y] = v.project(x0, this.shore(x0, -0.35) + 0.25), s = this.size(v) * 0.92;
          c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
          c.globalAlpha = a; c.strokeStyle = '#fff'; c.lineWidth = 1.3;
          c.beginPath(); c.moveTo(-15, 1.5); c.quadraticCurveTo(-7, -5.5, -1, 0.6); c.stroke();
          c.lineWidth = 0.8; c.beginPath(); c.moveTo(-17, 3.4); c.quadraticCurveTo(-8, -1, 4, 3.6); c.stroke();
          c.strokeStyle = INK; c.lineWidth = 1; c.beginPath(); c.moveTo(-3.4, 0.6); c.quadraticCurveTo(1, 2.2, 5.6, 0.2); c.stroke();
          c.lineWidth = 0.95; c.beginPath(); c.moveTo(-0.6, 0.8); c.lineTo(-0.2, -1.6); c.lineTo(1, -3.6); c.moveTo(2.8, 0.9); c.lineTo(1.7, -1.4); c.lineTo(1, -3.6); c.lineTo(1.4, -5.9); c.moveTo(-1.4, -5.6); c.lineTo(1.3, -5.4); c.lineTo(4, -4.7); c.stroke();
          c.beginPath(); c.arc(1.8, -7.5, 1.05, 0, 7); c.fillStyle = INK; c.fill(); c.restore();
        },
      },
      {
        id: 'tractor', dur: 28, weight: 1, near: 'los-olivos',
        draw: (c, v, p, t, a) => {
          const o = w(34.652, -120.13), [x, y] = v.project(o[0] - 2 + p * 4.6, o[1] + p * 1.1), s = this.size(v) * 0.95;
          c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 0.8; c.strokeStyle = INK; c.fillStyle = PAPER; c.lineCap = 'round';
          for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; c.globalAlpha = a * (1 - u) * 0.3; c.beginPath(); c.arc(-7 - u * 8, -0.6 - u * 2.4, 0.9 + u * 1.8, 0, 7); c.stroke(); }
          c.globalAlpha = a; c.translate(0, Math.sin(t * 11) * 0.12);
          c.beginPath(); c.moveTo(-3.4, -3); c.lineTo(-3, -7.2); c.lineTo(0.7, -7.2); c.lineTo(1.1, -4.6); c.lineTo(5.4, -4.4); c.lineTo(5.6, -1.6); c.lineTo(-3, -1.6); c.closePath(); c.fill(); c.stroke();
          c.beginPath(); c.moveTo(3.7, -4.5); c.lineTo(3.7, -6.8); c.stroke();
          for (const [wx, wr] of [[-2.2, 2.6], [4.5, 1.6]]) { c.beginPath(); c.arc(wx, -wr + 0.7, wr, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(wx, -wr + 0.7, 0.45, 0, 7); c.fillStyle = INK; c.fill(); c.fillStyle = PAPER; }
          c.restore();
        },
      },
      {
        id: 'smoke', dur: 24, weight: 1, near: 'jalama',
        draw: (c, v, _p, t, a) => {
          const o = w(34.533, -120.43), [x, y] = v.project(o[0], o[1]), s = this.size(v);
          c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 0.8; c.strokeStyle = INK; c.fillStyle = PAPER; c.lineJoin = 'round'; c.globalAlpha = a;
          c.beginPath(); c.moveTo(-5, 0); c.lineTo(-5, -3); c.lineTo(-2, -5.6); c.lineTo(1, -3); c.lineTo(1, 0); c.closePath(); c.fill(); c.stroke();
          c.beginPath(); c.moveTo(-2, -5.6); c.lineTo(3.6, -5.6); c.lineTo(6.4, -3); c.lineTo(6.4, 0); c.lineTo(1, 0); c.moveTo(1, -3); c.lineTo(6.4, -3); c.stroke();
          c.beginPath(); c.lineCap = 'round'; c.lineWidth = 0.9; c.strokeStyle = '#7b7d77';
          for (let k = 0; k < 2; k++) { c.beginPath(); for (let i = 0; i <= 18; i++) { const u = i / 18, xx = 3.8 + u * u * 9 + Math.sin(u * 7 - t * 0.9 + k * 1.3) * u * 3.1, yy = -6.6 - u * 21; if (i) c.lineTo(xx, yy); else c.moveTo(xx, yy); } c.globalAlpha = a * (0.55 - k * 0.22); c.stroke(); }
          c.restore();
        },
      },
      {
        id: 'cyclist', dur: 34, weight: 1,
        draw: (c, v, p, t, a) => {
          const x0 = toWorld(34, -120.2)[0] + p * 24, [x, y] = v.project(x0, this.shore(x0, 0.45)), s = this.size(v) * 0.86;
          c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 0.85; c.strokeStyle = INK; c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha = a;
          const k = t * 5;
          for (const wx of [-3.2, 3.2]) { c.beginPath(); c.arc(wx, -2, 2, 0, 7); c.stroke(); }
          c.beginPath(); c.moveTo(-3.2, -2); c.lineTo(-1, -4.6); c.lineTo(2.3, -4.8); c.lineTo(0, -2); c.lineTo(-3.2, -2); c.moveTo(0, -2); c.lineTo(-1.2, -5.2); c.moveTo(3.2, -2); c.lineTo(2.1, -5.6); c.stroke();
          c.beginPath(); c.moveTo(-1.2, -5.4); c.lineTo(0.7 + Math.cos(k) * 0.5, -3.6 + Math.sin(k) * 0.5); c.lineTo(Math.cos(k), -2 + Math.sin(k)); c.moveTo(-1.2, -5.4); c.lineTo(0.9, -8.3); c.lineTo(2.4, -5.8); c.stroke();
          c.beginPath(); c.arc(1.7, -9.4, 0.95, 0, 7); c.fillStyle = INK; c.fill(); c.restore();
        },
      },
    ];
  }
  private whaleAt = Math.random();

  /** Used by the discovery scheduler and by the tests. */
  start(id: string, t: number) {
    const m = this.moments.find((q) => q.id === id);
    if (m && !this.active.some((q) => q.m.id === id)) { if (id === 'whale') this.whaleAt = Math.random(); this.active.push({ m, t0: t }); this.last = id; }
  }

  draw(c: CanvasRenderingContext2D, v: View, t: number, alpha: number) {
    c.lineCap = 'round';
    // kelp canopy, always swaying
    const s = Math.min(3, Math.max(0.75, (0.104 / v.kmPx) ** 0.8));
    c.strokeStyle = '#6f8064'; c.lineWidth = 0.75 * Math.sqrt(s);
    for (const k of this.kelp) {
      const [x, y] = v.project(k.x, k.z);
      if (x < -20 || y < -20 || x > v.w + 20 || y > v.h + 20) continue;
      c.globalAlpha = alpha * 0.55;
      for (let i = -1; i <= 1; i++) {
        const len = (5 - Math.abs(i) * 1.3) * s * k.s, sw = Math.sin(t * 0.8 + k.k + i * 0.5) * 1.5 * s;
        c.beginPath(); c.moveTo(x + i * 1.4 * s, y);
        c.quadraticCurveTo(x + i * 1.7 * s + sw * -0.5, y - len * 0.55, x + i * 2 * s + sw, y - len); c.stroke();
        if (s > 1.3) { c.fillStyle = '#6f8064'; for (const u of [0.4, 0.75]) { c.beginPath(); c.ellipse(x + i * 1.8 * s + sw * u * 0.7 + 0.9 * s, y - len * u, 0.95 * s, 0.35 * s, -0.6, 0, 7); c.fill(); } }
      }
    }
    // the resident sailboat takes about two minutes to cross, then turns for home
    const u = (t % 260) / 260, out = u < 0.5, p = out ? u * 2 : 2 - u * 2;
    const route: Pt[] = ([[34.24, -120.42], [34.29, -120.15], [34.26, -119.92], [34.32, -119.72], [34.25, -119.48]] as Pt[]).map((q) => toWorld(...q) as Pt);
    const pts = out ? route : [...route].reverse(), pp = out ? p : 1 - p;
    this.sail(c, v, pts, pp, t, alpha * Math.min(1, Math.min(pp, 1 - pp) * 30));

    if (this.focus && t > this.focusAt + 0.8) {
      const local = this.moments.find((m) => m.near === this.focus);
      if (local) this.start(local.id, t);
    }
    if (t > this.nextAt && alpha > 0.8 && this.active.length < 2) {
      const pool = this.moments.filter((m) => m.id !== this.last && !this.active.some((q) => q.m === m));
      let k = Math.random() * pool.reduce((a, m) => a + m.weight, 0);
      const m = pool.find((q) => (k -= q.weight) <= 0) ?? pool[0];
      this.start(m.id, t); this.nextAt = t + 9 + Math.random() * 13;
    }
    this.active = this.active.filter((q) => t - q.t0 < q.m.dur);
    for (const q of this.active) {
      const p = (t - q.t0) / q.m.dur, e = Math.min(1, (t - q.t0) / 1.6, (q.m.dur - (t - q.t0)) / 1.6);
      q.m.draw(c, v, p, t, alpha * e);
    }
    c.globalAlpha = 1;
  }
  private focusAt = 0;
  setFocus(id: string | null, t: number) { if (id !== this.focus) { this.focus = id; this.focusAt = t; } }
}
