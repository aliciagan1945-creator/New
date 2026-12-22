// node render.mjs <page.html> <outDir> <from> <to> [workers=4] [step=1] [fmt=jpeg]
// Renders window.renderFrame(f) for f in [from, to) into outDir/f_00000.jpg using parallel headless pages.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const [page, outDir, from, to, workers = 4, step = 1, fmt = 'jpeg'] = process.argv.slice(2);
const root = path.dirname(new URL(import.meta.url).pathname);
const types = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
fs.mkdirSync(outDir, { recursive: true });
const frames = []; if (String(from).includes(',')) frames.push(...from.split(',').map(Number)); else for (let f = +from; f < +to; f += +step) frames.push(f);
const b = await chromium.launch({ args: ['--disable-gpu'] });
let next = 0, done = 0; const t0 = Date.now();
await Promise.all(Array.from({ length: +workers }, async () => {
  const p = await b.newPage({ viewport: { width: 600, height: 1000 } });
  p.on('pageerror', (e) => console.log('[err]', e.message));
  await p.goto(`http://localhost:${srv.address().port}/${page}`); await p.waitForFunction(() => window.ok, null, { timeout: 120000 });
  while (next < frames.length) {
    const f = frames[next++];
    const url = await p.evaluate(([f, fmt]) => window.renderFrame(f, fmt, 0.95), [f, fmt]);
    fs.writeFileSync(path.join(outDir, `f_${String(f).padStart(5, '0')}.${fmt === 'png' ? 'png' : 'jpg'}`), Buffer.from(url.split(',')[1], 'base64'));
    if (++done % 120 === 0) console.log(`${done}/${frames.length}  ${((Date.now() - t0) / done).toFixed(0)} ms/frame`);
  }
}));
await b.close(); srv.close(); console.log(`done ${done} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
