import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const root = path.dirname(new URL(import.meta.url).pathname);
const types = { '.html': 'text/html', '.js': 'text/javascript' };
const srv = http.createServer((q, r) => { const p = path.join(root, q.url.split('?')[0]); fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); }).listen(0);
const b = await chromium.launch(); const pg = await b.newPage(); pg.on('pageerror', e => console.log(e.message));
await pg.goto(`http://localhost:${srv.address().port}/probe.html`);
await pg.waitForFunction(() => window.__best, null, { timeout: 300000 });
console.log(JSON.stringify(await pg.evaluate(() => window.__best)));
await b.close(); srv.close();
