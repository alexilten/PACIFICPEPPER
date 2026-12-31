import { Fragment, useEffect, useRef } from 'react';
import type { Sauce } from '../content/sauces';
import { scenes } from '../atlas/scenes';
import { site } from '../content/site';
import { reducedMotion, useStore } from '../state/store';
import { Buoy } from './Buoy';

/** The strip of coast at the head of the notes, drawn with the same figures as the map. */
function Strip({ s }: { s: Sauce }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!, c = el.getContext('2d')!, still = reducedMotion(); let raf = 0, t0 = performance.now();
    const draw = (now: number) => {
      const w = el.clientWidth, h = el.clientHeight, d = Math.min(2, devicePixelRatio || 1);
      if (el.width !== Math.round(w * d)) { el.width = Math.round(w * d); el.height = Math.round(h * d); }
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.lineCap = c.lineJoin = 'round'; c.globalAlpha = 1;
      scenes[s.botanicalAsset]?.strip(c, w, h, still ? 7 : (now - t0) / 1000 + 3, s.color); c.globalAlpha = 1;
      if (!still) raf = requestAnimationFrame(draw);
    };
    draw(t0); return () => cancelAnimationFrame(raf);
  }, [s]);
  return <canvas ref={ref} className="strip" aria-hidden="true" />;
}

export function FieldNotes({ s }: { s: Sauce }) {
  const f = s.fieldNotes, set = useStore((q) => q.set);
  return (
    <div className="notes">
      <Strip s={s} />
      <p className="when"><span>{s.landscape}</span>{f.historicalPeriod && <span>{f.historicalPeriod}</span>}</p>
      <h3>{f.title}</h3>
      {f.narrative.map((p, i) => (
        <Fragment key={p.slice(0, 16)}>
          <p>{p}</p>
          {/* each sits with the paragraph it belongs to */}
          {f.specialInteraction === 'liveBuoy' && i === 0 && <Buoy />}
          {f.specialInteraction === 'vineJourney' && i === f.narrative.length - 2 && <button className="trace" onClick={() => set({ journey: true })}>{site.journey.action}</button>}
        </Fragment>
      ))}
      <p className="sources">{f.references.map((r, i) => <span key={r.url}>{i ? ' · ' : 'Sources: '}<a href={r.url} target="_blank" rel="noreferrer">{r.title}</a></span>)}<span className="map-by">{site.credit.by}<a href={site.credit.url} target="_blank" rel="noreferrer">{site.credit.osm}</a></span></p>
    </div>
  );
}

/** What remains on screen while the vine is traced: two sentences and the way back. */
export function Journey() {
  const { journey, set } = useStore(), back = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!journey) return;
    const t = setTimeout(() => back.current?.focus({ preventScroll: true }), 600);
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); set({ journey: false }); } };
    addEventListener('keydown', key, true); return () => { clearTimeout(t); removeEventListener('keydown', key, true); };
  }, [journey, set]);
  const j = site.journey;
  return (
    <section className={`journey ${journey ? 'open' : ''}`} inert={!journey} aria-label="Trace the vine" data-ui>
      <h3>{j.title}</h3><p>{j.text}</p><small>{j.note}</small>
      <button ref={back} onClick={() => set({ journey: false })}>← {j.back}</button>
    </section>
  );
}
