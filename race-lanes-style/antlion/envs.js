// Four painted worlds for the antlion pit, climbing from the pit floor to the surface.
// Layers: sky (static), far / mid (strips, parallax 0.15 / 0.5), midAdd (additive strip), add (static additive light),
// fg (strip, 1.4), ground(c,w,h,scroll) each frame.  groundY, rim, light, tint (stickman), post (grade).
import { P, inkShape, linear, glow, rng } from './paint.js';
export const WS = 2400;
const INK = '#0a0604';
const rep = (c, fn) => { for (const dx of [-WS, 0, WS]) { c.save(); c.translate(dx, 0); fn(); c.restore(); } };
const wrapX = (x0, sc, w, pad = 20) => { const x = ((x0 - sc) % WS + WS) % WS; return x > w + pad ? null : x; };

function ripples(c, w, y0, y1, sc, col, seed, n = 30) {
  const R = rng(seed); c.save(); c.strokeStyle = col; c.lineWidth = 1.6; c.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = wrapX(R() * WS, sc, w, 40), y = y0 + R() * (y1 - y0), l = 18 + R() * 30; if (x == null) continue; c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x, y - 4, x + l, y); c.stroke(); }
  c.restore();
}
function stones(c, w, y0, y1, sc, col, seed, n = 20) {
  const R = rng(seed); c.save(); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 1.3;
  for (let i = 0; i < n; i++) { const x = wrapX(R() * WS, sc, w), y = y0 + R() * (y1 - y0), r = 2 + R() * 4; if (x == null) continue; c.beginPath(); c.ellipse(x, y, r * 1.5, r, 0, 0, 7); c.fill(); c.stroke(); }
  c.restore();
}
function sandGround(c, w, h, gy, top, bot, rim, light, sc, seed, rip) {
  inkShape(c, P([['M', 0, gy], ['L', w, gy], ['L', w, h], ['L', 0, h], ['Z']]), { fill: linear(c, 0, gy, 0, h, [[0, top], [1, bot]]), rim, light, rimW: 2, ink: INK, inkW: 3, innerW: 1 });
  ripples(c, w, gy + 6, h - 4, sc, rip, seed);
}
// a falling sand stream from y0 to y1
function sandfall(c, x, y0, y1, wd, col) {
  c.save(); c.fillStyle = linear(c, 0, y0, 0, y1, [[0, col], [0.8, col], [1, 'rgba(0,0,0,0)']]);
  c.beginPath(); c.moveTo(x - wd, y0); c.lineTo(x + wd, y0); c.lineTo(x + wd * 1.8, y1); c.lineTo(x - wd * 1.8, y1); c.closePath(); c.fill();
  c.fillStyle = col; c.beginPath(); c.ellipse(x, y1 - 2, wd * 4, 5, 0, 0, 7); c.fill(); c.restore();
}

// ------------------------------------------------------------------ 1. THE PIT FUNNEL (blazing afternoon, sand pouring in)
export const funnel = {
  groundY: 232, rim: '#fff0b8', light: [0.6, -0.8], tint: '#fffaf0',
  post: { expo: 1.05, tint: [1.05, 0.92, 0.75], tintAmt: 0.14, vig: 0.42, focus: [0.6, 0.45], bloom: 0.9, sat: 1.05, lift: 0 },
  sky(c, w, h) {
    c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#4a86b8'], [0.35, '#9cc0c8'], [0.6, '#f0c890'], [1, '#e8a868']]); c.fillRect(0, 0, w, h);
    c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(700, 30, 30, 0, 7); c.fill();
  },
  far(c, W, h) { rep(c, () => { c.fillStyle = '#d8a060'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= W; x += 40) c.lineTo(x, 90 + 26 * Math.sin(x * 0.006) + 12 * Math.sin(x * 0.019)); c.lineTo(W, h); c.fill();
    c.fillStyle = 'rgba(150,90,40,.35)'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= W; x += 40) c.lineTo(x, 130 + 20 * Math.sin(x * 0.009 + 1)); c.lineTo(W, h); c.fill(); }); },
  mid(c, W, h) {
    const R = rng(1102);
    rep(c, () => {
      // steep funnel wall with layered strata
      const wall = P([['M', 0, h], ...Array.from({ length: 61 }, (_, i) => ['L', i * W / 60, 120 + 18 * Math.sin(i * 0.7) + 10 * Math.sin(i * 1.9)]), ['L', W, h], ['Z']]);
      inkShape(c, wall, { fill: linear(c, 0, 110, 0, h, [[0, '#e2ac64'], [1, '#a86a34']]), ink: INK, inkW: 2.5, detail: (k) => {
        k.strokeStyle = 'rgba(120,70,30,.45)'; k.lineWidth = 3; for (const y of [160, 190, 214]) { k.beginPath(); k.moveTo(0, y); for (let x = 0; x <= W; x += 60) k.lineTo(x, y + 6 * Math.sin(x * 0.01 + y)); k.stroke(); }
      } });
      for (let x = 80; x < W; x += 220 + R() * 240) sandfall(c, x, 110, 236, 4 + R() * 3, 'rgba(255,214,150,.75)');
      // half-buried bones and an old helmet
      for (let x = 160; x < W; x += 420 + R() * 300) { c.fillStyle = '#f2e6cc'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.ellipse(x, 222, 18, 5, -0.2, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(x - 18, 224, 5, 0, 7); c.arc(x + 18, 219, 5, 0, 7); c.fill(); }
    });
  },
  add(c, w, h) { glow(c, 700, 30, 220, '#ffd890', 0.55); glow(c, 700, 30, 60, '#fffbe8', 0.6);
    c.save(); c.globalAlpha = 0.14; c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#fff2c8'], [1, 'rgba(255,242,200,0)']]);
    for (const x of [640, 820]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 50, 0); c.lineTo(x - 70, h); c.lineTo(x - 160, h); c.closePath(); c.fill(); } c.restore();
    c.fillStyle = linear(c, 0, 170, 0, 232, [[0, 'rgba(255,210,150,0)'], [1, 'rgba(255,210,150,.22)']]); c.fillRect(0, 170, w, 62); },
  fg(c, W, h) { const R = rng(1104); rep(c, () => { for (let x = 0; x < W; x += 300 + R() * 300) { c.fillStyle = '#3a2410'; c.strokeStyle = '#3a2410'; c.lineWidth = 3; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(x + k * 4, h); c.lineTo(x + k * 9 - 20, h - 30 - R() * 26); c.stroke(); } } }); },
  ground(c, w, h, sc) { sandGround(c, w, h, 232, '#e8b470', '#9a6430', '#fff0b8', [0.6, -0.8], sc, 1105, 'rgba(140,80,30,.45)'); stones(c, w, 238, 260, sc, '#c08850', 1106, 14); },
};

// ------------------------------------------------------------------ 2. BURIED RUINS (torch-lit sandstone, shafts of daylight)
export const ruins = {
  groundY: 232, rim: '#ffc070', light: [-0.5, -0.85], tint: '#fff4e6',
  post: { expo: 1.25, tint: [1.0, 0.82, 0.62], tintAmt: 0.16, vig: 0.5, focus: [0.6, 0.5], bloom: 1.1, sat: 1.0, lift: 0 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#1c100a'], [1, '#3a2214']]); c.fillRect(0, 0, w, h); },
  far(c, W, h) { const R = rng(1201); rep(c, () => { // back wall blocks
    for (let y = 0; y < 236; y += 34) for (let x = (y / 34 % 2) * 40; x < W; x += 80) { c.fillStyle = `rgb(${70 + R() * 18},${44 + R() * 10},${26 + R() * 8})`; c.fillRect(x + 2, y + 2, 76, 30); } }); },
  mid(c, W, h) {
    const R = rng(1202);
    rep(c, () => {
      for (let x = 60; x < W; x += 300 + R() * 160) {
        // pillar
        inkShape(c, P([['M', x - 26, 236], ['L', x - 22, 40], ['L', x + 22, 40], ['L', x + 26, 236], ['Z']]), { fill: linear(c, x - 26, 0, x + 26, 0, [[0, '#6a4426'], [0.6, '#b88450'], [1, '#6a4426']]), rim: '#ffc070', light: [-0.5, -0.85], rimW: 3, ink: INK, inkW: 2.5, innerW: 1,
          detail: (k) => { k.strokeStyle = 'rgba(40,20,10,.5)'; k.lineWidth = 2; for (let y = 70; y < 236; y += 40) { k.beginPath(); k.moveTo(x - 24, y); k.lineTo(x + 24, y); k.stroke(); } } });
        inkShape(c, P([['M', x - 36, 40], ['L', x + 36, 40], ['L', x + 30, 24], ['L', x - 30, 24], ['Z']]), { fill: '#8a5a32', ink: INK, inkW: 2.5 });
        // carved panel between pillars: simple sun / eye / wave glyphs
        const px = x + 120; inkShape(c, P([['M', px - 50, 80], ['L', px + 50, 80], ['L', px + 50, 170], ['L', px - 50, 170], ['Z']]), { fill: '#7a5030', ink: INK, inkW: 2, detail: (k) => {
          k.strokeStyle = '#3a2010'; k.lineWidth = 3; k.beginPath(); k.arc(px - 22, 108, 12, 0, 7); k.stroke(); for (let a = 0; a < 6.2; a += 0.8) { k.beginPath(); k.moveTo(px - 22 + Math.cos(a) * 16, 108 + Math.sin(a) * 16); k.lineTo(px - 22 + Math.cos(a) * 22, 108 + Math.sin(a) * 22); k.stroke(); }
          k.beginPath(); k.ellipse(px + 22, 108, 14, 8, 0, 0, 7); k.stroke(); k.beginPath(); k.arc(px + 22, 108, 3, 0, 7); k.stroke();
          k.beginPath(); k.moveTo(px - 40, 150); for (let i = 0; i <= 8; i++) k.lineTo(px - 40 + i * 10, 150 + (i % 2 ? -8 : 0)); k.stroke(); } });
        // wall torch
        c.fillStyle = '#3a2412'; c.fillRect(x + 220, 120, 6, 30); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(x + 220, 120, 6, 30);
        c.fillStyle = '#ffb040'; c.beginPath(); c.moveTo(x + 216, 120); c.quadraticCurveTo(x + 223, 92, x + 230, 120); c.fill();
      }
      for (let x = 200; x < W; x += 380 + R() * 200) sandfall(c, x, 0, 236, 3, 'rgba(255,200,130,.6)');
    });
  },
  midAdd(c, W, h) { const R = rng(1202); rep(c, () => { for (let x = 60; x < W; x += 300 + R() * 160) { glow(c, x + 223, 110, 70, '#ff9a30', 0.75); glow(c, x + 223, 112, 18, '#fff0b0', 0.8); } }); },
  add(c, w, h) { c.save(); c.globalAlpha = 0.16; c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#ffe8b8'], [1, 'rgba(255,232,184,0)']]);
    for (const x of [300, 700]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 30, 0); c.lineTo(x + 120, h); c.lineTo(x + 50, h); c.closePath(); c.fill(); } c.restore();
    c.fillStyle = linear(c, 0, 180, 0, 236, [[0, 'rgba(255,170,90,0)'], [1, 'rgba(255,170,90,.18)']]); c.fillRect(0, 180, w, 56); },
  fg(c, W, h) { const R = rng(1204); rep(c, () => { for (let x = 0; x < W; x += 340 + R() * 300) { c.fillStyle = '#120804'; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 10, 30 + R() * 30, x - 4, 70 + R() * 30); c.lineTo(x + 6, 0); c.fill(); } }); },
  ground(c, w, h, sc) { sandGround(c, w, h, 232, '#a87040', '#4a2a14', '#ffc070', [-0.5, -0.85], sc, 1205, 'rgba(60,30,10,.5)');
    c.save(); c.strokeStyle = 'rgba(40,20,8,.6)'; c.lineWidth = 2; const off = sc % 70; for (let x = -off; x < w; x += 70) { c.beginPath(); c.moveTo(x, 236); c.lineTo(x - 8, 252); c.stroke(); } c.restore(); },
};

// ------------------------------------------------------------------ 3. GLASS CAVE (lightning-fused sea-green glass, cold glow)
export const glass = {
  groundY: 232, rim: '#a8fff0', light: [0.3, -0.95], tint: '#effffb',
  post: { expo: 1.2, tint: [0.82, 1.0, 0.98], tintAmt: 0.16, vig: 0.5, focus: [0.58, 0.5], bloom: 1.25, sat: 1.05, lift: 0 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#04161a'], [0.6, '#0a2a30'], [1, '#0e343a']]); c.fillRect(0, 0, w, h); },
  far(c, W, h) { const R = rng(1301); rep(c, () => { c.fillStyle = '#0c2a2e'; c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= W; x += 50) c.lineTo(x, 50 + R() * 40); c.lineTo(W, 0); c.fill(); c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= W; x += 70) c.lineTo(x, 170 + R() * 30); c.lineTo(W, h); c.fill();
    c.strokeStyle = 'rgba(120,255,230,.25)'; c.lineWidth = 2; for (let i = 0; i < 14; i++) { let x = R() * W, y = 20; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (R() - .5) * 40; y += 25; c.lineTo(x, y); } c.stroke(); } }); },
  mid(c, W, h) {
    const R = rng(1302);
    rep(c, () => {
      c.fillStyle = '#071c20'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= W; x += 36) c.lineTo(x, 22 + R() * 22); c.lineTo(W, 0); c.fill(); c.stroke();
      for (let x = 40; x < W; x += 150 + R() * 170) glassBlob(c, x, 236, 50 + R() * 80, R);
      for (let x = 110; x < W; x += 210 + R() * 220) drip(c, x, 26, 30 + R() * 50, R);
    });
  },
  midAdd(c, W, h) { const R = rng(1302); rep(c, () => { R(); R(); R(); for (let x = 40; x < W; x += 150 + R() * 170) { const hh = 50 + R() * 80; glow(c, x, 236 - hh * .45, hh, '#3affd0', 0.45); R(); R(); R(); } }); },
  add(c, w, h) { c.fillStyle = linear(c, 0, 120, 0, 232, [[0, 'rgba(60,255,210,0)'], [0.6, 'rgba(60,255,210,0.12)'], [1, 'rgba(60,255,210,0)']]); c.fillRect(0, 120, w, 112); },
  fg(c, W, h) { const R = rng(1304); rep(c, () => { for (let x = 0; x < W; x += 300 + R() * 300) { c.fillStyle = '#02090a'; c.beginPath(); c.moveTo(x - 40, h); c.quadraticCurveTo(x, h - 60 - R() * 30, x + 40, h); c.fill(); } }); },
  ground(c, w, h, sc) {
    inkShape(c, P([['M', 0, 232], ['L', w, 232], ['L', w, h], ['L', 0, h], ['Z']]), { fill: linear(c, 0, 232, 0, h, [[0, '#2a5a58'], [1, '#0a1e20']]), rim: '#a8fff0', light: [0.3, -0.95], rimW: 2, ink: INK, inkW: 3, innerW: 1 });
    stones(c, w, 238, 260, sc, '#4ac8b0', 1305, 24);
  },
};
function glassBlob(c, x, base, hh, R) {
  const wd = hh * 0.45;
  const p = P([['M', x - wd, base], ['C', x - wd * 1.1, base - hh * 0.5, x - wd * 0.5, base - hh, x, base - hh], ['C', x + wd * 0.6, base - hh * 0.95, x + wd * 1.1, base - hh * 0.4, x + wd, base], ['Z']]);
  inkShape(c, p, { fill: linear(c, x - wd, 0, x + wd, 0, [[0, 'rgba(20,120,110,.85)'], [0.45, 'rgba(120,255,225,.85)'], [1, 'rgba(20,100,95,.85)']]), ink: '#021012', inkW: 2.5, detail: (k) => {
    k.fillStyle = 'rgba(255,255,255,.45)'; k.beginPath(); k.ellipse(x - wd * 0.35, base - hh * 0.6, wd * 0.12, hh * 0.22, 0.2, 0, 7); k.fill();
    k.strokeStyle = 'rgba(220,255,250,.5)'; k.lineWidth = 1.5; k.beginPath(); k.moveTo(x, base - hh * 0.9); k.lineTo(x + wd * 0.2, base - hh * 0.5); k.lineTo(x - wd * 0.1, base - hh * 0.2); k.stroke(); } });
}
function drip(c, x, top, len, R) {
  const p = P([['M', x - 10, top - 10], ['L', x + 10, top - 10], ['C', x + 8, top + len * 0.6, x + 4, top + len, x, top + len], ['C', x - 4, top + len, x - 8, top + len * 0.6, x - 10, top - 10], ['Z']]);
  inkShape(c, p, { fill: 'rgba(90,230,200,.8)', ink: '#021012', inkW: 2 });
}

// ------------------------------------------------------------------ 4. OASIS AT THE SURFACE (sunset gold + turquoise water)
export const oasis = {
  groundY: 234, rim: '#ffd88a', light: [0.75, -0.65], tint: '#fffaf0',
  post: { expo: 1.02, tint: [1.0, 0.92, 0.86], tintAmt: 0.12, vig: 0.36, focus: [0.62, 0.5], bloom: 1.0, sat: 1.05, lift: 0 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, 210, [[0, '#4a3a8a'], [0.45, '#d86a88'], [0.8, '#ffb070'], [1, '#ffd890']]); c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff0c0'; c.beginPath(); c.arc(760, 190, 46, 0, 7); c.fill(); },
  far(c, W, h) { rep(c, () => { c.fillStyle = '#a0608a'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= W; x += 40) c.lineTo(x, 196 + 12 * Math.sin(x * 0.007)); c.lineTo(W, h); c.fill(); }); },
  mid(c, W, h) {
    const R = rng(1402);
    rep(c, () => {
      for (let x = 40; x < W; x += 260 + R() * 220) {
        // turquoise pool
        const pw = 90 + R() * 60; c.fillStyle = linear(c, 0, 222, 0, 238, [[0, '#4ad8d0'], [1, '#1a8a98']]); c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x + 80, 230, pw, 9, 0, 0, 7); c.fill(); c.stroke();
        c.strokeStyle = 'rgba(255,240,200,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 40, 228); c.lineTo(x + 70, 228); c.moveTo(x + 95, 232); c.lineTo(x + 130, 232); c.stroke();
        palm(c, x, 236, 120 + R() * 60, R() < 0.5 ? -1 : 1);
      }
    });
  },
  add(c, w, h) { glow(c, 760, 190, 280, '#ff9a50', 0.6); glow(c, 760, 190, 80, '#fff4d0', 0.6);
    c.fillStyle = linear(c, 0, 0, w, 0, [[0, 'rgba(255,170,110,0)'], [1, 'rgba(255,170,110,.18)']]); c.fillRect(0, 0, w, h); },
  fg(c, W, h) { const R = rng(1404); rep(c, () => { for (let x = 0; x < W; x += 40 + R() * 50) { c.fillStyle = '#2a1a10'; c.beginPath(); c.ellipse(x, h + 2, 5, 16 + R() * 12, (R() - .5) * .6, 0, 7); c.fill(); } }); },
  ground(c, w, h, sc) { sandGround(c, w, h, 234, '#f0b878', '#a06438', '#ffd88a', [0.75, -0.65], sc, 1405, 'rgba(150,80,40,.4)'); },
};
function palm(c, x, base, hh, d) {
  c.save(); c.strokeStyle = INK; c.lineWidth = 2.5;
  const top = [x + d * hh * 0.25, base - hh];
  const trunk = P([['M', x - 6, base], ['Q', x + d * hh * 0.05, base - hh * 0.5, top[0] - 3, top[1]], ['L', top[0] + 3, top[1]], ['Q', x + d * hh * 0.08 + 8, base - hh * 0.5, x + 6, base], ['Z']]);
  inkShape(c, trunk, { fill: '#5a3a26', ink: INK, inkW: 2.5 });
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.55, l = hh * 0.45;
    const f = P([['M', top[0], top[1]], ['Q', top[0] + Math.cos(a) * l * 0.6, top[1] + Math.sin(a) * l * 0.6 - 18, top[0] + Math.cos(a) * l, top[1] + Math.sin(a) * l + 22], ['Q', top[0] + Math.cos(a) * l * 0.5, top[1] + Math.sin(a) * l * 0.5 - 2, top[0], top[1] + 4], ['Z']]);
    inkShape(c, f, { fill: '#2a5a3a', ink: INK, inkW: 2 }); }
  c.restore();
}

export const ENVS = { funnel, ruins, glass, oasis };
