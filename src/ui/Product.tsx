import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { sauces, coordinates, type Sauce } from '../content/sauces';
import { useStore } from '../state/store';
import { FieldNotes } from './FieldNotes';
import { file } from '../state/host';
import { useBag, usd } from '../commerce/bag';

const list = (a: string[]) => { const t = a.join(', ') + '.'; return t[0].toUpperCase() + t.slice(1); };

export function Product() {
  const { selected, notes, journey, set } = useStore();
  const [shown, setShown] = useState<Sauce | null>(null);
  const panel = useRef<HTMLElement>(null), swipe = useRef<{ y: number; d: number } | null>(null);
  const story = useRef<HTMLDivElement>(null), [seen, setSeen] = useState(false);
  const open = !!selected && !journey;
  // keep the notes in place while they fold away
  useEffect(() => { if (notes) { setSeen(true); return; } story.current?.scrollTo({ top: 0, behavior: 'smooth' }); const t = setTimeout(() => setSeen(false), 700); return () => clearTimeout(t); }, [notes]);
  useEffect(() => { const s = sauces.find((q) => q.id === selected); if (s) setShown(s); }, [selected]);
  const close = () => { const id = selected; set({ selected: null, hovered: null, notes: false }); requestAnimationFrame(() => (document.querySelector(`[data-flat="${id}"]`) as HTMLElement)?.focus({ preventScroll: true })); };
  const step = (n: number) => { const i = sauces.findIndex((q) => q.id === selected), s = sauces[(i + n + sauces.length) % sauces.length]; set({ selected: s.id, hovered: s.id, notes: false }); };

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => panel.current?.focus({ preventScroll: true }), 350);
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { if (notes) set({ notes: false }); else close(); } if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); };
    const move = (e: globalThis.PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      panel.current?.style.setProperty('--mx', String((e.clientX / innerWidth) * 2 - 1));
      panel.current?.style.setProperty('--my', String((e.clientY / innerHeight) * 2 - 1));
    };
    addEventListener('keydown', key); addEventListener('pointermove', move);
    return () => { clearTimeout(t); removeEventListener('keydown', key); removeEventListener('pointermove', move); };
  });

  const drag = (e: PointerEvent, k: 'down' | 'move' | 'up') => {
    if (e.pointerType === 'mouse') return;
    const el = panel.current!;
    if (k === 'down') { if (el.scrollTop <= 0) swipe.current = { y: e.clientY, d: 0 }; return; }
    const s = swipe.current; if (!s) return;
    if (k === 'move') { s.d = Math.max(0, e.clientY - s.y); el.style.transition = 'none'; el.style.translate = `0 ${s.d}px`; return; }
    swipe.current = null; el.style.transition = ''; el.style.translate = ''; if (s.d > 90) close();
  };

  const s = shown;
  return (
    <>
      <div className={`scrim ${selected ? 'open' : ''}`} onClick={() => (journey ? set({ journey: false }) : close())} aria-hidden="true" />
      <section
        ref={panel} tabIndex={-1} className={`product ${open ? 'open' : ''} ${notes ? 'reading' : ''}`} role="dialog" aria-label={s?.location} inert={!open} data-ui
        style={{ '--c': s?.color } as CSSProperties}
      >
        <div className="grip" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag(e, 'down'); }} onPointerMove={(e) => drag(e, 'move')} onPointerUp={(e) => drag(e, 'up')} onPointerCancel={(e) => drag(e, 'up')} />
        <button className="close" onClick={close} aria-label="Close and return to the map">
          <svg viewBox="0 0 20 20" width="18" height="18" stroke="currentColor" strokeWidth="1.1"><path d="M4 4l12 12M16 4L4 16" /></svg>
        </button>
        {s && (
          <div className="inside" key={s.id}>
            <figure><img src={file(s.bottleAsset)} alt={`5 ounce bottle of ${s.ingredients.join(', ')} sauce with a white Coastal Works label`} width={520} height={1656} draggable={false} /></figure>
            <div className="story" ref={story}>
              <p className="coords"><i />{coordinates(s)}</p>
              <h2>{s.location}{s.region && <small>{s.region}</small>}</h2>
              <div className="fold sauce" inert={notes}>
                <div>
                  <h3>{s.ingredients.map((q) => <span key={q}>{q}</span>)}</h3>
                  <p className="tag-line">{s.tagline}</p>
                  <p className="tale">{s.introduction}</p>
                  <dl>
                    <div><dt>Profile</dt><dd>{list(s.flavorProfile)}</dd></div>
                    <div><dt>Heat</dt><dd className="heat" role="img" aria-label={`${s.heat} out of 5`}>{[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= s.heat ? 'on' : ''} />)}</dd></div>
                  </dl>
                </div>
              </div>
              <button className="open-notes" aria-expanded={notes} aria-controls="field-notes" onClick={() => set({ notes: !notes })}><span>{notes ? 'Close Field Notes' : 'Field Notes'}</span><i aria-hidden="true" /></button>
              <div className="fold field" id="field-notes" inert={!notes}><div>{(notes || seen) && <FieldNotes s={s} />}</div></div>
              <dl className="pairs">
                <div><dt>Pairs with</dt><dd>{list(s.pairings)}</dd></div>
                {s.allergens && <div><dt>Contains</dt><dd>{list(s.allergens)}</dd></div>}
              </dl>
              <button className="buy" onClick={() => useBag.getState().add(s.id)}><span>Add to bag</span><span>{usd(s.price * 100)}</span></button>
              <footer>
                <span>{s.volume}</span>
                <nav aria-label="Other locations">
                  <button onClick={() => step(-1)} aria-label="Previous location">←</button>
                  <button onClick={() => step(1)} aria-label="Next location">→</button>
                </nav>
              </footer>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
