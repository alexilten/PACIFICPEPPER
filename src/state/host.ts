import type { BuoyReport, Reading } from '../../server/buoy';

/** Where things live. On GitHub Pages the site sits in a sub-folder and has no server of its own. */
const BASE = import.meta.env.BASE_URL, STATIC = import.meta.env.MODE === 'pages';
export const file = (path: string) => BASE + path.replace(/^\//, '');
const json = (url: string) => fetch(url, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : Promise.reject(r.status)));

const FRESH = 3 * 3600e3;
/**
 * The same station through IOOS, the federal ocean-data network, which does let a web page ask. Rows run
 * oldest to newest with null for anything not reported, and each figure keeps the time it was measured.
 */
const IOOS = 'https://erddap.sensors.ioos.us/erddap/tabledap/wmo_46053.json?time,wind_speed,wind_from_direction,sea_surface_temperature,sea_surface_wave_significant_height,sea_surface_wave_period_at_variance_spectral_density_maximum&time%3E=now-3hours';
async function direct(): Promise<BuoyReport> {
  const r = await fetch(IOOS, { signal: AbortSignal.timeout(9000) }); if (!r.ok) throw new Error(`IOOS ${r.status}`);
  const rows = ((await r.json()).table.rows as [string, ...(number | null)[]][]).filter((q) => q.slice(1).some((v) => v !== null)).reverse();
  if (!rows.length) throw new Error('46053: no recent observations');
  const last = (i: number): Reading | null => { const q = rows.find((k) => typeof k[i] === 'number'); return q ? { value: q[i] as number, at: q[0] } : null; };
  const wind = last(1), direction = last(2);
  return { station: '46053', observed: rows[0][0], wind, direction: direction?.at === wind?.at ? direction : null, water: last(3), wave: last(4), period: last(5), checked: new Date().toISOString() };
}
/** Pages asks the network itself and falls back to the report saved at the last publish. Past three hours old, neither is shown. */
export const getBuoy = (): Promise<BuoyReport> => (STATIC ? direct().catch(() => json(file('live/buoy.json'))) : json('/api/buoy')).then((d) => (Date.now() - Date.parse(d.observed) < FRESH ? d : Promise.reject('stale')));
export const getRate = (): Promise<number> => (STATIC ? json('https://api.coinbase.com/v2/prices/BTC-USD/spot').then((d) => Number(d.data.amount)) : json('/api/rate').then((d) => d.usd)).then((n) => (n > 0 ? n : Promise.reject('no rate')));
