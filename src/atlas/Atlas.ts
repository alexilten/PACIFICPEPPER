import { file } from '../state/host';
import * as THREE from 'three';
import { sauces } from '../content/sauces';
import { useStore, reducedMotion } from '../state/store';
import { extent, loadTerrain, toWorld, type Terrain } from './geo';
import geo from './geo.json';
import { terrainFrag, terrainVert } from './shaders';
import { buildLabels } from './labels';
import { Life } from './life';
import { paper } from './palette';
import { Garden } from '../botanicals';
import { drawScene, RIM, wobble } from './scenes';
import { VineJourney } from './journey';

const FOV = 16, TAN = Math.tan((FOV * Math.PI) / 360);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Critically damped follower: smooth, interruptible, never bounces. */
class Damped {
  v = 0; to: number;
  constructor(public x: number) { this.to = x; }
  step(dt: number, time: number) {
    const w = 2 / time, k = w * dt, e = 1 / (1 + k + 0.48 * k * k + 0.235 * k ** 3);
    const c = this.x - this.to, q = (this.v + w * c) * dt;
    this.v = (this.v - w * q) * e; this.x = this.to + (c + q) * e;
    return this.x;
  }
  snap(x = this.to) { this.x = this.to = x; this.v = 0; }
  get still() { return Math.abs(this.x - this.to) < 1e-3 && Math.abs(this.v) < 1e-3; }
}

export class Atlas {
  readonly zones = sauces.map((s, i) => {
    const [x, z] = toWorld(s.latitude, s.longitude);
    return { id: s.id, x, z, color: s.color, period: 5.2 + i * 0.73, phase: i * 0.37, amt: new Damped(0), lift: new Damped(0), dot: null as HTMLElement | null };
  });
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 10, 4000);
  private ink: CanvasRenderingContext2D;
  private terrain!: Terrain;
  private life!: Life;
  private garden = new Garden();
  private trail = new VineJourney();
  private labels: THREE.Mesh[] = [];
  private U!: Record<string, THREE.IUniform>;
  private w = 1; private h = 1; private portrait = false;
  private home = { x: 0, z: 0, k: 0.1 };
  private cx = new Damped(0); private cz = new Damped(0); private lk = new Damped(Math.log(0.1));
  private reveal = new Damped(0); private focus = new Damped(0); private live = new Damped(0.55);
  private px = new Damped(0); private py = new Damped(0);
  private ease = 0.42;
  private t = 0; private last = 0; private raf = 0; private frames: number[] = []; private dpr = 1;
  private pointers = new Map<number, { x: number; y: number }>();
  private drag: { x: number; y: number; moved: number; t: number; vx: number; vy: number; zone: string | null } | null = null;
  private pinch = 0; private tapTimer = 0; private leaveTimer = 0;
  private still = reducedMotion(); private dirty = 3;
  private off: (() => void)[] = [];

  constructor(private root: HTMLElement, gl: HTMLCanvasElement, ink: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    this.renderer.setClearColor('#F5F4EF');
    this.ink = ink.getContext('2d')!;
  }

  async load() {
    this.terrain = await loadTerrain(file('/geo/terrain.bin'));
    const nd = new Uint8Array(256 * 256 * 4);
    let s = 1337; for (let i = 0; i < nd.length; i++) { s = (Math.imul(s, 1103515245) + 12345) | 0; nd[i] = (s >>> 16) & 255; }
    const noise = new THREE.DataTexture(nd, 256, 256, THREE.RGBAFormat);
    noise.wrapS = noise.wrapT = THREE.RepeatWrapping; noise.minFilter = noise.magFilter = THREE.LinearFilter; noise.needsUpdate = true;

    this.U = {
      uGeo: { value: this.terrain.texture }, uNoise: { value: noise },
      uExtent: { value: new THREE.Vector4(extent.x0, extent.z0, extent.w, extent.h) }, uTexel: { value: new THREE.Vector2(1 / geo.width, 1 / geo.height) },
      uTime: { value: 0 }, uKmPx: { value: 0.1 }, uReveal: { value: 0 }, uFocus: { value: 0 }, uFocusCol: { value: new THREE.Color() }, uLife: { value: 0.5 },
    };
    const g = new THREE.PlaneGeometry(extent.w, extent.h); g.rotateX(-Math.PI / 2);
    const land = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: terrainVert, fragmentShader: terrainFrag, uniforms: this.U }));
    land.position.set(extent.x0 + extent.w / 2, 0, extent.z0 + extent.h / 2); land.frustumCulled = false;
    this.scene.add(land);
    this.labels = await buildLabels();
    this.labels.forEach((l) => this.scene.add(l));
    this.life = new Life(this.terrain);

    this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.resize(); this.cx.snap(); this.cz.snap(); this.lk.snap();
    this.lk.snap(Math.log(this.home.k * 1.05)); this.lk.to = Math.log(this.home.k);
    this.bind();
    useStore.getState().set({ ready: true });
    this.last = performance.now(); this.raf = requestAnimationFrame(this.frame);
  }

  // ---------------------------------------------------------------- framing
  private resize = () => {
    this.w = this.root.clientWidth; this.h = this.root.clientHeight;
    this.portrait = this.w / this.h < 0.82;
    this.home = this.portrait
      ? { x: -8, z: 1, k: clamp(52 / this.w, 0.06, 106 / this.h) }   // north up, close in; a finger does the rest
      : { x: 1, z: 7, k: Math.max(154 / this.w, 90 / this.h) };
    this.renderer.setPixelRatio(this.dpr); this.renderer.setSize(this.w, this.h, false);
    const d = Math.min(devicePixelRatio || 1, 2), c = this.ink.canvas;
    c.width = this.w * d; c.height = this.h * d;
    this.camera.aspect = this.w / this.h;
    this.compose(); this.dirty = 3;
  };

  /** Where the camera wants to be for the current state. */
  private compose() {
    const { selected, wandered, journey } = useStore.getState();
    if (journey) {   // step back until the island and the valley share the frame
      const k = this.portrait ? Math.max(80 / this.w, 122 / this.h) : Math.max(118 / this.w, 106 / this.h);
      this.cx.to = this.portrait ? 1 : -5; this.cz.to = this.portrait ? 16 : 1; this.lk.to = Math.log(k); this.ease = 0.75; return;
    }
    const z = this.zones.find((q) => q.id === selected);
    if (z) {
      const k = this.home.k * (this.portrait ? 0.62 : 0.46);
      const [fx, fy] = this.portrait ? [0.5, this.w > 760 ? 0.25 : 0.33] : this.w < 1000 ? [0.2, 0.62] : [0.205, 0.64];
      this.cx.to = z.x - (fx - 0.5) * this.w * k; this.cz.to = z.z - (fy - 0.5) * this.h * k; this.lk.to = Math.log(k);
      this.ease = 0.46;
    } else if (!wandered) { this.cx.to = this.home.x; this.cz.to = this.home.z; this.lk.to = Math.log(this.home.k); this.ease = 0.44; }
  }
  private bound() {
    if (this.portrait) {   // anywhere on the sheet, as long as the paper fills the screen
      const k = Math.exp(this.lk.to), hw = (this.w * k) / 2 + 3, hh = (this.h * k) / 2 + 3;
      this.cx.to = clamp(this.cx.to, Math.max(extent.x0 + hw, -64), Math.min(extent.x0 + extent.w - hw, 64));
      this.cz.to = clamp(this.cz.to, extent.z0 + hh, extent.z0 + extent.h - hh);
      return;
    }
    const s = clamp(Math.log(this.home.k / Math.exp(this.lk.to)) / Math.log(4), 0, 1);
    const long = 12 + 58 * s, lat = 8 + 34 * s;
    this.cx.to = clamp(this.cx.to, this.home.x - long, this.home.x + long);
    this.cz.to = clamp(this.cz.to, this.home.z - lat, this.home.z + lat);
  }
  recenter() { useStore.getState().set({ wandered: false }); this.compose(); this.dirty = 3; }

  private v3 = new THREE.Vector3();
  project = (x: number, z: number): [number, number] => {
    this.v3.set(x, 0, z).project(this.camera);
    return [(this.v3.x * 0.5 + 0.5) * this.w, (0.5 - this.v3.y * 0.5) * this.h];
  };

  /** Where a location shows on screen. On a phone, one that is out of view waits at the edge. */
  private spot(z: { x: number; z: number }): [number, number, boolean] {
    if (!this.portrait) return [...this.project(z.x, z.z), false];
    const place = (q: { x: number; z: number }): [number, number, boolean] => {
      const [x, y] = this.project(q.x, q.z), m = 6;
      return x > m && x < this.w - m && y > 84 && y < this.h - 40 ? [x, y, false] : [clamp(x, m, this.w - m), clamp(y, 84, this.h - 40), true];
    };
    const me = place(z); if (!me[2]) return me;
    // neighbours waiting on the same side keep a finger's width apart
    const queue = this.zones.map((q) => ({ q, p: place(q) })).filter((e) => e.p[2] && e.p[0] === me[0]).sort((a, b) => a.p[1] - b.p[1]);
    let y = -99; for (const e of queue) { y = Math.max(e.p[1], y + 54); if (e.q.x === z.x && e.q.z === z.z) break; }
    return [me[0], y, true];
  }
  private glideTo(id: string) {
    const z = this.zones.find((q) => q.id === id); if (!z || !this.portrait) return;
    const [x, , off] = this.spot(z); if (!off && x > 70 && x < this.w - 210) return;
    this.cx.to = z.x + (off ? 0.04 * this.w * Math.exp(this.lk.x) : 0); this.cz.to = z.z - 0.04 * this.h * Math.exp(this.lk.x); this.bound(); this.ease = 0.4; useStore.getState().set({ wandered: true });
  }

  // ---------------------------------------------------------------- input
  private zoneAt(x: number, y: number, touch: boolean) {
    const k = Math.exp(this.lk.x), reach = clamp(7.6 / k, touch ? 44 : 52, 150);
    let best: string | null = null, bd = reach;
    for (const z of this.zones) { const [a, b] = this.spot(z), d = Math.hypot(a - x, (b - y) * 1.1); if (d < bd) { bd = d; best = z.id; } }
    return best;
  }
  private pan(dx: number, dy: number) {
    const k = Math.exp(this.lk.x); this.cx.to -= dx * k; this.cz.to -= dy * k;
    this.bound(); this.ease = 0.09; useStore.getState().set({ wandered: true });
  }
  private zoom(f: number, x: number, y: number) {
    const k0 = Math.exp(this.lk.to), k1 = clamp(k0 * f, this.home.k * 0.22, this.home.k * 1.06), d = k0 - k1;
    this.cx.to += (x - this.w / 2) * d; this.cz.to += (y - this.h / 2) * d; this.lk.to = Math.log(k1);
    this.bound(); this.ease = 0.16; useStore.getState().set({ wandered: true });
  }
  private exploring() { const s = useStore.getState(); return s.phase === 'map' && !s.selected; }
  hover(id: string | null) { const s = useStore.getState(); if (s.hovered !== id && !s.selected) s.set({ hovered: id }); }

  /** Touch: the botanicals get their moment before the panel arrives. */
  choose(id: string, touch: boolean) {
    clearTimeout(this.tapTimer);
    const s = useStore.getState();
    if (!touch) return s.set({ hovered: id, selected: id });
    s.set({ hovered: id });
    this.tapTimer = window.setTimeout(() => { if (useStore.getState().hovered === id) useStore.getState().set({ selected: id }); }, this.still ? 250 : 1500);
  }

  private bind() {
    const el = this.root, on = <K extends keyof HTMLElementEventMap>(t: EventTarget, k: K | string, f: (e: any) => void, o?: AddEventListenerOptions) => { t.addEventListener(k, f, o); this.off.push(() => t.removeEventListener(k, f, o)); };
    on(window, 'resize', this.resize);
    on(el, 'pointerdown', (e: PointerEvent) => {
      if (!this.exploring()) return;
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.drag = this.pointers.size === 1 ? { x: e.clientX, y: e.clientY, moved: 0, t: performance.now(), vx: 0, vy: 0, zone: this.zoneAt(e.clientX, e.clientY, e.pointerType !== 'mouse') } : null;
      this.pinch = 0;
    });
    on(window, 'pointermove', (e: PointerEvent) => {
      if (e.pointerType === 'mouse') { this.px.to = (e.clientX / this.w) * 2 - 1; this.py.to = (e.clientY / this.h) * 2 - 1; }
      const p = this.pointers.get(e.pointerId);
      if (p && this.exploring()) {
        const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
        if (this.pointers.size === 2) {
          const [a, b] = [...this.pointers.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (this.pinch) this.zoom(this.pinch / d, (a.x + b.x) / 2, (a.y + b.y) / 2);
          this.pinch = d; this.pan(dx / 2, dy / 2);
        } else if (this.drag) {
          const D = this.drag; D.moved += Math.hypot(dx, dy);
          if (D.moved > 7) { el.classList.add('dragging'); this.pan(dx, dy); D.vx = D.vx * 0.6 + dx * 0.4; D.vy = D.vy * 0.6 + dy * 0.4; D.t = performance.now(); }
        }
        return;
      }
      if (e.pointerType !== 'mouse' || !this.exploring()) return;
      if ((e.target as HTMLElement).closest?.('.legend')) { clearTimeout(this.leaveTimer); el.classList.remove('over'); return; }   // the legend points for itself
      const over = (e.target as HTMLElement).closest?.('[data-ui]') ? null : this.zoneAt(e.clientX, e.clientY, false);
      el.classList.toggle('over', !!over);
      clearTimeout(this.leaveTimer);
      if (over) this.hover(over); else this.leaveTimer = window.setTimeout(() => this.exploring() && this.hover(null), 160);
    });
    const end = (e: PointerEvent) => {
      if (!this.pointers.delete(e.pointerId)) return;
      const D = this.drag; this.drag = null; el.classList.remove('dragging');
      if (!D || e.type === 'pointercancel') return;
      if (D.moved <= 7) {
        const touch = e.pointerType !== 'mouse';
        if (D.zone) this.choose(D.zone, touch); else if (touch) { clearTimeout(this.tapTimer); this.hover(null); }
      } else if (performance.now() - D.t < 60) { this.pan(D.vx * 9, D.vy * 9); this.ease = 0.3; }
    };
    on(window, 'pointerup', end); on(window, 'pointercancel', end);
    on(el, 'wheel', (e: WheelEvent) => {
      e.preventDefault(); if (!this.exploring()) return;
      const mouse = !e.ctrlKey && (e.deltaMode === 1 || (e.deltaX === 0 && Math.abs(e.deltaY) >= 80 && Number.isInteger(e.deltaY)));
      if (e.ctrlKey || mouse) this.zoom(Math.exp(clamp(e.deltaY, -120, 120) * (mouse ? 0.0022 : 0.011)), e.clientX, e.clientY);
      else this.pan(-e.deltaX, -e.deltaY);
    }, { passive: false });
    on(window, 'keydown', (e: KeyboardEvent) => {
      if (!this.exploring() || (e.target as HTMLElement).closest?.('dialog')) return;
      const s = 70, k = ({ ArrowLeft: [s, 0], ArrowRight: [-s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] } as Record<string, number[]>)[e.key];
      if (k) { this.pan(k[0], k[1]); this.ease = 0.25; }
      else if (e.key === '+' || e.key === '=') this.zoom(0.8, this.w / 2, this.h / 2);
      else if (e.key === '-') this.zoom(1.25, this.w / 2, this.h / 2);
      else if (e.key === '0') this.recenter();
    });
    on(document, 'visibilitychange', () => { cancelAnimationFrame(this.raf); if (!document.hidden) { this.last = performance.now(); this.raf = requestAnimationFrame(this.frame); } });
    this.off.push(useStore.subscribe((s, p) => {
      if (s.hovered && s.hovered !== p.hovered && !s.selected) this.glideTo(s.hovered);
      if (s.selected !== p.selected) { clearTimeout(this.tapTimer); this.compose(); }
      if (s.phase !== p.phase || s.journey !== p.journey || (p.wandered && !s.wandered)) this.compose();
      this.dirty = 3;
    }));
  }

  // ---------------------------------------------------------------- frame
  private frame = (now: number) => {
    this.raf = requestAnimationFrame(this.frame);
    const raw = (now - this.last) / 1000; this.last = now;
    const dt = Math.min(raw, 0.05);
    this.tune(raw);
    this.update(dt);
  };

  /** Step the resolution down if this machine is struggling. */
  private tune(raw: number) {
    if (raw > 0.25 || this.t < 2) return;
    this.frames.push(raw);
    if (this.frames.length < 50) return;
    const mid = this.frames.sort((a, b) => a - b)[25]; this.frames = [];
    if (mid > 0.0215 && this.dpr > 0.85) { this.dpr = Math.max(0.8, this.dpr * 0.8); this.renderer.setPixelRatio(this.dpr); this.renderer.setSize(this.w, this.h, false); }
  }

  update(dt: number) {
    const S = useStore.getState(), U = this.U;
    const map = S.phase === 'map', tracing = S.journey;
    this.t += this.still ? 0 : dt;
    this.reveal.to = map ? 1 : S.phase === 'narrative' ? 0.22 : 0.12;
    this.live.to = this.still ? 0 : map ? 1 : 0.6;
    this.focus.to = tracing ? 0.62 : S.selected ? 1 : 0;
    const active = tracing ? null : S.selected ?? (map ? S.hovered : null);
    let moving = !this.cx.still || !this.cz.still || !this.lk.still || !this.reveal.still || !this.focus.still;
    this.zones.forEach((z) => {
      z.amt.to = tracing ? (z.id === S.selected ? 1.25 : 0.16) : active && active !== z.id ? (S.selected ? 0.2 : 0.42) : 1;
      z.lift.to = active === z.id ? 1 : 0;
      z.amt.step(dt, 0.3); z.lift.step(dt, 0.42); moving ||= !z.amt.still || !z.lift.still;
    });
    moving = this.garden.step(dt, map ? active : null, this.still) || moving;
    moving = this.trail.step(dt, tracing, this.still) || moving;
    if (this.still && !moving && this.dirty-- <= 0) return;

    const snap = this.still && this.ease > 0.2 ? 0.05 : this.ease;
    this.cx.step(dt, snap); this.cz.step(dt, snap); this.lk.step(dt, snap);
    this.reveal.step(dt, this.still ? 0.15 : 0.7); this.focus.step(dt, 0.4); this.live.step(dt, 1);
    this.px.step(dt, 0.5); this.py.step(dt, 0.5);

    const k = Math.exp(this.lk.x), D = (k * this.h) / (2 * TAN), par = this.still ? 0 : 1;
    const az = this.px.x * 0.012 * par, tilt = 0;
    const ux = Math.sin(az), uz = -Math.cos(az), ct = Math.cos(tilt), st = Math.sin(tilt);
    this.camera.position.set(this.cx.x - ux * st * D, ct * D, this.cz.x - uz * st * D);
    this.camera.up.set(ux, 0, uz); this.camera.lookAt(this.cx.x, 0, this.cz.x);
    this.camera.near = D * 0.6; this.camera.far = D * 1.7; this.camera.updateProjectionMatrix(); this.camera.updateMatrixWorld();
    
    U.uTime.value = this.t + 40; U.uKmPx.value = k; U.uReveal.value = this.reveal.x; U.uFocus.value = this.focus.x; U.uLife.value = this.live.x;
    const f = this.zones.find((z) => z.id === S.selected);
    if (f) { U.uFocusCol.value.setStyle(f.color, ''); }
    const near = clamp((k / this.home.k - 0.3) / 0.45, 0, 1);
    for (const l of this.labels) (l.material as THREE.ShaderMaterial).uniforms.uAlpha.value = l.userData.alpha * clamp((this.reveal.x - 0.3) / 0.7, 0, 1) * (0.25 + 0.75 * near) * (1 - this.focus.x * 0.8);
    this.renderer.render(this.scene, this.camera);

    // ink layer
    const c = this.ink, d = c.canvas.width / this.w;
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, this.w, this.h);
    this.life.setFocus(active, this.t);
    const unit = clamp(Math.min(this.w, this.h * 1.3) / 1150, 0.62, 1.15), zoom = this.home.k / k, plant = zoom ** 0.6 * unit;
    const clear = this.zones.map((z): [number, number, number, number] => { const [x, y] = this.project(z.x, z.z); return [x, y - 30 * plant * 0.8, 262 * plant * 0.8, this.garden.amount(z.id)]; }).filter((q) => q[3] > 0);
    const shown = clamp(0.2 + this.reveal.x * 0.8, 0, 1) * (1 - this.focus.x * 0.66);
    const view = { project: this.project, kmPx: k, w: this.w, h: this.h, portrait: this.portrait, s: (this.portrait ? 0.78 : unit * 1.12) * zoom ** 0.7 };
    // one even veil, so shapes never show through each other as the drawing steps back
    const veil = (keep: number) => { if (keep > 0.995) return; c.save(); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 1 - keep; c.fillRect(0, 0, this.w, this.h); c.restore(); };
    this.life.ground(c, view, this.t);
    veil(1 - 0.3 * Math.max(0, ...clear.map((q) => q[3])));
    this.rings(c, k, plant, false);
    this.life.draw(c, view, this.t, clear);
    veil(shown); this.rings(c, k, plant, true);
    for (const [i, z] of this.zones.entries()) {
      const [x, y, off] = this.spot(z);
      if (z.dot) { z.dot.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`; z.dot.classList.toggle('off', off); }
      if (off) continue;
      drawScene(c, z.id, x, y, plant * 0.8, this.garden.stage(z.id), this.t, z.color, i); this.garden.draw(c, z.id, x, y, plant, this.t);
    }
    this.trail.draw(c, this.project, plant, this.t);
  }

  /**
   * The locations: flat concentric rings leaving a solid dot, one ink each. Chosen, a location opens
   * into a plain disc of paper for its botanicals, and the rings thin out behind them.
   */
  private rings(c: CanvasRenderingContext2D, k: number, plant: number, open: boolean) {
    const N = 4;
    this.zones.forEach((z, i) => {
      const L = z.lift.x; if (L > 0.004 !== open) return;
      const [x, y, off] = this.spot(z), base = off ? 30 : clamp(7.2 / k, 44, 110), R = base + (Math.max(base, RIM * plant * 0.8) - base) * L, drift = this.still ? 0.35 : (this.t / (z.period * 2.4) + z.phase) % 1;
      const ring = (r: number, j: number) => { c.beginPath(); for (let a = 0; a <= 72; a++) { const q = (a / 72) * Math.PI * 2, d = r * wobble(q, i, j); c[a ? 'lineTo' : 'moveTo'](x + Math.cos(q) * d, y + Math.sin(q) * d); } c.closePath(); };
      const map = 0.45 + 0.55 * this.reveal.x; c.strokeStyle = z.color;
      if (L > 0.01) { c.globalAlpha = 0.94 * Math.min(1, L * 1.6); c.fillStyle = paper; ring(R, 0); c.fill(); c.globalAlpha = L; c.lineWidth = 1.6; c.stroke(); }
      for (let j = 0; j <= N; j++) {
        const u = (j + drift) / (N + 0.4); if (u >= 1) continue;
        const w = 3.4 * (1 - u) ** 0.8 * Math.min(1, u * 7) * Math.sqrt(base / 74) * (1 - L * 0.45); if (w < 0.25) continue;
        c.lineWidth = Math.max(0.9, w); c.globalAlpha = Math.min(1, w / 0.9) * z.amt.x * map * (1 - L * 0.62); ring(R * u, j); c.stroke();
      }
      c.globalAlpha = 1;
    });
  }

  /** Test hooks: jump the clock, trigger a discovery. */
  debug = { skip: (s: number) => { for (let i = 0; i < s * 20; i++) this.update(0.05); }, moment: (id: string) => this.life.start(id, this.t), stats: () => ({ dpr: this.dpr, info: this.renderer.info.render }) };

  dispose() { cancelAnimationFrame(this.raf); this.off.forEach((f) => f()); this.renderer.dispose(); }
}
