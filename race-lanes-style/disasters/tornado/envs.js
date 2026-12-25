// Five painted worlds for the tornado escape: cornfield → highway → trailer park → wind farm → storm-cellar hill (after the storm).
// All worlds share groundY so the cross-dissolve never jumps.  Storm green-grey grade, lightning comes from FILM.storm.
import { P, inkShape, linear, glow, rng } from '../paint.js';
export const WS = 2400;
const INK = '#040504', GY = 236;
const rep = (c, fn) => { for (const dx of [-WS, 0, WS]) { c.save(); c.translate(dx, 0); fn(); c.restore(); } };
const wrapX = (x0, sc, w, pad = 30) => { const x = ((x0 - sc) % WS + WS) % WS; return x > w + pad ? null : x; };

function stormSky(c, w, h, cols, R) { c.fillStyle = linear(c, 0, 0, 0, h, cols); c.fillRect(0, 0, w, h);
  for (let i = 0; i < 12; i++) { const x = R() * w, y = 10 + R() * 120; c.fillStyle = R() > 0.5 ? 'rgba(20,28,26,.75)' : 'rgba(60,74,66,.5)'; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + k * 40, y + Math.sin(k * 2) * 8, 60, 20, 0, 0, 7); c.fill(); } } }
function rainStreaks(c, W, h, R, n = 200, a = 0.3) { c.save(); c.strokeStyle = `rgba(200,220,215,${a})`; c.lineWidth = 1.4; for (let i = 0; i < n; i++) { const x = R() * W, y = R() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14, y + 12); c.stroke(); } c.restore(); }
function flyingLeaves(c, W, h, R, n = 50) { for (let i = 0; i < n; i++) { const x = R() * W, y = R() * h * 0.9; c.fillStyle = R() > 0.5 ? '#6a7a2a' : '#8a6a2a'; c.beginPath(); c.ellipse(x, y, 4, 2, R() * 3, 0, 7); c.fill(); } }
function grassGround(c, w, h, sc, top, bot, rim, light, seed, tuft) {
  inkShape(c, P([['M', 0, GY], ['L', w, GY], ['L', w, h], ['L', 0, h], ['Z']]), { fill: linear(c, 0, GY, 0, h, [[0, top], [1, bot]]), rim, light, rimW: 2, ink: INK, inkW: 3, innerW: 1 });
  const R = rng(seed); c.save(); c.strokeStyle = tuft; c.lineWidth = 2;
  for (let i = 0; i < 34; i++) { const x = wrapX(R() * WS, sc, w), y = GY + 2 + R() * 5; if (x == null) continue; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x + k * 3, y); c.lineTo(x + k * 3 + 6, y - 8 - R() * 7); c.stroke(); } }
  c.restore();
}
function barn(c, x, base, s, R) {
  inkShape(c, P([['M', x - 60 * s, base], ['L', x - 60 * s, base - 60 * s], ['L', x - 40 * s, base - 90 * s], ['L', x, base - 108 * s], ['L', x + 40 * s, base - 90 * s], ['L', x + 60 * s, base - 60 * s], ['L', x + 60 * s, base], ['Z']]), { fill: '#7a2420', rim: '#cfe6d8', light: [-0.5, -0.86], rimW: 2, ink: INK, inkW: 2, innerW: 0.8,
    detail: (k) => { k.strokeStyle = '#e8e0d0'; k.lineWidth = 3 * s; k.strokeRect(x - 18 * s, base - 46 * s, 36 * s, 46 * s); k.beginPath(); k.moveTo(x - 18 * s, base - 46 * s); k.lineTo(x + 18 * s, base); k.moveTo(x + 18 * s, base - 46 * s); k.lineTo(x - 18 * s, base); k.stroke(); } });
  inkShape(c, P([['M', x + 66 * s, base], ['L', x + 66 * s, base - 120 * s], ['C', x + 66 * s, base - 136 * s, x + 96 * s, base - 136 * s, x + 96 * s, base - 120 * s], ['L', x + 96 * s, base], ['Z']]), { fill: '#8a9a9a', rim: '#cfe6d8', light: [-0.5, -0.86], rimW: 2, ink: INK, inkW: 2, innerW: 0.8 });
}
function cornRow(c, x0, x1, base, ht, col, dk, R) { for (let x = x0; x < x1; x += 9 + R() * 6) { const hh = ht * (0.8 + R() * 0.4), lean = 6 + R() * 6; c.strokeStyle = R() > 0.5 ? col : dk; c.lineWidth = 3; c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x + lean * 0.4, base - hh * 0.5, x + lean, base - hh); c.stroke();
  c.fillStyle = col; for (let k = 0; k < 3; k++) { const y = base - hh * (0.35 + k * 0.2); c.beginPath(); c.ellipse(x + lean * (0.35 + k * 0.2) + 8, y - 3, 10, 2.4, 0.5, 0, 7); c.fill(); } c.fillStyle = '#d8b04a'; c.beginPath(); c.ellipse(x + lean, base - hh - 4, 2.5, 6, 0.3, 0, 7); c.fill(); } }

// ---------------------------------------------------------------- 1. CORNFIELD (sickly green sky, barn + silo, corn bending in the wind)
export const cornfield = {
  groundY: GY, rim: '#d8f0c8', light: [-0.5, -0.86], tint: '#f4f8f0',
  post: { expo: 1.3, tint: [0.86, 1.0, 0.86], tintAmt: 0.2, vig: 0.55, focus: [0.6, 0.45], bloom: 0.6, sat: 1.0, lift: 0.02 },
  sky(c, w, h) { stormSky(c, w, h, [[0, '#0e1612'], [0.5, '#2e4436'], [0.85, '#7a9a6a'], [1, '#4a5a3a']], rng(5100)); },
  far(c, W, h) { const R = rng(5101); rep(c, () => { c.fillStyle = '#3a4a2e'; c.fill(P([['M', 0, 196], ['C', 500, 180, 900, 200, 1400, 186], ['C', 1900, 174, 2200, 196, 2400, 190], ['L', 2400, 236], ['L', 0, 236], ['Z']])); for (const x of [700, 1900]) barn(c, x, 200, 0.6, R); for (let x = 0; x < W; x += 140 + R() * 120) { c.fillStyle = '#2a3a24'; c.beginPath(); c.arc(x, 192, 14 + R() * 10, 0, 7); c.fill(); } }); },
  mid(c, W, h) { const R = rng(5102); rep(c, () => { cornRow(c, 0, W, 238, 90, '#6a8a2a', '#4a6a1e', R); }); },
  add(c, w, h) { c.fillStyle = linear(c, 0, 150, 0, 236, [[0, 'rgba(200,230,180,0)'], [1, 'rgba(200,230,180,.12)']]); c.fillRect(0, 150, w, 86); },
  fg(c, W, h) { const R = rng(5104); rep(c, () => { for (let x = 0; x < W; x += 480 + R() * 300) { c.fillStyle = '#060a04'; for (let k = 0; k < 8; k++) { c.beginPath(); c.ellipse(x + k * 9, h, 3, 70 + R() * 30, 0.25, 0, 7); c.fill(); } } flyingLeaves(c, W, h, R); rainStreaks(c, W, h, R, 160, 0.22); }); },
  ground(c, w, h, sc) { grassGround(c, w, h, sc, '#5a5a2e', '#1e1e0e', '#d8f0c8', [-0.5, -0.86], 5105, '#7a8a3a'); },
};

// ---------------------------------------------------------------- 2. HIGHWAY (overpass, billboards, guardrail, a car on its roof)
export const highway = {
  groundY: GY, rim: '#cfe0e8', light: [0.4, -0.92], tint: '#f2f6f8',
  post: { expo: 1.3, tint: [0.88, 0.96, 1.0], tintAmt: 0.18, vig: 0.55, focus: [0.6, 0.45], bloom: 0.6, sat: 1.0, lift: 0.02 },
  sky(c, w, h) { stormSky(c, w, h, [[0, '#0c1214'], [0.5, '#2a3a40'], [0.85, '#6a8088'], [1, '#3a464a']], rng(5200)); },
  far(c, W, h) { const R = rng(5201); rep(c, () => { for (const x of [300, 1500]) { c.fillStyle = '#2a3236'; c.fillRect(x - 220, 150, 440, 16); for (const dx of [-160, 0, 160]) c.fillRect(x + dx - 8, 166, 16, 70); }
    for (const x of [900, 2000]) { c.fillStyle = '#3a4246'; c.fillRect(x - 3, 176, 6, 60); c.fillStyle = '#b8b098'; c.fillRect(x - 46, 150, 92, 32); c.fillStyle = '#c03a2a'; c.fillRect(x - 40, 156, 30, 20); } }); },
  mid(c, W, h) { const R = rng(5202); rep(c, () => { c.fillStyle = '#7a8488'; c.fillRect(0, 214, W, 6); for (let x = 0; x < W; x += 60) { c.fillStyle = '#5a6266'; c.fillRect(x, 214, 5, 22); }
    for (let x = 300; x < W; x += 700 + R() * 300) { c.save(); c.translate(x, 228); c.rotate(Math.PI); inkShape(c, P([['M', -46, 0], ['L', -40, -18], ['L', -20, -30], ['L', 24, -30], ['L', 40, -16], ['L', 48, 0], ['Z']]), { fill: '#2a6ab0', rim: '#cfe0e8', light: [0.4, 0.92], rimW: 2, ink: INK, inkW: 2.5, innerW: 1 }); c.fillStyle = '#111'; c.beginPath(); c.arc(-26, 4, 8, 0, 7); c.arc(28, 4, 8, 0, 7); c.fill(); c.restore(); }
    for (let x = 140; x < W; x += 520) { c.fillStyle = '#3a4246'; c.fillRect(x - 2, 190, 4, 46); c.fillStyle = '#2a7a3a'; c.fillRect(x - 30, 176, 60, 20); c.fillStyle = '#fff'; c.fillRect(x - 20, 184, 30, 3); } }); },
  add(c, w, h) { c.fillStyle = linear(c, 0, 160, 0, 236, [[0, 'rgba(190,210,220,0)'], [1, 'rgba(190,210,220,.12)']]); c.fillRect(0, 160, w, 76); },
  fg(c, W, h) { const R = rng(5204); rep(c, () => { for (let x = 200; x < W; x += 800) { c.fillStyle = '#050606'; c.fillRect(x, 180, 8, 84); c.fillRect(x - 40, 176, 90, 10); } flyingLeaves(c, W, h, R, 30); rainStreaks(c, W, h, R, 180, 0.25); }); },
  ground(c, w, h, sc) {
    inkShape(c, P([['M', 0, GY], ['L', w, GY], ['L', w, h], ['L', 0, h], ['Z']]), { fill: linear(c, 0, GY, 0, h, [[0, '#4a4e50'], [1, '#1e2022']]), rim: '#cfe0e8', light: [0.4, -0.92], rimW: 2, ink: INK, inkW: 3, innerW: 1 });
    c.fillStyle = '#e8d05a'; for (let k = 0; k < 40; k++) { const x = ((k * 110 - sc) % 4400 + 4400) % 4400; if (x > w + 60) continue; c.fillRect(x, GY + 14, 56, 4); }
  },
};

// ---------------------------------------------------------------- 3. TRAILER PARK (trailers, laundry lines, satellite dishes, power lines)
function trailer(c, x, base, col, R) {
  inkShape(c, P([['M', x - 90, base - 6], ['L', x - 90, base - 62], ['C', x - 90, base - 70, x + 90, base - 70, x + 90, base - 62], ['L', x + 90, base - 6], ['Z']]), { fill: col, rim: '#e0ecd8', light: [-0.6, -0.8], rimW: 2.5, ink: INK, inkW: 2.5, innerW: 1,
    detail: (k) => { k.fillStyle = 'rgba(0,0,0,.18)'; k.fillRect(x - 90, base - 30, 180, 4); k.fillStyle = '#ffd88a'; k.fillRect(x - 60, base - 54, 26, 16); k.fillRect(x + 20, base - 54, 26, 16); k.fillStyle = '#5a4a3a'; k.fillRect(x - 14, base - 52, 20, 46); } });
  c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(x + 60, base - 80, 12, 0.6, 3.6); c.stroke(); c.beginPath(); c.moveTo(x + 60, base - 70); c.lineTo(x + 60, base - 66); c.stroke();
}
export const trailerpark = {
  groundY: GY, rim: '#e0ecd8', light: [-0.6, -0.8], tint: '#f4f8f2',
  post: { expo: 1.3, tint: [0.92, 1.0, 0.9], tintAmt: 0.16, vig: 0.55, focus: [0.6, 0.45], bloom: 0.6, sat: 1.0, lift: 0.02 },
  sky(c, w, h) { stormSky(c, w, h, [[0, '#101410'], [0.5, '#34402e'], [0.85, '#8a9a70'], [1, '#4a523a']], rng(5300)); },
  far(c, W, h) { const R = rng(5301); rep(c, () => { for (let x = 0; x < W; x += 300) { c.strokeStyle = '#1a201a'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, 236); c.lineTo(x, 110); c.moveTo(x - 20, 120); c.lineTo(x + 20, 120); c.stroke(); c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - 20, 120); c.quadraticCurveTo(x + 130, 140, x + 280, 120); c.moveTo(x + 20, 120); c.quadraticCurveTo(x + 170, 144, x + 320, 120); c.stroke(); }
    for (let x = 50; x < W; x += 120 + R() * 80) { c.fillStyle = '#2e3828'; c.fillRect(x, 196, 70, 30); } }); },
  mid(c, W, h) { const R = rng(5302); const cols = ['#d8d0b8', '#9ab8c8', '#e0b890', '#b8c8a0']; rep(c, () => { for (let x = 120; x < W; x += 260 + R() * 120) trailer(c, x, 238, cols[Math.floor(R() * 4)], R); }); },
  add(c, w, h) { glow(c, 460, 190, 60, '#ffd88a', 0.25); },
  fg(c, W, h) { const R = rng(5304); rep(c, () => { for (let x = 100; x < W; x += 400 + R() * 200) { c.strokeStyle = '#060806'; c.lineWidth = 4; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(x + k * 16, h); c.lineTo(x + k * 16, h - 40); c.stroke(); } c.beginPath(); c.moveTo(x - 6, h - 30); c.lineTo(x + 90, h - 30); c.stroke(); } flyingLeaves(c, W, h, R, 40); rainStreaks(c, W, h, R, 160, 0.22); }); },
  ground(c, w, h, sc) { grassGround(c, w, h, sc, '#4e5634', '#1a1e10', '#e0ecd8', [-0.6, -0.8], 5305, '#6a7a3a'); },
};

// ---------------------------------------------------------------- 4. WIND FARM (rolling hills, turbines, wildflowers flattened by wind)
function turbine(c, x, base, ht, ang) { c.strokeStyle = '#d8dcd8'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, base); c.lineTo(x, base - ht); c.stroke(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke();
  for (let k = 0; k < 3; k++) { const a = ang + k * 2.094; c.save(); c.translate(x, base - ht); c.rotate(a); c.fillStyle = '#eef0ee'; c.beginPath(); c.moveTo(-3, 0); c.lineTo(3, 0); c.lineTo(1.5, -ht * 0.42); c.lineTo(-1, -ht * 0.42); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke(); c.restore(); }
  c.fillStyle = '#fff'; c.beginPath(); c.arc(x, base - ht, 4, 0, 7); c.fill(); }
export const windfarm = {
  groundY: GY, rim: '#e8f4d8', light: [0.55, -0.83], tint: '#f6faf2',
  post: { expo: 1.3, tint: [0.9, 1.0, 0.92], tintAmt: 0.16, vig: 0.5, focus: [0.6, 0.45], bloom: 0.6, sat: 1.0, lift: 0.03 },
  sky(c, w, h) { stormSky(c, w, h, [[0, '#121a1a'], [0.45, '#3a4e48'], [0.85, '#9ab0a0'], [1, '#5a6a5a']], rng(5400)); },
  far(c, W, h) { const R = rng(5401); rep(c, () => { c.fillStyle = '#4a6a40'; c.fill(P([['M', 0, 200], ['C', 300, 150, 600, 170, 900, 190], ['C', 1200, 210, 1600, 150, 2000, 176], ['C', 2200, 190, 2300, 196, 2400, 200], ['L', 2400, 236], ['L', 0, 236], ['Z']])); for (let x = 100; x < W; x += 220 + R() * 160) turbine(c, x, 190 - R() * 20, 60 + R() * 20, R() * 6); }); },
  mid(c, W, h) { const R = rng(5402); rep(c, () => { c.fillStyle = '#3a5a32'; c.fill(P([['M', 0, 236], ['C', 400, 196, 800, 214, 1200, 206], ['C', 1600, 196, 2000, 220, 2400, 236], ['Z']])); for (let x = 400; x < W; x += 800) turbine(c, x, 222, 150, R() * 6); for (let i = 0; i < 80; i++) { const x = R() * W, y = 220 + R() * 16; c.fillStyle = ['#e8d04a', '#e86a8a', '#fff'][i % 3]; c.beginPath(); c.arc(x, y, 2.5, 0, 7); c.fill(); } }); },
  add(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, 120, [[0, 'rgba(220,240,230,.1)'], [1, 'rgba(220,240,230,0)']]); c.fillRect(0, 0, w, 120); },
  fg(c, W, h) { const R = rng(5404); rep(c, () => { for (let x = 0; x < W; x += 300 + R() * 200) { c.fillStyle = '#081008'; for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(x + k * 7, h, 2.5, 40 + R() * 20, 0.4, 0, 7); c.fill(); } } flyingLeaves(c, W, h, R, 60); rainStreaks(c, W, h, R, 120, 0.2); }); },
  ground(c, w, h, sc) { grassGround(c, w, h, sc, '#4a7a3a', '#1a2e14', '#e8f4d8', [0.55, -0.83], 5405, '#6a9a4a'); },
};

// ---------------------------------------------------------------- 5. AFTER THE STORM (golden light, rainbow, the storm-cellar hill; calm)
export const cellarhill = {
  groundY: GY, rim: '#ffe8a8', light: [0.75, -0.66], tint: '#fffbf0',
  post: { expo: 1.08, tint: [1.0, 0.95, 0.84], tintAmt: 0.12, vig: 0.42, focus: [0.65, 0.4], bloom: 0.6, sat: 1.08, lift: 0.02 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#4a6a9a'], [0.5, '#a8c0d0'], [0.85, '#ffe0a0'], [1, '#ffd890']]); c.fillRect(0, 0, w, h);
    c.save(); c.globalAlpha = 0.45; c.lineWidth = 7; ['#ff4a4a', '#ffa04a', '#ffe84a', '#4ad86a', '#4a9aff', '#9a6aff'].forEach((col, k) => { c.strokeStyle = col; c.beginPath(); c.arc(560, 300, 230 - k * 7, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); }); c.restore();
    const R = rng(5500); for (let i = 0; i < 6; i++) { const x = R() * w, y = 20 + R() * 60; c.fillStyle = 'rgba(80,90,110,.6)'; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + k * 34, y, 40, 14, 0, 0, 7); c.fill(); } } glow(c, 800, 150, 160, '#fff0c0', 0.8); },
  far(c, W, h) { const R = rng(5501); rep(c, () => { c.fillStyle = '#6a9a50'; c.fill(P([['M', 0, 200], ['C', 400, 180, 800, 196, 1200, 186], ['C', 1700, 176, 2100, 198, 2400, 192], ['L', 2400, 236], ['L', 0, 236], ['Z']])); for (const x of [500, 1700]) barn(c, x, 196, 0.45, R); }); },
  mid(c, W, h) { const R = rng(5502); rep(c, () => { for (let x = 0; x < W; x += 200 + R() * 200) { c.fillStyle = '#4e8a3a'; c.beginPath(); c.ellipse(x, 236, 90 + R() * 70, 22, 0, Math.PI, 0); c.fill(); } for (let x = 90; x < W; x += 260) { c.strokeStyle = '#6a4a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 236); c.lineTo(x, 212); c.moveTo(x - 4, 218); c.lineTo(x + 130, 218); c.stroke(); } }); },
  add(c, w, h) { glow(c, 800, 150, 320, '#ffe8a8', 0.3); },
  fg(c, W, h) { const R = rng(5504); rep(c, () => { for (let x = 0; x < W; x += 600 + R() * 300) { c.fillStyle = '#0a1608'; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + k * 8, h, 3, 34 + R() * 16, -0.1 + k * 0.05, 0, 7); c.fill(); } } }); },
  ground(c, w, h, sc) { grassGround(c, w, h, sc, '#6a9a44', '#2a4a1a', '#ffe8a8', [0.75, -0.66], 5505, '#8aba5a'); },
};

export const ENVS = { cornfield, highway, trailerpark, windfarm, cellarhill };
