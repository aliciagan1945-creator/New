// Usage:
//   node render.js stills 1.0,6.8,9.6,23.5,28.5,30.2   -> out/stills/*.png
//   node render.js video [from] [to]                    -> out/frames/*.jpg then encode with ffmpeg
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), OUT = path.join(__dirname, 'out');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
(async () => {
  await new Promise(r => server.listen(0, r));
  const port = server.address().port;
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('console', m => { if (!m.text().includes('ReadPixels') && (m.type() === 'error' || m.type() === 'warning')) console.log('[page]', m.text()); });
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.goto(`http://localhost:${port}/elevator/index.html`);
  await page.waitForFunction('window.ready === true', null, { timeout: 60000 });
  const mode = process.argv[2] || 'stills';
  const grab = async (f, file, type, opts = {}) => {
    await page.evaluate(([f, o]) => window.renderFrame(f, o), [f, opts]);
    const data = await page.evaluate(t => document.getElementById('out').toDataURL(t, 0.93), type === 'png' ? 'image/png' : 'image/jpeg');
    fs.writeFileSync(file, Buffer.from(data.split(',')[1], 'base64'));
  };
  if (mode === 'probe') { // node render.cjs probe: report every jump bigger than a body can make in one frame
    const N = await page.evaluate('window.N'), D = []; const F0 = +(process.argv[3] || 0), F1 = +(process.argv[4] || N); for (let i = F0; i < F1; i += 60) D.push(...await page.evaluate(([a, b]) => { const o = []; for (let f = a; f < b; f++) o.push(window.probe(f / 30)); return o; }, [i, Math.min(F1, i + 60)]));
    const d = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])), nm = ['head', 'hip', 'aF', 'aB', 'lF', 'lB'], out = {};
    for (let k = 1; k < D.length; k++) { const f = F0 + k, p = D[k - 1], q = D[k]; for (const w of ['you', 'jan', 'oth']) if (p[w] && q[w]) p[w].forEach((v, i) => { const m = d(v, q[w][i]); if (m > (i < 2 ? 0.17 : 0.36)) console.log((f / 30).toFixed(2), 's=' + q.s.toFixed(2), w, nm[i], m.toFixed(2)); }); for (const k in q.items) if (p.items[k] && q.items[k]) { const m = d(p.items[k], q.items[k]); if (m > 0.3) console.log((f / 30).toFixed(2), 's=' + q.s.toFixed(2), k, m.toFixed(2)); } if (d(p.cam, q.cam) > 0.35) console.log((f / 30).toFixed(2), 'camera', d(p.cam, q.cam).toFixed(2)); }
  } else if (mode === 'scan') { // node render.cjs scan FROM TO STEP: quick look at the whole timeline
    fs.mkdirSync(path.join(OUT, 'scan'), { recursive: true }); for (let f = +process.argv[3]; f < +process.argv[4]; f += +process.argv[5]) await grab(f, path.join(OUT, `scan/s${String(f).padStart(4, '0')}.jpg`), 'jpg', { loop: true });
  } else if (mode === 'stills') {
    const times = (process.argv[3] || '1,6.8,9.6,23.5,28.5,30.2').split(',').map(Number);
    fs.mkdirSync(path.join(OUT, 'stills'), { recursive: true });
    for (const t of times) { const f = Math.round(t * 30); await grab(f, path.join(OUT, `stills/still_${String(t).replace('.', '_')}.png`), 'png'); console.log('still', t); }
  } else {
    const N = await page.evaluate('window.N');
    const from = +(process.argv[3] || 0), to = +(process.argv[4] || N);
    fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });
    const t0 = Date.now();
    for (let f = from; f < to; f++) {
      await grab(f, path.join(OUT, `frames/f${String(f).padStart(4, '0')}.jpg`), 'jpg', { loop: true });
      if (f % 60 === 0) console.log('frame', f, ((Date.now() - t0) / 1000).toFixed(0) + 's');
    }
  }
  await browser.close(); server.close();
})();
