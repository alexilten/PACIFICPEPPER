import { rng } from '../atlas/flora';

/**
 * A small pen-and-ink kit. Plants are built once as cached paths, then grown:
 * stems draw along their length, leaves and fruit unfold from where they attach.
 * Units are roughly css pixels, origin at the marker, y down.
 */
export type P = [number, number];
export const INK = '#363832', PAPER = '#fcfbf6';
const TAU = Math.PI * 2;
export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const ease = (v: number) => 1 - (1 - clamp01(v)) ** 3;
const soft = (v: number) => { v = clamp01(v); return v * v * (3 - 2 * v); };
export const polar = (a: number, r: number): P => [Math.cos(a) * r, Math.sin(a) * r];

export function curve(pts: P[], n = 28): P[] {
  const out: P[] = [], m = pts.length - 1;
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * m, k = Math.min(m - 1, Math.floor(u)), f = u - k;
    const g = (j: number) => pts[Math.max(0, Math.min(m, j))];
    const c = (a: number, b: number, d: number, e: number) => 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f ** 3);
    const [a, b, d, e] = [g(k - 1), g(k), g(k + 1), g(k + 2)];
    out.push([c(a[0], b[0], d[0], e[0]), c(a[1], b[1], d[1], e[1])]);
  }
  return out;
}
export const at = (c: P[], u: number): { p: P; a: number } => {
  const i = Math.min(c.length - 2, Math.max(0, Math.floor(u * (c.length - 1)))), f = u * (c.length - 1) - i;
  return { p: [c[i][0] + (c[i + 1][0] - c[i][0]) * f, c[i][1] + (c[i + 1][1] - c[i][1]) * f], a: Math.atan2(c[i + 1][1] - c[i][1], c[i + 1][0] - c[i][0]) };
};

interface Fill { path: Path2D; color: string; alpha: number; dx?: number; dy?: number }
interface Line { path: Path2D; len: number; w: number; color: string; alpha: number; d0: number; d1: number }
interface Part { z: number; draw: (c: CanvasRenderingContext2D, g: number, t: number) => void }

/** One rigid piece (leaf, fruit, blossom) that unfolds from its anchor. */
export class Piece {
  fills: Fill[] = []; lines: Line[] = [];
  constructor(readonly o: { at: P; t0: number; t1: number; twist?: number; swing?: number; z?: number; sea?: boolean }) {}
  private trace(pts: P[], close: boolean) {
    const p = new Path2D(); let len = 0;
    pts.forEach(([x, y], i) => { if (i) { p.lineTo(x, y); len += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]); } else p.moveTo(x, y); });
    if (close) { p.closePath(); len += Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]); }
    return { p, len };
  }
  fill(pts: P[], color: string, alpha = 1, dx = 0, dy = 0) { this.fills.push({ path: this.trace(pts, true).p, color, alpha, dx, dy }); return this; }
  line(pts: P[], w = 0.8, alpha = 1, d0 = 0.2, d1 = 1, close = false, color = INK) { const { p, len } = this.trace(pts, close); this.lines.push({ path: p, len, w, color, alpha, d0, d1 }); return this; }
}

export class Plant {
  parts: Part[] = [];
  rnd = rng(11);
  constructor(public color: string, seed: number) { this.rnd = rng(seed); }
  private warp(x: number, y: number, t: number, sea?: boolean): number {
    return sea
      ? Math.sin(t * 0.75 - y * 0.017 + x * 0.02) * 10 * clamp01((130 - y) / 210) + Math.sin(t * 0.31 + x) * 4 * clamp01((130 - y) / 210)
      : (Math.sin(t * 0.9 + x * 0.013 + y * 0.008) * 0.7 + Math.sin(t * 0.53 + x * 0.03) * 0.3) * 5.5 * clamp01(-y / 250) ** 1.4;
  }

  stem(pts: P[], t0: number, t1: number, w0 = 2, w1 = 0.7, o: { z?: number; sea?: boolean; color?: string; alpha?: number; hollow?: boolean; n?: number } = {}) {
    const c = curve(pts, o.n ?? 30);
    this.parts.push({ z: o.z ?? 0, draw: (x, g, t) => {
      const p = soft((g - t0) / (t1 - t0)); if (p <= 0) return;
      const n = p * (c.length - 1), m = Math.ceil(n), L: P[] = [], R: P[] = [];
      for (let i = 0; i <= m; i++) {
        const u = Math.min(i, n), k = Math.min(c.length - 2, Math.floor(u)), f = u - k;
        const a = c[k], b = c[k + 1], px = a[0] + (b[0] - a[0]) * f, py = a[1] + (b[1] - a[1]) * f, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const v = u / (c.length - 1), w = ((w0 + (w1 - w0) * v) / 2) * Math.min(1, (n - u) * 0.5 + 0.35), wx = this.warp(px, py, t, o.sea);
        const nx = (-(b[1] - a[1]) / l) * w, ny = ((b[0] - a[0]) / l) * w;
        L.push([px + wx + nx, py + ny]); R.push([px + wx - nx, py - ny]);
      }
      x.beginPath(); L.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); for (let i = R.length - 1; i >= 0; i--) x.lineTo(R[i][0], R[i][1]); x.closePath();
      x.globalAlpha = o.alpha ?? 1;
      if (o.hollow) { x.fillStyle = PAPER; x.fill(); x.strokeStyle = o.color ?? INK; x.lineWidth = 0.75; x.stroke(); } else { x.fillStyle = o.color ?? INK; x.fill(); }
    } });
    return c;
  }

  add(q: Piece) {
    const { at: [ax, ay], t0, t1, twist = 0.5, swing = 0.03, sea } = q.o, ph = this.rnd() * 6;
    this.parts.push({ z: q.o.z ?? 1, draw: (x, g, t) => {
      const r = (g - t0) / (t1 - t0); if (r <= 0) return;
      const s = ease(r), e = clamp01(r);
      x.save(); x.translate(ax + this.warp(ax, ay, t, sea), ay); x.rotate(twist * (1 - s) + Math.sin(t * 0.8 + ph) * swing * (sea ? 4 : 1)); x.scale(0.12 + 0.88 * s, 0.12 + 0.88 * s);
      for (const f of q.fills) { x.globalAlpha = (f.color === PAPER ? 1 : 0.9) * f.alpha * soft(e * 1.5); x.fillStyle = f.color; x.translate(f.dx!, f.dy!); x.fill(f.path); x.translate(-f.dx!, -f.dy!); }
      for (const l of q.lines) {
        const k = soft((e - l.d0) / (l.d1 - l.d0)); if (k <= 0) continue;
        x.globalAlpha = l.alpha; x.strokeStyle = l.color; x.lineWidth = l.w;
        if (k < 1) x.setLineDash([l.len * k, l.len * 2]); x.stroke(l.path); if (k < 1) x.setLineDash([]);
      }
      x.restore();
    } });
    return this;
  }
  live(z: number, draw: Part['draw']) { this.parts.push({ z, draw }); }
  done() { this.parts.sort((a, b) => a.z - b.z); return this; }

  // ------------------------------------------------------------ specimens
  /** Leaf along a bent midrib. */
  leaf(p: P, ang: number, len: number, wid: number, t0: number, o: { bend?: number; z?: number; veins?: number; serrate?: number; tint?: string; peak?: number; dur?: number; ta?: number; sea?: boolean } = {}) {
    const { bend = 0.3, veins = 5, serrate = 0, peak = 0.42, tint = '#87917a', dur = 0.26 } = o;
    const n = 26, mid: P[] = []; let x = 0, y = 0;
    for (let i = 0; i <= n; i++) { mid.push([x, y]); const a = ang + bend * (i / n); x += (Math.cos(a) * len) / n; y += (Math.sin(a) * len) / n; }
    const prof = (u: number) => (u < peak ? Math.sin(((u / peak) * Math.PI) / 2) ** 0.85 : Math.cos((((u - peak) / (1 - peak)) * Math.PI) / 2) ** 1.25);
    const side = (s: number) => mid.map((m, i): P => {
      const u = i / n, a = ang + bend * u, w = (prof(u) * wid) / 2 * (1 + (serrate && i % 2 ? serrate : 0));
      return [m[0] - Math.sin(a) * w * s, m[1] + Math.cos(a) * w * s];
    });
    const A = side(1), B = side(-1), out = [...A, ...[...B].reverse()];
    const q = new Piece({ at: p, t0, t1: t0 + dur, twist: bend > 0 ? -0.7 : 0.7, z: o.z, swing: 0.035, sea: o.sea });
    q.fill(out, PAPER, 0.96).fill([...A, ...[...mid].reverse()], tint, o.ta ?? 0.34).fill(out, tint, (o.ta ?? 0.34) * 0.35);
    q.line(out, 0.8, 0.95, 0, 0.8, true).line(mid, 0.7, 0.9, 0.1, 0.8);
    for (let i = 1; i <= veins; i++) for (const s of [A, B]) {
      const k = Math.round((i / (veins + 1.4)) * n), j = Math.min(n, k + Math.round(n * 0.16));
      const e: P = [mid[k][0] + (s[j][0] - mid[k][0]) * 0.86, mid[k][1] + (s[j][1] - mid[k][1]) * 0.86];
      q.line(curve([mid[k], [(mid[k][0] + e[0]) / 2 + Math.cos(ang) * 0.6, (mid[k][1] + e[1]) / 2 + Math.sin(ang) * 0.6], e], 6), 0.45, 0.6, 0.55, 1);
    }
    return this.add(q);
  }

  /** Tapered fruit built on a curved axis: every pepper, and the carrots. */
  tube(p: P, ang: number, len: number, t0: number, o: {
    prof: (u: number) => number; bend?: number; z?: number; color?: string; a?: number; dur?: number; calyx?: number; stalk?: number; hatch?: number; rings?: number; bumps?: number; gloss?: boolean;
  }) {
    const { bend = 0.2, a = 0.8, dur = 0.34, calyx = 0, stalk = 0, hatch = 4 } = o, col = o.color ?? this.color, n = 40;
    const st = stalk, mid: P[] = [], An: number[] = []; let [x, y] = polar(ang, st);
    for (let i = 0; i <= n; i++) { const g = ang + bend * (i / n); mid.push([x, y]); An.push(g); x += (Math.cos(g) * len) / n; y += (Math.sin(g) * len) / n; }
    const off = (i: number, v: number): P => { const w = o.prof(i / n) * v * (1 + (o.bumps ?? 0) * Math.sin(i * 1.15 + v * 3)); return [mid[i][0] - Math.sin(An[i]) * w, mid[i][1] + Math.cos(An[i]) * w]; };
    const row = (v: number, i0 = 0, i1 = n) => Array.from({ length: i1 - i0 + 1 }, (_, k) => off(i0 + k, v));
    const out = [...row(1), ...row(-1).reverse()];
    const q = new Piece({ at: p, t0, t1: t0 + dur, twist: 0.25, z: o.z ?? 2, swing: 0.022 });
    q.fill(out, PAPER, 1).fill(out, col, a, 0.9, 0.6);
    const dark = Math.sin(ang + bend * 0.5) > 0 ? -1 : 1, shade = Math.cos(ang) > 0.6 ? 1 : dark;
    q.fill([...row(shade), ...row(shade * 0.36).reverse()], INK, 0.10);
    if (o.gloss !== false) q.fill([...row(-shade * 0.62, 7, 21), ...row(-shade * 0.34, 7, 21).reverse()], '#fff', 0.42);
    q.line(out, 0.95, 1, 0, 0.75, true);
    for (let i = 0; i < hatch; i++) { const v = 0.9 - i * 0.15; q.line(row(shade * v, 5 + i * 2, n - 7 - i * 4), 0.45, 0.62 - i * 0.08, 0.5, 1); }
    for (let i = 0; i < (o.rings ?? 0); i++) { const k = 2 + Math.floor((i / o.rings!) * (n - 6) + this.rnd() * 2), l = this.rnd() > 0.5 ? 1 : -1; q.line([off(k, l * 0.96), off(k, l * (0.45 - this.rnd() * 0.3))], 0.5, 0.7, 0.5, 1); }
    if (calyx) {
      const c: P[] = [], w = calyx, base = polar(ang, st), nx = -Math.sin(ang), ny = Math.cos(ang), dx = Math.cos(ang), dy = Math.sin(ang);
      const put = (v: number, d: number) => c.push([base[0] + nx * v + dx * d, base[1] + ny * v + dy * d]);
      put(-w * 0.25, -w * 0.34); for (let i = 0; i <= 8; i++) { const v = -1 + i / 4; put(v * w, (i % 2 ? 0.52 : 0.2) * w * (1.1 - v * v * 0.4)); } put(w * 0.25, -w * 0.34);
      q.fill(c, PAPER, 1).fill(c, '#7d8a6c', 0.5).line(c, 0.8, 1, 0, 0.6, true);
      const s = curve([[0, 0], [base[0] * 0.5 + nx * 1.5, base[1] * 0.5 + ny * 1.5], [base[0] - dx * w * 0.3, base[1] - dy * w * 0.3]], 8);
      q.line(s, 2.4, 1, 0, 0.4).line(s, 1.1, 1, 0, 0.4, false, '#dfe2d3');
    }
    return this.add(q);
  }

  /** Round fruit with a seam and stippled shadow. */
  orb(p: P, r: number, t0: number, o: { sx?: number; sy?: number; rot?: number; z?: number; a?: number; tip?: number; seam?: boolean; pores?: number; color?: string; blush?: string; drop?: number }) {
    const { sx = 1, sy = 1, rot = 0, a = 0.8, tip = 0, drop = r } = o, pt = (g: number, k = 1): P => {
      let X = Math.cos(g) * r * sx * k, Y = Math.sin(g) * r * sy * k; const e = Math.abs(Math.cos(g)) ** 14 * tip * r; X += Math.sign(X) * e * k;
      return [X * Math.cos(rot) - Y * Math.sin(rot), X * Math.sin(rot) + Y * Math.cos(rot) + drop];
    };
    const ring = Array.from({ length: 48 }, (_, i) => pt((i / 48) * TAU));
    const q = new Piece({ at: p, t0, t1: t0 + 0.34, twist: 0.3, z: o.z ?? 2, swing: 0.022 });
    q.fill(ring, PAPER, 1).fill(ring, o.color ?? this.color, a, 1, 0.7);
    if (o.blush) for (const k of [0.8, 0.66, 0.52, 0.38, 0.24]) q.fill(Array.from({ length: 30 }, (_, i): P => { const [x, y] = pt((i / 30) * TAU, k); return [x + r * (0.98 - k) * 0.62, y + r * (0.98 - k) * 0.4]; }), o.blush, 0.10);
    q.fill([...Array.from({ length: 20 }, (_, i) => pt(-0.7 + (i / 19) * 2.7)), ...Array.from({ length: 20 }, (_, i): P => { const [x, y] = pt(2.0 - (i / 19) * 2.7, 0.93); return [x - r * 0.2, y - r * 0.16]; })], INK, 0.09);
    q.fill(Array.from({ length: 20 }, (_, i): P => { const g = (i / 20) * TAU; return [Math.cos(g) * r * 0.16 - r * 0.38 * sx, Math.sin(g) * r * 0.24 - r * 0.36 * sy + drop]; }), '#fff', 0.5);
    q.line(ring, 0.95, 1, 0, 0.75, true);
    if (o.seam) q.line(curve([[-1, drop - r * sy * 0.97], [-r * 0.42, drop - r * 0.1], [-r * 0.16, drop + r * sy * 0.9]], 14), 0.6, 0.75, 0.4, 0.9);
    for (let i = 0; i < 3; i++) q.line(Array.from({ length: 12 }, (_, k) => pt(-0.35 + i * 0.12 + (k / 11) * (1.9 - i * 0.24), 0.9 - i * 0.11)), 0.45, 0.6, 0.5, 1);
    for (let i = 0; i < (o.pores ?? 0); i++) { const g = this.rnd() * TAU, [x, y] = pt(g, Math.sqrt(this.rnd()) * 0.84); q.line([[x, y], [x + 0.7, y + 0.3]], 0.8, 0.4, 0.5, 0.9); }
    return this.add(q);
  }

  blossom(p: P, r: number, t0: number, o: { z?: number; petals?: number; tint?: string; a?: number } = {}) {
    const n = o.petals ?? 5, q = new Piece({ at: p, t0, t1: t0 + 0.24, twist: 1.1, z: o.z ?? 3, swing: 0.05 }), s = this.rnd();
    for (let i = 0; i < n; i++) {
      const g = (i / n) * TAU + s, d = polar(g, r), w = r * 0.46, nx = -Math.sin(g), ny = Math.cos(g);
      const pet = curve([[0, 0], [d[0] * 0.5 + nx * w, d[1] * 0.5 + ny * w], [d[0] * 0.95 + nx * w * 0.5, d[1] * 0.95 + ny * w * 0.5], [d[0] * 0.92, d[1] * 0.92], [d[0] * 0.95 - nx * w * 0.5, d[1] * 0.95 - ny * w * 0.5], [d[0] * 0.5 - nx * w, d[1] * 0.5 - ny * w], [0, 0]], 20);
      q.fill(pet, PAPER, 1).fill(pet, o.tint ?? this.color, o.a ?? 0.1).line(pet, 0.7, 0.95, 0, 0.8, true).line([[d[0] * 0.2, d[1] * 0.2], [d[0] * 0.56, d[1] * 0.56]], 0.4, 0.5, 0.5, 1);
    }
    for (let i = 0; i < 8; i++) { const [x, y] = polar((i / 8) * TAU + s, r * (0.26 + 0.12 * (i % 2))); q.line([[x * 0.2, y * 0.2], [x, y]], 0.5, 0.8, 0.5, 0.9).fill([[x - 0.8, y - 0.8], [x + 0.8, y - 0.8], [x + 0.8, y + 0.8], [x - 0.8, y + 0.8]], this.color, 1); }
    return this.add(q);
  }

  /** A few blades and pebbles where the drawing meets the map. */
  ground(w: number, t0 = 0) {
    for (let i = 0; i < 15; i++) { const x = (this.rnd() * 2 - 1) * w, h = 5 + this.rnd() * 9; this.stem([[x, 2], [x + (this.rnd() - 0.5) * 3, -h * 0.6], [x + (this.rnd() - 0.4) * 9, -h]], t0 + this.rnd() * 0.2, t0 + 0.3 + this.rnd() * 0.2, 0.9, 0.3, { alpha: 0.6, n: 6, z: 4 }); }
    return this;
  }
}
