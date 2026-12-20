// Five painted worlds for the gorilla chase, rainforest to rescue.
// Layers: sky (static), far / mid (strips, parallax 0.15 / 0.5), midAdd (additive strip), add (static additive light),
// fg (strip, 1.4), ground(c,w,h,scroll) each frame.  groundY, rim, light, tint (stickman), post (grade).
import { P, inkShape, linear, glow, rng } from './paint.js';
export const WS = 2400;
const INK = '#050604';
const rep = (c, fn) => { for (const dx of [-WS, 0, WS]) { c.save(); c.translate(dx, 0); fn(); c.restore(); } };
const wrapX = (x0, sc, w, pad = 20) => { const x = ((x0 - sc) % WS + WS) % WS; return x > w + pad ? null : x; };

function leafClump(c, x, y, r, col, dk, R, n = 7) {
  for (let i = 0; i < n; i++) { const a = R() * 6.28, d = R() * r * 0.6, lx = x + Math.cos(a) * d, ly = y + Math.sin(a) * d * 0.6, rr = r * (0.4 + R() * 0.3);
    c.fillStyle = i % 2 ? col : dk; c.beginPath(); c.ellipse(lx, ly, rr, rr * 0.7, R() * 3, 0, 7); c.fill(); }
}
function fern(c, x, base, hh, col, d = 1) {
  c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2.5;
  for (let f = -2; f <= 2; f++) { const a = -Math.PI / 2 + f * 0.45, tx = x + Math.cos(a) * hh, ty = base + Math.sin(a) * hh;
    c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x + Math.cos(a) * hh * 0.5 + f * 8, base + Math.sin(a) * hh * 0.6, tx, ty); c.stroke();
    for (let k = 1; k < 6; k++) { const u = k / 6, px = x + (tx - x) * u, py = base + (ty - base) * u; c.beginPath(); c.ellipse(px, py, 7 * (1 - u * 0.5), 2.5, a + 1.2, 0, 7); c.fill(); c.beginPath(); c.ellipse(px, py, 7 * (1 - u * 0.5), 2.5, a - 1.2, 0, 7); c.fill(); } }
  c.restore();
}
function trunk(c, x, top, base, wd, fill, rim, light) {
  inkShape(c, P([['M', x - wd, base], ['C', x - wd * 0.8, base - 60, x - wd * 0.7, top + 40, x - wd * 0.6, top], ['L', x + wd * 0.6, top], ['C', x + wd * 0.7, top + 40, x + wd * 0.8, base - 60, x + wd, base], ['Z']]),
    { fill, rim, light, rimW: 3, ink: INK, inkW: 2.5, innerW: 1, detail: (k) => { k.strokeStyle = 'rgba(0,0,0,.3)'; k.lineWidth = 2; for (let y = top + 20; y < base; y += 26) { k.beginPath(); k.moveTo(x - wd * 0.6, y); k.quadraticCurveTo(x, y + 6, x + wd * 0.5, y - 2); k.stroke(); } } });
}
function vine(c, x, y0, y1, col) { c.save(); c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y0); for (let y = y0; y < y1; y += 20) c.quadraticCurveTo(x + 8 * Math.sin(y), y + 10, x + 3 * Math.sin(y * 0.3), y + 20); c.stroke();
  c.fillStyle = col; for (let y = y0 + 15; y < y1; y += 28) { c.beginPath(); c.ellipse(x + 6, y, 6, 3, 0.6, 0, 7); c.fill(); } c.restore(); }
function rain(c, W, h, R) { c.save(); c.strokeStyle = 'rgba(190,220,240,.35)'; c.lineWidth = 1.4; for (let i = 0; i < 260; i++) { const x = R() * W, y = R() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 16); c.stroke(); } c.restore(); }
function mossGround(c, w, h, gy, top, bot, rim, light, sc, seed, tuft) {
  inkShape(c, P([['M', 0, gy], ['L', w, gy], ['L', w, h], ['L', 0, h], ['Z']]), { fill: linear(c, 0, gy, 0, h, [[0, top], [1, bot]]), rim, light, rimW: 2, ink: INK, inkW: 3, innerW: 1 });
  const R = rng(seed); c.save(); c.strokeStyle = tuft; c.lineWidth = 2;
  for (let i = 0; i < 30; i++) { const x = wrapX(R() * WS, sc, w), y = gy + 2 + R() * 4; if (x == null) continue; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x + k * 3, y); c.lineTo(x + k * 5, y - 8 - R() * 8); c.stroke(); } }
  c.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 20; i++) { const x = wrapX(R() * WS, sc, w), y = gy + 10 + R() * (h - gy - 14); if (x == null) continue; c.beginPath(); c.ellipse(x, y, 5 + R() * 6, 2.5, 0, 0, 7); c.fill(); }
  c.restore();
}

// ------------------------------------------------------------------ 1. MISTY JUNGLE FLOOR (green morning haze, sun shafts)
export const jungle = {
  groundY: 238, rim: '#9ac8d8', light: [0.45, -0.89], tint: '#eef4f4',
  post: { expo: 1.5, tint: [0.78, 0.95, 0.92], tintAmt: 0.2, vig: 0.58, focus: [0.6, 0.45], bloom: 0.9, sat: 0.85, lift: 0.01 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#0e1a20'], [0.5, '#1a3030'], [1, '#14241e']]); c.fillRect(0, 0, w, h); },
  far(c, W, h) { const R = rng(2101); rep(c, () => { for (let x = 0; x < W; x += 60 + R() * 60) { c.fillStyle = '#1e3430'; c.fillRect(x, 40, 10 + R() * 8, 200); leafClump(c, x + 6, 40 + R() * 30, 50 + R() * 30, '#22403a', '#1a3430', R, 5); } }); },
  mid(c, W, h) {
    const R = rng(2102);
    rep(c, () => {
      for (let x = 40; x < W; x += 180 + R() * 220) { trunk(c, x, 0, 238, 18 + R() * 10, linear(c, 0, 0, 0, 238, [[0, '#2a2620'], [1, '#141210']]), '#9ac8d8', [0.45, -0.89]); vine(c, x + 40 + R() * 40, 0, 120 + R() * 90, '#1e4a26'); }
      for (let x = 0; x < W; x += 70) leafClump(c, x, 10 + R() * 20, 60, '#0e2418', '#0a1a12', R, 6);
      for (let x = 30; x < W; x += 110 + R() * 120) fern(c, x, 238, 40 + R() * 30, '#123a1e');
    });
  },
  midAdd(c, W, h) { const R = rng(2103); rep(c, () => { for (let i = 0; i < 6; i++) { const x = R() * W, y = 100 + R() * 90; glow(c, x, y, 5, '#ff2a2a', 0.8); glow(c, x + 9, y, 5, '#ff2a2a', 0.8); } }); },
  add(c, w, h) { c.save(); c.globalAlpha = 0.1; c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#b8e0ff'], [1, 'rgba(184,224,255,0)']]);
    for (const x of [560]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 40, 0); c.lineTo(x - 60, h); c.lineTo(x - 130, h); c.closePath(); c.fill(); } c.restore();
    c.fillStyle = linear(c, 0, 150, 0, 238, [[0, 'rgba(120,160,170,0)'], [0.7, 'rgba(120,160,170,.22)'], [1, 'rgba(120,160,170,0)']]); c.fillRect(0, 150, w, 90); },
  fg(c, W, h) { const R = rng(2104); rep(c, () => { for (let x = 0; x < W; x += 260 + R() * 260) { c.save(); c.globalAlpha = 1; fern(c, x, h + 10, 60 + R() * 30, '#020604'); c.restore(); } rain(c, W, h, R); }); },
  ground(c, w, h, sc) { mossGround(c, w, h, 238, '#2e281c', '#120e08', '#9ac8d8', [0.45, -0.89], sc, 2105, '#163a1e'); },
};

// ------------------------------------------------------------------ 2. ROPE BRIDGE OVER THE GORGE (hot midday, mist below)
export const bridge = {
  groundY: 222, rim: '#ff9a6a', light: [0.6, -0.8], tint: '#fff0ea',
  post: { expo: 1.22, tint: [1.0, 0.8, 0.78], tintAmt: 0.16, vig: 0.55, focus: [0.6, 0.45], bloom: 1.0, sat: 0.95, lift: 0 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#1a1018'], [0.5, '#5a1e20'], [1, '#b8482a']]); c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a1a20'; for (const [x, y, r] of [[120, 30, 50], [200, 20, 60], [300, 34, 46], [560, 26, 56], [660, 18, 64], [780, 30, 50]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } },
  far(c, W, h) { const R = rng(2201); rep(c, () => { c.fillStyle = '#3a1e22'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= W; x += 60) c.lineTo(x, 90 + R() * 50); c.lineTo(W, h); c.fill();
    c.fillStyle = '#24141a'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= W; x += 50) c.lineTo(x, 150 + R() * 40); c.lineTo(W, h); c.fill(); }); },
  mid(c, W, h) {
    const R = rng(2202);
    rep(c, () => {
      // cliff walls with waterfalls ribbons far below
      for (let x = 0; x < W; x += 300 + R() * 200) { inkShape(c, P([['M', x, h], ['L', x + 10, 140 + R() * 30], ['L', x + 60, 120 + R() * 20], ['L', x + 90, h], ['Z']]), { fill: linear(c, 0, 120, 0, h, [[0, '#3a2a26'], [1, '#140c0c']]), ink: INK, inkW: 2.5 }); leafClump(c, x + 45, 125, 40, '#1a2a1a', '#101a10', R, 6); }
      // rope posts
      for (let x = 0; x < W; x += 200) { c.fillStyle = '#5a3a22'; c.fillRect(x, 160, 6, 64); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(x, 160, 6, 64); }
      c.strokeStyle = '#a07a48'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= W; x += 200) { c.moveTo(x + 3, 166); c.quadraticCurveTo(x + 103, 186, x + 203, 166); } c.stroke();
      c.lineWidth = 1.5; for (let x = 10; x < W; x += 20) { const y = 166 + 20 * Math.sin(Math.PI * ((x % 200) / 200)) * 0.5 + 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x, 222); c.stroke(); }
    });
  },
  add(c, w, h) { c.fillStyle = linear(c, 0, 200, 0, h, [[0, 'rgba(255,120,80,0)'], [1, 'rgba(255,140,100,.25)']]); c.fillRect(0, 200, w, h - 200); glow(c, 820, 200, 240, '#ff5a2a', 0.45); },
  fg(c, W, h) { const R = rng(2204); rep(c, () => { for (let x = 0; x < W; x += 400 + R() * 300) { c.fillStyle = 'rgba(60,30,30,.7)'; c.beginPath(); c.ellipse(x, h - 6, 90, 14, 0, 0, 7); c.fill(); } rain(c, W, h, R); }); },
  ground(c, w, h, sc) { // plank deck, the gorge below shows between planks
    c.fillStyle = linear(c, 0, 222, 0, h, [[0, '#2a1416'], [1, '#100808']]); c.fillRect(0, 222, w, h - 222);
    const off = ((sc % 26) + 26) % 26;
    for (let x = -off - 26; x < w + 26; x += 26) inkShape(c, P([['M', x, 222], ['L', x + 22, 222], ['L', x + 22, 234], ['L', x, 234], ['Z']]), { fill: linear(c, 0, 222, 0, 234, [[0, '#8a6a46'], [1, '#4a3020']]), rim: '#ff9a6a', light: [0.6, -0.8], rimW: 1.5, ink: INK, inkW: 2, innerW: .8 });
    c.strokeStyle = '#a07a48'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 236); c.lineTo(w, 236); c.stroke();
  },
};

// ------------------------------------------------------------------ 3. BAMBOO GROVE AT NIGHT (blue moonlight, fireflies)
export const bamboo = {
  groundY: 238, rim: '#b8e0ff', light: [0.35, -0.94], tint: '#f0f6ff',
  post: { expo: 1.45, tint: [0.8, 0.92, 1.05], tintAmt: 0.18, vig: 0.55, focus: [0.58, 0.48], bloom: 1.1, sat: 0.9, lift: 0.02 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#0a1830'], [0.6, '#1c3a50'], [1, '#24485a']]); c.fillRect(0, 0, w, h); c.fillStyle = '#eef6ff'; c.beginPath(); c.arc(300, 50, 24, 0, 7); c.fill(); },
  far(c, W, h) { const R = rng(2301); rep(c, () => { for (let x = 0; x < W; x += 18 + R() * 20) { c.fillStyle = '#1e3e48'; c.fillRect(x, 0, 6, h); } }); },
  mid(c, W, h) {
    const R = rng(2302);
    rep(c, () => {
      for (let x = 20; x < W; x += 50 + R() * 70) { const wd = 7 + R() * 5;
        inkShape(c, P([['M', x - wd, 240], ['L', x - wd, 0], ['L', x + wd, 0], ['L', x + wd, 240], ['Z']]), { fill: linear(c, x - wd, 0, x + wd, 0, [[0, '#1e4a32'], [0.6, '#3a7a4a'], [1, '#1e4a32']]), rim: '#b8e0ff', light: [0.35, -0.94], rimW: 2, ink: INK, inkW: 2, innerW: .8,
          detail: (k) => { k.strokeStyle = INK; k.lineWidth = 2; for (let y = 20 + R() * 30; y < 240; y += 44) { k.beginPath(); k.moveTo(x - wd, y); k.lineTo(x + wd, y); k.stroke(); } } });
        c.fillStyle = '#2a5a3a'; for (let k = 0; k < 3; k++) { const y = 30 + R() * 150; c.beginPath(); c.ellipse(x + wd + 12, y, 16, 3.5, -0.4, 0, 7); c.fill(); }
      }
    });
  },
  midAdd(c, W, h) { const R = rng(2303); rep(c, () => { for (let i = 0; i < 22; i++) glow(c, R() * W, 60 + R() * 170, 4 + R() * 4, '#e4ff7a', 0.7); for (let i = 0; i < 5; i++) { const x = R() * W, y = 120 + R() * 70; glow(c, x, y, 5, '#ff2a2a', 0.9); glow(c, x + 10, y, 5, '#ff2a2a', 0.9); } }); },
  add(c, w, h) { glow(c, 300, 50, 170, '#6a9ac8', 0.5); glow(c, 300, 50, 46, '#eef6ff', 0.5);
    c.fillStyle = linear(c, 0, 160, 0, 238, [[0, 'rgba(120,150,180,0)'], [0.6, 'rgba(120,150,180,.32)'], [1, 'rgba(120,150,180,.1)']]); c.fillRect(0, 140, w, 124); },
  fg(c, W, h) { const R = rng(2304); rep(c, () => { for (let x = 0; x < W; x += 220 + R() * 240) { c.fillStyle = '#020806'; c.fillRect(x, 0, 14, h); } }); },
  ground(c, w, h, sc) { mossGround(c, w, h, 238, '#2a3a2a', '#0e140e', '#b8e0ff', [0.35, -0.94], sc, 2305, '#1e3a26'); },
};

// ------------------------------------------------------------------ 4. BEHIND THE WATERFALL (cool turquoise spray, rainbow)
export const falls = {
  groundY: 238, rim: '#a8e8ff', light: [0.4, -0.92], tint: '#eef8ff',
  post: { expo: 1.38, tint: [0.8, 0.92, 1.05], tintAmt: 0.18, vig: 0.52, focus: [0.6, 0.5], bloom: 1.05, sat: 0.92, lift: 0.01 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#08141e'], [1, '#14283a']]); c.fillRect(0, 0, w, h); },
  far(c, W, h) { const R = rng(2401); rep(c, () => { // wall of falling water
    c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#2a4a60'], [1, '#4a7088']]); c.fillRect(0, 0, W, h);
    c.strokeStyle = 'rgba(200,230,255,.45)'; c.lineWidth = 2; for (let i = 0; i < 160; i++) { const x = R() * W, y = R() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 20 + R() * 30); c.stroke(); } }); },
  mid(c, W, h) {
    const R = rng(2402);
    rep(c, () => {
      for (let x = 0; x < W; x += 240 + R() * 200) { inkShape(c, P([['M', x - 40, 240], ['C', x - 50, 160, x - 30, 100, x, 80 + R() * 40], ['C', x + 40, 110, x + 60, 170, x + 50, 240], ['Z']]), { fill: linear(c, 0, 80, 0, 240, [[0, '#4a5a5a'], [1, '#1e2a2a']]), rim: '#a8e8ff', light: [0.4, -0.92], rimW: 3, ink: INK, inkW: 2.5, innerW: 1 });
        leafClump(c, x, 90, 30, '#1a3a2a', '#12281e', R, 5); fern(c, x + 30, 238, 34, '#12301e'); }
      c.fillStyle = '#1e2e2e'; c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= W; x += 40) c.lineTo(x, 24 + R() * 20); c.lineTo(W, 0); c.fill();
    });
  },
  add(c, w, h) { c.save(); c.globalAlpha = 0.12; c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#c8e8ff'], [1, 'rgba(200,232,255,0)']]); c.beginPath(); c.moveTo(520, 0); c.lineTo(580, 0); c.lineTo(520, h); c.lineTo(400, h); c.closePath(); c.fill(); c.restore();
    c.fillStyle = linear(c, 0, 170, 0, 238, [[0, 'rgba(200,230,255,0)'], [1, 'rgba(200,230,255,.25)']]); c.fillRect(0, 170, w, 70); },
  fg(c, W, h) { const R = rng(2404); rep(c, () => { for (let x = 0; x < W; x += 30 + R() * 30) { c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(x, h - 4 - R() * 10, 6 + R() * 8, 0, 7); c.fill(); } }); },
  ground(c, w, h, sc) { inkShape(c, P([['M', 0, 238], ['L', w, 238], ['L', w, h], ['L', 0, h], ['Z']]), { fill: linear(c, 0, 238, 0, h, [[0, '#2a3a44'], [1, '#0a1218']]), rim: '#a8e8ff', light: [0.4, -0.92], rimW: 2, ink: INK, inkW: 3, innerW: 1 });
    const R = rng(2405); c.save(); c.fillStyle = 'rgba(200,255,255,.35)'; for (let i = 0; i < 24; i++) { const x = wrapX(R() * WS, sc, w); if (x == null) continue; c.beginPath(); c.ellipse(x, 246 + R() * 14, 10 + R() * 14, 2.5, 0, 0, 7); c.fill(); } c.restore(); },
};

// ------------------------------------------------------------------ 5. RANGER STATION AT SUNRISE (golden exit)
export const ranger = {
  groundY: 238, rim: '#ffe4a8', light: [0.72, -0.69], tint: '#fffaf0',
  post: { expo: 1.02, tint: [1.0, 0.93, 0.84], tintAmt: 0.12, vig: 0.34, focus: [0.62, 0.5], bloom: 0.95, sat: 1.05, lift: 0 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, 220, [[0, '#6a8ac8'], [0.5, '#f0a8a0'], [1, '#ffd890']]); c.fillRect(0, 0, w, h); c.fillStyle = '#fff4d0'; c.beginPath(); c.arc(800, 200, 44, 0, 7); c.fill(); },
  far(c, W, h) { const R = rng(2501); rep(c, () => { c.fillStyle = '#7a8a7a'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= W; x += 50) c.lineTo(x, 170 + R() * 30); c.lineTo(W, h); c.fill(); }); },
  mid(c, W, h) {
    const R = rng(2502);
    rep(c, () => { for (let x = 30; x < W; x += 200 + R() * 220) { trunk(c, x, 120, 238, 10, '#4a3626', '#ffe4a8', [0.72, -0.69]); leafClump(c, x, 120, 54, '#3a6a3a', '#2a5030', R, 7); }
      for (let x = 0; x < W; x += 24) { c.fillStyle = '#6a4a2a'; c.fillRect(x, 214, 4, 24); } c.fillRect(0, 218, W, 3); });
  },
  add(c, w, h) { glow(c, 800, 200, 280, '#ffaa60', 0.6); glow(c, 800, 200, 70, '#fff6e0', 0.6); c.fillStyle = linear(c, 0, 0, w, 0, [[0, 'rgba(255,200,120,0)'], [1, 'rgba(255,200,120,.2)']]); c.fillRect(0, 0, w, h); },
  fg(c, W, h) { const R = rng(2504); rep(c, () => { for (let x = 0; x < W; x += 30 + R() * 40) { c.fillStyle = '#1e1a0e'; c.beginPath(); c.ellipse(x, h + 2, 6, 16 + R() * 12, (R() - .5) * .5, 0, 7); c.fill(); } }); },
  ground(c, w, h, sc) { mossGround(c, w, h, 238, '#8a7a50', '#4a3a24', '#ffe4a8', [0.72, -0.69], sc, 2505, '#5a7a3a'); },
};

export const ENVS = { jungle, bridge, bamboo, falls, ranger };
