import { CanvasTexture, Mesh, PlaneGeometry, ShaderMaterial, Color } from 'three';
import { labelFrag, labelVert } from './shaders';
import { toWorld } from './geo';

interface Label { text: string; at: [number, number]; km: number; tracking: number; angle: number; bend: number; color: string; alpha: number }
/** Lettered on a curve, each character turned to follow it. `km` is the width on the ground, `bend` the rise of the arc. */
const labels: Label[] = [
  { text: 'Santa Barbara Channel', at: [34.232, -119.86], km: 58, tracking: 0.34, angle: 4, bend: -3.4, color: '#5F7F7F', alpha: 0.95 },
  { text: 'Pacific Ocean', at: [34.335, -120.50], km: 20, tracking: 0.3, angle: -6, bend: 1.6, color: '#5F7F7F', alpha: 0.95 },
  { text: 'Santa Ynez Valley', at: [34.600, -119.845], km: 19, tracking: 0.2, angle: -6, bend: 0.9, color: '#8A6F55', alpha: 0.95 },
];
const FONT = '560 96px "Fraunces Variable", Georgia, serif';

export async function buildLabels() {
  await document.fonts.load(FONT).catch(() => {});
  return labels.map((l) => {
    const c = document.createElement('canvas'), x = c.getContext('2d')!, gap = 96 * l.tracking;
    x.font = FONT;
    const chars = [...l.text], ws = chars.map((ch) => x.measureText(ch).width), W = ws.reduce((a, w) => a + w + gap, -gap);
    const rise = (l.bend / l.km) * W, H = Math.abs(rise) + 170; c.width = Math.ceil(W) + 60; c.height = Math.ceil(H);
    x.font = FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
    let u = 0;
    chars.forEach((ch, i) => {
      const m = u + ws[i] / 2, q = (m / W) * 2 - 1;
      x.save(); x.translate(m + 30, H / 2 + rise * (q * q - 0.5)); x.rotate(Math.atan((rise * 4 * q) / W)); x.fillText(ch, 0, 0); x.restore();
      u += ws[i] + gap;
    });
    const map = new CanvasTexture(c); map.anisotropy = 8;
    const g = new PlaneGeometry(l.km, (l.km * c.height) / c.width); g.rotateX(-Math.PI / 2);
    const m = new Mesh(g, new ShaderMaterial({ vertexShader: labelVert, fragmentShader: labelFrag, transparent: true, depthTest: false, depthWrite: false, uniforms: { uMap: { value: map }, uAlpha: { value: 0 }, uCol: { value: new Color().setStyle(l.color, '') } } }));
    const [wx, wz] = toWorld(...l.at); m.position.set(wx, 0, wz); m.rotation.y = (l.angle * Math.PI) / 180;
    m.renderOrder = 2; m.userData = { alpha: l.alpha };
    return m;
  });
}
