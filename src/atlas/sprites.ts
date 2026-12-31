import { ink as INK, paper as PAPER, tone as T } from './palette';

/**
 * The cast. Block-print figures: solid ink, cut highlights, one spot colour each.
 * Origin at the feet, roughly 40 units tall, facing right.
 */
export type C = CanvasRenderingContext2D;
const cache = new Map<string, Path2D>();
const P = (d: string) => { let p = cache.get(d); if (!p) cache.set(d, (p = new Path2D(d))); return p; };
const fill = (c: C, d: string, f = INK) => { c.fillStyle = f; c.fill(P(d)); };
const line = (c: C, d: string, w = 1.4, s = INK) => { c.strokeStyle = s; c.lineWidth = w; c.stroke(P(d)); };
const both = (c: C, d: string, f: string, w = 1.4) => { fill(c, d, f); line(c, d, w); };
const tuft = (c: C, x: number, w = 1.1) => line(c, `M${x - 3} 0q-1-3-2.5-4.500M${x} 0v-5.500M${x + 3} 0q1-3 2.500-4`, w);

export type Sprite = (c: C, t: number) => void;
export const sprites: Record<string, Sprite> = {
  oak(c) {
    fill(c, 'M-2.500 0q1.500-7 .5-13l-9-8 1.500-1.500 9 5.500.5-7h2.500l.5 8 9-7 1.500 1.500-9.500 9q-1 6 1 12.500z', '#5B4636');
    both(c, 'M-23-20q-5-1-3.500-6.500 1-4.500 6-4.500 0-6 6.500-7 4-5 10-2.500 5-4 10.500 0 6-1 8 4 6 0 6.500 5.500 4 2 2 6.500-1.500 4-6.500 4-3 3.500-8 1.500-4 3-8 .5-4.500 3-9 0-3 3-7.500 1-4 1.500-7-2.500z', T.sage);
    fill(c, 'M-22-21q3 3.500 7 1.500 4.500 2 7.500-1 4.500 3 9 0 4 2.500 8-.5 5 2 8-1.500 4 0 6-3.500-6 .5-8-1.500-4 3-8 .5-5 2.500-9 0-4 2.500-8 0-5 2-7.500 0-3.500 1.500-6-1.500-1.500 3 1 7.500z', T.sageDark);
    line(c, 'M-12-32q2-2 5-1.500M3-35q3-1.500 5 .5M-20-27.500q1-1.500 3-1.500M14-29q2.500-.5 3.500 1.500', 1.1, PAPER);
  },
  cypress(c) {
    fill(c, 'M-1.200 0h2.400v-6h-2.400z', '#5B4636');
    both(c, 'M0-39q3 5 4.500 11 4 5 3.500 11 1.500 6-2 10-3 2.500-6 1.500-4 1.500-6.500-1.500-3-4-1.500-10-.5-6 3-11Q-3-34 0-39z', T.sage, 1.3);
    line(c, 'M1-31q1.500 3 1.500 6M4-20q1 4 0 8M-2-14q.5 3 2 5M-4.500-22q-.5 3 0 5', 1.1, T.sageDark);
  },
  orange(c) {
    fill(c, 'M-1.400 0h2.800l-.4-9h-2z', '#5B4636');
    both(c, 'M-12-16q-1-9 6-12 6-4 12 0 7 3 6 11 0 8-7 10-6 2.500-11 0-6-2-6-9z', T.sage);
    for (const [x, y] of [[-5, -20], [4, -23], [6, -13], [-2, -11.5]]) { c.fillStyle = T.ochre; c.beginPath(); c.arc(x, y, 2.3, 0, 7); c.fill(); }
  },
  vines(c) {
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 11 + (r - 1) * 5, y = (r - 2) * 10;
      c.save(); c.translate(x, y);
      line(c, 'M0 0v-7', 1.3, '#5B4636'); fill(c, 'M-5.500-7q0-3.500 3.500-3.500 2-2 4.500 0 3.500 0 3 3-2.500 2-5.500 1.200-3.500 1.500-5.500-.7z', T.sageDark);
      c.fillStyle = '#8A5C74'; c.beginPath(); c.arc(-2, -4.2, 1.2, 0, 7); c.arc(-0.6, -2.7, 1.1, 0, 7); c.fill(); c.restore();
    }
  },
  palm(c, t) {
    const s = Math.sin(t * 0.9) * 1.2; fill(c, `M-1.600 0Q-2-16 ${1 + s * 0.5}-32l2 .5Q1.500-15 1.600 0z`, '#6B5340');
    c.save(); c.translate(2 + s * 0.5, -32); c.rotate(s * 0.03);
    for (const [x, y, k] of [[-15, 5, -8], [-13, -4, -9], [-5, -11, -8], [5, -11, -8], [13, -4, -9], [14, 6, -8]]) { fill(c, `M0 0Q${x * 0.5} ${k} ${x} ${y}Q${x * 0.45} ${k + 5} 0 0z`, T.sageDark); }
    c.restore();
  },
  cow(c) {
    both(c, 'M-17-20q8-2.500 20-1 5-3 9-1l3.500-.5-1 3q3.500 3 3 6.500-2.500 2.500-5 1.500l-3-2q-1 5-3.500 6.500L5 0H2.200l-.7-7q-6 1.500-11 0L-10.500 0h-3l-1.500-8.500q-3-5-2-11.500z', PAPER);
    fill(c, 'M-15.500-19.500q5-1.200 9-.8 1.500 5-3 6.500-5 .5-6-5.700zM-1-20.500q5 0 6.500 1 0 5-4 5.500-3.500-1.500-2.500-6.500zM-7-8.500q2-3 5-1.500l1 2q-3 1-6-.5zM12-15l3.500 2.500-2 1.500-2.500-1.500z');
    line(c, 'M-17.500-19q-3 3-2.500 9M11.500-22.500l-1-2.500M-14 0h4M1.500 0h4', 1.3); tuft(c, 13);
  },
  barn(c) {
    both(c, 'M-17 0v-13l8-9 8 9V0z', T.clay); both(c, 'M-9-22H11l8 9H-1z', PAPER); both(c, 'M-1 0v-13h20V0z', '#B47A5F');
    line(c, 'M-6-19H13.500M-3.500-16h20', 0.9); fill(c, 'M-12.500 0v-9h7V0z'); line(c, 'M-12.500-9l7 9M-5.500-9l-7 9', 0.9, PAPER);
    for (const x of [3, 8, 13]) fill(c, `M${x}-9h3v4h-3z`);
  },
  lighthouse(c, t) {
    fill(c, 'M-15 1q5-5 13-4 9-2 17 4z', T.hillShade); both(c, 'M-5-2L-3.200-27H3.200L5-2z', PAPER); fill(c, 'M1.200-26.300h1.500L4.200-2.700H1.500z', T.sky); fill(c, 'M-1.300-8.500v-3.500q1.300-1.800 2.600 0v3.500zM-1-19v-2.500h2v2.500z');
    fill(c, 'M-4.500-29h9v2h-9zM-3.500-36.500L0-40.500l3.500 4z'); both(c, 'M-2.600-36.500h5.200V-29h-5.200z', T.ochre, 1.2);
    const a = 0.5 + 0.5 * Math.sin(t * 1.1); c.globalAlpha *= a; line(c, 'M6.500-33.500l8-2M6.500-32l8 1.500M-6.500-33.500l-8-2M-6.500-32l-8 1.500', 1.2, '#B5893C'); c.globalAlpha /= Math.max(a, 1e-3);
  },
  mission(c) {
    both(c, 'M-10 0v-17H10V0z', PAPER); both(c, 'M-11-17L0-24l11 7z', T.clay); for (const x of [-15, 15]) { both(c, `M${x - 5} 0v-26h10V0z`, PAPER); both(c, `M${x - 3.500}-26v-6h7v6z`, PAPER, 1.2); both(c, `M${x - 4}-32q4-6.500 8 0z`, T.clay, 1.2); fill(c, `M${x - 1.500}-18v-3q1.500-2.200 3 0v3z`); line(c, `M${x}-35.500v-3.500M${x - 1.300}-38h2.600`, 1); }
    fill(c, 'M-3 0v-7q3-4 6 0v7z'); for (const x of [-7, 6]) line(c, `M${x}-3v-11`, 1.6, T.sky); line(c, 'M-22 0h44');
  },
  greenhouse(c) {
    for (const x of [-15, 0, 15]) both(c, `M${x - 7} 0v-7q7-9.500 14 0V0z`, '#D6E0D8', 1.2);
    line(c, 'M-15 0v-11.500M0 0v-11.500M15 0v-11.500M-22-6h44', 0.9); line(c, 'M-18-9q1-1 2-1.300M-3-9q1-1 2-1.300M12-9q1-1 2-1.300', 1.2, '#fff');
  },
  fox(c) {
    fill(c, 'M-10-7q-7-1-10-7-1 8 3 11 4 2.500 8 1z', T.clay); line(c, 'M-10-7q-7-1-10-7-1 8 3 11 4 2.500 8 1');
    both(c, 'M-11-3q0-7 7-8 5-.5 7-4l.5-5 3 2.500 3.500-1.500-.5 4.500 5 3.500q-1 2-5 1.800-1 3-3.500 4.200L6.500 0h-2.500l-.5-4-7 .5L-4.500 0H-7l-.5-3z', T.clay);
    fill(c, 'M15.500-11l-2-1.500-.5 1.500zM9.500-14h1.500v1.500H9.500z'); fill(c, 'M9-9q2 1 5.500 0-2 2-5 1.500z', PAPER);
  },
  heron(c) {
    line(c, 'M-1-14V0M3-14l1 14M-3 0h4M2 0h4', 1.2); both(c, 'M-12-10q2-9 12-10 2-1 2.500-5 .3-6-2-8-1-4 3-4.500 2.500 0 3.500 2l8 2.500-8 .5q1 5 .5 10 0 8-6 11-7 3-13.500 1.500z', PAPER);
    fill(c, 'M-13-9.500q4-7 11-8 2 3-2 6-4 2.500-9 2z', '#7F9698'); fill(c, 'M3-36.500q-3-1.500-6-.5 3-2.500 6-1.500z');
  },
  quail(c) {
    both(c, 'M-10-5q1-7 8-8 1-6 6-6 4 .5 4 4.500l2.500 1.500-2.500.7q-.5 6-4 9-7 3.500-14-1.700z', '#8E9A9B'); fill(c, 'M3.500-19q0-4 4-5.500 1 3-2.500 5.700zM-10-5q4-5 9-5.500 0 5-5 6.500z'); line(c, 'M-1-3v3M2.500-3v3', 1.2); fill(c, 'M5-18q2.500.5 2.500 3.500l-2 .5z');
  },
  surfer(c, t) { rider(c, t, T.clay); },
  cyclist(c, t) {
    line(c, 'M-9-6L-3-14H6L0-6.500zM0-6.500L-4-16M9-6L5.500-17h4', 1.5); c.lineWidth = 1.7; c.strokeStyle = INK;
    for (const x of [-9, 9]) { c.beginPath(); c.arc(x, -6, 5.6, 0, 7); c.fillStyle = PAPER; c.globalAlpha *= 0.55; c.fill(); c.globalAlpha /= 0.55; c.stroke(); for (let i = 0; i < 3; i++) { const a = t * 3 + i * 1.05; c.lineWidth = 0.7; c.beginPath(); c.moveTo(x - Math.cos(a) * 5, -6 - Math.sin(a) * 5); c.lineTo(x + Math.cos(a) * 5, -6 + Math.sin(a) * 5); c.stroke(); } c.lineWidth = 1.7; }
    const k = t * 3, fx = Math.cos(k) * 2.6, fy = -6.5 + Math.sin(k) * 2.6; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-3.5, -17); c.lineTo(2.6 + fx * 0.3, -12.5 + (fy + 6.5) * 0.4); c.lineTo(fx, fy); c.stroke();
    fill(c, 'M-5.500-16.500q0-7 6-10l3 1.500 1 3.500 4 3-1.200 1.700-5.500-3.200-2.500 5z', T.clay); line(c, 'M-5.500-16.500q0-7 6-10l3 1.500 1 3.500 4 3-1.200 1.700-5.500-3.200-2.500 5z', 1.1); fill(c, 'M1.500-27.500q-.5-4.500 3.500-5 4 0 4 3.500l-2 .5-.5 2q-3 1.500-5-1z');
  },
  tractor(c, t) {
    c.save(); c.translate(0, Math.sin(t * 9) * 0.25); both(c, 'M-10-9l1-14H1.500l1.500 9 13 .5V-6H-9z', T.ochre); both(c, 'M-6.500-20.500H-.5l1 6.500h-7.500z', PAPER, 1.1); line(c, 'M-11.500-23.500H3M12-13.500v-6.500', 1.7); line(c, 'M7-11v3M10-11v3M13-11v3', 1); c.restore();
    for (const [x, r] of [[-6, 7.5], [12, 4.8]]) { c.fillStyle = INK; c.beginPath(); c.arc(x, -r, r, 0, 7); c.fill(); c.fillStyle = PAPER; c.beginPath(); c.arc(x, -r, r * 0.42, 0, 7); c.fill(); }
  },
  sailboat(c, t) {
    c.save(); c.rotate(Math.sin(t * 0.8) * 0.04 - 0.04);
    both(c, 'M-1.500-41Q-4-16-16-6.500h14.500z', PAPER); both(c, 'M1.500-37Q11-20 15-6.500H1.500z', T.clay); line(c, 'M0-43V-4', 1.6); line(c, 'M-4.500-22H-2M-8.500-15H-2', 1, T.seaLine); fill(c, 'M0-43l6 1.800L0-39.500z', T.clay);
    fill(c, 'M-18-4.500h37Q16 2.500 10.500 3.500H-13.500Q-17 1-18-4.500z'); line(c, 'M-15-2h31', 1, PAPER); c.restore();
    const s = Math.sin(t * 1.2) * 1.5; line(c, `M${-24 + s} 5.500q4-2.500 8 0t8 0 8 0 8 0 8 0M${-16 - s} 9q4-2.500 8 0t8 0 8 0`, 1.3, PAPER);
  },
  boat(c, t) {
    c.save(); c.translate(0, Math.sin(t * 1.3) * 0.6); c.rotate(Math.sin(t * 1.1) * 0.02); both(c, 'M-6-9v-10H6L8-9z', PAPER); fill(c, 'M-3.500-16.500h3.500v4h-3.500zM2-16.500h3l.8 4H2z'); fill(c, 'M-7.500-21H7.500v2H-7.500z', T.clay); line(c, 'M-9-9v-23M-9-31l-10 17M-9-31L14-9', 1.1);
    both(c, 'M-19-9H21Q18 1 13 2.500H-14Q-18-2-19-9z', '#7F9698'); line(c, 'M-17.500-5.500H19', 1, PAPER); c.restore(); const s = Math.sin(t * 1.4) * 1.5; line(c, `M${-24 + s} 5q4-2.500 8 0t8 0 8 0 8 0 8 0`, 1.3, PAPER);
  },
  kelp(c, t) {
    for (const [x, h, k] of [[-6, 20, 0], [3, 29, 1.3]]) {
      const s = Math.sin(t * 0.8 + k) * 3; c.strokeStyle = c.fillStyle = T.sageDark; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x - s, -h * 0.5, x + s, -h); c.stroke();
      for (let i = 1; i < 5; i++) { const u = i / 4.3, px = x + s * (2 * u * u - u), py = -h * u, d = i % 2 ? 1 : -1; c.beginPath(); c.ellipse(px + d * 4, py - 2, 4.6, 1.9, -d * 0.6, 0, 7); c.fill(); }
    }
  },
  // ---------------------------------------------------------- V02: the seven environments
  pickup(c, t) {
    c.save(); c.translate(0, Math.sin(t * 7) * 0.3);
    both(c, 'M-20-14H-4v-9.500q0-1.500 1.500-1.500H7l5 9.500 8 1.500q1.500.5 1.500 2v6H-20z', T.clay); both(c, 'M-1.500-22.500H5.500l3.500 7.500H-1.500z', PAPER, 1.1);
    line(c, 'M-4-14v8M-19-10.500H-6M12-10.500h9', 1); line(c, 'M-20-6H22', 1.8); line(c, 'M-17-14q3-7 10-9.500', 1.5, PAPER); fill(c, 'M19-11h2.500v2.500H19z', T.ochre); c.restore();
    for (const x of [-12, 13]) { c.fillStyle = INK; c.beginPath(); c.arc(x, -4.6, 4.6, 0, 7); c.fill(); c.fillStyle = PAPER; c.beginPath(); c.arc(x, -4.6, 1.8, 0, 7); c.fill(); }
  },
  grill(c, t) {
    both(c, 'M-24 0v-15H8V0z', PAPER); both(c, 'M-28-15L-22-24H6l6 9z', T.clay); for (const x of [-19, -9, 1]) line(c, `M${x}-23.500l-1.500 8`, 1.3, PAPER);
    fill(c, 'M-20-11.500h10v6h-10z'); fill(c, 'M-5 0v-11h7V0z', T.sky); line(c, 'M-5 0v-11h7V0', 1); line(c, 'M-22-3.500h14', 1.1);
    line(c, 'M17 0l2.500-9M27 0l-2.500-9M22-9V0', 1.3); fill(c, 'M14.500-15.500h15q-1 7-7.500 7t-7.500-7z'); line(c, 'M14-16h16', 1.6, T.clay);
    c.lineWidth = 1.3; c.strokeStyle = INK; for (let i = 0; i < 3; i++) { c.beginPath(); for (let j = 0; j <= 16; j++) { const u = j / 16, x = 19 + i * 3 + Math.sin(u * 6 - t * 1.4 + i) * (1 + u * 4), y = -18 - u * (22 + i * 4); if (j) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); }
  },
  sycamore(c) {
    fill(c, 'M-5 0q3-8 1-15l-11-11 2-1.500 11 7L-3-33l3-.5 1.500 12 10-9 1.800 1.600L4-15Q2.500-7 6 0z', INK); fill(c, 'M-3-1q2.500-7 1.200-14l1.600-.2q1 7 .5 14zM-1.500-19l-.8-11 1.200-.2 1.300 11z', PAPER);
    both(c, 'M-24-27q-3-6 4-8 1-7 9-6 5-6 12-2 8-3 11 3 8 0 7 6 5 4 0 8-5 3-9 0-4 4-9 1-5 3-10 0-5 3-9-.5-4 1.500-6-1.500z', T.sage);
    for (const [x, y] of [[-15, -33], [-4, -38], [8, -36], [14, -30], [-8, -29], [3, -30]]) fill(c, `M${x} ${y + 3}l-3.500-2 1.500-.5-1-2.500 2 .8L${x} ${y - 4}l1 2.600 2-.8-1 2.500 1.500.5z`, T.sageDark);
  },
  wharf(c, t) {
    for (let x = -30; x <= 24; x += 9) line(c, `M${x}-9l-1 13M${x + 3}-9l1 13M${x - 1}-1h5`, 1.4, '#5B4636'); both(c, 'M-36-12H30v3.500H-36z', '#B08B66', 1.2);
    for (let x = -31; x < 28; x += 6) line(c, `M${x}-12v3.500`, 0.7); both(c, 'M4-12v-12h16v12z', PAPER, 1.2); both(c, 'M1-24l11-7 11 7z', T.clay, 1.2); fill(c, 'M9.500-12v-7h5v7z');
    both(c, 'M-18-12v-6h7v6zM-10-12v-5h6v5zM-16-18v-5h6v5z', T.ochre, 1); const s = Math.sin(t * 1.2) * 1.5; line(c, `M${-34 + s} 6q4-2.500 8 0t8 0 8 0 8 0 8 0 8 0`, 1.3, PAPER);
  },
  crates(c) {
    for (const [x, y] of [[-12, 0], [3, 0], [-5, -11]]) { both(c, `M${x - 7} ${y}v-10h14v10z`, '#D3AE7C', 1.2); line(c, `M${x - 7} ${y - 3.400}h14M${x - 7} ${y - 6.700}h14`, 0.9); }
    for (const [x, y] of [[-9, -22], [-4.5, -23], [0, -22]]) { c.fillStyle = T.ochre; c.beginPath(); c.arc(x, y, 2.7, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 0.9; c.stroke(); }
    for (const k of [-3, 0, 3]) line(c, `M4-10.500q${k}-3 ${k * 1.6}-7`, 1.2, T.sageDark);
  },
  schooner(c, t) {
    c.save(); c.rotate(Math.sin(t * 0.7) * 0.035);
    line(c, 'M-9-5v-37M9-5v-40M22-8l12-6', 1.5); both(c, 'M-10-39Q-12-22-25-10h15z', '#E6D9BD', 1.2); both(c, 'M8-42Q7-22-7-10H8z', '#EFE4CB', 1.2); both(c, 'M10.500-41L32-13 11-10z', '#E6D9BD', 1.2);
    line(c, 'M-20-15h9M-15.500-22h5M-3-15H7M1-23h6', 0.9, '#B49B72'); fill(c, 'M-26-7q25 3 50-2l3-.500Q22 2 15 4H-17q-7-3-9-11z', '#4A3B32'); line(c, 'M-23-3.500q23 2.500 45-1', 1.1, PAPER); c.restore();
    const s = Math.sin(t * 1.1) * 1.5; line(c, `M${-28 + s} 6q4-2.500 8 0t8 0 8 0 8 0 8 0 8 0`, 1.3, PAPER);
  },
  train(c, t) {
    const j = Math.sin(t * 10) * 0.25; c.save(); c.translate(0, j);
    both(c, 'M9-6v-9h16v9z', '#4A4B45'); both(c, 'M3-5v-18h9v18z', T.clay); line(c, 'M1.500-23.500H14', 2); fill(c, 'M5-20h5v6H5z', PAPER); fill(c, 'M19-15v-7h-1.500l1-3.500h5l1 3.500H23v7z'); line(c, 'M15-15v-3', 2, T.ochre); line(c, 'M25-6l5 5h-5', 1.4); 
    both(c, 'M-20-5v-13H0v13z', T.ochre); line(c, 'M-22-19H2', 2); for (const x of [-17, -11, -5]) fill(c, `M${x}-15.500h3.500v5H${x}z`); both(c, 'M-44-5v-10h21v10z', '#A78258'); line(c, 'M-39-15v10M-33.500-15v10M-28-15v10', 0.9); line(c, 'M-23-4h3M0-4h3', 1.4); c.restore();
    for (const x of [-39, -28, -16, -4, 7, 14, 21]) { c.fillStyle = INK; c.beginPath(); c.arc(x, -2.6, 2.8, 0, 7); c.fill(); c.fillStyle = PAPER; c.beginPath(); c.arc(x, -2.6, 0.9, 0, 7); c.fill(); }
    line(c, 'M-50 .6H34', 1.1); for (let i = 0; i < 4; i++) { const u = (t * 0.45 + i / 4) % 1; c.globalAlpha *= 1 - u; c.fillStyle = '#A9AAA0'; c.beginPath(); c.arc(21 - u * 34, -28 - u * 12, 2 + u * 5, 0, 7); c.fill(); c.globalAlpha /= Math.max(0.001, 1 - u); }
  },
  buoy(c, t) {
    c.save(); c.translate(0, Math.sin(t * 1.25) * 1.3); c.rotate(Math.sin(t * 0.95) * 0.09);
    line(c, 'M-7-7L-3-25H3L7-7M-5.500-13L4-19M5.500-13L-4-19M-3-25L0-33 3-25', 1.4); line(c, 'M0-33v-6M-5-31.500H5', 1.2); fill(c, 'M4-34.500l4 1.500-4 1.500z'); c.fillStyle = T.ochre; c.beginPath(); c.arc(0, -27.5, 2.3, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 1; c.stroke();
    both(c, 'M-14-7H14l-2.500 7.500q-11.500 4-23 0z', T.ochre); line(c, 'M-12.500-3.500q12.500 2.500 25 0', 1.6, T.clay); c.restore();
    const s = Math.sin(t * 1.2) * 1.5; line(c, `M${-20 + s} 4q4-2.500 8 0t8 0 8 0 8 0 8 0`, 1.3, PAPER);
  },
  olive(c) {
    fill(c, 'M-7 0q4-5 2-10-6-3-9-9l1.500-1q5 5 8.500 5.500L-3-24h2l1 9Q6-17 10-23l1.800 1Q8-13 4-10q-1 5 4 10H3L1-4-1 0z', '#5B4636'); line(c, 'M-2-3q2-4 0-8', 1, PAPER);
    both(c, 'M-22-21q-3-6 4-7 2-6 9-5 6-4 12-.5 8-2 10 4 7 0 7 5 1 5-6 5-4 3-9 0-5 3-10 0-5 3-9 .5-6 1-8-2z', '#A5AB92');
    for (const [x, y] of [[-14, -25], [-5, -28], [6, -28], [13, -24], [0, -23], [-9, -21]]) line(c, `M${x - 3} ${y + 1.500}l6-3M${x - 1} ${y - 2}l3 2.500`, 1.1, '#6F7660'); for (const [x, y] of [[-10, -23], [2, -25.5], [10, -21.5], [-3, -20.5]]) { c.fillStyle = '#3B3036'; c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill(); }
  },
  adobe(c) {
    both(c, 'M-18 0v-23H18V0z', '#F3E9D6'); both(c, 'M-21-23l5-7H16l5 7z', '#A9745A'); line(c, 'M-21-11H21', 1.8, '#5B4636'); for (const x of [-20, -7, 7, 20]) line(c, `M${x} 0v-11`, 1.2, '#5B4636');
    for (const x of [-13, 0, 13]) { fill(c, `M${x - 2.500}-20h5v6h-5z`); fill(c, `M${x - 2.500} 0v-7.500h5V0z`); }
  },
};

/** One flapping pelican, seen from the side. */
export function pelican(c: C, t: number) {
  const f = Math.sin(t * 3.4) * (Math.sin(t * 0.6) > -0.2 ? 1 : 0.15);
  fill(c, 'M-9 0q4-3.500 10-2.500 2-3.500 5-2.500 1.500.5 1.500 1.800L18-.5q-5 2-10.500.3Q4 3-3 2z'); fill(c, 'M8-1.800L16.500-.6q-4 1-8.500.2z', T.ochre);
  c.fillStyle = INK; c.beginPath(); c.moveTo(-4, -1); c.quadraticCurveTo(-8, -7 * f - 3, -17, -9 * f - 1); c.quadraticCurveTo(-7, -4 * f + 1, 3, -0.5); c.fill(); c.beginPath(); c.moveTo(-2, -1.5); c.quadraticCurveTo(0, -9 * f - 3, -5, -14 * f - 2); c.quadraticCurveTo(5, -6 * f, 4, -1); c.fill();
}
/** A condor riding a thermal, seen from below. */
export function condor(c: C, t: number, heading: number) {
  c.save(); c.rotate(-Math.PI / 2 + Math.sin(heading) * 0.5); c.scale(1, 1.15 + 0.06 * Math.sin(t * 0.9));
  fill(c, 'M7 0q-1-2.200-4-2.300Q2-11-3-17l-2.500-1 .3 1.800-2-.8.6 2-2-.4 1.300 2.400Q-5.500-7-5.500-2.200L-12-3v6l6.500-.8Q-5.500 7-7.300 12l-1.300 2.400 2-.4-.6 2 2-.8-.3 1.800L-3 17Q2 11 3 2.300 6 2.200 7 0z'); fill(c, 'M-1.500-3.500Q-1.800-9-4-14-3.500-8-3.800-3.500zM-1.500 3.500Q-1.800 9-4 14-3.500 8-3.800 3.500z', PAPER); c.fillStyle = T.clay; c.beginPath(); c.arc(6.6, 0, 1.7, 0, 7); c.fill(); c.restore();
}
/** A grey whale's fluke, u = 0..1 through one lift and slide. */
export function fluke(c: C, u: number, t: number) {
  const k = Math.sin(Math.min(1, Math.max(0, u)) * Math.PI) ** 0.7; c.save(); c.beginPath(); c.rect(-50, -70, 100, 70); c.clip(); c.translate(0, (1 - k) * 38); c.rotate((u - 0.5) * 0.22);
  fill(c, 'M-6 6q3-12 2.500-18-10-1-19-11-1.500-3 1.500-3 12 .5 20.500 7Q8-28 20-28.500q3 .5 1 3.500-7 10-16.500 12.500Q4-6 8 6z'); line(c, 'M-15-23q8 1.500 13 6M16-25q-8 2-12.500 6M-1-8q.5 5-.5 10M3-6q.5 4 2 8', 1.2, PAPER); c.restore();
  c.globalAlpha *= Math.min(1, k * 1.6); for (let i = 0; i < 2; i++) { const s = Math.sin(t * 1.3 + i) * 2, w = 15 + i * 7; line(c, `M${-w + s} ${1 + i * 4}q${w / 4}-3 ${w / 2} 0t${w / 2} 0 ${w / 2} 0 ${w / 2} 0`, 1.4, i ? PAPER : INK); } c.globalAlpha /= Math.max(0.01, Math.min(1, k * 1.6));
}
/** Dolphin through one leap. */
export function dolphin(c: C, u: number) {
  const x = (u - 0.5) * 42, y = -Math.sin(u * Math.PI) * 19 + 5; c.save(); c.beginPath(); c.rect(-60, -60, 120, 60); c.clip(); c.translate(x, y); c.rotate((u - 0.5) * 2.1);
  fill(c, 'M-16 2q7-10 18-9l2-5q2 2 3 6 6 1.500 8 4.500l5 1.500q-3 2-6 1.500-6 4.500-15 4-7 0-11-2l-6 5q0-3 1.500-5l-5-3q3-.5 5.500 1.500z', '#5E7678'); line(c, 'M-9 2.500q10 3 21-.5', 1.2, PAPER); c.restore();
}

/** Highway markers, plain enough to read as part of the drawing. */
export function shield(c: C, n: string, us: boolean) {
  both(c, us ? 'M-11-9q3 1.500 5.500-.8Q-2.500-8.500 0-10q2.500 1.500 5.500.2Q8-7.500 11-9q2.500 4 .8 8Q10.500 6.500 0 10.500-10.500 6.500-11.800-1-13.500-5-11-9z' : 'M0-9.500q11.500 0 11.500 8.700Q11.500 8 0 8T-11.500-.8Q-11.500-9.500 0-9.500z', PAPER, 1.3);
  c.fillStyle = INK; c.font = '640 9.5px "Fraunces Variable", Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 0, us ? -0.6 : -0.3);
}

/** Small fish turning together just under the surface. */
export function school(c: C, t: number, col = '#6E9090', n = 14) {
  for (let i = 0; i < n; i++) { const a = i * 2.4, r = 5 + i * 1.9, x = Math.cos(a) * r * 1.5 + Math.sin(t * 0.8 + i) * 3, y = Math.sin(a) * r * 0.62 + Math.cos(t * 0.7 + i * 0.6) * 2, k = Math.sin(t * 6 + i) * 0.8; fill2(c, col, [[x + 5, y], [x + 1, y - 1.9], [x - 4, y - 0.2], [x - 7, y - 2 + k], [x - 7, y + 2 + k], [x - 4, y + 0.2], [x + 1, y + 1.9]]); }
}
const fill2 = (c: C, col: string, p: number[][]) => { c.fillStyle = col; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };

/** Up and riding, on the board colour given. */
export function rider(c: C, t: number, board: string) {
  const b = Math.sin(t * 1.4); c.save(); c.translate(0, b);
  fill(c, 'M-27 1q9-3 12-13 3-8 12-8-6 3-5 8 1 7 10 9 10 2 24 0-8 6-26 6-16 0-27-2z', '#8DAAA9'); line(c, 'M-24 0q9-3 12-12 2-6 7-7M-14 0q5-3 6-8M-4 1q-4-3-4-7', 1.3, PAPER);
  c.save(); c.translate(6, -2); c.rotate(-0.13); both(c, 'M-13 0q13 4 26-1.500-2 4-12 4.500-10 0-14-3z', board, 1.2);
  fill(c, 'M-4 0l1.500-6 3-4-1-6-7-1.500.5-2 9 .5 9-3 .7 1.900-7.700 3.600.5 6 1.500 4.500 2.500 5.500-2.500.3-3-5-2-1.500-2 2-.5 4.700z'); c.beginPath(); c.arc(2.8, -22.5, 2.5, 0, 7); c.fillStyle = INK; c.fill(); c.restore(); c.restore();
}
/** Waiting between sets, legs over the side. */
export function sitter(c: C, t: number, board: string) {
  c.save(); c.translate(0, Math.sin(t * 1.1) * 1.4); c.rotate(-0.1 + Math.sin(t * 0.9) * 0.04);
  both(c, 'M-13-1.500q14 3 25-3.500 1.500 3-7 5.500-11 2-18-2z', board, 1.2); fill(c, 'M-4-2q-.5-7 1.500-10.500l4 .5q1.500 4 .5 7l5 1.500-.5 2.500z'); line(c, 'M1-10l4 4.500', 1.8); c.fillStyle = INK; c.beginPath(); c.arc(-0.2, -15.2, 2.7, 0, 7); c.fill(); c.restore();
  const s = Math.sin(t * 1.2) * 1.5; line(c, `M${-15 + s} 3q4-2.500 8 0t8 0 8 0`, 1.3, PAPER);
}
/** Paddling back out. */
export function paddler(c: C, t: number, board: string) {
  const k = t * 2.6; c.save(); c.translate(0, Math.sin(t * 1.3)); both(c, 'M-17-1q17 3 33-2.500-3 4.500-16 5-12 0-17-2.500z', board, 1.2);
  fill(c, 'M-15-2.500l11-2.500 9-2.500 2.500 2.500-3 2.500q-9 1.500-19 1z'); c.fillStyle = INK; c.beginPath(); c.arc(8.6, -8, 2.6, 0, 7); c.fill();
  c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.moveTo(5, -5.5); c.lineTo(8 + Math.cos(k) * 5, -3 + Math.sin(k) * 4.5); c.stroke(); c.restore();
  line(c, 'M-24 3q4-2.500 8 0t8 0 8 0 8 0', 1.3, PAPER);
}
/** A motor yacht with nowhere to be. */
export function yacht(c: C, t: number) {
  c.save(); c.translate(0, Math.sin(t * 1.1) * 0.6); c.rotate(-0.025 + Math.sin(t * 0.9) * 0.012);
  line(c, 'M-9-25l-3-8M-15-31h7', 1.3); both(c, 'M-15-19h20l4 5H-17z', PAPER, 1.2); line(c, 'M-15-24.500H1M-13-24.500l1 5M-1-24.500l3 5', 1.4); both(c, 'M-25-8l2-7.500H10L20-8z', PAPER, 1.2); fill(c, 'M-19-13.500H9l4 3.500h-33z', '#5E7678');
  both(c, 'M-34-8H25l13-2.500Q32-1 23 3.500H-29Q-33-1-34-8z', PAPER); fill(c, 'M-32.500-1.500q29 2 60 0Q25 2 22.500 3.500H-29.500q-2-2-3-5z', '#3F5A66'); fill(c, 'M-34-12.500l-5-1.500v4l5 1z', T.clay); line(c, 'M-33.500-8v-5M24-8.500v-4M18-12h13', 1); c.restore();
  const s = Math.sin(t * 1.3) * 1.5; line(c, `M${-54 + s} 4q4-2.500 8 0t8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0M${-62 - s} 7.500q4-2.500 8 0t8 0 8 0 8 0`, 1.3, PAPER);
}
/** A racing sloop, spinnaker out. */
export function sloop(c: C, t: number) {
  const b = Math.sin(t * 0.7) * 1.4; c.save(); c.rotate(0.05 + Math.sin(t * 0.8) * 0.035); line(c, 'M-2-56V-4', 1.5); both(c, 'M-3.500-54Q-7-24-23-8.500H-3.500z', PAPER); line(c, 'M-7-34h3.500M-11-24h7M-16-15H-4', 0.9, T.seaLine);
  both(c, `M-.5-52Q${25 + b}-44 ${27 + b}-24 26-14 19-10 14-16 5-13 9-32-.5-52z`, T.ochre); fill(c, `M3-46.500Q${21 + b}-40 ${26.4 + b}-26q-8-5-18.500-2Q7.500-38 3-46.500z`, '#C97F6C'); line(c, `M-.5-52Q${25 + b}-44 ${27 + b}-24 26-14 19-10 14-16 5-13 9-32-.5-52z`, 1.4);
  fill(c, 'M-25-6H24l5-1.500Q22 2 15 3.500H-17Q-23 0-25-6z', '#3F5A66'); line(c, 'M-22-3.500h45', 1, PAPER); for (const x of [-17, -12]) { c.fillStyle = INK; c.beginPath(); c.arc(x, -10.5, 1.9, 0, 7); c.fill(); fill(c, `M${x - 2}-9h4v4h-4z`); } c.restore();
  const s = Math.sin(t * 1.2) * 1.5; line(c, `M${-30 + s} 5.500q4-2.500 8 0t8 0 8 0 8 0 8 0 8 0M${-22 - s} 9q4-2.500 8 0t8 0 8 0`, 1.3, PAPER);
}
/** Leaned back on a cruiser. */
export function motorcyclist(c: C, t: number, tank: string) {
  for (const [x, r] of [[-11, 6], [13, 6]]) { c.fillStyle = PAPER; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.arc(x, -r, r, 0, 7); c.fill(); c.stroke(); c.lineWidth = 0.8; for (let i = 0; i < 3; i++) { const a = t * 7 + i * 1.05; c.beginPath(); c.moveTo(x - Math.cos(a) * 5, -r - Math.sin(a) * 5); c.lineTo(x + Math.cos(a) * 5, -r + Math.sin(a) * 5); c.stroke(); } }
  c.save(); c.translate(0, Math.sin(t * 15) * 0.25); line(c, 'M13-6L7-18l-4-2.500', 1.8); fill(c, 'M-5-4h10l2-7H-7z'); line(c, 'M4-4.500H-17', 1.8, '#8E9A9B'); fill(c, 'M-19-12.500q8-3 15-.5l1 3H-9q-4-2-10-1z'); both(c, 'M-4-12.500q3-4.500 11-3l1.500 3-4.500 2.500h-7z', tank, 1.2); c.fillStyle = T.ochre; c.beginPath(); c.arc(10.5, -16, 2, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 1; c.stroke();
  line(c, 'M-7-13L2-11.500 5-5', 3); fill(c, 'M-10.500-12q-1-9 2.500-13l5 .5 1.500 3 5.500 2-.5 2-7-.5q-1 3-1 6z'); c.fillStyle = tank; c.strokeStyle = INK; c.lineWidth = 1.3; c.beginPath(); c.arc(-4, -28.5, 3.7, 0, 7); c.fill(); c.stroke(); fill(c, 'M-4.500-30.500l5 .3v3.200l-4-.4z');
  line(c, `M-9-23q-5 ${1 + Math.sin(t * 9)}-8 ${-1 + Math.sin(t * 11)}`, 1.7, tank); c.restore();
  for (let i = 0; i < 2; i++) { const u = (t * 1.1 + i / 2) % 1, g = c.globalAlpha; c.globalAlpha = g * (1 - u) * 0.7; c.fillStyle = '#B9AE9C'; c.beginPath(); c.arc(-20 - u * 13, -4 - u * 4, 1.4 + u * 2.6, 0, 7); c.fill(); c.globalAlpha = g; }
}
/** Three swings at one flag. The last one drops. */
export function golf(c: C, p: number, t: number) {
  const n = Math.min(2, Math.floor(p * 3)), u = p * 3 - n, land = [13, 38, 27][n], won = n === 2 && u > 0.78, ease = (a: number, b: number) => { const k = Math.min(1, Math.max(0, (u - a) / (b - a))); return k * k * (3 - 2 * k); };
  fill(c, 'M-42 1Q-40-7-18-7q14-5 38-3 24 0 24 9 0 8-26 7-16 4-34 1-26 1-26-6z', '#A9B78F'); fill(c, 'M10-1q4-6 18-5.500 13 .5 12 5.500-3 4.500-16 4-13 .5-14-4z', '#C3CDA8'); fill(c, 'M-9 3q3-4 10-3 5 1 2 4-7 2.500-12-1z', '#EBDDB9');
  c.fillStyle = INK; c.beginPath(); c.ellipse(27, 0, 2.1, 0.9, 0, 0, 7); c.fill(); line(c, 'M27 0v-27', 1.3); const f = Math.sin(t * 2.4) * 1.3; both(c, `M27-27q6 ${f} 12 3-6 ${1 - f * 0.4}-12 4z`, T.clay, 1.1);
  const back = ease(0.18, 0.36), through = ease(0.38, 0.45), ang = won ? 2.7 : 0.55 + back * 2.4 - through * 5.1, hx = -23, hy = -13.5;
  c.save(); c.translate(0, won ? -Math.abs(Math.sin(t * 7)) * 2.5 : 0); fill(c, 'M-28.500 0l1-9 .5-3h5l1 4 1.500 8h-2.500l-2.500-7.500L-26 0z'); both(c, 'M-28-11q-.5-7 1.500-10h5q1.500 5 .5 10z', T.ochre, 1.1);
  c.fillStyle = INK; c.beginPath(); c.arc(-23.4, -24.2, 2.7, 0, 7); c.fill(); fill(c, 'M-26.500-25q0-3.500 3.300-3.500 2.500 0 3 2.500l3 .8-.2 1z', PAPER); line(c, 'M-26.500-25q0-3.500 3.300-3.500 2.500 0 3 2.500l3 .8', 1);
  if (won) line(c, 'M-26-19l-5-8M-22-19l5-8M-17-27l8-9', 1.7);
  else { const gx = hx + Math.sin(ang) * 6.5, gy = hy - 4 + Math.cos(ang) * 6.5, ex = gx + Math.sin(ang) * 12, ey = gy + Math.cos(ang) * 12; c.strokeStyle = INK; c.lineWidth = 1.9; c.beginPath(); c.moveTo(-26, -19.5); c.lineTo(gx, gy); c.lineTo(-22, -19.5); c.stroke(); c.lineWidth = 1.1; c.beginPath(); c.moveTo(gx, gy); c.lineTo(ex, ey); c.lineTo(ex + Math.cos(ang) * 2.6, ey - Math.sin(ang) * 2.6); c.stroke(); }
  c.restore();
  const k = Math.min(1, Math.max(0, (u - 0.42) / 0.3)), roll = ease(0.72, 0.8), bx = -13.5 + (land - 5 + 13.5) * k + roll * 5, by = -1 - Math.sin(k * Math.PI) * 34; if (!won) { c.fillStyle = PAPER; c.strokeStyle = INK; c.lineWidth = 0.9; c.beginPath(); c.arc(bx, by, 1.6, 0, 7); c.fill(); c.stroke(); }
}

const puff = (c: C, x: number, y: number, r: number, a: number, col = PAPER) => { const g = c.globalAlpha; c.globalAlpha = g * a; c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.globalAlpha = g; };
/** Two rockets on their pads, breathing out. `up` runs 0..1 as the nearer one leaves. */
export function pads(c: C, t: number, up: number) {
  const booster = () => { both(c, 'M-2.400 0v-38q-.8-1.200-.8-3.500 0-5 3.200-8 3.200 3 3.200 8 0 2.300-.8 3.500V0z', PAPER, 1.2); fill(c, 'M-2.400-26.500h4.800v3.500h-4.800z'); fill(c, 'M-2.400-7L-4.200 0h1.800zM2.400-7L4.200 0H2.400zM-2 0h4l.8 1.800h-5.600z'); line(c, 'M.9-21V-8', 1, T.sky); };
  const tower = (x: number) => { line(c, `M${x} 1v-37M${x + 4} 1v-37M${x} 0l4-6-4-6 4-6-4-6 4-6-4-6`, 0.9, '#6B5340'); line(c, `M${x + 4}-34h4M${x + 4}-20h4`, 1.2, '#6B5340'); };
  for (const [x, y, k] of [[17, -7, 0.82], [-9, 0, 1]]) {
    const go = x < 0 ? up : 0, lift = go * go * 130; c.save(); c.translate(x, y); c.scale(k, k); fill(c, 'M-17 2.500l3-2.500H9l3 2.500z', '#A79C8A'); tower(-11.5);
    if (go > 0) for (let i = 0; i < 9; i++) { const u = Math.min(1, go * 2.2) * (0.5 + (i % 3) * 0.25); puff(c, (i - 4) * 5.5 * u, 1 - (i % 2) * 3 * u, 2 + u * 5, (1 - go) * 0.95, i % 2 ? '#D3CBBC' : PAPER); }
    c.save(); c.translate(go * go * -9, -lift - 1); c.rotate(go * go * -0.1); const g = c.globalAlpha; c.globalAlpha = g * Math.min(1, (1 - go) * 5);
    if (go > 0) { const f = 13 + Math.sin(t * 23) * 2.5; both(c, `M-2.300 1.500Q-3 ${f * 0.6} 0 ${f} 3 ${f * 0.6} 2.300 1.500z`, T.ochre, 1); fill(c, `M-1 1.500Q-1 ${f * 0.35} 0 ${f * 0.6} 1 ${f * 0.35} 1 1.500z`, PAPER); }
    booster(); c.globalAlpha = g; c.restore();
    if (!go) for (let i = 0; i < 4; i++) { const u = (t * 0.32 + i / 4 + k) % 1; puff(c, 3 + u * 11, -24 - u * 5 + (i % 2) * 13, 1 + u * 3.2, (1 - u) * 0.9, '#CFC7B8'); }
    c.restore();
  }
}
