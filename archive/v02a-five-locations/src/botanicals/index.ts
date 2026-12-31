import { sauces } from '../content/sauces';
import type { Plant } from './pen';
import { carpinteria, elCap, jalama, losOlivos, ojai } from './plants';

/** Register a new location's artwork here, keyed by Sauce.botanicalAsset. */
const library: Record<string, (color: string) => Plant> = { jalama, 'el-cap': elCap, carpinteria, ojai, 'los-olivos': losOlivos };
const GROW = 2.0, FADE = 0.75;

export class Garden {
  private beds = new Map(sauces.map((s) => [s.id, { make: library[s.botanicalAsset], color: s.color, plant: null as Plant | null, g: 0 }]));

  step(dt: number, active: string | null, still: boolean) {
    let moving = false;
    for (const [id, b] of this.beds) {
      const to = id === active ? 1 : 0; if (b.g === to) continue;
      moving = true;
      if (to && !b.plant) b.plant = b.make?.(b.color) ?? null;
      b.g = still ? to : to ? Math.min(1, b.g + dt / GROW) : Math.max(0, b.g - dt / FADE);
    }
    return moving;
  }
  /** How far this location's drawing has taken over its patch of map. */
  amount(id: string) { const g = this.beds.get(id)?.g ?? 0; return Math.min(1, g * 3); }
  draw(c: CanvasRenderingContext2D, id: string, x: number, y: number, s: number, t: number) {
    const b = this.beds.get(id); if (!b?.plant || b.g <= 0) return;
    const k = s * 0.8;
    c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = 'round'; c.lineJoin = 'round';
    const g = b.g * 1.06;
    for (const p of b.plant.parts) { c.globalAlpha = 1; p.draw(c, g, t); }
    c.restore(); c.globalAlpha = 1;
  }
}
