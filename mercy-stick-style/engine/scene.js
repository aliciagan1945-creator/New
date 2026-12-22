// Test still: "WHO CAN WALK / ON THE WATER?" — PROUD | JESUS | ANXIOUS on a night sea.
// Design space 720×1280 (references' native size); rendered at S = 1.5 → 1080×1920.
import * as THREE from 'three';
import { INK, P, ell, ink, lines, glow, rng, clamp } from './paint.js';
import { makeCharacter, CAST, resetOrder } from './puppet.js';

const W = 720, H = 1280, S = 1.5, FPS = 60;
const GROUND = 896;
const glc = document.getElementById('gl'), hud = document.getElementById('hud'), out = document.getElementById('out');
const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W * S, H * S, false); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const cam = new THREE.OrthographicCamera(0, W, 0, -H, -100, 100);

// ---------- full-frame painted layers (background, fx)
function layer(draw, { add = false, res = S * 1.5 } = {}) {
  const cv = document.createElement('canvas'); cv.width = W * res; cv.height = H * res;
  const c = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, ...(add ? { blending: THREE.AdditiveBlending } : {}) }));
  m.position.set(W / 2, -H / 2, 0); scene.add(m);
  const redraw = (fn) => { c.setTransform(res, 0, 0, res, 0, 0); c.clearRect(0, 0, W, H); fn(c); tex.needsUpdate = true; };
  if (draw) redraw(draw);
  return { mesh: m, redraw };
}

// ---------- stage painters
function paintSky(c) {
  const g = c.createLinearGradient(0, 0, 0, GROUND);
  g.addColorStop(0, '#10141c'); g.addColorStop(0.2, '#0b0e19'); g.addColorStop(0.45, '#0f1727'); g.addColorStop(0.7, '#121a2b'); g.addColorStop(1, '#1b2339');
  c.fillStyle = g; c.fillRect(0, 0, W, GROUND);
  glow(c, 360, -10, 300, 'rgba(135,113,77,.85)'); // heaven glow, top centre
  const R = rng(11); c.fillStyle = '#ffffff';
  for (let i = 0; i < 70; i++) { const x = R() * W, y = R() * 840, r = R() < 0.85 ? 0.7 : 1.2; c.globalAlpha = 0.35 + R() * 0.6; c.fill(ell(x, y, r, r)); }
  c.globalAlpha = 1;
  // far shore hills + tiny lights of a fishing village
  c.fillStyle = '#131825';
  c.fill(P([['M', 0, 868], ['C', 70, 846, 130, 858, 190, 850], ['C', 250, 842, 300, 860, 360, 862], ['C', 430, 864, 470, 846, 540, 848], ['C', 610, 850, 660, 840, 720, 852], ['L', 720, 880], ['L', 0, 880], ['Z']]));
  c.fillStyle = 'rgba(255,200,120,.75)'; for (const [x, y] of [[96, 858], [104, 860], [560, 852], [610, 851], [618, 853]]) c.fill(ell(x, y, 1.2, 1.2));
  // sea
  const s = c.createLinearGradient(0, 878, 0, H);
  s.addColorStop(0, '#1d2740'); s.addColorStop(0.05, '#141c2f'); s.addColorStop(0.35, '#0f1524'); s.addColorStop(1, '#0a0d16');
  c.fillStyle = s; c.fillRect(0, 878, W, H - 878);
  // soft reflection column of the heaven glow
  const col = c.createLinearGradient(0, 880, 0, 1120); col.addColorStop(0, 'rgba(140,118,80,.22)'); col.addColorStop(1, 'rgba(140,118,80,0)');
  c.fillStyle = col; c.fillRect(300, 880, 120, 240);
  // wave ticks
  const R2 = rng(5);
  for (let i = 0; i < 60; i++) { const y = 884 + Math.pow(R2(), 1.6) * 220, x = R2() * W, w = 6 + (y - 880) * 0.08; c.strokeStyle = `rgba(150,170,205,${0.18 - (y - 880) / 1800})`; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - 2.5, x + w, y); c.stroke(); }
  // horizon rim line (the "ground line" of the style)
  c.fillStyle = '#0d0d1b'; c.fillRect(0, 877, W, 1.2); c.fillStyle = '#4c5a78'; c.fillRect(0, 878, W, 1.4);
}
function paintPier(c) { // weathered wooden pier entering from the right, deck top at GROUND
  const x0 = 452;
  for (const px of [470, 560, 650]) { // posts into the water
    ink(c, P([['M', px - 7, GROUND], ['L', px + 7, GROUND], ['L', px + 7, 1010], ['L', px - 7, 1010], ['Z']]), { fill: '#5d4331', shade: '#43301f', shadeFn: (x) => x.fillRect(px + 1, GROUND, 8, 120), line: 2.2 });
    c.strokeStyle = 'rgba(150,170,205,.35)'; c.lineWidth = 1.3; c.beginPath(); c.ellipse(px, 1008, 16, 3.5, 0, 0, Math.PI * 2); c.stroke();
  }
  ink(c, P([['M', x0, GROUND - 2], ['L', W + 5, GROUND - 2], ['L', W + 5, GROUND + 14], ['L', x0 + 4, GROUND + 14], ['Z']]), {
    fill: '#8a6447', shade: '#6a4a33', shadeFn: (x) => x.fillRect(x0, GROUND + 7, 300, 10),
    detail: (x) => { for (let i = x0 + 26; i < W; i += 30) lines(x, [[i, GROUND - 2], [i - 1, GROUND + 14]], '#5a3f2c', 1.3); lines(x, [[x0 + 4, GROUND + 1], [W, GROUND + 1]], '#b08763', 1.4); },
  });
  // mooring post with rope coil at the pier end
  ink(c, P([['M', x0 + 8, GROUND - 46], ['L', x0 + 22, GROUND - 46], ['L', x0 + 22, GROUND - 1], ['L', x0 + 8, GROUND - 1], ['Z']]), { fill: '#7a5a40', shade: '#5a412d', shadeFn: (x) => x.fillRect(x0 + 16, GROUND - 50, 8, 60) });
  ink(c, ell(x0 + 15, GROUND - 46, 7, 2.6), { fill: '#9a7656', line: 2 });
  ink(c, P([['M', x0 + 5, GROUND - 30], ['Q', x0 + 15, GROUND - 26, x0 + 25, GROUND - 30], ['L', x0 + 25, GROUND - 24], ['Q', x0 + 15, GROUND - 20, x0 + 5, GROUND - 24], ['Z']]), { fill: '#c9a46a', line: 2 });
  // lantern hanging on a second post at the far end
  ink(c, P([['M', 692, GROUND - 120], ['L', 704, GROUND - 120], ['L', 704, GROUND - 1], ['L', 692, GROUND - 1], ['Z']]), { fill: '#7a5a40', shade: '#5a412d', shadeFn: (x) => x.fillRect(699, GROUND - 130, 8, 140) });
  lines(c, [[698, GROUND - 112], [678, GROUND - 112], [678, GROUND - 104]], INK, 2.2);
  ink(c, rrectPath(669, GROUND - 104, 18, 22, 4), { fill: '#3a2c22', line: 2.2, detail: (x) => { x.fillStyle = '#ffd27a'; x.fillRect(672, GROUND - 100, 12, 15); } });
}
function rrectPath(x, y, w, h, r) { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; }

function paintGlows(c, t) { // additive light: floor glow spots per lane, Jesus's gold ripples, lantern
  for (const [x, col] of [[175, 'rgba(120,92,170,.55)'], [360, 'rgba(255,214,120,.75)'], [548, 'rgba(90,200,160,.45)']]) {
    c.save(); c.translate(x, GROUND + 6); c.scale(1, 0.26); glow(c, 0, 0, 80, col); c.restore();
  }
  glow(c, 678, GROUND - 93, 60, 'rgba(255,190,90,.55)');
  c.save(); c.translate(678, GROUND + 40); c.scale(0.4, 1); glow(c, 0, 0, 90, 'rgba(255,190,90,.18)'); c.restore();
  // gold water ripples under Jesus (circle-burst kit rings)
  for (let i = 0; i < 3; i++) {
    const u = ((t * 0.7 + i / 3) % 1), rx = 30 + u * 90, a = (1 - u) * 0.75;
    c.strokeStyle = `rgba(255,222,150,${a})`; c.lineWidth = 2; c.beginPath(); c.ellipse(360, GROUND + 2, rx, rx * 0.2, 0, 0, Math.PI * 2); c.stroke();
  }
}
function paintFx(c, t, proud) { // splash at PROUD's sinking feet, sweat + tremble on ANXIOUS
  const R = rng(21);
  c.strokeStyle = 'rgba(205,225,250,.8)'; c.lineWidth = 2;
  for (let i = 0; i < 2; i++) { const u = (t * 1.3 + i * 0.5) % 1, rx = 26 + u * 46; c.globalAlpha = 1 - u; c.beginPath(); c.ellipse(175, GROUND + 2, rx, rx * 0.22, 0, 0, Math.PI * 2); c.stroke(); }
  c.globalAlpha = 1;
  for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.15 + R() * 0.7), d = 14 + R() * 22; ink(c, ell(175 + Math.cos(a) * (d + 18), GROUND - 4 + Math.sin(a) * d * 0.9, 2.2 + R() * 1.6, 3 + R() * 2), { fill: '#d9ecff', line: 1.6 }); }
  // sweat drops + tremble marks for ANXIOUS (x≈548)
  for (const [x, y, s] of [[506, 640, 1], [592, 652, 0.8]]) ink(c, P([['M', x, y - 9 * s], ['C', x + 6 * s, y, x + 5 * s, y + 6 * s, x, y + 6 * s], ['C', x - 5 * s, y + 6 * s, x - 6 * s, y, x, y - 9 * s], ['Z']]), { fill: '#c1dafa', line: 1.8 });
  lines(c, [[[496, 690], [490, 700, 496, 710]], [[487, 686], [480, 700, 487, 714]], [[606, 690], [612, 700, 606, 710]], [[615, 686], [622, 700, 615, 714]]], '#e8eef8', 2);
  // PROUD's "!" sparkle on the mirror
  const sx = proud.x + 48, sy = 668;
  c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(sx, sy - 9); c.lineTo(sx + 2, sy - 2); c.lineTo(sx + 9, sy); c.lineTo(sx + 2, sy + 2); c.lineTo(sx, sy + 9); c.lineTo(sx - 2, sy + 2); c.lineTo(sx - 9, sy); c.lineTo(sx - 2, sy - 2); c.closePath(); c.fill();
}

// ---------- HUD (title block, labels, counters)
const hc = hud.getContext('2d');
function trackText(c, str, x, y, track) { // centred text with letter-spacing (track in px)
  const widths = [...str].map((ch) => c.measureText(ch).width), total = widths.reduce((a, b) => a + b, 0) + track * (str.length - 1);
  let cx = x - total / 2; const pos = [];
  for (let i = 0; i < str.length; i++) { pos.push([str[i], cx]); cx += widths[i] + track; }
  return { total, pos };
}
function drawTracked(c, str, x, y, track, mode) {
  const { pos } = trackText(c, str, x, y, track);
  for (const [ch, px] of pos) { if (mode === 'stroke') c.strokeText(ch, px, y); else c.fillText(ch, px, y); }
}
function titleCard(c, l1, l2, { a = 1, accent1 = null, accent2 = null } = {}) {
  c.save(); c.globalAlpha = a; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  // scrim
  const sg = c.createLinearGradient(0, 150, 0, 380); sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(0.25, 'rgba(0,0,0,.42)'); sg.addColorStop(0.75, 'rgba(0,0,0,.42)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = sg; c.fillRect(0, 150, W, 230);
  // line 1: cap 27 px, wide tracking
  c.font = '600 38px Barlow'; const t1 = 0.27 * 38, w1 = trackText(c, l1, 360, 239, t1).total;
  // line 2: cap 40 px, heavy, auto-fit ≤ 497 px
  let fs2 = 56; c.font = `900 ${fs2}px Barlow`; let w2 = trackText(c, l2, 360, 313, 0.04 * fs2).total;
  if (w2 > 497) { fs2 *= 497 / w2; c.font = `900 ${fs2}px Barlow`; w2 = 497; }
  const rw = Math.min(524, Math.max(w1, w2) + 30);
  for (const y of [184, 344]) { c.fillStyle = 'rgba(0,0,0,.85)'; c.fillRect(360 - rw / 2, y - 1.5, rw, 3.6); c.fillStyle = '#ffffff'; c.fillRect(360 - rw / 2, y - 0.5, rw, 1.8); }
  // line 1 (white, thin dark outline, no glow)
  c.font = '600 38px Barlow'; c.lineJoin = 'round'; c.lineWidth = 2.4; c.strokeStyle = 'rgba(0,0,0,.9)';
  drawTracked(c, l1, 360, 239, t1, 'stroke');
  c.fillStyle = '#ffffff'; drawTracked(c, l1, 360, 239, t1, 'fill');
  if (accent1) { const { pos } = trackText(c, l1, 360, 239, t1); c.fillStyle = accent1.color; for (const [ch, px] of pos.slice(accent1.from, accent1.to)) c.fillText(ch, px, 239); }
  // line 2 glow stack then cream fill
  c.font = `900 ${fs2}px Barlow`; const t2 = 0.04 * fs2;
  for (const [blur, col, al] of [[22, '#a0640f', 0.55], [12, '#e8961c', 0.9], [5, '#ffb52a', 1]]) { c.save(); c.filter = `blur(${blur}px)`; c.globalAlpha = a * al; c.fillStyle = col; drawTracked(c, l2, 360, 313, t2, 'fill'); drawTracked(c, l2, 360, 313, t2, 'fill'); c.restore(); }
  c.fillStyle = '#fffef4'; drawTracked(c, l2, 360, 313, t2, 'fill');
  c.restore();
}
function footIcon(c, x, y, col) { // tiny footprint pair = "steps" icon
  ink(c, ell(x - 4, y + 2, 4, 7, -0.15), { fill: col, line: 2, stroke: '#000' }); ink(c, ell(x + 5, y - 4, 4, 7, 0.15), { fill: col, line: 2, stroke: '#000' });
}
function hudLanes(c, lanes) {
  c.save(); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  for (const L of lanes) {
    c.font = '800 28px Barlow'; c.lineWidth = 5; c.strokeStyle = '#05070d'; c.strokeText(L.label, L.x, 397); c.fillStyle = L.color; c.fillText(L.label, L.x, 397);
    c.font = '800 27px Barlow'; const txt = `${L.n}`, tw = c.measureText(txt).width; const gx = L.x - (tw + 30) / 2;
    footIcon(c, gx + 9, 418, L.iconColor || '#ffffff');
    c.textAlign = 'left'; c.lineWidth = 5.5; c.strokeStyle = '#000'; c.strokeText(txt, gx + 30, 428); c.fillStyle = L.numColor || '#ffffff'; c.fillText(txt, gx + 30, 428); c.textAlign = 'center';
  }
  c.restore();
}

// ---------- build
resetOrder();
const sky = layer(paintSky);
const pier = layer(paintPier);
const glows = layer(null, { add: true });
const proud = makeCharacter(scene, CAST.proud, { x: 175, y: GROUND + 16 });
const jesus = makeCharacter(scene, CAST.jesus, { x: 360, y: GROUND });
const anxious = makeCharacter(scene, CAST.anxious, { x: 548, y: GROUND, flip: true });
const fx = layer(null);
// render order: sky < pier < glows < characters < fx
sky.mesh.renderOrder = -10; pier.mesh.renderOrder = -9; glows.mesh.renderOrder = -8; fx.mesh.renderOrder = 10000;

function poseAll(t) {
  const bob = (f, a = 2) => Math.sin(t * Math.PI * 2 * f) * a;
  proud.pose({ y: GROUND + 16 + bob(0.8, 1), shF: 1.75, elF: 1.65, shB: -0.55, elB: -1.6, neck: 0.12, lean: -0.04 });        // mirror up to the face, back fist on hip, chin up
  jesus.pose({ y: GROUND + bob(0.5, 1.2), shF: 0.62, elF: 0.32, shB: -0.62, elB: -0.3, neck: -0.02 });                       // arms open low, welcoming
  anxious.pose({ y: GROUND + bob(3, 0.8), shF: 2.35, elF: 1.9, shB: 2.15, elB: 2.05, neck: -0.06, lean: 0.05, x: 548 + bob(9, 0.7) }); // hands clasped at the chin, trembling
}

function renderFrame(f) {
  const t = f / FPS;
  poseAll(t);
  glows.redraw((c) => paintGlows(c, t));
  fx.redraw((c) => paintFx(c, t, { x: 175 }));
  renderer.render(scene, cam);
  hc.setTransform(S, 0, 0, S, 0, 0); hc.clearRect(0, 0, W, H);
  titleCard(hc, 'WHO CAN WALK', 'ON THE WATER?');
  hudLanes(hc, [{ label: 'PROUD', x: 175, color: '#c3a6f2', n: 3 }, { label: 'JESUS', x: 360, color: '#fdf8e0', n: 40 }, { label: 'ANXIOUS', x: 548, color: '#8fe3c4', n: 0 }]);
  const o = out.getContext('2d'); o.clearRect(0, 0, out.width, out.height); o.drawImage(glc, 0, 0); o.drawImage(hud, 0, 0);
  return out.toDataURL('image/png');
}
window.renderFrame = renderFrame;
await document.fonts.load('600 38px Barlow'); await document.fonts.load('900 56px Barlow'); await document.fonts.load('800 28px Barlow'); await document.fonts.ready;
renderFrame(30);
window.ready = window.ok = true;
