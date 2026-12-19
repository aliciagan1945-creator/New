import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const root = path.dirname(new URL(import.meta.url).pathname);
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.woff2') ? 'font/woff2' : 'text/html' }); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +process.argv[4] || 1400, height: +process.argv[5] || 700 } });
p.on('pageerror', (e) => console.log('[err]', e.message));
await p.goto(`http://localhost:${srv.address().port}/${process.argv[2]}`); await p.waitForFunction(() => window.done, null, { timeout: 60000 });
await p.screenshot({ path: process.argv[3] }); await b.close(); srv.close();
