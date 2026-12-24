// Flat 2D cast, drawn on canvases that stand in the 3D field. Angles: 0 = straight down, + = forward (facing right).
import { lerp, clamp, sine, canvas } from './util.js';
export const K = 400, HC = 720, CW = 1300, CH = 1200, HIPX = 650, GROUND = 1130;
const D2R = Math.PI / 180;
export const L = { head: 0.2 * HC, gap: 0.012 * HC, torso: 0.33 * HC, tw: 0.072 * HC, limb: 0.058 * HC, arm: 0.17 * HC, leg: 0.215 * HC };
export const HEADR = L.head / 2;
const P = (lean, aF, aB, lF, lB) => ({ lean, aF, aB, lF, lB });
export const POSE = {
  stand: P(2, [12, 24], [-16, -4], [14, -8], [0, -16]),
  proud: P(-5, [30, 118], [-30, 40], [14, -4], [-8, -14]),
  pour: P(14, [64, 96], [50, 88], [24, -4], [-10, -26]),
  carry: P(12, [20, 62], [10, 48], [14, -8], [-4, -18]),
  reach: P(40, [44, 34], [32, 22], [30, -6], [-14, -34]),
  pull: P(-12, [92, 150], [66, 128], [24, 4], [-10, -22]),
  swatUp: P(-10, [150, 176], [-46, -80], [20, -10], [-12, -30]),
  swatDn: P(26, [82, 62], [10, -36], [30, -4], [-18, -40]),
  shake: P(8, [112, 128], [100, 118], [20, -10], [-8, -24]),
  slumpStand: P(22, [2, 10], [-6, 2], [14, -10], [2, -18]),
  kneel: P(16, [14, 26], [4, 16], [14, -88], [6, -92]),
  collapse: P(80, [36, -30], [26, -40], [4, -90], [-6, -94]),
  cheer: P(-8, [156, 172], [142, 162], [14, -4], [-10, -18]),
  crouch: P(40, [34, 64], [18, 48], [66, -40], [42, -64]),
  point: P(6, [88, 92], [-18, 10], [14, -8], [-4, -18]),
  thanks: P(24, [50, 124], [42, 116], [16, -10], [0, -18]),
  hide: P(34, [128, 168], [116, 160], [52, -34], [28, -54]),
  fruit: P(-4, [70, 138], [-16, 0], [14, -8], [-2, -18]),
  jIdle: P(3, [18, 88], [8, 78], [10, -6], [-2, -14]),
  jOffer: P(9, [62, 86], [0, 40], [18, -4], [-8, -22]),
  jPour: P(12, [80, 100], [40, 86], [20, -4], [-10, -24]),
  jTip: P(13, [44, 92], [24, 78], [20, -4], [-10, -24]),
  jTalk: P(4, [18, 88], [58, 116], [12, -6], [-4, -16]),
  jRaise: P(-4, [140, 158], [12, 70], [12, -6], [-6, -16]),
};
export function blend(a, b, u) {
  const o = { lean: lerp(a.lean, b.lean, u) };
  for (const k of ['aF', 'aB', 'lF', 'lB']) o[k] = [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u)];
  return o;
}
// foot-locked gait: phase is driven by distance travelled, so feet never slide
export function gait(p, dist, w, run = 1) {
  const f = dist * Math.PI * 2 / (run ? 0.78 : 0.62), A = run ? 40 : 24, s = Math.sin(f), c = Math.cos(f);
  const g = { lF: [A * s + 6, A * s - 6 - Math.max(0, c) * (run ? 62 : 34)], lB: [-A * s + 6, -A * s - 6 - Math.max(0, -c) * (run ? 62 : 34)] };
  return { ...p, lean: p.lean + w * (run ? 8 : 2), lF: [lerp(p.lF[0], g.lF[0], w), lerp(p.lF[1], g.lF[1], w)], lB: [lerp(p.lB[0], g.lB[0], w), lerp(p.lB[1], g.lB[1], w)], bob: (p.bob || 0) + w * Math.abs(c) * (run ? 26 : 8) };
}
export const breathe = (p, t, a = 1) => ({ ...p, lean: p.lean + Math.sin(t * Math.PI) * 1.3 * a, aF: [p.aF[0] + Math.sin(t * Math.PI + 0.6) * 1.6 * a, p.aF[1] + Math.sin(t * Math.PI + 1.1) * 2.4 * a] });

export function skeleton(p) {
  const d = [Math.sin(p.lean * D2R), -Math.cos(p.lean * D2R)];
  const at = u => [d[0] * u, d[1] * u];
  const limb = (o, [a, b], len) => { const e = [o[0] + Math.sin(a * D2R) * len, o[1] + Math.cos(a * D2R) * len]; return [o, e, [e[0] + Math.sin(b * D2R) * len, e[1] + Math.cos(b * D2R) * len]]; };
  const sh = at(L.torso * 0.9), aF = limb(sh, p.aF, L.arm), aB = limb(sh, p.aB, L.arm), lF = limb([0, 0], p.lF, L.leg), lB = limb([0, 0], p.lB, L.leg);
  const maxY = Math.max(lF[1][1], lF[2][1], lB[1][1], lB[2][1]);
  const T = q => [q[0] + HIPX, q[1] + GROUND - L.limb / 2 - maxY - (p.bob || 0)];
  return { d, n: [-d[1], d[0]], hip: T([0, 0]), top: T(at(L.torso)), sh: T(sh), head: T(at(L.torso + L.gap + L.head / 2)), aF: aF.map(T), aB: aB.map(T), lF: lF.map(T), lB: lB.map(T) };
}
export function limb(x, pts, w, col) { x.strokeStyle = col; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(...pts[0]); pts.slice(1).forEach(q => x.lineTo(...q)); x.stroke(); }
export const vgrad = (x, y0, y1, a, b) => { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };

export function drawHat(x, r) { // origin = head centre
  x.fillStyle = '#b87f2c'; x.beginPath(); x.ellipse(0, -0.5 * r, 1.62 * r, 0.3 * r, 0, 0, 7); x.fill();
  x.fillStyle = '#eec05e'; x.beginPath(); x.ellipse(0, -0.57 * r, 1.62 * r, 0.27 * r, 0, 0, 7); x.fill();
  x.beginPath(); x.moveTo(-0.84 * r, -0.62 * r); x.bezierCurveTo(-0.82 * r, -1.35 * r, -0.55 * r, -1.5 * r, 0, -1.44 * r); x.bezierCurveTo(0.55 * r, -1.52 * r, 0.8 * r, -1.35 * r, 0.84 * r, -0.62 * r); x.quadraticCurveTo(0, -0.38 * r, -0.84 * r, -0.62 * r); x.fillStyle = '#f7d27a'; x.fill();
  x.save(); x.clip(); x.fillStyle = 'rgba(176,112,34,0.4)'; x.beginPath(); x.ellipse(-0.75 * r, -0.9 * r, 0.62 * r, 0.9 * r, 0.2, 0, 7); x.fill();
  x.strokeStyle = '#a3262b'; x.lineWidth = 0.2 * r; x.beginPath(); x.moveTo(-0.95 * r, -0.76 * r); x.quadraticCurveTo(0, -0.5 * r, 0.95 * r, -0.76 * r); x.stroke(); x.restore();
  x.strokeStyle = 'rgba(150,96,30,0.55)'; x.lineWidth = 2.5; for (let k = 0; k < 3; k++) { x.beginPath(); x.ellipse(0, -0.57 * r, (1.42 - k * 0.2) * r, (0.23 - k * 0.035) * r, 0, 0.1, 3.0); x.stroke(); }
}
export function drawBucket(x, water, t = 0) { // origin = hand on the handle
  x.strokeStyle = '#5b6470'; x.lineWidth = 5; x.beginPath(); x.moveTo(-36, 44); x.quadraticCurveTo(0, -46, 36, 44); x.stroke();
  const body = () => { x.beginPath(); x.moveTo(-40, 42); x.lineTo(40, 42); x.lineTo(30, 116); x.quadraticCurveTo(0, 126, -30, 116); x.closePath(); };
  const g = x.createLinearGradient(-40, 0, 40, 0); g.addColorStop(0, '#6d7885'); g.addColorStop(0.55, '#b9c4cf'); g.addColorStop(0.75, '#e3eaf0'); g.addColorStop(1, '#8f9aa7'); body(); x.fillStyle = g; x.fill();
  x.save(); body(); x.clip(); x.strokeStyle = 'rgba(60,68,80,0.5)'; x.lineWidth = 5; x.beginPath(); x.moveTo(-50, 66); x.quadraticCurveTo(0, 78, 50, 66); x.moveTo(-50, 98); x.quadraticCurveTo(0, 110, 50, 98); x.stroke(); x.restore();
  x.fillStyle = '#39424e'; x.beginPath(); x.ellipse(0, 42, 40, 11, 0, 0, 7); x.fill();
  if (water > 0.05) { x.fillStyle = '#6fc6ee'; x.beginPath(); x.ellipse(0, 44, 35, 8, Math.sin(t * 11) * 0.1, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,0.75)'; x.beginPath(); x.ellipse(-9, 42, 13, 2.6, 0, 0, 7); x.fill(); }
}
export function drawJug(x, glow) { // origin = hand on the handle, spout forward
  x.save(); x.translate(26, 6); if (glow) { x.shadowColor = `rgba(255,214,120,${glow})`; x.shadowBlur = 34; }
  const body = () => { x.beginPath(); x.moveTo(-15, -58); x.quadraticCurveTo(-11, -34, -34, -14); x.bezierCurveTo(-60, 14, -44, 62, -16, 70); x.lineTo(20, 70); x.bezierCurveTo(48, 62, 62, 14, 36, -14); x.quadraticCurveTo(16, -32, 20, -52); x.lineTo(34, -66); x.quadraticCurveTo(4, -56, -15, -58); x.closePath(); };
  body(); const g = x.createLinearGradient(-50, 0, 54, 0); g.addColorStop(0, '#8a4a26'); g.addColorStop(0.5, '#cf7a42'); g.addColorStop(0.8, '#efa668'); g.addColorStop(1, '#c06c38'); x.fillStyle = g; x.fill(); x.shadowBlur = 0;
  x.save(); body(); x.clip(); x.strokeStyle = '#f6d489'; x.lineWidth = 6; x.beginPath(); x.moveTo(-60, 10); x.quadraticCurveTo(0, 24, 60, 10); x.stroke(); x.lineWidth = 3; x.beginPath(); for (let k = 0; k <= 12; k++) x.lineTo(-60 + k * 10, k % 2 ? 26 : 38); x.stroke(); x.restore();
  x.strokeStyle = '#a65c30'; x.lineWidth = 10; x.lineCap = 'round'; x.beginPath(); x.moveTo(-16, -46); x.bezierCurveTo(-54, -48, -56, -6, -38, 4); x.stroke(); x.restore();
}
function held(x, hand, tilt, face, fn, mouth) { // draws a prop at the hand; returns its mouth point
  x.save(); x.translate(...hand); x.rotate(tilt * D2R); fn(); x.restore();
  const c = Math.cos(tilt * D2R), s = Math.sin(tilt * D2R); return [hand[0] + mouth[0] * c - mouth[1] * s, hand[1] + mouth[0] * s + mouth[1] * c];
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
  if (o.hat !== false) { x.save(); x.translate(...s.head); x.rotate((p.lean * 0.75 - 7 + (o.hatTilt || 0)) * D2R); x.translate(0, -(o.hatLift || 0)); drawHat(x, r); x.restore(); }
  if (o.bucket) { const up = -75 * clamp(Math.abs(o.bucket.tilt) / 90); out.mouth = held(x, s.aF[2], o.bucket.tilt, 1, () => { x.translate(0, up); drawBucket(x, o.bucket.water, o.t); }, [40, 42 + up]); }
  if (o.fruit) { x.save(); x.translate(...s.aF[2]); drawFruit(x, 30); x.restore(); }
  glow(1); limb(x, s.aF, L.limb, front); x.restore(); return out;
}
export function drawFruit(x, r) {
  const g = x.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.1); g.addColorStop(0, '#fff0a8'); g.addColorStop(0.35, '#ffb03a'); g.addColorStop(1, '#df4a1f'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill();
  x.strokeStyle = '#5c3a1c'; x.lineWidth = r * 0.16; x.beginPath(); x.moveTo(0, -r * 0.9); x.lineTo(r * 0.1, -r * 1.35); x.stroke(); x.fillStyle = '#69b843'; x.beginPath(); x.ellipse(r * 0.45, -r * 1.3, r * 0.42, r * 0.18, -0.4, 0, 7); x.fill();
}

export function drawJesus(x, p, o = {}) {
  const s = skeleton(p), r = L.head / 2, { d, n } = s, out = { s }, sway = o.sway || 0;
  const F = (u, v) => [s.top[0] - d[0] * u + n[0] * v, s.top[1] - d[1] * u + n[1] * v];
  const hem = Math.min(0.62 * HC, GROUND - s.top[1] - 58), sw = sway * 26 + Math.sin((o.t || 0) * 2.1) * 3;
  const poly = (pts, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(...pts[0]); for (const q of pts.slice(1)) q.length === 2 ? x.lineTo(...q) : x.quadraticCurveTo(...q); x.closePath(); x.fill(); };
  const G = (u, v) => { const q = F(Math.min(u, L.torso * 1.05), v); return [q[0] + (u > L.torso * 1.05 ? -sw * (u / hem) : 0), q[1] + Math.max(0, u - L.torso * 1.05)]; }; // skirt hangs with gravity
  x.save(); if (o.rim) { x.shadowColor = `rgba(92,62,40,${0.7 * o.rim})`; x.shadowBlur = 20; } else if (o.glow) { x.shadowColor = `rgba(255,222,150,${0.75 * o.glow})`; x.shadowBlur = 40 * o.glow; }
  // far sleeve, legs
  limb(x, [s.aB[1], s.aB[2]], L.limb * 0.92, '#dcdfe8'); limb(x, [s.aB[0], s.aB[1]], L.limb * 1.45, '#cdb88f');
  limb(x, s.lB, L.limb, '#ccd1de'); limb(x, s.lF, L.limb, '#eef0f6');
  // ivory robe
  const robe = [G(-8, -14), [...G(20, -42), ...G(L.torso * 0.6, -46)], [...G(L.torso, -56), ...G(hem, -92)], [...G(hem + 10, -10), ...G(hem - 2, 84)], [...G(L.torso, 48), ...G(L.torso * 0.5, 40)], [...G(10, 38), ...G(-8, 18)]];
  poly(robe, (() => { const a = G(0, 0), g = x.createLinearGradient(a[0] - 80, 0, a[0] + 85, 0); g.addColorStop(0, '#cbb285'); g.addColorStop(0.45, '#efdfbb'); g.addColorStop(1, '#fff7e2'); return g; })()); x.shadowBlur = 0;
  x.strokeStyle = 'rgba(150,120,72,0.65)'; x.lineCap = 'round'; for (const [v0, v1, u0, w] of [[-26, -56, 0.5, 5], [-4, -20, 0.56, 6], [18, 24, 0.62, 5], [34, 58, 0.72, 4]]) { x.lineWidth = w; x.beginPath(); x.moveTo(...G(hem * u0, v0)); x.quadraticCurveTo(...G(hem * 0.8, lerp(v0, v1, 0.4)), ...G(hem - 8, v1)); x.stroke(); }
  x.strokeStyle = '#d9a441'; x.lineWidth = 7; x.beginPath(); x.moveTo(...G(hem - 8, -90)); x.quadraticCurveTo(...G(hem + 2, -10), ...G(hem - 10, 82)); x.stroke();
  // crimson sash: shoulder to hip, then a hanging tail
  poly([G(-10, -28), G(-10, 6), [...G(L.torso * 0.4, 34), ...G(L.torso * 0.82, 46)], G(L.torso * 1.02, 46), [...G(L.torso * 0.6, 12), ...G(6, -42)]], '#b3202a');
  poly([G(L.torso * 0.84, 22), G(L.torso * 0.84, 50), [...G(hem * 0.72, 56), ...G(hem * 0.86, 62)], G(hem * 0.88, 28)], '#8f1720');
  x.strokeStyle = '#6f0f18'; x.lineWidth = 4; x.beginPath(); x.moveTo(...G(2, -18)); x.quadraticCurveTo(...G(L.torso * 0.5, 20), ...G(L.torso * 0.9, 38)); x.stroke();
  x.strokeStyle = '#e8b04a'; x.lineWidth = 11; x.beginPath(); x.moveTo(...G(L.torso * 0.93, -52)); x.quadraticCurveTo(...G(L.torso * 1.0, 0), ...G(L.torso * 0.93, 47)); x.stroke();
  // head
  x.save(); x.translate(...s.head); x.rotate((p.lean * 0.45 + (o.nod || 0)) * D2R); const lag = sway * 0.22;
  const E = (cx, cy, a, b, rot = 0) => { x.beginPath(); x.ellipse(cx * r, cy * r, a * r, b * r, rot, 0, 7); };
  // neck, then back hair mass
  x.fillStyle = '#e9ebf2'; x.fillRect(-0.2 * r, 0.3 * r, 0.5 * r, 0.9 * r);
  const hair = x.createLinearGradient(-1.2 * r, 0, 0.6 * r, 0); hair.addColorStop(0, '#3c2414'); hair.addColorStop(0.5, '#5e3a20'); hair.addColorStop(1, '#6f4627');
  // face: white with a cool shade wedge
  x.fillStyle = '#ffffff'; E(0.36, 0.0, 0.66, 0.86, 0.06); x.fill(); x.save(); E(0.36, 0.0, 0.66, 0.86, 0.06); x.clip(); x.fillStyle = '#ccd3e4'; E(-0.12, 0.2, 0.52, 0.8, 0.2); x.fill(); x.restore();
  // beard: crescent under the face
  x.fillStyle = '#55341c'; x.beginPath(); x.moveTo(-0.2 * r, -0.02 * r); x.bezierCurveTo(-0.05 * r, 0.42 * r, 0.55 * r, 0.62 * r, 1.03 * r, 0.24 * r); x.bezierCurveTo(1.06 * r, 0.75 * r, 0.8 * r, 1.18 * r, 0.42 * r, 1.16 * r); x.bezierCurveTo(0.02 * r, 1.08 * r, -0.2 * r, 0.6 * r, -0.2 * r, -0.02 * r); x.fill();
  x.fillStyle = hair; x.beginPath(); x.moveTo(0.78 * r, -0.72 * r); x.bezierCurveTo(0.4 * r, -1.28 * r, -0.62 * r, -1.36 * r, -1.02 * r, -0.62 * r); x.bezierCurveTo(-1.34 * r, 0.02 * r, (-1.26 - lag) * r, 0.95 * r, (-0.86 - lag) * r, 1.72 * r); x.quadraticCurveTo((-0.62 - lag) * r, 2.12 * r, (-0.4 - lag) * r, 2.02 * r); x.bezierCurveTo(-0.2 * r, 1.6 * r, -0.12 * r, 1.0 * r, -0.2 * r, 0.5 * r); x.bezierCurveTo(-0.28 * r, -0.1 * r, 0.02 * r, -0.62 * r, 0.78 * r, -0.72 * r); x.fill();
  x.strokeStyle = 'rgba(186,132,84,0.75)'; x.lineWidth = 4.5; for (const c of [[0.3, -0.98, -0.62, -0.62, -0.62, 0.5], [-0.1, -1.08, -0.98, -0.5, -0.9, 0.7], [0.5, -0.84, -0.34, -0.6, -0.4, 0.2]]) { x.beginPath(); x.moveTo(c[0] * r, c[1] * r); x.quadraticCurveTo(c[2] * r, c[3] * r, c[4] * r, c[5] * r); x.stroke(); }
  x.strokeStyle = 'rgba(40,22,10,0.55)'; x.lineWidth = 4; x.beginPath(); x.moveTo(-1.08 * r, 0.1 * r); x.quadraticCurveTo(-0.72 * r, 1.0 * r, -0.2 * r, 1.12 * r); x.stroke();
  // halo ring
  x.shadowColor = 'rgba(255,214,110,0.95)'; x.shadowBlur = 24; x.strokeStyle = '#ffd97a'; x.lineWidth = 8; x.beginPath(); x.ellipse(-0.12 * r, -1.58 * r + Math.sin((o.t || 0) * 2.4) * 3, 1.06 * r, 0.25 * r, -0.03, 0, 7); x.stroke(); x.stroke(); x.shadowBlur = 0; x.restore();
  // near arm holds the jug: forearm, jug, wide sleeve with gold cuff
  if (o.jug) out.mouth = held(x, s.aF[2], o.jug.tilt, 1, () => drawJug(x, o.jug.glow), [58, -60]);
  limb(x, [s.aF[1], s.aF[2]], L.limb * 0.95, '#ffffff');
  const a = s.aF[0], e = s.aF[1], ux = (e[0] - a[0]) / L.arm, uy = (e[1] - a[1]) / L.arm, q = (u, v) => [a[0] + ux * u - uy * v, a[1] + uy * u + ux * v];
  x.fillStyle = '#f3e4c2'; x.beginPath(); x.arc(...a, 31, 0, 7); x.fill(); poly([q(0, -30), q(0, 30), [...q(80, 40), ...q(L.arm + 16, 46)], [...q(L.arm + 28, 0), ...q(L.arm + 12, -36)]], '#f3e4c2');
  x.strokeStyle = 'rgba(150,120,72,0.6)'; x.lineWidth = 4; x.beginPath(); x.moveTo(...q(26, 8)); x.quadraticCurveTo(...q(70, 20), ...q(L.arm, 24)); x.stroke();
  x.strokeStyle = '#d9a441'; x.lineWidth = 8; x.beginPath(); x.moveTo(...q(L.arm + 14, 44)); x.quadraticCurveTo(...q(L.arm + 25, 0), ...q(L.arm + 11, -34)); x.stroke();
  x.restore(); return out;
}
