// Renders bottle PNGs. Start `npm run dev`, then: node tools/bottle/render.mjs <out dir> [samples] [ids]
// Needs playwright-core and Chrome.
import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';
const [,, out, samples = '500', ids = 'jalama,el-cap,carpinteria,ojai,los-olivos,channel,smugglers-cove'] = process.argv;
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const id of ids.split(',')) {
  const p = await b.newPage({ viewport: { width: 600, height: 1700 } });
  p.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 600))); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('http://127.0.0.1:5180/tools/bottle/index.html'); await p.waitForFunction('window.shoot'); await p.waitForTimeout(900); await p.waitForFunction('window.shoot');
  const t = Date.now(), r = await p.evaluate(([i, n]) => window.shoot(i, n), [id, +samples]);
  writeFileSync(`${out}/${id}.png`, Buffer.from(r.url.split(',')[1], 'base64')); console.log(id, r.n, 'samples', (Date.now() - t) / 1000, 's'); await p.close();
}
await b.close();
