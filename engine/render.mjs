// Stills:  node render.mjs <outDir> shot1 shot2?t=1.5 ...        -> PNG stills at 1080x1920
// Clip:    node render.mjs --clip <shot> <out.mp4> [fps]           -> MP4 (frames piped to ffmpeg)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
const root = path.dirname(new URL(import.meta.url).pathname);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.ttf': 'font/ttf', '.json': 'application/json' };
const srv = http.createServer((q, r) => {
  const p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); r.end(b); });
}).listen(0);
const port = srv.address().port;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', e => console.log('[err]', e.message));
page.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text()); });
const args = process.argv.slice(2);

if (args[0] === '--filmstills') {
  let [, outDir, ...ts] = args; fs.mkdirSync(outDir, { recursive: true });
  const extra = ts[0]?.startsWith('&') ? ts.shift() : '';
  await page.goto(`http://localhost:${port}/index.html?film=1${extra}`);
  await page.waitForFunction(() => window.__done === true, null, { timeout: 300000 });
  for (const t of ts) {
    const url = await page.evaluate((t) => { window.renderFrame(t, 1); return window.grab(); }, +t);
    fs.writeFileSync(path.join(outDir, `t${(+t).toFixed(2).padStart(5, '0')}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
  }
  console.log('ok', ts.length);
} else if (args[0] === '--film') {
  // node render.mjs --film out.mp4 30 <fromFrame> <toFrame>   (renders frames [from, to) of the film)
  const [, outFile, fpsArg, fromArg, toArg] = args; const fps = +(fpsArg || 30);
  await page.goto(`http://localhost:${port}/index.html?film=1`);
  await page.waitForFunction(() => window.__done === true, null, { timeout: 300000 });
  const n = Math.round((await page.evaluate(() => window.duration)) * fps);
  const f0 = +(fromArg || 0), f1 = Math.min(n, +(toArg || n));
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-preset', 'medium', outFile], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = f0; f < f1; f++) {
    const url = await page.evaluate(([t, f]) => { window.renderFrame(t, f); return window.grab(); }, [f / fps, f]);
    ff.stdin.write(Buffer.from(url.split(',')[1], 'base64'));
    if (f % 30 === 0) console.log(`${outFile} frame ${f}/${f1}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  console.log('ok', outFile);
} else if (args[0] === '--clip') {
  const [, shot, outFile, fpsArg] = args; const fps = +(fpsArg || 30);
  await page.goto(`http://localhost:${port}/index.html?shot=${shot}`);
  await page.waitForFunction(() => window.__done === true, null, { timeout: 120000 });
  const dur = await page.evaluate(() => window.duration);
  const n = Math.round(dur * fps);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-preset', 'medium', '-movflags', '+faststart', outFile], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < n; f++) {
    const url = await page.evaluate(([t, f]) => { window.renderFrame(t, f); return window.grab(); }, [f / fps, f]);
    ff.stdin.write(Buffer.from(url.split(',')[1], 'base64'));
    if (f % 30 === 0) console.log(`frame ${f}/${n}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  console.log('ok', outFile);
} else {
  const [outDir, ...shots] = args; fs.mkdirSync(outDir, { recursive: true });
  for (const s of shots) {
    const [name, qs] = s.split('?');
    await page.goto(`http://localhost:${port}/index.html?shot=${name}&${qs || ''}`);
    await page.waitForFunction(() => window.__done === true, null, { timeout: 120000 });
    await page.locator('#out').screenshot({ path: path.join(outDir, `${name}${qs ? '_' + qs.replace(/[^a-z0-9]/gi, '') : ''}.png`) });
    console.log('ok', s);
  }
}
await browser.close(); srv.close();
