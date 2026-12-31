/** Where things live. On GitHub Pages the site sits in a sub-folder and has no server of its own. */
const BASE = import.meta.env.BASE_URL, STATIC = import.meta.env.MODE === 'pages';
export const file = (path: string) => BASE + path.replace(/^\//, '');
const json = (url: string) => fetch(url, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : Promise.reject(r.status)));

/** The report is saved every half hour there, so one that has aged past three hours is refused, as on the server. */
export const getBuoy = () => json(STATIC ? file('live/buoy.json') : '/api/buoy').then((d) => (Date.now() - Date.parse(d.observed) < 3 * 3600e3 ? d : Promise.reject('stale')));
export const getRate = (): Promise<number> => (STATIC ? json('https://api.coinbase.com/v2/prices/BTC-USD/spot').then((d) => Number(d.data.amount)) : json('/api/rate').then((d) => d.usd)).then((n) => (n > 0 ? n : Promise.reject('no rate')));
