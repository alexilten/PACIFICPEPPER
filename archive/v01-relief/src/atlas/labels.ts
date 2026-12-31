import { CanvasTexture, Mesh, PlaneGeometry, ShaderMaterial, Color, type IUniform } from 'three';
import { labelFrag, labelVert } from './shaders';
import { toWorld } from './geo';

interface Label { text: string; at: [number, number]; km: number; tracking: number; angle: number; bend: number; color: string; alpha: number; y?: number }

/** Few, quiet, and pressed into the paper. `km` is the finished width on the ground. */
const labels: Label[] = [
  { text: 'SANTA YNEZ MOUNTAINS', at: [34.545, -119.70], km: 40, tracking: 0.95, angle: -3, bend: 0.9, color: '#4c4f48', alpha: 0.62, y: 1.6 },
  { text: 'SANTA YNEZ VALLEY', at: [34.590, -119.99], km: 22, tracking: 0.7, angle: -5, bend: -0.5, color: '#4c4f48', alpha: 0.55, y: 0.6 },
  { text: 'SANTA BARBARA CHANNEL', at: [34.215, -119.90], km: 58, tracking: 1.15, angle: 5, bend: -1.6, color: '#64807f', alpha: 0.6 },
  { text: 'PACIFIC OCEAN', at: [34.335, -120.545], km: 15, tracking: 0.8, angle: 0, bend: 0, color: '#64807f', alpha: 0.55 },
];

export async function buildLabels(shared: Record<string, IUniform>, defines: Record<string, number>) {
  await document.fonts.load('500 60px "Inter Tight Variable"').catch(() => {});
  return labels.map((l) => {
    const c = document.createElement('canvas'), x = c.getContext('2d')!;
    const font = '500 60px "Inter Tight Variable", "Helvetica Neue", sans-serif', gap = 60 * l.tracking;
    x.font = font;
    const w = [...l.text].reduce((a, ch) => a + x.measureText(ch).width + gap, -gap);
    c.width = Math.ceil(w) + 8; c.height = 84;
    x.font = font; x.textBaseline = 'middle'; x.fillStyle = '#fff';
    let px = 4;
    for (const ch of l.text) { x.fillText(ch, px, 44); px += x.measureText(ch).width + gap; }
    const map = new CanvasTexture(c); map.anisotropy = 8;
    const g = new PlaneGeometry(l.km, (l.km * c.height) / c.width, 60, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + l.bend * (1 - (p.getX(i) / (l.km / 2)) ** 2));
    g.rotateX(-Math.PI / 2);
    const m = new Mesh(g, new ShaderMaterial({
      vertexShader: labelVert, fragmentShader: labelFrag, defines, transparent: true, depthTest: false, depthWrite: false,
      uniforms: { ...shared, uMap: { value: map }, uAlpha: { value: 0 }, uCol: { value: new Color().setStyle(l.color, '') } },
    }));
    const [wx, wz] = toWorld(...l.at);
    m.position.set(wx, l.y ?? 0, wz); m.rotation.y = (l.angle * Math.PI) / 180;
    m.frustumCulled = false; m.renderOrder = 2; m.userData.alpha = l.alpha; m.userData.inland = l.text.startsWith('SANTA YNEZ');
    return m;
  });
}
