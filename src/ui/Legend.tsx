import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { sauces } from '../content/sauces';
import { useStore } from '../state/store';

/**
 * The map's legend, headed by the brand (Brand.tsx rests on top of this box). It names no place and
 * no sauce, only a colour and a taste, and lets the map answer. On phones it folds to a row of dots.
 */
export function Legend({ choose }: { choose: (id: string, touch: boolean) => void }) {
  const { phase, selected, hovered, set } = useStore(), [open, setOpen] = useState(false), keyed = useRef(false);
  const on = phase === 'map' && !selected;
  useEffect(() => { if (!on) setOpen(false); }, [on]);
  return (
    <aside className={`legend ${on ? 'show' : ''} ${open ? 'unfolded' : ''}`} inert={!on} aria-label="Legend" data-ui>
      <button className="unfold" aria-expanded={open} aria-label={open ? 'Fold the legend' : 'Unfold the legend'} onClick={() => setOpen(!open)}>
        {sauces.map((s) => <i key={s.id} style={{ '--c': s.color } as CSSProperties} />)}<b aria-hidden="true" />
      </button>
      <ul onPointerLeave={(e) => e.pointerType === 'mouse' && !useStore.getState().selected && set({ hovered: null })}>
        {sauces.map((s, i) => (
          <li key={s.id} style={{ '--c': s.color, '--i': i } as CSSProperties}>
            <button
              className={hovered === s.id ? 'is-on' : hovered ? 'is-quiet' : ''} aria-label={`${s.legend}. ${s.location}`}
              onPointerEnter={(e) => e.pointerType === 'mouse' && on && set({ hovered: s.id })}
              onFocus={(e) => { keyed.current = e.currentTarget.matches(':focus-visible'); if (keyed.current) set({ hovered: s.id }); }}
              onBlur={() => keyed.current && !useStore.getState().selected && set({ hovered: null })}
              onClick={(e) => { const touch = (e.nativeEvent as PointerEvent).pointerType === 'touch'; setOpen(false); choose(s.id, touch); }}
            ><i />{s.legend}</button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
