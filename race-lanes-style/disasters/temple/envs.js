// Five painted worlds for the temple-boulder escape: jungle temple gate → torch corridor → rope bridge over the chasm → treasure chamber →
// the river exit at sunset (calm).  All worlds share groundY (cross-dissolve).  Warm torchlight vs green jungle haze, gold glints.
import { P, inkShape, linear, glow, rng } from '../paint.js';
export const WS = 2400;
const INK = '#080502', GY = 236;
const rep = (c, fn) => { for (const dx of [-WS, 0, WS]) { c.save(); c.translate(dx, 0); fn(); c.restore(); } };
const wrapX = (x0, sc, w, pad = 30) => { const x = ((x0 - sc) % WS + WS) % WS; return x > w + pad ? null : x; };
function stoneBlocks(c, x, y, wd, ht, col, R, bw = 48, bh = 22) { c.fillStyle = col; c.fillRect(x, y, wd, ht); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.5;
  for (let r = 0; r * bh < ht; r++) { c.beginPath(); c.moveTo(x, y + r * bh); c.lineTo(x + wd, y + r * bh); c.stroke(); for (let q = (r % 2) * bw / 2; q < wd; q += bw) { c.beginPath(); c.moveTo(x + q, y + r * bh); c.lineTo(x + q, y + r * bh + bh); c.stroke(); } }
  c.fillStyle = 'rgba(80,130,40,.5)'; for (let i = 0; i < wd / 20; i++) { c.beginPath(); c.ellipse(x + R() * wd, y + R() * ht, 8 + R() * 10, 3 + R() * 3, 0, 0, 7); c.fill(); } }
function glyph(c, x, y, s, col) { c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 7 * s, 0, 7); c.moveTo(x - 10 * s, y + 12 * s); c.lineTo(x + 10 * s, y + 12 * s); c.moveTo(x, y + 7 * s); c.lineTo(x, y + 18 * s); c.moveTo(x - 4 * s, y - 2 * s); c.lineTo(x - 1 * s, y - 2 * s); c.moveTo(x + 2 * s, y - 2 * s); c.lineTo(x + 5 * s, y - 2 * s); c.stroke(); }
function vines(c, W, R, n = 30, col = '#2a5a1e') { c.strokeStyle = col; c.lineWidth = 3; for (let i = 0; i < n; i++) { const x = R() * W, len = 40 + R() * 120; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 10, len * 0.3, x - 10, len * 0.6, x + 4, len); c.stroke(); c.fillStyle = '#3a7a2a'; for (let k = 1; k < 5; k++) { c.beginPath(); c.ellipse(x + (k % 2 ? 5 : -5), len * k / 5, 5, 2.5, k % 2 ? 0.5 : -0.5, 0, 7); c.fill(); } } }
function torch(c, x, y) { c.fillStyle = '#4a3020'; c.fillRect(x - 3, y, 6, 26); c.fillStyle = '#2a1a10'; c.fillRect(x - 7, y - 4, 14, 6); c.fillStyle = '#ff9a2a'; c.beginPath(); c.moveTo(x - 7, y - 4); c.quadraticCurveTo(x - 8, y - 18, x, y - 30); c.quadraticCurveTo(x + 8, y - 18, x + 7, y - 4); c.fill(); c.fillStyle = '#ffe08a'; c.beginPath(); c.moveTo(x - 3, y - 4); c.quadraticCurveTo(x - 3, y - 12, x, y - 20); c.quadraticCurveTo(x + 3, y - 12, x + 3, y - 4); c.fill(); }
function stoneFloor(c, w, h, sc, top, bot, rim, light, seed) {
  inkShape(c, P([['M', 0, GY], ['L', w, GY], ['L', w, h], ['L', 0, h], ['Z']]), { fill: linear(c, 0, GY, 0, h, [[0, top], [1, bot]]), rim, light, rimW: 2, ink: INK, inkW: 3, innerW: 1 });
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.5; for (let k = 0; k < 60; k++) { const x = ((k * 70 - sc) % 4200 + 4200) % 4200; if (x > w + 10) continue; c.beginPath(); c.moveTo(x, GY); c.lineTo(x - 8, GY + 14); c.lineTo(x - 2, h); c.stroke(); }
  c.beginPath(); c.moveTo(0, GY + 14); c.lineTo(w, GY + 14); c.stroke();
  const R = rng(seed); for (let i = 0; i < 16; i++) { const x = wrapX(R() * WS, sc, w); if (x == null) continue; c.fillStyle = 'rgba(70,120,40,.55)'; c.beginPath(); c.ellipse(x, GY + 3, 14 + R() * 14, 3, 0, 0, 7); c.fill(); }
}

// ---------------------------------------------------------------- 1. TEMPLE GATE (jungle, giant stone face, mossy steps, light shafts)
export const gate = {
  groundY: GY, rim: '#fff0b0', light: [0.6, -0.8], tint: '#fffaf0',
  post: { expo: 1.12, tint: [0.96, 1.0, 0.86], tintAmt: 0.16, vig: 0.56, focus: [0.6, 0.45], bloom: 0.66, sat: 1.05, lift: 0.02 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#0e2010'], [0.5, '#2e5a2a'], [1, '#8aa860']]); c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,240,180,.12)'; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(120 + k * 170, 0); c.lineTo(180 + k * 170, 0); c.lineTo(260 + k * 170, h); c.lineTo(160 + k * 170, h); c.fill(); } },
  far(c, W, h) { const R = rng(9101); rep(c, () => { for (let x = 0; x < W; x += 40 + R() * 40) { c.fillStyle = R() > 0.5 ? '#1e3a1a' : '#244a20'; c.beginPath(); c.arc(x, 150 + R() * 40, 40 + R() * 40, 0, 7); c.fill(); }
    for (const x of [500, 1700]) { stoneBlocks(c, x - 150, 60, 300, 176, '#6a6a4e', R, 50, 24); c.fillStyle = '#1a140c'; c.fillRect(x - 40, 130, 80, 106); c.beginPath(); c.arc(x, 130, 40, Math.PI, 0); c.fill();
      c.fillStyle = '#7a7a5a'; c.beginPath(); c.ellipse(x, 90, 50, 34, 0, 0, 7); c.fill(); c.fillStyle = '#1a140c'; c.fillRect(x - 30, 80, 18, 8); c.fillRect(x + 12, 80, 18, 8); c.fillRect(x - 20, 104, 40, 8); } }); },
  mid(c, W, h) { const R = rng(9102); rep(c, () => { for (let x = 0; x < W; x += 380 + R() * 160) { stoneBlocks(c, x, 160, 60, 76, '#7a7a5c', R, 30, 19); c.fillStyle = '#8a8a6a'; c.fillRect(x - 6, 152, 72, 10); glyph(c, x + 30, 182, 1.2, 'rgba(30,24,10,.6)'); }
    for (let x = 150; x < W; x += 300 + R() * 200) { c.fillStyle = '#2a5a1e'; for (let k = 0; k < 7; k++) { c.beginPath(); c.ellipse(x + (k - 3) * 10, 226 - Math.abs(k - 3) * 4, 6, 26, (k - 3) * 0.3, 0, 7); c.fill(); } } vines(c, W, R, 26); }); },
  add(c, w, h) { glow(c, 640, 80, 240, '#fff0b0', 0.18); },
  fg(c, W, h) { const R = rng(9104); rep(c, () => { for (let x = 0; x < W; x += 300 + R() * 200) { c.fillStyle = '#061006'; for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(x + k * 12, h, 8, 46 + R() * 20, -0.6 + k * 0.24, 0, 7); c.fill(); } }
    c.fillStyle = 'rgba(255,250,200,.5)'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(R() * W, R() * h, 1 + R() * 1.5, 0, 7); c.fill(); } }); },
  ground(c, w, h, sc) { stoneFloor(c, w, h, sc, '#7a7a5a', '#2e2a1a', '#fff0b0', [0.6, -0.8], 9105); },
};

// ---------------------------------------------------------------- 2. TORCH CORRIDOR (glyph walls, torches, spike slits in the floor)
export const corridor = {
  groundY: GY, rim: '#ffc070', light: [0.3, -0.95], tint: '#fff4e4',
  post: { expo: 1.12, tint: [1.0, 0.86, 0.7], tintAmt: 0.2, vig: 0.62, focus: [0.6, 0.45], bloom: 0.7, sat: 1.0, lift: 0.01 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#140a04'], [1, '#3a2410']]); c.fillRect(0, 0, w, h); },
  far(c, W, h) { const R = rng(9201); rep(c, () => { stoneBlocks(c, 0, 0, W, 236, '#5a4630', R, 60, 26); for (let x = 60; x < W; x += 140) { glyph(c, x, 80, 1.6, 'rgba(255,200,120,.35)'); glyph(c, x + 60, 140, 1.2, 'rgba(255,200,120,.25)'); } }); },
  mid(c, W, h) { const R = rng(9202); rep(c, () => { for (let x = 0; x < W; x += 320) { inkShape(c, P([['M', x, 236], ['L', x, 20], ['L', x + 54, 20], ['L', x + 54, 236], ['Z']]), { fill: '#7a5e3e', rim: '#ffc070', light: [0.3, -0.95], rimW: 2, ink: INK, inkW: 2.5, innerW: 1,
      detail: (k) => { k.strokeStyle = 'rgba(0,0,0,.4)'; k.lineWidth = 1.5; for (let y = 40; y < 236; y += 30) { k.beginPath(); k.moveTo(x, y); k.lineTo(x + 54, y); k.stroke(); } glyph(k, x + 27, 70, 1.2, 'rgba(30,18,8,.7)'); } });
      torch(c, x + 160, 110); } c.fillStyle = '#2a1c10'; c.fillRect(0, 0, W, 18); }); },
  midAdd(c, W, h) { rep(c, () => { for (let x = 0; x < W; x += 320) glow(c, x + 160, 90, 110, '#ff9a3a', 0.55); }); },
  add(c, w, h) { c.fillStyle = 'rgba(255,140,40,.05)'; c.fillRect(0, 0, w, h); },
  fg(c, W, h) { const R = rng(9204); rep(c, () => { for (let x = 200; x < W; x += 700) { c.fillStyle = '#060402'; c.fillRect(x, 0, 60, h); } c.fillStyle = 'rgba(255,200,140,.4)'; for (let i = 0; i < 50; i++) { c.beginPath(); c.arc(R() * W, R() * h, 1 + R() * 1.4, 0, 7); c.fill(); } }); },
  ground(c, w, h, sc) { stoneFloor(c, w, h, sc, '#6a5236', '#24180c', '#ffc070', [0.3, -0.95], 9205);
    c.fillStyle = '#0a0604'; for (let k = 0; k < 40; k++) { const x = ((k * 180 + 60 - sc) % 7200 + 7200) % 7200; if (x > w + 40) continue; for (let q = 0; q < 5; q++) c.fillRect(x + q * 9, GY + 4, 4, 4); } },
};

// ---------------------------------------------------------------- 3. ROPE BRIDGE (plank bridge across a misty chasm, waterfall far away)
export const bridge = {
  groundY: GY, rim: '#fff0c8', light: [0.7, -0.7], tint: '#fffaf0',
  post: { expo: 1.12, tint: [0.92, 1.0, 0.94], tintAmt: 0.14, vig: 0.5, focus: [0.6, 0.45], bloom: 0.66, sat: 1.05, lift: 0.03 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#2a4a5a'], [0.5, '#7aa8a0'], [1, '#d8e8c8']]); c.fillRect(0, 0, w, h); glow(c, 760, 70, 120, '#fffad8', 0.6); },
  far(c, W, h) { const R = rng(9301); rep(c, () => { for (let x = 0; x < W; x += 300 + R() * 200) { c.fillStyle = '#3a5a4a'; c.beginPath(); c.moveTo(x, 264); c.lineTo(x + 30, 80 + R() * 60); c.lineTo(x + 120 + R() * 60, 70 + R() * 50); c.lineTo(x + 180, 264); c.fill(); c.fillStyle = '#2a4a34'; c.beginPath(); c.ellipse(x + 90, 76, 70, 20, 0, 0, 7); c.fill(); }
    for (const x of [700, 1900]) { c.fillStyle = 'rgba(230,250,255,.85)'; c.fillRect(x, 90, 26, 174); c.strokeStyle = 'rgba(160,210,220,.8)'; c.lineWidth = 2; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(x + 4 + k * 6, 90); c.lineTo(x + 4 + k * 6, 264); c.stroke(); } }
    c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(0, 230, W, 34); }); },
  mid(c, W, h) { const R = rng(9302); rep(c, () => { c.strokeStyle = '#6a4a2a'; c.lineWidth = 3; for (const y0 of [176, 196]) { c.beginPath(); for (let x = 0; x <= W; x += 200) { c.moveTo(x, y0); c.quadraticCurveTo(x + 100, y0 + 20, x + 200, y0); } c.stroke(); }
    for (let x = 0; x < W; x += 40) { const sag = 20 * (1 - Math.pow(((x % 200) - 100) / 100, 2)); c.strokeStyle = '#8a6a3a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 176 + sag); c.lineTo(x, 236); c.stroke(); }
    for (let x = 0; x < W; x += 1200) { c.fillStyle = '#4a3420'; c.fillRect(x - 6, 150, 12, 86); c.fillStyle = '#5a4430'; c.beginPath(); c.arc(x, 150, 9, 0, 7); c.fill(); } vines(c, W, R, 14); }); },
  add(c, w, h) { glow(c, 760, 70, 260, '#fffad8', 0.18); },
  fg(c, W, h) { const R = rng(9304); rep(c, () => { c.fillStyle = 'rgba(240,250,255,.35)'; for (let i = 0; i < 12; i++) { const x = R() * W; c.beginPath(); c.ellipse(x, h - 6, 80 + R() * 60, 14, 0, 0, 7); c.fill(); } }); },
  ground(c, w, h, sc) { c.fillStyle = linear(c, 0, GY, 0, h, [[0, 'rgba(60,80,80,.0)'], [1, 'rgba(30,40,40,.7)']]); c.fillRect(0, GY, w, h - GY);
    for (let k = 0; k < 120; k++) { const x = ((k * 30 - sc) % 3600 + 3600) % 3600; if (x > w + 30) continue; inkShape(c, P([['M', x, GY], ['L', x + 26, GY], ['L', x + 25, GY + 12], ['L', x + 1, GY + 12], ['Z']]), { fill: k % 7 === 3 ? '#6a4a26' : '#9a7244', rim: '#fff0c8', light: [0.7, -0.7], rimW: 1.5, ink: INK, inkW: 2, innerW: 0.6 }); }
    c.strokeStyle = '#5a3a1e'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, GY + 6); c.lineTo(w, GY + 6); c.stroke(); },
};

// ---------------------------------------------------------------- 4. TREASURE CHAMBER (gold piles, snake statues, dart holes in the walls)
export const chamber = {
  groundY: GY, rim: '#ffe08a', light: [0.4, -0.92], tint: '#fff8e8',
  post: { expo: 1.1, tint: [1.0, 0.92, 0.72], tintAmt: 0.18, vig: 0.62, focus: [0.6, 0.45], bloom: 0.75, sat: 1.05, lift: 0.01 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#120a04'], [1, '#4a3416']]); c.fillRect(0, 0, w, h); },
  far(c, W, h) { const R = rng(9401); rep(c, () => { stoneBlocks(c, 0, 0, W, 236, '#4a3c26', R, 56, 24); c.fillStyle = '#0a0604'; for (let x = 20; x < W; x += 36) { c.beginPath(); c.arc(x, 120 + (x % 72 ? 0 : 14), 3, 0, 7); c.fill(); } }); },
  mid(c, W, h) { const R = rng(9402); rep(c, () => { for (let x = 100; x < W; x += 260 + R() * 140) { c.fillStyle = '#c89a2a'; c.beginPath(); c.moveTo(x - 60, 236); c.quadraticCurveTo(x, 186 - R() * 20, x + 60, 236); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#ffd84a'; for (let k = 0; k < 14; k++) { c.beginPath(); c.ellipse(x - 44 + R() * 88, 226 - R() * 26, 5, 3, 0, 0, 7); c.fill(); } c.fillStyle = '#c82a3a'; c.beginPath(); c.arc(x + 10, 210, 4, 0, 7); c.fill(); c.fillStyle = '#2ac85a'; c.beginPath(); c.arc(x - 14, 216, 3.5, 0, 7); c.fill(); }
    for (let x = 400; x < W; x += 800) { inkShape(c, P([['M', x - 20, 236], ['L', x - 16, 120], ['C', x - 30, 90, x - 10, 60, x + 10, 70], ['C', x + 30, 80, x + 26, 110, x + 10, 120], ['L', x + 16, 236], ['Z']]), { fill: '#3a7a5a', rim: '#ffe08a', light: [0.4, -0.92], rimW: 2, ink: INK, inkW: 2.5, innerW: 1, detail: (k) => { k.fillStyle = '#ff3a2a'; k.beginPath(); k.arc(x + 4, 82, 3, 0, 7); k.fill(); k.strokeStyle = 'rgba(0,0,0,.4)'; for (let y = 130; y < 236; y += 12) { k.beginPath(); k.moveTo(x - 16, y); k.lineTo(x + 16, y + 4); k.stroke(); } } }); } }); },
  midAdd(c, W, h) { const R = rng(9403); rep(c, () => { for (let x = 100; x < W; x += 260 + R() * 140) glow(c, x, 216, 70, '#ffd84a', 0.35); }); },
  add(c, w, h) { glow(c, 500, 40, 200, '#ffe8a0', 0.15); },
  fg(c, W, h) { const R = rng(9404); rep(c, () => { for (let x = 200; x < W; x += 600) { c.fillStyle = '#060402'; c.fillRect(x, h - 60, 14, 60); c.fillRect(x - 8, h - 66, 30, 10); } c.fillStyle = 'rgba(255,220,120,.45)'; for (let i = 0; i < 50; i++) { c.beginPath(); c.arc(R() * W, R() * h, 1 + R() * 1.4, 0, 7); c.fill(); } }); },
  ground(c, w, h, sc) { stoneFloor(c, w, h, sc, '#6a5430', '#241a0c', '#ffe08a', [0.4, -0.92], 9405); },
};

// ---------------------------------------------------------------- 5. RIVER EXIT (sunset over the jungle, waterfall, the temple behind; calm)
export const river = {
  groundY: GY, rim: '#ffe0a0', light: [0.75, -0.66], tint: '#fffbf0',
  post: { expo: 1.06, tint: [1.0, 0.94, 0.84], tintAmt: 0.12, vig: 0.42, focus: [0.65, 0.4], bloom: 0.62, sat: 1.1, lift: 0.02 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#3a4a8a'], [0.45, '#d88a7a'], [0.8, '#ffc880'], [1, '#ffd890']]); c.fillRect(0, 0, w, h); glow(c, 780, 170, 110, '#fff0c0', 0.9);
    const R = rng(9500); for (let i = 0; i < 8; i++) { const x = R() * w, y = 20 + R() * 80; c.fillStyle = 'rgba(255,200,180,.45)'; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + k * 30, y, 34, 10, 0, 0, 7); c.fill(); } } },
  far(c, W, h) { const R = rng(9501); rep(c, () => { for (let x = 0; x < W; x += 30 + R() * 40) { c.fillStyle = R() > 0.5 ? '#2a4a2a' : '#345a30'; c.beginPath(); c.arc(x, 196 + R() * 20, 24 + R() * 24, 0, 7); c.fill(); }
    for (const x of [400, 1600]) { c.fillStyle = '#4a4a3a'; c.beginPath(); c.moveTo(x - 60, 200); c.lineTo(x - 40, 150); c.lineTo(x - 20, 150); c.lineTo(x - 10, 120); c.lineTo(x + 10, 120); c.lineTo(x + 20, 150); c.lineTo(x + 40, 150); c.lineTo(x + 60, 200); c.fill(); }
    c.fillStyle = '#5ab0c0'; c.fillRect(0, 214, W, 22); c.fillStyle = 'rgba(255,230,190,.7)'; for (let x = 0; x < W; x += 30 + R() * 60) c.fillRect(x, 218 + R() * 14, 14 + R() * 20, 2); }); },
  mid(c, W, h) { const R = rng(9502); rep(c, () => { for (let x = 60; x < W; x += 300 + R() * 150) { c.fillStyle = '#1e4a1e'; for (let k = 0; k < 7; k++) { c.beginPath(); c.ellipse(x + (k - 3) * 12, 226 - Math.abs(k - 3) * 5, 7, 30, (k - 3) * 0.3, 0, 7); c.fill(); } } }); },
  add(c, w, h) { glow(c, 780, 170, 320, '#ffe0a0', 0.28); },
  fg(c, W, h) { const R = rng(9504); rep(c, () => { for (let x = 0; x < W; x += 500 + R() * 300) { c.fillStyle = '#0a1608'; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + k * 9, h, 4, 34 + R() * 16, -0.3 + k * 0.15, 0, 7); c.fill(); } } }); },
  ground(c, w, h, sc) { stoneFloor(c, w, h, sc, '#8a8a5a', '#3a3a1e', '#ffe0a0', [0.75, -0.66], 9505); },
};

export const ENVS = { gate, corridor, bridge, chamber, river };
