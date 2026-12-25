// The cast of WHO GROWS THE TREE?, given feet that plant on a slope and hands that really touch the stone.
export * from '../tree/chars.js';
import { L, K, HIPX, GROUND, skeleton, limb, vgrad } from '../tree/chars.js';
import { clamp } from './../tree/util.js';
const D2R = Math.PI / 180, R2D = 180 / Math.PI;
// two-bone solve; angles as in POSE (0 = down, + = forward). bend = +1 puts the joint forward
function bone(dx, dy, len, bend) { const d = clamp(Math.hypot(dx, dy), 12, 2 * len * 0.998), a = Math.atan2(dx, dy), o = Math.acos(d / (2 * len)); return [(a + bend * o) * R2D, (a - bend * o) * R2D]; }
// F, B: [forward px, lift px]; h: wanted hip height; S: rise per unit in the direction he faces
export function plant(p, F, B, h, S = 0) {
  const lim = 1.96 * L.leg; for (const f of [F, B]) if (f[1] < 4) h = Math.min(h, S * f[0] + Math.sqrt(Math.max(1, lim * lim - f[0] * f[0])));
  const lF = bone(F[0], h - S * F[0] - F[1], L.leg, 1), lB = bone(B[0], h - S * B[0] - B[1], L.leg, 1), y = ([a, b]) => { const k = Math.cos(a * D2R) * L.leg; return Math.max(k, k + Math.cos(b * D2R) * L.leg); };
  return { ...p, lF, lB, bob: h - Math.max(y(lF), y(lB)) };
}
// ph in cycles; A half stride px. Stance foot runs back in step with the ground, the other swings over
export function stride(ph, A, lift) { const f = q => { q = ((q % 1) + 1) % 1; if (q < 0.6) return [A * (1 - 2 * q / 0.6), 0]; const u = (q - 0.6) / 0.4; return [-A + 2 * A * (0.5 - 0.5 * Math.cos(Math.PI * u)), Math.sin(Math.PI * u) * lift]; }; return [f(ph), f(ph + 0.5)]; }
export const hands = (p, tF, tB, bF = -1, bB = -1) => { const s = skeleton(p).sh, q = { ...p }; if (tF) q.aF = bone(tF[0] - s[0], tF[1] - s[1], L.arm, bF); if (tB) q.aB = bone(tB[0] - s[0], tB[1] - s[1], L.arm, bB); return q; };
export function drawBeanie(x, r) { // knitted climbing hat, origin = head centre
  x.fillStyle = '#b3262e'; x.beginPath(); x.moveTo(-0.98 * r, -0.3 * r); x.bezierCurveTo(-1.0 * r, -1.25 * r, -0.42 * r, -1.5 * r, 0.02 * r, -1.48 * r); x.bezierCurveTo(0.6 * r, -1.46 * r, 1.0 * r, -1.1 * r, 0.96 * r, -0.4 * r); x.quadraticCurveTo(0, -0.72 * r, -0.98 * r, -0.3 * r); x.closePath(); const g = x.createLinearGradient(-r, 0, r, 0); g.addColorStop(0, '#8d1a24'); g.addColorStop(0.55, '#cf3339'); g.addColorStop(1, '#ee5a4e'); x.fillStyle = g; x.fill();
  x.save(); x.clip(); x.strokeStyle = 'rgba(255,214,170,0.9)'; x.lineWidth = 0.11 * r; x.beginPath(); for (let k = 0; k <= 12; k++) x.lineTo((-1.1 + k * 0.185) * r, (k % 2 ? -1.0 : -0.82) * r); x.stroke(); x.restore();
  x.lineCap = 'round'; x.strokeStyle = '#f4e3c4'; x.lineWidth = 0.32 * r; x.beginPath(); x.moveTo(-0.92 * r, -0.36 * r); x.quadraticCurveTo(0, -0.76 * r, 0.9 * r, -0.46 * r); x.stroke(); x.strokeStyle = 'rgba(150,110,70,0.4)'; x.lineWidth = 0.05 * r; for (let k = 0; k < 9; k++) { const u = k / 8, px = (-0.86 + u * 1.7) * r, py = (-0.38 - 0.24 * Math.sin(u * Math.PI) - 0.07 * u) * r; x.beginPath(); x.moveTo(px, py - 0.12 * r); x.lineTo(px, py + 0.12 * r); x.stroke(); }
  x.fillStyle = '#fff4dc'; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283; x.beginPath(); x.arc((0.02 + Math.cos(a) * 0.17) * r, (-1.58 + Math.sin(a) * 0.15) * r, 0.15 * r, 0, 7); x.fill(); } x.fillStyle = 'rgba(190,150,110,0.35)'; x.beginPath(); x.arc(-0.1 * r, -1.5 * r, 0.16 * r, 0, 7); x.fill();
}

export function drawYou(x, p, o = {}) {
  const s = skeleton(p), r = L.head / 2, out = { s };
  const glow = k => { if (o.rim) { x.shadowColor = `rgba(46,66,120,${0.75 * o.rim})`; x.shadowBlur = 20; } else if (o.glow) { x.shadowColor = `rgba(255,250,235,${0.6 * o.glow})`; x.shadowBlur = 30 * k * o.glow; } };
  x.save(); glow(1);
  const back = vgrad(x, s.sh[1], GROUND, '#dfe3ec', '#b9c0d0'), front = vgrad(x, s.sh[1], GROUND, '#ffffff', '#dfe3ee');
  limb(x, s.aB, L.limb, back); limb(x, s.lB, L.limb * 1.04, back); limb(x, s.lF, L.limb * 1.08, front);
  limb(x, [s.hip, s.top], L.tw, front); x.shadowBlur = 0;
  // scarf: knot at the throat plus two tails that trail with speed and wind
  const nk = [s.top[0] + s.d[0] * 4, s.top[1] + s.d[1] * 4], w = o.wind || 0, fl = Math.sin((o.t || 0) * 9) * (6 + Math.abs(w) * 12);
  const tail = (len, dy, col) => { const bx = nk[0] - s.n[0] * 16, by = nk[1] - s.n[1] * 16, ex = bx - len * (0.42 + 0.58 * clamp(Math.abs(w))), ey = by + len * (0.95 - 0.95 * clamp(Math.abs(w))) + dy + fl; x.fillStyle = col; x.beginPath(); x.moveTo(bx, by - 11); x.quadraticCurveTo((bx + ex) / 2, (by + ey) / 2 - 22 + fl, ex - 8, ey - 6); x.lineTo(ex + 8, ey + 17); x.quadraticCurveTo((bx + ex) / 2 + 6, (by + ey) / 2 + 12 + fl, bx + 5, by + 15); x.fill(); };
  tail(104, 16, '#8f1f24'); tail(86, -6, '#c62f33');
  // head with the offset shade disc: a lit crescent on the facing side
  glow(1.2); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(...s.head, r, 0, 7); x.fill(); x.shadowBlur = 0;
  x.save(); x.beginPath(); x.arc(...s.head, r, 0, 7); x.clip(); x.fillStyle = vgrad(x, s.head[1] - r, s.head[1] + r, '#dde1ec', '#c3c9d9'); x.beginPath(); x.arc(s.head[0] - 0.34 * r, s.head[1] + 0.26 * r, r * 0.86, 0, 7); x.fill(); x.restore();
  x.strokeStyle = '#d2373b'; x.lineWidth = 25; x.lineCap = 'round'; x.beginPath(); x.moveTo(nk[0] - s.n[0] * 21, nk[1] - s.n[1] * 21); x.quadraticCurveTo(nk[0] - s.d[0] * 11, nk[1] - s.d[1] * 11, nk[0] + s.n[0] * 21, nk[1] + s.n[1] * 21); x.stroke();
  if (o.hat !== false) { x.save(); x.translate(...s.head); x.rotate((p.lean * 0.75 - 7 + (o.hatTilt || 0)) * D2R); x.translate(0, -(o.hatLift || 0)); drawBeanie(x, r); x.restore(); }
  glow(1); limb(x, s.aF, L.limb, front); x.restore(); return out;
}
