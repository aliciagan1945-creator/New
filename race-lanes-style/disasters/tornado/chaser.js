// TORNADO chaser: a twisting rope funnel dropping out of a wall cloud, with orbiting debris (boards, a cow, a car, a mailbox, a tyre),
// a churning dust skirt and wind streaks. Keys on `ogre`: x (front edge), expr 'angry' (fat, violent) | 'happy' (slim, playful) | 'sleep' (roping out),
// surge (flings a piece of debris at the runner), pull (suction: streaks and leaves are dragged in).
// act 'orbit' puts the lane's stickman into the funnel, circling it (see place()).
import { P, inkShape, linear, glow, rng } from '../paint.js';
const INK = '#050605';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (u) => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);

// ---------------------------------------------------------------- debris pieces (drawn at the origin, unit ≈ 1 lane pixel)
function board(c, s) { c.fillStyle = '#9a6a3a'; c.strokeStyle = INK; c.lineWidth = 2; c.fillRect(-22 * s, -4 * s, 44 * s, 8 * s); c.strokeRect(-22 * s, -4 * s, 44 * s, 8 * s); c.fillStyle = '#222'; c.fillRect(-16 * s, -1, 2, 2); c.fillRect(14 * s, -1, 2, 2); }
function cow(c, s) { c.save(); c.scale(s, s); inkShape(c, P([['M', -18, -8], ['C', -18, -16, 14, -16, 16, -8], ['L', 16, 6], ['C', 16, 10, -18, 10, -18, 6], ['Z']]), { fill: '#f4f0e8', ink: INK, inkW: 2,
  detail: (k) => { k.fillStyle = '#1a1a1a'; k.beginPath(); k.ellipse(-6, -4, 6, 5, 0.3, 0, 7); k.ellipse(9, 2, 4, 3, 0, 0, 7); k.fill(); } });
  c.fillStyle = '#f4f0e8'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.ellipse(22, -10, 7, 6, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#f0a8a8'; c.beginPath(); c.ellipse(27, -8, 3.5, 3, 0, 0, 7); c.fill();
  c.fillStyle = '#000'; c.beginPath(); c.arc(21, -12, 1.6, 0, 7); c.fill(); c.lineWidth = 3; for (const lx of [-14, -6, 6, 13]) { c.beginPath(); c.moveTo(lx, 8); c.lineTo(lx + 2, 17); c.stroke(); } c.restore(); }
function car(c, s) { c.save(); c.scale(s, s); inkShape(c, P([['M', -26, 6], ['L', -24, -4], ['L', -12, -6], ['L', -6, -14], ['L', 12, -14], ['L', 18, -6], ['L', 26, -4], ['L', 26, 6], ['Z']]), { fill: '#d0402a', ink: INK, inkW: 2, detail: (k) => { k.fillStyle = '#a8d8f0'; k.fillRect(-4, -12, 7, 6); k.fillRect(5, -12, 8, 6); } });
  c.fillStyle = '#111'; c.beginPath(); c.arc(-14, 7, 5, 0, 7); c.arc(15, 7, 5, 0, 7); c.fill(); c.restore(); }
function mailbox(c, s) { c.save(); c.scale(s, s); c.fillStyle = '#2a5ab0'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, 4); c.lineTo(-10, -4); c.arc(0, -4, 10, Math.PI, 0); c.lineTo(10, 4); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#e83a2a'; c.fillRect(8, -12, 3, 9); c.fillStyle = '#6a4a2a'; c.fillRect(-2, 4, 4, 16); c.restore(); }
function tyre(c, s) { c.strokeStyle = '#111'; c.lineWidth = 6 * s; c.beginPath(); c.arc(0, 0, 9 * s, 0, 7); c.stroke(); c.strokeStyle = '#555'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 6 * s, 0, 7); c.stroke(); }
function roof(c, s) { c.fillStyle = '#8a8a90'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-20 * s, 0); c.lineTo(20 * s, -6 * s); c.lineTo(22 * s, 2 * s); c.lineTo(-18 * s, 8 * s); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#6a6a70'; for (let k = -12; k < 20; k += 8) { c.beginPath(); c.moveTo(k * s, -1 * s - k * 0.15 * s); c.lineTo(k * s + 2, 7 * s - k * 0.15 * s); c.stroke(); } }
export const DEBRIS = { board, cow, car, mailbox, tyre, roof };
const KINDS = ['board', 'cow', 'board', 'roof', 'mailbox', 'tyre', 'car', 'board'];

// ---------------------------------------------------------------- the funnel
function axisX(base, y, top, gy, t, i, sway) { const v = (y - top) / (gy - top); return base + Math.sin(t * 1.3 + i + v * 2.6) * 18 * sway * v + Math.sin(t * 0.7 + i) * 10 * sway - (1 - v) * 30; }
function funnel(c, f, { base, gy, top, t, i, fat, sway, alpha = 1 }) {
  const rad = (v) => (12 + (fat * 96) * Math.pow(1 - v, 1.6) + 6 * v) * (1 + 0.06 * Math.sin(t * 7 + v * 9));
  const N = 24, L = [], R = [];
  for (let k = 0; k <= N; k++) { const v = k / N, y = top + (gy - top) * v, ax = axisX(base, y, top, gy, t, i, sway), r = rad(v); L.push([ax - r, y]); R.push([ax + r, y]); }
  // wall cloud
  c.save(); c.globalAlpha = alpha; c.fillStyle = '#1e2622'; for (let k = 0; k < 8; k++) { const x = base - 260 + k * 70 + Math.sin(t * 0.8 + k) * 8; c.beginPath(); c.ellipse(x, top - 18 + Math.sin(k * 1.7) * 6, 70, 26, 0, 0, 7); c.fill(); }
  c.fillStyle = '#2e3832'; c.beginPath(); c.ellipse(axisX(base, top, top, gy, t, i, sway), top - 6, fat * 150 + 40, 22, 0, 0, 7); c.fill(); c.restore();
  const path = [['M', ...L[0]]]; for (let k = 1; k <= N; k++) path.push(['L', ...L[k]]); for (let k = N; k >= 0; k--) path.push(['L', ...R[k]]); path.push(['Z']);
  c.save(); c.globalAlpha = alpha;
  inkShape(c, P(path), { fill: linear(c, 0, top, 0, gy, [[0, '#b4bcb2'], [0.55, '#a89c80'], [1, '#8e7a56']]), rim: '#ffffff', light: [-0.7, -0.7], rimW: 3, ink: INK, inkW: 3, innerW: 1,
    detail: (k) => { // spiral bands racing around the funnel
      for (let b = 0; b < 16; b++) { const v = ((b / 16) + t * 0.12) % 1, y = top + (gy - top) * v, ax = axisX(base, y, top, gy, t, i, sway), r = rad(v), ph = t * 9 + b * 1.3;
        k.strokeStyle = b % 2 ? 'rgba(40,44,38,.6)' : 'rgba(255,255,250,.55)'; k.lineWidth = 3 + (1 - v) * 5; k.beginPath(); k.ellipse(ax, y, r, 4 + r * 0.12, -0.08, ph % 6.28, ph % 6.28 + 2.2); k.stroke(); }
      k.fillStyle = 'rgba(0,0,0,.18)'; for (let q = 0; q < N; q++) { const v = q / N, y = top + (gy - top) * v; k.fillRect(axisX(base, y, top, gy, t, i, sway) + rad(v) * 0.35, y, rad(v) * 0.65, (gy - top) / N + 1); }
    } });
  c.restore();
  return { ax: (y) => axisX(base, y, top, gy, t, i, sway), rad: (y) => rad((y - top) / (gy - top)) };
}
function dustSkirt(c, f, x, gy, t, s, alpha = 1) { c.save(); c.globalAlpha = alpha; for (let k = 0; k < 14; k++) { const ph = (t * 0.9 + k / 14) % 1, a = k * 2.4 + t * 6, r = (26 + 70 * ph) * s; c.fillStyle = k % 3 ? 'rgba(120,104,76,.6)' : 'rgba(80,70,52,.7)';
  c.beginPath(); c.arc(x + Math.cos(a) * r, gy - 8 - ph * 40 * s + Math.sin(a) * 6, (12 + 18 * ph) * s, 0, 7); c.fill(); } c.restore(); }

export function lane(c, f, o) {
  const { t, i, og, ox, gy } = o;
  if (ox < -260) return null;
  const mode = og.expr === 'happy' ? 1 : og.expr === 'sleep' ? 2 : 0, fat = mode === 2 ? 0.22 : mode ? 0.62 : 1, sway = mode === 2 ? 2.2 : 1;
  const sw = t - og.surgeT, lunge = sw >= 0 && sw < 0.9 ? 50 * Math.sin(Math.PI * sw / 0.9) : 0;
  const base = ox - 30 + lunge, top = 4;
  const orbit = (k, behind) => { // debris circling the funnel; z<0 = behind it
    for (let n = 0; n < 7; n++) { const R = rng(i * 90 + n), v = 0.15 + 0.7 * R(), y = top + (gy - top) * v, ph = t * (2.4 + R()) + R() * 6.28, z = Math.sin(ph);
      if ((z < 0) !== behind) continue; const ax = axisX(base, y, top, gy, t, i, sway), r = (12 + fat * 96 * Math.pow(1 - v, 1.6)) * 1.35 + 14;
      c.save(); c.translate(ax + Math.cos(ph) * r, y + z * 8 - Math.sin(t * 2 + n) * 6); c.rotate(t * (3 + R() * 4) + n); c.globalAlpha = behind ? 0.6 : 1; DEBRIS[KINDS[n % KINDS.length]](c, (0.85 + 0.35 * R()) * (behind ? 0.8 : 1)); c.restore(); }
  };
  orbit(0, true);
  dustSkirt(c, f, base, gy, t, 0.6 + fat * 0.6);
  funnel(c, f, { base, gy, top, t, i, fat, sway, alpha: mode === 2 ? 0.75 : 1 });
  orbit(0, false);
  dustSkirt(c, f, base + 10, gy + 4, t + 0.5, 0.5 + fat * 0.4, 0.8);
  // wind streaks across the lane
  c.save(); c.strokeStyle = 'rgba(220,230,220,.35)'; c.lineWidth = 2; for (let k = 0; k < 10; k++) { const R = rng(i * 7 + k), ph = (t * (1.4 + R()) + R()) % 1, y = 30 + R() * 190, x = 900 - ph * 1100; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 40, y - 6, x - 90 - R() * 60, y + 2); c.stroke(); } c.restore();
  // suction: streaks and leaves dragged into the funnel
  const pu = t - og.pullT;
  if (pu >= 0 && pu < 2.2) { const a = pu < 0.3 ? pu / 0.3 : pu > 1.8 ? (2.2 - pu) / 0.4 : 1; c.save(); for (let k = 0; k < 22; k++) { const R = rng(i * 40 + k), ph = (pu * (1.3 + R()) + R()) % 1, y0 = 40 + R() * 190, x0 = 920 - R() * 200, x = x0 + (base - x0) * ease(ph), y = y0 + (gy * 0.5 - y0) * ph * 0.4;
    c.globalAlpha = a * (1 - ph); c.strokeStyle = 'rgba(230,236,226,.8)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 50 + 60 * (1 - ph), y); c.stroke(); c.fillStyle = k % 2 ? '#7a8a3a' : '#9a7a3a'; c.beginPath(); c.ellipse(x - 10, y + 6, 4, 2, t * 9 + k, 0, 7); c.fill(); } c.restore(); }
  // flung debris: a board/tyre/mailbox spirals out of the funnel and lands in front
  if (sw >= 0.15 && sw < 1.6) { const R = rng(i * 13 + Math.floor(og.surgeT * 10)), kind = ['board', 'mailbox', 'tyre', 'roof'][Math.floor(R() * 4)], u = clamp((sw - 0.15) / 0.7, 0, 1), x0 = base + 40, y0 = 90, x1 = 330 + R() * 160, y1 = gy - 6;
    const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 60;
    c.save(); c.translate(x, u >= 1 ? y1 : y); c.rotate(u >= 1 ? 0.2 : sw * 14); DEBRIS[kind](c, 1.1); c.restore();
    if (u >= 1) { const k = (sw - 0.85) / 0.4; if (k < 1) { c.save(); c.globalAlpha = 1 - k; c.fillStyle = 'rgba(120,100,70,.7)'; for (let q = 0; q < 6; q++) { c.beginPath(); c.arc(x1 + (q - 2.5) * 12 * (1 + k * 2), y1 - 4 - k * 20, 6 + k * 10, 0, 7); c.fill(); } c.restore(); } } }
  return null;
}
export function shake(og, t) { const sw = t - og.surgeT, pu = t - og.pullT; let a = 1.2; if (sw > 0.82 && sw < 1.0) a = 6; if (pu > 0 && pu < 2) a = Math.max(a, 3.5); return [Math.sin(t * 70) * a, Math.cos(t * 61) * a]; }

// the 'orbit' act: the lane's stickman whirls around the funnel at mid-height
export function place(st, t, { gy, og, ox, i }) {
  if (st.act !== 'orbit') return null;
  const k = ease((t - st.actT) / 0.6), fat = og.expr === 'happy' ? 0.62 : 1, base = ox - 30, y = gy - 80 - 18 * Math.sin(t * 1.3), r = (12 + fat * 96 * Math.pow(1 - (y - 4) / (gy - 4), 1.6)) * 0.9 + 26, ph = t * 3.2;
  const tx = axisX(base, y, 4, gy, t, i, 1) + Math.cos(ph) * r;
  return { sx: st.sxFrom + (tx - st.sxFrom) * k, lift: (gy - y) * k, rot: k * (t - st.actT) * 5 };
}

// ---------------------------------------------------------------- acts
export const acts = {
  orbit: (t) => ({ lean: 0, aF: 2.6 + 0.4 * Math.sin(t * 9), bF: 2.9, aB: -2.6 + 0.4 * Math.cos(t * 9), bB: -2.9, tF: 0.6 + 0.3 * Math.sin(t * 7), sF: -0.5, tB: -0.6, sB: -0.4 }),
  film: (t) => ({ lean: -0.08, aF: 1.55, bF: 1.75, aB: 1.35, bB: 1.85, tF: 0.12, sF: 0.05, tB: -0.12, sB: -0.05 }),
  brace: (t) => ({ lean: 0.55 + 0.05 * Math.sin(t * 13), aF: 2.2, bF: 2.6, aB: -2.0, bB: -2.4, tF: 0.6, sF: -0.4, tB: -0.5, sB: -0.1 }),
  grab: (t) => { const s = Math.sin(t * 11); return { lean: 0.25, aF: 2.6 + 0.3 * s, bF: 2.8, aB: 2.3 - 0.3 * s, bB: 2.6, tF: 0.6 + 0.4 * s, sF: -0.6, tB: -0.6 + 0.4 * s, sB: -0.6 }; },
  kite: (t) => ({ lean: -0.1, aF: 2.5 + 0.1 * Math.sin(t * 4), bF: 2.6, aB: -0.3, bB: -0.2, tF: 0.12, sF: 0.05, tB: -0.12, sB: -0.05 }),
  hay: (t) => ({ lean: 0, aF: 2.6 + 0.3 * Math.sin(t * 8), bF: 3.0, aB: -2.6 - 0.3 * Math.sin(t * 8), bB: -3.0, tF: 0.4, sF: 0, tB: -0.4, sB: 0 }),
  dizzy: (t) => ({ lean: 0.2 * Math.sin(t * 3), aF: 0.8, bF: 1.0, aB: -0.8, bB: -1.0, tF: 0.15 + 0.1 * Math.sin(t * 3), sF: 0, tB: -0.15, sB: 0 }),
  wave: (t) => ({ lean: 0, aF: 2.6 + 0.35 * Math.sin(t * 12), bF: 3.0, aB: -0.2, bB: -0.1, tF: 0.08, sF: 0.05, tB: -0.08, sB: -0.05 }),
};

// ---------------------------------------------------------------- props
function cellar(c, f, x, gy, t, open) { // storm-cellar doors in a grass mound (the finish)
  inkShape(c, P([['M', x - 90, gy + 2], ['C', x - 70, gy - 34, x + 70, gy - 34, x + 90, gy + 2], ['Z']]), { fill: '#5a8a3a', rim: '#ffe8a8', light: [0.75, -0.66], rimW: 3, ink: INK, inkW: 3, innerW: 1 });
  const dw = 34; for (const s of [-1, 1]) { c.save(); c.translate(x + s * 2, gy - 18); if (open) c.scale(1, 1); inkShape(c, P([['M', 0, 0], ['L', s * dw, 4], ['L', s * dw, 18], ['L', 0, 18], ['Z']]), { fill: '#8a5a2e', ink: INK, inkW: 2.5,
    detail: (k) => { k.strokeStyle = '#5a3a1e'; k.lineWidth = 1.5; for (let q = 1; q < 4; q++) { k.beginPath(); k.moveTo(s * q * dw / 4, 2); k.lineTo(s * q * dw / 4, 18); k.stroke(); } } }); c.restore(); }
  c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(x - 8, gy - 8, 2.5, 0, 7); c.arc(x + 8, gy - 8, 2.5, 0, 7); c.fill();
  c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 2; c.fillRect(x + 50, gy - 60, 58, 22); c.strokeRect(x + 50, gy - 60, 58, 22); c.fillStyle = '#c03a2a'; c.font = '700 13px Oswald'; c.fillText('SHELTER', x + 54, gy - 44); c.fillStyle = '#6a4a2a'; c.fillRect(x + 77, gy - 38, 4, 38);
  glow(f, x, gy - 10, 90, '#ffe8a8', 0.25);
}
function turbineBase(c, f, x, gy, t) { c.strokeStyle = '#e4e8e4'; c.lineWidth = 10; c.beginPath(); c.moveTo(x, gy + 2); c.lineTo(x, gy - 220); c.stroke(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  const ang = 0.4 + Math.sin(t * 0.6) * 0.05; for (let k = 0; k < 3; k++) { c.save(); c.translate(x, gy - 220); c.rotate(ang + k * 2.094); c.fillStyle = '#f2f4f2'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); c.lineTo(2, 120); c.lineTo(-2, 120); c.closePath(); c.fill(); c.stroke(); c.restore(); } }
function hay(c, f, x, gy) { inkShape(c, P([['M', x - 46, gy + 2], ['C', x - 46, gy - 40, x + 46, gy - 40, x + 46, gy + 2], ['Z']]), { fill: '#e8c25a', rim: '#fff4c0', light: [0.6, -0.8], rimW: 3, ink: INK, inkW: 2.5, innerW: 1,
  detail: (k) => { k.strokeStyle = '#b8902a'; k.lineWidth = 1.5; for (let q = 0; q < 14; q++) { k.beginPath(); k.moveTo(x - 40 + q * 6, gy); k.lineTo(x - 38 + q * 6 + 4, gy - 26 + Math.abs(q - 7) * 2.5); k.stroke(); } } }); }
export function prop(c, f, p, x, gy, t) {
  if (p.k === 'cellar') cellar(c, f, x, gy, t);
  if (p.k === 'turbine') turbineBase(c, f, x, gy, t);
  if (p.k === 'hay') hay(c, f, x, gy);
  if (p.k === 'cowGround') { c.save(); c.translate(x, gy - 17); cow(c, 1.3); c.restore(); }
}
export function hand(c, f, p, J, st, t) {
  const h = J.hF, fl = st.flip ? -1 : 1;
  if (p.k === 'phone') { c.save(); c.translate(h[0], h[1] - 6); c.fillStyle = '#1a1a22'; c.strokeStyle = '#000'; c.lineWidth = 2; c.fillRect(-7, -12, 14, 22); c.strokeRect(-7, -12, 14, 22); c.fillStyle = '#7ad0ff'; c.fillRect(-5, -10, 10, 15); c.fillStyle = '#ff3030'; c.beginPath(); c.arc(4, -8, 2, 0, 7); c.fill(); c.restore(); glow(f, h[0], h[1] - 6, 18, '#bfe8ff', 0.5); }
  if (p.k === 'money') { // a bag; bills tear away and fly back toward the funnel
    c.fillStyle = '#c8b07a'; c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); c.ellipse(h[0], h[1] + 8, 12, 14, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#2a6a2a'; c.font = '700 14px Oswald'; c.fillText('$', h[0] - 4, h[1] + 14);
    for (let q = 0; q < 6; q++) { const ph = (t * 1.6 + q / 6) % 1, bx = h[0] - ph * 220, by = h[1] - 10 - Math.sin(ph * 9 + q) * 14 - ph * 30; c.save(); c.translate(bx, by); c.rotate(t * 8 + q); c.fillStyle = '#7ac87a'; c.strokeStyle = '#1a4a1a'; c.lineWidth = 1.2; c.fillRect(-7, -4, 14, 8); c.strokeRect(-7, -4, 14, 8); c.restore(); } }
  if (p.k === 'kite') { const kx = h[0] + fl * 90 + Math.sin(t * 3) * 14, ky = h[1] - 110 + Math.cos(t * 2.3) * 10; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(h[0], h[1]); c.quadraticCurveTo(h[0] + fl * 60, h[1] - 30, kx, ky + 16); c.stroke();
    c.save(); c.translate(kx, ky); c.rotate(Math.sin(t * 4) * 0.3); inkShape(c, P([['M', 0, -18], ['L', 14, 0], ['L', 0, 18], ['L', -14, 0], ['Z']]), { fill: '#ff5a8a', ink: '#000', inkW: 2, detail: (k) => { k.fillStyle = '#ffe04a'; k.beginPath(); k.moveTo(0, -18); k.lineTo(14, 0); k.lineTo(0, 0); k.fill(); k.fillStyle = '#4ac8ff'; k.beginPath(); k.moveTo(0, 18); k.lineTo(-14, 0); k.lineTo(0, 0); k.fill(); } });
    c.strokeStyle = '#ff5a8a'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 18); for (let q = 1; q < 5; q++) c.lineTo(Math.sin(t * 8 + q) * 6, 18 + q * 8); c.stroke(); c.restore(); }
  if (p.k === 'goggles') { const hd = J.head; c.fillStyle = '#ffd24a'; c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); c.ellipse(hd[0] + fl * 4, hd[1] - 2, 9, 7, 0, 0, 7); c.ellipse(hd[0] + fl * 18, hd[1] - 3, 8, 7, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#7ad0ff'; c.beginPath(); c.arc(hd[0] + fl * 4, hd[1] - 2, 5, 0, 7); c.arc(hd[0] + fl * 18, hd[1] - 3, 4.5, 0, 7); c.fill(); }
  if (p.k === 'cowpal') { c.save(); c.translate(J.hB[0] - fl * 26, J.hB[1] + 4); c.rotate(Math.sin(t * 5) * 0.4); cow(c, 0.9); c.restore(); }
}
export function overlay(c, f, { t, J, st }) {
  if (st.act === 'dizzy' || st.act === 'tangled') for (let q = 0; q < 3; q++) { const a = t * 5 + q * 2.09; c.fillStyle = '#ffe04a'; c.strokeStyle = '#000'; c.lineWidth = 1.2; const sx = J.head[0] + Math.cos(a) * 18, sy = J.head[1] - 22 + Math.sin(a) * 5; c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 2.5 : 6, aa = k * 0.628; c.lineTo(sx + Math.cos(aa) * r, sy + Math.sin(aa) * r); } c.closePath(); c.fill(); c.stroke(); }
  if (st.act === 'brace') for (let q = 0; q < 6; q++) { const ph = (t * 3 + q / 6) % 1; c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(J.head[0] + 60 - ph * 160, J.head[1] - 30 + q * 14); c.lineTo(J.head[0] + 30 - ph * 160, J.head[1] - 30 + q * 14); c.stroke(); }
}

// ---------------------------------------------------------------- hook: the monster funnel and the flying truck (0 – 1.8 s)
export function makeHook(A) {
  const { View, makeCanvas, tex, HOOK, FILM, drawRig, cycle, PR, clamp: CL } = A;
  return new (class {
    constructor() {
      const w = HOOK.w, h = HOOK.h; this.v = new View(w, h);
      const stat = (fn, z, add, ord) => { const [cv, x] = makeCanvas(w, h); fn(x, w, h); return this.v.card(tex(cv), z, add, ord); };
      stat((c) => { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#060a08'], [0.45, '#1e2c24'], [0.8, '#5a7458'], [1, '#2a3424']]); c.fillRect(0, 0, w, h);
        const R = rng(71); for (let i = 0; i < 30; i++) { const x = R() * w, y = 40 + R() * 380; c.fillStyle = R() > 0.5 ? 'rgba(14,20,16,.8)' : 'rgba(50,64,54,.6)'; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + k * 50, y + Math.sin(k) * 10, 90, 30, 0, 0, 7); c.fill(); } } }, -70, false, 10);
      stat((c) => { const R = rng(72); c.fillStyle = '#26321e'; c.fill(P([['M', 0, 960], ['C', 300, 930, 700, 950, w, 940], ['L', w, 1080], ['L', 0, 1080], ['Z']])); barnFar(c, 180, 960, R); for (let x = 0; x < w; x += 9 + R() * 6) { c.strokeStyle = R() > 0.5 ? '#4a6a1e' : '#3a5218'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 1000); c.lineTo(x + 18, 930 + R() * 30); c.stroke(); } }, -30, false, 30);
      stat((c) => { const R = rng(73); c.strokeStyle = 'rgba(200,220,210,.3)'; c.lineWidth = 1.5; for (let i = 0; i < 240; i++) { const x = R() * w, y = R() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 18, y + 14); c.stroke(); } }, 5, false, 690);
      [this.playC, this.play] = makeCanvas(w, h); [this.fxC, this.fx] = makeCanvas(w, h);
      this.playT = tex(this.playC); this.fxT = tex(this.fxC); this.v.card(this.playT, 0, false, 500); this.v.card(this.fxT, 0.5, true, 900);
      this.v.setPost({ expo: 1.15, tint: [0.86, 1.0, 0.88], tintAmt: 0.18, vig: 0.62, focus: [0.5, 0.5], bloom: 0.7, sat: 0.9, lift: 0.0, fadeBottom: 200, fadeTop: 30 });
    }
    frame(t) {
      const c = this.play, f = this.fx, w = HOOK.w, h = HOOK.h, gy = 1070, smash = FILM.hook.smash;
      c.clearRect(0, 0, w, h); f.clearRect(0, 0, w, h);
      // the monster funnel, drawn at hook scale
      c.save(); c.translate(330, 0); c.scale(2.6, 4.2); const fz = funnel(c, f, { base: 40, gy: 250, top: 20, t, i: 3, fat: 1.4, sway: 1.4 }); c.restore();
      dustSkirt(c, f, 330 + 40 * 2.6, gy - 20, t, 3.2);
      for (let n = 0; n < 9; n++) { const R = rng(500 + n), v = 0.2 + 0.7 * R(), y = 80 + v * 900, ph = t * (2.2 + R()) + R() * 6.28, r = 60 + 380 * Math.pow(1 - v, 1.4); c.save(); c.translate(330 + 104 + Math.cos(ph) * r, y + Math.sin(ph) * 20); c.rotate(t * 4 + n); DEBRIS[KINDS[n % KINDS.length]](c, 2.4); c.restore(); }
      // the truck flung out of the funnel, landing behind the runner
      const tx0 = 420, ty0 = 300, tx1 = 700, ty1 = gy - 20, ub = CL((t - (smash - 0.75)) / 0.75, 0, 1);
      if (t < smash) { c.save(); c.translate(tx0 + (tx1 - tx0) * ub, ty0 + (ty1 - ty0) * ub * ub - Math.sin(ub * Math.PI) * 120); c.rotate(t * 6); car(c, 4.2); c.restore(); }
      else { c.save(); c.translate(tx1 + 30, ty1 - 10); c.rotate(Math.PI * 0.92); car(c, 4.2); c.restore(); }
      // ground
      inkShape(c, P([['M', 0, gy - 10], ['C', 300, gy - 20, 700, gy, w, gy - 8], ['L', w, h], ['L', 0, h], ['Z']]), { fill: linear(c, 0, gy - 20, 0, h, [[0, '#4a4a26'], [1, '#141408']]), rim: '#d8f0c8', light: [-0.4, -0.9], rimW: 4, ink: INK, inkW: 6, innerW: 2.5 });
      if (t < smash) drawRig(c, { x: 760 + t * 70, ground: gy - 4, H: 105, pose: cycle('run', t * 15), tint: '#f6fbf4' });
      else { const u = t - smash; drawRig(c, { x: 830 + u * 150, hipY: gy - 220 - 600 * u + 720 * u * u, H: 105, pose: cycle('flail', t * 14), rot: u * 6, tint: '#f6fbf4', headMark: true, injured: ['eF'] }); }
      if (t >= smash) { const k = CL((t - smash) / 0.6, 0, 1); PR.starburst(f, tx1, ty1 - 30, 120 + 200 * k, 1 - k, '#ffffff'); PR.debris(c, tx1, ty1, k * 1.4, 3, 2.8, '#3a3420');
        c.save(); c.globalAlpha = 1 - k; c.fillStyle = 'rgba(120,104,76,.8)'; for (let q = 0; q < 10; q++) { c.beginPath(); c.arc(tx1 + (q - 5) * 40 * (1 + k * 2), ty1 - 20 - k * 80 - (q % 3) * 20, 30 + k * 50, 0, 7); c.fill(); } c.restore(); }
      // lightning
      const lt = [0.15, 0.62]; for (const L of lt) { const u = t - L; if (u > 0 && u < 0.16) { c.save(); c.strokeStyle = '#f4fff8'; c.lineWidth = 6; c.beginPath(); let x = 800 + L * 200, y = 0; c.moveTo(x, y); const R = rng(L * 100); while (y < 700) { x += (R() - 0.5) * 120; y += 60; c.lineTo(x, y); } c.stroke(); c.restore(); glow(f, 800, 300, 500, '#e0fff0', 0.6 * (1 - u / 0.16)); } }
      this.playT.needsUpdate = true; this.fxT.needsUpdate = true;
      const u = t - smash; let fl = [0, 0, 0, 0];
      if (u >= 0 && u < 0.32) { const a = u < 0.06 ? 0.7 * u / 0.06 : 0.7 * (1 - (u - 0.06) / 0.26); fl = [1, 1, 1, a]; }
      for (const L of lt) { const v = t - L; if (v > 0 && v < 0.1) fl = [0.85, 1, 0.9, 0.35]; }
      this.v.post.uniforms.flash.value.set(...fl);
      const sh = u > 0 && u < 0.3 ? [Math.sin(t * 90) * 20 * (1 - u / 0.3), Math.cos(t * 70) * 20 * (1 - u / 0.3)] : [Math.sin(t * 50) * 3, Math.cos(t * 41) * 3];
      this.v.draw(0, HOOK.y, sh);
    }
  })();
}
function barnFar(c, x, base, R) { c.fillStyle = '#3a1a16'; c.beginPath(); c.moveTo(x - 70, base); c.lineTo(x - 70, base - 60); c.lineTo(x, base - 110); c.lineTo(x + 70, base - 60); c.lineTo(x + 70, base); c.closePath(); c.fill(); }
