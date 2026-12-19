// Usage: node render.mjs <outDir> [hook|lanes ...]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const root = path.dirname(new URL(import.meta.url).pathname);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const port = srv.address().port; const out = process.argv[2] || 'out'; const modes = process.argv.slice(3).length ? process.argv.slice(3) : ['hook', 'lanes'];
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
p.on('console', (m) => console.log('[page]', m.text())); p.on('pageerror', (e) => console.log('[err]', e.message));
await p.goto(`http://localhost:${port}/index.html`); await p.waitForFunction(() => window.ready === true, null, { timeout: 30000 });
for (const m of modes) { await p.evaluate((m) => window.renderStill(m), m); await p.locator('#stage').screenshot({ path: path.join(out, `${m}.png`) }); console.log('wrote', m); }
await b.close(); srv.close();
