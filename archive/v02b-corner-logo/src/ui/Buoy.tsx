import { useEffect, useRef, useState } from 'react';
import type { BuoyReport, Reading } from '../../server/buoy';
import { reducedMotion } from '../state/store';

const POINTS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
const clock = (iso: string) => new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(new Date(iso));
const show = (r: Reading | null, f: (v: number) => string) => (r ? f(r.value) : null);

/** A small instrument, not a weather widget. It shows what Station 46053 last reported and nothing else. */
export function Buoy() {
  const [report, setReport] = useState<BuoyReport | null>(null), [state, setState] = useState<'reading' | 'live' | 'silent'>('reading');
  const trace = useRef<SVGPathElement>(null);
  useEffect(() => {
    let on = true;
    const ask = () => fetch('/api/buoy').then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((d: BuoyReport) => { if (on) { setReport(d); setState('live'); } }).catch(() => { if (on) { setReport(null); setState('silent'); } });
    ask(); const id = setInterval(ask, 10 * 60e3);
    return () => { on = false; clearInterval(id); };
  }, []);

  // The line is the sea at the buoy: real height and period when reported, level when not.
  const h = report?.wave?.value ?? 0, T = report?.period?.value ?? 0;
  useEffect(() => {
    let raf = 0; const amp = h && T ? Math.min(9, 2 + h * 2.6) : 0, still = reducedMotion();
    const draw = (now: number) => {
      const t = still ? 0 : now / 1000; let d = '';
      for (let x = 0; x <= 300; x += 4) d += `${x ? 'L' : 'M'}${x} ${(12 + Math.sin((x / 300) * Math.PI * 2 * (30 / Math.max(6, T)) - (t * Math.PI * 2) / Math.max(4, T)) * amp).toFixed(2)}`;
      trace.current?.setAttribute('d', d); if (amp && !still) raf = requestAnimationFrame(draw);
    };
    draw(performance.now()); return () => cancelAnimationFrame(raf);
  }, [h, T]);

  const dir = report?.direction ? POINTS[Math.round(report.direction.value / 22.5) % 16] : '';
  const rows: [string, string | null][] = [
    ['Swell', show(report?.wave ?? null, (v) => `${(v * 3.28084).toFixed(1)} ft`)],
    ['Period', show(report?.period ?? null, (v) => `${v.toFixed(0)} sec`)],
    ['Temperature', show(report?.water ?? null, (v) => `${(v * 1.8 + 32).toFixed(1)}° F`)],
    ['Wind', show(report?.wind ?? null, (v) => `${(v * 1.94384).toFixed(0)} kt ${dir}`.trim())],
  ];
  return (
    <section className="buoy" aria-label="Live ocean conditions" aria-busy={state === 'reading'}>
      <header><b>46053</b><span>East Santa Barbara</span><i className={state} aria-hidden="true" /></header>
      <svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path ref={trace} className={h && T ? '' : 'level'} /></svg>
      <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className={v ? '' : 'none'}>{v ?? (state === 'reading' ? '…' : 'Not reporting')}</dd></div>)}</dl>
      <p aria-live="polite">{state === 'live' ? `Observed ${clock(report!.observed)}. NOAA.` : state === 'reading' ? 'Reading the station.' : 'The station can’t be reached right now. Readings return when it does.'}</p>
    </section>
  );
}
