import { useEffect, useRef } from 'react';
import { site } from '../content/site';
import { useStore } from '../state/store';

/**
 * One lockup, three positions: centred on arrival, heading the narrative,
 * then resting in the corner. It is the same element throughout, so the
 * brand visibly becomes the introduction.
 */
export function Brand() {
  const { phase, ready, selected, set, dismissNarrative } = useStore();
  const open = phase === 'narrative', cta = useRef<HTMLElement>(null), mark = useRef<HTMLButtonElement>(null);
  // every visit opens on the introduction: the name alone for a moment, then the page it heads
  useEffect(() => { if (phase !== 'arrival' || !ready) return; const t = setTimeout(() => set({ phase: 'narrative' }), 1500); return () => clearTimeout(t); }, [phase, ready, set]);
  useEffect(() => {
    if (!open) return;
    const back = mark.current, t = setTimeout(() => cta.current?.focus({ preventScroll: true }), 500);
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { dismissNarrative(); back?.focus({ preventScroll: true }); } };
    addEventListener('keydown', key);
    return () => { clearTimeout(t); removeEventListener('keydown', key); };
  }, [open, dismissNarrative]);

  return (
    <>
      <div className="veil" onClick={dismissNarrative} aria-hidden="true" />
      <section className="narrative" ref={cta} tabIndex={-1} role="dialog" aria-label="About the project" inert={!open} data-ui>
        <div className="copy">
          <h1>{site.headline}</h1>
          {site.intro.map((p) => <p key={p.slice(0, 12)}>{p}</p>)}
          <footer>
            <span>{site.collection}</span>
            <button onClick={dismissNarrative}>{site.continue}</button>
          </footer>
        </div>
      </section>
      <button
        ref={mark} className="brand" data-ui inert={open}
        onClick={() => set({ phase: 'narrative', selected: null, hovered: null })}
        aria-label={`${site.brand}, ${site.series}, ${site.when}. ${phase === 'arrival' ? 'Explore the project' : 'About the project'}`}
        tabIndex={selected ? -1 : 0} aria-hidden={!!selected}
      >
        <strong>{site.brand}</strong>
        <span>{site.series} <i>{site.when}</i></span>
        <em>{site.enter}</em>
      </button>
    </>
  );
}
