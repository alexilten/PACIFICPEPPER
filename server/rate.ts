/** The dollar price of one bitcoin, for quoting a bag in sats. Same kind of handler as buoy.ts. */
let cache: { at: number; usd: number } | null = null;
export async function GET(): Promise<Response> {
  try {
    if (!cache || Date.now() - cache.at > 60e3) {
      const r = await fetch('https://api.coinbase.com/v2/prices/BTC-USD/spot', { signal: AbortSignal.timeout(6000) }), usd = Number((await r.json())?.data?.amount);
      if (!r.ok || !(usd > 0)) throw new Error('rate unavailable');
      cache = { at: Date.now(), usd };
    }
    return Response.json({ usd: cache.usd, at: new Date(cache.at).toISOString() }, { headers: { 'Cache-Control': 'public, max-age=30, s-maxage=60' } });
  } catch (e) { console.warn(String(e)); return Response.json({ error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }); }
}
