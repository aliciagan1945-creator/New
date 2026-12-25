// COLLAPSING SKYSCRAPER chaser: the building pancaking behind the runner — a billowing wall of concrete dust with floor slabs crashing down
// through it (rebar, dangling cables, sparks, glass glints) and chunks raining just ahead of the front edge.
// Keys on `ogre`: x (front edge), expr 'angry' (full collapse) | 'happy' (smouldering low rubble) | 'sleep' (settled haze),
// surge (chunks bounce out along the floor), burst (a ceiling slab drops right in front of the cloud).
import { P, inkShape, linear, glow, rng } from '../paint.js';
const INK = '#06060a';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (u) => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);

function slab(c, x, y, wd, ht, rot) { c.save(); c.translate(x, y); c.rotate(rot);
  inkShape(c, P([['M', -wd / 2, -ht / 2], ['L', wd / 2 - 6, -ht / 2], ['L', wd / 2, -ht / 2 + 5], ['L', wd / 2 - 4, ht / 2], ['L', -wd / 2 + 8, ht / 2], ['L', -wd / 2, ht / 2 - 4], ['Z']]), { fill: linear(c, 0, -ht / 2, 0, ht / 2, [[0, '#b0aa9c'], [1, '#6a665c']]), rim: '#f4f0e4', light: [0.5, -0.86], rimW: 2, ink: INK, inkW: 2.5, innerW: 1,
    detail: (k) => { k.fillStyle = 'rgba(40,36,30,.35)'; k.fillRect(-wd / 2, ht / 2 - 6, wd, 6); k.fillStyle = '#2a2a2a'; for (let q = -wd / 2 + 10; q < wd / 2 - 10; q += 22) { k.beginPath(); k.arc(q, 0, 2, 0, 7); k.fill(); } } });
  c.strokeStyle = '#5a3a2a'; c.lineWidth = 2; for (const s of [-1, 1]) for (let q = 0; q < 3; q++) { c.beginPath(); c.moveTo(s * wd / 2, -ht / 4 + q * ht / 4); c.lineTo(s * (wd / 2 + 10 + q * 4), -ht / 4 + q * ht / 4 + 4 - q * 3); c.stroke(); }
  c.restore(); }
function chunk(c, x, y, r, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = '#9a9488'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-r, -r * 0.4); c.lineTo(-r * 0.2, -r); c.lineTo(r, -r * 0.5); c.lineTo(r * 0.8, r * 0.6); c.lineTo(-r * 0.6, r * 0.8); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(-r * 0.2, -r); c.lineTo(r, -r * 0.5); c.lineTo(0, -r * 0.2); c.fill(); c.restore(); }
function shard(c, f, x, y, s, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = 'rgba(190,230,255,.85)'; c.strokeStyle = '#fff'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -6 * s); c.lineTo(4 * s, 5 * s); c.lineTo(-3 * s, 3 * s); c.closePath(); c.fill(); c.stroke(); c.restore(); glow(f, x, y, 8 * s, '#dff4ff', 0.6); }
export const PIECES = { slab, chunk, shard };

function dustWall(c, f, { x, gy, top, t, seed, lunge = 0, heat = 1 }) {
  const fx = x + lunge, R0 = rng(seed);
  // cloud outline: bumpy puffs climbing from the floor to the crest and rolling forward
  const pts = []; const N = 13;
  for (let k = 0; k <= N; k++) { const u = k / N, ang = Math.PI * 0.5 + u * Math.PI * 0.95, r = 1 + 0.08 * Math.sin(t * 3 + k * 1.7);
    pts.push([fx - 90 + Math.cos(ang - Math.PI) * 110 * r * (u > 0.5 ? 1.2 : 1), gy - (gy - top) * Math.sin(u * Math.PI * 0.5) + 6 * Math.sin(t * 2 + k)]); }
  const cmd = [['M', -60, gy + 8], ['L', -60, top + 10]];
  const crest = [[-20, top - 6], [80, top + 6], [fx - 100, top - 10], [fx - 30, top + 20]];
  for (let k = 0; k < crest.length; k++) { const [px, py] = crest[k], wob = Math.sin(t * 2.4 + k * 1.9) * 7; const prev = k ? crest[k - 1] : [-60, top + 10]; cmd.push(['Q', (prev[0] + px) / 2, Math.min(prev[1], py) - 26 + wob, px, py + wob * 0.5]); }
  const front = [[fx + 10, top + 70], [fx + 24, top + (gy - top) * 0.5], [fx + 8, gy - 50], [fx + 30, gy + 6]];
  let prev = crest[crest.length - 1]; for (let k = 0; k < front.length; k++) { const [px, py] = front[k], wob = Math.sin(t * 3 + k * 2.3) * 6; cmd.push(['Q', Math.max(prev[0], px) + 30 + wob, (prev[1] + py) / 2, px + wob * 0.4, py]); prev = front[k]; }
  cmd.push(['Z']);
  inkShape(c, P(cmd), { fill: linear(c, 0, top, 0, gy, [[0, '#d8cdb6'], [0.5, '#a89c86'], [1, '#6a6050']]), rim: '#fff8e8', light: [0.6, -0.8], rimW: 4, ink: INK, inkW: 3.5, innerW: 1.2,
    detail: (k) => { // rolling inner billows + falling floor slabs inside the cloud
      for (let n = 0; n < 16; n++) { const R = rng(seed + n * 3), ph = (t * (0.3 + R() * 0.2) + R()) % 1, bx = -40 + R() * (fx + 20) + ph * 40, by = gy - ph * (gy - top) * 0.9;
        k.fillStyle = n % 2 ? 'rgba(255,248,230,.28)' : 'rgba(60,52,40,.22)'; k.beginPath(); k.arc(bx, by, 20 + R() * 26, 0, 7); k.fill(); k.strokeStyle = 'rgba(40,34,26,.35)'; k.lineWidth = 1.5; k.beginPath(); k.arc(bx, by, 20 + R() * 26, 3.4, 5.4); k.stroke(); }
      for (let n = 0; n < 4; n++) { const R = rng(seed * 3 + n), sp = 0.55 + R() * 0.3, ph = (t * sp + R()) % 1, sx = 10 + R() * (fx - 80), sy = top - 30 + ph * (gy - top + 40);
        slab(k, sx, sy, 70 + R() * 40, 12 + R() * 6, -0.3 + R() * 0.6 + ph * (R() - 0.5)); }
    } });
  // dangling cables + sparks at the crest
  for (let k = 0; k < 3; k++) { const cx = fx - 160 + k * 50, len = 40 + k * 14, sway = Math.sin(t * 3 + k) * 10; c.strokeStyle = '#1a1a1a'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, top + 4); c.quadraticCurveTo(cx + sway, top + len * 0.6, cx + sway * 1.6, top + len); c.stroke();
    if ((t * 7 + k * 0.37) % 1 < 0.35) { const ex = cx + sway * 1.6, ey = top + len; for (let q = 0; q < 5; q++) { const a = q * 1.3 + t * 9; c.strokeStyle = '#ffe28a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex + Math.cos(a) * 10, ey + Math.sin(a) * 10 + 4); c.stroke(); } glow(f, ex, ey, 26, '#ffd060', 0.9); } }
  // chunks + glass raining just ahead of the front edge
  for (let n = 0; n < 7; n++) { const R = rng(seed * 5 + n), ph = (t * (0.9 + R() * 0.5) + R()) % 1, cx = fx + 20 + R() * 90, cy = -10 + ph * (gy + 10); if (n % 3 === 2) shard(c, f, cx, cy, 1 + R(), t * 6 + n); else chunk(c, cx, cy, 5 + R() * 6, t * 4 + n);
    c.save(); c.globalAlpha = 0.35; c.strokeStyle = '#d8cdb6'; c.lineWidth = 4; c.beginPath(); c.moveTo(cx, cy - 8); c.lineTo(cx, cy - 34); c.stroke(); c.restore(); }
  // dust skirt rolling along the floor ahead
  c.save(); for (let k = 0; k < 8; k++) { const ph = (t * 0.8 + k / 8) % 1; c.globalAlpha = 0.6 * (1 - ph); c.fillStyle = '#c8bca4'; c.beginPath(); c.arc(fx + 20 + ph * 90, gy - 6 - ph * 16, 12 + ph * 20, 0, 7); c.fill(); } c.restore();
  glow(f, fx - 40, top + 40, 120, '#fff2d0', 0.12 * heat);
  return { fx, top };
}
function haze(c, f, gy, t, h) { c.fillStyle = linear(c, 0, gy - 120, 0, h, [[0, 'rgba(210,200,180,0)'], [0.6, 'rgba(210,200,180,.45)'], [1, 'rgba(180,170,150,.7)']]); c.fillRect(0, gy - 120, 900, h);
  c.save(); for (let k = 0; k < 9; k++) { c.fillStyle = 'rgba(120,110,96,.85)'; c.strokeStyle = INK; c.lineWidth = 2; const x = 20 + k * 22 + Math.sin(k * 3) * 8, s = 8 + (k % 3) * 6; c.beginPath(); c.moveTo(x - s, gy + 4); c.lineTo(x - s * 0.4, gy - s); c.lineTo(x + s, gy - s * 0.4); c.lineTo(x + s * 1.1, gy + 4); c.closePath(); c.fill(); c.stroke(); } c.restore(); }

export function lane(c, f, o) {
  const { t, i, og, ox, gy, h } = o;
  const mode = og.expr === 'happy' ? 1 : og.expr === 'sleep' ? 2 : 0;
  if (mode === 2) { haze(c, f, gy, t, h); return null; }
  if (ox < -260) return null;
  const sw = t - og.surgeT, lunge = sw >= 0 && sw < 0.9 ? 80 * Math.sin(Math.PI * sw / 0.9) : 0;
  const top = mode ? gy - 80 + Math.sin(t * 2 + i) * 5 : 12 + Math.sin(t * 1.6 + i) * 6;
  const W = dustWall(c, f, { x: ox, gy, top, t, seed: 9100 + i * 19, lunge, heat: mode ? 0.5 : 1 });
  if (sw >= 0.25 && sw < 1.6) for (let b = 0; b < 5; b++) { const R = rng(i * 30 + b + Math.floor(og.surgeT * 10)), u = clamp((sw - 0.25 - b * 0.05) / 0.9, 0, 1), d = 60 + R() * 300, bx = W.fx + d * u, by = gy - 6 - Math.abs(Math.sin(u * Math.PI * 2.2)) * (40 + R() * 30) * (1 - u * 0.7);
    if (u > 0) chunk(c, bx, by, 6 + R() * 5, sw * 9 + b); }
  const bu = t - og.burstT;
  if (bu >= 0 && bu < 1.6) { const fall = clamp(bu / 0.4, 0, 1), sx = W.fx + 120, sy = -30 + (gy - 10 + 30) * fall * fall;
    slab(c, sx, sy, 130, 16, fall < 1 ? 0.25 - fall * 0.2 : 0.05);
    if (fall >= 1) { const k = clamp((bu - 0.4) / 0.8, 0, 1); c.save(); c.globalAlpha = 1 - k; c.fillStyle = '#d8cdb6'; for (let q = 0; q < 9; q++) { c.beginPath(); c.arc(sx + (q - 4) * 18 * (1 + k * 1.5), gy - 10 - k * 30 - (q % 3) * 8, 12 + k * 18, 0, 7); c.fill(); } c.restore(); for (let q = 0; q < 6; q++) chunk(c, sx + (q - 2.5) * 24 * (1 + k), gy - 6 - Math.sin(k * Math.PI) * (20 + q * 6), 4 + (q % 3) * 2, k * 6 + q); } }
  return null;
}
export function shake(og, t) { const sw = t - og.surgeT, bu = t - og.burstT; let a = 1.6 + 0.8 * Math.sin(t * 1.7); if (sw > 0.2 && sw < 0.5) a = 5; if (bu > 0.38 && bu < 0.7) a = 8 * (1 - (bu - 0.38) / 0.32); return [Math.sin(t * 80) * a, Math.cos(t * 67) * a]; }

// ---------------------------------------------------------------- acts
export const acts = {
  coffee: (t) => ({ lean: -0.05, aF: 1.5 + 0.15 * Math.sin(t * 3), bF: 2.9, aB: -0.25, bB: -0.1, tF: 0.08, sF: 0.05, tB: -0.08, sB: -0.05 }),
  cover: (t) => { const ph = t * 15, leg = (p) => { const a = .2 + .6 * Math.sin(p); return [a, a - 1.1 * Math.max(0, -Math.cos(p - .4))]; }; const [tF, sF] = leg(ph), [tB, sB] = leg(ph + Math.PI); return { lean: 0.35, aF: 2.7, bF: 4.2, aB: -2.7, bB: -4.2, tF, sF, tB, sB }; },
  carry: (t) => { const ph = t * 13, leg = (p) => { const a = .2 + .6 * Math.sin(p); return [a, a - 1.1 * Math.max(0, -Math.cos(p - .4))]; }; const [tF, sF] = leg(ph), [tB, sB] = leg(ph + Math.PI); return { lean: 0.1, aF: 1.4, bF: 2.6, aB: -1.4, bB: -2.6, tF, sF, tB, sB }; },
  chair: (t) => ({ lean: -0.15, aF: 2.6 + 0.3 * Math.sin(t * 9), bF: 3.0, aB: -2.6 - 0.3 * Math.sin(t * 9), bB: -3.0, tF: 1.45, sF: 0.1, tB: 1.35, sB: 0.2 }),
  confetti: (t) => { const s = Math.sin(t * 10); return { lean: 0, aF: 2.0 + 0.9 * s, bF: 2.4 + 0.6 * s, aB: -2.0 - 0.9 * s, bB: -2.4 - 0.6 * s, tF: 0.1 + 0.2 * Math.max(0, s), sF: -0.2 * Math.max(0, s), tB: -0.1, sB: 0 }; },
  stuck: (t) => ({ lean: 0, aF: 0.4 + 0.05 * Math.sin(t * 2), bF: 0.6, aB: -0.4, bB: -0.6, tF: 0.08, sF: 0, tB: -0.08, sB: 0 }),
  wave: (t) => ({ lean: 0, aF: 2.6 + 0.35 * Math.sin(t * 12), bF: 3.0, aB: -0.2, bB: -0.1, tF: 0.08, sF: 0.05, tB: -0.08, sB: -0.05 }),
};

// ---------------------------------------------------------------- props
function ambulance(c, f, x, gy, t) { inkShape(c, P([['M', x - 80, gy - 4], ['L', x - 80, gy - 74], ['L', x + 40, gy - 74], ['L', x + 40, gy - 50], ['L', x + 70, gy - 44], ['L', x + 80, gy - 26], ['L', x + 80, gy - 4], ['Z']]), { fill: '#f4f4f0', rim: '#ffe8b8', light: [0.75, -0.66], rimW: 3, ink: INK, inkW: 3, innerW: 1.2,
  detail: (k) => { k.fillStyle = '#e83a2a'; k.fillRect(x - 80, gy - 40, 160, 8); k.fillRect(x - 30, gy - 66, 8, 22); k.fillRect(x - 37, gy - 59, 22, 8); k.fillStyle = '#9fd8ff'; k.fillRect(x + 44, gy - 46, 22, 16); } });
  c.fillStyle = '#111'; c.beginPath(); c.arc(x - 50, gy - 4, 11, 0, 7); c.arc(x + 50, gy - 4, 11, 0, 7); c.fill();
  c.fillStyle = '#e83a2a'; c.fillRect(x - 10, gy - 82, 12, 8); c.fillStyle = '#3a7aff'; c.fillRect(x + 2, gy - 82, 12, 8); glow(f, x - 4, gy - 78, 40, (t * 4) % 1 < 0.5 ? '#ff3030' : '#3a7aff', 0.9); }
function elevator(c, f, x, gy, t, lift) { const y = gy - lift; c.strokeStyle = '#2a2a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 20, 0); c.lineTo(x - 20, y - 160); c.moveTo(x + 20, 0); c.lineTo(x + 20, y - 160); c.stroke();
  inkShape(c, P([['M', x - 54, y + 8], ['L', x - 54, y - 160], ['L', x + 54, y - 160], ['L', x + 54, y + 8], ['Z']]), { fill: linear(c, 0, y - 160, 0, y, [[0, '#9a8a6a'], [1, '#5a4a36']]), rim: '#fff0d8', light: [0.5, -0.86], rimW: 2, ink: INK, inkW: 3, innerW: 1,
    detail: (k) => { k.fillStyle = 'rgba(255,240,200,.25)'; k.fillRect(x - 46, y - 152, 92, 6); k.fillStyle = '#2a2a2a'; k.fillRect(x + 36, y - 100, 10, 30); k.fillStyle = '#ffb040'; for (let q = 0; q < 3; q++) { k.beginPath(); k.arc(x + 41, y - 94 + q * 9, 2.5, 0, 7); k.fill(); } } });
  glow(f, x, y - 150, 60, '#fff0c0', 0.35); }
function elevatorFront(c, f, x, gy, t, lift) { const y = gy - lift; c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(x - 54, y - 160, 108, 168); c.strokeStyle = '#c8b898'; c.lineWidth = 2; c.strokeRect(x - 54, y - 160, 108, 168);
  c.fillStyle = 'rgba(30,24,16,.9)'; c.fillRect(x - 58, y + 8, 116, 10); }
export function prop(c, f, p, x, gy, t, st) {
  if (p.k === 'ambulance') ambulance(c, f, x, gy, t);
  if (p.k === 'elevator') elevator(c, f, x, gy, t, p.lift || 0);
  if (p.k === 'rubble') { for (let q = 0; q < 6; q++) chunk(c, x - 50 + q * 20, gy - 4 - (q % 2) * 6, 10 + (q % 3) * 4, q); }
}
export function hand(c, f, p, J, st, t) {
  const h = J.hF, fl = st.flip ? -1 : 1, hd = J.head;
  if (p.k === 'hardhat') { c.fillStyle = '#ffc02a'; c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); c.arc(hd[0], hd[1] - 4, 15, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.fillRect(hd[0] - 19, hd[1] - 5, 38, 4); c.strokeRect(hd[0] - 19, hd[1] - 5, 38, 4); c.fillStyle = '#fff'; c.fillRect(hd[0] - 2, hd[1] - 18, 4, 12); }
  if (p.k === 'coffee') { c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); c.moveTo(h[0] - 6, h[1] - 14); c.lineTo(h[0] + 6, h[1] - 14); c.lineTo(h[0] + 5, h[1] + 2); c.lineTo(h[0] - 5, h[1] + 2); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#8a5a3a'; c.fillRect(h[0] - 6, h[1] - 8, 12, 4);
    for (let q = 0; q < 2; q++) { const ph = (t * 0.8 + q / 2) % 1; c.save(); c.globalAlpha = 0.6 * (1 - ph); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(h[0] - 2 + q * 4, h[1] - 16); c.quadraticCurveTo(h[0] + 4 + q * 4, h[1] - 22 - ph * 10, h[0] - 2 + q * 4, h[1] - 28 - ph * 16); c.stroke(); c.restore(); } }
  if (p.k === 'pc') { const mx = (J.hF[0] + J.hB[0]) / 2, my = Math.min(J.hF[1], J.hB[1]) - 4;
    inkShape(c, P([['M', mx - 22, my - 40], ['L', mx + 22, my - 40], ['L', mx + 22, my + 8], ['L', mx - 22, my + 8], ['Z']]), { fill: '#3a3a44', ink: '#000', inkW: 3, detail: (k) => { k.fillStyle = '#1a1a1e'; k.fillRect(mx - 16, my - 34, 10, 36); k.fillStyle = '#7ad0ff'; k.beginPath(); k.arc(mx - 11, my - 28, 2, 0, 7); k.fill(); k.fillStyle = '#e8e8e0'; k.fillRect(mx - 2, my - 34, 20, 14); } }); }
  if (p.k === 'papers') for (let q = 0; q < 8; q++) { const ph = (t * 1.3 + q / 8) % 1, px = h[0] - fl * ph * 160 + Math.sin(ph * 12 + q) * 10, py = h[1] - 20 - Math.sin(ph * Math.PI) * 60 + ph * 30; c.save(); c.translate(px, py); c.rotate(t * 5 + q); c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 1; c.fillRect(-6, -8, 12, 16); c.strokeRect(-6, -8, 12, 16); c.strokeStyle = '#8a8a8a'; c.beginPath(); c.moveTo(-3, -3); c.lineTo(3, -3); c.moveTo(-3, 1); c.lineTo(3, 1); c.stroke(); c.restore(); }
  if (p.k === 'tie') { c.fillStyle = '#d03a3a'; c.strokeStyle = '#000'; c.lineWidth = 1.5; const n = [hd[0], hd[1] + 16]; c.beginPath(); c.moveTo(n[0] - 4, n[1]); c.lineTo(n[0] + 4, n[1]); c.lineTo(n[0] + 10 * fl + 3, n[1] + 22 + Math.sin(t * 9) * 3); c.lineTo(n[0] + 10 * fl - 4, n[1] + 24 + Math.sin(t * 9) * 3); c.closePath(); c.fill(); c.stroke(); }
}
export function overlay(c, f, { t, J, st, gy }) {
  if (st.act === 'chair') { const hip = [(J.fF[0] + J.fB[0]) / 2 - 10, Math.max(J.fF[1], J.fB[1]) - 18]; c.fillStyle = '#2a2a30'; c.strokeStyle = '#000'; c.lineWidth = 2; c.fillRect(hip[0] - 22, hip[1] - 6, 44, 9); c.strokeRect(hip[0] - 22, hip[1] - 6, 44, 9);
    c.fillRect(hip[0] - 26, hip[1] - 40, 8, 36); c.strokeRect(hip[0] - 26, hip[1] - 40, 8, 36); c.fillStyle = '#555'; c.fillRect(hip[0] - 2, hip[1] + 3, 4, 14); c.strokeStyle = '#111'; c.lineWidth = 3; c.beginPath(); c.moveTo(hip[0] - 20, gy - 4); c.lineTo(hip[0] + 20, gy - 4); c.stroke();
    for (const dx of [-18, 18]) { c.fillStyle = '#111'; c.beginPath(); c.arc(hip[0] + dx, gy - 3, 4, 0, 7); c.fill(); } c.save(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; for (let q = 0; q < 3; q++) { c.beginPath(); c.moveTo(hip[0] - 34 - q * 16, gy - 10 - q * 6); c.lineTo(hip[0] - 54 - q * 16, gy - 10 - q * 6); c.stroke(); } c.restore(); }
  if (st.act === 'stuck') { const p = st.props.find((q) => q.k === 'elevator'); if (p) elevatorFront(c, f, p.x, gy, t, p.lift || 0);
    for (let q = 0; q < 3; q++) { const ph = (t * 0.6 + q / 3) % 1; c.save(); c.globalAlpha = 1 - ph; c.fillStyle = '#fff'; c.font = '700 18px Oswald'; c.fillText(q % 2 ? '\u266B' : '\u266A', J.head[0] + 30 + q * 10, J.head[1] - 20 - ph * 40); c.restore(); } }
  if (st.act === 'cover') { c.save(); for (let q = 0; q < 3; q++) chunk(c, J.head[0] - 20 + q * 22, J.head[1] - 40 - ((t * 140 + q * 30) % 60), 3, t * 5 + q); c.restore(); }
}

// ---------------------------------------------------------------- hook: the tower folds over the skyline, a whole floor lands behind the runner (0 – 1.8 s)
export function makeHook(A) {
  const { View, makeCanvas, tex, HOOK, FILM, drawRig, cycle, PR, clamp: CL } = A;
  return new (class {
    constructor() {
      const w = HOOK.w, h = HOOK.h; this.v = new View(w, h);
      const stat = (fn, z, add, ord) => { const [cv, x] = makeCanvas(w, h); fn(x, w, h); return this.v.card(tex(cv), z, add, ord); };
      stat((c) => { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#0a0e1a'], [0.6, '#2a3450'], [1, '#c07040']]); c.fillRect(0, 0, w, h); const R = rng(91); c.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 80; i++) { c.beginPath(); c.arc(R() * w, R() * 400, R() * 1.4, 0, 7); c.fill(); }
        for (let x = 0; x < w; x += 60 + R() * 60) { const ht = 150 + R() * 300, wd = 50 + R() * 50; c.fillStyle = R() > 0.5 ? '#141a2a' : '#1a2234'; c.fillRect(x, 1000 - ht, wd, ht); c.fillStyle = 'rgba(255,210,140,.6)'; for (let y = 1000 - ht + 10; y < 990; y += 16) for (let xx = x + 6; xx < x + wd - 6; xx += 12) if (R() < 0.3) c.fillRect(xx, y, 5, 7); } }, -70, false, 10);
      [this.playC, this.play] = makeCanvas(w, h); [this.fxC, this.fx] = makeCanvas(w, h);
      this.playT = tex(this.playC); this.fxT = tex(this.fxC); this.v.card(this.playT, 0, false, 500); this.v.card(this.fxT, 0.5, true, 900);
      this.v.setPost({ expo: 1.12, tint: [1.0, 0.94, 0.86], tintAmt: 0.14, vig: 0.62, focus: [0.5, 0.5], bloom: 0.8, sat: 1.0, lift: 0.0, fadeBottom: 200, fadeTop: 30 });
    }
    frame(t) {
      const c = this.play, f = this.fx, w = HOOK.w, h = HOOK.h, gy = 1070, smash = FILM.hook.smash;
      c.clearRect(0, 0, w, h); f.clearRect(0, 0, w, h);
      // the skyscraper, tilting and shedding floors
      const tilt = -0.05 - 0.22 * ease(t / 1.8); c.save(); c.translate(360, 1000); c.rotate(tilt);
      inkShape(c, P([['M', -110, 0], ['L', -110, -900], ['L', -60, -960], ['L', 60, -960], ['L', 110, -900], ['L', 110, 0], ['Z']]), { fill: linear(c, -110, 0, 110, 0, [[0, '#3a4660'], [0.5, '#5a6a88'], [1, '#2a3248']]), rim: '#ffd8a8', light: [0.7, -0.7], rimW: 4, ink: INK, inkW: 5, innerW: 2,
        detail: (k) => { const R = rng(92); for (let y = -890; y < -10; y += 26) for (let x = -96; x < 96; x += 22) { k.fillStyle = R() < 0.35 ? 'rgba(255,214,150,.85)' : 'rgba(20,26,40,.6)'; k.fillRect(x, y, 14, 16); }
          k.strokeStyle = '#ffe8c0'; k.lineWidth = 3; k.beginPath(); k.moveTo(-110, -420); k.lineTo(-30, -400); k.lineTo(20, -440); k.lineTo(110, -410); k.stroke(); k.fillStyle = 'rgba(0,0,0,.5)'; k.beginPath(); k.moveTo(-110, -420); k.lineTo(-30, -400); k.lineTo(20, -440); k.lineTo(110, -410); k.lineTo(110, -380); k.lineTo(-110, -390); k.fill(); } });
      c.restore();
      for (let n = 0; n < 10; n++) { const R = rng(600 + n), ph = (t * 0.7 + R()) % 1, sx = 300 + R() * 300 + ph * 100, sy = 560 + ph * 520; slab(c, sx, sy, 60 + R() * 40, 12, R() * 2 + ph * 2); }
      for (let k = 0; k < 22; k++) { const R = rng(700 + k), ph = (t * 0.3 + R()) % 1, x = R() * 760, y = 1030 - ph * 260 - R() * 140, r = 70 + R() * 70 + ph * 40;
        c.fillStyle = '#2a241c'; c.beginPath(); c.arc(x + 6, y + 8, r + 5, 0, 7); c.fill(); }
      for (let k = 0; k < 22; k++) { const R = rng(700 + k), ph = (t * 0.3 + R()) % 1, x = R() * 760, y = 1030 - ph * 260 - R() * 140, r = 70 + R() * 70 + ph * 40;
        c.fillStyle = linear(c, 0, y - r, 0, y + r, [[0, '#e8dcc4'], [0.6, '#b0a48c'], [1, '#7a705e']]); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(60,50,40,.5)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r * 0.8, 3.5, 5.2); c.stroke(); }
      const bx0 = 500, by0 = 420, bx1 = 660, by1 = gy - 24, ub = CL((t - (smash - 0.75)) / 0.75, 0, 1);
      if (t < smash) slab(c, bx0 + (bx1 - bx0) * ub, by0 + (by1 - by0) * ub * ub, 300, 44, 0.5 - ub * 0.45); else slab(c, bx1, by1, 300, 44, 0.04);
      inkShape(c, P([['M', 0, gy - 10], ['C', 300, gy - 20, 700, gy, w, gy - 8], ['L', w, h], ['L', 0, h], ['Z']]), { fill: linear(c, 0, gy - 20, 0, h, [[0, '#5a5a5e'], [1, '#18181c']]), rim: '#ffd8a8', light: [-0.4, -0.9], rimW: 4, ink: INK, inkW: 6, innerW: 2.5 });
      if (t < smash) drawRig(c, { x: 780 + t * 70, ground: gy - 4, H: 105, pose: cycle('run', t * 15), tint: '#fffaf2' });
      else { const u = t - smash; drawRig(c, { x: 850 + u * 150, hipY: gy - 220 - 600 * u + 720 * u * u, H: 105, pose: cycle('flail', t * 14), rot: u * 6, tint: '#fffaf2', headMark: true, injured: ['eF'] }); }
      if (t >= smash) { const k = CL((t - smash) / 0.7, 0, 1); PR.starburst(f, bx1, by1 - 30, 120 + 200 * k, 1 - k, '#fff2d0'); PR.debris(c, bx1, by1, k * 1.4, 3, 2.8, '#7a7468');
        c.save(); c.globalAlpha = 1 - k * 0.7; c.fillStyle = '#d8cdb6'; c.strokeStyle = INK; c.lineWidth = 3; for (let q = 0; q < 12; q++) { c.beginPath(); c.arc(bx1 + (q - 6) * 50 * (1 + k * 1.6), by1 - 20 - k * 120 - (q % 3) * 30, 40 + k * 60, 0, 7); c.fill(); c.stroke(); } c.restore(); }
      this.playT.needsUpdate = true; this.fxT.needsUpdate = true;
      const u = t - smash; let fl = [0, 0, 0, 0];
      if (u >= 0 && u < 0.32) { const a = u < 0.06 ? 0.7 * u / 0.06 : 0.7 * (1 - (u - 0.06) / 0.26); fl = [1, 0.95, 0.85, a]; }
      this.v.post.uniforms.flash.value.set(...fl);
      const sh = u > 0 && u < 0.3 ? [Math.sin(t * 90) * 22 * (1 - u / 0.3), Math.cos(t * 70) * 22 * (1 - u / 0.3)] : [Math.sin(t * 40) * 3, Math.cos(t * 33) * 3];
      this.v.draw(0, HOOK.y, sh);
    }
  })();
}
