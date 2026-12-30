// Stills: node shot.mjs <outDir> <samples> <scale> <hud 0|1> <t1> <t2> ...
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.join(path.dirname(new URL(import.meta.url).pathname), 'src'), ty = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf', '.png': 'image/png' };
const srv = http.createServer((q, r) => fs.readFile(path.join(root, q.url.split('?')[0]), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': ty[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(b); })).listen(0);
const [, , dir, N, scale, hud, ...ts] = process.argv; fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
p.on('pageerror', e => console.log('[err]', e.message)); p.on('console', m => ['error', 'warning'].includes(m.type()) && console.log('[page]', m.text().slice(0, 400)));
await p.goto(`http://localhost:${srv.address().port}/index.html?scale=${scale}`); await p.waitForFunction(() => window.ready, null, { timeout: 60000 });
for (const t of ts) { const a = Date.now(), u = await p.evaluate(([t, N, h]) => window.shoot(t, N, h), [+t, +N, hud === '1']); fs.writeFileSync(path.join(dir, `t${(+t).toFixed(2).padStart(5, '0')}.png`), Buffer.from(u.split(',')[1], 'base64')); console.log(t, Date.now() - a, 'ms'); }
await b.close(); srv.close();
