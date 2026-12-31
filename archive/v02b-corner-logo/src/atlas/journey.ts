import { toWorld } from './geo';
import { site } from '../content/site';
import { sauces } from '../content/sauces';
import { cutting } from '../botanicals/channel-island';
import type { Plant } from '../botanicals/pen';
import { paper } from './palette';
import type { C } from './sprites';

/**
 * Trace the vine. A line leaves the island and grows across the Channel, putting out leaves as it
 * goes; where it lands a bare cutting roots and becomes a vine. It draws a relationship, not a route.
 */
const from = sauces.find((s) => s.fieldNotes.specialInteraction === 'vineJourney')!;
const STEM = '#6b4a3c', LEAF = '#7c8a68', ZIN = '#6a3a50';
const LEAVE = 1.3, CROSS = 5.2, ROOT = 3.2, END = LEAVE + CROSS + ROOT;
const ease = (v: number) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };

export class VineJourney {
  private clock = 0; private a = 0; private plant: Plant | null = null;
  private line: [number, number][] = [];
  constructor() {
    const p = [[from.latitude, from.longitude], [34.115, -119.455], [34.25, -119.60], [34.345, -119.92], [34.49, -119.985], [34.585, -120.10], site.journey.to].map(([a, b]) => toWorld(a, b));
    const n = p.length - 1, g = (i: number) => p[Math.max(0, Math.min(n, i))];
    for (let i = 0; i < n; i++) for (let j = 0; j < 26; j++) { const f = j / 26, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; this.line.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3)) as [number, number]); }
    this.line.push(p[n]);
  }
  /** Returns true while anything is still changing. */
  step(dt: number, on: boolean, still: boolean) {
    if (on) { if (this.a === 0) this.clock = 0; this.plant ??= cutting(ZIN); this.clock = still ? END : Math.min(END, this.clock + dt); this.a = still ? 1 : Math.min(1, this.a + dt * 2); return this.clock < END || this.a < 1; }
    if (this.a > 0) { this.a = still ? 0 : Math.max(0, this.a - dt * 2); return true; }
    return false;
  }
  draw(c: C, project: (x: number, z: number) => [number, number], plant: number, t: number) {
    if (this.a <= 0) return;
    const p = this.line.map(([x, z]) => project(x, z)), n = p.length - 1, u = ease((this.clock - LEAVE) / CROSS) * n, m = Math.floor(u), k = Math.max(0.62, plant * 0.8);
    c.save(); c.lineCap = c.lineJoin = 'round';
    const run = () => { c.beginPath(); c.moveTo(...p[0]); for (let i = 1; i <= m; i++) c.lineTo(...p[i]); if (m < n) c.lineTo(p[m][0] + (p[m + 1][0] - p[m][0]) * (u - m), p[m][1] + (p[m + 1][1] - p[m][1]) * (u - m)); c.stroke(); };
    if (u > 0) {
      c.globalAlpha = this.a * 0.85; c.strokeStyle = paper; c.lineWidth = 7; run(); c.globalAlpha = this.a; c.strokeStyle = STEM; c.lineWidth = 2.2; run();
      for (let i = 5; i < n - 5; i += 6) {   // leaves open behind the growing tip
        const g = ease((u - i) / 9); if (g <= 0) continue; const [x, y] = p[i], s = (i / 6) % 2 < 1 ? 1 : -1, a = Math.atan2(p[i + 1][1] - p[i - 1][1], p[i + 1][0] - p[i - 1][0]) + s * 0.95 + Math.sin(t * 0.9 + i) * 0.07, l = (13 + (i % 4) * 1.5) * g * Math.min(1.15, k * 1.2);
        c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.45, -l * 0.42, l, 0); c.quadraticCurveTo(l * 0.45, l * 0.42, 0, 0); c.fillStyle = (i / 6) % 3 < 1 ? '#9aa584' : LEAF; c.fill(); c.strokeStyle = STEM; c.lineWidth = 0.9; c.stroke(); c.restore();
      }
    }
    const g = Math.max(0, (this.clock - LEAVE - CROSS + 0.3) / ROOT), [ex, y] = p[n], x = Math.max(ex, 122 * k + 10);   // stays whole on a narrow screen
    if (g > 0 && this.plant) {
      const o = ease(g * 3), r = 122 * k * (0.4 + 0.6 * o); c.globalAlpha = this.a * o * 0.96; c.fillStyle = paper; c.beginPath(); c.arc(x, y - 48 * k, r, 0, 7); c.fill(); c.strokeStyle = '#82445F'; c.lineWidth = 1.6; c.stroke();
      c.globalAlpha = this.a; c.save(); c.translate(x, y); c.scale(k * 0.8, k * 0.8); c.strokeStyle = STEM; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-104 * o, 4); c.quadraticCurveTo(0, -3, 104 * o, 5); c.stroke(); if (this.a === 1) for (const q of this.plant.parts) { c.globalAlpha = 1; q.draw(c, Math.min(1.06, g * 1.06), t); } c.restore();
    }
    c.restore(); c.globalAlpha = 1;
  }
}
