import { ink as INK, paper as PAPER, tone as T } from './palette';
import { school, sprites, type C } from './sprites';

/**
 * What wakes up around a location when it is chosen. `under` is the landscape itself, flat ink inside
 * the paper disc (radius 172, origin at the marker); `around` are figures standing at its rim;
 * `strip` is the small moving illustration that heads the Field Notes.
 */
type Figure = [name: string, x: number, y: number, scale: number, flip?: boolean];
export interface Scene { under: (c: C, g: number, t: number, color: string) => void; around: Figure[]; strip: (c: C, w: number, h: number, t: number, color: string) => void }

export const RIM = 172;
/** The hand in every ring: a circle that is never quite one. Shared by the rings and the disc. */
export const wobble = (q: number, zone: number, ring: number) => 1 + 0.012 * Math.sin(q * 3 + zone * 2 + ring) + 0.008 * Math.sin(q * 5 - zone);
const TAU = Math.PI * 2, clamp = (v: number) => Math.max(0, Math.min(1, v)), ease = (v: number) => 1 - (1 - clamp(v)) ** 3;
type Pt = [number, number];
const poly = (c: C, p: Pt[], close = false) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (close) c.closePath(); };
/** A pen line that draws itself: g runs 0 to 1. */
const pen = (c: C, p: Pt[], w: number, col: string, a = 1, g = 1) => { const n = Math.max(0, Math.min(p.length, Math.ceil(p.length * g))); if (n < 2) return; c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; poly(c, p.slice(0, n)); c.stroke(); };
const span = (n: number, f: (u: number) => Pt): Pt[] => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const block = (c: C, p: Pt[], col: string, a = 1) => { c.globalAlpha = a; c.fillStyle = col; poly(c, p, true); c.fill(); };
const put = (c: C, name: string, x: number, y: number, s: number, t: number, flip = false, a = 1) => { c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(flip ? -s : s, s); c.lineCap = c.lineJoin = 'round'; sprites[name](c, t); c.restore(); };
const swell = (x: number, y: number, t: number, k = 3) => y + Math.sin(x * 0.045 + t * 0.9) * k + Math.sin(x * 0.021 - t * 0.5) * k * 0.6;
const water = (c: C, w: number, y: number, h: number, t: number, col = T.sea) => { block(c, [[0, h], ...span(40, (u) => [u * w, swell(u * w, y, t, 1.6)]), [w, h]], col); pen(c, span(40, (u) => [u * w, swell(u * w, y, t, 1.6)]), 1.3, INK); for (const k of [9, 17]) pen(c, span(30, (u) => [w * (0.08 + u * 0.8), swell(u * w + k * 9, y + k, t, 1.2)]), 1.1, PAPER, 0.8); };
const loop = (t: number, dur: number) => (t % dur) / dur;

export const scenes: Record<string, Scene> = {
  // the ranch road coming down to the last beach
  jalama: {
    under(c, g, t) {
      block(c, [[-180, 60], ...span(20, (u): Pt => [-180 + u * 70, swell(-180 + u * 70, 60 + u * u * 112, t, 2)]), [-110, 180], [-180, 180]], T.sea, 0.8 * g);
      const road = span(44, (u): Pt => [178 - u * 268, 118 + Math.sin(u * 8.2) * 21 * (1 - u * 0.5) + u * 20]);
      block(c, [[178, 118], ...span(20, (u): Pt => [178 - u * 288, 100 + Math.sin(u * 4 + 1) * 9 + u * 18]), [-110, 180], [180, 180]], '#E9D3A6', 0.55 * g);
      pen(c, road, 11, T.road, 1, g); pen(c, road.map(([x, y]): Pt => [x, y]), 1.2, PAPER, 0.9, g);
      put(c, 'grill', -72, 128, 1, t, false, clamp(g * 2 - 0.7));
      for (let i = 0; i < 26; i++) { const x = 170 - ((i * 53) % 262), y = 92 + ((i * 37) % 74), s = Math.sin(t * 1.5 + x * 0.05) * 3 + 4; if (Math.hypot(x, y) > 168) continue; c.globalAlpha = 0.65 * g; c.strokeStyle = '#A98B4F'; c.lineWidth = 1; c.beginPath(); for (const d of [-3, 0, 3]) { c.moveTo(x + d, y); c.quadraticCurveTo(x + d, y - 5, x + d + s, y - 9); } c.stroke(); }
      if (g > 0.6) { const u = 0.04 + loop(t, 17) * 0.8, [x, y] = road[Math.floor(u * 44)], [x2, y2] = road[Math.min(44, Math.floor(u * 44) + 1)], f = u * 44 - Math.floor(u * 44); put(c, 'pickup', x + (x2 - x) * f, y + (y2 - y) * f + 3, 0.8, t, true, Math.min(1, loop(t, 17) * 12, (1 - loop(t, 17)) * 12)); }
    },
    around: [['cow', 200, -26, 1.1, true], ['cypress', 188, -110, 1.1], ['cypress', 206, -98, 0.8]],
    strip(c, w, h, t) {
      const y = (x: number) => h - 20 - Math.sin((x / w) * 3.4 + 0.5) * 17 + (x < w * 0.24 ? (1 - x / (w * 0.24)) * 9 : 0);
      block(c, [[w * 0.3, h], ...span(20, (u): Pt => [w * (0.3 + 0.7 * u), h - 34 - Math.sin(u * 2.6 + 0.3) * 24]), [w, h]], '#DDBF86'); block(c, [[0, h], ...span(30, (u): Pt => [u * w, y(u * w) + 1]), [w, h]], '#E9D3A6'); water(c, w * 0.2, h - 13, h, t);
      pen(c, span(30, (u) => [w * (0.17 + 0.83 * u), y(w * (0.17 + 0.83 * u))]), 3.4, T.road); const u = loop(t, 15), x = w * (1.05 - u * 0.68); put(c, 'pickup', x, y(x), 0.85, t, true); put(c, 'grill', w * 0.24, y(w * 0.24), 0.95, t); put(c, 'cow', w * 0.72, y(w * 0.72) + 12, 0.62, t);
    },
  },
  // the creek's trees above, the kelp's canopy below
  'el-cap': {
    under(c, g, t) {
      const edge = span(40, (u): Pt => [-180 + u * 360, swell(-180 + u * 360, 46 + Math.sin(u * 5) * 5 - u * 4, t, 2)]);
      block(c, [...edge, [180, 180], [-180, 180]], T.sea, 0.85 * g); block(c, [...edge.map(([x, y]): Pt => [x, y + 46]), [180, 180], [-180, 180]], T.deep, 0.9 * g); block(c, [...edge.map(([x, y]): Pt => [x, y + 88]), [180, 180], [-180, 180]], '#93B2B1', 0.85 * g); pen(c, edge, 1.6, INK, 0.8, g);
      pen(c, span(24, (u) => [150 - u * 78, -78 + u * 122 + Math.sin(u * 9) * 7]), 6, T.sea, 1, g); pen(c, span(24, (u) => [150 - u * 78, -78 + u * 122 + Math.sin(u * 9) * 7]), 1, T.seaLine, 1, g);
      // sycamore limbs reach in overhead, the same gesture as the kelp
      for (const [x, y, dx, dy, k] of [[178, -128, -118, 18, 0], [-176, -96, 92, -26, 2]] as const) { const b = span(16, (u): Pt => [x + dx * u, y + dy * u + Math.sin(u * 3 + k) * 7 + Math.sin(t * 0.8 + u * 2) * 2 * u]); pen(c, b, 3.2, '#6B5340', 0.9, g); b.forEach(([px, py], i) => { if (i < 3 || i % 2) return; const s = clamp(g * 3 - i * 0.12) * 11, a0 = (i % 4 ? 1.1 : -1.5) + Math.sin(t * 0.9 + i) * 0.08; block(c, span(50, (u) => { const a = a0 + u * TAU, r = s * (0.42 + 0.58 * Math.abs(Math.cos((a - a0) * 2.5)) ** 1.4); return [px + Math.cos(a0) * s + Math.cos(a) * r, py + Math.sin(a0) * s + Math.sin(a) * r]; }), i % 4 ? T.sage : T.sageDark, 0.92); }); }
      if (g > 0.5) { c.save(); c.globalAlpha = (g - 0.5) * 2; c.translate(66 + Math.sin(t * 0.22) * 34, 116); c.scale(1.15, 1.15); school(c, t, '#5E8283', 15); c.restore(); put(c, 'surfer', 92, swell(92, 44, t, 2), 0.72, t, true, g); }
    },
    around: [['sycamore', 190, -20, 1.35], ['sycamore', -184, -62, 1.05, true], ['kelp', -176, 160, 1.2], ['kelp', 164, 176, 1.3]],
    strip(c, w, h, t) {
      const y = h * 0.46; block(c, [[0, y + 1], [0, y - 5], ...span(16, (u): Pt => [w * 0.36 * u, y - 6 + u * 6]), [w * 0.37, h * 0.62], [w * 0.29, h], [0, h]], '#E3D2B4'); c.save(); c.beginPath(); c.moveTo(w * 0.35, 0); c.lineTo(w, 0); c.lineTo(w, h); c.lineTo(w * 0.29, h); c.lineTo(w * 0.36, h * 0.6); c.clip(); water(c, w, y, h, t); block(c, [[0, y + 26], [w, y + 26], [w, h], [0, h]], T.deep); c.restore();
      put(c, 'sycamore', w * 0.09, y - 4, 0.82, t); put(c, 'sycamore', w * 0.22, y - 2, 0.7, t, true); for (const [x, s] of [[0.44, 1.15], [0.53, 1.4], [0.64, 1.2], [0.9, 1.3]]) put(c, 'kelp', w * x, h + 2, s, t + x * 9); c.save(); c.globalAlpha = 1; c.translate(w * (0.77 + 0.04 * Math.sin(t * 0.3)), h - 17); c.scale(0.72, 0.72); school(c, t, '#5E8283', 12); c.restore(); put(c, 'surfer', w * 0.74, swell(w * 0.74, y, t, 1.6), 0.62, t);
    },
  },
  // fields run to the water and a wharf carries on
  carpinteria: {
    under(c, g, t) {
      const shore = (x: number) => 128 + Math.sin(x * 0.02 + 1) * 9; const rows: [number, string][] = [[-1, '#C9BE86'], [0, '#E3C98F'], [1, '#A3AE92'], [2, '#DDBF86']];
      for (const [i, col] of rows) { const x0 = -182 + (i + 1) * 92, q: Pt[] = [[x0 + 34, 34], [x0 + 118, 34], [x0 + 90, shore(x0 + 90)], [x0, shore(x0)]]; block(c, q, col, 0.55 * g); for (let r = 1; r < 8; r++) { const u = r / 8; pen(c, [[q[0][0] + (q[1][0] - q[0][0]) * u, 34], [q[3][0] + (q[2][0] - q[3][0]) * u, shore(x0 + 90 * u)]], 1, '#8A7443', 0.55, g); } }
      const e = span(40, (u): Pt => [-180 + u * 360, swell(-180 + u * 360, shore(-180 + u * 360) + 4, t, 2)]); block(c, [...e, [180, 180], [-180, 180]], T.sea, g); pen(c, e, 1.5, INK, 0.8, g);
    },
    around: [['wharf', 140, 176, 1.35], ['schooner', 20, 226, 0.95, true], ['crates', 196, -12, 1.1], ['greenhouse', 196, -92, 1.05]],
    strip(c, w, h, t) {
      water(c, w, h - 20, h, t); block(c, [[0, h], [0, h - 34], ...span(14, (u): Pt => [w * 0.42 * u, h - 34 + u * u * 20]), [w * 0.43, h]], '#E3C98F'); for (let i = 1; i < 9; i++) pen(c, [[w * 0.035 * i, h - 34 + (i / 12) ** 2 * 20], [w * 0.042 * i - 12, h]], 1.1, '#8A7443', 0.7);
      put(c, 'crates', w * 0.26, h - 27, 0.72, t); put(c, 'wharf', w * 0.47, h - 14, 1, t); const u = loop(t + 9, 34); put(c, 'schooner', w * (0.6 + u * 0.5), h - 18, 0.78, t);
    },
  },
  // orchard rows in the last hour of the afternoon
  ojai: {
    under(c, g, t) {
      block(c, [[-180, 30], ...span(26, (u): Pt => [-180 + u * 360, 26 - Math.abs(Math.sin(u * 7 + 0.6)) * 17 - Math.sin(u * 3.1) * 15]), [180, 180], [-180, 180]], '#E4B7A4', (0.6 + 0.12 * Math.sin(t * 0.4)) * g); block(c, [[-180, 44], [180, 38], [180, 180], [-180, 180]], '#F0DDAF', 0.95 * g);
      for (let r = 0; r < 6; r++) for (let i = -7; i <= 7; i++) { const k = 0.5 + r * 0.17, x = i * 33 * k + (r % 2) * 11, y = 54 + r * r * 3.4 + r * 6.5, s = 8.6 * k * ease(g * 2.4 - r * 0.15 - Math.abs(i) * 0.05); if (Math.hypot(x, y) > 178 || s <= 0) continue; c.globalAlpha = 0.95; c.fillStyle = '#CDB780'; c.beginPath(); c.ellipse(x + s * 0.9, y + s * 0.75, s * 1.2, s * 0.32, 0, 0, TAU); c.fill(); c.fillStyle = (i + r) % 3 ? T.sage : T.sageDark; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); c.fillStyle = T.ochre; for (const d of [0.4, 2.3, 4.4]) { c.beginPath(); c.arc(x + Math.cos(d + i) * s * 0.5, y + Math.sin(d + i) * s * 0.5, s * 0.17, 0, TAU); c.fill(); } }
      const x = -260 + loop(t, 13) * 520; block(c, [[x, 0], [x + 70, 0], [x - 20, 180], [x - 110, 180]], '#F2C75A', 0.24 * g);
    },
    around: [['orange', -178, 126, 1.3], ['orange', 176, 136, 1.2], ['orange', 206, 104, 0.9], ['barn', -190, -84, 0.95]],
    strip(c, w, h, t) {
      const k = 0.5 + 0.5 * Math.sin(t * 0.35); block(c, [[0, h], ...span(40, (u): Pt => [u * w, h - 34 - Math.abs(Math.sin(u * 8 + 0.4)) * 13 - Math.sin(u * 3.1) * 22]), [w, h]], '#CFA596'); block(c, [[0, h], ...span(40, (u): Pt => [u * w, h - 34 - Math.abs(Math.sin(u * 8 + 0.4)) * 13 - Math.sin(u * 3.1) * 22]), [w, h]], '#E08E7C', 0.55 * k); block(c, [[0, h - 26], [w, h - 24], [w, h], [0, h]], '#EBD49C');
      for (let i = 0; i < 11; i++) put(c, 'orange', w * (0.05 + i * 0.09), h - 3 - (i % 2) * 12, 0.72 - (i % 2) * 0.16, t); const x = -80 + loop(t, 11) * (w + 160); block(c, [[x, 0], [x + 60, 0], [x + 10, h], [x - 50, h]], '#F2C75A', 0.2);
    },
  },
  // vineyard geometry with the sun low behind it
  'los-olivos': {
    under(c, g, t) {
      block(c, [[-180, 34], ...span(20, (u): Pt => [-180 + u * 360, 30 - Math.sin(u * 3.1 + 0.2) * 16]), [180, 180], [-180, 180]], '#DDBF86', 0.75 * g);
      for (let i = -9; i <= 9; i++) { const top = i * 15, bot = i * 46; pen(c, span(18, (u) => [top + (bot - top) * u ** 1.3 + Math.sin(u * 2.4) * 16, 36 + u * 140]), 5.4, '#C6A266', 0.75, g); }
      for (let i = -9; i <= 9; i++) for (let r = 0; r < 9; r++) { const u = r / 9 + 0.03, x = i * 15 + i * 31 * u ** 1.3 + Math.sin(u * 2.4) * 16, y = 36 + u * 140, s = (1.7 + u * 5.2) * ease(g * 2.6 - u * 0.8); if (Math.hypot(x, y) > 174 || s <= 0) continue; c.globalAlpha = 0.95; c.fillStyle = (i * 3 + r) % 4 ? T.sageDark : '#82445F'; c.beginPath(); c.ellipse(x + Math.sin(t * 0.8 + x) * 0.5, y, s * 1.15, s * 0.78, 0, 0, TAU); c.fill(); }
    },
    around: [['oak', -186, 118, 1.35], ['oak', 190, 128, 1.15, true], ['oak', -196, -80, 0.9, true], ['barn', 196, -92, 0.9]],
    strip(c, w, h, t) {
      block(c, [[0, h], ...span(30, (u): Pt => [u * w, h - 40 - Math.sin(u * 5 + 0.7) * 13]), [w, h]], '#C6A266'); block(c, [[0, h], ...span(30, (u): Pt => [u * w, h - 27 - Math.sin(u * 3.4 + 2.4) * 7]), [w, h]], '#DDBF86');
      put(c, 'vines', w * 0.86, h - 28, 0.62, t); put(c, 'vines', w * 0.68, h - 32, 0.52, t); put(c, 'oak', w * 0.1, h - 25, 0.8, t); pen(c, [[0, h - 6], [w, h - 6]], 1.4, INK, 0.8); for (let x = 4; x < w; x += 9) pen(c, [[x, h - 5], [x, h - 2]], 1.6, '#5B4636', 0.8); const u = loop(t + 5, 19); put(c, 'train', -60 + u * (w + 130), h - 7, 0.92, t);
    },
  },
  // the Channel cut open: one waterline, then flat steps down
  channel: {
    under(c, g, t, color) {
      const depth = ['#C3D6D3', '#A9C4C2', '#8DB0B0', '#74999C', '#5E8388'], line = (y: number, k: number) => span(44, (u): Pt => [-180 + u * 360, y + (k ? Math.sin(u * 6 + k * 1.7) * (5 + k * 2.2) + Math.sin(u * 13 + k) * 3 : Math.sin((-180 + u * 360) * 0.045 + t * 0.9) * 2.6)]);
      depth.forEach((d, i) => { const l = line(i * 35 * ease(g * 1.6) + (i ? 6 : 0), i); block(c, [...l, [180, 180], [-180, 180]], d, g); pen(c, l, i ? 0.9 : 1.7, i ? PAPER : INK, i ? 0.6 : 0.9); });
      const sea = line(150, 7); block(c, [...sea.map(([x, y]): Pt => [x, y + 6 + Math.abs(x) * 0.1 - 12]), [180, 180], [-180, 180]], '#B39F86', g); 
      // a trap string on the bottom, one line up to the boat
      const bx = 124; if (g > 0.4) { const k = clamp((g - 0.4) / 0.5); pen(c, span(26, (u) => [bx - 22 + Math.sin(u * 3 + t * 0.4) * 3, 2 + u * 128]), 1, INK, 0.85, k); for (const x of [68, 101, 134]) { if (k < 0.9) continue; c.globalAlpha = (k - 0.9) * 10; const y = 141 + Math.sin(x) * 2; c.fillStyle = PAPER; c.strokeStyle = INK; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 9, y); c.lineTo(x - 6, y - 10); c.lineTo(x + 6, y - 10); c.lineTo(x + 9, y); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x - 2, y - 10); c.moveTo(x + 3, y); c.lineTo(x + 2, y - 10); c.moveTo(x - 8, y - 5); c.lineTo(x + 8, y - 5); c.stroke(); } pen(c, [[60, 142], [142, 142]], 1, INK, 0.7 * k); }
      put(c, 'buoy', 0, Math.sin(t * 0.9) * 2.4, 1.15, t, false, g); put(c, 'boat', bx, -2 + Math.sin(t * 0.9 + 5.5) * 2.4, 0.92, t, true, g); void color;
    },
    around: [['kelp', -196, 128, 1.25]],
    strip(c, w, h, t) {
      const y = h * 0.42, d = ['#A9C4C2', '#8DB0B0', '#74999C', '#5E8388']; block(c, [[0, h], ...span(40, (u): Pt => [u * w, swell(u * w, y, t, 1.8)]), [w, h]], '#C3D6D3'); d.forEach((q, i) => block(c, [[0, h], ...span(30, (u): Pt => [u * w, y + 10 + i * 10 + Math.sin(u * 7 + i * 1.7) * 3]), [w, h]], q)); pen(c, span(40, (u) => [u * w, swell(u * w, y, t, 1.8)]), 1.4, INK);
      block(c, [[0, h], ...span(30, (u): Pt => [u * w, h - 5 - Math.sin(u * 9) * 2]), [w, h]], '#B39F86'); pen(c, span(16, (u) => [w * 0.785 + Math.sin(u * 3 + t * 0.5) * 2, y + 3 + u * (h - y - 12)]), 1, INK, 0.9); for (const x of [0.75, 0.785, 0.82]) { c.globalAlpha = 1; c.fillStyle = PAPER; c.strokeStyle = INK; c.lineWidth = 1; c.beginPath(); c.rect(w * x - 5, h - 13, 10, 7); c.fill(); c.stroke(); }
      put(c, 'buoy', w * 0.3, swell(w * 0.3, y, t, 1.8), 0.86, t); put(c, 'boat', w * 0.83, swell(w * 0.83, y, t, 1.8), 0.72, t, true);
    },
  },
  // terraces above the cove; quieter, like something kept in a drawer
  'smugglers-cove': {
    under(c, g, t) {
      const hill = (y: number, k: number) => span(36, (u): Pt => [-180 + u * 360, y - Math.sin(u * 2.7 + k) * 16 + u * u * 26]);
      block(c, [...hill(28, 0.4), [180, 180], [-180, 180]], '#D3BE92', 0.85 * g); for (let i = 0; i < 7; i++) pen(c, hill(42 + i * 14, 0.4 + i * 0.16).filter(([x, y]) => y < 104 + (x + 180) * 0.02 - Math.max(0, x) * 0.42), 1, '#8C7750', 0.75, g);
      for (let r = 0; r < 5; r++) for (let i = 0; i < 13; i++) { const x = -160 + i * 19 + (r % 2) * 9, y = 50 + r * 14 - Math.sin((x + 180) / 360 * 2.7 + 0.5) * 16 + ((x + 180) / 360) ** 2 * 26, s = 3.9 * ease(g * 2.4 - i * 0.07); if (y > 102 - Math.max(0, x) * 0.42 || Math.hypot(x, y) > 170 || s <= 0) continue; c.globalAlpha = 0.9; c.fillStyle = (i + r) % 3 ? '#8d957c' : '#7a8168'; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); }
      const cove = span(40, (u): Pt => [-180 + u * 360, swell(-180 + u * 360, 150 - Math.sin(clamp((u - 0.25) / 0.75) * 1.7) * 62, t, 2)]); block(c, [...cove.map(([x, y]): Pt => [x, y - 6]), [180, 180], [-180, 180]], '#F1E6CE', g); block(c, [...cove, [180, 180], [-180, 180]], T.sea, g); pen(c, cove, 1.5, INK, 0.8, g);
      put(c, 'adobe', -112, 78, 0.8, t, false, clamp(g * 2 - 0.8)); const u = loop(t, 60); put(c, 'schooner', 88 - u * 50, 150 + Math.sin(t * 0.8) * 1.5, 0.82, t, true, g * Math.min(1, u * 14, (1 - u) * 14));
    },
    around: [['olive', -200, 62, 1.15], ['kelp', 204, 118, 1.1]],
    strip(c, w, h, t) {
      const y = (x: number) => h - 24 - Math.sin((x / w) * 3.6 + 0.2) * 20; water(c, w, h - 16, h, t); block(c, [[0, h], ...span(30, (u): Pt => [u * w * 0.72, y(u * w * 0.72)]), [w * 0.735, h - 24], [w * 0.742, h - 15], [w * 0.775, h - 9], [w * 0.79, h]], '#D3BE92'); for (let i = 1; i < 4; i++) pen(c, span(24, (u) => [u * w * 0.68, y(u * w * 0.7) + i * 9]).filter((q) => q[1] < h - 4), 1, '#8C7750', 0.8);
      put(c, 'adobe', w * 0.17, y(w * 0.17) + 3, 0.78, t); put(c, 'olive', w * 0.36, y(w * 0.36) + 3, 0.92, t); put(c, 'olive', w * 0.5, y(w * 0.5) + 5, 0.74, t, true); put(c, 'vines', w * 0.61, y(w * 0.61) + 21, 0.5, t); const u = loop(t + 12, 44); put(c, 'schooner', w * (1.06 - u * 0.17), h - 14, 0.72, t, true);
    },
  },
};

export function drawScene(c: C, id: string, x: number, y: number, k: number, g: number, t: number, color: string, i: number) {
  const s = scenes[id]; if (!s || g <= 0.01) return;
  const e = ease(g); c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = c.lineJoin = 'round';
  c.save(); c.beginPath(); for (let a = 0; a <= 72; a++) { const q = (a / 72) * TAU, d = (RIM - 1) * wobble(q, i, 0); c[a ? 'lineTo' : 'moveTo'](Math.cos(q) * d, Math.sin(q) * d); } c.clip(); s.under(c, e, t, color); c.restore();
  s.around.forEach(([n, px, py, sc, flip], j) => { const r = ease(g * 2.2 - 0.6 - j * 0.18); if (r > 0) put(c, n, px, py, sc * (0.6 + 0.4 * r), t + j, flip, r); });
  c.restore(); c.globalAlpha = 1;
}
