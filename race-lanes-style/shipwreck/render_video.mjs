// node render_video.mjs <framesDir> <from> <to> [png]  — renders frames [from,to) to JPEG/PNG files
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const root = path.dirname(new URL(import.meta.url).pathname);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const [dir, from, to, fmt = 'jpeg'] = [process.argv[2], +process.argv[3], +process.argv[4], process.argv[5]];
fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('pageerror', (e) => console.log('[err]', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('[console]', m.text()); });
await p.goto(`http://localhost:${srv.address().port}/index.html`); await p.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
const t0 = Date.now();
for (let f = from; f < to; f++) {
  const url = await p.evaluate(([f, fmt]) => window.renderFrame(f, fmt), [f, fmt]);
  fs.writeFileSync(path.join(dir, `f_${String(f).padStart(5, '0')}.${fmt === 'png' ? 'png' : 'jpg'}`), Buffer.from(url.split(',')[1], 'base64'));
  if ((f - from) % 30 === 0) console.log(`frame ${f} (${((Date.now() - t0) / (f - from + 1) / 1000).toFixed(2)} s/frame)`);
}
await b.close(); srv.close();
