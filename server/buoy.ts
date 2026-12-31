/**
 * Live readings from NOAA Station 46053. NOAA sends no CORS header, so the page asks this small
 * function instead. It is a plain web-standard handler: Vite runs it in development (vite.config.ts)
 * and any edge or serverless host can run it unchanged. It never fills in a value: what the station
 * did not report comes back as null.
 */
export interface Reading { value: number; at: string }
export interface BuoyReport { station: string; observed: string; wave: Reading | null; period: Reading | null; water: Reading | null; wind: Reading | null; direction: Reading | null; checked: string }

const STATION = '46053', SOURCE = `https://www.ndbc.noaa.gov/data/realtime2/${STATION}.txt`;
const KEEP = 10 * 60e3;       // NOAA's own cache window
const FRESH = 3 * 3600e3;     // older than this is not "current"
let cache: { at: number; body: BuoyReport } | null = null, pending: Promise<BuoyReport> | null = null;

/** Rows are newest first, in UTC, metric, with MM for missing. */
export function parse(text: string, now = Date.now()): BuoyReport {
  const [head, , ...rows] = text.trim().split('\n').map((l) => l.replace(/^#/, '').trim().split(/\s+/));
  const col = (n: string) => { const i = head.indexOf(n); if (i < 0) throw new Error(`46053: no ${n} column`); return i; };
  const time = (r: string[]) => Date.UTC(+r[0], +r[1] - 1, +r[2], +r[3], +r[4]);
  const recent = rows.filter((r) => r.length >= head.length && now - time(r) < FRESH && time(r) - now < 3600e3);
  if (!recent.length) throw new Error('46053: no recent observations');
  const last = (n: string): Reading | null => { const i = col(n), r = recent.find((q) => q[i] !== 'MM' && Number.isFinite(+q[i])); return r ? { value: +r[i], at: new Date(time(r)).toISOString() } : null; };
  const wind = last('WSPD'), direction = last('WDIR');
  return { station: STATION, observed: new Date(time(recent[0])).toISOString(), wave: last('WVHT'), period: last('DPD'), water: last('WTMP'), wind, direction: direction?.at === wind?.at ? direction : null, checked: new Date(now).toISOString() };
}

async function load(): Promise<BuoyReport> {
  if (cache && Date.now() - cache.at < KEEP) return cache.body;
  pending ??= fetch(SOURCE, { signal: AbortSignal.timeout(8000) })
    .then(async (r) => { if (!r.ok) throw new Error(`NOAA ${r.status}`); const body = parse(await r.text()); cache = { at: Date.now(), body }; return body; })
    .finally(() => { pending = null; });
  return pending;
}

export async function GET(): Promise<Response> {
  try { return Response.json(await load(), { headers: { 'Cache-Control': 'public, max-age=300, s-maxage=600' } }); }
  catch (e) { console.warn(String(e)); return Response.json({ error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }); }
}
