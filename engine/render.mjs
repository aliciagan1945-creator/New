// node render.mjs out_dir shot1 shot2 ...   -> PNG stills at 1080x1920
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright';
const root = path.dirname(new URL(import.meta.url).pathname);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.ttf': 'font/ttf', '.json': 'application/json' };
const srv = http.createServer((q, r) => {
  const p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); r.end(b); });
}).listen(0);
const port = srv.address().port;
const [outDir, ...shots] = process.argv.slice(2); fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('console', m => console.log('[page]', m.text())); page.on('pageerror', e => console.log('[err]', e.message));
for (const s of shots) {
  const [name, qs] = s.split('?');
  await page.goto(`http://localhost:${port}/index.html?shot=${name}&${qs || ''}`);
  await page.waitForFunction(() => window.__done === true, null, { timeout: 120000 });
  await page.locator('#out').screenshot({ path: path.join(outDir, `${name}${qs ? '_' + qs.replace(/[^a-z0-9]/gi, '') : ''}.png`) });
  console.log('ok', s);
}
await browser.close(); srv.close();
