// Painted lane sets + hook for "WHO CAN ESCAPE THE CROCODILE FIRST?"
// Each set = layers {z, blend, paint(ctx,w,h)} + post grade. Layers are painted in output px.
import { P, inkShape, radial, linear, glow, rng, drawCroc, drawStick } from './paint.js';

const INK = '#060503';

function reeds(ctx, x0, x1, base, hMin, hMax, seed, color = '#050807', cattail = true) {
  const R = rng(seed); ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineCap = 'round';
  for (let x = x0; x < x1; x += 5 + R() * 9) {
    const h = hMin + R() * (hMax - hMin), lean = (R() - 0.5) * 30;
    ctx.lineWidth = 2 + R() * 3; ctx.beginPath(); ctx.moveTo(x, base); ctx.quadraticCurveTo(x + lean * 0.3, base - h * 0.6, x + lean, base - h); ctx.stroke();
    if (cattail && R() < 0.18) { ctx.beginPath(); ctx.ellipse(x + lean, base - h - 6, 4, 11, lean / 80, 0, 7); ctx.fill(); }
  }
  ctx.restore();
}
function water(ctx, y0, w, h, top, bot, hl, seed, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = linear(ctx, 0, y0, 0, h, [[0, top], [1, bot]]); ctx.fillRect(0, y0, w, h - y0);
  const R = rng(seed); ctx.strokeStyle = hl; ctx.lineCap = 'round';
  for (let i = 0; i < 40; i++) { const y = y0 + 4 + R() * (h - y0 - 6), x = R() * w, l = 10 + R() * 40; ctx.globalAlpha = a * (0.15 + R() * 0.35); ctx.lineWidth = 1.5 + R() * 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y); ctx.stroke(); }
  ctx.restore();
}
function mangrove(ctx, x, base, h, color, ink, seed, s = 1) {
  const R = rng(seed);
  ctx.save(); ctx.fillStyle = color; ctx.strokeStyle = ink; ctx.lineWidth = 2;
  // arching roots
  for (let i = -3; i <= 3; i++) {
    const rx = x + i * 22 * s, top = base - h * 0.32;
    const p = P([['M', x - 6 * s, top], ['Q', rx, top - 10 * s, rx + i * 6 * s, base], ['L', rx + i * 6 * s + 5 * s, base], ['Q', rx + 4 * s, top - 2 * s, x + 6 * s, top + 8 * s], ['Z']]);
    ctx.fill(p); ctx.stroke(p);
  }
  const trunk = P([['M', x - 9 * s, base - h * 0.3], ['C', x - 12 * s, base - h * 0.6, x - 4 * s, base - h * 0.8, x - 5 * s, base - h], ['L', x + 7 * s, base - h], ['C', x + 6 * s, base - h * 0.7, x + 12 * s, base - h * 0.5, x + 10 * s, base - h * 0.3], ['Z']]);
  ctx.fill(trunk); ctx.stroke(trunk);
  // canopy blobs
  for (let i = 0; i < 9; i++) { const cx = x + (R() - 0.5) * 120 * s, cy = base - h - R() * 30 * s, r = (22 + R() * 26) * s; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.stroke(); }
  // hanging moss
  ctx.strokeStyle = color; ctx.lineWidth = 2.2;
  for (let i = 0; i < 10; i++) { const mx = x + (R() - 0.5) * 120 * s, my = base - h + 10 * s; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + (R() - 0.5) * 6, my + (25 + R() * 45) * s); ctx.stroke(); }
  ctx.restore();
}
function hut(ctx, x, base, w, h, wall, roof, win, ink) {
  ctx.save(); ctx.lineWidth = 3; ctx.strokeStyle = ink;
  for (let i = 0; i < 4; i++) { ctx.fillStyle = '#20150e'; ctx.fillRect(x + 6 + i * (w - 18) / 3, base - h * 0.45, 7, h * 0.45); ctx.strokeRect(x + 6 + i * (w - 18) / 3, base - h * 0.45, 7, h * 0.45); }
  const bx = P([['M', x, base - h * 0.45], ['L', x + w, base - h * 0.45], ['L', x + w, base - h * 0.82], ['L', x, base - h * 0.82], ['Z']]);
  inkShape(ctx, bx, { fill: wall, ink, inkW: 3, detail: (c) => { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; for (let yy = base - h * 0.8; yy < base - h * 0.45; yy += 9) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); } } });
  const rf = P([['M', x - 16, base - h * 0.8], ['L', x + w / 2, base - h * 1.12], ['L', x + w + 16, base - h * 0.8], ['Z']]);
  inkShape(ctx, rf, { fill: roof, ink, inkW: 3, detail: (c) => { c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1.5; for (let i = 0; i < 14; i++) { const t = i / 13; c.beginPath(); c.moveTo(x + w / 2, base - h * 1.12); c.lineTo(x - 16 + t * (w + 32), base - h * 0.8); c.stroke(); } } });
  ctx.fillStyle = win; ctx.fillRect(x + w * 0.38, base - h * 0.74, w * 0.24, h * 0.18); ctx.strokeRect(x + w * 0.38, base - h * 0.74, w * 0.24, h * 0.18);
  ctx.restore();
}
function splash(ctx, x, y, n, r, seed, color = '#e8f6f4') {
  const R = rng(seed); ctx.save(); ctx.fillStyle = color; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
  for (let i = 0; i < n; i++) { const a = -Math.PI * (0.1 + R() * 0.8), d = r * (0.3 + R()), s = 1.5 + R() * 4 * Math.sqrt(r / 60); ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, s, s * 1.4, a, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

// ------------------------------------------------------------------ LANE 1: DISCIPLINE — moonlit mangrove boardwalk
export const lane1 = {
  label: 'DISCIPLINE', color: '#E9A56B', hi: '#F6CBAA', value: 214, goal: 1000, say: ['STAY ON', '|THE PLANKS.|'], sayX: 0.68,
  post: { expo: 1.25, tint: [0.80, 0.98, 0.96], tintAmt: 0.2, vig: 0.38, focus: [0.62, 0.45], bloom: 0.8, thr: 0.62, sat: 0.9, lift: 0.02 },
  layers: [
    { z: -60, paint(c, w, h) {
      c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#1f3a42'], [0.6, '#4b6e6c'], [1, '#5a7a76']]); c.fillRect(0, 0, w, h);
      c.fillStyle = '#e6f0ec'; c.beginPath(); c.arc(860, 40, 22, 0, 7); c.fill();
      c.fillStyle = 'rgba(160,185,180,.35)'; c.beginPath(); c.arc(853, 36, 5, 0, 7); c.arc(867, 47, 4, 0, 7); c.fill();
      const R = rng(3); c.fillStyle = '#3e5e5a';
      for (let x = -20; x < w + 40; x += 30 + R() * 30) { c.beginPath(); c.arc(x, 150 + R() * 20, 26 + R() * 30, 0, 7); c.fill(); }
      c.fillRect(0, 160, w, 60);
    } },
    { z: -25, paint(c, w, h) {
      mangrove(c, 300, 205, 150, '#253831', '#1c2c27', 11, 1);
      mangrove(c, 700, 205, 175, '#22342e', '#0a110e', 12, 1.1);
      water(c, 196, w, h, '#3a5e5b', '#18302e', '#b8d4ce', 5);
      // moon column on water
      c.save(); c.globalAlpha = 0.5; c.strokeStyle = '#d4e4df'; for (let i = 0; i < 12; i++) { const y = 200 + i * 5.5, l = 30 - i * 1.6; c.lineWidth = 2; c.beginPath(); c.moveTo(860 - l, y); c.lineTo(860 + l, y); c.stroke(); } c.restore();
    } },
    { z: 0, paint(c, w, h) {
      // boardwalk
      for (let i = 0; i < 6; i++) { c.fillStyle = '#2a1f15'; c.fillRect(500 + i * 80, 232, 9, 40); c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(500 + i * 80, 232, 9, 40); }
      const bw = P([['M', 470, 222], ['L', 905, 222], ['L', 905, 236], ['L', 470, 236], ['Z']]);
      inkShape(c, bw, { fill: linear(c, 0, 222, 0, 236, [[0, '#7a6246'], [1, '#3f2f20']]), rim: '#b7c9c2', light: [0.5, -0.85], rimW: 2.5, ink: INK, inkW: 3, innerW: 1.2,
        detail: (k) => { k.strokeStyle = 'rgba(0,0,0,.55)'; k.lineWidth = 1.5; for (let x = 470; x < 905; x += 26) { k.beginPath(); k.moveTo(x, 222); k.lineTo(x, 236); k.stroke(); } } });
      // croc lunging out of the water from the left
      drawCroc(c, { x: -30, y: 232, s: 0.42, rot: -0.12, up: 0.32, low: 0.14, rim: '#A9C2BC', light: [0.5, -0.85], inkW: 3, seed: 21 });
      // front water band over the croc's belly
      water(c, 214, 470, h, 'rgba(20,44,44,0.92)', 'rgba(10,26,26,1)', '#9fbab4', 8);
      splash(c, 175, 214, 14, 50, 4, '#d8ece8');
      drawStick(c, { hip: [532, 222 - 2.03 * 39], head: 39, pose: 'walk', tint: '#f2f8f6' });
    } },
    { z: 6, paint(c, w, h) { reeds(c, 380, 470, h + 4, 30, 70, 17); reeds(c, 860, w + 10, h + 4, 25, 60, 18); } },
    { z: 4, blend: 'add', paint(c, w, h) {
      glow(c, 860, 40, 120, '#7fa39c', 0.6); glow(c, 860, 40, 42, '#e8f4f0', 0.6);
      c.fillStyle = linear(c, 0, 150, 0, 215, [[0, 'rgba(90,120,115,0)'], [0.6, 'rgba(90,120,115,0.22)'], [1, 'rgba(90,120,115,0)']]); c.fillRect(0, 150, w, 65);
      const R = rng(9); for (let i = 0; i < 14; i++) glow(c, 330 + R() * 560, 60 + R() * 130, 6 + R() * 5, '#d8ff8a', 0.9);
    } },
  ],
};

// ------------------------------------------------------------------ LANE 2: MOTIVATION — dusk river, sitting on a log
export const lane2 = {
  label: 'MOTIVATION', color: '#87D2E5', hi: '#B5FFFF', value: 38, goal: 1000, say: ['...|BREAK|', 'TIME.'], sayX: 0.68, ghost: 'DAY 1',
  post: { expo: 1.2, tint: [1.0, 0.86, 0.92], tintAmt: 0.16, vig: 0.36, focus: [0.62, 0.55], bloom: 0.7, thr: 0.66, sat: 0.92, lift: 0.03 },
  layers: [
    { z: -60, paint(c, w, h) {
      c.fillStyle = linear(c, 0, 0, 0, 175, [[0, '#3e3458'], [0.55, '#9a7488'], [1, '#e8a888']]); c.fillRect(0, 0, w, h);
      c.fillStyle = '#ffd3a0'; c.beginPath(); c.arc(300, 150, 26, 0, 7); c.fill();
      c.fillStyle = '#5a4359'; c.beginPath(); c.moveTo(0, 175); for (let x = 0; x <= w; x += 60) c.lineTo(x, 150 + Math.sin(x * 0.012) * 14 + Math.sin(x * 0.04) * 5); c.lineTo(w, 175); c.fill();
      c.fillStyle = '#463448'; c.beginPath(); c.moveTo(0, 178); for (let x = 0; x <= w; x += 40) c.lineTo(x, 164 + Math.sin(x * 0.02 + 2) * 8); c.lineTo(w, 178); c.fill();
    } },
    { z: -20, paint(c, w, h) {
      water(c, 175, w, h, '#7a5e70', '#271d2c', '#f2c3a2', 6);
      c.save(); c.globalAlpha = 0.55; c.strokeStyle = '#ffd3a0'; for (let i = 0; i < 12; i++) { const y = 180 + i * 6, l = 26 - i * 1.4; c.lineWidth = 2; c.beginPath(); c.moveTo(300 - l, y); c.lineTo(300 + l, y); c.stroke(); } c.restore();
      // dead trees
      c.strokeStyle = '#231a28'; c.lineCap = 'round';
      for (const [x, s] of [[110, 1], [840, 1.2]]) { c.lineWidth = 7 * s; c.beginPath(); c.moveTo(x, 180); c.lineTo(x + 4, 60); c.stroke(); c.lineWidth = 3 * s; for (const [a, l, y] of [[-0.8, 40, 100], [0.7, 50, 80], [-0.5, 30, 70], [0.9, 30, 120]]) { c.beginPath(); c.moveTo(x + 3, y); c.lineTo(x + 3 + Math.sin(a) * l, y - Math.cos(a) * l * 0.7); c.stroke(); } }
    } },
    { z: 0, paint(c, w, h) {
      // submerged croc shadow + surfacing head (eyes + snout)
      c.save(); c.globalAlpha = 0.35; c.fillStyle = '#120c14'; c.beginPath(); c.ellipse(130, 222, 230, 18, 0, 0, 7); c.fill(); c.restore();
      c.save(); c.beginPath(); c.rect(0, 0, w, 214); c.clip();
      drawCroc(c, { x: -60, y: 240, s: 0.4, rot: 0, up: 0, low: 0, rim: '#e8b9a2', light: [-0.55, -0.83], inkW: 3, seed: 5, legs: false });
      c.restore();
      c.strokeStyle = 'rgba(255,220,200,.6)'; c.lineWidth = 2; for (const r of [24, 40, 58]) { c.beginPath(); c.ellipse(240, 216, r * 2.2, r * 0.32, 0, 0, 7); c.stroke(); }
      // floating log
      const log = P([['M', 470, 200], ['L', 820, 196], ['C', 838, 198, 838, 226, 820, 228], ['L', 470, 232], ['C', 452, 230, 452, 202, 470, 200], ['Z']]);
      inkShape(c, log, { fill: linear(c, 0, 196, 0, 232, [[0, '#8a6448'], [0.5, '#5c3f2a'], [1, '#2e1f14']]), rim: '#f0b89a', light: [-0.55, -0.83], rimW: 3, ink: INK, inkW: 3, innerW: 1.2,
        detail: (k) => { k.strokeStyle = 'rgba(20,10,0,.55)'; k.lineWidth = 1.5; for (let x = 490; x < 810; x += 34) { k.beginPath(); k.moveTo(x, 205); k.quadraticCurveTo(x + 18, 212, x + 30, 208); k.stroke(); } } });
      c.fillStyle = '#b08a64'; c.beginPath(); c.ellipse(822, 212, 8, 15, 0, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); c.beginPath(); c.ellipse(822, 212, 4, 8, 0, 0, 7); c.stroke();
      water(c, 224, w, h, 'rgba(60,40,60,0.0)', 'rgba(25,18,30,0.85)', '#f2c3a2', 2);
      const J = drawStick(c, { hip: [525, 200], head: 39, pose: 'sitPhone', tint: '#fbefef' });
      const hand = J('hF'); c.save(); c.translate(hand[0] + 6, hand[1] - 4); c.rotate(-0.2);
      c.fillStyle = '#111'; c.fillRect(-9, -15, 18, 30); c.fillStyle = '#ff5a4a'; c.fillRect(-6, -12, 12, 22); c.fillStyle = '#fff'; c.font = 'bold 7px Oswald'; c.textAlign = 'center'; c.fillText('5:00', 0, 1); c.restore();
    } },
    { z: 6, paint(c, w, h) { reeds(c, -10, 70, h + 4, 30, 80, 31, '#0d0810'); reeds(c, 880, w + 10, h + 4, 25, 60, 32, '#0d0810'); } },
    { z: 4, blend: 'add', paint(c, w, h) {
      glow(c, 300, 150, 150, '#c07a62', 0.55); glow(c, 300, 150, 45, '#fff0d0', 0.5);
      glow(c, 555, 118, 26, '#ff8a6a', 0.65); // phone glow on face
    } },
  ],
};

// ------------------------------------------------------------------ LANE 3: OBSESSION — lantern-lit stilt village, bitten leg
export const lane3 = {
  label: 'OBSESSION', color: '#DB566A', hi: '#F07A8A', value: 263, goal: 1000, say: ['...|JUST|', 'A NIBBLE.'], sayX: 0.68, labelRed: true,
  post: { expo: 1.25, tint: [1.0, 0.8, 0.6], tintAmt: 0.16, vig: 0.42, focus: [0.6, 0.5], bloom: 0.9, thr: 0.6, sat: 1.0, lift: 0.0 },
  layers: [
    { z: -60, paint(c, w, h) {
      c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#2a1a1e'], [0.6, '#5e3628'], [1, '#7a4430']]); c.fillRect(0, 0, w, h);
      const R = rng(41); c.fillStyle = '#3a2418';
      for (let x = 0; x < w; x += 70 + R() * 50) { const hh = 40 + R() * 30; c.fillRect(x, 175 - hh, 50, hh); c.beginPath(); c.moveTo(x - 8, 175 - hh); c.lineTo(x + 25, 175 - hh - 22); c.lineTo(x + 58, 175 - hh); c.fill(); c.fillStyle = '#ffb04a'; c.fillRect(x + 20, 175 - hh + 12, 9, 8); c.fillStyle = '#3a2418'; }
      c.fillRect(0, 170, w, 30);
    } },
    { z: -18, paint(c, w, h) {
      hut(c, 90, 232, 150, 200, '#5a3a24', '#7a5a30', '#ffcf6a', INK);
      hut(c, 700, 232, 170, 220, '#4e321f', '#6e5028', '#ffcf6a', INK);
      // lantern rope
      c.strokeStyle = '#120a06'; c.lineWidth = 2; c.beginPath(); c.moveTo(230, 70); c.quadraticCurveTo(470, 120, 715, 60); c.stroke();
      for (const t of [0.15, 0.35, 0.55, 0.75, 0.9]) { const x = 230 + t * 485, y = 70 + Math.sin(t * Math.PI) * 25 - t * 10; c.fillStyle = '#ffcf7a'; c.strokeStyle = INK; c.beginPath(); c.ellipse(x, y + 10, 8, 10, 0, 0, 7); c.fill(); c.stroke(); }
      c.fillStyle = linear(c, 0, 222, 0, h, [[0, '#4a3322'], [1, '#22160d']]); c.fillRect(0, 226, w, h);
    } },
    { z: 0, paint(c, w, h) {
      // mud bank
      const bank = P([['M', 0, 236], ['C', 200, 230, 500, 238, 900, 234], ['L', 900, 264], ['L', 0, 264], ['Z']]);
      inkShape(c, bank, { fill: linear(c, 0, 232, 0, 264, [[0, '#6a4a30'], [1, '#2a1a10']]), rim: '#ffb860', light: [0.6, -0.8], rimW: 2.5, ink: INK, inkW: 3, innerW: 1.2 });
      drawCroc(c, { x: -40, y: 238, s: 0.46, rot: -0.04, up: 0.34, low: 0.12, rim: '#FFB347', light: [0.6, -0.8], inkW: 3, seed: 33 });
      // red droplets off the teeth
      c.fillStyle = '#c3202c'; for (const [x, y, r] of [[410, 128, 4], [428, 146, 3], [440, 118, 3.5], [432, 200, 2.5]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
      drawStick(c, { hip: [520, 236 - 1.9 * 39], head: 39, pose: 'run', tint: '#fff3e2', injured: ['kB'], headMark: true });
      // speed lines
      c.strokeStyle = 'rgba(255,240,220,.5)'; c.lineWidth = 2; for (const y of [120, 150, 185]) { c.beginPath(); c.moveTo(418, y); c.lineTo(458, y); c.stroke(); }
    } },
    { z: 6, paint(c, w, h) {
      c.fillStyle = '#080503'; c.fillRect(850, 200, 14, 70); c.fillRect(880, 214, 12, 60);
      c.strokeStyle = '#080503'; c.lineWidth = 1.5; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(856, 205 + i * 9); c.lineTo(886, 220 + i * 7); c.stroke(); }
      reeds(c, 330, 420, h + 4, 20, 40, 44, '#080503', false);
    } },
    { z: 4, blend: 'add', paint(c, w, h) {
      for (const t of [0.15, 0.35, 0.55, 0.75, 0.9]) { const x = 230 + t * 485, y = 80 + Math.sin(t * Math.PI) * 25 - t * 10; glow(c, x, y, 55, '#ff9a3a', 0.6); }
      glow(c, 165, 115, 70, '#ffa040', 0.5); glow(c, 785, 108, 80, '#ffa040', 0.5);
      c.fillStyle = linear(c, 0, 0, 0, h, [[0, 'rgba(255,120,40,0)'], [1, 'rgba(255,120,40,0.12)']]); c.fillRect(0, 0, w, h);
    } },
  ],
};

// ------------------------------------------------------------------ LANE 4: MADNESS — bioluminescent lagoon, riding the croc
export const lane4 = {
  label: 'MADNESS', color: '#B98DF9', hi: '#D2B6FF', value: 131, goal: 1000, say: ['SEE YA LATER,', '|ALLIGATOR!|'], sayX: 0.66,
  post: { expo: 1.2, tint: [0.75, 0.92, 1.05], tintAmt: 0.16, vig: 0.4, focus: [0.45, 0.5], bloom: 1.1, thr: 0.55, sat: 1.05, lift: 0.0 },
  layers: [
    { z: -60, paint(c, w, h) {
      c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#0c1630'], [0.6, '#1a3456'], [1, '#1e4466']]); c.fillRect(0, 0, w, h);
      const R = rng(51); c.fillStyle = '#cfe0ff'; for (let i = 0; i < 70; i++) { c.globalAlpha = 0.3 + R() * 0.7; c.fillRect(R() * w, R() * 130, 1.6, 1.6); } c.globalAlpha = 1;
      c.fillStyle = '#0b1626'; for (const [x, ww, hh] of [[120, 90, 60], [190, 60, 40], [640, 120, 75], [760, 70, 45]]) { c.beginPath(); c.moveTo(x - ww / 2, 165); c.lineTo(x - ww / 3, 165 - hh); c.lineTo(x + ww / 4, 165 - hh * 0.9); c.lineTo(x + ww / 2, 165); c.fill(); }
    } },
    { z: -20, paint(c, w, h) { water(c, 160, w, h, '#16334e', '#08142a', '#3ad8c0', 13, 1); } },
    { z: 0, paint(c, w, h) {
      drawCroc(c, { x: 60, y: 232, s: 0.5, rot: 0, up: 0.08, low: 0.03, rim: '#7ff5d8', light: [-0.2, -0.98], inkW: 3, seed: 61, legs: false });
      drawStick(c, { hip: [300, 160], head: 39, pose: 'rideCheer', tint: '#effaff', face: 'crazy' });
      water(c, 222, w, h, 'rgba(14,40,64,0.9)', 'rgba(6,16,30,1)', '#4af0d0', 14);
    } },
    { z: 6, paint(c, w, h) { c.fillStyle = '#03060c'; c.beginPath(); c.moveTo(800, h); c.quadraticCurveTo(840, 200, 900, 190); c.lineTo(900, h); c.fill(); } },
    { z: 4, blend: 'add', paint(c, w, h) {
      const R = rng(71);
      c.lineCap = 'round';
      for (let i = 0; i < 26; i++) { const y = 200 + R() * 64, x = R() * w, l = 20 + R() * 70; c.strokeStyle = `rgba(60,240,192,${0.25 + R() * 0.5})`; c.lineWidth = 2 + R() * 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 4, x + l, y); c.stroke(); }
      for (let i = 0; i < 40; i++) glow(c, R() * w, 205 + R() * 60, 3 + R() * 5, '#5cffd8', 0.8);
      // glowing wake around the croc
      c.strokeStyle = 'rgba(80,255,210,.7)'; c.lineWidth = 3; for (const r of [1, 1.25, 1.5]) { c.beginPath(); c.ellipse(330, 218, 260 * r, 10 * r, 0, Math.PI * 0.05, Math.PI * 0.95, true); c.stroke(); }
      glow(c, 330, 218, 220, '#1aa08a', 0.35);
    } },
  ],
};

// ------------------------------------------------------------------ HOOK (1080 x 1137 art window)
export const hook = {
  w: 1080, h: 1137,
  post: { expo: 1.3, tint: [0.92, 0.96, 1.05], tintAmt: 0.1, vig: 0.42, focus: [0.55, 0.5], bloom: 0.9, thr: 0.62, sat: 0.95, lift: 0.01, fadeBottom: 220, fadeTop: 40 },
  layers: [
    { z: -60, paint(c, w, h) {
      c.fillStyle = linear(c, 0, 0, w, 0, [[0, '#2c4664'], [0.55, '#2a3644'], [1, '#4a3020']]); c.fillRect(0, 0, w, h);
      c.fillStyle = '#eef4ff'; c.beginPath(); c.arc(200, 140, 78, 0, 7); c.fill();
      c.fillStyle = 'rgba(170,190,220,.22)'; c.beginPath(); c.ellipse(178, 120, 26, 18, 0.3, 0, 7); c.fill(); c.beginPath(); c.ellipse(228, 168, 20, 12, -0.2, 0, 7); c.fill();
      const R = rng(81); c.fillStyle = '#38536c';
      for (let x = -40; x < w; x += 60 + R() * 60) { c.beginPath(); c.arc(x, 520 + R() * 50, 60 + R() * 70, 0, 7); c.fill(); }
      c.fillRect(0, 540, w, 200);
    } },
    { z: -30, paint(c, w, h) {
      mangrove(c, 470, 700, 380, '#2a3d4e', '#223444', 82, 2.2);
      mangrove(c, 60, 700, 300, '#2c4052', '#24384a', 83, 2.0);
      hut(c, 790, 640, 300, 420, '#4a2e1c', '#6a4a26', '#ffcf6a', INK);
      water(c, 690, w, h, '#3e5a74', '#142230', '#c9dcf0', 85);
    } },
    { z: 0, paint(c, w, h) {
      // muddy bank on the right
      const bank = P([['M', 560, 790], ['C', 700, 770, 900, 760, 1090, 765], ['L', 1090, 1137], ['L', 600, 1137], ['C', 590, 1000, 560, 900, 560, 790], ['Z']]);
      inkShape(c, bank, { fill: linear(c, 0, 760, 0, 1137, [[0, '#6e4c32'], [0.4, '#3e2a1a'], [1, '#160e08']]), rim: '#ffc27a', light: [0.7, -0.7], rimW: 6, ink: INK, inkW: 7, innerW: 3,
        detail: (k) => { const R = rng(87); k.fillStyle = '#2a1c10'; for (let i = 0; i < 40; i++) { k.beginPath(); k.arc(600 + R() * 480, 790 + R() * 340, 4 + R() * 9, 0, 7); k.fill(); } } });
      // croc erupting from the water
      drawCroc(c, { x: -620, y: 1010, s: 1.38, rot: -0.2, up: 0.3, low: 0.14, rim: '#DDE8FF', light: [-0.45, -0.89], inkW: 8, rimW: 9, seed: 91, legs: true });
      // front water over the croc's body
      water(c, 925, 620, h, 'rgba(30,52,70,0.93)', 'rgba(8,16,22,1)', '#bcd2e8', 92);
      splash(c, 300, 1010, 45, 170, 93, '#e6f1ff');
      // stickman fleeing on the bank
      drawStick(c, { hip: [835, 775 - 1.9 * 105 + 0], head: 105, pose: 'flee', tint: '#f6f1ea', headMark: true });
    } },
    { z: 6, paint(c, w, h) { reeds(c, -10, 260, h + 10, 80, 200, 95, '#030507'); reeds(c, 930, w + 20, h + 10, 60, 170, 96, '#030507'); } },
    { z: 4, blend: 'add', paint(c, w, h) {
      glow(c, 200, 140, 420, '#5a7aaa', 0.6); glow(c, 200, 140, 130, '#f0f6ff', 0.5);
      // cold moon shaft
      c.save(); c.globalAlpha = 0.22; c.fillStyle = linear(c, 250, 190, 520, 900, [[0, '#9fb8e0'], [1, 'rgba(159,184,224,0)']]);
      c.beginPath(); c.moveTo(150, 150); c.lineTo(270, 140); c.lineTo(680, 950); c.lineTo(360, 980); c.closePath(); c.fill(); c.restore();
      glow(c, 940, 470, 300, '#ff9a3a', 0.45); glow(c, 940, 470, 90, '#ffd08a', 0.5);
      c.fillStyle = linear(c, 0, 600, 0, 780, [[0, 'rgba(110,140,170,0)'], [0.5, 'rgba(110,140,170,0.2)'], [1, 'rgba(110,140,170,0)']]); c.fillRect(0, 600, 700, 180);
    } },
  ],
};
