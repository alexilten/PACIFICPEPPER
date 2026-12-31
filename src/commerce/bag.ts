import { create } from 'zustand';
import { sauces } from '../content/sauces';

/**
 * PREVIEW: nothing here can take money. When payments go live the browser sends only ids and
 * quantities; the server prices the bag from its own copy of sauces.ts.
 */
export const PREVIEW = true;
export type Step = 'bag' | 'apple' | 'address' | 'invoice' | 'receipt';
export type Lines = Record<string, number>;
interface Bag { open: boolean; step: Step; lines: Lines; paid: Lines; rail: 'apple' | 'bitcoin'; add: (id: string) => void; set: (p: Partial<Bag>) => void; change: (id: string, n: number) => void; settle: (rail: 'apple' | 'bitcoin') => void }

const KEY = 'coastal-works.bag', MAX = 12;
const load = (): Lines => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? '{}'); return Object.fromEntries(sauces.flatMap((s) => { const n = Math.floor(Number(v[s.id])); return n > 0 ? [[s.id, Math.min(MAX, n)]] : []; })); } catch { return {}; } };
const keep = (lines: Lines) => { try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* private mode */ } return lines; };

export const useBag = create<Bag>((set, get) => ({
  open: false, step: 'bag', lines: load(), paid: {}, rail: 'apple', set,
  add: (id) => { get().change(id, (get().lines[id] ?? 0) + 1); set({ open: true, step: 'bag' }); },
  change: (id, n) => { const lines = { ...get().lines }; if (n > 0) lines[id] = Math.min(MAX, n); else delete lines[id]; set({ lines: keep(lines) }); },
  settle: (rail) => set({ paid: get().lines, lines: keep({}), rail, step: 'receipt' }),
}));
export const count = (l: Lines) => Object.values(l).reduce((a, n) => a + n, 0);
/** Whole cents, so sums never drift. */
export const subtotal = (l: Lines) => sauces.reduce((a, s) => a + Math.round(s.price * 100) * (l[s.id] ?? 0), 0);
export const usd = (cents: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);
export const toSats = (cents: number, rate: number) => Math.ceil((cents / 100 / rate) * 1e8);
