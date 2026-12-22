// node still.mjs out.png [frame]  → renders window.renderFrame(frame) at 1080×1920
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const root = path.dirname(new URL(import.meta.url).pathname);
const types = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 600, height: 1000 } });
p.on('pageerror', (e) => console.log('[err]', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('[console]', m.text()); });
await p.goto(`http://localhost:${srv.address().port}/episode.html`); await p.waitForFunction(() => window.ok, null, { timeout: 60000 });
const url = await p.evaluate((f) => window.renderThumb(f), Number(process.argv[3] || 16.7));
fs.writeFileSync(process.argv[2], Buffer.from(url.split(',')[1], 'base64'));
await b.close(); srv.close(); console.log('wrote', process.argv[2]);
