// Clean frames (no text): node render.mjs <outDir> <samples> <scale> <worker> <workers> [from] [to]   Frame times come from times.json (timing.py)   Resumable: finished frames are skipped.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.join(path.dirname(new URL(import.meta.url).pathname), 'src'), ty = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf', '.png': 'image/png' };
const srv = http.createServer((q, r) => fs.readFile(path.join(root, q.url.split('?')[0]), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': ty[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(b); })).listen(0);
const [, , dir, N, scale, k, n, from = 0, to = 1e9] = process.argv; fs.mkdirSync(dir, { recursive: true });
const tm = JSON.parse(fs.readFileSync(path.join(root, '../times.json')));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
p.on('pageerror', e => { console.log('[err]', e.message); process.exit(1); });
await p.goto(`http://localhost:${srv.address().port}/index.html?scale=${scale}`); await p.waitForFunction(() => window.ready, null, { timeout: 120000 });
for (let f = +from; f < Math.min(+to, tm.length); f++) { if (f % +n !== +k) continue; const o = path.join(dir, `f${String(f).padStart(4, '0')}.png`); if (fs.existsSync(o)) continue; const u = await p.evaluate(([t, N, r]) => window.shoot(t, N, false, r), [tm[f][0], +N, tm[f][1]]); fs.writeFileSync(o + '.tmp', Buffer.from(u.split(',')[1], 'base64')); fs.renameSync(o + '.tmp', o); }
await b.close(); srv.close(); console.log('worker', k, 'done');
