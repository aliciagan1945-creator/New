// Five painted worlds for the collapsing-skyscraper escape: 60th-floor office → glass skybridge → parking deck → marble lobby → the street
// outside (calm, sirens).  All worlds share groundY (cross-dissolve).  Cold fluorescent + emergency-red light, dust in the air.
import { P, inkShape, linear, glow, rng } from '../paint.js';
export const WS = 2400;
const INK = '#06060a', GY = 236;
const rep = (c, fn) => { for (const dx of [-WS, 0, WS]) { c.save(); c.translate(dx, 0); fn(); c.restore(); } };
const wrapX = (x0, sc, w, pad = 30) => { const x = ((x0 - sc) % WS + WS) % WS; return x > w + pad ? null : x; };
function dust(c, W, h, R, n = 120, col = 'rgba(230,220,200,.35)') { c.fillStyle = col; for (let i = 0; i < n; i++) { c.beginPath(); c.arc(R() * W, R() * h, 0.8 + R() * 1.8, 0, 7); c.fill(); } }
function skyline(c, W, base, R, cols, lit = 0.35) { for (let x = 0; x < W; x += 40 + R() * 50) { const ht = 40 + R() * 120, wd = 30 + R() * 40; c.fillStyle = cols[Math.floor(R() * cols.length)]; c.fillRect(x, base - ht, wd, ht);
  c.fillStyle = 'rgba(255,220,150,.7)'; for (let y = base - ht + 6; y < base - 6; y += 9) for (let xx = x + 4; xx < x + wd - 4; xx += 7) if (R() < lit) c.fillRect(xx, y, 3, 4); } }
function floorTiles(c, w, h, sc, top, bot, rim, light, line = 'rgba(0,0,0,.25)', step = 80) {
  inkShape(c, P([['M', 0, GY], ['L', w, GY], ['L', w, h], ['L', 0, h], ['Z']]), { fill: linear(c, 0, GY, 0, h, [[0, top], [1, bot]]), rim, light, rimW: 2, ink: INK, inkW: 3, innerW: 1 });
  c.strokeStyle = line; c.lineWidth = 1.5; for (let k = 0; k < 80; k++) { const x = ((k * step - sc) % (step * 40) + step * 40) % (step * 40); if (x > w + 20) continue; c.beginPath(); c.moveTo(x, GY); c.lineTo(x - 16, h); c.stroke(); }
  c.beginPath(); c.moveTo(0, GY + 12); c.lineTo(w, GY + 12); c.stroke();
}
function crackedWindow(c, x, y, wd, ht, R, cracked) { c.fillStyle = 'rgba(30,50,80,.0)'; c.strokeStyle = '#2a2e38'; c.lineWidth = 5; c.strokeRect(x, y, wd, ht); c.lineWidth = 3; c.beginPath(); c.moveTo(x + wd / 2, y); c.lineTo(x + wd / 2, y + ht); c.stroke();
  if (cracked) { const cx = x + wd * (0.2 + R() * 0.6), cy = y + ht * (0.2 + R() * 0.6); c.strokeStyle = 'rgba(240,250,255,.85)'; c.lineWidth = 1.2; for (let k = 0; k < 9; k++) { const a = k * 0.7 + R(); c.beginPath(); c.moveTo(cx, cy); let px = cx, py = cy; for (let s = 0; s < 3; s++) { px += Math.cos(a + (R() - 0.5) * 0.6) * 14; py += Math.sin(a + (R() - 0.5) * 0.6) * 14; c.lineTo(px, py); } c.stroke(); } } }

// ---------------------------------------------------------------- 1. 60TH-FLOOR OFFICE (cubicles, monitors, a cracked window wall over the city, sparking ceiling lights)
export const office = {
  groundY: GY, rim: '#e8f0ff', light: [0.5, -0.86], tint: '#f6f8ff',
  post: { expo: 1.12, tint: [0.94, 0.97, 1.0], tintAmt: 0.14, vig: 0.58, focus: [0.6, 0.45], bloom: 0.62, sat: 0.95, lift: 0.02 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#0e1424'], [0.6, '#2a3a5a'], [1, '#e08850']]); c.fillRect(0, 0, w, h); skyline(c, w, 236, rng(8100), ['#1a2236', '#222c44', '#2a3452']); },
  far(c, W, h) { const R = rng(8101); rep(c, () => { c.fillStyle = '#20242e'; c.fillRect(0, 0, W, 22); for (let x = 0; x < W; x += 150) { crackedWindow(c, x + 6, 26, 138, 150, R, R() > 0.5); }
    for (let x = 60; x < W; x += 300) { c.fillStyle = '#e8f0ff'; c.fillRect(x, 16, 70, 5); } }); },
  mid(c, W, h) { const R = rng(8102); rep(c, () => { for (let x = 30; x < W; x += 190 + R() * 60) {
      inkShape(c, P([['M', x, 236], ['L', x, 176], ['L', x + 140, 176], ['L', x + 140, 236], ['Z']]), { fill: '#8a8f9a', rim: '#e8f0ff', light: [0.5, -0.86], rimW: 2, ink: INK, inkW: 2, innerW: 0.8,
        detail: (k) => { k.fillStyle = '#6a707a'; k.fillRect(x + 6, 182, 128, 6); } });
      c.fillStyle = '#1a1e26'; c.fillRect(x + 30, 150, 40, 26); c.fillStyle = R() > 0.4 ? '#7ad0ff' : '#1a2a3a'; c.fillRect(x + 33, 153, 34, 19); c.fillStyle = '#1a1e26'; c.fillRect(x + 46, 176, 8, 6);
      c.fillStyle = '#e8d8a8'; c.fillRect(x + 90, 168, 26, 8); c.fillStyle = '#3a7a3a'; c.beginPath(); c.arc(x + 124, 164, 8, 0, 7); c.fill(); c.fillStyle = '#8a5a3a'; c.fillRect(x + 119, 166, 10, 10); }
    for (let x = 500; x < W; x += 900) { c.fillStyle = '#c03a2a'; c.fillRect(x, 120, 56, 22); c.fillStyle = '#fff'; c.font = '700 15px Oswald'; c.fillText('EXIT \u2192', x + 6, 137); } }); },
  midAdd(c, W, h) { rep(c, () => { for (let x = 60; x < W; x += 300) glow(c, x + 35, 22, 60, '#e8f4ff', 0.25); for (let x = 500; x < W; x += 900) glow(c, x + 28, 131, 40, '#ff4030', 0.5); }); },
  add(c, w, h) { c.fillStyle = 'rgba(255,60,40,.05)'; c.fillRect(0, 0, w, h); },
  fg(c, W, h) { const R = rng(8104); rep(c, () => { for (let x = 0; x < W; x += 420 + R() * 200) { c.fillStyle = '#05060a'; c.fillRect(x, h - 40, 60, 40); c.fillRect(x + 6, h - 70, 4, 30); } dust(c, W, h, R, 140); }); },
  ground(c, w, h, sc) { floorTiles(c, w, h, sc, '#4a505e', '#1e2028', '#e8f0ff', [0.5, -0.86], 'rgba(0,0,0,.3)', 90); },
};

// ---------------------------------------------------------------- 2. GLASS SKYBRIDGE (between two towers, the city far below, clouds at eye level)
export const skybridge = {
  groundY: GY, rim: '#d8ecff', light: [0.6, -0.8], tint: '#f4f8ff',
  post: { expo: 1.14, tint: [0.92, 0.96, 1.0], tintAmt: 0.14, vig: 0.5, focus: [0.6, 0.45], bloom: 0.64, sat: 1.0, lift: 0.03 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#101a30'], [0.5, '#3a5a8a'], [0.9, '#f0a060'], [1, '#d07040']]); c.fillRect(0, 0, w, h); glow(c, 760, 210, 90, '#ffd0a0', 0.6); },
  far(c, W, h) { const R = rng(8201); rep(c, () => { skyline(c, W, 270, R, ['#1a2440', '#24304e', '#2e3a5a'], 0.5); c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 10; i++) { const x = R() * W, y = 150 + R() * 60; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + k * 30, y, 40, 10, 0, 0, 7); c.fill(); } } }); },
  mid(c, W, h) { const R = rng(8202); rep(c, () => { c.strokeStyle = '#3a4050'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 40); c.lineTo(W, 40); c.stroke(); for (let x = 0; x < W; x += 120) { c.lineWidth = 5; c.beginPath(); c.moveTo(x, 40); c.lineTo(x, 236); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(x, 40); c.lineTo(x + 120, 236); c.moveTo(x + 120, 40); c.lineTo(x, 236); c.stroke(); }
    c.fillStyle = 'rgba(160,210,255,.12)'; c.fillRect(0, 40, W, 196); for (let x = 30; x < W; x += 240) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 60); c.lineTo(x + 40, 140); c.stroke(); } }); },
  add(c, w, h) { glow(c, 760, 210, 260, '#ffd0a0', 0.2); },
  fg(c, W, h) { const R = rng(8204); rep(c, () => { for (let x = 0; x < W; x += 120) { c.fillStyle = '#08090e'; c.fillRect(x - 4, h - 26, 8, 26); } c.fillStyle = '#10121a'; c.fillRect(0, h - 28, W, 5); dust(c, W, h, R, 60); }); },
  ground(c, w, h, sc) { inkShape(c, P([['M', 0, GY], ['L', w, GY], ['L', w, h], ['L', 0, h], ['Z']]), { fill: linear(c, 0, GY, 0, h, [[0, 'rgba(150,200,240,.85)'], [1, 'rgba(40,70,110,.95)']]), rim: '#ffffff', light: [0.6, -0.8], rimW: 2, ink: INK, inkW: 3, innerW: 1 });
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; for (let k = 0; k < 60; k++) { const x = ((k * 120 - sc) % 4800 + 4800) % 4800; if (x > w + 20) continue; c.beginPath(); c.moveTo(x, GY); c.lineTo(x - 10, h); c.stroke(); } },
};

// ---------------------------------------------------------------- 3. PARKING DECK (concrete pillars, parked cars, sodium lights, ramp arrows)
function parkedCar(c, x, base, col) { inkShape(c, P([['M', x - 46, base - 4], ['L', x - 44, base - 18], ['L', x - 24, base - 22], ['L', x - 12, base - 36], ['L', x + 22, base - 36], ['L', x + 34, base - 22], ['L', x + 46, base - 18], ['L', x + 46, base - 4], ['Z']]), { fill: col, rim: '#ffe0a8', light: [0.3, -0.95], rimW: 2, ink: INK, inkW: 2.5, innerW: 1,
  detail: (k) => { k.fillStyle = 'rgba(160,200,230,.8)'; k.fillRect(x - 8, base - 33, 13, 10); k.fillRect(x + 8, base - 33, 13, 10); } }); c.fillStyle = '#111'; c.beginPath(); c.arc(x - 26, base - 4, 8, 0, 7); c.arc(x + 28, base - 4, 8, 0, 7); c.fill(); }
export const parking = {
  groundY: GY, rim: '#ffd890', light: [0.3, -0.95], tint: '#fff6e8',
  post: { expo: 1.12, tint: [1.0, 0.9, 0.76], tintAmt: 0.18, vig: 0.6, focus: [0.6, 0.45], bloom: 0.66, sat: 0.95, lift: 0.01 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#2a2620'], [1, '#4a4234']]); c.fillRect(0, 0, w, h); },
  far(c, W, h) { const R = rng(8301); rep(c, () => { c.fillStyle = '#3a342a'; c.fillRect(0, 0, W, 30); for (let x = 0; x < W; x += 200) { c.fillStyle = '#4a4436'; c.fillRect(x, 30, 30, 206); } c.fillStyle = '#1a1610'; for (let x = 100; x < W; x += 400) c.fillRect(x, 60, 120, 60); }); },
  mid(c, W, h) { const R = rng(8302); const cols = ['#c03a2a', '#2a6ab0', '#e8e0d0', '#3a3a3a', '#e8b83a']; rep(c, () => {
    for (let x = 80; x < W; x += 160 + R() * 60) parkedCar(c, x, 236, cols[Math.floor(R() * 5)]);
    for (let x = 0; x < W; x += 400) { inkShape(c, P([['M', x, 236], ['L', x, 28], ['L', x + 44, 28], ['L', x + 44, 236], ['Z']]), { fill: '#8a8070', rim: '#ffd890', light: [0.3, -0.95], rimW: 2, ink: INK, inkW: 2.5, innerW: 1,
      detail: (k) => { k.fillStyle = '#e8c23a'; for (let y = 180; y < 236; y += 20) { k.save(); k.beginPath(); k.rect(x, y, 44, 10); k.clip(); k.fillRect(x, y, 44, 10); k.fillStyle = '#1a1a1a'; for (let s = -10; s < 54; s += 12) { k.beginPath(); k.moveTo(x + s, y); k.lineTo(x + s + 6, y); k.lineTo(x + s + 16, y + 10); k.lineTo(x + s + 10, y + 10); k.fill(); } k.restore(); k.fillStyle = '#e8c23a'; } k.fillStyle = '#fff'; k.font = '700 22px Oswald'; k.fillText('P3', x + 8, 80); } }); } }); },
  midAdd(c, W, h) { rep(c, () => { for (let x = 200; x < W; x += 400) glow(c, x, 36, 90, '#ffb850', 0.4); }); },
  add(c, w, h) { c.fillStyle = 'rgba(255,170,60,.04)'; c.fillRect(0, 0, w, h); },
  fg(c, W, h) { const R = rng(8304); rep(c, () => { for (let x = 300; x < W; x += 800) { c.fillStyle = '#060504'; c.fillRect(x, 0, 50, h); } dust(c, W, h, R, 120, 'rgba(240,220,180,.3)'); }); },
  ground(c, w, h, sc) { floorTiles(c, w, h, sc, '#6a6458', '#2a261e', '#ffd890', [0.3, -0.95], 'rgba(255,255,255,.35)', 160); },
};

// ---------------------------------------------------------------- 4. MARBLE LOBBY (atrium columns, a chandelier, reception desk, revolving door glow)
export const lobby = {
  groundY: GY, rim: '#fff0d8', light: [0.7, -0.7], tint: '#fffaf2',
  post: { expo: 1.1, tint: [1.0, 0.95, 0.88], tintAmt: 0.12, vig: 0.55, focus: [0.6, 0.45], bloom: 0.66, sat: 1.0, lift: 0.02 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#2a2420'], [0.6, '#5a4a3a'], [1, '#8a7258']]); c.fillRect(0, 0, w, h); },
  far(c, W, h) { const R = rng(8401); rep(c, () => { for (let x = 0; x < W; x += 260) { c.fillStyle = '#3a2e26'; c.fillRect(x + 20, 50, 200, 186); c.fillStyle = 'rgba(255,220,160,.25)'; c.fillRect(x + 30, 60, 180, 120); } }); },
  mid(c, W, h) { const R = rng(8402); rep(c, () => { for (let x = 0; x < W; x += 300) { inkShape(c, P([['M', x, 236], ['L', x + 4, 30], ['L', x + 46, 30], ['L', x + 50, 236], ['Z']]), { fill: linear(c, x, 0, x + 50, 0, [[0, '#e8e0d0'], [0.5, '#fff8ec'], [1, '#b8ae9a']]), rim: '#fff0d8', light: [0.7, -0.7], rimW: 2, ink: INK, inkW: 2.5, innerW: 1,
      detail: (k) => { k.strokeStyle = 'rgba(120,110,100,.5)'; k.lineWidth = 1; for (let q = 0; q < 4; q++) { k.beginPath(); k.moveTo(x + 10 + q * 8, 40); k.quadraticCurveTo(x + 20 + q * 6, 130, x + 8 + q * 9, 230); k.stroke(); } } }); c.fillStyle = '#c8b898'; c.fillRect(x - 6, 22, 62, 10); c.fillRect(x - 6, 230, 62, 6); }
    for (let x = 150; x < W; x += 900) { c.strokeStyle = '#c8a860'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 40); c.stroke(); c.fillStyle = '#e8c870'; c.beginPath(); c.moveTo(x - 30, 40); c.lineTo(x + 30, 40); c.lineTo(x + 16, 60); c.lineTo(x - 16, 60); c.closePath(); c.fill(); for (let k = -2; k <= 2; k++) { c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(x + k * 12, 64, 3, 0, 7); c.fill(); } }
    for (let x = 600; x < W; x += 1200) inkShape(c, P([['M', x, 236], ['L', x, 196], ['C', x, 186, x + 160, 186, x + 160, 196], ['L', x + 160, 236], ['Z']]), { fill: '#5a3a26', rim: '#fff0d8', light: [0.7, -0.7], rimW: 2, ink: INK, inkW: 2.5, innerW: 1, detail: (k) => { k.fillStyle = '#c8a860'; k.fillRect(x, 200, 160, 4); } }); }); },
  midAdd(c, W, h) { rep(c, () => { for (let x = 150; x < W; x += 900) glow(c, x, 60, 80, '#ffe0a0', 0.45); }); },
  add(c, w, h) { glow(c, 800, 120, 260, '#ffe8c0', 0.12); },
  fg(c, W, h) { const R = rng(8404); rep(c, () => { for (let x = 100; x < W; x += 700) { c.fillStyle = '#0a0806'; c.beginPath(); c.ellipse(x, h, 30, 40, 0, Math.PI, 0); c.fill(); c.fillStyle = '#0e1a0a'; for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(x - 20 + k * 8, h - 40, 6, 24, -0.6 + k * 0.24, 0, 7); c.fill(); } } dust(c, W, h, R, 90); }); },
  ground(c, w, h, sc) { floorTiles(c, w, h, sc, '#d8ccb8', '#6a5e4c', '#fff0d8', [0.7, -0.7], 'rgba(90,70,50,.35)', 110); },
};

// ---------------------------------------------------------------- 5. THE STREET OUTSIDE (dawn, fire trucks, dust settling over the skyline; calm)
export const street = {
  groundY: GY, rim: '#ffe8b8', light: [0.75, -0.66], tint: '#fffaf0',
  post: { expo: 1.06, tint: [1.0, 0.94, 0.86], tintAmt: 0.12, vig: 0.42, focus: [0.65, 0.4], bloom: 0.6, sat: 1.05, lift: 0.02 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#4a5a7a'], [0.5, '#b8a898'], [0.85, '#ffd8a0'], [1, '#ffc888']]); c.fillRect(0, 0, w, h); glow(c, 800, 160, 140, '#fff0c8', 0.8);
    c.fillStyle = 'rgba(200,190,170,.5)'; for (let k = 0; k < 8; k++) { c.beginPath(); c.arc(120 + k * 40, 150 - k * 10, 40 + k * 8, 0, 7); c.fill(); } },
  far(c, W, h) { const R = rng(8501); rep(c, () => { skyline(c, W, 236, R, ['#7a7a8a', '#6a6a7a', '#8a8a96'], 0.15); }); },
  mid(c, W, h) { const R = rng(8502); rep(c, () => { for (let x = 200; x < W; x += 800) { inkShape(c, P([['M', x, 232], ['L', x, 190], ['L', x + 100, 190], ['L', x + 100, 176], ['L', x + 150, 176], ['L', x + 166, 200], ['L', x + 166, 232], ['Z']]), { fill: '#d0302a', rim: '#ffe8b8', light: [0.75, -0.66], rimW: 2, ink: INK, inkW: 2.5, innerW: 1,
      detail: (k) => { k.fillStyle = '#fff'; k.fillRect(x, 206, 166, 4); k.fillStyle = '#9fd8ff'; k.fillRect(x + 110, 180, 30, 14); k.strokeStyle = '#ddd'; k.lineWidth = 3; k.beginPath(); k.moveTo(x + 10, 186); k.lineTo(x + 90, 170); k.stroke(); } });
      c.fillStyle = '#111'; c.beginPath(); c.arc(x + 30, 232, 9, 0, 7); c.arc(x + 136, 232, 9, 0, 7); c.fill(); }
    for (let x = 0; x < W; x += 60) { c.fillStyle = '#e8c23a'; c.fillRect(x, 214, 30, 4); } }); },
  midAdd(c, W, h) { rep(c, () => { for (let x = 200; x < W; x += 800) { glow(c, x + 110, 172, 30, '#ff3030', 0.6); glow(c, x + 140, 172, 30, '#3a7aff', 0.6); } }); },
  add(c, w, h) { glow(c, 800, 160, 300, '#ffe8b8', 0.25); },
  fg(c, W, h) { const R = rng(8504); rep(c, () => { for (let x = 0; x < W; x += 500 + R() * 300) { c.fillStyle = '#0a0806'; c.fillRect(x, h - 50, 5, 50); c.beginPath(); c.arc(x + 2, h - 56, 10, 0, 7); c.fill(); } }); },
  ground(c, w, h, sc) { inkShape(c, P([['M', 0, GY], ['L', w, GY], ['L', w, h], ['L', 0, h], ['Z']]), { fill: linear(c, 0, GY, 0, h, [[0, '#6a6660'], [1, '#2a2824']]), rim: '#ffe8b8', light: [0.75, -0.66], rimW: 2, ink: INK, inkW: 3, innerW: 1 });
    c.fillStyle = '#f0f0f0'; for (let k = 0; k < 40; k++) { const x = ((k * 110 - sc) % 4400 + 4400) % 4400; if (x > w + 60) continue; c.fillRect(x, GY + 14, 56, 3); } },
};

export const ENVS = { office, skybridge, parking, lobby, street };
