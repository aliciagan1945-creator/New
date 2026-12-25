// TEMPLE chaser: a giant carved stone ball rolling after the runner (rotation follows the distance run), shedding pebbles and dust,
// cracking the floor. Keys on `ogre`: x (front edge), expr 'angry' (rolling) | 'happy' (slow, wobbling) | 'sleep' (jammed in the wall, cracked),
// surge (the ball bounces and slams: shockwave + cracks), burst (the trap fires: a volley of darts across the lane).
// act 'ballrun' puts the lane's stickman ON TOP of the ball, running like a log-roller (see place()).
import { P, inkShape, linear, glow, rng } from '../paint.js';
const INK = '#080502';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (u) => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);
const BR = 112; // ball radius in lane pixels

function ball(c, f, cx, cy, r, ang, cracked = 0) {
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(cx + 10, cy + r - 2, r * 0.9, 9, 0, 0, 7); c.fill();
  inkShape(c, P([['M', cx + r, cy], ['A', cx, cy, r, 0, Math.PI * 2], ['Z']]), { fill: linear(c, cx - r, cy - r, cx + r, cy + r, [[0, '#c8b88a'], [0.5, '#8a7a56'], [1, '#4a3e28']]), rim: '#fff0b8', light: [0.6, -0.8], rimW: 5, ink: INK, inkW: 4, innerW: 1.5,
    detail: (k) => { k.save(); k.translate(cx, cy); k.rotate(ang);
      k.strokeStyle = 'rgba(40,30,16,.75)'; k.lineWidth = 3; for (let q = 0; q < 3; q++) { k.beginPath(); k.arc(0, 0, r * (0.35 + q * 0.22), 0, 7); k.stroke(); }
      for (let q = 0; q < 8; q++) { const a = q * Math.PI / 4; k.beginPath(); k.moveTo(Math.cos(a) * r * 0.35, Math.sin(a) * r * 0.35); k.lineTo(Math.cos(a) * r, Math.sin(a) * r); k.stroke(); }
      k.fillStyle = 'rgba(40,30,16,.8)'; k.beginPath(); k.arc(-r * 0.12, -r * 0.08, r * 0.06, 0, 7); k.arc(r * 0.12, -r * 0.08, r * 0.06, 0, 7); k.fill(); k.fillRect(-r * 0.14, r * 0.08, r * 0.28, r * 0.05); // the carved face
      for (let q = 0; q < 8; q++) { const a = q * Math.PI / 4 + Math.PI / 8, rr = r * 0.78; k.save(); k.translate(Math.cos(a) * rr, Math.sin(a) * rr); k.rotate(a); k.strokeStyle = 'rgba(40,30,16,.7)'; k.lineWidth = 2; k.beginPath(); k.moveTo(-6, -5); k.lineTo(6, -5); k.moveTo(0, -5); k.lineTo(0, 6); k.moveTo(-5, 6); k.lineTo(5, 6); k.stroke(); k.restore(); }
      k.fillStyle = 'rgba(80,130,40,.55)'; for (let q = 0; q < 6; q++) { k.beginPath(); k.ellipse(Math.cos(q * 1.7) * r * 0.6, Math.sin(q * 2.3) * r * 0.6, 12, 6, q, 0, 7); k.fill(); }
      if (cracked) { k.strokeStyle = '#1a1208'; k.lineWidth = 3; k.beginPath(); k.moveTo(-r * 0.1, -r); k.lineTo(0, -r * 0.5); k.lineTo(-r * 0.2, -r * 0.1); k.lineTo(r * 0.1, r * 0.4); k.lineTo(0, r); k.stroke(); }
      k.restore(); k.fillStyle = 'rgba(255,250,220,.18)'; k.beginPath(); k.ellipse(cx - r * 0.35, cy - r * 0.4, r * 0.35, r * 0.2, -0.6, 0, 7); k.fill(); } });
}
function pebble(c, x, y, r, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = '#9a8a62'; c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-r, 0); c.lineTo(-r * 0.3, -r); c.lineTo(r, -r * 0.4); c.lineTo(r * 0.7, r * 0.7); c.lineTo(-r * 0.5, r * 0.8); c.closePath(); c.fill(); c.stroke(); c.restore(); }
function dart(c, x, y, dir = -1) { c.save(); c.translate(x, y); c.scale(dir, 1); c.strokeStyle = '#4a3020'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(26, 0); c.stroke(); c.fillStyle = '#c8c8b8'; c.beginPath(); c.moveTo(-6, 0); c.lineTo(2, -3); c.lineTo(2, 3); c.closePath(); c.fill(); c.fillStyle = '#c83a2a'; c.beginPath(); c.moveTo(22, 0); c.lineTo(30, -5); c.lineTo(28, 0); c.lineTo(30, 5); c.closePath(); c.fill(); c.restore(); }
function cracks(c, x0, x1, gy, seed) { const R = rng(seed); c.strokeStyle = '#1a1208'; c.lineWidth = 2; for (let k = 0; k < 6; k++) { let x = x0 + R() * (x1 - x0), y = gy + 2; c.beginPath(); c.moveTo(x, y); for (let s = 0; s < 4; s++) { x += (R() - 0.5) * 30; y += 3 + R() * 6; c.lineTo(x, y); } c.stroke(); } }

const ballPos = (o) => { const { t, og, ox, gy, scroll } = o, sw = t - og.surgeT; let hop = 0;
  if (sw >= 0 && sw < 1.0) hop = sw < 0.55 ? Math.sin(Math.PI * sw / 0.55) * 70 : Math.max(0, Math.sin(Math.PI * (sw - 0.55) / 0.3)) * 16;
  return { cx: ox - BR + (sw >= 0 && sw < 1 ? 40 * Math.sin(Math.PI * Math.min(1, sw)) : 0), cy: gy - BR - hop }; };

export function lane(c, f, o) {
  const { t, i, og, ox, gy, scroll } = o;
  if (ox < -260) return null;
  const mode = og.expr === 'happy' ? 1 : og.expr === 'sleep' ? 2 : 0;
  const { cx, cy } = ballPos(o), ang = mode === 2 ? 0.4 : (scroll + t * 60) / BR;
  if (mode === 2) { c.fillStyle = '#2a2012'; c.beginPath(); c.ellipse(cx - 30, gy - BR, BR * 0.9, BR * 1.1, 0, 0, 7); c.fill(); cracks(c, cx - BR, cx + BR, gy, 33); }
  cracks(c, -40, cx, gy, 100 + i);
  for (let k = 0; k < 6; k++) { const ph = (t * 1.2 + k / 6) % 1; c.save(); c.globalAlpha = 0.55 * (1 - ph) * (mode === 2 ? 0.3 : 1); c.fillStyle = '#b8a880'; c.beginPath(); c.arc(cx - BR * 0.6 - ph * 80, gy - 8 - ph * 30, 14 + ph * 24, 0, 7); c.fill(); c.restore(); }
  ball(c, f, cx, cy + (mode === 1 ? Math.abs(Math.sin(t * 4)) * -6 : 0), BR, ang, mode === 2 ? 1 : 0);
  if (mode !== 2) for (let k = 0; k < 6; k++) { const R = rng(i * 20 + k), ph = (t * (1.4 + R()) + R()) % 1; pebble(c, cx + BR * 0.6 + ph * 70, gy - 8 - Math.sin(ph * Math.PI) * (20 + R() * 30), 3 + R() * 3, t * 8 + k); }
  const sw = t - og.surgeT;
  if (sw >= 0.5 && sw < 1.2) { const k = (sw - 0.5) / 0.7; c.save(); c.globalAlpha = 1 - k; c.strokeStyle = '#fff4d0'; c.lineWidth = 4; c.beginPath(); c.ellipse(cx, gy, 60 + 260 * k, 10 + 18 * k, 0, Math.PI, 0); c.stroke(); c.restore(); cracks(c, cx - 40, cx + 240, gy, 200 + Math.floor(og.surgeT));
    for (let q = 0; q < 8; q++) pebble(c, cx + (q - 3) * 30 * (1 + k * 2), gy - 6 - Math.sin(k * Math.PI) * (30 + (q % 3) * 14), 4, k * 9 + q); }
  const bu = t - og.burstT;
  if (bu >= 0 && bu < 1.1) for (let q = 0; q < 7; q++) { const u = (bu - q * 0.06) / 0.7; if (u < 0 || u > 1) continue; dart(c, 920 - u * 980, 60 + q * 24 + (q % 2) * 8, 1); }
  return null;
}
export function shake(og, t) { const sw = t - og.surgeT; let a = 1.6; if (sw > 0.5 && sw < 0.75) a = 9 * (1 - (sw - 0.5) / 0.25); return [Math.sin(t * 80) * a, Math.cos(t * 67) * a]; }

// 'ballrun': the stickman log-rolls on top of the ball
export function place(st, t, o) {
  if (st.act !== 'ballrun') return null;
  const { cx, cy } = ballPos({ ...o, scroll: 0 }), k = ease((t - st.actT) / 0.5);
  return { sx: st.sxFrom + (cx + BR + 34 - st.sxFrom) * k, lift: 0 };
}

// ---------------------------------------------------------------- acts
export const acts = {
  idol: (t) => { const ph = t * 15, leg = (p) => { const a = .2 + .6 * Math.sin(p); return [a, a - 1.1 * Math.max(0, -Math.cos(p - .4))]; }; const [tF, sF] = leg(ph), [tB, sB] = leg(ph + Math.PI); return { lean: 0.15, aF: 2.8, bF: 3.2, aB: -2.8, bB: -3.2, tF, sF, tB, sB }; },
  grab: (t) => ({ lean: 0.4, aF: 1.6 + 0.1 * Math.sin(t * 6), bF: 1.5, aB: -0.4, bB: -0.2, tF: 0.2, sF: -0.1, tB: -0.3, sB: -0.2 }),
  ballrun: (t) => cycleRun(t * 18),
  hang: (t) => ({ lean: 0, aF: 2.9 + 0.05 * Math.sin(t * 3), bF: 3.05, aB: -2.9 - 0.05 * Math.sin(t * 3), bB: -3.05, tF: 0.2 + 0.25 * Math.sin(t * 2.2), sF: -0.3, tB: -0.15 + 0.25 * Math.sin(t * 2.2 + 1), sB: -0.4 }),
  flat: (t) => ({ lean: 0, aF: 1.57, bF: 1.57, aB: -1.57, bB: -1.57, tF: 0.35, sF: 0, tB: -0.35, sB: 0 }),
  meditate: (t) => ({ lean: 0, aF: 0.9, bF: 0.3, aB: -0.9, bB: -0.3, tF: 1.5, sF: -2.6, tB: -1.5, sB: 2.6 }),
  wave: (t) => ({ lean: 0, aF: 2.6 + 0.35 * Math.sin(t * 12), bF: 3.0, aB: -0.2, bB: -0.1, tF: 0.08, sF: 0.05, tB: -0.08, sB: -0.05 }),
};
function cycleRun(ph) { const leg = (p) => { const a = .2 + .6 * Math.sin(p); return [a, a - 1.1 * Math.max(0, -Math.cos(p - .4))]; }; const [tF, sF] = leg(ph), [tB, sB] = leg(ph + Math.PI); return { lean: 0.05, aF: 1.6 + 0.6 * Math.sin(ph), bF: 2.2, aB: -1.6 - 0.6 * Math.sin(ph), bB: -2.2, tF, sF, tB, sB }; }

// ---------------------------------------------------------------- props
function jeep(c, f, x, gy, t) { inkShape(c, P([['M', x - 80, gy - 8], ['L', x - 80, gy - 44], ['L', x - 30, gy - 46], ['L', x - 16, gy - 70], ['L', x + 30, gy - 70], ['L', x + 30, gy - 46], ['L', x + 80, gy - 40], ['L', x + 82, gy - 8], ['Z']]), { fill: '#7a8a4a', rim: '#ffe0a0', light: [0.75, -0.66], rimW: 3, ink: INK, inkW: 3, innerW: 1.2,
  detail: (k) => { k.fillStyle = '#c8e0f0'; k.fillRect(x - 12, gy - 66, 36, 16); k.fillStyle = '#5a6a32'; k.fillRect(x - 80, gy - 30, 162, 6); k.fillStyle = '#ffe08a'; k.beginPath(); k.arc(x + 76, gy - 32, 5, 0, 7); k.fill(); } });
  c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(x - 50, gy - 6, 14, 0, 7); c.arc(x + 52, gy - 6, 14, 0, 7); c.fill(); c.fillStyle = '#6a6a6a'; c.beginPath(); c.arc(x - 50, gy - 6, 5, 0, 7); c.arc(x + 52, gy - 6, 5, 0, 7); c.fill(); glow(f, x + 76, gy - 32, 40, '#ffe08a', 0.5); }
function vine(c, f, x, gy, t, lift) { const sway = Math.sin(t * 1.4) * 4; c.strokeStyle = '#000'; c.lineWidth = 8; c.beginPath(); c.moveTo(x - 10, -10); c.quadraticCurveTo(x - 4 + sway, (gy - lift - 150) * 0.5, x + sway, gy - lift - 150); c.stroke(); c.strokeStyle = '#5aa83a'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 10, -10); c.quadraticCurveTo(x - 4 + sway, (gy - lift - 150) * 0.5, x + sway, gy - lift - 150); c.stroke();
  c.fillStyle = '#3a7a2a'; for (let k = 1; k < 6; k++) { const y = (gy - lift - 150) * k / 6; c.beginPath(); c.ellipse(x - 6 + (k % 2 ? 6 : -6) + sway * k / 6, y, 6, 3, k % 2 ? 0.5 : -0.5, 0, 7); c.fill(); } }
function chasm(c, f, x, gy) { c.fillStyle = linear(c, 0, gy, 0, 264, [[0, '#1a2a2a'], [1, '#050a0a']]); c.fillRect(x - 70, gy - 2, 140, 40); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x - 70, gy - 2, 140, 40);
  c.strokeStyle = '#5a3a1e'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 70, gy + 6); c.quadraticCurveTo(x - 50, gy + 30, x - 36, gy + 44); c.moveTo(x + 70, gy + 6); c.quadraticCurveTo(x + 50, gy + 30, x + 40, gy + 44); c.stroke(); }
function snake(c, f, x, gy, t) { c.strokeStyle = '#4aa83a'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); for (let k = 0; k <= 10; k++) { const xx = x - 50 + k * 8, yy = gy - 4 - Math.sin(k * 0.9 + t * 4) * 4 - (k > 7 ? (k - 7) * 8 : 0); k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke();
  c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#4aa83a'; c.beginPath(); c.ellipse(x + 34, gy - 30, 9, 6, -0.3, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#000'; c.beginPath(); c.arc(x + 37, gy - 32, 1.8, 0, 7); c.fill();
  c.strokeStyle = '#e83a3a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 42, gy - 29); c.lineTo(x + 50, gy - 28 + Math.sin(t * 20) * 2); c.stroke(); }
function spikes(c, f, x, gy, t, at) { const k = at == null ? 1 : clamp((t - at) / 0.12, 0, 1) * (t - at < 1.4 ? 1 : clamp(1 - (t - at - 1.4) / 0.3, 0, 1)); if (k <= 0) return; c.fillStyle = '#c8c8b8'; c.strokeStyle = INK; c.lineWidth = 1.5; for (let q = 0; q < 6; q++) { const sx = x - 30 + q * 12; c.beginPath(); c.moveTo(sx - 5, gy + 2); c.lineTo(sx, gy + 2 - 28 * k); c.lineTo(sx + 5, gy + 2); c.closePath(); c.fill(); c.stroke(); } }
export function prop(c, f, p, x, gy, t, st) {
  if (p.k === 'jeep') jeep(c, f, x, gy, t);
  if (p.k === 'vine') vine(c, f, x, gy, t, p.lift || 0);
  if (p.k === 'chasm') chasm(c, f, x, gy);
  if (p.k === 'snake') snake(c, f, x, gy, t);
  if (p.k === 'spikes') spikes(c, f, x, gy, t, p.at2);
}
export function hand(c, f, p, J, st, t) {
  const h = J.hF, fl = st.flip ? -1 : 1, hd = J.head;
  if (p.k === 'hat') { c.fillStyle = '#b8945a'; c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); c.ellipse(hd[0], hd[1] - 8, 22, 5, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(hd[0] - 12, hd[1] - 9); c.quadraticCurveTo(hd[0], hd[1] - 30, hd[0] + 12, hd[1] - 9); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#4a2a1a'; c.fillRect(hd[0] - 12, hd[1] - 14, 24, 4); }
  if (p.k === 'idol') { const mx = st.act === 'idol' ? (J.hF[0] + J.hB[0]) / 2 : h[0], my = st.act === 'idol' ? Math.min(J.hF[1], J.hB[1]) - 14 : h[1] - 12;
    inkShape(c, P([['M', mx - 9, my + 14], ['L', mx - 7, my], ['C', mx - 12, my - 6, mx - 8, my - 18, mx, my - 18], ['C', mx + 8, my - 18, mx + 12, my - 6, mx + 7, my], ['L', mx + 9, my + 14], ['Z']]), { fill: '#ffc82a', rim: '#fff4b0', light: [0.5, -0.86], rimW: 2, ink: '#000', inkW: 2, innerW: 0.8,
      detail: (k) => { k.fillStyle = '#8a5a0a'; k.fillRect(mx - 5, my - 11, 3, 3); k.fillRect(mx + 2, my - 11, 3, 3); k.fillRect(mx - 3, my - 5, 6, 2); } }); glow(f, mx, my - 2, 34, '#ffd84a', 0.75); }
  if (p.k === 'torch') { c.strokeStyle = '#4a3020'; c.lineWidth = 4; c.beginPath(); c.moveTo(h[0], h[1] + 6); c.lineTo(h[0] + fl * 4, h[1] - 18); c.stroke(); const fx = h[0] + fl * 4, fy = h[1] - 20; c.fillStyle = '#ff9a2a'; c.beginPath(); c.moveTo(fx - 6, fy); c.quadraticCurveTo(fx - 7, fy - 12 - Math.sin(t * 20) * 2, fx, fy - 22); c.quadraticCurveTo(fx + 7, fy - 12, fx + 6, fy); c.fill(); glow(f, fx, fy - 8, 50, '#ff9a3a', 0.8); }
  if (p.k === 'banana') { c.save(); c.translate(h[0], h[1] - 6); c.rotate(-0.4 * fl); c.fillStyle = '#ffe04a'; c.strokeStyle = '#000'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, -6, 12, 0.3, 2.6); c.arc(0, -10, 12, 2.4, 0.5, true); c.closePath(); c.fill(); c.stroke(); c.restore(); }
}
export function overlay(c, f, { t, J, st }) {
  if (st.act === 'flat') for (let q = 0; q < 3; q++) { const a = t * 5 + q * 2.09; c.fillStyle = '#ffe04a'; c.strokeStyle = '#000'; c.lineWidth = 1.2; const sx = J.head[0] + Math.cos(a) * 18, sy = J.head[1] - 22 + Math.sin(a) * 5; c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 2.5 : 6, aa = k * 0.628; c.lineTo(sx + Math.cos(aa) * r, sy + Math.sin(aa) * r); } c.closePath(); c.fill(); c.stroke(); }
  if (st.act === 'hang') { const hx = (J.hF[0] + J.hB[0]) / 2, hy = Math.min(J.hF[1], J.hB[1]); c.strokeStyle = '#000'; c.lineWidth = 8; c.beginPath(); c.moveTo(hx - 14, -20); c.quadraticCurveTo(hx - 4, hy * 0.5, hx, hy + 4); c.stroke(); c.strokeStyle = '#5aa83a'; c.lineWidth = 5; c.stroke(); }
  if (st.act === 'hang') for (const dx of [-14, 18]) { const ph = (t * 1.5 + dx) % 1; c.fillStyle = '#c1dafa'; c.beginPath(); c.ellipse(J.head[0] + dx, J.head[1] - 8 + ph * 26, 3, 4.5, 0, 0, 7); c.fill(); }
}

// ---------------------------------------------------------------- hook: the ball bursts out of the temple door and bounces down the steps (0 – 1.8 s)
export function makeHook(A) {
  const { View, makeCanvas, tex, HOOK, FILM, drawRig, cycle, PR, clamp: CL } = A;
  return new (class {
    constructor() {
      const w = HOOK.w, h = HOOK.h; this.v = new View(w, h);
      const stat = (fn, z, add, ord) => { const [cv, x] = makeCanvas(w, h); fn(x, w, h); return this.v.card(tex(cv), z, add, ord); };
      stat((c) => { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#0a1a0c'], [0.5, '#24481e'], [1, '#6a8a40']]); c.fillRect(0, 0, w, h); const R = rng(101);
        c.fillStyle = 'rgba(255,240,180,.1)'; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(100 + k * 180, 0); c.lineTo(160 + k * 180, 0); c.lineTo(300 + k * 180, h); c.lineTo(200 + k * 180, h); c.fill(); }
        stoneBlocks(c, 40, 160, 640, 780, '#5e5a40', R, 80, 36); c.fillStyle = '#0e0a06'; c.fillRect(180, 420, 360, 520); c.beginPath(); c.arc(360, 420, 180, Math.PI, 0); c.fill();
        c.fillStyle = '#6a6a4a'; c.beginPath(); c.ellipse(360, 260, 150, 90, 0, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.fillStyle = '#1a140c'; c.fillRect(270, 230, 50, 22); c.fillRect(400, 230, 50, 22); c.fillRect(300, 300, 120, 18);
        for (let k = 0; k < 5; k++) { c.fillStyle = k % 2 ? '#6a6a4a' : '#5a5a3e'; c.fillRect(0, 940 + k * 26, w, 26); c.strokeStyle = 'rgba(0,0,0,.4)'; c.strokeRect(0, 940 + k * 26, w, 26); } vines(c, w, R, 30); }, -60, false, 10);
      [this.playC, this.play] = makeCanvas(w, h); [this.fxC, this.fx] = makeCanvas(w, h);
      this.playT = tex(this.playC); this.fxT = tex(this.fxC); this.v.card(this.playT, 0, false, 500); this.v.card(this.fxT, 0.5, true, 900);
      this.v.setPost({ expo: 1.12, tint: [0.96, 1.0, 0.86], tintAmt: 0.16, vig: 0.62, focus: [0.5, 0.5], bloom: 0.8, sat: 1.05, lift: 0.0, fadeBottom: 200, fadeTop: 30 });
    }
    frame(t) {
      const c = this.play, f = this.fx, w = HOOK.w, h = HOOK.h, gy = 1070, smash = FILM.hook.smash;
      c.clearRect(0, 0, w, h); f.clearRect(0, 0, w, h);
      // the ball: rolls out of the doorway, bounces, slams down right behind the runner
      const r = 230; let bx, by; if (t < smash) { const u = t / smash; bx = 360 + 220 * u; by = 700 + (gy - r - 700) * u - Math.sin(u * Math.PI) * 160; } else { const u = t - smash; bx = 580 + u * 90; by = gy - r - Math.max(0, Math.sin(Math.PI * u / 0.4)) * 40 * (u < 0.4 ? 1 : 0); }
      for (let k = 0; k < 10; k++) { const R = rng(800 + k), ph = (t * 1.4 + R()) % 1; c.save(); c.globalAlpha = 0.6 * (1 - ph); c.fillStyle = '#b8a880'; c.beginPath(); c.arc(bx - 200 - ph * 160 + R() * 100, gy - 30 - ph * 80, 40 + ph * 50, 0, 7); c.fill(); c.restore(); }
      ball(c, f, bx, by, r, t * 4);
      inkShape(c, P([['M', 0, gy - 10], ['C', 300, gy - 20, 700, gy, w, gy - 8], ['L', w, h], ['L', 0, h], ['Z']]), { fill: linear(c, 0, gy - 20, 0, h, [[0, '#7a7a5a'], [1, '#24201a']]), rim: '#fff0b0', light: [-0.4, -0.9], rimW: 4, ink: INK, inkW: 6, innerW: 2.5 });
      if (t < smash) drawRig(c, { x: 830 + t * 50, ground: gy - 4, H: 105, pose: cycle('run', t * 15), tint: '#fffaf0' });
      else { const u = t - smash; drawRig(c, { x: 880 + u * 130, hipY: gy - 220 - 600 * u + 720 * u * u, H: 105, pose: cycle('flail', t * 14), rot: u * 6, tint: '#fffaf0', headMark: true, injured: ['eF'] }); }
      if (t >= smash) { const k = CL((t - smash) / 0.6, 0, 1); PR.starburst(f, bx + 120, gy - 30, 120 + 200 * k, 1 - k, '#fff4d0'); PR.debris(c, bx + 100, gy - 10, k * 1.4, 3, 2.8, '#6a5a3a');
        c.save(); c.globalAlpha = 1 - k; c.strokeStyle = '#fff4d0'; c.lineWidth = 8; c.beginPath(); c.ellipse(bx, gy, 200 + 500 * k, 30 + 40 * k, 0, Math.PI, 0); c.stroke(); c.restore(); cracks(c, bx - 200, bx + 400, gy, 55); }
      this.playT.needsUpdate = true; this.fxT.needsUpdate = true;
      const u = t - smash; let fl = [0, 0, 0, 0];
      if (u >= 0 && u < 0.32) { const a = u < 0.06 ? 0.7 * u / 0.06 : 0.7 * (1 - (u - 0.06) / 0.26); fl = [1, 0.95, 0.8, a]; }
      this.v.post.uniforms.flash.value.set(...fl);
      const sh = u > 0 && u < 0.3 ? [Math.sin(t * 90) * 24 * (1 - u / 0.3), Math.cos(t * 70) * 24 * (1 - u / 0.3)] : [Math.sin(t * 40) * 3, Math.cos(t * 33) * 3];
      this.v.draw(0, HOOK.y, sh);
    }
  })();
}
function stoneBlocks(c, x, y, wd, ht, col, R, bw, bh) { c.fillStyle = col; c.fillRect(x, y, wd, ht); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; for (let r = 0; r * bh < ht; r++) { c.beginPath(); c.moveTo(x, y + r * bh); c.lineTo(x + wd, y + r * bh); c.stroke(); for (let q = (r % 2) * bw / 2; q < wd; q += bw) { c.beginPath(); c.moveTo(x + q, y + r * bh); c.lineTo(x + q, y + r * bh + bh); c.stroke(); } } c.fillStyle = 'rgba(80,130,40,.5)'; for (let i = 0; i < wd / 20; i++) { c.beginPath(); c.ellipse(x + R() * wd, y + R() * ht, 12 + R() * 14, 4 + R() * 4, 0, 0, 7); c.fill(); } }
function vines(c, W, R, n) { c.strokeStyle = '#2a5a1e'; c.lineWidth = 5; for (let i = 0; i < n; i++) { const x = R() * W, len = 80 + R() * 300; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 20, len * 0.3, x - 20, len * 0.6, x + 8, len); c.stroke(); } }
