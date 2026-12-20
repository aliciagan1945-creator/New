// node stills.mjs outDir shot1 shot2 ...
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const root = path.dirname(new URL(import.meta.url).pathname);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('pageerror', (e) => console.log('[err]', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('[console]', m.text()); });
await p.goto(`http://localhost:${srv.address().port}/index.html`); await p.waitForFunction(() => window.ok === true, null, { timeout: 60000 });
const [dir, ...shots] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
for (const s of shots) { const url = await p.evaluate((s) => window.renderShot(s, 0.5), s); fs.writeFileSync(path.join(dir, s + '.jpg'), Buffer.from(url.split(',')[1], 'base64')); console.log('wrote', s); }
await b.close(); srv.close();
