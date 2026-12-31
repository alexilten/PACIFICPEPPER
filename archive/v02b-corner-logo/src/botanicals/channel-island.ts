import { Plant, Piece, INK, PAPER, at, curve, polar, clamp01, type P } from './pen';
import { clusterOf, grapeLeaf, tendrilOf } from './plants';

const TAU = Math.PI * 2, CHILE = '#a9382b', LIME = '#96a05c';

/** Pandalus platyceros: striped carapace, white spots on the first and fifth abdominal segments. */
function prawn(g: Plant, x: number, y: number, k: number, rot: number, dir: 1 | -1, t0: number, color: string) {
  const R = (px: number, py: number): P => { const X = px * k * dir, Y = py * k; return [X * Math.cos(rot) - Y * Math.sin(rot), X * Math.sin(rot) + Y * Math.cos(rot)]; };
  const m = (a: P[]) => a.map(([u, v]) => R(u, v)), q = new Piece({ at: [x, y], t0, t1: t0 + 0.42, twist: 0.35 * dir, swing: 0.045, z: 3 });
  const back = curve([[-46, -5], [-32, -14], [-10, -17], [10, -15], [26, -7], [37, 6], [40, 20]], 36), belly = curve([[-46, -5], [-36, 3], [-16, 4], [2, 3], [15, 7], [24, 14], [32, 23], [40, 20]], 36);
  const body = [...back, ...[...belly].reverse()];
  for (const [i, a] of [[0, 1.25], [1, 0.85], [2, 1.75], [3, 0.4]] as const) { const e = polar(a, 21), n = polar(a + 1.57, 4.6), f = curve([[36, 20], [36 + e[0] * 0.6 + n[0], 20 + e[1] * 0.6 + n[1]], [36 + e[0], 20 + e[1]], [36 + e[0] * 0.6 - n[0], 20 + e[1] * 0.6 - n[1]], [36, 20]], 16); q.fill(m(f), PAPER, 1).fill(m(f), color, 0.6 + i * 0.05).line(m(f), 0.8, 1, 0.1, 0.8, true); }
  for (let i = 0; i < 5; i++) q.line(m(curve([[-30 + i * 6, 3], [-35 + i * 6.5, 13], [-31 + i * 7, 22 - i]], 8)), 0.8, 0.95, 0.35, 0.9);
  for (let i = 0; i < 5; i++) { const [a, b] = belly[17 + i * 4]; q.fill(m([[a - 2.6, b - 1], [a - 1, b + 8], [a + 3.4, b + 6.5], [a + 3, b - 1]]), color, 0.45).line(m([[a - 2.6, b - 1], [a - 1, b + 8], [a + 3.4, b + 6.5], [a + 3, b - 1]]), 0.6, 0.9, 0.35, 0.9); }
  q.fill(m(body), PAPER, 1).fill(m(body), color, 0.88).fill(m([...belly, ...belly.map(([u, v], i): P => [u + (back[i][0] - u) * 0.3, v + (back[i][1] - v) * 0.3]).reverse()]), INK, 0.09).line(m(body), 1, 1, 0, 0.7, true);
  q.line(m([[-46, -5], [-52, -10], [-70, -17], [-44, -9]]), 0.9, 1, 0.1, 0.6); for (let i = 0; i < 4; i++) q.line(m([[-52 - i * 4, -10.6 - i * 1.6], [-53 - i * 4, -13.4 - i * 1.6]]), 0.7, 1, 0.4, 0.8);
  for (const i of [16, 20, 24, 28, 32]) q.line(m(curve([back[i], [(back[i][0] + belly[i][0]) / 2 + 2.4, (back[i][1] + belly[i][1]) / 2], belly[i]], 8)), 0.7, 0.9, 0.3, 0.85);
  for (const [a, b] of [[-30, -9.5], [-24, -7], [-18, -5]]) q.line(m([[a, b], [a + 13, b - 1.6]]), 1.3, 0.95, 0.4, 0.9, false, PAPER);
  for (const [a, b] of [[4, -10], [8, -2], [30, 6], [35, 13]]) { const s = Array.from({ length: 12 }, (_, i): P => { const e = polar((i / 12) * TAU, 2.1); return [a + e[0], b + e[1]]; }); q.fill(m(s), PAPER, 1).line(m(s), 0.5, 0.8, 0.4, 0.9, true); }
  const eye = Array.from({ length: 12 }, (_, i): P => { const e = polar((i / 12) * TAU, 2.6); return [-43 + e[0], -9.5 + e[1]]; }); q.fill(m(eye), INK, 1);
  g.add(q);
  // antennae: one sweeping forward, one folding all the way back
  const w = (pts: P[], d: number, z = 2.9) => g.stem(pts.map(([u, v]): P => { const e = R(u, v); return [x + e[0], y + e[1]]; }), t0 + 0.24 + d, t0 + 0.6 + d, 1, 0.35, { z, n: 34, color });
  w([[-47, -6], [-72, -4], [-92, 10], [-100, 30]], 0); w([[-46, -7], [-66, -24], [-34, -34], [10, -32], [54, -14]], 0.05);
}

/** Above the waterline, árbol chiles and a finger lime. Below it, prawns. */
export function channel(color: string) {
  const g = new Plant(color, 41);
  const V = g.stem([[-20, 0], [-28, -48], [-52, -98], [-46, -158], [-70, -206]], 0, 0.44, 3, 1), v1 = g.stem([at(V, 0.42).p, [-94, -110], [-124, -106]], 0.22, 0.48, 1.8, 0.8), v2 = g.stem([at(V, 0.62).p, [-22, -150], [-8, -178]], 0.3, 0.52, 1.6, 0.8), v3 = g.stem([at(V, 0.8).p, [-92, -184], [-116, -186]], 0.36, 0.56, 1.5, 0.7);
  const lf = (p: P, a: number, t: number, b = 0.35, l = 42) => g.leaf(p, a, l, l * 0.36, t, { bend: b, veins: 6 });
  lf(v1[v1.length - 1], -2.8, 0.48, -0.4); lf(at(v1, 0.5).p, -2.0, 0.45, -0.3); lf(v3[v3.length - 1], -2.6, 0.55, -0.4); lf(V[V.length - 1], -2.1, 0.55, -0.35); lf(V[V.length - 1], -1.2, 0.57); lf(v2[v2.length - 1], -0.9, 0.54); lf(at(V, 0.3).p, -2.7, 0.4, -0.5, 36); lf(at(V, 0.5).p, -0.5, 0.45, 0.5, 34);
  const arbol = (p: P, a: number, l: number, t: number, b: number) => g.tube(p, a, l, t, { prof: (u) => 4.6 * Math.min(1, 0.7 + u * 3) * (1 - u ** 3.2) ** 0.8 + 0.25, bend: b, calyx: 4.8, stalk: 12, z: 3, a: 0.94, color: CHILE, hatch: 3, bumps: 0.05 });
  arbol(at(v1, 0.45).p, 1.9, 60, 0.54, -0.45); arbol(at(v1, 0.8).p, 1.4, 62, 0.58, 0.4); arbol(v1[v1.length - 1], 2.1, 54, 0.62, -0.5); arbol(at(v3, 0.7).p, 1.75, 54, 0.62, 0.4); arbol(at(V, 0.7).p, 1.2, 58, 0.6, 0.35); arbol(at(v2, 0.7).p, 1.5, 52, 0.66, -0.35); arbol(at(V, 0.93).p, 0.95, 46, 0.68, 0.5);
  // finger lime: small leaves, thorns, long fruit
  const F = g.stem([[24, 0], [34, -44], [58, -92], [54, -148], [80, -196]], 0.05, 0.46, 3, 1, { hollow: false }), f1 = g.stem([at(F, 0.4).p, [92, -98], [128, -92]], 0.24, 0.5, 1.8, 0.8), f2 = g.stem([at(F, 0.7).p, [92, -164], [124, -166]], 0.34, 0.56, 1.6, 0.8), f3 = g.stem([at(F, 0.56).p, [34, -138], [24, -166]], 0.32, 0.54, 1.4, 0.7);
  for (const [s, n] of [[F, 9], [f1, 5], [f2, 5], [f3, 4]] as [P[], number][]) for (let i = 1; i <= n; i++) { const { p, a } = at(s, i / (n + 0.6)), d = i % 2 ? 1 : -1, e = polar(a - d * 1.2, 8); g.leaf(p, a + d * 0.95, 21, 11, 0.4 + i * 0.025, { bend: d * 0.25, veins: 3, ta: 0.46 }); g.stem([p, [p[0] + e[0], p[1] + e[1]]], 0.4 + i * 0.02, 0.5 + i * 0.02, 1, 0.2, { n: 2 }); }
  const lime = (p: P, a: number, l: number, t: number, col = LIME) => g.tube(p, a, l, t, { prof: (u) => 8.4 * Math.sin(Math.PI * (0.09 + 0.84 * u)) ** 0.45, bend: 0.14, calyx: 5, stalk: 7, z: 3, a: 0.8, color: col, hatch: 3, bumps: 0.03 });
  lime(at(f1, 0.5).p, 1.72, 58, 0.56); lime(at(f2, 0.55).p, 1.5, 56, 0.62, '#b27f6c'); lime(at(f3, 0.85).p, 1.75, 50, 0.62);
  // one fruit broken open, pearls spilling
  const o = f1[f1.length - 1]; lime(o, 1.38, 30, 0.6, LIME);
  const c = new Piece({ at: [o[0] + 7, o[1] + 40], t0: 0.68, t1: 0.94, twist: 0.2, z: 3.2, swing: 0.022 });
  for (let i = 0; i < 17; i++) { const [px, py] = polar(i * 2.4, Math.sqrt(i) * 3), s = Array.from({ length: 14 }, (_, j): P => { const e = polar((j / 14) * TAU, 2.7); return [px * 0.95 + e[0], py + e[1]]; }); c.fill(s, PAPER, 1).fill(s, i % 3 ? '#d3d79a' : color, 0.8).line(s, 0.55, 0.95, 0.1, 0.8, true); } g.add(c);
  prawn(g, -86, 92, 1.0, 0.1, 1, 0.42, color); prawn(g, 76, 108, 0.9, -0.12, -1, 0.5, color); prawn(g, 6, 136, 0.62, 0.05, 1, 0.58, color);
  // the same pearls, rising as bubbles
  g.live(6, (x, p, t) => { const k = clamp01((p - 0.7) / 0.25); if (!k) return; for (let i = 0; i < 13; i++) { const u = (t * (0.07 + (i % 4) * 0.012) + i * 0.137) % 1, X = 112 - (i % 5) * 13 - (i % 3) * 38 + Math.sin(u * 9 + i) * 5, Y = 150 - u * 140, r = 1.6 + (i % 3) * 0.8; x.globalAlpha = k * Math.min(1, u * 6, (1 - u) * 6); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = i % 2 ? '#dfe3b2' : PAPER; x.fill(); x.strokeStyle = INK; x.lineWidth = 0.6; x.stroke(); } });
  return g.done();
}

/** An old olive with a grapevine climbing it, dried anchos tied in its lower branches. */
export function smugglersCove(color: string) {
  const g = new Plant(color, 52).ground(120), ZIN = '#6a3a50';
  const T0 = g.stem([[-4, 4], [-18, -36], [4, -76], [-10, -116]], 0, 0.36, 25, 13, { hollow: true, n: 34 });
  for (const d of [-6, -1, 5]) g.stem([[-4 + d, 0], [-18 + d * 0.9, -38], [4 + d * 0.7, -78], [-10 + d * 0.5, -112]], 0.12, 0.42, 0.9, 0.4, { alpha: 0.65, n: 24, z: 0.2 });
  g.stem([[-14, 4], [-26, 8], [-42, 7]], 0.05, 0.25, 7, 1); g.stem([[8, 4], [22, 9], [40, 6]], 0.05, 0.25, 7, 1);
  const L = g.stem([T0[30], [-52, -142], [-100, -140], [-140, -120]], 0.2, 0.5, 8, 1.2, { hollow: true }), M = g.stem([T0[33], [-24, -160], [2, -194], [-10, -226]], 0.22, 0.52, 7, 1, { hollow: true }), R = g.stem([T0[28], [40, -128], [88, -148], [136, -132]], 0.2, 0.5, 8, 1.2, { hollow: true });
  const l2 = g.stem([at(L, 0.45).p, [-82, -178], [-104, -196]], 0.32, 0.56, 2.4, 0.8), r2 = g.stem([at(R, 0.4).p, [70, -176], [92, -200]], 0.32, 0.56, 2.4, 0.8);
  const twig = (s: P[], n: number, t: number, u0 = 0.2) => { for (let i = 0; i < n; i++) { const { p, a } = at(s, u0 + (i / n) * (1 - u0)), d = i % 2 ? 1 : -1; g.leaf(p, a + d * (0.75 + g.rnd() * 0.3), 29 + g.rnd() * 9, 8, t + i * 0.012, { bend: d * -0.25, veins: 0, tint: i % 3 ? '#8d957c' : '#b3b8a2', ta: 0.62 }); } g.leaf(s[s.length - 1], at(s, 1).a, 33, 8, t + 0.16, { bend: 0.15, veins: 0, ta: 0.6 }); };
  twig(L, 13, 0.42, 0.3); twig(R, 13, 0.42, 0.3); twig(M, 12, 0.44, 0.25); twig(l2, 8, 0.48); twig(r2, 8, 0.48);
  const ol = (p: P, t: number, r = 7) => { g.stem([p, [p[0] + 0.8, p[1] + 7]], t - 0.04, t + 0.05, 1.3, 1, { n: 3, z: 2 }); g.orb([p[0] + 0.8, p[1] + 5], r, t, { sx: 0.84, sy: 1.12, color: '#352b31', a: 0.94, z: 2.6, drop: r * 1.1 }); };
  ol(at(L, 0.62).p, 0.58); ol(at(L, 0.78).p, 0.62, 6.4); ol(at(L, 0.95).p, 0.66, 6.6); ol(at(R, 0.7).p, 0.6); ol(at(R, 0.9).p, 0.64, 6.4); ol(at(l2, 0.6).p, 0.64, 6); ol(at(l2, 0.9).p, 0.68, 6.4); ol(at(r2, 0.55).p, 0.64, 6.4); ol(at(r2, 0.88).p, 0.68, 6); ol(at(M, 0.72).p, 0.66, 6.4); ol(at(M, 0.9).p, 0.7, 6);
  // the vine: around the trunk, then out along the branches
  const w: P[] = []; for (let i = 0; i <= 11; i++) { const { p } = at(T0, Math.min(1, i / 10)); w.push([p[0] + Math.sin(i * 1.5 + 0.6) * (17 - i * 0.6), p[1]]); }
  const vine = g.stem([[34, 4], ...w.slice(1), [34, -150], [74, -112], [112, -96]], 0.18, 0.66, 3, 1, { n: 110, z: 1.2, color: '#5a4034' });
  const vl = g.stem([at(vine, 0.52).p, [-44, -92], [-88, -100], [-118, -84]], 0.4, 0.66, 2, 0.8, { z: 1.2, color: '#5a4034' });
  grapeLeaf(g, at(vine, 0.24).p, -2.7, 20, 0.44); grapeLeaf(g, at(vine, 0.4).p, 0.2, 21, 0.5); grapeLeaf(g, at(vine, 0.86).p, -1.0, 25, 0.62); grapeLeaf(g, vine[vine.length - 1], 0.1, 22, 0.66); grapeLeaf(g, at(vl, 0.5).p, -1.9, 23, 0.58); grapeLeaf(g, vl[vl.length - 1], 2.8, 21, 0.62);
  tendrilOf(g, at(vine, 0.93).p, 1, 0.8, 0.66); tendrilOf(g, at(vl, 0.75).p, -1, 0.8, 0.64);
  const bunch = (p: P, rows: number[], t: number) => clusterOf(g, p, rows, 4.9, t, { col: ZIN, a: 0.86, stalk: 10, sep: 1.72 });
  bunch(at(vine, 0.9).p, [4, 5, 5, 4, 3, 2, 1], 0.6); bunch(at(vl, 0.62).p, [3, 5, 5, 4, 3, 2, 1], 0.62); bunch(at(vl, 0.95).p, [3, 4, 3, 2, 1], 0.68);
  // anchos: broad shoulders, dried into folds
  const ancho = (p: P, a: number, l: number, t: number) => g.tube(p, a, l, t, { prof: (u) => 15 * Math.min(1, 0.66 + u * 2.2) * (1 - u ** 1.9) ** 0.8 * (1 + 0.07 * Math.sin(u * 17)) + 0.3, bend: 0.12, calyx: 8.5, stalk: 13, hatch: 6, rings: 9, z: 3.4, a: 0.93, color: '#54271f', bumps: 0.06 });
  ancho([-46, -52], 1.85, 54, 0.62); ancho([52, -58], 1.3, 56, 0.66); g.stem([T0[12], [-34, -52], [-46, -54]], 0.4, 0.6, 1.6, 1); g.stem([T0[13], [28, -56], [52, -60]], 0.4, 0.6, 1.6, 1);
  return g.done();
}

/** The cutting at the end of Trace the vine: a bare stick, then roots, then a new vine. */
export function cutting(color: string) {
  const g = new Plant(color, 61);
  g.stem([[0, 26], [1, 0], [-2, -34]], 0, 0.16, 6, 4.6, { hollow: true, n: 12 }); for (const y of [12, -8, -26]) g.stem([[-3.6, y], [0, y + 1.6], [3.6, y]], 0.08, 0.16, 1.2, 1.2, { n: 4, z: 0.3 });
  for (let i = 0; i < 11; i++) { const s = (i - 5) / 5, l = 34 + ((i * 7) % 5) * 7; g.stem([[s * 2.6, 24 - Math.abs(s) * 8], [s * 16 + Math.sin(i * 3) * 4, 32 + l * 0.32], [s * 34 + Math.sin(i * 2) * 7, 32 + l * (1.05 - Math.abs(s) * 0.45)]], 0.16 + (i % 4) * 0.02, 0.44 + (i % 4) * 0.03, 1.5, 0.35, { n: 14, z: 0.4 }); }
  const V = g.stem([[-2, -34], [-10, -68], [10, -108], [-6, -150], [16, -186]], 0.36, 0.8, 3, 1, { color: '#6b7355', n: 44 }), l = g.stem([at(V, 0.42).p, [-34, -104], [-72, -100]], 0.5, 0.8, 1.8, 0.8, { color: '#6b7355' }), r = g.stem([at(V, 0.62).p, [38, -136], [76, -126]], 0.56, 0.84, 1.8, 0.8, { color: '#6b7355' });
  grapeLeaf(g, at(V, 0.22).p, 0.1, 20, 0.5); grapeLeaf(g, at(V, 0.5).p, 0.3, 24, 0.58); grapeLeaf(g, l[l.length - 1], -2.8, 25, 0.68); grapeLeaf(g, at(l, 0.55).p, -1.8, 22, 0.64); grapeLeaf(g, r[r.length - 1], -0.2, 25, 0.72); grapeLeaf(g, at(r, 0.5).p, -1.2, 22, 0.68); grapeLeaf(g, at(V, 0.85).p, -2.4, 22, 0.7); grapeLeaf(g, V[V.length - 1], -1.1, 23, 0.74);
  tendrilOf(g, at(V, 0.72).p, -1, 0.8, 0.72); tendrilOf(g, at(r, 0.85).p, 1, 0.7, 0.76);
  clusterOf(g, at(l, 0.6).p, [3, 5, 5, 4, 3, 2, 1], 4.8, 0.72, { col: color, a: 0.88, stalk: 9, sep: 1.72 }); clusterOf(g, at(r, 0.6).p, [3, 4, 4, 3, 2, 1], 4.8, 0.76, { col: color, a: 0.88, stalk: 9, sep: 1.72 });
  return g.done();
}
