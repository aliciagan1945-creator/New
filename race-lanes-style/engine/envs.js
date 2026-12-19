// Five painted worlds for the ogre chase. Each env:
//  sky(c,w,h)       static far layer (z -70)
//  far(c,WS,h)      strip, parallax 0.15 (z -60)
//  mid(c,WS,h)      strip, parallax 0.5  (z -20)
//  midAdd(c,WS,h)   optional additive strip moving with mid
//  add(c,w,h)       static additive light layer (moon, sun, fog)
//  fg(c,WS,h)       strip, parallax 1.4 (z +6)
//  ground(c,w,h,scroll) drawn each frame on the play layer
//  groundY, rim, light, tint (stickman), post
import { P, inkShape, radial, linear, glow, rng } from './paint.js';
export const WS = 2400;
const INK = '#070506';
// draw fn three times so the strip tiles seamlessly
const rep = (c, fn) => { for (const dx of [-WS, 0, WS]) { c.save(); c.translate(dx, 0); fn(); c.restore(); } };

function pine(c, x, base, h, col, ink, inkW = 2.5) {
  c.save(); c.fillStyle = col; c.strokeStyle = ink; c.lineWidth = inkW; c.lineJoin = 'round';
  c.fillRect(x - h * 0.03, base - h * 0.25, h * 0.06, h * 0.25);
  for (let i = 0; i < 4; i++) {
    const y0 = base - h * (0.18 + i * 0.2), ww = h * (0.32 - i * 0.065), top = y0 - h * 0.32;
    const p = P([['M', x - ww, y0], ['L', x - ww * 0.35, y0 - h * 0.08], ['L', x - ww * 0.55, y0 - h * 0.1], ['L', x, top], ['L', x + ww * 0.55, y0 - h * 0.1], ['L', x + ww * 0.35, y0 - h * 0.08], ['L', x + ww, y0], ['Z']]);
    c.fill(p); if (ink) c.stroke(p);
  }
  c.restore();
}
function grassTufts(c, w, y, scroll, col, seed, dens = 26) {
  const R = rng(seed); c.save(); c.strokeStyle = col; c.lineCap = 'round';
  const pts = []; for (let i = 0; i < dens; i++) pts.push([R() * WS, R(), R()]);
  for (const [x0, a, b] of pts) { let x = ((x0 - scroll) % WS + WS) % WS; if (x > w + 20) continue; c.lineWidth = 2; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x + k * 3, y); c.lineTo(x + k * 5 + (a - .5) * 4, y - 8 - b * 10 - (2 - Math.abs(k)) * 3); c.stroke(); } }
  c.restore();
}
function pebbles(c, w, y0, y1, scroll, col, seed, n = 40) {
  const R = rng(seed); c.save(); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 1.2;
  for (let i = 0; i < n; i++) { const x0 = R() * WS, y = y0 + R() * (y1 - y0), r = 2 + R() * 4; const x = ((x0 - scroll) % WS + WS) % WS; if (x > w + 10) continue; c.beginPath(); c.ellipse(x, y, r * 1.4, r, 0, 0, 7); c.fill(); c.stroke(); }
  c.restore();
}

// ------------------------------------------------------------------ 1. MOONLIT PINE FOREST (cool blue-green)
export const forest = {
  groundY: 238, rim: '#bcd6e8', light: [0.45, -0.89], tint: '#f2f8ff',
  post: { expo: 1.22, tint: [0.82, 0.95, 1.05], tintAmt: 0.18, vig: 0.4, focus: [0.58, 0.48], bloom: 0.9, sat: 0.92, lift: 0.02 },
  sky(c, w, h) {
    c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#1a3044'], [0.6, '#40627a'], [1, '#55788a']]); c.fillRect(0, 0, w, h);
    c.fillStyle = '#eaf2ff'; c.beginPath(); c.arc(430, 46, 26, 0, 7); c.fill();
    c.fillStyle = 'rgba(160,185,215,.3)'; c.beginPath(); c.ellipse(422, 40, 8, 6, .3, 0, 7); c.fill(); c.beginPath(); c.ellipse(440, 56, 6, 4, 0, 0, 7); c.fill();
  },
  far(c, W, h) { const R = rng(101); rep(c, () => { for (let x = 0; x < W; x += 26 + R() * 30) pine(c, x, 200, 90 + R() * 70, '#3a5a6c', null); c.fillStyle = '#3a5a6c'; c.fillRect(0, 196, W, 60); }); },
  mid(c, W, h) { const R = rng(102); rep(c, () => { for (let x = 0; x < W; x += 110 + R() * 160) pine(c, x, 236, 170 + R() * 80, '#1d3038', '#0c161b', 2.5); for (let x = 40; x < W; x += 180 + R() * 200) { c.fillStyle = '#18282e'; c.strokeStyle = '#0c161b'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, 232, 40 + R() * 30, 18 + R() * 8, 0, Math.PI, 0); c.fill(); c.stroke(); } }); },
  add(c, w, h) {
    glow(c, 430, 46, 160, '#6f93b8', 0.55); glow(c, 430, 46, 50, '#f2f8ff', 0.55);
    c.fillStyle = linear(c, 0, 150, 0, 215, [[0, 'rgba(120,150,175,0)'], [0.6, 'rgba(120,150,175,0.2)'], [1, 'rgba(120,150,175,0)']]); c.fillRect(0, 150, w, 65);
    // moon shafts
    c.save(); c.globalAlpha = 0.12; c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#cfe2ff'], [1, 'rgba(207,226,255,0)']]);
    for (const x of [420, 600]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 40, 0); c.lineTo(x - 40, h); c.lineTo(x - 110, h); c.closePath(); c.fill(); } c.restore();
  },
  midAdd(c, W, h) { const R = rng(103); rep(c, () => { for (let i = 0; i < 40; i++) glow(c, R() * W, 70 + R() * 140, 5 + R() * 4, '#d8ff8a', 0.85); }); },
  fg(c, W, h) { const R = rng(104); rep(c, () => { for (let x = 0; x < W; x += 260 + R() * 300) { c.fillStyle = '#04080a'; for (let k = 0; k < 7; k++) { c.beginPath(); c.ellipse(x + k * 12 - 36, h + 4, 7, 34 + R() * 20, (k - 3) * 0.22, 0, 7); c.fill(); } } }); },
  ground(c, w, h, sc) {
    const g = P([['M', 0, 236], ['L', w, 236], ['L', w, h], ['L', 0, h], ['Z']]);
    inkShape(c, g, { fill: linear(c, 0, 236, 0, h, [[0, '#56493a'], [1, '#2a221a']]), rim: '#9fb6c4', light: [0.45, -0.89], rimW: 2, ink: INK, inkW: 3, innerW: 1 });
    pebbles(c, w, 242, 262, sc, '#6e6050', 105); grassTufts(c, w, 238, sc, '#1c2e26', 106);
  },
};

// ------------------------------------------------------------------ 2. OGRE CAMP (warm bonfire, bones, hide tents)
export const camp = {
  groundY: 240, rim: '#ffb860', light: [0.6, -0.8], tint: '#fff1de',
  post: { expo: 1.25, tint: [1.0, 0.82, 0.62], tintAmt: 0.16, vig: 0.46, focus: [0.6, 0.55], bloom: 1.0, sat: 1.0, lift: 0.0 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#24161a'], [0.6, '#5a3226'], [1, '#7a4630']]); c.fillRect(0, 0, w, h); const R = rng(201); c.fillStyle = 'rgba(255,210,170,.6)'; for (let i = 0; i < 25; i++) c.fillRect(R() * w, R() * 90, 1.5, 1.5); },
  far(c, W, h) { const R = rng(202); rep(c, () => { c.fillStyle = '#3c241c'; c.beginPath(); c.moveTo(0, 200); for (let x = 0; x <= W; x += 40) c.lineTo(x, 150 + Math.sin(x * .006) * 30 + R() * 10); c.lineTo(W, 200); c.fill(); c.fillRect(0, 196, W, 60); }); },
  mid(c, W, h) {
    const R = rng(203);
    rep(c, () => {
      for (let x = 60; x < W; x += 300 + R() * 220) { // hide tent
        const tw = 130 + R() * 40, th = 120 + R() * 30;
        const t = P([['M', x - tw / 2, 236], ['L', x - 8, 236 - th], ['L', x + 8, 236 - th], ['L', x + tw / 2, 236], ['Z']]);
        inkShape(c, t, { fill: linear(c, 0, 236 - th, 0, 236, [[0, '#8a6444'], [1, '#4a3020']]), rim: '#ffb860', light: [0.6, -0.8], rimW: 2.5, ink: INK, inkW: 3, innerW: 1.2, detail: (k) => { k.strokeStyle = 'rgba(30,15,5,.5)'; k.lineWidth = 1.5; for (let i = 1; i < 5; i++) { k.beginPath(); k.moveTo(x, 236 - th); k.lineTo(x - tw / 2 + i * tw / 5, 236); k.stroke(); } } });
        c.fillStyle = '#1a0e08'; c.beginPath(); c.moveTo(x - 18, 236); c.lineTo(x, 236 - th * 0.45); c.lineTo(x + 18, 236); c.fill();
        c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 6, 236 - th); c.lineTo(x - 18, 236 - th - 22); c.moveTo(x + 6, 236 - th); c.lineTo(x + 16, 236 - th - 20); c.stroke();
      }
      for (let x = 210; x < W; x += 340 + R() * 200) { // skull on a stake
        c.fillStyle = '#4a3020'; c.fillRect(x - 3, 150, 6, 88); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(x - 3, 150, 6, 88);
        c.fillStyle = '#e8dcc0'; c.beginPath(); c.arc(x, 146, 13, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(x - 5, 145, 3.5, 0, 7); c.arc(x + 5, 145, 3.5, 0, 7); c.fill();
      }
    });
  },
  add(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, 'rgba(255,120,40,0)'], [1, 'rgba(255,120,40,0.14)']]); c.fillRect(0, 0, w, h); },
  fg(c, W, h) { const R = rng(204); rep(c, () => { for (let x = 0; x < W; x += 300 + R() * 260) { c.fillStyle = '#0a0503'; c.beginPath(); c.ellipse(x, h + 6, 40 + R() * 30, 22 + R() * 10, 0, Math.PI, 0); c.fill(); } }); },
  ground(c, w, h, sc) {
    const g = P([['M', 0, 238], ['L', w, 238], ['L', w, h], ['L', 0, h], ['Z']]);
    inkShape(c, g, { fill: linear(c, 0, 238, 0, h, [[0, '#6e4a30'], [1, '#2e1c10']]), rim: '#ffb860', light: [0.6, -0.8], rimW: 2, ink: INK, inkW: 3, innerW: 1 });
    pebbles(c, w, 244, 262, sc, '#e8dcc0', 205, 18); pebbles(c, w, 244, 262, sc, '#5a3a22', 206, 30);
  },
};

// ------------------------------------------------------------------ 3. TURNIP VILLAGE AT DUSK (purple-orange)
export const village = {
  groundY: 240, rim: '#ffc89a', light: [-0.6, -0.8], tint: '#fff0ec',
  post: { expo: 1.02, tint: [1.0, 0.86, 0.9], tintAmt: 0.14, vig: 0.4, focus: [0.58, 0.5], bloom: 0.8, sat: 1.0, lift: 0.0 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, 190, [[0, '#3c325c'], [0.55, '#9a7290'], [1, '#f0a880']]); c.fillRect(0, 0, w, h); c.fillStyle = '#ffd8a6'; c.beginPath(); c.arc(180, 160, 30, 0, 7); c.fill(); },
  far(c, W, h) { const R = rng(301); rep(c, () => { c.fillStyle = '#6a4c68'; c.beginPath(); c.moveTo(0, 200); for (let x = 0; x <= W; x += 60) c.lineTo(x, 165 + Math.sin(x * .01) * 12); c.lineTo(W, 200); c.fill(); c.fillRect(0, 196, W, 60);
    for (let x = 300; x < W; x += 900) { c.fillStyle = '#4a3450'; c.beginPath(); c.moveTo(x - 14, 170); c.lineTo(x - 8, 110); c.lineTo(x + 8, 110); c.lineTo(x + 14, 170); c.fill(); c.strokeStyle = '#4a3450'; c.lineWidth = 5; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; c.beginPath(); c.moveTo(x, 112); c.lineTo(x + Math.cos(a) * 40, 112 + Math.sin(a) * 40); c.stroke(); } } }); },
  mid(c, W, h) {
    const R = rng(302);
    rep(c, () => {
      for (let x = 80; x < W; x += 320 + R() * 220) {
        const cw = 120 + R() * 40, ch = 80 + R() * 20, b = 236;
        const wall = P([['M', x, b], ['L', x + cw, b], ['L', x + cw, b - ch], ['L', x, b - ch], ['Z']]);
        inkShape(c, wall, { fill: linear(c, 0, b - ch, 0, b, [[0, '#d8c0a8'], [1, '#8a7068']]), rim: '#ffd0a8', light: [-0.6, -0.8], rimW: 2.5, ink: INK, inkW: 3, innerW: 1.2, detail: (k) => { k.strokeStyle = 'rgba(60,40,30,.5)'; k.lineWidth = 2; k.beginPath(); k.moveTo(x, b - ch * .5); k.lineTo(x + cw, b - ch * .5); k.moveTo(x + cw * .3, b - ch); k.lineTo(x + cw * .3, b); k.stroke(); } });
        const roof = P([['M', x - 14, b - ch + 4], ['C', x + cw * .2, b - ch - 60, x + cw * .8, b - ch - 60, x + cw + 14, b - ch + 4], ['Z']]);
        inkShape(c, roof, { fill: linear(c, 0, b - ch - 60, 0, b - ch, [[0, '#c8a060'], [1, '#8a6830']]), rim: '#ffd8a0', light: [-0.6, -0.8], rimW: 3, ink: INK, inkW: 3, innerW: 1.2 });
        c.fillStyle = '#ffcf6a'; c.fillRect(x + cw * .55, b - ch * .8, 22, 20); c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(x + cw * .55, b - ch * .8, 22, 20);
        c.fillStyle = '#5a3a22'; c.fillRect(x + cw * .12, b - 40, 22, 40); c.strokeRect(x + cw * .12, b - 40, 22, 40);
      }
    });
  },
  add(c, w, h) { glow(c, 180, 160, 200, '#e88a60', 0.5); glow(c, 180, 160, 50, '#fff0d0', 0.5); },
  midAdd(c, W, h) { const R = rng(302); rep(c, () => { for (let x = 80; x < W; x += 320 + R() * 220) { const cw = 120 + R() * 40, ch = 80 + R() * 20; R(); glow(c, x + cw * .55 + 11, 236 - ch * .8 + 10, 30, '#ffb04a', 0.6); } }); },
  fg(c, W, h) { const R = rng(304); rep(c, () => { for (let x = 0; x < W; x += 40) { c.fillStyle = '#120a10'; c.fillRect(x, h - 26, 8, 30); } c.fillRect(0, h - 20, W, 5); }); },
  ground(c, w, h, sc) {
    const g = P([['M', 0, 238], ['L', w, 238], ['L', w, h], ['L', 0, h], ['Z']]);
    inkShape(c, g, { fill: linear(c, 0, 238, 0, h, [[0, '#8a6a52'], [1, '#3e2a22']]), rim: '#ffc89a', light: [-0.6, -0.8], rimW: 2, ink: INK, inkW: 3, innerW: 1 });
    // turnip patch tops
    const R = rng(305); c.save(); for (let i = 0; i < 30; i++) { const x = ((R() * WS - sc) % WS + WS) % WS; if (x > w + 10) continue; const y = 248 + R() * 10; c.fillStyle = '#e8d8e8'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke(); c.strokeStyle = '#3a7a30'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 4); c.lineTo(x - 4, y - 12); c.moveTo(x, y - 4); c.lineTo(x + 4, y - 12); c.stroke(); } c.restore();
  },
};

// ------------------------------------------------------------------ 4. CRYSTAL CAVE (purple/cyan glow)
export const crystal = {
  groundY: 238, rim: '#9fe8ff', light: [0.3, -0.95], tint: '#eef6ff',
  post: { expo: 1.2, tint: [0.86, 0.86, 1.05], tintAmt: 0.16, vig: 0.48, focus: [0.58, 0.5], bloom: 1.2, sat: 1.05, lift: 0.0 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#120c24'], [0.6, '#2a2050'], [1, '#33285a']]); c.fillRect(0, 0, w, h); },
  far(c, W, h) { const R = rng(401); rep(c, () => { c.fillStyle = '#251c44'; c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= W; x += 50) c.lineTo(x, 40 + R() * 40); c.lineTo(W, 0); c.fill(); c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= W; x += 60) c.lineTo(x, 180 + R() * 30); c.lineTo(W, h); c.fill(); }); },
  mid(c, W, h) {
    const R = rng(402);
    rep(c, () => {
      c.fillStyle = '#1a1432'; c.strokeStyle = '#0a0716'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= W; x += 30) c.lineTo(x, 18 + R() * 26); c.lineTo(W, 0); c.fill(); c.stroke();
      for (let x = 50; x < W; x += 140 + R() * 180) crystalCluster(c, x, 236, 60 + R() * 70, R() < 0.5 ? ['#b48cff', '#6a3cc8'] : ['#8ff0ff', '#2a8ab8'], R);
      for (let x = 120; x < W; x += 200 + R() * 200) crystalCluster(c, x, 30, -(30 + R() * 30), ['#b48cff', '#6a3cc8'], R);
    });
  },
  midAdd(c, W, h) { const R = rng(402); rep(c, () => { R(); for (let x = 50; x < W; x += 140 + R() * 180) { const hh = 60 + R() * 70; const col = R() < 0.5 ? '#9a6cff' : '#5ad8ff'; glow(c, x, 236 - hh * .4, hh * .9, col, 0.55); R(); R(); R(); R(); R(); R(); } }); },
  add(c, w, h) { c.fillStyle = linear(c, 0, 120, 0, 230, [[0, 'rgba(120,100,220,0)'], [0.5, 'rgba(120,100,220,0.16)'], [1, 'rgba(120,100,220,0)']]); c.fillRect(0, 120, w, 110); },
  fg(c, W, h) { const R = rng(404); rep(c, () => { for (let x = 0; x < W; x += 280 + R() * 300) { c.fillStyle = '#05030c'; c.beginPath(); c.moveTo(x - 50, h); c.lineTo(x - 10, h - 40 - R() * 30); c.lineTo(x + 20, h - 20); c.lineTo(x + 50, h); c.fill(); } }); },
  ground(c, w, h, sc) {
    const g = P([['M', 0, 236], ['L', w, 236], ['L', w, h], ['L', 0, h], ['Z']]);
    inkShape(c, g, { fill: linear(c, 0, 236, 0, h, [[0, '#3a3060'], [1, '#151028']]), rim: '#9fe8ff', light: [0.3, -0.95], rimW: 2, ink: INK, inkW: 3, innerW: 1 });
    pebbles(c, w, 242, 262, sc, '#5a4a8a', 405, 30);
  },
};
function crystalCluster(c, x, base, hh, [lt, dk], R) {
  const n = 3 + Math.floor(R() * 2);
  for (let i = 0; i < n; i++) {
    const a = (i - (n - 1) / 2) * 0.35, ch = hh * (0.6 + R() * 0.5), cw = Math.abs(hh) * 0.16;
    c.save(); c.translate(x + (i - n / 2) * cw * 1.2, base); c.rotate(a);
    const p = P([['M', -cw, 0], ['L', -cw, -ch * 0.8], ['L', 0, -ch], ['L', cw, -ch * 0.8], ['L', cw, 0], ['Z']]);
    inkShape(c, p, { fill: linear(c, -cw, 0, cw, 0, [[0, dk], [0.5, lt], [1, dk]]), ink: '#0a0716', inkW: 2.5, detail: (k) => { k.fillStyle = 'rgba(255,255,255,.35)'; k.fillRect(-cw * 0.3, -ch * 0.8, cw * 0.25, ch * 0.7); } });
    c.restore();
  }
}

// ------------------------------------------------------------------ 5. CASTLE GATE AT DAWN (golden exit)
export const castle = {
  groundY: 240, rim: '#ffe0a0', light: [0.7, -0.7], tint: '#fffaf0',
  post: { expo: 1.02, tint: [1.0, 0.94, 0.84], tintAmt: 0.12, vig: 0.34, focus: [0.62, 0.5], bloom: 0.9, sat: 1.0, lift: 0.0 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, 200, [[0, '#5a6aa8'], [0.5, '#c8a0b8'], [1, '#ffcf90']]); c.fillRect(0, 0, w, h); c.fillStyle = '#fff2cc'; c.beginPath(); c.arc(780, 175, 44, 0, 7); c.fill(); },
  far(c, W, h) { const R = rng(501); rep(c, () => { c.fillStyle = '#8a7a9a'; c.beginPath(); c.moveTo(0, 210); for (let x = 0; x <= W; x += 50) c.lineTo(x, 180 + Math.sin(x * .008) * 14); c.lineTo(W, 210); c.fill(); c.fillRect(0, 205, W, 60); }); },
  mid(c, W, h) {
    const R = rng(502);
    rep(c, () => {
      for (let x = 100; x < W; x += 260 + R() * 200) { // banner poles + bushes
        c.fillStyle = '#4a3a3a'; c.fillRect(x, 110, 5, 128); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(x, 110, 5, 128);
        const f = P([['M', x + 5, 112], ['L', x + 50, 120], ['L', x + 40, 132], ['L', x + 50, 144], ['L', x + 5, 140], ['Z']]); inkShape(c, f, { fill: R() < .5 ? '#d84a4a' : '#4a7ad8', ink: INK, inkW: 2.5 });
        c.fillStyle = '#4a6a3a'; c.beginPath(); c.arc(x + 90, 230, 26, Math.PI, 0); c.fill(); c.stroke();
      }
    });
  },
  add(c, w, h) { glow(c, 780, 175, 260, '#ffb060', 0.6); glow(c, 780, 175, 70, '#fff6e0', 0.6); c.fillStyle = linear(c, 0, 0, w, 0, [[0, 'rgba(255,200,120,0)'], [1, 'rgba(255,200,120,0.18)']]); c.fillRect(0, 0, w, h); },
  fg(c, W, h) { const R = rng(504); rep(c, () => { for (let x = 0; x < W; x += 30 + R() * 40) { c.fillStyle = '#20180e'; c.beginPath(); c.ellipse(x, h + 2, 6, 18 + R() * 12, (R() - .5) * .5, 0, 7); c.fill(); } }); },
  ground(c, w, h, sc) {
    const g = P([['M', 0, 238], ['L', w, 238], ['L', w, h], ['L', 0, h], ['Z']]);
    inkShape(c, g, { fill: linear(c, 0, 238, 0, h, [[0, '#b8a08a'], [1, '#5a4a40']]), rim: '#ffe0a0', light: [0.7, -0.7], rimW: 2, ink: INK, inkW: 3, innerW: 1, detail: (k) => { k.strokeStyle = 'rgba(60,40,30,.5)'; k.lineWidth = 1.5; const off = sc % 40; for (let x = -off; x < w; x += 40) { k.beginPath(); k.moveTo(x, 238); k.lineTo(x - 10, h); k.stroke(); } } });
  },
};

export const ENVS = { forest, camp, village, crystal, castle };
