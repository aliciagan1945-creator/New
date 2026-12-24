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
  await page.goto(`http://localhost:${port}/elevator/thumb.html`);
  await page.waitForFunction('window.ready === true', null, { timeout: 60000 });
  const d = await page.evaluate(() => document.getElementById('out').toDataURL('image/png')); fs.writeFileSync(path.join(__dirname, 'thumbnail.png'), Buffer.from(d.split(',')[1], 'base64')); await browser.close(); server.close();
})();
