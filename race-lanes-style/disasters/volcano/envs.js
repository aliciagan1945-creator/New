// Five painted worlds for the volcano escape: black slopes → burning forest → lava-lake stepping stones → lava tube → dawn helipad.
// Layers: sky (static), far / mid (strips, parallax 0.15 / 0.5), midAdd (additive strip), add (static additive light),
// fg (strip, 1.4), ground(c,w,h,scroll) each frame.  All worlds share groundY so the cross-dissolve never jumps.
import { P, inkShape, linear, glow, rng } from '../paint.js';
export const WS = 2400;
const INK = '#050302', GY = 236;
const rep = (c, fn) => { for (const dx of [-WS, 0, WS]) { c.save(); c.translate(dx, 0); fn(); c.restore(); } };
const wrapX = (x0, sc, w, pad = 30) => { const x = ((x0 - sc) % WS + WS) % WS; return x > w + pad ? null : x; };

// ---------------------------------------------------------------- shared painters
function crackLines(c, x0, y0, x1, y1, R, col, wd, n = 14) { // glowing fissure network inside a band
  c.save(); c.strokeStyle = col; c.lineWidth = wd; c.lineCap = 'round'; c.lineJoin = 'round';
  for (let i = 0; i < n; i++) { let x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0); c.beginPath(); c.moveTo(x, y);
    for (let k = 0; k < 4; k++) { x += (R() - 0.3) * 40; y += (R() - 0.5) * 14; c.lineTo(x, Math.max(y0, Math.min(y1, y))); } c.stroke(); }
  c.restore();
}
function boulder(c, x, base, r, fill, rim, light, R) {
  const pts = []; for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI, rr = r * (0.75 + R() * 0.35); pts.push([x + Math.cos(a) * rr * 1.25, base + Math.sin(a) * rr]); }
  const cmd = [['M', pts[0][0], base]]; pts.forEach((p) => cmd.push(['L', p[0], p[1]])); cmd.push(['L', pts[8][0], base], ['Z']);
  inkShape(c, P(cmd), { fill, rim, light, rimW: 3, ink: INK, inkW: 2.5, innerW: 1 });
}
function ash(c, W, h, R, n = 160, col = 'rgba(200,190,180,.55)') { c.save(); c.fillStyle = col; for (let i = 0; i < n; i++) { const x = R() * W, y = R() * h, r = 0.8 + R() * 1.8; c.beginPath(); c.ellipse(x, y, r * 1.6, r, 0.4, 0, 7); c.fill(); } c.restore(); }
function embersStrip(c, W, h, R, n = 70) { for (let i = 0; i < n; i++) { const x = R() * W, y = R() * h; glow(c, x, y, 3 + R() * 4, R() > 0.5 ? '#ff9a3a' : '#ffd070', 0.9); } }
function volcanoCone(c, cx, base, wd, ht, col, lavaCol, R) { // silhouette cone with a glowing crater and lava rivers
  const p = P([['M', cx - wd, base], ['C', cx - wd * 0.55, base - ht * 0.35, cx - wd * 0.22, base - ht * 0.9, cx - wd * 0.12, base - ht], ['L', cx + wd * 0.1, base - ht], ['C', cx + wd * 0.22, base - ht * 0.88, cx + wd * 0.6, base - ht * 0.3, cx + wd, base], ['Z']]);
  c.fillStyle = col; c.fill(p);
  c.save(); c.clip(p); c.strokeStyle = lavaCol; c.lineCap = 'round';
  for (let k = 0; k < 5; k++) { let x = cx - wd * 0.08 + R() * wd * 0.16, y = base - ht + 4; c.lineWidth = 3 + R() * 3; c.beginPath(); c.moveTo(x, y); while (y < base) { x += (R() - 0.5) * 26 + (k - 2) * 5; y += 16 + R() * 10; c.lineTo(x, y); } c.stroke(); }
  c.restore();
}
function smokeColumn(c, x, y, ht, R, col = 'rgba(40,30,32,.85)') { c.save(); c.fillStyle = col; for (let i = 0; i < 14; i++) { const u = i / 13, r = 18 + u * 60; c.beginPath(); c.arc(x + Math.sin(u * 5) * 20 + u * 60, y - u * ht, r, 0, 7); c.fill(); } c.restore(); }
function rockGround(c, w, h, sc, top, bot, rim, light, seed, crack = '#ff6a1a') {
  inkShape(c, P([['M', 0, GY], ['L', w, GY], ['L', w, h], ['L', 0, h], ['Z']]), { fill: linear(c, 0, GY, 0, h, [[0, top], [1, bot]]), rim, light, rimW: 2, ink: INK, inkW: 3, innerW: 1 });
  const R = rng(seed); c.save(); c.lineCap = 'round';
  for (let i = 0; i < 16; i++) { const x = wrapX(R() * WS, sc, w, 80), y = GY + 6 + R() * (h - GY - 10), L = 30 + R() * 60; if (x == null) { R(); R(); continue; }
    c.strokeStyle = crack; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + L * 0.4, y + 3 * (R() - 0.5)); c.lineTo(x + L, y + 4 * (R() - 0.5)); c.stroke(); }
  for (let i = 0; i < 18; i++) { const x = wrapX(R() * WS, sc, w), y = GY + 4 + R() * 8; if (x == null) continue; c.fillStyle = '#0e0807'; c.beginPath(); c.ellipse(x, y, 4 + R() * 7, 2.5 + R() * 2, 0, 0, 7); c.fill(); }
  c.restore();
}

// ---------------------------------------------------------------- 1. BLACK SLOPES (the cone erupting behind, fissures glowing)
export const slopes = {
  groundY: GY, rim: '#ff8a4a', light: [-0.55, -0.83], tint: '#fff2ea',
  post: { expo: 1.16, tint: [1.0, 0.82, 0.74], tintAmt: 0.18, vig: 0.55, focus: [0.6, 0.45], bloom: 0.75, sat: 0.95, lift: 0.01 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#12060a'], [0.45, '#3a0e10'], [0.8, '#7a2414'], [1, '#2a0c08']]); c.fillRect(0, 0, w, h);
    const R = rng(3100); c.fillStyle = 'rgba(30,14,16,.8)'; for (let i = 0; i < 9; i++) { const x = R() * w, y = 20 + R() * 90; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + k * 34, y + Math.sin(k) * 6, 46, 16, 0, 0, 7); c.fill(); } } },
  far(c, W, h) { const R = rng(3101); rep(c, () => { for (const cx of [520, 1700]) { smokeColumn(c, cx, 70, 90, R, 'rgba(26,14,16,.92)'); volcanoCone(c, cx, 214, 330, 170, '#1c0c0c', '#ff6a1a', R); } }); },
  mid(c, W, h) { const R = rng(3102); rep(c, () => {
    c.fillStyle = '#140808'; c.fill(P([['M', 0, 236], ['C', 300, 170, 600, 200, 900, 180], ['C', 1300, 150, 1700, 210, 2000, 176], ['C', 2200, 160, 2300, 190, 2400, 200], ['L', 2400, 236], ['Z']]));
    for (let x = 60; x < W; x += 150 + R() * 200) boulder(c, x, 238, 20 + R() * 26, linear(c, 0, 190, 0, 238, [[0, '#2e1814'], [1, '#120806']]), '#ff8a4a', [-0.55, -0.83], R);
    for (let x = 30; x < W; x += 260 + R() * 220) { c.strokeStyle = '#120808'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 236); c.lineTo(x - 6, 200); c.moveTo(x - 4, 214); c.lineTo(x - 18, 196); c.moveTo(x - 5, 208); c.lineTo(x + 10, 192); c.stroke(); }
  }); },
  midAdd(c, W, h) { const R = rng(3103); rep(c, () => { crackLines(c, 0, 196, W, 232, R, 'rgba(255,110,30,.9)', 2.5, 24); for (let i = 0; i < 14; i++) glow(c, R() * W, 205 + R() * 25, 30, '#ff5a10', 0.5); }); },
  add(c, w, h) { glow(c, 560, 150, 260, '#ff5a1a', 0.35); c.fillStyle = linear(c, 0, 160, 0, 236, [[0, 'rgba(255,90,30,0)'], [1, 'rgba(255,90,30,.18)']]); c.fillRect(0, 160, w, 76); },
  fg(c, W, h) { const R = rng(3104); rep(c, () => { for (let x = 0; x < W; x += 420 + R() * 300) boulder(c, x, h + 20, 50 + R() * 30, '#050202', null, [0, -1], R); ash(c, W, h, R, 140); }); },
  ground(c, w, h, sc) { rockGround(c, w, h, sc, '#2a1612', '#0c0604', '#ff8a4a', [-0.55, -0.83], 3105); },
};

// ---------------------------------------------------------------- 2. BURNING FOREST (charred trunks, trees alight, ash snow)
function charTree(c, x, base, ht, R, burning) {
  const wd = 9 + R() * 6;
  inkShape(c, P([['M', x - wd, base], ['L', x - wd * 0.5, base - ht], ['L', x + wd * 0.5, base - ht], ['L', x + wd, base], ['Z']]), { fill: '#120a08', rim: burning ? '#ff9a4a' : '#7a4a3a', light: [-0.6, -0.8], rimW: 3, ink: INK, inkW: 2.5, innerW: 1 });
  c.strokeStyle = '#120a08'; c.lineWidth = 4; c.lineCap = 'round';
  for (let k = 0; k < 4; k++) { const y = base - ht * (0.45 + k * 0.14), s = k % 2 ? 1 : -1, L = 26 + R() * 30; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * L, y - L * 0.6); c.lineTo(x + s * L * 1.2, y - L * 0.9); c.stroke(); }
  if (burning) { for (let k = 0; k < 5; k++) { const fx = x + (R() - 0.5) * 50, fy = base - ht * (0.55 + R() * 0.45), s = 0.7 + R() * 0.6;
    inkShape(c, P([['M', fx - 12 * s, fy], ['C', fx - 14 * s, fy - 20 * s, fx - 2 * s, fy - 22 * s, fx, fy - 40 * s], ['C', fx + 4 * s, fy - 22 * s, fx + 14 * s, fy - 20 * s, fx + 12 * s, fy], ['Z']]), { fill: linear(c, 0, fy - 40 * s, 0, fy, [[0, '#ffe27a'], [1, '#ff5a10']]), ink: '#3a0c02', inkW: 2, innerW: 0 }); } }
}
export const ashforest = {
  groundY: GY, rim: '#ffa060', light: [0.5, -0.86], tint: '#fff3ea',
  post: { expo: 1.2, tint: [1.0, 0.78, 0.6], tintAmt: 0.2, vig: 0.55, focus: [0.6, 0.45], bloom: 0.72, sat: 0.95, lift: 0.02 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#2a0e08'], [0.5, '#8a3412'], [0.85, '#d86a1e'], [1, '#5a2410']]); c.fillRect(0, 0, w, h); glow(c, 720, 200, 300, '#ffb050', 0.5); },
  far(c, W, h) { const R = rng(3201); rep(c, () => {
    for (let x = 0; x < W; x += 18 + R() * 46) { const ht = 50 + R() * 90, base = 200 + R() * 20, col = R() > 0.5 ? '#2a0e06' : '#3a1408'; c.fillStyle = col; c.fillRect(x - 2, base - ht, 4, ht);
      c.strokeStyle = col; c.lineWidth = 2; for (let k = 0; k < 3; k++) { const y = base - ht * (0.5 + k * 0.15), s2 = k % 2 ? 1 : -1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s2 * (10 + R() * 12), y - 10 - R() * 8); c.stroke(); } }
    c.fillStyle = '#1e0a06'; c.fill(P([['M', 0, 200], ['C', 400, 180, 700, 214, 1200, 196], ['C', 1700, 178, 2000, 210, 2400, 200], ['L', 2400, 264], ['L', 0, 264], ['Z']]));
    smokeColumn(c, 600, 160, 150, R, 'rgba(60,26,18,.6)'); smokeColumn(c, 1800, 160, 150, R, 'rgba(60,26,18,.6)'); }); },
  mid(c, W, h) { const R = rng(3202); rep(c, () => { for (let x = 40; x < W; x += 130 + R() * 160) charTree(c, x, 238, 150 + R() * 70, R, R() > 0.55); }); },
  midAdd(c, W, h) { const R = rng(3203); rep(c, () => { for (let i = 0; i < 26; i++) glow(c, R() * W, 60 + R() * 150, 30 + R() * 30, '#ff7a20', 0.4); embersStrip(c, W, h, R, 50); }); },
  add(c, w, h) { c.fillStyle = linear(c, 0, 140, 0, 236, [[0, 'rgba(255,140,60,0)'], [1, 'rgba(255,140,60,.2)']]); c.fillRect(0, 140, w, 96); },
  fg(c, W, h) { const R = rng(3204); rep(c, () => { for (let x = 100; x < W; x += 500 + R() * 400) { c.fillStyle = '#030101'; c.fillRect(x, 0, 30 + R() * 16, h); } ash(c, W, h, R, 220, 'rgba(230,220,210,.6)'); }); },
  ground(c, w, h, sc) { rockGround(c, w, h, sc, '#4a3a34', '#1a120e', '#ffa060', [0.5, -0.86], 3205, '#ff8a2a'); },
};

// ---------------------------------------------------------------- 3. LAVA LAKE (stepping stones over molten rock; the ground IS the hazard)
export const lavalake = {
  groundY: GY, rim: '#ffb060', light: [0.3, -0.95], tint: '#fff4ea',
  post: { expo: 1.12, tint: [1.0, 0.8, 0.7], tintAmt: 0.16, vig: 0.6, focus: [0.6, 0.55], bloom: 0.88, sat: 1.0, lift: 0.0 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#0c0612'], [0.55, '#2a0c1a'], [0.9, '#6a1a14'], [1, '#a03a14']]); c.fillRect(0, 0, w, h); },
  far(c, W, h) { const R = rng(3301); rep(c, () => {
    c.fillStyle = '#160a10'; c.fill(P([['M', 0, 150], ['L', 300, 110], ['L', 520, 140], ['L', 800, 96], ['L', 1100, 136], ['L', 1500, 100], ['L', 1900, 140], ['L', 2400, 120], ['L', 2400, 190], ['L', 0, 190], ['Z']]));
    c.fillStyle = linear(c, 0, 186, 0, 236, [[0, '#ff7a1a'], [1, '#c02a08']]); c.fillRect(0, 186, W, 50);
    for (let x = 0; x < W; x += 90 + R() * 120) { c.fillStyle = '#2a0e08'; c.beginPath(); c.ellipse(x, 196 + R() * 30, 30 + R() * 30, 4, 0, 0, 7); c.fill(); }
    for (const x of [400, 1300, 2000]) smokeColumn(c, x, 180, 120, R, 'rgba(40,20,24,.7)');
  }); },
  mid(c, W, h) { const R = rng(3302); rep(c, () => { for (let x = 100; x < W; x += 280 + R() * 260) { const ht = 60 + R() * 70; inkShape(c, P([['M', x - 26, 238], ['L', x - 16, 238 - ht], ['L', x + 18, 238 - ht - 8], ['L', x + 28, 238], ['Z']]), { fill: '#1a0c0a', rim: '#ffb060', light: [0.3, -0.95], rimW: 3, ink: INK, inkW: 2.5, innerW: 1 }); } }); },
  midAdd(c, W, h) { const R = rng(3303); rep(c, () => { c.fillStyle = 'rgba(255,120,30,.35)'; c.fillRect(0, 186, W, 50); for (let i = 0; i < 30; i++) glow(c, R() * W, 190 + R() * 40, 40, '#ffb040', 0.45); embersStrip(c, W, h, R, 60); }); },
  add(c, w, h) { c.fillStyle = linear(c, 0, 120, 0, 264, [[0, 'rgba(255,120,40,0)'], [1, 'rgba(255,120,40,.35)']]); c.fillRect(0, 120, w, 144); },
  fg(c, W, h) { const R = rng(3304); rep(c, () => { for (let i = 0; i < 40; i++) { const x = R() * W, y = h - 10 - R() * 30; c.fillStyle = 'rgba(255,200,120,.5)'; c.beginPath(); c.arc(x, y, 2 + R() * 3, 0, 7); c.fill(); } }); },
  ground(c, w, h, sc) {
    // molten surface with slow-moving crust
    c.fillStyle = linear(c, 0, GY - 6, 0, h, [[0, '#ffcc4a'], [0.3, '#ff6a10'], [1, '#8a1a04']]); c.fillRect(0, GY - 6, w, h - GY + 6);
    const R = rng(3305); for (let i = 0; i < 30; i++) { const x = wrapX(R() * WS, sc * 0.8, w, 60), y = GY + 4 + R() * 24; if (x == null) { R(); continue; } c.fillStyle = 'rgba(70,16,4,.7)'; c.beginPath(); c.ellipse(x, y, 20 + R() * 30, 3 + R() * 3, 0, 0, 7); c.fill(); }
    // stepping stones, spaced so the gaps scroll past under the runners
    for (let k = 0; k < 40; k++) { const x0 = k * 120 + (k % 3) * 14, x = ((x0 - sc) % 4800 + 4800) % 4800; if (x > w + 60) continue; const wd = 86 + (k * 37 % 20);
      inkShape(c, P([['M', x - wd / 2, GY + 3], ['C', x - wd / 2, GY - 8, x + wd / 2, GY - 10, x + wd / 2, GY + 2], ['C', x + wd / 2 - 4, GY + 16, x - wd / 2 + 4, GY + 18, x - wd / 2, GY + 3], ['Z']]), { fill: linear(c, 0, GY - 10, 0, GY + 18, [[0, '#3a2620'], [1, '#120806']]), rim: '#ffb060', light: [0.3, -0.95], rimW: 2.5, ink: INK, inkW: 2.5, innerW: 1 }); }
  },
};

// ---------------------------------------------------------------- 4. LAVA TUBE (cave arches, a magma stream behind, moonlit skylights)
export const lavatube = {
  groundY: GY, rim: '#9ab8ff', light: [0.2, -0.98], tint: '#f0f4ff',
  post: { expo: 1.25, tint: [0.92, 0.86, 1.0], tintAmt: 0.14, vig: 0.62, focus: [0.6, 0.5], bloom: 0.78, sat: 0.95, lift: 0.01 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#06040a'], [0.6, '#140c16'], [1, '#1e0e10']]); c.fillRect(0, 0, w, h); },
  far(c, W, h) { const R = rng(3401); rep(c, () => {
    c.fillStyle = linear(c, 0, 170, 0, 214, [[0, '#ff9a2a'], [1, '#b0300a']]); c.fill(P([['M', 0, 186], ['C', 600, 176, 1200, 196, 1800, 180], ['C', 2100, 174, 2300, 186, 2400, 184], ['L', 2400, 214], ['L', 0, 214], ['Z']]));
    c.fillStyle = '#100810'; for (let x = 0; x < W; x += 50 + R() * 50) { c.beginPath(); c.ellipse(x, 214, 30 + R() * 30, 14, 0, Math.PI, 0); c.fill(); }
  }); },
  mid(c, W, h) { const R = rng(3402); rep(c, () => {
    for (let x = 0; x < W; x += 400) { // arch ribs of the tube
      inkShape(c, P([['M', x, 0], ['L', x + 400, 0], ['L', x + 400, 30], ['C', x + 300, 70 + R() * 20, x + 100, 70 + R() * 20, x, 30], ['Z']]), { fill: '#1a1218', rim: '#9ab8ff', light: [0.2, 0.98], rimW: 3, ink: INK, inkW: 3, innerW: 1 });
      for (let k = 0; k < 6; k++) { const sx = x + 30 + R() * 340, L = 18 + R() * 36, y0 = 48 + R() * 16; c.fillStyle = '#1a1218'; c.beginPath(); c.moveTo(sx - 7, y0 - 10); c.lineTo(sx + 7, y0 - 10); c.lineTo(sx, y0 + L); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
      inkShape(c, P([['M', x + 20, 238], ['C', x + 30, 150, x + 60, 110, x + 70, 90], ['L', x + 96, 90], ['C', x + 100, 140, x + 110, 200, x + 120, 238], ['Z']]), { fill: '#160e14', rim: '#ff8a3a', light: [0.4, 0.9], rimW: 3, ink: INK, inkW: 2.5, innerW: 1 });
    }
  }); },
  midAdd(c, W, h) { const R = rng(3403); rep(c, () => { for (let i = 0; i < 18; i++) glow(c, R() * W, 196, 50, '#ff6a14', 0.45); for (const x of [260, 1260, 1960]) { c.save(); c.globalAlpha = 0.16; c.fillStyle = '#bcd0ff'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 60, 0); c.lineTo(x + 20, 236); c.lineTo(x - 70, 236); c.fill(); c.restore(); glow(c, x + 20, 20, 50, '#cfe0ff', 0.6); } }); },
  add(c, w, h) { c.fillStyle = linear(c, 0, 170, 0, 236, [[0, 'rgba(255,110,30,0)'], [1, 'rgba(255,110,30,.16)']]); c.fillRect(0, 170, w, 66); },
  fg(c, W, h) { const R = rng(3404); rep(c, () => { for (let x = 200; x < W; x += 600 + R() * 300) { c.fillStyle = '#020103'; c.beginPath(); c.moveTo(x - 50, 0); c.lineTo(x + 70, 0); c.lineTo(x + 20, 70 + R() * 40); c.fill(); } }); },
  ground(c, w, h, sc) { rockGround(c, w, h, sc, '#2a2228', '#0a0608', '#9ab8ff', [0.2, -0.98], 3405, '#ff7a2a'); },
};

// ---------------------------------------------------------------- 5. DAWN HELIPAD (cliff over the sea, the volcano smoking far behind; calm)
export const helipad = {
  groundY: GY, rim: '#ffd890', light: [0.75, -0.66], tint: '#fffaf0',
  post: { expo: 1.07, tint: [1.0, 0.92, 0.82], tintAmt: 0.12, vig: 0.45, focus: [0.65, 0.4], bloom: 0.65, sat: 1.05, lift: 0.02 },
  sky(c, w, h) { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#2a3a6a'], [0.45, '#e07a5a'], [0.75, '#ffc27a'], [1, '#ffe0a0']]); c.fillRect(0, 0, w, h); glow(c, 760, 170, 200, '#fff0c0', 0.9); c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(760, 172, 26, 0, 7); c.fill(); },
  far(c, W, h) { const R = rng(3501); rep(c, () => {
    c.fillStyle = linear(c, 0, 170, 0, 236, [[0, '#4a6a9a'], [1, '#22385a']]); c.fillRect(0, 176, W, 60);
    for (let i = 0; i < 40; i++) { c.strokeStyle = 'rgba(255,230,180,.5)'; c.lineWidth = 1.5; const x = R() * W, y = 182 + R() * 40; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20 + R() * 30, y); c.stroke(); }
    for (const x of [300, 1500]) { smokeColumn(c, x + 20, 140, 100, R, 'rgba(80,60,70,.5)'); c.fillStyle = '#5a4a5a'; c.fill(P([['M', x - 120, 178], ['L', x - 10, 120], ['L', x + 20, 120], ['L', x + 130, 178], ['Z']])); glow(c, x + 5, 122, 10, '#ff7a3a', 0.8); }
  }); },
  mid(c, W, h) { const R = rng(3502); rep(c, () => { for (let x = 0; x < W; x += 300 + R() * 300) { c.fillStyle = '#3a4a3a'; c.beginPath(); c.ellipse(x, 236, 70 + R() * 60, 26, 0, Math.PI, 0); c.fill(); }
    for (let x = 80; x < W; x += 600) { c.strokeStyle = '#2a2a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 236); c.lineTo(x, 170); c.stroke(); c.fillStyle = '#ff6a3a'; c.fill(P([['M', x, 170], ['L', x + 26, 176], ['L', x, 184], ['Z']])); } }); },
  add(c, w, h) { glow(c, 760, 170, 340, '#ffd890', 0.35); },
  fg(c, W, h) { const R = rng(3504); rep(c, () => { for (let x = 0; x < W; x += 700 + R() * 300) { c.fillStyle = '#0e1410'; for (let k = -3; k <= 3; k++) { c.beginPath(); c.ellipse(x + k * 8, h, 5, 40 + R() * 20, k * 0.15, 0, 7); c.fill(); } } }); },
  ground(c, w, h, sc) {
    inkShape(c, P([['M', 0, GY], ['L', w, GY], ['L', w, h], ['L', 0, h], ['Z']]), { fill: linear(c, 0, GY, 0, h, [[0, '#8a8a86'], [1, '#4a4a48']]), rim: '#ffd890', light: [0.75, -0.66], rimW: 2, ink: INK, inkW: 3, innerW: 1 });
    c.save(); c.fillStyle = 'rgba(255,214,90,.9)'; for (let k = 0; k < 30; k++) { const x = ((k * 90 - sc) % 2700 + 2700) % 2700; if (x > w + 40) continue; c.fillRect(x, GY + 8, 46, 5); } c.restore();
  },
};

export const ENVS = { slopes, ashforest, lavalake, lavatube, helipad };
