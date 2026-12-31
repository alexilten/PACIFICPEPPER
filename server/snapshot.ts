/** Saves the station's latest report beside the built site, for hosts that cannot run server/buoy.ts. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { GET } from './buoy.ts';
const r = await GET();
if (r.ok) { mkdirSync('dist/live', { recursive: true }); writeFileSync('dist/live/buoy.json', await r.text()); console.log('buoy saved'); }
else console.warn('NOAA could not be reached. The site will say so.');
