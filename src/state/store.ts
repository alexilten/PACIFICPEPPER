import { create } from 'zustand';

export type Phase = 'arrival' | 'narrative' | 'map';
interface State {
  phase: Phase;
  ready: boolean;
  /** Location whose botanicals are growing. */
  hovered: string | null;
  /** Location whose product panel is open. */
  selected: string | null;
  /** Field Notes are unfolded in the open panel. */
  notes: boolean;
  /** Tracing the vine from the island to Ballard Canyon. */
  journey: boolean;
  /** The visitor has moved away from the composed view. */
  wandered: boolean;
  set: (p: Partial<State>) => void;
  dismissNarrative: () => void;
}

const KEY = 'coastal-works.visited';
const params = new URLSearchParams(location.search);
const visited = (() => {
  try { return !params.has('intro') && !!localStorage.getItem(KEY); } catch { return false; }
})();

export const useStore = create<State>((set) => ({
  phase: visited ? 'map' : 'arrival',
  ready: false,
  hovered: null,
  selected: null,
  notes: false,
  journey: false,
  wandered: false,
  set,
  dismissNarrative: () => {
    try { localStorage.setItem(KEY, '1'); } catch { /* private mode */ }
    set({ phase: 'map' });
  },
}));

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
