/**
 * Bottle studio. Builds the 5 oz woozy bottle to the proportions of the brand mockups and
 * path-traces it with physical glass. Driven by tools/bottle/render.mjs; not part of the site.
 */
import * as THREE from 'three';
import { WebGLPathTracer } from 'three-gpu-pathtracer';
import { sauces, type Sauce } from '../../src/content/sauces';
import { rng } from '../../src/atlas/rng';
import '@fontsource-variable/inter-tight';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/nothing-you-could-do';

// True sauce colours, sampled from the lineup (the site's map colours are quieter).
const SAUCE: Record<string, { base: string; flecks: [string, number, number][]; dot: string }> = {
  jalama: { base: '#c42c10', dot: '#d8391c', flecks: [['#7d1206', 420, 1.6], ['#e8683a', 260, 1.9], ['#2c0a05', 60, 1.7]] },
  'el-cap': { base: '#6f7a16', dot: '#6f7f1c', flecks: [['#3f4a0b', 900, 1.7], ['#b3b93c', 230, 2.6], ['#d3cf5e', 46, 4.2], ['#20280a', 170, 1.6]] },
  carpinteria: { base: '#f28510', dot: '#f0861c', flecks: [['#c2410c', 150, 2.1], ['#9c2a0a', 60, 2.7], ['#ffb347', 260, 1.8], ['#5a2208', 26, 1.8]] },
  ojai: { base: '#f4c40c', dot: '#f2c21a', flecks: [['#c98f04', 220, 1.6], ['#ffe27a', 260, 1.9], ['#4a3608', 90, 1.9]] },
  channel: { base: '#d4583f', dot: '#dd7f70', flecks: [['#8e1f12', 380, 2.0], ['#f0a08a', 300, 1.9], ['#f6d9b8', 60, 2.4], ['#4a0f08', 60, 1.7]] },
  'smugglers-cove': { base: '#3a1c14', dot: '#59443A', flecks: [['#170a07', 620, 2.2], ['#7a4430', 260, 1.7], ['#a8794f', 60, 1.8]] },
  'los-olivos': { base: '#64123b', dot: '#6e1c46', flecks: [['#31061d', 620, 2.1], ['#a5486f', 240, 1.6], ['#16030d', 150, 2.6]] },
};
const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };

function label(s: Sauce) {
  const [c, x] = canvas(1760, 1984), L = 104, R = 1760 - 84;
  x.fillStyle = '#f6f4ef'; x.fillRect(0, 0, 1760, 1984);
  const r = rng(3); for (let i = 0; i < 26000; i++) { x.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.22)' : 'rgba(120,112,98,.045)'; x.fillRect(r() * 1760, r() * 1984, 1 + r() * 7, 1 + r() * 2); }
  x.fillStyle = '#151513'; x.textBaseline = 'alphabetic';
  const t = (text: string, px: number, py: number, font: string, ls = 0, right = false) => { x.font = font; x.letterSpacing = `${ls}px`; x.textAlign = right ? 'right' : 'left'; x.fillText(text, px + (right ? ls : 0), py); };
  const sans = '"Inter Tight Variable"', mono = '"IBM Plex Mono"', hand = '"Nothing You Could Do"';
  t('Coastal Works', L - 6, 252, `700 143px ${sans}`, -5.4);
  t('Pacific Pepper Project', L, 372, `400 91px ${sans}`, -1.9);
  s.ingredients.forEach((q, i) => t(q, L, 700 + i * 196, `500 ${s.ingredients.some((k) => k.length > 15) ? 156 : 163}px ${mono}`, -3));
  x.fillStyle = '#22221f';
  x.strokeStyle = '#22221f'; x.lineWidth = 5; x.lineJoin = 'round';
  t('12.30.26', L, 1392, `400 128px ${hand}`); x.strokeText('12.30.26', L, 1392); t('Bottle 01', R, 1392, `400 124px ${hand}`, 0, true); x.strokeText('Bottle 01', R, 1392);
  x.fillStyle = SAUCE[s.id].dot; x.beginPath(); x.arc(L + 38, 1653, 38, 0, 7); x.fill(); x.fillStyle = '#151513';
  t(`${s.latitude.toFixed(4)}°N ${Math.abs(s.longitude).toFixed(4)}°W`, L + 112, 1686, `500 97px ${mono}`, -3.6);
  t('Santa Barbara, CA', L, 1860, `500 86px ${mono}`, -3); t('5 FL OZ', R, 1860, `500 86px ${mono}`, -3, true);
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 16; return m;
}
function sauceMap(id: string, seed: number) {
  const S = SAUCE[id], [c, x] = canvas(4096, 4096), r = rng(seed);
  x.fillStyle = S.base; x.fillRect(0, 0, 4096, 4096);
  for (let i = 0; i < 1400; i++) { const g = r() > 0.5; x.fillStyle = g ? 'rgba(255,220,160,.009)' : 'rgba(40,0,0,.010)'; x.beginPath(); x.ellipse(r() * 4096, r() * 4096, 40 + r() * 190, 30 + r() * 120, r() * 3, 0, 7); x.fill(); }
  for (const [col, n, size] of S.flecks) for (let i = 0; i < n * 7; i++) {
    const a = 0.25 + r() * 0.75, q = size * (0.5 + r() * r() * 2.1) * 2.7; x.globalAlpha = a; x.fillStyle = col; x.beginPath(); x.ellipse(r() * 4096, r() * 4096, q * 1.0, q * (0.6 + r() * 0.5), r() * 3, 0, 7); x.fill();
  }
  x.globalAlpha = 1; const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.wrapS = m.wrapT = THREE.RepeatWrapping; m.anisotropy = 16; return m;
}
/** Studio light: a tall mullioned window at left, soft fill at right, pale warm room. */
function studio() {
  const W = 2048, H = 1024, d = new Float32Array(W * H * 4);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const u = i / W, v = j / H, k = (j * W + i) * 4; let e = 0.62 + 0.42 * v; let w = 1;
    const box = (u0: number, u1: number, v0: number, v1: number, s: number) => { const f = (a: number, b: number, q: number) => Math.min(1, Math.max(0, Math.min(q - a, b - q) / s)); return f(u0, u1, u) * f(v0, v1, v); };
    const front = Math.exp(-(((u - 0.75) / 0.2) ** 2)); e += 0.55 * front;
    const win = box(0.868, 0.945, 0.60, 0.79, 0.003), mu = Math.abs((u - 0.868) / 0.077 - 0.5) < 0.03 || Math.abs((v - 0.60) / 0.19 - 0.42) < 0.025;
    if (win > 0) { e += win * (mu ? 1.2 : 12); w = 1.03; }
    e += 4.6 * box(0.375, 0.41, 0.36, 0.86, 0.012) + 1.5 * box(0.085, 0.12, 0.36, 0.8, 0.014) + 1.9 * box(0.6, 1, 0.84, 1, 0.08);
    e *= 1 - 0.6 * box(0.285, 0.345, 0.15, 0.85, 0.03) - 0.6 * box(0.155, 0.215, 0.15, 0.85, 0.03);   // flags: darken the edges of the glass
    d[k] = e * w; d[k + 1] = e; d[k + 2] = e * (2 - w) * 0.985; d[k + 3] = 1;
  }
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
const V = (a: number[][]) => a.map(([x, y]) => new THREE.Vector2(x, y));
const smooth = (a: number[][], n: number) => new THREE.SplineCurve(V(a)).getPoints(n);
const shoulder = (o: number) => smooth([[1.25 - o, 5.35], [1.247 - o, 5.62], [1.19 - o, 5.95], [1.06 - o, 6.24], [0.90 - o, 6.50], [0.775 - o, 6.76], [0.70 - o, 7.10], [0.655 - o, 7.55], [0.615 - o, 8.02], [0.60 - o, 8.26]], 90);

/** Contents: sauce , label and cap. */
function contents(s: Sauce, i: number) {
  const g = new THREE.Group(), T = 0.034, SEG = 200, fill = 7.56;
  const side = [...V([[0, 0.26], [0.6, 0.26]]), ...smooth([[0.6, 0.26], [0.98, 0.275], [1.16, 0.34], [1.25 - T, 0.50]], 18), ...shoulder(T).filter((p) => p.y < fill - 0.02)];
  const rTop = side[side.length - 1].x, sg = new THREE.LatheGeometry([...side, new THREE.Vector2(rTop, fill), new THREE.Vector2(rTop - 0.025, fill - 0.015), new THREE.Vector2(0, fill - 0.02)], SEG);
  const p = sg.attributes.position, uv = sg.attributes.uv; for (let k = 0; k < p.count; k++) uv.setXY(k, uv.getX(k) + i * 0.13, p.getY(k) / 7.85);
  g.add(new THREE.Mesh(sg, new THREE.MeshPhysicalMaterial({ map: sauceMap(s.id, 40 + i), roughness: 0.6, specularIntensity: 0.2, side: THREE.DoubleSide })));
  // label, wrapped but typeset so it reads square-on
  const half = Math.asin(1.1 / 1.25), lg = new THREE.CylinderGeometry(1.256, 1.256, 2.48, 120, 1, true, -half, half * 2), lp = lg.attributes.position, lu = lg.attributes.uv;
  for (let k = 0; k < lp.count; k++) lu.setX(k, (lp.getX(k) / 1.256 / Math.sin(half)) * 0.5 + 0.5);
  const lm = new THREE.Mesh(lg, new THREE.MeshPhysicalMaterial({ map: label(s), roughness: 0.96, specularIntensity: 0.12, side: THREE.DoubleSide })); lm.position.y = 3.48; g.add(lm);
  // ribbed black cap
  const ribs = 74, pts: THREE.Vector2[] = []; for (let k = 0; k < ribs * 8; k++) { const a = (k / (ribs * 8)) * Math.PI * 2, r = 0.695 + 0.017 * Math.min(1, Math.max(-1, Math.sin(a * ribs) * 1.7)); pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r)); }
  const black = new THREE.MeshPhysicalMaterial({ color: '#141415', roughness: 0.38, specularIntensity: 0.75 });
  const cap = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 0.70, bevelEnabled: true, bevelThickness: 0.045, bevelSize: 0.03, bevelOffset: -0.03, bevelSegments: 4 }), black); cap.rotation.x = -Math.PI / 2; cap.position.y = 8.6; g.add(cap);
  g.add(new THREE.Mesh(new THREE.LatheGeometry([...V([[0.61, 8.44]]), ...smooth([[0.70, 8.44], [0.722, 8.46], [0.722, 8.54], [0.708, 8.565]], 8), ...V([[0.6, 8.57]])], SEG), black));
  return g;
}
/** The empty glass, kept as reflections only; transparency is composited afterwards. */
function shell() {
  const outer = [...V([[0, 0.05], [0.8, 0.045]]), ...smooth([[1.02, 0.0], [1.14, 0.015], [1.215, 0.08], [1.25, 0.2]], 14), ...shoulder(0), ...smooth([[0.60, 8.27], [0.675, 8.31], [0.69, 8.37], [0.66, 8.43], [0.60, 8.46]], 16), ...V([[0.60, 8.9]])];
  return new THREE.Mesh(new THREE.LatheGeometry(outer, 200), new THREE.MeshPhysicalMaterial({ color: '#000', roughness: 0.02, specularIntensity: 1, ior: 1.6, side: THREE.DoubleSide }));
}
const W = 560, H = 1680;
(window as any).shoot = async (id: string, samples: number) => {
  await Promise.all(['700 100px "Inter Tight Variable"', '400 100px "Inter Tight Variable"', '500 100px "IBM Plex Mono"', '400 100px "IBM Plex Mono"', '400 100px "Nothing You Could Do"'].map((f) => document.fonts.load(f)));
  const i = sauces.findIndex((s) => s.id === id), el = document.getElementById('c') as HTMLCanvasElement;
  const r = new THREE.WebGLRenderer({ canvas: el, alpha: true, antialias: true, preserveDrawingBuffer: true, premultipliedAlpha: true });
  r.setPixelRatio(1); r.setSize(W, H); r.setClearColor(0, 0); r.toneMapping = THREE.NoToneMapping;
  const cam = new THREE.PerspectiveCamera(8.45, W / H, 1, 200); cam.position.set(0, 6.4, 66.5); cam.lookAt(0, 4.665, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const env = studio(), pt = new WebGLPathTracer(r); let n = 0;
  pt.bounces = 6; pt.filterGlossyFactor = 0.1; pt.minSamples = 1; pt.renderDelay = 0; pt.fadeDuration = 0; pt.rasterizeScene = false; pt.dynamicLowRes = false;
  const m = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); m.setPixelRatio(1); m.setSize(W * 3, H * 3); m.setClearColor(0, 0);
  const pass = async (o: THREE.Object3D, k: number) => {
    const scene = new THREE.Scene(); scene.environment = env; scene.background = env; scene.environmentIntensity = 0.70; scene.backgroundIntensity = 0; scene.add(o); pt.setScene(scene, cam); pt.reset();
    while (pt.samples < k) { pt.renderSample(); await new Promise((q) => setTimeout(q, 0)); } n += pt.samples;
    const [c, x] = canvas(W, H); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.drawImage(el, 0, 0); const rgb = x.getImageData(0, 0, W, H).data;
    scene.background = null; scene.environment = null; scene.overrideMaterial = new THREE.MeshBasicMaterial({ color: '#fff', side: THREE.DoubleSide }); m.render(scene, cam);
    x.clearRect(0, 0, W, H); x.imageSmoothingQuality = 'high'; x.drawImage(m.domElement, 0, 0, W, H); void c; const a = x.getImageData(0, 0, W, H).data;
    o.children[0] && (o.children[0].visible = false); m.render(scene, cam); x.clearRect(0, 0, W, H); x.drawImage(m.domElement, 0, 0, W, H);   // what sits outside the glass
    return { rgb, a, front: x.getImageData(0, 0, W, H).data };
  };
  const A = await pass(contents(sauces[i], i), samples), B = await pass(shell(), Math.round(samples / 2));
  const yOf = (y: number) => (0.5 - new THREE.Vector3(0, y, 1).project(cam).y * 0.5) * H, yFill = yOf(7.5), yBase = yOf(0.42), sc = new THREE.Color(SAUCE[id].base).convertLinearToSRGB();
  const [o, x] = canvas(W, H), img = x.createImageData(W, H), q = img.data;
  for (let y = 0; y < H; y++) {
    let l = W, e = 0; for (let k = 0; k < W; k++) if (B.a[(y * W + k) * 4 + 3] > 127) { l = Math.min(l, k); e = k; }
    for (let k = 0; k < W; k++) {
      const j = (y * W + k) * 4, ga = B.a[j + 3] / 255, ca = A.a[j + 3] / 255, d = Math.min(1, Math.abs(k - (l + e) / 2) / Math.max(1, (e - l) / 2));
      const sm = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a: number, b: number, t: number) => a + (b - a) * t;
      const low = sm(yBase - 34, yBase + 16, y), f = sm(yFill - 7, yFill + 8, y) * (1 - low), rim = d ** 9, al = ga * mix(mix(0.17 + 0.62 * d ** 6, 0.48 + 0.4 * rim, low), 0.95, f);
      const refl = (z: number) => (B.rgb[j + z] / 255) * mix(0.8, 0.4, f) * ga;                       // light added by the glass
      const cz = [sc.r, sc.g, sc.b], pale = [0.70, 0.71, 0.67];
      const oa = ca + (al + (1 - al) * Math.max(refl(0), refl(1), refl(2))) * (1 - ca);
      for (let z = 0; z < 3; z++) {
        const tint = mix(pale[z] * (1 - 0.42 * d ** 6) * mix(1, 0.62 + 0.38 * cz[z], low), cz[z] * 0.60 + 0.02, f);
        const g = Math.min(1, tint * al + refl(z)), fr = A.front[j + 3] / 255, over = Math.min(1, Math.max(0, B.rgb[j + z] / 255 - 0.235) * 1.55) * (1 - fr), a0 = (A.rgb[j + z] / 255) * (fr + (1 - fr) * (0.90 - 0.30 * d ** 5) * (z === 2 && cz[2] < 0.2 ? 0.62 : z === 1 ? 0.955 : 1)), c = (1 - (1 - a0) * (1 - over)) * ca + g * (1 - ca);
        q[j + z] = Math.min(255, (c / Math.max(oa, 1e-3)) * 255);
      }
      q[j + 3] = oa * 255;
    }
  }
  x.putImageData(img, 0, 0); const url = o.toDataURL('image/png'); r.dispose(); m.dispose(); return { url, n };
};
