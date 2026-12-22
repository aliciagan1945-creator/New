// Pure Canvas2D test still: "WHO CAN WALK / ON THE WATER?" — PROUD | JESUS | ANXIOUS on a night sea.
// Design space 720×1280 (the references' native size), drawn at S = 1.5 → 1080×1920. No WebGL anywhere.
import { INK, P, ell, ink, lines, glow, rng } from './paint.js';
import { drawChar, CAST } from './char2d.js';

const W = 720, H = 1280, S = 1.5, FPS = 60, GROUND = 896;
const out = document.getElementById('out'), c = out.getContext('2d');

function offscreen(draw) { const cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S; const x = cv.getContext('2d'); x.scale(S, S); draw(x); return cv; }

// ---------- stage (static, painted once)
function paintSky(c) {
  const g = c.createLinearGradient(0, 0, 0, GROUND);
  g.addColorStop(0, '#10141c'); g.addColorStop(0.2, '#0b0e19'); g.addColorStop(0.45, '#0f1727'); g.addColorStop(0.7, '#121a2b'); g.addColorStop(1, '#1b2339');
  c.fillStyle = g; c.fillRect(0, 0, W, GROUND);
  glow(c, 360, -10, 300, 'rgba(135,113,77,.85)');
  const R = rng(11); c.fillStyle = '#ffffff';
  for (let i = 0; i < 70; i++) { const x = R() * W, y = R() * 840, r = R() < 0.85 ? 0.7 : 1.2; c.globalAlpha = 0.35 + R() * 0.6; c.fill(ell(x, y, r, r)); }
  c.globalAlpha = 1;
  c.fillStyle = '#131825';
  c.fill(P([['M', 0, 868], ['C', 70, 846, 130, 858, 190, 850], ['C', 250, 842, 300, 860, 360, 862], ['C', 430, 864, 470, 846, 540, 848], ['C', 610, 850, 660, 840, 720, 852], ['L', 720, 880], ['L', 0, 880], ['Z']]));
  c.fillStyle = 'rgba(255,200,120,.75)'; for (const [x, y] of [[96, 858], [104, 860], [560, 852], [610, 851], [618, 853]]) c.fill(ell(x, y, 1.2, 1.2));
  const s = c.createLinearGradient(0, 878, 0, H);
  s.addColorStop(0, '#1d2740'); s.addColorStop(0.05, '#141c2f'); s.addColorStop(0.35, '#0f1524'); s.addColorStop(1, '#0a0d16');
  c.fillStyle = s; c.fillRect(0, 878, W, H - 878);
  c.save(); c.translate(360, 990); c.scale(0.55, 1); glow(c, 0, 0, 120, 'rgba(140,118,80,.22)'); c.restore(); // soft reflection of the heaven glow
  const R2 = rng(5);
  for (let i = 0; i < 60; i++) { const y = 884 + Math.pow(R2(), 1.6) * 220, x = R2() * W, w = 6 + (y - 880) * 0.08; c.strokeStyle = `rgba(150,170,205,${0.18 - (y - 880) / 1800})`; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - 2.5, x + w, y); c.stroke(); }
  c.fillStyle = '#0d0d1b'; c.fillRect(0, 877, W, 1.2); c.fillStyle = '#4c5a78'; c.fillRect(0, 878, W, 1.4);
}
function paintPier(c) {
  const x0 = 452;
  for (const px of [470, 560, 650]) {
    ink(c, P([['M', px - 7, GROUND], ['L', px + 7, GROUND], ['L', px + 7, 1010], ['L', px - 7, 1010], ['Z']]), { fill: '#5d4331', shade: '#43301f', shadeFn: (x) => x.fillRect(px + 1, GROUND, 8, 120), line: 2.2 });
    c.strokeStyle = 'rgba(150,170,205,.35)'; c.lineWidth = 1.3; c.beginPath(); c.ellipse(px, 1008, 16, 3.5, 0, 0, Math.PI * 2); c.stroke();
  }
  ink(c, P([['M', x0, GROUND - 2], ['L', W + 5, GROUND - 2], ['L', W + 5, GROUND + 14], ['L', x0 + 4, GROUND + 14], ['Z']]), {
    fill: '#8a6447', shade: '#6a4a33', shadeFn: (x) => x.fillRect(x0, GROUND + 7, 300, 10),
    detail: (x) => { for (let i = x0 + 26; i < W; i += 30) lines(x, [[i, GROUND - 2], [i - 1, GROUND + 14]], '#5a3f2c', 1.3); lines(x, [[x0 + 4, GROUND + 1], [W, GROUND + 1]], '#b08763', 1.4); },
  });
  ink(c, P([['M', x0 + 8, GROUND - 46], ['L', x0 + 22, GROUND - 46], ['L', x0 + 22, GROUND - 1], ['L', x0 + 8, GROUND - 1], ['Z']]), { fill: '#7a5a40', shade: '#5a412d', shadeFn: (x) => x.fillRect(x0 + 16, GROUND - 50, 8, 60) });
  ink(c, ell(x0 + 15, GROUND - 46, 7, 2.6), { fill: '#9a7656', line: 2 });
  ink(c, P([['M', x0 + 5, GROUND - 30], ['Q', x0 + 15, GROUND - 26, x0 + 25, GROUND - 30], ['L', x0 + 25, GROUND - 24], ['Q', x0 + 15, GROUND - 20, x0 + 5, GROUND - 24], ['Z']]), { fill: '#c9a46a', line: 2 });
  ink(c, P([['M', 692, GROUND - 120], ['L', 704, GROUND - 120], ['L', 704, GROUND - 1], ['L', 692, GROUND - 1], ['Z']]), { fill: '#7a5a40', shade: '#5a412d', shadeFn: (x) => x.fillRect(699, GROUND - 130, 8, 140) });
  lines(c, [[698, GROUND - 112], [678, GROUND - 112], [678, GROUND - 104]], INK, 2.2);
  const lp = new Path2D(); lp.roundRect(669, GROUND - 104, 18, 22, 4);
  ink(c, lp, { fill: '#3a2c22', line: 2.2, detail: (x) => { x.fillStyle = '#ffd27a'; x.fillRect(672, GROUND - 100, 12, 15); } });
}
const SKY = offscreen(paintSky), PIER = offscreen(paintPier);

// ---------- additive light
function lighter(fn) { c.save(); c.globalCompositeOperation = 'lighter'; fn(c); c.restore(); }
function paintGlows(c, t) {
  for (const [x, col] of [[175, 'rgba(120,92,170,.55)'], [360, 'rgba(255,214,120,.75)'], [548, 'rgba(90,200,160,.45)']]) { c.save(); c.translate(x, GROUND + 6); c.scale(1, 0.26); glow(c, 0, 0, 80, col); c.restore(); }
  glow(c, 678, GROUND - 93, 60, 'rgba(255,190,90,.55)');
  c.save(); c.translate(678, GROUND + 40); c.scale(0.4, 1); glow(c, 0, 0, 90, 'rgba(255,190,90,.18)'); c.restore();
  for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1, rx = 30 + u * 90; c.strokeStyle = `rgba(255,222,150,${(1 - u) * 0.75})`; c.lineWidth = 2; c.beginPath(); c.ellipse(360, GROUND + 2, rx, rx * 0.2, 0, 0, Math.PI * 2); c.stroke(); }
}
function waterFront(c, x0, x1) { // sea surface patch in front of a sinking character
  const g = c.createLinearGradient(0, GROUND - 1, 0, GROUND + 40); g.addColorStop(0, '#1a2338'); g.addColorStop(1, '#10172a');
  c.fillStyle = g; c.beginPath(); c.moveTo(x0, GROUND + 40); c.lineTo(x0, GROUND); for (let x = x0; x <= x1; x += 12) c.quadraticCurveTo(x + 6, GROUND - 3, x + 12, GROUND); c.lineTo(x1, GROUND + 40); c.fill();
  c.strokeStyle = 'rgba(190,210,240,.75)'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x0 + 8, GROUND); for (let x = x0 + 8; x < x1 - 8; x += 12) c.quadraticCurveTo(x + 6, GROUND - 3, x + 12, GROUND); c.stroke();
}
function paintFx(c, t) {
  const R = rng(21);
  c.strokeStyle = 'rgba(205,225,250,.8)'; c.lineWidth = 2;
  for (let i = 0; i < 2; i++) { const u = (t * 1.3 + i * 0.5) % 1, rx = 30 + u * 46; c.globalAlpha = 1 - u; c.beginPath(); c.ellipse(178, GROUND + 3, rx, rx * 0.22, 0, 0, Math.PI * 2); c.stroke(); }
  c.globalAlpha = 1;
  for (let i = 0; i < 8; i++) { const a = -Math.PI * (0.12 + R() * 0.76), d = 16 + R() * 22; ink(c, ell(178 + Math.cos(a) * (d + 20), GROUND - 4 + Math.sin(a) * d * 0.8, 2.2 + R() * 1.4, 3 + R() * 1.8), { fill: '#d9ecff', line: 1.6 }); }
  for (const [x, y, s] of [[506, 628, 1], [600, 640, 0.8]]) ink(c, P([['M', x, y - 9 * s], ['C', x + 6 * s, y, x + 5 * s, y + 6 * s, x, y + 6 * s], ['C', x - 5 * s, y + 6 * s, x - 6 * s, y, x, y - 9 * s], ['Z']]), { fill: '#c1dafa', line: 1.8 });
  lines(c, [[[486, 690], [480, 700, 486, 710]], [[477, 686], [470, 700, 477, 714]], [[610, 690], [616, 700, 610, 710]], [[619, 686], [626, 700, 619, 714]]], '#e8eef8', 2);
  const sx = 238, sy = 626; c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(sx, sy - 9); c.lineTo(sx + 2, sy - 2); c.lineTo(sx + 9, sy); c.lineTo(sx + 2, sy + 2); c.lineTo(sx, sy + 9); c.lineTo(sx - 2, sy + 2); c.lineTo(sx - 9, sy); c.lineTo(sx - 2, sy - 2); c.closePath(); c.fill();
}

// ---------- HUD
function trackText(c, str, x, track) { const ws = [...str].map((ch) => c.measureText(ch).width), total = ws.reduce((a, b) => a + b, 0) + track * (str.length - 1); let cx = x - total / 2; const pos = []; for (let i = 0; i < str.length; i++) { pos.push([str[i], cx]); cx += ws[i] + track; } return { total, pos }; }
function drawTracked(c, str, x, y, track, mode) { for (const [ch, px] of trackText(c, str, x, track).pos) mode === 'stroke' ? c.strokeText(ch, px, y) : c.fillText(ch, px, y); }
function titleCard(c, l1, l2, { a = 1 } = {}) {
  c.save(); c.globalAlpha = a; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  const sg = c.createLinearGradient(0, 150, 0, 380); sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(0.25, 'rgba(0,0,0,.42)'); sg.addColorStop(0.75, 'rgba(0,0,0,.42)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = sg; c.fillRect(0, 150, W, 230);
  c.font = '600 38px Barlow'; const t1 = 0.27 * 38, w1 = trackText(c, l1, 360, t1).total;
  let fs2 = 56; c.font = `900 ${fs2}px Barlow`; let w2 = trackText(c, l2, 360, 0.04 * fs2).total;
  if (w2 > 497) { fs2 *= 497 / w2; c.font = `900 ${fs2}px Barlow`; w2 = 497; }
  const rw = Math.min(524, Math.max(w1, w2) + 30);
  for (const y of [184, 344]) { c.fillStyle = 'rgba(0,0,0,.85)'; c.fillRect(360 - rw / 2, y - 1.5, rw, 3.6); c.fillStyle = '#ffffff'; c.fillRect(360 - rw / 2, y - 0.5, rw, 1.8); }
  c.font = '600 38px Barlow'; c.lineJoin = 'round'; c.lineWidth = 2.4; c.strokeStyle = 'rgba(0,0,0,.9)'; drawTracked(c, l1, 360, 239, t1, 'stroke'); c.fillStyle = '#ffffff'; drawTracked(c, l1, 360, 239, t1, 'fill');
  c.font = `900 ${fs2}px Barlow`; const t2 = 0.04 * fs2;
  for (const [blur, col, al] of [[22, '#a0640f', 0.55], [12, '#e8961c', 0.9], [5, '#ffb52a', 1]]) { c.save(); c.filter = `blur(${blur * S}px)`; c.globalAlpha = a * al; c.fillStyle = col; drawTracked(c, l2, 360, 313, t2, 'fill'); drawTracked(c, l2, 360, 313, t2, 'fill'); c.restore(); }
  c.fillStyle = '#fffef4'; drawTracked(c, l2, 360, 313, t2, 'fill');
  c.restore();
}
function footIcon(c, x, y, col) { ink(c, ell(x - 4, y + 2, 4, 7, -0.15), { fill: col, line: 2, stroke: '#000' }); ink(c, ell(x + 5, y - 4, 4, 7, 0.15), { fill: col, line: 2, stroke: '#000' }); }
function hudLanes(c, lanes) {
  c.save(); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  for (const L of lanes) {
    c.font = '800 28px Barlow'; c.lineWidth = 5; c.strokeStyle = '#05070d'; c.strokeText(L.label, L.x, 397); c.fillStyle = L.color; c.fillText(L.label, L.x, 397);
    c.font = '800 27px Barlow'; const txt = `${L.n}`, tw = c.measureText(txt).width, gx = L.x - (tw + 30) / 2;
    footIcon(c, gx + 9, 418, '#ffffff');
    c.textAlign = 'left'; c.lineWidth = 5.5; c.strokeStyle = '#000'; c.strokeText(txt, gx + 30, 428); c.fillStyle = '#ffffff'; c.fillText(txt, gx + 30, 428); c.textAlign = 'center';
  }
  c.restore();
}

// ---------- frame
function renderFrame(f) {
  const t = f / FPS, bob = (fr, a) => Math.sin(t * Math.PI * 2 * fr) * a;
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(SKY, 0, 0); c.drawImage(PIER, 0, 0);
  c.setTransform(S, 0, 0, S, 0, 0);
  lighter((x) => paintGlows(x, t));
  drawChar(c, CAST.proud, { x: 178, y: GROUND + 14 + bob(0.8, 1), shF: 1.95, elF: 1.15, shB: -0.65, elB: 1.95, tilt: -0.1, lean: -0.03 });
  waterFront(c, 128, 230);
  drawChar(c, CAST.jesus, { x: 358, y: GROUND + bob(0.5, 1), shF: 0.5, elF: 0.28, shB: -0.5, elB: -0.25, tilt: 0.02 });
  drawChar(c, CAST.anxious, { x: 548 + bob(9, 0.6), y: GROUND, flip: true, shF: 0.35, elF: 2.9, shB: 0.35, elB: 1.5, tilt: 0.08, lean: 0.03 });
  paintFx(c, t);
  titleCard(c, 'WHO CAN WALK', 'ON THE WATER?');
  hudLanes(c, [{ label: 'PROUD', x: 178, color: '#c3a6f2', n: 3 }, { label: 'JESUS', x: 358, color: '#fdf8e0', n: 40 }, { label: 'ANXIOUS', x: 548, color: '#8fe3c4', n: 0 }]);
  return out.toDataURL('image/png');
}
window.renderFrame = renderFrame;
await document.fonts.load('600 38px Barlow'); await document.fonts.load('900 56px Barlow'); await document.fonts.load('800 28px Barlow'); await document.fonts.ready;
renderFrame(30);
window.ready = window.ok = true;
