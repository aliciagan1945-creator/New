// TSUNAMI chaser: a towering curling wave (deep teal body, glassy lit face, foam crest that barrels forward, spray, a sheet of water racing
// ahead), carrying beach junk (a boat, a beach ball, a surfboard, an umbrella). Keys on `ogre`: x (front edge), expr 'angry' (towering) |
// 'happy' (gentle rolling swell) | 'sleep' (calm flood water); surge (lunges and spits foam), burst (spray explodes off the crest), pull (undertow).
import { P, inkShape, linear, glow, rng } from '../paint.js';
const INK = '#03070c';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (u) => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);

// ---------------------------------------------------------------- junk carried by the water
function boat(c, s) { c.save(); c.scale(s, s); inkShape(c, P([['M', -30, -6], ['L', 30, -6], ['L', 22, 8], ['L', -24, 8], ['Z']]), { fill: '#f4f0e8', ink: INK, inkW: 2, detail: (k) => { k.fillStyle = '#e84a3a'; k.fillRect(-30, -2, 60, 4); } });
  c.fillStyle = '#4a8ad8'; c.strokeStyle = INK; c.lineWidth = 2; c.fillRect(-8, -18, 18, 12); c.strokeRect(-8, -18, 18, 12); c.restore(); }
function ball(c, s) { c.save(); c.scale(s, s); const cols = ['#ff4a4a', '#fff', '#4ab0ff', '#fff', '#ffd04a', '#fff']; for (let k = 0; k < 6; k++) { c.fillStyle = cols[k]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 9, k * 1.047, (k + 1) * 1.047); c.fill(); } c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.stroke(); c.restore(); }
function surfboard(c, s) { c.save(); c.scale(s, s); c.fillStyle = '#ffd04a'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 26, 6, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#ff5a4a'; c.fillRect(-26, -1.5, 52, 3); c.restore(); }
function umbrella(c, s) { c.save(); c.scale(s, s); c.strokeStyle = '#eee'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 22); c.stroke(); c.fillStyle = '#ff5a8a'; c.strokeStyle = INK; c.beginPath(); c.moveTo(-18, 0); c.quadraticCurveTo(0, -16, 18, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); }
function chair(c, s) { c.save(); c.scale(s, s); c.strokeStyle = '#ddd'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-12, 8); c.lineTo(8, -8); c.moveTo(-4, 8); c.lineTo(12, -2); c.stroke(); c.fillStyle = '#4ab0ff'; c.fillRect(-10, -4, 20, 6); c.restore(); }
const JUNK = [boat, ball, surfboard, umbrella, chair, ball];

function waveBody(c, f, { x, gy, top, t, seed, lunge = 0, calm = 0 }) {
  const fx = x + lunge, crestX = fx - 60, wob = (k) => Math.sin(t * 2.6 + k) * 5 + Math.sin(t * 4.1 + k * 1.3) * 3;
  const lipX = fx + 50 + wob(3), lipY = top + 70 + wob(4) * 2;
  const cmd = [['M', -60, gy + 8], ['L', -60, top + 30 + wob(0)], ['C', -10, top + 10 + wob(1), crestX - 60, top - 6 + wob(2), crestX, top + wob(2)]];
  cmd.push(['C', crestX + 50, top + 4, lipX + 30, top + 30, lipX, lipY]);       // crest barrels forward
  cmd.push(['C', lipX - 18, lipY + 14, fx - 20, top + 90, fx - 30, top + 110]); // lip tucks under: the barrel
  cmd.push(['C', fx - 10, top + 150, fx + 20, gy - 40, fx + 40, gy + 6]);         // glassy face down to the ground
  cmd.push(['Z']);
  inkShape(c, P(cmd), { fill: linear(c, 0, top - 10, 0, gy, [[0, '#7ae0f0'], [0.25, '#2aa8c8'], [0.6, '#0e6a8e'], [1, '#063a5a']]), rim: '#e8ffff', light: [0.7, -0.7], rimW: 4, ink: INK, inkW: 3.5, innerW: 1.2,
    detail: (k) => { // flowing streak lines rising up the face, translucent highlights, junk tumbling inside
      const R = rng(seed + 3); k.lineCap = 'round';
      for (let n = 0; n < 22; n++) { const u = R(), v = ((R() + t * (0.25 + R() * 0.2)) % 1), px = -40 + u * (fx + 20), py = gy - v * (gy - top - 10);
        k.strokeStyle = `rgba(200,250,255,${0.35 * (1 - v) + 0.1})`; k.lineWidth = 2 + R() * 2; k.beginPath(); k.moveTo(px, py); k.quadraticCurveTo(px + 20, py - 18, px + 46 + v * 20, py - 26); k.stroke(); }
      k.fillStyle = linear(k, crestX - 40, 0, fx + 30, 0, [[0, 'rgba(160,240,255,0)'], [1, 'rgba(160,240,255,.35)']]); k.fillRect(crestX - 40, top, fx - crestX + 90, gy - top);
      for (let n = 0; n < 5; n++) { const R2 = rng(seed * 7 + n), px = 10 + R2() * (fx - 40), py = top + 50 + R2() * (gy - top - 90) + Math.sin(t * 2 + n) * 10;
        k.save(); k.globalAlpha = 0.75; k.translate(px, py); k.rotate(t * (1 + R2() * 2) + n); JUNK[n % JUNK.length](k, 0.9 + R2() * 0.4); k.restore(); }
      k.fillStyle = 'rgba(4,30,50,.35)'; k.beginPath(); k.ellipse(fx - 10, top + 100, 30, 26, 0, 0, 7); k.fill(); // inside the barrel
    } });
  // foam along the crest, curling over the lip
  c.save(); for (let k = 0; k < 26; k++) { const u = k / 25, bx = -40 + (lipX + 40) * u, by = u < 0.75 ? top + 6 + wob(k) * 0.6 - Math.sin(u * 3) * 4 : top + (lipY - top) * ((u - 0.75) / 0.25) ** 1.4 + 4;
    c.fillStyle = k % 3 ? '#ffffff' : '#d8f6ff'; c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.arc(bx + Math.sin(t * 5 + k) * 3, by, 9 + (k % 4) * 3, 0, 7); c.fill(); } c.restore();
  c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-40, top - 4); c.bezierCurveTo(crestX - 60, top - 16, crestX + 50, top - 12, lipX + 10, lipY - 6); c.stroke();
  // spray drifting off the crest
  for (let s = 0; s < 18; s++) { const R = rng(seed * 11 + s), ph = (t * (0.6 + R() * 0.6) + R()) % 1, sx = crestX - 60 + R() * 140 + ph * 70, sy = top - 4 - ph * 70 + ph * ph * 40; c.save(); c.globalAlpha = 1 - ph; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(sx, sy, 2 + R() * 3, 0, 7); c.fill(); c.restore(); }
  // the sheet of water racing ahead along the ground
  const sh = 70 + Math.sin(t * 3) * 10; c.fillStyle = 'rgba(120,220,240,.8)'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(fx + 30, gy - 2); c.quadraticCurveTo(fx + sh * 0.7, gy - 8, fx + 40 + sh, gy + 2); c.lineTo(fx + 30, gy + 6); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#fff'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(fx + 50 + sh - k * 16, gy - 2 - (k % 2) * 3, 4, 0, 7); c.fill(); }
  glow(f, crestX, top + 10, 150, '#c8f8ff', 0.18); glow(f, lipX, lipY, 50, '#ffffff', 0.25);
  return { lipX, lipY, fx };
}
function calmWater(c, f, { gy, t, h, level }) { // flood water across the whole lane (after the wave)
  const y = gy - level; c.fillStyle = linear(c, 0, y, 0, h, [[0, 'rgba(60,170,200,.92)'], [1, 'rgba(10,70,100,.95)']]); c.fillRect(0, y, 900, h - y);
  c.strokeStyle = '#e8ffff'; c.lineWidth = 2.5; c.beginPath(); for (let x = 0; x <= 900; x += 10) { const yy = y + Math.sin(x * 0.04 + t * 3) * 2.5; x ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5; for (let k = 0; k < 12; k++) { const x = ((k * 97 + t * 30) % 920) - 10, yy = y + 8 + (k % 3) * 7; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + 18, yy); c.stroke(); }
}
function drop(c, x, y, r) { c.fillStyle = '#e8ffff'; c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); }
function foamSplat(c, f, x, gy, k, s = 1) { if (k < 0 || k > 1) return; c.save(); c.globalAlpha = 1 - k; c.fillStyle = '#ffffff'; c.strokeStyle = INK; c.lineWidth = 1.5;
  for (let i = 0; i < 7; i++) { const a = Math.PI + (i / 6) * Math.PI, d = (8 + 40 * k) * s; c.beginPath(); c.arc(x + Math.cos(a) * d, gy + Math.sin(a) * d * 0.8 + 70 * k * k, 4 * s, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = 'rgba(140,220,240,.85)'; c.beginPath(); c.ellipse(x, gy + 2, 24 * s * (0.6 + k), 4 * s, 0, 0, 7); c.fill(); c.restore(); }

export function lane(c, f, o) {
  const { t, i, og, ox, gy, h } = o;
  const mode = og.expr === 'happy' ? 1 : og.expr === 'sleep' ? 2 : 0;
  if (mode === 2) { calmWater(c, f, { gy, t, h, level: 8 }); return null; }
  if (ox < -260) return null;
  const sw = t - og.surgeT, lunge = sw >= 0 && sw < 0.9 ? 90 * Math.sin(Math.PI * sw / 0.9) : 0;
  const top = mode ? gy - 80 + Math.sin(t * 2 + i) * 6 : 16 + Math.sin(t * 1.5 + i) * 6;
  const W = waveBody(c, f, { x: ox, gy, top, t, seed: 7100 + i * 17, lunge, calm: mode });
  if (sw >= 0.2 && sw < 1.3) for (let b = 0; b < 6; b++) { const R = rng(i * 60 + b), u = clamp((sw - 0.2 - b * 0.04) / 0.55, 0, 1), tx = W.lipX + 90 + R() * 300, bx = W.lipX + (tx - W.lipX) * u, by = W.lipY + (gy - W.lipY) * u - Math.sin(u * Math.PI) * (60 + R() * 60);
    if (u > 0 && u < 1) drop(c, bx, by, 4 + R() * 4); else if (u >= 1) foamSplat(c, f, tx, gy, (sw - 0.75 - b * 0.04) / 0.5, 0.8 + R() * 0.4); }
  const bu = t - og.burstT;
  if (bu >= 0 && bu < 1.3) for (let b = 0; b < 16; b++) { const R = rng(i * 80 + b), u = clamp((bu - b * 0.02) / 1.0, 0, 1); if (u <= 0 || u >= 1) continue; drop(c, W.lipX - 100 + (R() - 0.3) * 260 * u, top - Math.sin(u * Math.PI) * (70 + R() * 90) + u * 50, 3 + R() * 4); }
  const pu = t - og.pullT;
  if (pu >= 0 && pu < 2) { c.save(); c.globalAlpha = pu < 0.3 ? pu / 0.3 : pu > 1.6 ? (2 - pu) / 0.4 : 1; c.fillStyle = 'rgba(120,210,235,.7)'; c.fillRect(W.fx, gy - 2, 900, 8); c.strokeStyle = '#fff'; c.lineWidth = 2;
    for (let k = 0; k < 14; k++) { const ph = (pu * 1.6 + k / 14) % 1, x = 900 - ph * (900 - W.fx); c.beginPath(); c.moveTo(x, gy + 1 + (k % 3) * 2); c.lineTo(x + 30, gy + 1 + (k % 3) * 2); c.stroke(); } c.restore(); }
  return null;
}
export function shake(og, t) { const sw = t - og.surgeT, bu = t - og.burstT; let a = 0.8; if (sw > 0.75 && sw < 0.95) a = 6; if (bu > 0 && bu < 0.5) a = Math.max(a, 5 * (1 - bu / 0.5)); return [Math.sin(t * 80) * a, Math.cos(t * 67) * a]; }

// ---------------------------------------------------------------- acts
export const acts = {
  shells: (t) => ({ lean: 0.9, aF: 0.3 + 0.2 * Math.sin(t * 6), bF: 0.1, aB: -0.2, bB: 0.2, tF: 0.3, sF: -0.5, tB: -0.3, sB: -0.4 }),
  build: (t) => ({ lean: 0.35, aF: 0.9 + 0.3 * Math.sin(t * 9), bF: 0.5, aB: 0.7 - 0.3 * Math.sin(t * 9), bB: 0.4, tF: 1.5, sF: -1.9, tB: 1.3, sB: -1.8 }),
  surf: (t) => ({ lean: 0.12 + 0.05 * Math.sin(t * 4), aF: 1.7 + 0.2 * Math.sin(t * 5), bF: 1.6, aB: -1.6 - 0.2 * Math.sin(t * 5), bB: -1.5, tF: 0.75, sF: -0.35, tB: -0.55, sB: -0.95 }),
  cling: (t) => ({ lean: 0.05 * Math.sin(t * 20), aF: 1.9, bF: 0.2, aB: 1.7, bB: 0.4, tF: 1.1, sF: -1.3, tB: 0.9, sB: -1.2 }),
  float: (t) => ({ lean: 0, aF: 3.0, bF: -1.2, aB: 2.9, bB: -1.3, tF: 0.12, sF: 0.0, tB: -0.25 + 0.05 * Math.sin(t * 2), sB: 0.4 }),
  wave: (t) => ({ lean: 0, aF: 2.6 + 0.35 * Math.sin(t * 12), bF: 3.0, aB: -0.2, bB: -0.1, tF: 0.08, sF: 0.05, tB: -0.08, sB: -0.05 }),
  soaked: (t) => ({ lean: 0.15, aF: 0.25, bF: 0.1, aB: -0.25, bB: -0.1, tF: 0.1, sF: 0, tB: -0.1, sB: 0 }),
};

// ---------------------------------------------------------------- props
function safeZone(c, f, x, gy, t) { // the finish: a tsunami safe-zone sign, flag and a siren tower
  c.strokeStyle = '#555'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 60, gy); c.lineTo(x - 60, gy - 150); c.stroke(); c.fillStyle = '#d8d8d8'; c.strokeStyle = INK; c.lineWidth = 2; c.fillRect(x - 74, gy - 164, 28, 18); c.strokeRect(x - 74, gy - 164, 28, 18);
  c.fillStyle = '#ffd04a'; c.beginPath(); c.arc(x - 60, gy - 172, 6, 0, 7); c.fill(); glow(f, x - 60, gy - 172, 24, '#ff4030', 0.5 + 0.5 * Math.sin(t * 9));
  c.fillStyle = '#5a3a2a'; c.fillRect(x + 38, gy - 70, 5, 70); c.fillRect(x + 98, gy - 70, 5, 70);
  inkShape(c, P([['M', x + 20, gy - 110], ['L', x + 120, gy - 110], ['L', x + 120, gy - 62], ['L', x + 20, gy - 62], ['Z']]), { fill: '#1a7a3a', ink: INK, inkW: 3, detail: (k) => { k.strokeStyle = '#fff'; k.lineWidth = 2; k.strokeRect(x + 24, gy - 106, 92, 40); k.fillStyle = '#fff'; k.font = '700 14px Oswald'; k.fillText('SAFE ZONE', x + 32, gy - 90); k.fillText('\u25B2 HIGH GROUND', x + 26, gy - 72); } });
  c.strokeStyle = '#ddd'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + 150, gy); c.lineTo(x + 150, gy - 130); c.stroke(); c.fillStyle = '#ff5a3a'; c.beginPath(); c.moveTo(x + 150, gy - 130); for (let k = 0; k <= 8; k++) c.lineTo(x + 150 + k * 6, gy - 124 + Math.sin(t * 8 + k) * 3 - (k === 8 ? 0 : 0)); c.lineTo(x + 198, gy - 106 + Math.sin(t * 8 + 8) * 3); for (let k = 8; k >= 0; k--) c.lineTo(x + 150 + k * 6, gy - 106 + Math.sin(t * 8 + k) * 3); c.fill();
  glow(f, x + 70, gy - 80, 120, '#ffe8a8', 0.2);
}
function sandcastle(c, f, x, gy, t, br) { const k = br == null ? -1 : clamp((t - br) / 0.6, 0, 1); if (k >= 1) { c.fillStyle = '#d8b880'; c.beginPath(); c.ellipse(x, gy + 2, 40, 6, 0, 0, 7); c.fill(); return; }
  c.save(); if (k > 0) { c.globalAlpha = 1 - k; c.translate(0, k * 20); } inkShape(c, P([['M', x - 36, gy + 2], ['L', x - 36, gy - 20], ['L', x - 26, gy - 20], ['L', x - 26, gy - 26], ['L', x - 18, gy - 26], ['L', x - 18, gy - 20], ['L', x - 10, gy - 20], ['L', x - 10, gy - 40], ['L', x + 10, gy - 40], ['L', x + 10, gy - 20], ['L', x + 36, gy - 20], ['L', x + 36, gy + 2], ['Z']]), { fill: '#e8c88a', rim: '#fff2d0', light: [0.7, -0.7], rimW: 2, ink: INK, inkW: 2.5, innerW: 1 });
  c.strokeStyle = '#555'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, gy - 40); c.lineTo(x, gy - 56); c.stroke(); c.fillStyle = '#ff4a4a'; c.beginPath(); c.moveTo(x, gy - 56); c.lineTo(x + 12, gy - 52); c.lineTo(x, gy - 48); c.fill(); c.restore(); }
function bigPalm(c, f, x, gy, t) { c.strokeStyle = '#000'; c.lineWidth = 17; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, gy + 10); c.quadraticCurveTo(x - 6, gy - 120, x + 10, gy - 200); c.stroke(); c.strokeStyle = '#b07a44'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, gy + 10); c.quadraticCurveTo(x - 6, gy - 120, x + 10, gy - 200); c.stroke(); c.strokeStyle = INK; c.lineWidth = 2; for (let k = 1; k < 12; k++) { const y = gy - k * 17; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 6, y - 3); c.stroke(); }
  c.fillStyle = '#3a9a44'; c.strokeStyle = INK; c.lineWidth = 2; for (let k = 0; k < 8; k++) { const a = -Math.PI + k * (Math.PI / 7) + Math.sin(t * 2 + k) * 0.05, len = 60 + (k % 2) * 16, tx = x + 10, ty = gy - 200;
    c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + Math.cos(a) * len * 0.6, ty + Math.sin(a) * len * 0.6 - 16, tx + Math.cos(a) * len, ty + Math.sin(a) * len * 0.4 + 20); c.quadraticCurveTo(tx + Math.cos(a) * len * 0.5, ty + Math.sin(a) * len * 0.3, tx, ty); c.fill(); c.stroke(); } }
function flood(c, f, x, gy, t, h) { calmWater(c, f, { gy, t, h, level: 6 });
  const fx = x + Math.cos(t * 1.1) * 120, back = Math.sin(t * 1.1) > 0; c.save(); c.translate(fx, gy - 4); c.scale(back ? -1 : 1, 1); c.fillStyle = '#5a6a7a'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-4, -10, 4, -30); c.quadraticCurveTo(8, -14, 16, 0); c.closePath(); c.fill(); c.stroke(); c.restore();
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(fx - 24, gy - 2); c.lineTo(fx + 24, gy - 2); c.stroke(); }
function flamingo(c, f, x0, gy0, t) { c.save(); c.translate(x0, gy0); c.scale(1.7, 1.7); c.translate(-x0, -gy0); const x = x0, gy = gy0 + 4, y = gy - 6 + Math.sin(t * 2) * 2; inkShape(c, P([['M', x - 40, y], ['C', x - 40, y - 18, x + 30, y - 18, x + 36, y - 4], ['C', x + 30, y + 10, x - 40, y + 10, x - 40, y], ['Z']]), { fill: '#ff8ab8', rim: '#ffe0ee', light: [0.6, -0.8], rimW: 3, ink: INK, inkW: 2.5, innerW: 1 });
  c.strokeStyle = '#ff8ab8'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 30, y - 6); c.quadraticCurveTo(x + 50, y - 30, x + 40, y - 46); c.stroke(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = '#ff8ab8'; c.beginPath(); c.arc(x + 40, y - 48, 7, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#222'; c.beginPath(); c.moveTo(x + 46, y - 48); c.lineTo(x + 54, y - 44); c.lineTo(x + 46, y - 44); c.fill(); c.restore(); }
export function prop(c, f, p, x, gy, t, st) {
  if (p.k === 'safe') safeZone(c, f, x, gy, t);
  if (p.k === 'castle') sandcastle(c, f, x, gy, t, p.breakAt);
  if (p.k === 'palm') bigPalm(c, f, x, gy, t);
  if (p.k === 'flood') flood(c, f, x, gy, t, 264);
  if (p.k === 'flamingo') flamingo(c, f, x, gy, t);
}
export function hand(c, f, p, J, st, t) {
  const h = J.hF, fl = st.flip ? -1 : 1;
  if (p.k === 'bucket') { c.fillStyle = '#ff5a4a'; c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); c.moveTo(h[0] - 9, h[1] + 2); c.lineTo(h[0] + 9, h[1] + 2); c.lineTo(h[0] + 7, h[1] + 18); c.lineTo(h[0] - 7, h[1] + 18); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffe0c8'; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(h[0] - 6 + k * 6, h[1] + 2); c.quadraticCurveTo(h[0] - 3 + k * 6, h[1] - 6, h[0] + k * 6, h[1] + 2); c.fill(); } }
  if (p.k === 'shovel') { c.strokeStyle = '#4ab0ff'; c.lineWidth = 3; c.beginPath(); c.moveTo(h[0], h[1]); c.lineTo(h[0] + fl * 16, h[1] + 14); c.stroke(); c.fillStyle = '#4ab0ff'; c.beginPath(); c.ellipse(h[0] + fl * 20, h[1] + 18, 6, 4, 0.6 * fl, 0, 7); c.fill(); }
  if (p.k === 'snorkel') { const hd = J.head; c.fillStyle = '#7ad0ff'; c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); c.ellipse(hd[0] + fl * 10, hd[1] - 2, 13, 8, 0, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#ffd04a'; c.lineWidth = 4; c.beginPath(); c.moveTo(hd[0] - fl * 12, hd[1] + 4); c.lineTo(hd[0] - fl * 16, hd[1] - 26); c.stroke(); }
}
export function overlay(c, f, { t, J, st }) {
  if (st.act === 'surf') { const fx = (J.fF[0] + J.fB[0]) / 2, fy = Math.max(J.fF[1], J.fB[1]) + 4; c.save(); c.translate(fx, fy); c.rotate(-0.08); surfboard(c, 1.9); c.restore();
    for (let s = 0; s < 4; s++) { const ph = (t * 2 + s / 4) % 1; drop(c, fx - 56 - ph * 40, fy + 2 - Math.sin(ph * Math.PI) * 18, 3); } }
  if (st.act === 'soaked') for (let q = 0; q < 4; q++) { const ph = (t * 1.6 + q / 4) % 1; c.fillStyle = '#8ad8ff'; c.beginPath(); c.ellipse(J.head[0] - 12 + q * 8, J.head[1] + 6 + ph * 40, 2.5, 4, 0, 0, 7); c.fill(); }
  if (st.act === 'cling') for (const dx of [-14, 18]) { const ph = (t * 1.5 + dx) % 1; c.fillStyle = '#c1dafa'; c.beginPath(); c.ellipse(J.head[0] + dx, J.head[1] - 8 + ph * 26, 3, 4.5, 0, 0, 7); c.fill(); }
}

// ---------------------------------------------------------------- hook: the mega-wave over the beach town, a boat drops out of it (0 – 1.8 s)
export function makeHook(A) {
  const { View, makeCanvas, tex, HOOK, FILM, drawRig, cycle, PR, clamp: CL } = A;
  return new (class {
    constructor() {
      const w = HOOK.w, h = HOOK.h; this.v = new View(w, h);
      const stat = (fn, z, add, ord) => { const [cv, x] = makeCanvas(w, h); fn(x, w, h); return this.v.card(tex(cv), z, add, ord); };
      stat((c) => { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#1a2440'], [0.5, '#6a7898'], [0.85, '#f0c090'], [1, '#d09060']]); c.fillRect(0, 0, w, h); glow(c, 900, 300, 120, '#fff0c0', 0.6); }, -70, false, 10);
      stat((c) => { const R = rng(81); for (let x = 300; x < w; x += 70 + R() * 50) { const ht = 120 + R() * 220; c.fillStyle = R() > 0.5 ? '#3a4660' : '#4a5670'; c.fillRect(x, 1000 - ht, 60, ht); c.fillStyle = 'rgba(255,233,176,.6)'; for (let y = 1000 - ht + 14; y < 980; y += 26) for (let xx = x + 8; xx < x + 52; xx += 16) if (R() > 0.6) c.fillRect(xx, y, 8, 12); } }, -40, false, 30);
      stat((c) => { const R = rng(83); c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 160; i++) { c.beginPath(); c.arc(R() * w, R() * h * 0.6, 1 + R() * 2.5, 0, 7); c.fill(); } }, 5, false, 690);
      [this.playC, this.play] = makeCanvas(w, h); [this.fxC, this.fx] = makeCanvas(w, h);
      this.playT = tex(this.playC); this.fxT = tex(this.fxC); this.v.card(this.playT, 0, false, 500); this.v.card(this.fxT, 0.5, true, 900);
      this.v.setPost({ expo: 1.1, tint: [0.92, 0.98, 1.0], tintAmt: 0.14, vig: 0.6, focus: [0.5, 0.5], bloom: 0.7, sat: 1.05, lift: 0.0, fadeBottom: 200, fadeTop: 30 });
    }
    frame(t) {
      const c = this.play, f = this.fx, w = HOOK.w, h = HOOK.h, gy = 1070, smash = FILM.hook.smash;
      c.clearRect(0, 0, w, h); f.clearRect(0, 0, w, h);
      c.save(); c.scale(3.4, 4.3); c.translate(0, -10); waveBody(c, f, { x: 110 + t * 8, gy: 250, top: 30, t, seed: 77 }); c.restore();
      const bx0 = 520, by0 = 200, bx1 = 640, by1 = gy - 20, ub = CL((t - (smash - 0.75)) / 0.75, 0, 1);
      if (t < smash) { c.save(); c.translate(bx0 + (bx1 - bx0) * ub, by0 + (by1 - by0) * ub * ub); c.rotate(0.3 + ub * 1.4); boat(c, 4); c.restore(); }
      else { c.save(); c.translate(bx1 + 20, by1 - 20); c.rotate(2.6); boat(c, 4); c.restore(); }
      inkShape(c, P([['M', 0, gy - 10], ['C', 300, gy - 20, 700, gy, w, gy - 8], ['L', w, h], ['L', 0, h], ['Z']]), { fill: linear(c, 0, gy - 20, 0, h, [[0, '#e0c088'], [1, '#6a4a2a']]), rim: '#fff2d0', light: [-0.4, -0.9], rimW: 4, ink: INK, inkW: 6, innerW: 2.5 });
      if (t < smash) drawRig(c, { x: 760 + t * 70, ground: gy - 4, H: 105, pose: cycle('run', t * 15), tint: '#fffaf2' });
      else { const u = t - smash; drawRig(c, { x: 830 + u * 150, hipY: gy - 220 - 600 * u + 720 * u * u, H: 105, pose: cycle('flail', t * 14), rot: u * 6, tint: '#fffaf2', headMark: true, injured: ['eF'] }); }
      if (t >= smash) { const k = CL((t - smash) / 0.6, 0, 1); PR.starburst(f, bx1, by1 - 30, 120 + 200 * k, 1 - k, '#e8ffff');
        for (let q = 0; q < 16; q++) { const a = -0.1 - q * 0.2, d = 50 + 380 * k * (0.6 + (q % 3) * 0.3); drop(c, bx1 + Math.cos(a) * d, by1 - 40 + Math.sin(a) * d * 0.8 + 500 * k * k, 8 + (q % 3) * 4); } }
      this.playT.needsUpdate = true; this.fxT.needsUpdate = true;
      const u = t - smash; let fl = [0, 0, 0, 0];
      if (u >= 0 && u < 0.32) { const a = u < 0.06 ? 0.7 * u / 0.06 : 0.7 * (1 - (u - 0.06) / 0.26); fl = [0.8, 0.95, 1, a]; }
      this.v.post.uniforms.flash.value.set(...fl);
      const sh = u > 0 && u < 0.3 ? [Math.sin(t * 90) * 20 * (1 - u / 0.3), Math.cos(t * 70) * 20 * (1 - u / 0.3)] : [Math.sin(t * 40) * 2.5, Math.cos(t * 33) * 2.5];
      this.v.draw(0, HOOK.y, sh);
    }
  })();
}
