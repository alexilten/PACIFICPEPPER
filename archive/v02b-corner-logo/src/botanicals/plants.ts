import { Plant, Piece, INK, PAPER, at, curve, polar, clamp01, type P } from './pen';

const UP = -Math.PI / 2, TAU = Math.PI * 2;
const cone = (w: number, k = 0.8) => (u: number) => w * Math.min(1, 0.72 + u * 3) * (1 - u ** 1.7) ** k + 0.25;

/** Fresno chillies beside garlic in the ground, smoke moving between them, salt at their feet. */
export function jalama(color: string) {
  const g = new Plant(color, 5).ground(120);
  const main = g.stem([[34, 2], [38, -50], [30, -104], [40, -166], [34, -214]], 0, 0.42, 3.6, 1.1);
  const bl = g.stem([at(main, 0.36).p, [4, -106], [-18, -138]], 0.2, 0.46, 1.9, 0.9), br = g.stem([at(main, 0.44).p, [68, -122], [92, -152]], 0.22, 0.5, 1.9, 0.9);
  const b3 = g.stem([at(main, 0.7).p, [60, -178], [70, -200]], 0.34, 0.56, 1.5, 0.8), b4 = g.stem([at(main, 0.2).p, [66, -60], [86, -72]], 0.16, 0.4, 1.7, 0.8);
  g.leaf(at(bl, 0.5).p, -2.75, 52, 23, 0.4, { bend: -0.5 }).leaf(bl[bl.length - 1], -1.95, 54, 24, 0.46, { bend: -0.35 }).leaf(at(br, 0.55).p, 0.25, 50, 22, 0.42, { bend: 0.5 });
  g.leaf(br[br.length - 1], -0.75, 56, 25, 0.5, { bend: 0.4 }).leaf(main[main.length - 1], -1.9, 50, 22, 0.52, { bend: -0.3 }).leaf(main[main.length - 1], -1.15, 46, 20, 0.55, { bend: 0.4 });
  g.leaf(b3[b3.length - 1], -0.5, 44, 19, 0.55, { bend: 0.5 }).leaf(b4[b4.length - 1], -0.1, 42, 19, 0.4, { bend: 0.5 }).leaf(at(main, 0.56).p, -2.6, 40, 18, 0.45, { bend: -0.5, z: 0.5 });
  // Fresnos ripen upright first, then lean out with weight
  const f = (p: P, a: number, l: number, w: number, t: number, z = 3) => g.tube(p, a, l, t, { prof: cone(w), bend: 0.16, calyx: w * 0.92, stalk: 11, z, a: 0.86 });
  f(at(bl, 0.72).p, 1.95, 60, 10.5, 0.56); f(at(br, 0.7).p, 1.18, 64, 11, 0.6); f(at(main, 0.86).p, -2.15, 0.1 + 52, 9.5, 0.62, 2); f(b3[b3.length - 1], 1.35, 58, 10, 0.66); f(b4[b4.length - 1], 1.4, 50, 9.5, 0.58, 2.5);
  g.blossom([-20, -141], 8, 0.7, { a: 0.03 });
  // garlic: bulbs sit half in the soil, roots reach below
  const bulb = (x: number, y: number, r: number, t: number) => {
    g.stem([[x, y - r], [x - 3, y - r - 34], [x - 9, y - r - 78], [x - 2, y - r - 108 - r]], t, t + 0.34, 3, 1.1, { hollow: true, z: 1 });
    g.leaf([x - 3, y - r - 26], -2.3, 74, 8, t + 0.2, { bend: -0.85, veins: 0, peak: 0.2, z: 1 }).leaf([x - 2, y - r - 20], -0.95, 70, 8, t + 0.24, { bend: 0.95, veins: 0, peak: 0.2, z: 1 });
    for (let i = 0; i < 9; i++) { const k = (i - 4) / 4; g.stem([[x + k * r * 0.3, y + r * 0.72], [x + k * r * 0.8, y + r + 8], [x + k * r * 1.15 + Math.sin(i * 3) * 4, y + r + 15 + (i % 3) * 5]], t + 0.1, t + 0.42, 0.8, 0.3, { n: 8, z: 1 }); }
    const q = new Piece({ at: [x, y], t0: t, t1: t + 0.36, twist: 0, swing: 0.008, z: 3 });
    const half = (s: number): P[] => curve([[s * 1.8, -r * 1.55], [s * r * 0.3, -r * 1.0], [s * r * 0.98, -r * 0.28], [s * r * 0.92, r * 0.42], [s * r * 0.3, r * 0.8], [0, r * 0.76]], 22);
    const out = [...half(1), ...half(-1).reverse()];
    q.fill(out, PAPER, 1).fill(out, '#cfc9b8', 0.28).fill([...half(1), ...half(0.45).reverse()], INK, 0.07).line(out, 0.95, 1, 0, 0.7, true);
    for (const v of [-0.62, -0.24, 0.2, 0.58]) q.line(half(v), 0.6, 0.75, 0.3, 0.95);
    for (const v of [0.76, 0.88]) q.line(half(v).slice(5, 19), 0.42, 0.6, 0.5, 1);
    q.fill([...half(-0.62), ...half(-0.24).reverse()], color, 0.09); g.add(q);
  };
  bulb(-58, 4, 19, 0.12); bulb(-96, 8, 15, 0.2);
  // smoked salt: small cubic crystals
  for (const [x, y, s, t] of [[-18, 14, 6, 0.6], [-7, 18, 4, 0.66], [-28, 21, 4.4, 0.7], [4, 12, 3.2, 0.74], [-15, 25, 3, 0.78]] as const) {
    const q = new Piece({ at: [x, y], t0: t, t1: t + 0.2, twist: 0.6, swing: 0, z: 4 }), h = s * 0.5;
    q.fill([[-s, -h], [0, -s], [s, -h], [s, h], [0, s], [-s, h]], PAPER, 1).fill([[0, 0], [s, -h], [s, h], [0, s]], INK, 0.12)
      .line([[-s, -h], [0, -s], [s, -h], [s, h], [0, s], [-s, h]], 0.7, 1, 0, 0.8, true).line([[-s, -h], [0, 0], [s, -h]], 0.6, 0.9, 0.3, 1).line([[0, 0], [0, s]], 0.6, 0.9, 0.3, 1); g.add(q);
  }
  g.live(5, (c, p, t) => {
    const k = clamp01((p - 0.45) / 0.45); if (!k) return; c.lineCap = 'round'; c.strokeStyle = '#5f625b';
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      for (let j = 0; j <= 46; j++) { const u = (j / 46) * k, x = -22 + i * 5 + Math.sin(u * 6.2 - t * 0.55 + i * 0.5) * (6 + u * 21) + u * (i - 1) * 9, y = 2 - u * 226; if (j) c.lineTo(x, y); else c.moveTo(x, y); }
      c.globalAlpha = k * (0.72 - i * 0.11); c.lineWidth = 1.15 - i * 0.13; c.stroke();
    }
  });
  return g.done();
}

/** Giant kelp rising through the water, tomatillo lanterns and serranos on the bank. */
export function elCap(color: string) {
  const g = new Plant(color, 9).ground(70);
  const frond = (x: number, y: number, h: number, lean: number, t: number, z: number) => {
    const c = g.stem([[x, y], [x + lean * 0.2, y - h * 0.35], [x + lean * 0.75, y - h * 0.7], [x + lean, y - h]], t, t + 0.5, 2.2, 0.9, { sea: true, z, color: '#4d5a3c', n: 40 });
    const n = Math.round(h / 19);
    for (let i = 1; i <= n; i++) {
      const u = i / (n + 0.4), { p, a } = at(c, u), s = i % 2 ? 1 : -1, L = 62 * (1 - Math.abs(u - 0.45) * 0.75), ang = a + s * 0.72, q = new Piece({ at: p, t0: t + u * 0.42, t1: t + u * 0.42 + 0.26, twist: -s * 0.8, swing: 0.03, sea: true, z: z + 0.1 });
      const b = polar(ang, 6.5), fl = Array.from({ length: 18 }, (_, k): P => { const e = polar((k / 18) * TAU, 1), X = e[0] * 5.4, Y = e[1] * 3; return [b[0] + X * Math.cos(ang) - Y * Math.sin(ang), b[1] + X * Math.sin(ang) + Y * Math.cos(ang)]; });
      const mid: P[] = [], A: P[] = [], B: P[] = [];
      for (let k = 0; k <= 26; k++) { const v = k / 26, g2 = ang - s * v * 0.95, d = 11 + v * L, m: P = [Math.cos(ang) * d + (Math.cos(g2) - Math.cos(ang)) * v * L * 0.6, Math.sin(ang) * d + (Math.sin(g2) - Math.sin(ang)) * v * L * 0.6], w = 5.2 * Math.sin(Math.PI * v ** 0.5) + Math.sin(k * 1.25) * 0.42 * (v > 0.05 && v < 0.95 ? 1 : 0); mid.push(m); A.push([m[0] - Math.sin(g2) * w, m[1] + Math.cos(g2) * w]); B.push([m[0] + Math.sin(g2) * w, m[1] - Math.cos(g2) * w]); }
      const out = [...A, ...[...B].reverse()];
      q.fill(out, PAPER, 0.9).fill(out, color, 0.42, 0.7, 0.5).line(out, 0.8, 0.95, 0, 0.8, true).line(mid.slice(2, 23), 0.45, 0.6, 0.3, 1);
      q.line(mid.slice(4, 19).map(([X, Y]): P => [X - Math.sin(ang) * 2.4, Y + Math.cos(ang) * 2.4]), 0.35, 0.45, 0.4, 1);
      q.fill(fl, PAPER, 1).fill(fl, color, 0.72).line(fl, 0.75, 1, 0, 0.7, true); g.add(q);
    }
  };
  frond(-112, 122, 236, 14, 0.02, 1); frond(-62, 128, 212, -12, 0.08, 2); frond(-150, 116, 170, -16, 0.14, 0.5);
  for (const [hx, hy] of [[-112, 122], [-62, 128], [-150, 116]]) for (let i = 0; i < 9; i++) g.stem([[hx + (i - 4) * 0.8, hy - 5], [hx + (i - 4) * 3, hy + 3], [hx + (i - 4) * 4.6, hy + 7 + (i % 3) * 2]], 0, 0.3, 1.2, 0.5, { n: 6, sea: true, color: '#4d5a3c' });

  const main = g.stem([[20, 2], [16, -52], [34, -104], [26, -158], [44, -206]], 0.04, 0.46, 3.4, 1.1);
  const r1 = g.stem([at(main, 0.34).p, [62, -96], [104, -104], [130, -92]], 0.24, 0.52, 2, 0.9), r2 = g.stem([at(main, 0.62).p, [66, -150], [104, -168]], 0.32, 0.56, 1.8, 0.9), l1 = g.stem([at(main, 0.7).p, [6, -168], [-14, -186]], 0.36, 0.58, 1.6, 0.8);
  g.leaf(at(r1, 0.35).p, -1.35, 46, 24, 0.46, { bend: 0.35 }).leaf(at(r1, 0.78).p, -0.95, 44, 23, 0.52, { bend: 0.4 }).leaf(r1[r1.length - 1], 0.05, 44, 22, 0.56, { bend: 0.5 }).leaf(r2[r2.length - 1], -0.7, 50, 25, 0.56, { bend: 0.4 });
  g.leaf(main[main.length - 1], -1.1, 48, 23, 0.56, { bend: 0.4 }).leaf(main[main.length - 1], -2.2, 44, 21, 0.58, { bend: -0.4 }).leaf(l1[l1.length - 1], -2.5, 46, 23, 0.58, { bend: -0.4 }).leaf(at(main, 0.24).p, -2.7, 40, 20, 0.38, { bend: -0.5, z: 0.5 }).leaf(at(r2, 0.4).p, -1.5, 36, 18, 0.5, { bend: 0.3 });
  // husks: paper lanterns, one opened on the fruit
  const husk = (p: P, r: number, t: number, open: boolean) => {
    const q = new Piece({ at: p, t0: t, t1: t + 0.36, twist: 0.3, swing: 0.04, z: 3 }), d = 12;
    const rib = (v: number): P[] => curve([[0, d], [v * r * 0.62, d + 3], [v * r, d + r * 0.95], [v * r * 0.72, d + r * 1.62], [v * r * (open ? 0.62 : 0.1), d + r * (open ? 1.98 : 2.2)]], 20);
    q.line([[0, 0], [1.4, 6], [0, d]], 2, 1, 0, 0.4);
    if (open) { const f = Array.from({ length: 36 }, (_, i): P => { const e = polar((i / 36) * TAU, r * 0.72); return [e[0], e[1] + d + r * 1.28]; }); q.fill(f, PAPER, 1).fill(f, color, 0.95).fill(f.map(([x, y]): P => [x * 0.35 - r * 0.22, (y - d - r * 1.28) * 0.3 + d + r * 1.18]), '#fff', 0.45).line(f, 0.95, 1, 0, 0.7, true);
      for (const s of [-1, 1]) { const e = [...rib(s), ...curve([[s * r * 0.62, d + r * 1.98], [s * r * 0.3, d + r * 1.25], [s * r * 0.12, d + r * 0.62], [0, d]], 16)]; q.fill(e, PAPER, 0.96).fill(e, color, 0.2).line(e, 0.85, 1, 0, 0.8, true); for (const v of [0.8, 0.56]) q.line(rib(s * v).slice(0, 13 + v * 6), 0.45, 0.7, 0.4, 1); }
      const m = [...rib(0.42).slice(0, 9), ...rib(-0.42).slice(0, 9).reverse()]; q.fill(m, PAPER, 0.95).fill(m, color, 0.16).line(m, 0.6, 0.8, 0.2, 0.9, true);
    } else { const e = [...rib(1), ...rib(-1).reverse()]; q.fill(e, PAPER, 1).fill(e, color, 0.3).fill([...rib(1), ...rib(0.5).reverse()], INK, 0.07).line(e, 0.9, 1, 0, 0.75, true); for (const v of [-0.7, -0.35, 0.04, 0.42, 0.74]) q.line(rib(v), 0.55, 0.75, 0.3, 0.95);
      for (let i = 0; i < 14; i++) { const a = rib(-0.7 + (i % 5) * 0.36)[4 + (i * 5) % 12], b = rib(-0.4 + (i % 5) * 0.36)[6 + (i * 5) % 12]; q.line([a, b], 0.35, 0.5, 0.6, 1); } }
    g.add(q);
  };
  husk(at(r1, 0.52).p, 17, 0.56, true); husk(at(r1, 0.96).p, 14.5, 0.62, false); husk(at(r2, 0.86).p, 14, 0.64, false);
  const s = (p: P, a: number, l: number, t: number) => g.tube(p, a, l, t, { prof: (u) => 6.2 * Math.min(1, 0.75 + u * 3) * (1 - u ** 5) ** 0.7 + 0.2, bend: 0.22, calyx: 6, stalk: 9, z: 2.6, a: 0.92 });
  s(at(main, 0.42).p, 2.0, 50, 0.54); s(at(main, 0.52).p, 1.35, 54, 0.6); s(at(l1, 0.6).p, 1.9, 48, 0.62); s(at(r2, 0.42).p, 1.6, 44, 0.66);
  return g.done();
}

/** Carrots below the line of the ground, a pineapple on it, habaneros above. */
export function carpinteria(color: string) {
  const g = new Plant(color, 13).ground(130);
  const carrot = (x: number, len: number, w: number, a: number, t: number) => {
    g.tube([x, 2], Math.PI / 2 + a, len, t, { prof: (u) => w * Math.min(1, 0.7 + u * 6) * (1 - u) ** 0.62 * (1 + 0.04 * Math.sin(u * 40)) + 0.3, bend: -a * 1.2, z: 2, a: 0.88, rings: 15, dur: 0.4, gloss: true });
    for (let i = 0; i < 8; i++) { const u = 0.25 + i * 0.09, s = i % 2 ? 1 : -1, y = 2 + len * u, X = x - Math.sin(a) * len * u * 0.8; g.stem([[X + s * w * (1 - u) ** 0.7, y], [X + s * (w + 6), y + 3], [X + s * (w + 12 + (i % 3) * 3), y + 7]], t + 0.26, t + 0.5, 0.6, 0.25, { n: 6, alpha: 0.75 }); }
    for (let k = -2; k <= 2; k++) {
      const h = 74 - Math.abs(k) * 9 + g.rnd() * 10, c = g.stem([[x + k * 1.6, 2], [x + k * 7, -h * 0.5], [x + k * 17 + 3, -h]], t + 0.1, t + 0.44, 1.5, 0.5, { n: 18, z: 1 });
      for (let j = 3; j < 17; j++) { const s = j % 2 ? 1 : -1, [px, py] = c[j], l = 13 * Math.sin((j / 18) * Math.PI) + 2, d = at(c, j / 18).a + s * 0.85, e = polar(d, l); g.stem([[px, py], [px + e[0] * 0.5, py + e[1] * 0.5], [px + e[0], py + e[1]]], t + 0.24 + j * 0.012, t + 0.42 + j * 0.012, 0.75, 0.35, { n: 5, z: 1, color: '#5d6a4a' }); for (const m of [0.45, 0.72, 0.98]) for (const q of [-1, 1]) { const f = polar(d + q * 0.7, l * 0.36); g.stem([[px + e[0] * m, py + e[1] * m], [px + e[0] * m + f[0], py + e[1] * m + f[1]]], t + 0.34 + j * 0.01, t + 0.5 + j * 0.01, 0.55, 0.25, { n: 2, z: 1, color: '#5d6a4a' }); } }
    }
  };
  carrot(-104, 104, 11, 0.1, 0.04); carrot(-68, 122, 12.5, -0.05, 0.1); carrot(-136, 80, 9, 0.16, 0.18);
  // pineapple
  const X = -2, H = 84, W = 32, body = (v: number, u: number): P => { const w = W * Math.sin(Math.PI * (0.13 + 0.74 * u)) ** 0.5; return [v * w, -8 - H * u]; };
  for (let i = 0; i < 9; i++) { const k = (i - 4) / 4; g.leaf([X + k * 9, 0], UP + k * 1.28, 66 + Math.abs(k) * 26, 9, 0.1 + Math.abs(k) * 0.08, { bend: k * 0.75, veins: 0, z: 1.2 + (1 - Math.abs(k)) * 0.1, peak: 0.25 }); }
  const q = new Piece({ at: [X, 0], t0: 0.3, t1: 0.7, twist: 0, swing: 0.006, z: 2.4 });
  const side = (v: number) => Array.from({ length: 21 }, (_, i) => body(v, i / 20)), out = [...side(1), ...side(-1).reverse()];
  q.fill(out, PAPER, 1).fill(out, color, 0.62, 1, 0.6).fill([...side(1), ...side(0.35).reverse()], INK, 0.09).line(out, 1, 1, 0, 0.6, true);
  const sph = (a: number, u: number): P => { const [, y] = body(0, u), w = body(1, u)[0]; return [Math.sin(a) * w, y + Math.cos(a) * 3.2]; };
  for (let i = -9; i <= 9; i++) for (const s of [1, -1]) { const l: P[] = []; for (let j = 0; j <= 20; j++) { const u = j / 20, a = i * 0.36 + s * u * 1.9; if (Math.abs(a) < 1.5) l.push(sph(a, u)); else if (l.length > 1) break; } if (l.length > 2) q.line(l, 0.6, 0.8, 0.25, 0.95); }
  for (let r = 0; r < 11; r++) for (let i = -4; i <= 4; i++) { const a = i * 0.36 + (r % 2 ? 0.18 : 0), u = (r + 0.5) * 0.0947; if (Math.abs(a) > 1.35 || u > 0.97) continue; const [x, y] = sph(a, u), k = Math.cos(a); q.line([[x - 1.8 * k, y + 0.8], [x, y - 1.4], [x + 1.8 * k, y + 0.8]], 0.55, 0.85, 0.6, 1); }
  g.add(q);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 7 - r; i++) { const k = 7 - r > 1 ? (i / (6 - r)) * 2 - 1 : 0; g.leaf([X + k * 9, -88 - r * 3], UP + k * (1.12 - r * 0.2), 40 + r * 11, 9 - r * 0.8, 0.5 + r * 0.05 + Math.abs(k) * 0.05, { bend: k * (0.95 - r * 0.18), veins: 0, z: 2.6 + r * 0.05 + (1 - Math.abs(k)) * 0.03, peak: 0.24, ta: 0.42 }); }
  // habanero
  const main = g.stem([[84, 2], [80, -46], [92, -98], [84, -150], [96, -192]], 0.08, 0.46, 3.4, 1);
  const a1 = g.stem([at(main, 0.4).p, [112, -100], [138, -118]], 0.26, 0.5, 1.9, 0.9), a2 = g.stem([at(main, 0.58).p, [62, -132], [48, -150]], 0.32, 0.54, 1.7, 0.9), a3 = g.stem([at(main, 0.78).p, [112, -168], [128, -182]], 0.38, 0.58, 1.5, 0.8);
  g.leaf(a1[a1.length - 1], -0.45, 48, 25, 0.5, { bend: 0.5 }).leaf(at(a1, 0.5).p, -1.35, 40, 21, 0.48, { bend: 0.3 }).leaf(a2[a2.length - 1], -2.2, 46, 24, 0.54, { bend: -0.4 }).leaf(main[main.length - 1], -1.85, 46, 23, 0.56, { bend: -0.35 }).leaf(main[main.length - 1], -1.0, 44, 22, 0.58, { bend: 0.4 }).leaf(a3[a3.length - 1], -0.4, 42, 21, 0.58, { bend: 0.5 }).leaf(at(main, 0.24).p, -0.4, 38, 20, 0.4, { bend: 0.6, z: 0.5 });
  const hab = (p: P, r: number, t: number, a: number) => g.tube(p, a, r * 2.3, t, { prof: (u) => r * (u < 0.3 ? 0.62 + 0.38 * Math.sin((u / 0.3) * 1.571) : 1 - 0.98 * ((u - 0.3) / 0.7) ** 1.55) * (1 + 0.05 * Math.sin(u * 13)) + 0.3, bend: 0.12, calyx: r * 0.66, stalk: 13, hatch: 4, z: 3, a: 0.95, bumps: 0.035 });
  hab(at(a1, 0.75).p, 15.5, 0.58, 1.5); hab(at(a2, 0.7).p, 14, 0.62, 1.75); hab(at(main, 0.68).p, 14.5, 0.66, 1.25); hab(at(a3, 0.8).p, 13, 0.68, 1.45);
  g.blossom([98, -196], 8, 0.74, { petals: 5, a: 0.04 });
  return g.done();
}

/** Peach and lemon branches crossing in blossom, banana peppers beneath, two bees at work. */
export function ojai(color: string) {
  const g = new Plant(color, 21).ground(110);
  const A = g.stem([[-30, 2], [-38, -54], [-22, -112], [-46, -170], [-34, -222]], 0, 0.44, 5.2, 1.2, { hollow: true }), B = g.stem([[26, 2], [34, -50], [14, -104], [42, -160], [36, -210]], 0.04, 0.46, 5, 1.2, { hollow: true });
  const a1 = g.stem([at(A, 0.42).p, [-66, -126], [-108, -138]], 0.24, 0.5, 2.4, 0.9), a2 = g.stem([at(A, 0.7).p, [-78, -196], [-104, -204]], 0.34, 0.56, 2, 0.9);
  const b1 = g.stem([at(B, 0.4).p, [66, -112], [108, -130]], 0.26, 0.52, 2.4, 0.9), b2 = g.stem([at(B, 0.72).p, [76, -186], [104, -190]], 0.36, 0.58, 2, 0.9), c1 = g.stem([at(B, 0.6).p, [2, -166], [-2, -206]], 0.34, 0.56, 1.8, 0.8);
  // peach leaves: long and narrow. lemon leaves: broad ovals
  const pl = (p: P, a: number, t: number, b = 0.4) => g.leaf(p, a, 58, 14, t, { bend: b, serrate: 0.09, veins: 7 }), ll = (p: P, a: number, t: number, b = 0.3) => g.leaf(p, a, 42, 22, t, { bend: b, veins: 5, ta: 0.48 });
  pl(a1[a1.length - 1], -3.0, 0.5, -0.4); pl(a1[a1.length - 1], -2.3, 0.52, -0.3); pl(at(a1, 0.5).p, -2.0, 0.48, -0.3); pl(a2[a2.length - 1], -2.9, 0.56, -0.5); pl(a2[a2.length - 1], -2.1, 0.58, -0.3); pl(A[A.length - 1], -2.0, 0.56, -0.35); pl(A[A.length - 1], -1.35, 0.58, 0.3); pl(at(A, 0.3).p, -2.8, 0.4, -0.6);
  ll(b1[b1.length - 1], -0.2, 0.52, 0.45); ll(b1[b1.length - 1], -0.95, 0.54); ll(at(b1, 0.5).p, -1.3, 0.5); ll(b2[b2.length - 1], 0.0, 0.58, 0.4); ll(b2[b2.length - 1], -0.9, 0.6); ll(B[B.length - 1], -1.05, 0.58); ll(B[B.length - 1], -1.9, 0.6, -0.3); ll(at(B, 0.28).p, -0.35, 0.42, 0.5); ll(c1[c1.length - 1], -1.7, 0.6, -0.2);
  g.orb(at(a1, 0.62).p, 21, 0.56, { seam: true, sy: 0.98, a: 0.72, blush: '#c9673e', z: 3, drop: 25 }).orb(at(a2, 0.6).p, 18, 0.62, { seam: true, a: 0.72, blush: '#c9673e', z: 3, drop: 22 });
  g.orb(at(b1, 0.66).p, 15, 0.58, { sx: 1.22, tip: 0.3, rot: 1.3, pores: 26, a: 0.98, z: 3, drop: 24 }).orb(at(b2, 0.62).p, 14, 0.64, { sx: 1.22, tip: 0.3, rot: 1.75, pores: 24, a: 0.98, z: 3, drop: 23 }).orb(at(c1, 0.55).p, 12.5, 0.68, { sx: 1.22, tip: 0.3, rot: 1.5, pores: 18, a: 0.98, z: 2.8, drop: 20 });
  // stalks for the fruit
  for (const [p, d] of [[at(a1, 0.62).p, 5], [at(a2, 0.6).p, 5], [at(b1, 0.66).p, 7], [at(b2, 0.62).p, 7], [at(c1, 0.55).p, 6]] as [P, number][]) g.stem([p, [p[0] + 0.6, p[1] + d]], 0.54, 0.62, 1.8, 1.4, { n: 3, z: 2.9 });
  const pep = g.stem([[-2, 2], [-4, -36], [2, -72]], 0.1, 0.4, 2.4, 1);
  g.leaf(pep[pep.length - 1], -1.9, 34, 17, 0.44, { bend: -0.4 }).leaf(pep[pep.length - 1], -1.0, 34, 17, 0.46, { bend: 0.4 });
  const ban = (p: P, a: number, l: number, t: number) => g.tube(p, a, l, t, { prof: (u) => 7.6 * Math.min(1, 0.76 + u * 2) * (1 - u ** 2.6) ** 0.75 + 0.3, bend: -0.45 * Math.sign(Math.cos(a) || 1), calyx: 7, stalk: 9, z: 3.2, a: 0.8, color: '#e4c65c' });
  ban(at(pep, 0.86).p, 2.15, 62, 0.56); ban(at(pep, 0.94).p, 0.95, 64, 0.6);
  for (const [p, r, t] of [[at(A, 0.86).p, 10, 0.66], [at(a1, 0.3).p, 9, 0.7], [at(B, 0.86).p, 10, 0.68], [at(b1, 0.28).p, 9, 0.72], [c1[c1.length - 1], 9, 0.74]] as [P, number, number][]) g.blossom(p, r, t, { a: 0.07, z: 4 });
  g.live(6, (c, p, t) => {
    const k = clamp01((p - 0.75) / 0.2); if (!k) return;
    for (let i = 0; i < 2; i++) {
      const u = t * (0.42 + i * 0.09) + i * 3.3, x = Math.sin(u) * (72 - i * 16) + Math.sin(u * 2.7) * 9, y = -150 + i * 26 + Math.sin(u * 1.9 + i) * 34 + Math.sin(t * 5) * 1.2, dir = Math.cos(u) > 0 ? 1 : -1;
      c.save(); c.translate(x, y); c.scale(dir, 1); c.rotate(-0.2); c.globalAlpha = k; c.lineWidth = 0.7; c.strokeStyle = INK;
      c.fillStyle = '#ffffff'; c.globalAlpha = k * 0.85; const f = Math.sin(t * 46) * 0.35;
      for (const s of [-0.5, 0.15]) { c.beginPath(); c.ellipse(-1 + s * 4, -4.6, 1.8, 4, s + f * 0.4, 0, TAU); c.fill(); c.stroke(); }
      c.globalAlpha = k; c.beginPath(); c.ellipse(-1.6, 0, 4.4, 2.7, 0, 0, TAU); c.fillStyle = color; c.fill(); c.stroke();
      for (const s of [-3.6, -1.7, 0.2]) { c.beginPath(); c.moveTo(s, -2.3); c.lineTo(s, 2.3); c.lineWidth = 1; c.stroke(); }
      c.beginPath(); c.arc(3.6, -0.2, 1.7, 0, TAU); c.fillStyle = INK; c.fill(); c.restore();
    }
  });
  return g.done();
}

// Pieces shared by every vine in the collection
export const grapeLeaf = (g: Plant, p: P, a: number, r: number, t: number) => {
    const q = new Piece({ at: p, t0: t, t1: t + 0.28, twist: 0.7, swing: 0.035, z: 1.5 }), out: P[] = [], lob = [-2.2, -1.12, 0, 1.12, 2.2], len = [0.66, 0.9, 1.06, 0.9, 0.66], c = polar(a, r * 0.42);
    for (let i = 0; i <= 80; i++) { const g2 = -2.75 + (i / 80) * 5.5; let m = 0.5; lob.forEach((l, k) => { m = Math.max(m, len[k] * Math.exp(-(((g2 - l) / 0.42) ** 2) * 0.8)); }); const e = polar(a + g2, r * m * (1 + 0.06 * (i % 4 < 2 ? 1 : -1))); out.push([c[0] + e[0], c[1] + e[1]]); }
    out.push([c[0] * 0.86, c[1] * 0.86]);
    q.fill(out, PAPER, 0.97).fill(out, '#8a9279', 0.3).fill([c, ...out.slice(42)], INK, 0.05).line([[0, 0], c], 1.1, 1, 0, 0.4).line(out, 0.8, 1, 0.05, 0.85, true);
    lob.forEach((l, k) => { const e = polar(a + l, r * len[k] * 0.86); q.line([c, [c[0] + e[0], c[1] + e[1]]], 0.6, 0.8, 0.35, 0.95); for (const u of [0.4, 0.62]) for (const s of [-1, 1]) { const f = polar(a + l + s * 0.65, r * 0.2); q.line([[c[0] + e[0] * u, c[1] + e[1] * u], [c[0] + e[0] * u + f[0], c[1] + e[1] * u + f[1]]], 0.4, 0.55, 0.6, 1); } }); g.add(q);
  };
export const tendrilOf = (g: Plant, p: P, dir: number, s: number, t: number) => { const c: P[] = []; for (let i = 0; i <= 34; i++) { const u = i / 34, a = u * 12.5 * dir, r = 9 * s * (1 - u) ** 1.1; c.push([p[0] + dir * u * 22 * s + dir * 9 * s * Math.min(1, u * 5) - Math.cos(a) * r * dir * Math.min(1, u * 5), p[1] - 10 * s * Math.min(1, u * 5) + Math.sin(a) * r * dir + u * 4]); } g.stem(c, t, t + 0.3, 1.2, 0.5, { n: 80, z: 1.6 }); };
export const clusterOf = (g: Plant, p: P, rows: number[], r: number, t: number, o: { col: string; a: number; stalk: number; sep: number; hairs?: boolean; z?: number }) => {
    const q = new Piece({ at: p, t0: t, t1: t + 0.36, twist: 0.25, swing: 0.03, z: o.z ?? 3 }); q.line([[0, 0], [1, o.stalk * 0.5], [0, o.stalk]], 1.6, 1, 0, 0.3);
    if (o.hairs) for (let i = 0; i < 5; i++) { const e = polar(-0.2 + (i / 4) * (Math.PI + 0.4), 9); q.fill([[-1.6, o.stalk], [e[0], o.stalk - 1 - e[1] * 0.25], [1.6, o.stalk + 1]], '#8a9279', 0.9).line([[0, o.stalk], [e[0], o.stalk - 1 - e[1] * 0.25]], 0.9, 1, 0, 0.6); }
    let y = o.stalk + r; rows.forEach((n, j) => { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * r * o.sep + Math.sin(j * 5 + i * 2) * 0.7, c = Array.from({ length: 18 }, (_, k): P => { const e = polar((k / 18) * TAU, r); return [x + e[0], y + e[1]]; }); q.fill(c, PAPER, 1).fill(c, o.col, o.a).fill(c.map(([X, Y]): P => [x + (X - x) * 0.7 + r * 0.24, y + (Y - y) * 0.7 + r * 0.26]), INK, 0.14).fill(c.map(([X, Y]): P => [x + (X - x) * 0.26 - r * 0.32, y + (Y - y) * 0.26 - r * 0.34]), '#fff', 0.7).line(c, 0.75, 1, 0.1 + j * 0.05, 0.6 + j * 0.05, true); } y += r * 1.45; }); g.add(q);
  };

/** Bramble and grapevine woven sideways across the hills, a scorpion pepper at the centre. */
export function losOlivos(color: string) {
  const g = new Plant(color, 33).ground(90);
  const V = g.stem([[-8, 3], [-40, -48], [-96, -66], [-142, -28], [-168, 26]], 0, 0.5, 3.4, 1, { n: 44 }), R = g.stem([[8, 3], [44, -54], [100, -78], [146, -44], [170, 14]], 0.03, 0.52, 3.6, 1, { n: 44, hollow: true });
  const V2 = g.stem([at(V, 0.3).p, [-52, -92], [-24, -112], [22, -104]], 0.22, 0.54, 2, 0.8), R2 = g.stem([at(R, 0.3).p, [40, -96], [8, -118], [-36, -110]], 0.24, 0.56, 1.8, 0.8);
  for (let i = 2; i < 42; i += 3) { const { p, a } = at(V, i / 44), s = i % 2 ? 1 : -1, e = polar(a + s * 1.9, 4.2); g.stem([p, [p[0] + e[0], p[1] + e[1]]], 0.1 + i * 0.01, 0.2 + i * 0.01, 1.3, 0.2, { n: 2 }); }
  const tri = (p: P, a: number, t: number, k = 1) => { g.stem([p, [p[0] + Math.cos(a) * 9 * k, p[1] + Math.sin(a) * 9 * k]], t - 0.05, t + 0.05, 1.1, 0.7, { n: 3 }); const q: P = [p[0] + Math.cos(a) * 9 * k, p[1] + Math.sin(a) * 9 * k]; for (const [d, l] of [[-1.05, 26], [1.05, 26], [0, 33]]) g.leaf(q, a + d, l * k, l * 0.62 * k, t + Math.abs(d) * 0.03, { bend: d * 0.15, serrate: 0.13, veins: 5, z: 1.4 }); };
  tri(at(V, 0.36).p, -2.0, 0.42); tri(at(V, 0.56).p, -1.9, 0.48); tri(at(V, 0.74).p, -2.9, 0.54, 0.95); tri(V[V.length - 1], 1.9, 0.6, 0.85); tri(at(V, 0.2).p, 2.6, 0.38, 0.9); tri(V2[V2.length - 1], -0.5, 0.58, 0.8); tri(at(V2, 0.4).p, -1.9, 0.52, 0.85);
  // grape leaf: five lobes from one point
  grapeLeaf(g, at(R, 0.38).p, -1.3, 27, 0.44); grapeLeaf(g, at(R, 0.62).p, -0.9, 28, 0.5); grapeLeaf(g, at(R, 0.84).p, -0.1, 24, 0.56); grapeLeaf(g, at(R, 0.2).p, 0.5, 20, 0.38); grapeLeaf(g, at(R2, 0.62).p, -1.5, 21, 0.56);
  tendrilOf(g, at(R, 0.5).p, 1, 1, 0.48); tendrilOf(g, at(R, 0.74).p, 1, 0.8, 0.56); tendrilOf(g, at(R2, 0.98).p, -1, 0.9, 0.6); tendrilOf(g, R[R.length - 1], 1, 0.7, 0.62);
  // berries are gathered drupelets
  const berry = (p: P, t: number, k = 1) => clusterOf(g, p, [3, 4, 5, 4, 3, 2], 4.2 * k, t, { col: color, a: 0.95, stalk: 10, sep: 1.62, hairs: true });
  berry(at(V, 0.46).p, 0.56, 1.1); berry(at(V, 0.64).p, 0.6); berry(at(V, 0.86).p, 0.66, 0.92); berry(at(V2, 0.7).p, 0.64, 0.86); berry(at(V, 0.28).p, 0.62, 0.85);
  clusterOf(g, at(R, 0.56).p, [4, 5, 5, 4, 4, 3, 2, 1], 5, 0.58, { col: '#9b6f85', a: 0.62, stalk: 11, sep: 1.72 }); clusterOf(g, at(R, 0.8).p, [3, 4, 4, 3, 2, 1], 4.7, 0.64, { col: '#9b6f85', a: 0.62, stalk: 10, sep: 1.72 });
  g.blossom(at(V, 0.52).p, 10, 0.72, { a: 0.05, z: 3.5 }); g.blossom([-38, -113], 9, 0.74, { a: 0.05, z: 3.5 });
  // the scorpion: blistered shoulders, a stinger of a tail
  const S = g.stem([[0, 3], [3, -30], [-2, -62], [6, -84]], 0.12, 0.44, 2.6, 1);
  g.leaf(S[S.length - 1], -2.1, 38, 19, 0.48, { bend: -0.4, z: 2 }).leaf(S[S.length - 1], -0.95, 38, 19, 0.5, { bend: 0.4, z: 2 });
  const prof = (r: number) => (u: number) => r * (u < 0.24 ? 0.66 + 0.34 * Math.sin((u / 0.24) * 1.571) : u < 0.66 ? 1 - 0.72 * ((u - 0.24) / 0.42) ** 1.5 : 0.28 * (1 - (u - 0.66) / 0.34) ** 0.8) + 0.25;
  g.tube(at(S, 0.9).p, 1.75, 62, 0.6, { prof: prof(16), bend: -0.55, calyx: 10.5, stalk: 12, bumps: 0.1, hatch: 5, z: 4, a: 0.92, color: '#b03a30' }); g.tube(at(S, 0.72).p, 0.95, 46, 0.68, { prof: prof(11.5), bend: 0.5, calyx: 8, stalk: 11, bumps: 0.1, z: 3.8, a: 0.92, color: '#b03a30' });
  return g.done();
}
