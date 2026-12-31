import { useEffect, useRef, useState } from 'react';
import print from '../atlas/print.json';
import { Atlas } from '../atlas/Atlas';
import { sauces, coordinates } from '../content/sauces';
import { site } from '../content/site';
import { useStore } from '../state/store';
import { Brand } from './Brand';
import { Product } from './Product';
import { CartIcon } from './CartIcon';

type Prints = Record<'landscape' | 'portrait', Record<string, number[]>>;

export function App() {
  const root = useRef<HTMLDivElement>(null), gl = useRef<HTMLCanvasElement>(null), ink = useRef<HTMLCanvasElement>(null);
  const atlas = useRef<Atlas | null>(null), dots = useRef<Record<string, HTMLElement | null>>({});
  const [flat, setFlat] = useState(false);
  const { phase, ready, hovered, selected, wandered } = useStore();

  useEffect(() => {
    let a: Atlas | null = null;
    try {
      a = new Atlas(root.current!, gl.current!, ink.current!);
      atlas.current = a;
      a.zones.forEach((z) => (z.dot = dots.current[z.id] ?? null));
      a.load().catch((e) => { console.error(e); setFlat(true); });
      if (import.meta.env.DEV) (window as any).atlas = a;
    } catch (e) { console.warn('WebGL unavailable, showing the printed map', e); setFlat(true); }
    return () => a?.dispose();
  }, []);
  useEffect(() => { if (flat) useStore.getState().set({ ready: true }); }, [flat]);

  const on = phase === 'map';
  return (
    <main className={`app phase-${phase} ${ready ? 'ready' : ''} ${selected ? 'has-product' : ''} ${flat ? 'flat' : ''}`}>
      <div className="atlas" ref={root}>
        <canvas ref={gl} aria-hidden="true" />
        <canvas ref={ink} className="ink" aria-hidden="true" />
        <nav className="dots" aria-label="Five locations" inert={!on || !!selected}>
          {sauces.map((s) => (
            <button
              key={s.id}
              ref={(el) => { dots.current[s.id] = el; }}
              className={`dot ${hovered === s.id ? 'is-on' : hovered ? 'is-quiet' : ''} ${selected === s.id ? 'is-open' : ''}`}
              style={{ '--c': s.color, '--lx': (print as Prints).landscape[s.id]?.[0], '--ly': (print as Prints).landscape[s.id]?.[1], '--px': (print as Prints).portrait[s.id]?.[0], '--py': (print as Prints).portrait[s.id]?.[1] } as React.CSSProperties}
              data-flat={s.id}
              aria-label={`${s.location}, ${coordinates(s)}. ${s.ingredients.join(', ')}`}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && useStore.getState().set({ hovered: s.id })}
              onBlur={() => !useStore.getState().selected && useStore.getState().set({ hovered: null })}
              onClick={(e) => { if (e.detail === 0 || flat) useStore.getState().set({ hovered: s.id, selected: s.id }); }}
            >
              <i />
              <span className="tag">
                <b>{coordinates(s)}</b>
                <em>{s.location}</em>
              </span>
            </button>
          ))}
        </nav>
      </div>
      <Brand />
      <CartIcon />
      <button className={`recenter ${on && wandered && !selected ? 'show' : ''}`} data-ui onClick={() => atlas.current?.recenter()} aria-label="Restore the original view" tabIndex={on && wandered && !selected ? 0 : -1}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.1"><circle cx="12" cy="12" r="6.5" /><path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5" /></svg>
      </button>
      <span className="north" aria-hidden="true"><svg viewBox="0 0 34 12" width="34" height="12" fill="none" stroke="currentColor"><path d="M1 6h26M23 2.5L27.5 6 23 9.5" /></svg>N</span>
      <Product />
      <p className="sr" aria-live="polite">{on && !selected ? site.collection : ''}</p>
    </main>
  );
}
