// Five painted worlds for the tsunami escape: the emptied beach → boardwalk → downtown → hill road → the hilltop safe zone (calm).
// All worlds share groundY (cross-dissolve).  Eerie bright-tropical light under a bruised sky; the sea has pulled back.
import { P, inkShape, linear, glow, rng } from '../paint.js';
export const WS = 2400;
const INK = '#04070a', GY = 236;
const rep = (c, fn) => { for (const dx of [-WS, 0, WS]) { c.save(); c.translate(dx, 0); fn(); c.restore(); } };
const wrapX = (x0, sc, w, pad = 30) => { const x = ((x0 - sc) % WS + WS) % WS; return x > w + pad ? null : x; };

function eerieSky(c, w, h, cols, R) { c.fillStyle = linear(c, 0, 0, 0, h, cols); c.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) { const x = R() * w, y = 14 + R() * 100; c.fillStyle = R() > 0.5 ? 'rgba(60,70,90,.55)' : 'rgba(255,230,200,.25)'; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + k * 46, y + Math.sin(k * 2) * 6, 56, 16, 0, 0, 7); c.fill(); } } }
function palm(c, x, base, ht, lean, col = '#0e2a1a') {
  c.strokeStyle = '#6a4a2a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x + lean * 0.3, base - ht * 0.6, x + lean, base - ht); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 1.5; for (let k = 1; k < 8; k++) { const u = k / 8, px = x + lean * u * u, py = base - ht * u; c.beginPath(); c.moveTo(px - 4, py); c.lineTo(px + 4, py - 2); c.stroke(); }
  const tx = x + lean, ty = base - ht; c.fillStyle = col; for (let k = 0; k < 7; k++) { const a = -Math.PI + k * (Math.PI / 6) + 0.1, len = 34 + (k % 2) * 10;
    c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + Math.cos(a) * len * 0.6, ty + Math.sin(a) * len * 0.6 - 10, tx + Math.cos(a) * len, ty + Math.sin(a) * len * 0.4 + 12); c.quadraticCurveTo(tx + Math.cos(a) * len * 0.5, ty + Math.sin(a) * len * 0.3, tx, ty); c.fill(); }
  c.fillStyle = '#4a2e14'; c.beginPath(); c.arc(tx - 3, ty + 4, 4, 0, 7); c.arc(tx + 4, ty + 5, 4, 0, 7); c.fill();
}
function sandGround(c, w, h, sc, top, bot, rim, light, seed, wet = false) {
  inkShape(c, P([['M', 0, GY], ['L', w, GY], ['L', w, h], ['L', 0, h], ['Z']]), { fill: linear(c, 0, GY, 0, h, [[0, top], [1, bot]]), rim, light, rimW: 2, ink: INK, inkW: 3, innerW: 1 });
  const R = rng(seed); for (let i = 0; i < 30; i++) { const x = wrapX(R() * WS, sc, w), y = GY + 6 + R() * 18; if (x == null) continue;
    if (wet) { c.fillStyle = 'rgba(170,220,235,.55)'; c.beginPath(); c.ellipse(x, y, 16 + R() * 20, 2.5, 0, 0, 7); c.fill(); }
    else if (R() > 0.6) { c.fillStyle = '#f8f0e0'; c.beginPath(); c.moveTo(x - 5, y); c.quadraticCurveTo(x, y - 7, x + 5, y); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 1; c.stroke(); }
    else { c.fillStyle = 'rgba(120,90,50,.35)'; c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill(); } }
}
function building(c, x, base, wd, ht, col, R, win = '#ffe9b0') {
  inkShape(c, P([['M', x, base], ['L', x, base - ht], ['L', x + wd, base - ht], ['L', x + wd, base], ['Z']]), { fill: col, rim: '#fff0d8', light: [0.6, -0.8], rimW: 2, ink: INK, inkW: 2, innerW: 0.8,
    detail: (k) => { for (let yy = base - ht + 10; yy < base - 18; yy += 18) for (let xx = x + 8; xx < x + wd - 10; xx += 16) { k.fillStyle = R() > 0.7 ? win : 'rgba(30,40,60,.55)'; k.fillRect(xx, yy, 8, 10); } } });
}

// ---------------------------------------------------------------- 1. THE EMPTIED BEACH (sea pulled back, stranded fish, umbrellas, palms)
export const beach = {
  groundY: GY, rim: '#fff2d0', light: [0.7, -0.7], tint: '#fffaf0',
  post: { expo: 1.1, tint: [1.0, 0.94, 0.86], tintAmt: 0.14, vig: 0.5, focus: [0.6, 0.45], bloom: 0.6, sat: 1.05, lift: 0.02 },
  sky(c, w, h) { eerieSky(c, w, h, [[0, '#2a3a5a'], [0.45, '#7a8aa0'], [0.8, '#f0c890'], [1, '#e0a870']], rng(6100)); glow(c, 760, 120, 90, '#fff0c0', 0.7); },
  far(c, W, h) { const R = rng(6101); rep(c, () => { c.fillStyle = '#3a8aa8'; c.fillRect(0, 196, W, 12); c.fillStyle = '#5ab0c8'; c.fillRect(0, 194, W, 3); // the sea, far out
    for (let x = 0; x < W; x += 260 + R() * 200) { c.fillStyle = '#d8c8a0'; c.fillRect(x, 207, 30 + R() * 30, 2); }
    for (let x = 300; x < W; x += 900) { c.fillStyle = '#2a4a5a'; c.beginPath(); c.moveTo(x, 196); c.lineTo(x + 30, 160); c.lineTo(x + 70, 196); c.fill(); } }); },
  mid(c, W, h) { const R = rng(6102); const cols = ['#ff5a4a', '#ffd04a', '#4ab0ff', '#ff8ad0']; rep(c, () => {
    for (let x = 80; x < W; x += 240 + R() * 140) palm(c, x, 236, 110 + R() * 40, 20 + R() * 30);
    for (let x = 200; x < W; x += 320 + R() * 120) { const col = cols[Math.floor(R() * 4)]; c.strokeStyle = '#eee'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 236); c.lineTo(x - 6, 176); c.stroke();
      c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 46, 186); c.quadraticCurveTo(x - 6, 150, x + 34, 180); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - 20, 172); c.quadraticCurveTo(x - 8, 160, x + 6, 168); c.lineTo(x - 6, 176); c.fill(); } }); },
  add(c, w, h) { glow(c, 760, 120, 260, '#ffe0b0', 0.25); },
  fg(c, W, h) { const R = rng(6104); rep(c, () => { for (let x = 0; x < W; x += 500 + R() * 300) { c.fillStyle = '#081a10'; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + k * 12, h, 5, 40 + R() * 20, -0.4 + k * 0.2, 0, 7); c.fill(); } } }); },
  ground(c, w, h, sc) { sandGround(c, w, h, sc, '#e8c890', '#9a7a4a', '#fff2d0', [0.7, -0.7], 6105, true);
    const R = rng(6106); for (let i = 0; i < 6; i++) { const x = wrapX(R() * WS, sc, w); if (x == null) continue; const y = GY + 10 + R() * 10; c.fillStyle = '#c8d8e0'; c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, 9, 4, 0.2, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - 9, y); c.lineTo(x - 15, y - 4); c.lineTo(x - 15, y + 4); c.closePath(); c.fill(); c.stroke(); } },
};

// ---------------------------------------------------------------- 2. BOARDWALK (planks, snack stalls, a ferris wheel, bunting)
export const boardwalk = {
  groundY: GY, rim: '#ffe8c8', light: [0.7, -0.7], tint: '#fff8ee',
  post: { expo: 1.1, tint: [1.0, 0.92, 0.84], tintAmt: 0.14, vig: 0.52, focus: [0.6, 0.45], bloom: 0.62, sat: 1.05, lift: 0.02 },
  sky(c, w, h) { eerieSky(c, w, h, [[0, '#26344e'], [0.45, '#6a7a96'], [0.8, '#e8b888'], [1, '#d09060']], rng(6200)); },
  far(c, W, h) { const R = rng(6201); rep(c, () => { for (const x of [500, 1700]) { c.strokeStyle = '#3a3a4a'; c.lineWidth = 4; c.beginPath(); c.arc(x, 130, 70, 0, 7); c.stroke(); c.lineWidth = 2; for (let k = 0; k < 12; k++) { const a = k * 0.5236; c.beginPath(); c.moveTo(x, 130); c.lineTo(x + Math.cos(a) * 70, 130 + Math.sin(a) * 70); c.stroke(); c.fillStyle = ['#ff5a4a', '#ffd04a', '#4ab0ff'][k % 3]; c.fillRect(x + Math.cos(a) * 70 - 5, 130 + Math.sin(a) * 70, 10, 9); }
    c.lineWidth = 4; c.beginPath(); c.moveTo(x - 40, 236); c.lineTo(x, 130); c.lineTo(x + 40, 236); c.stroke(); }
    for (let x = 0; x < W; x += 80 + R() * 60) { c.fillStyle = '#2e3a4a'; c.fillRect(x, 186 - R() * 20, 50, 60); } }); },
  mid(c, W, h) { const R = rng(6202); const cols = [['#ff5a4a', '#fff'], ['#4ab0ff', '#fff'], ['#ffd04a', '#e84a3a'], ['#5ad08a', '#fff']]; rep(c, () => {
    for (let x = 100; x < W; x += 300 + R() * 100) { const [a, b] = cols[Math.floor(R() * 4)]; inkShape(c, P([['M', x, 236], ['L', x, 182], ['L', x + 110, 182], ['L', x + 110, 236], ['Z']]), { fill: '#e8d8b8', rim: '#fff0d8', light: [0.7, -0.7], rimW: 2, ink: INK, inkW: 2, innerW: 0.8,
      detail: (k) => { k.fillStyle = '#5a3a2a'; k.fillRect(x + 8, 200, 94, 30); k.fillStyle = '#ffe9b0'; k.fillRect(x + 12, 204, 86, 10); } });
      for (let s = 0; s < 6; s++) { c.fillStyle = s % 2 ? a : b; c.beginPath(); c.moveTo(x - 6 + s * 20.3, 170); c.lineTo(x + 14.3 + s * 20.3, 170); c.lineTo(x + 14.3 + s * 20.3, 186); c.quadraticCurveTo(x + 4 + s * 20.3, 194, x - 6 + s * 20.3, 186); c.fill(); } c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(x - 6, 170, 122, 16); }
    c.strokeStyle = '#333'; c.lineWidth = 1.2; c.beginPath(); for (let x = 0; x < W; x += 150) { c.moveTo(x, 150); c.quadraticCurveTo(x + 75, 170, x + 150, 150); } c.stroke(); for (let x = 0; x < W; x += 18) { c.fillStyle = ['#ff5a4a', '#ffd04a', '#4ab0ff'][(x / 18) % 3 | 0]; const y = 150 + 20 * (1 - Math.pow(((x % 150) - 75) / 75, 2)) * 0.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 8, y); c.lineTo(x + 4, y + 9); c.fill(); } }); },
  add(c, w, h) { glow(c, 400, 205, 70, '#ffe9b0', 0.2); },
  fg(c, W, h) { const R = rng(6204); rep(c, () => { for (let x = 0; x < W; x += 140) { c.fillStyle = '#1a1008'; c.fillRect(x, h - 30, 8, 30); } c.fillStyle = '#2a1a0c'; c.fillRect(0, h - 34, W, 6); }); },
  ground(c, w, h, sc) { inkShape(c, P([['M', 0, GY], ['L', w, GY], ['L', w, h], ['L', 0, h], ['Z']]), { fill: linear(c, 0, GY, 0, h, [[0, '#a87a4a'], [1, '#5a3a1e']]), rim: '#ffe8c8', light: [0.7, -0.7], rimW: 2, ink: INK, inkW: 3, innerW: 1 });
    c.strokeStyle = 'rgba(40,24,10,.6)'; c.lineWidth = 1.5; for (let k = 0; k < 60; k++) { const x = ((k * 46 - sc) % 2760 + 2760) % 2760; if (x > w + 10) continue; c.beginPath(); c.moveTo(x, GY); c.lineTo(x - 10, h); c.stroke(); } },
};

// ---------------------------------------------------------------- 3. DOWNTOWN (shops, hotels, traffic lights, a tsunami-route sign)
export const downtown = {
  groundY: GY, rim: '#e8f0ff', light: [0.6, -0.8], tint: '#f6f8ff',
  post: { expo: 1.12, tint: [0.94, 0.96, 1.0], tintAmt: 0.14, vig: 0.55, focus: [0.6, 0.45], bloom: 0.6, sat: 1.0, lift: 0.02 },
  sky(c, w, h) { eerieSky(c, w, h, [[0, '#1e2a44'], [0.5, '#5a6a8a'], [0.85, '#d8a880'], [1, '#b08060']], rng(6300)); },
  far(c, W, h) { const R = rng(6301); rep(c, () => { for (let x = 0; x < W; x += 60 + R() * 50) { const ht = 60 + R() * 110; c.fillStyle = R() > 0.5 ? '#3a4660' : '#46526a'; c.fillRect(x, 236 - ht, 50 + R() * 30, ht); } }); },
  mid(c, W, h) { const R = rng(6302); const cols = ['#d8b890', '#b8c8d8', '#e0a890', '#c8d0a8', '#f0d8b0']; rep(c, () => {
    for (let x = 40; x < W; x += 140 + R() * 60) building(c, x, 236, 100 + R() * 30, 90 + R() * 70, cols[Math.floor(R() * 5)], R);
    for (let x = 300; x < W; x += 600) { c.fillStyle = '#2a2a2a'; c.fillRect(x - 2, 170, 4, 66); c.fillRect(x - 8, 150, 16, 34); for (const [k, col] of [[0, '#ff4030'], [1, '#ffc030'], [2, '#40e060']]) { c.fillStyle = col; c.beginPath(); c.arc(x, 157 + k * 10, 3.5, 0, 7); c.fill(); } }
    for (let x = 520; x < W; x += 1000) { c.fillStyle = '#3a3a3a'; c.fillRect(x - 2, 176, 4, 60); c.fillStyle = '#2a6ab0'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.fillRect(x - 26, 150, 52, 34); c.strokeRect(x - 24, 152, 48, 30);
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - 14, 176); c.quadraticCurveTo(x - 10, 156, x + 8, 160); c.quadraticCurveTo(x - 2, 164, x + 2, 170); c.quadraticCurveTo(x - 6, 168, x - 6, 176); c.fill(); c.beginPath(); c.moveTo(x + 10, 170); c.lineTo(x + 18, 166); c.lineTo(x + 10, 162); c.fill(); } }); },
  add(c, w, h) { glow(c, 300, 190, 60, '#ffe9b0', 0.18); },
  fg(c, W, h) { const R = rng(6304); rep(c, () => { for (let x = 100; x < W; x += 700 + R() * 200) { c.fillStyle = '#05070a'; c.fillRect(x, 200, 6, 64); c.beginPath(); c.arc(x + 3, 196, 10, 0, 7); c.fill(); } }); },
  ground(c, w, h, sc) { inkShape(c, P([['M', 0, GY], ['L', w, GY], ['L', w, h], ['L', 0, h], ['Z']]), { fill: linear(c, 0, GY, 0, h, [[0, '#5a5e66'], [1, '#22252a']]), rim: '#e8f0ff', light: [0.6, -0.8], rimW: 2, ink: INK, inkW: 3, innerW: 1 });
    c.fillStyle = '#f0f0f0'; for (let k = 0; k < 40; k++) { const x = ((k * 120 - sc) % 4800 + 4800) % 4800; if (x > w + 60) continue; c.fillRect(x, GY + 14, 60, 3); } },
};

// ---------------------------------------------------------------- 4. HILL ROAD (switchback, guardrail, evacuation arrows, jungle)
export const hillroad = {
  groundY: GY, rim: '#fff0d0', light: [0.7, -0.7], tint: '#fffaf0',
  post: { expo: 1.12, tint: [1.0, 0.96, 0.88], tintAmt: 0.12, vig: 0.5, focus: [0.6, 0.45], bloom: 0.6, sat: 1.05, lift: 0.02 },
  sky(c, w, h) { eerieSky(c, w, h, [[0, '#2a3a5a'], [0.5, '#7a8aa8'], [0.85, '#f0c898'], [1, '#d8a878']], rng(6400)); },
  far(c, W, h) { const R = rng(6401); rep(c, () => { c.fillStyle = '#4a7a5a'; c.fill(P([['M', 0, 210], ['C', 300, 120, 600, 150, 900, 110], ['C', 1200, 80, 1600, 160, 2000, 130], ['C', 2200, 120, 2300, 180, 2400, 210], ['L', 2400, 236], ['L', 0, 236], ['Z']]));
    c.strokeStyle = '#d8c8a0'; c.lineWidth = 3; c.beginPath(); c.moveTo(100, 220); c.lineTo(700, 180); c.lineTo(300, 150); c.lineTo(900, 118); c.stroke(); }); },
  mid(c, W, h) { const R = rng(6402); rep(c, () => { for (let x = 0; x < W; x += 30 + R() * 40) { c.fillStyle = R() > 0.5 ? '#2a5a34' : '#1e4a2a'; c.beginPath(); c.arc(x, 210 - R() * 20, 24 + R() * 20, 0, 7); c.fill(); }
    for (let x = 60; x < W; x += 330 + R() * 100) palm(c, x, 236, 90 + R() * 30, 14 + R() * 20, '#123a1e');
    c.fillStyle = '#c8c8c8'; c.fillRect(0, 218, W, 5); for (let x = 0; x < W; x += 50) { c.fillStyle = '#8a8a8a'; c.fillRect(x, 218, 4, 18); }
    for (let x = 400; x < W; x += 800) { c.fillStyle = '#3a3a3a'; c.fillRect(x - 2, 170, 4, 66); c.fillStyle = '#ffd04a'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 30, 150); c.lineTo(x + 20, 150); c.lineTo(x + 34, 164); c.lineTo(x + 20, 178); c.lineTo(x - 30, 178); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#1a1a1a'; c.fillRect(x - 22, 160, 36, 8); c.beginPath(); c.moveTo(x + 14, 156); c.lineTo(x + 24, 164); c.lineTo(x + 14, 172); c.fill(); } }); },
  add(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, 120, [[0, 'rgba(255,240,210,.1)'], [1, 'rgba(255,240,210,0)']]); c.fillRect(0, 0, w, 120); },
  fg(c, W, h) { const R = rng(6404); rep(c, () => { for (let x = 0; x < W; x += 260 + R() * 200) { c.fillStyle = '#06140a'; for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(x + k * 10, h, 6, 34 + R() * 20, -0.5 + k * 0.2, 0, 7); c.fill(); } } }); },
  ground(c, w, h, sc) { inkShape(c, P([['M', 0, GY], ['L', w, GY], ['L', w, h], ['L', 0, h], ['Z']]), { fill: linear(c, 0, GY, 0, h, [[0, '#6a6660'], [1, '#2a2824']]), rim: '#fff0d0', light: [0.7, -0.7], rimW: 2, ink: INK, inkW: 3, innerW: 1 });
    c.fillStyle = '#ffd04a'; for (let k = 0; k < 40; k++) { const x = ((k * 90 - sc) % 3600 + 3600) % 3600; if (x > w + 40) continue; c.fillRect(x, GY + 12, 40, 3); } },
};

// ---------------------------------------------------------------- 5. HILLTOP SAFE ZONE (golden light, flooded bay far below, rescue flags; calm)
export const hilltop = {
  groundY: GY, rim: '#ffe8a8', light: [0.75, -0.66], tint: '#fffbf0',
  post: { expo: 1.06, tint: [1.0, 0.95, 0.84], tintAmt: 0.12, vig: 0.42, focus: [0.65, 0.4], bloom: 0.6, sat: 1.08, lift: 0.02 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#3a5a8a'], [0.5, '#9ab8d0'], [0.85, '#ffe0a0'], [1, '#ffd090']]); c.fillRect(0, 0, w, h); glow(c, 780, 140, 180, '#fff0c0', 0.8);
    const R = rng(6500); for (let i = 0; i < 6; i++) { const x = R() * w, y = 20 + R() * 60; c.fillStyle = 'rgba(255,255,255,.5)'; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + k * 30, y, 34, 12, 0, 0, 7); c.fill(); } } },
  far(c, W, h) { const R = rng(6501); rep(c, () => { c.fillStyle = '#4ab0c8'; c.fillRect(0, 196, W, 40); c.fillStyle = 'rgba(255,255,255,.6)'; for (let x = 0; x < W; x += 40 + R() * 60) c.fillRect(x, 200 + R() * 30, 20 + R() * 20, 2);
    for (let x = 0; x < W; x += 50 + R() * 50) { c.fillStyle = '#3a6a7a'; c.fillRect(x, 206 - R() * 14, 20, 30); } }); },
  mid(c, W, h) { const R = rng(6502); rep(c, () => { c.fillStyle = '#5a9a44'; c.fill(P([['M', 0, 236], ['C', 300, 200, 800, 210, 1200, 204], ['C', 1700, 198, 2100, 214, 2400, 236], ['Z']])); for (let x = 200; x < W; x += 500) palm(c, x, 222, 80, 16, '#1e5a2a'); }); },
  add(c, w, h) { glow(c, 780, 140, 320, '#ffe8a8', 0.28); },
  fg(c, W, h) { const R = rng(6504); rep(c, () => { for (let x = 0; x < W; x += 600 + R() * 300) { c.fillStyle = '#0a1608'; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + k * 8, h, 3, 30 + R() * 16, -0.1 + k * 0.05, 0, 7); c.fill(); } } }); },
  ground(c, w, h, sc) { sandGround(c, w, h, sc, '#7aaa4a', '#2e4a1a', '#ffe8a8', [0.75, -0.66], 6505); },
};

export const ENVS = { beach, boardwalk, downtown, hillroad, hilltop };
