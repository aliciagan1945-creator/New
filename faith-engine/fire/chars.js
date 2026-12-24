// Winter cast. YOU: mustard puffer vest, bobble beanie, mittens, boots. JESUS: cream tunic under a deep green travel cloak.
// Thick outer ink is added by the shader; the inner ink lines are drawn here.
import { lerp, clamp, rng } from '../tree/util.js';
import { K, HIPX, GROUND, HEADR, L, skeleton, limb, vgrad } from '../tree/chars.js';
const D2R = Math.PI / 180, INK = '#1b1524', R = HEADR;
const P = (lean, aF, aB, lF, lB) => ({ lean, aF, aB, lF, lB });
export const POSE = {
  stand: P(2, [12, 24], [-16, -4], [14, -8], [0, -16]),
  warm: P(12, [56, 82], [44, 74], [22, -8], [-6, -22]),
  warmUp: P(6, [66, 98], [54, 88], [18, -6], [-6, -20]),
  carry: P(4, [40, 112], [28, 102], [16, -8], [-6, -18]),
  grab: P(48, [38, 20], [26, 10], [36, -8], [-12, -36]),
  back: P(-15, [138, 176], [128, 168], [22, 2], [-20, -30]),
  fling: P(24, [92, 80], [80, 66], [32, -2], [-20, -42]),
  hug: P(15, [26, 132], [16, 122], [14, -4], [0, -12]),
  lift: P(-7, [160, 178], [150, 170], [20, -4], [-14, -24]),
  blow: P(62, [34, 2], [22, -8], [20, -86], [4, -94]),
  blowUp: P(34, [26, 10], [14, 0], [18, -87], [4, -93]),
  shield: P(34, [78, 48], [-52, -78], [38, -14], [-26, -46]),
  cup: P(32, [44, 74], [34, 64], [18, -87], [4, -93]),
  droop: P(36, [10, 16], [0, 6], [16, -88], [4, -93]),
  awe: P(-9, [38, 70], [-26, -6], [16, -4], [-6, -16]),
  cheer: P(-8, [156, 172], [142, 162], [14, -4], [-10, -18]),
  guard: P(-14, [104, 146], [92, 134], [18, -4], [-14, -22]),
  sit: P(-3, [44, 80], [34, 70], [86, 6], [78, -4]),
  sitWarm: P(9, [62, 86], [52, 78], [86, 8], [78, -2]),
  sitPoint: P(-6, [92, 98], [30, 66], [86, 6], [78, -4]),
  sitJump: P(-24, [128, 160], [112, 146], [92, 40], [84, 30]),
  sitSleep: P(-30, [20, 62], [10, 52], [80, 18], [70, 8]),
  jStand: P(2, [16, 84], [8, 74], [9, -5], [-2, -12]),
  jOffer: P(8, [66, 92], [10, 60], [18, -4], [-8, -22]),
  jSit: P(1, [32, 78], [24, 70], [85, 5], [77, -4]),
  jTend: P(15, [72, 82], [30, 76], [85, 5], [77, -4]),
  jSitTalk: P(-2, [40, 82], [70, 122], [85, 5], [77, -4]),
  jBreathe: P(47, [30, 78], [18, 66], [22, -84], [6, -92]),
  jBless: P(4, [96, 118], [14, 70], [12, -5], [-4, -14]),
};
const inked = (x, pts, w, col, k = 14) => { limb(x, pts, w + k, INK); limb(x, pts, w, col); };
function hull(pts) { const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), h = q => { const r = []; for (const a of q) { while (r.length > 1 && c(r.at(-2), r.at(-1), a) <= 0) r.pop(); r.push(a); } r.pop(); return r; }; return [...h(p), ...h([...p].reverse())]; }
function soft(x, pts, r, col, ink = 7) { x.lineJoin = 'round'; const path = () => { x.beginPath(); pts.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.closePath(); }; if (ink) { path(); x.fillStyle = x.strokeStyle = INK; x.lineWidth = r * 2 + ink * 2; x.stroke(); x.fill(); } path(); x.fillStyle = x.strokeStyle = col; x.lineWidth = r * 2; x.stroke(); x.fill(); }
const blob = (x, cx, cy, a, b, rot, col, ink = 0) => { x.beginPath(); x.ellipse(cx, cy, a, b, rot, 0, 7); if (ink) { x.strokeStyle = INK; x.lineWidth = ink * 2; x.stroke(); } x.fillStyle = col; x.fill(); };
export function drawLog(x, len = 150, r = 22, char = 0) { // centred
  x.lineCap = 'round'; const g = x.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#b98a5e'); g.addColorStop(0.5, '#8a5f3f'); g.addColorStop(1, '#553a2c');
  x.fillStyle = INK; x.beginPath(); x.roundRect(-len / 2 - 7, -r - 7, len + 14, r * 2 + 14, r + 5); x.fill(); x.fillStyle = g; x.beginPath(); x.roundRect(-len / 2, -r, len, r * 2, r); x.fill();
  x.strokeStyle = 'rgba(50,30,22,0.65)'; x.lineWidth = 4; for (const [a, y, b] of [[-0.36, -0.35, 0.02], [-0.2, 0.3, 0.2], [0.05, -0.15, 0.3]]) { x.beginPath(); x.moveTo(a * len, y * r); x.lineTo(b * len, y * r + 3); x.stroke(); }
  blob(x, len / 2 - r * 0.45, 0, r * 0.62, r * 0.94, 0, '#ecc997'); x.strokeStyle = '#a97e52'; x.lineWidth = 3.5; x.beginPath(); x.ellipse(len / 2 - r * 0.45, 0, r * 0.3, r * 0.5, 0, 0, 7); x.stroke();
  if (char) { x.save(); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = char; x.fillStyle = '#17100f'; x.fillRect(-len, -r * 3, len * 2, r * 6); x.restore(); }
}
export function drawSled(x, logs, snow = 0) { // origin = ground under the middle, 1 unit = K px
  x.lineCap = x.lineJoin = 'round'; const line = (w, col, pts) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) x.quadraticCurveTo(...pts.slice(i, i + 4)); x.stroke(); };
  for (const [w, c] of [[32, INK], [18, '#c23b32']]) line(w, c, [-150, -10, 40, -10, 120, -10, 190, -14, 186, -74, 176, -104, 146, -92]);
  for (const px of [-110, 0, 100]) { x.fillStyle = INK; x.fillRect(px - 15, -66, 30, 56); x.fillStyle = '#8e2822'; x.fillRect(px - 8, -62, 16, 50); }
  x.fillStyle = INK; x.beginPath(); x.roundRect(-170, -94, 312, 40, 10); x.fill(); const g = x.createLinearGradient(0, -90, 0, -58); g.addColorStop(0, '#e0ac6e'); g.addColorStop(1, '#a87443'); x.fillStyle = g; x.beginPath(); x.roundRect(-163, -88, 298, 27, 6); x.fill(); x.strokeStyle = 'rgba(80,48,28,0.6)'; x.lineWidth = 4; for (const k of [-90, -14, 62]) { x.beginPath(); x.moveTo(k, -87); x.lineTo(k, -62); x.stroke(); }
  const slots = [[-70, -120], [40, -122], [-15, -166]]; for (let i = 0; i < logs; i++) { x.save(); x.translate(...slots[i]); drawLog(x, 156, 23); x.restore(); }
  if (snow > 0.02) { x.fillStyle = '#f4f9ff'; x.beginPath(); x.moveTo(-160, -88); x.quadraticCurveTo(-90, -88 - 46 * snow, -10, -88 - 30 * snow); x.quadraticCurveTo(80, -88 - 52 * snow, 132, -88); x.fill(); }
}
export function drawFireLogs(x, s) { // 900x420 canvas, origin at ground centre. heat = glowing cracks, burn = charring, snow = drifted over
  const { heat, burn, snow, t, n } = s, set = [[-120, -34, 0.10, 250, 30], [110, -36, -0.14, 250, 30], [-62, -82, -0.62, 230, 27], [66, -86, 0.66, 230, 27], [4, -64, 0.02, 200, 28]];
  blob(x, 0, -8, 215, 40, 0, '#1f1719'); blob(x, 0, -14, 170, 27, 0, '#342a2b');
  set.slice(0, n).forEach(([lx, ly, a, len, r], i) => { x.save(); x.translate(lx, ly); x.rotate(a); drawLog(x, len, r); x.save(); x.beginPath(); x.roundRect(-len / 2, -r, len, r * 2, r); x.clip(); x.fillStyle = `rgba(22,14,15,${0.35 + 0.6 * burn})`; x.fillRect(-len, -r, len * 2, r * 2);
    if (heat > 0.01) { const G = rng(i * 7 + 2); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; for (let k = 0; k < 15; k++) { const cx = (G() - 0.5) * len * 0.92, cy = (G() - 0.5) * r * 1.7, near = 1 - Math.min(1, Math.hypot(cx + lx * 0.9, cy) / 190), h = clamp(heat * (0.35 + 0.95 * near) * (0.75 + 0.25 * Math.sin(t * (2 + G() * 4) + k)) - (1 - near) * (1 - heat) * 0.55); if (h < 0.03) continue; x.strokeStyle = `rgba(255,${Math.round(70 + 120 * h)},${Math.round(20 + 50 * h * h)},${h})`; x.lineWidth = 5 + 9 * h; x.beginPath(); x.moveTo(cx - 14 - G() * 14, cy); x.lineTo(cx, cy + (G() - 0.5) * 14); x.lineTo(cx + 12 + G() * 14, cy + (G() - 0.5) * 12); x.stroke(); } }
    x.restore(); x.restore(); });
  if (snow > 0.02) { x.fillStyle = '#e9f1fc'; for (const [cx, cy, w] of [[-170, -62, 74], [150, -66, 78], [-108, -140, 44], [116, -146, 44], [0, -98, 52]]) { x.beginPath(); x.ellipse(cx, cy, w * (0.5 + 0.5 * snow), 20 * snow, cx * 0.0006, 0, 7); x.fill(); } }
}

const icicle = (x, px, py, w, h) => { x.beginPath(); x.moveTo(px - w, py - 3); x.quadraticCurveTo(px - w * 0.3, py + h * 0.5, px, py + h); x.quadraticCurveTo(px + w * 0.3, py + h * 0.5, px + w, py - 3); x.fill(); };
export function drawYou(x, p, o = {}) {
  const s = skeleton(p), out = { s }, ice = o.ice || 0, snow = o.snow || 0, front = vgrad(x, s.sh[1], GROUND, '#ffffff', '#e4e8f2'), back = '#c3cadb', T = L.torso;
  const boot = (l, col, hi) => { const a = Math.atan2(l[2][1] - l[1][1], l[2][0] - l[1][0]) - Math.PI / 2; x.save(); x.translate(...l[2]); x.rotate(clamp(a, -1.5, 1.2) * (Math.abs(a) > 1.2 ? 1 : 0.55)); x.beginPath(); x.moveTo(-26, -58); x.lineTo(26, -58); x.lineTo(27, -20); x.quadraticCurveTo(64, -14, 62, 20); x.lineTo(-28, 20); x.closePath(); x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 14; x.stroke(); x.fillStyle = col; x.fill(); x.fillStyle = hi; x.beginPath(); x.roundRect(-31, -68, 62, 20, 9); x.fill(); x.fillStyle = '#2b1f24'; x.fillRect(-28, 12, 90, 9); x.restore(); };
  const mitt = (h, el, col) => { const a = Math.atan2(h[1] - el[1], h[0] - el[0]); x.save(); x.translate(...h); x.rotate(a); x.beginPath(); x.ellipse(10, 0, 32, 26, 0, 0, 7); x.ellipse(2, -24, 13, 10, -0.7, 0, 7); x.strokeStyle = INK; x.lineWidth = 14; x.stroke(); x.fillStyle = col; x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(-31, -24, 17, 48, 8); x.fill(); x.restore(); };
  const [bc, bh] = ['#6b4330', '#f0e2cb'];
  if (o.blanket) { const b = o.blanket, bk = [s.hip[0] - s.n[0] * 62, s.hip[1] + 34]; soft(x, hull([[s.top[0] - 34 * s.n[0], s.top[1] + 6], [s.sh[0] - 74, s.sh[1] + 60], bk, [s.hip[0] + 20, s.hip[1] + 40], [s.sh[0] + 28, s.sh[1] + 40], [s.top[0] + 20, s.top[1] + 10]]), 20, '#7c2f55'); }
  limb(x, s.aB, L.limb * 0.86, back); mitt(s.aB[2], s.aB[1], '#17877f');
  inked(x, s.lB, L.limb * 0.92, back); boot(s.lB, '#4f3126', '#c9baa6'); inked(x, s.lF, L.limb * 0.96, front); boot(s.lF, bc, bh);
  // puffer vest: bean body, quilt rows, zip, fleece collar
  x.save(); x.translate(...s.hip); x.rotate(p.lean * D2R); const bean = () => { x.beginPath(); x.moveTo(-54, 26); x.bezierCurveTo(-74, -60, -66, -T * 0.86, -34, -T * 0.96); x.quadraticCurveTo(4, -T * 1.05, 40, -T * 0.94); x.bezierCurveTo(70, -T * 0.8, 74, -60, 58, 26); x.quadraticCurveTo(0, 50, -54, 26); x.closePath(); };
  bean(); x.strokeStyle = INK; x.lineWidth = 14; x.stroke(); const vg = x.createLinearGradient(-66, 0, 70, 0); vg.addColorStop(0, '#c77a12'); vg.addColorStop(0.5, '#f0a922'); vg.addColorStop(1, '#ffcf52'); x.fillStyle = vg; x.fill();
  x.save(); bean(); x.clip(); for (let i = 0; i < 6; i++) { const y = -T * 0.8 + i * 42; x.strokeStyle = 'rgba(140,74,8,0.75)'; x.lineWidth = 6; x.beginPath(); x.moveTo(-90, y - 6); x.quadraticCurveTo(0, y + 16, 90, y - 8); x.stroke(); x.strokeStyle = 'rgba(255,240,180,0.6)'; x.lineWidth = 5; x.beginPath(); x.moveTo(-60, y + 10); x.quadraticCurveTo(0, y + 29, 60, y + 8); x.stroke(); } x.strokeStyle = '#7a4408'; x.lineWidth = 6; x.beginPath(); x.moveTo(36, -T); x.quadraticCurveTo(54, -T * 0.5, 40, 40); x.stroke(); x.restore();
  x.beginPath(); x.roundRect(-40, -T * 1.06, 84, 40, 19); x.strokeStyle = INK; x.lineWidth = 12; x.stroke(); x.fillStyle = '#fff3dc'; x.fill(); x.restore();
  if (o.blanket) { const f = (u, v) => [s.top[0] - s.d[0] * u + s.n[0] * v, s.top[1] - s.d[1] * u + s.n[1] * v]; soft(x, hull([f(2, -30), f(16, 26), f(T * 0.55, 18), f(T * 0.98, -8), f(T * 1.05, -62), f(T * 0.5, -64)]), 14, '#a4416e'); x.save(); x.strokeStyle = 'rgba(255,214,150,0.75)'; x.lineWidth = 6; for (const v of [-44, -14]) { x.beginPath(); x.moveTo(...f(4, v * 0.6)); x.lineTo(...f(T * 1.0, v)); x.stroke(); } for (const u of [0.26, 0.55, 0.84]) { x.beginPath(); x.moveTo(...f(T * u, -72)); x.lineTo(...f(T * u, 22)); x.stroke(); } x.restore(); }
  // head: offset shade disc keeps the lit crescent on the facing side
  const tilt = (p.lean * 0.55 + (o.nod || 0)) * D2R, h = s.head; x.save(); x.translate(...h); x.rotate(tilt); blob(x, 0, 0, R, R, 0, '#ffffff', 7);
  x.save(); x.beginPath(); x.arc(0, 0, R, 0, 7); x.clip(); blob(x, -0.36 * R, 0.24 * R, R * 0.86, R * 0.86, 0, '#cfd6e6'); if (ice > 0.02) { x.fillStyle = `rgba(150,212,246,${0.6 * ice})`; x.fillRect(-R, -R, 2 * R, 2 * R); x.strokeStyle = `rgba(255,255,255,${ice})`; x.lineWidth = 5; for (const [a, b, c, d] of [[70, 20, 26, 6], [26, 6, 34, -22], [26, 6, 2, 26], [44, 62, 22, 34], [-52, 44, -20, 24]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); } } x.restore();
  // beanie
  const dome = () => { x.beginPath(); x.moveTo(-1.02 * R, -0.24 * R); x.bezierCurveTo(-1.1 * R, -1.05 * R, -0.6 * R, -1.42 * R, -0.05 * R, -1.42 * R); x.bezierCurveTo(0.6 * R, -1.42 * R, 1.02 * R, -1.0 * R, 0.98 * R, -0.34 * R); x.closePath(); };
  blob(x, -0.12 * R + (o.wind || 0) * -8, -1.6 * R, 0.3 * R, 0.29 * R, 0, '#fff7e8', 7); dome(); x.strokeStyle = INK; x.lineWidth = 14; x.stroke(); x.fillStyle = '#1b8f8c'; x.fill(); x.save(); dome(); x.clip(); x.strokeStyle = '#f6e7c8'; x.lineWidth = 0.17 * R; x.beginPath(); x.moveTo(-1.2 * R, -0.78 * R); for (let k = 0; k <= 10; k++) x.lineTo((-1.1 + k * 0.22) * R, (-0.86 + (k % 2) * 0.17) * R); x.stroke(); x.strokeStyle = 'rgba(8,60,66,0.4)'; x.lineWidth = 5; for (const k of [-0.6, -0.2, 0.2, 0.6]) { x.beginPath(); x.moveTo(k * R * 1.3, -0.3 * R); x.quadraticCurveTo(k * R * 1.2, -1.0 * R, k * R * 0.3, -1.42 * R); x.stroke(); } x.restore();
  x.save(); x.rotate(-0.05); x.beginPath(); x.roundRect(-1.12 * R, -0.52 * R, 2.2 * R, 0.4 * R, 0.17 * R); x.strokeStyle = INK; x.lineWidth = 14; x.stroke(); x.fillStyle = '#137372'; x.fill(); x.strokeStyle = 'rgba(180,240,230,0.4)'; x.lineWidth = 5; for (let k = -5; k <= 5; k++) { x.beginPath(); x.moveTo(k * 0.19 * R, -0.47 * R); x.lineTo(k * 0.19 * R, -0.17 * R); x.stroke(); } x.restore();
  if (snow > 0.02) { x.fillStyle = '#f7fbff'; x.beginPath(); x.moveTo(-0.9 * R, -0.86 * R); x.quadraticCurveTo(-0.6 * R, (-1.45 - 0.35 * snow) * R, -0.1 * R, (-1.45 - 0.5 * snow) * R); x.quadraticCurveTo(0.6 * R, (-1.4 - 0.4 * snow) * R, 0.88 * R, -0.84 * R); x.quadraticCurveTo(0.3 * R, -1.12 * R, -0.1 * R, -1.1 * R); x.quadraticCurveTo(-0.5 * R, -1.1 * R, -0.9 * R, -0.86 * R); x.globalAlpha = clamp(snow * 3); x.fill(); x.globalAlpha = 1; }
  if (ice > 0.12) { x.fillStyle = '#bfe8ff'; x.rotate(-tilt); for (const [a, b, l] of [[-0.86, -0.1, 34], [-0.5, -0.12, 52], [-0.1, -0.14, 30], [0.34, -0.18, 46], [0.78, -0.22, 26]]) icicle(x, a * R, b * R, 11, l * ice); }
  x.restore();
  if (snow > 0.1) { const q = [s.top[0] - s.n[0] * 40 - s.d[0] * 26, s.top[1] - s.n[1] * 40 - s.d[1] * 26]; blob(x, q[0], q[1], 48 * snow + 8, 20 * snow, p.lean * D2R, '#f7fbff'); }
  if (o.log) { x.save(); x.translate(s.aF[2][0] + 6, s.aF[2][1] - 12); x.rotate(o.log.rot || 0); drawLog(x, 160, 23); x.restore(); }
  if (o.stick) { const a = s.aF[2]; x.save(); x.translate(...a); x.rotate((o.stick.rot || -14) * D2R); limb(x, [[-40, 0], [230, 0]], 22, INK); limb(x, [[-40, 0], [230, 0]], 9, '#a87a50'); x.beginPath(); x.roundRect(206, -23, 56, 46, 14); x.strokeStyle = INK; x.lineWidth = 12; x.stroke(); x.fillStyle = `rgb(255,${Math.round(lerp(248, 214, o.stick.toast || 0))},${Math.round(lerp(238, 150, o.stick.toast || 0))})`; x.fill(); x.restore(); }
  inked(x, s.aF, L.limb * 0.88, front); if (ice > 0.2) { x.fillStyle = '#bfe8ff'; const [a, e, h2] = s.aF; for (const u of [0.3, 0.62]) { const m = u < 0.5 ? [lerp(a[0], e[0], u * 2), lerp(a[1], e[1], u * 2)] : [lerp(e[0], h2[0], u * 2 - 1), lerp(e[1], h2[1], u * 2 - 1)]; icicle(x, m[0], m[1] + 17, 10, 44 * ice); } }
  mitt(s.aF[2], s.aF[1], '#22b3a6'); return out;
}

export function drawJesus(x, p, o = {}) {
  const s = skeleton(p), r = R, { d, n } = s, T = L.torso, sway = o.sway || 0, out = { s }, G = GROUND;
  const F = (u, v) => [s.top[0] - d[0] * u + n[0] * v, s.top[1] - d[1] * u + n[1] * v];
  const flap = sway * 46 + Math.sin((o.t || 0) * 5) * 7 * sway, legs = [s.lF, s.lB], hemAt = l => [lerp(l[1][0], l[2][0], 0.74), lerp(l[1][1], l[2][1], 0.74)];
  // cloak hanging behind
  const hb = [Math.min(s.hip[0] - 104, hemAt(s.lB)[0] - 72) - flap, G - 40]; soft(x, hull([F(4, -34), F(6, 22), F(T * 0.4, -66), [s.hip[0] - n[0] * 84 - flap * 0.4, s.hip[1] - n[1] * 58], hb, [hb[0] + 104, G - 34], [s.hip[0] + 10, s.hip[1] + 40]]), 16, '#0f4a40', 7);
  x.strokeStyle = '#0a332f'; x.lineWidth = 6; for (const v of [0.35, 0.7]) { x.beginPath(); x.moveTo(...F(T * 0.7, -48)); x.quadraticCurveTo(s.hip[0] - 60 - flap * 0.5, s.hip[1] + 40, lerp(hb[0], hb[0] + 86, v), G - 44); x.stroke(); }
  // far arm, feet, tunic skirt
  inked(x, [s.aB[1], s.aB[2]], L.limb * 0.8, '#d5d9e4'); inked(x, [s.aB[0], s.aB[1]], L.limb * 1.3, '#c9b993');
  for (const [i, l] of legs.entries()) { const a = l[2], bent = l[2][0] < l[1][0] - 60; blob(x, a[0] + (bent ? -4 : 14), a[1] + 4, bent ? 22 : 36, bent ? 28 : 17, 0, i ? '#b9c0d0' : '#eef1f7', 7); if (!bent) { x.strokeStyle = '#7a4a2a'; x.lineWidth = 8; x.beginPath(); x.moveTo(a[0] - 16, a[1] + 16); x.lineTo(a[0] + 46, a[1] + 16); x.moveTo(a[0] + 6, a[1] - 10); x.lineTo(a[0] + 22, a[1] + 14); x.stroke(); } }
  const hF = hemAt(s.lF), hB = hemAt(s.lB), sk = vgrad(x, s.hip[1] - 40, G, '#fff6e0', '#e2cfa6');
  const skirt = hull([[s.hip[0] - n[0] * 34, s.hip[1] - n[1] * 34], [s.hip[0] + n[0] * 30, s.hip[1] + n[1] * 30], s.lF[1], s.lB[1], [hF[0] + 26, hF[1]], [hB[0] - 26, hB[1]], [hF[0] - 20, hF[1] + 4]]); soft(x, skirt, 24, sk);
  x.strokeStyle = 'rgba(160,128,78,0.65)'; x.lineWidth = 6; x.lineCap = 'round'; for (const v of [0.25, 0.55, 0.82]) { x.beginPath(); x.moveTo(lerp(s.hip[0] - 20, s.hip[0] + 24, v), s.hip[1] + 6); x.quadraticCurveTo(lerp(s.lB[1][0], s.lF[1][0], v), lerp(s.lB[1][1], s.lF[1][1], v), lerp(hB[0] - 26, hF[0] + 26, v), lerp(hB[1], hF[1], v) + 10); x.stroke(); }
  x.strokeStyle = '#d9a441'; x.lineWidth = 9; x.beginPath(); x.moveTo(hB[0] - 44, hB[1] + 13); x.quadraticCurveTo((hF[0] + hB[0]) / 2, Math.max(hF[1], hB[1]) + 24, hF[0] + 45, hF[1] + 13); x.stroke();
  soft(x, hull([F(6, -22), F(6, 24), F(T * 0.5, 34), F(T, 34), F(T, -34), F(T * 0.5, -36)]), 14, '#f6e9cb');
  x.strokeStyle = '#9b6a33'; x.lineWidth = 17; x.beginPath(); x.moveTo(...F(T * 0.86, -46)); x.quadraticCurveTo(...F(T * 0.95, 0), ...F(T * 0.86, 47)); x.stroke(); x.strokeStyle = '#d9a864'; x.lineWidth = 5; x.beginPath(); x.moveTo(...F(T * 0.85, -44)); x.quadraticCurveTo(...F(T * 0.93, 0), ...F(T * 0.85, 45)); x.stroke(); limb(x, [F(T * 0.9, 30), [F(T * 0.9, 34)[0] + 4, F(T * 0.9, 34)[1] + 78]], 9, '#9b6a33');
  // cloak over the back and near shoulder
  soft(x, hull([F(-2, -34), F(0, 10), F(T * 0.45, 8), F(T * 1.25, -14), F(T * 1.3, -70 - flap * 0.2), F(T * 0.5, -66)]), 13, '#1b6b59'); x.strokeStyle = '#e3b34f'; x.lineWidth = 9; x.beginPath(); x.moveTo(...F(4, 24)); x.quadraticCurveTo(...F(T * 0.5, 24), ...F(T * 1.28, -2)); x.stroke();
  // head
  x.save(); x.translate(...s.head); x.rotate((p.lean * 0.45 + (o.nod || 0)) * D2R); const lag = sway * 0.2, E = (cx, cy, a, b, rot = 0) => { x.beginPath(); x.ellipse(cx * r, cy * r, a * r, b * r, rot, 0, 7); };
  const hair = x.createLinearGradient(-1.2 * r, 0, 0.6 * r, 0); hair.addColorStop(0, '#3c2414'); hair.addColorStop(0.5, '#5e3a20'); hair.addColorStop(1, '#774b2a');
  const hairPath = () => { x.beginPath(); x.moveTo(0.78 * r, -0.72 * r); x.bezierCurveTo(0.4 * r, -1.28 * r, -0.62 * r, -1.36 * r, -1.02 * r, -0.62 * r); x.bezierCurveTo(-1.34 * r, 0.02 * r, (-1.26 - lag) * r, 0.95 * r, (-0.86 - lag) * r, 1.62 * r); x.quadraticCurveTo((-0.62 - lag) * r, 1.95 * r, (-0.4 - lag) * r, 1.84 * r); x.bezierCurveTo(-0.2 * r, 1.5 * r, -0.12 * r, 1.0 * r, -0.2 * r, 0.5 * r); x.bezierCurveTo(-0.28 * r, -0.1 * r, 0.02 * r, -0.62 * r, 0.78 * r, -0.72 * r); x.closePath(); };
  x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 14; hairPath(); x.stroke(); x.fillStyle = '#e9ebf2'; x.fillRect(-0.2 * r, 0.3 * r, 0.5 * r, 0.9 * r);
  E(0.36, 0, 0.66, 0.86, 0.06); x.stroke(); const beard = () => { x.beginPath(); x.moveTo(-0.2 * r, -0.02 * r); x.bezierCurveTo(-0.05 * r, 0.42 * r, 0.55 * r, 0.62 * r, 1.03 * r, 0.24 * r); x.bezierCurveTo(1.06 * r, 0.75 * r, 0.8 * r, 1.18 * r, 0.42 * r, 1.16 * r); x.bezierCurveTo(0.02 * r, 1.08 * r, -0.2 * r, 0.6 * r, -0.2 * r, -0.02 * r); x.closePath(); }; beard(); x.stroke();
  x.fillStyle = '#ffffff'; E(0.36, 0.0, 0.66, 0.86, 0.06); x.fill(); x.save(); E(0.36, 0.0, 0.66, 0.86, 0.06); x.clip(); x.fillStyle = '#cfd6e6'; E(-0.12, 0.2, 0.52, 0.8, 0.2); x.fill(); x.restore();
  x.fillStyle = '#5d3a20'; beard(); x.fill(); x.fillStyle = hair; hairPath(); x.fill();
  x.strokeStyle = 'rgba(196,142,92,0.8)'; x.lineWidth = 5; for (const c of [[0.3, -0.98, -0.62, -0.62, -0.62, 0.5], [-0.1, -1.08, -0.98, -0.5, -0.9, 0.7], [0.5, -0.84, -0.34, -0.6, -0.4, 0.2]]) { x.beginPath(); x.moveTo(c[0] * r, c[1] * r); x.quadraticCurveTo(c[2] * r, c[3] * r, c[4] * r, c[5] * r); x.stroke(); }
  if (o.snow > 0.05) { x.fillStyle = '#f7fbff'; x.beginPath(); x.moveTo(0.62 * r, -0.86 * r); x.bezierCurveTo(0.3 * r, (-1.3 - 0.25 * o.snow) * r, -0.6 * r, (-1.38 - 0.25 * o.snow) * r, -0.98 * r, -0.7 * r); x.bezierCurveTo(-0.6 * r, -1.12 * r, 0.1 * r, -1.12 * r, 0.62 * r, -0.86 * r); x.globalAlpha = clamp(o.snow * 2.5); x.fill(); x.globalAlpha = 1; }
  out.halo = [-0.12 * r, -1.62 * r]; out.headM = x.getTransform(); x.restore();
  if (o.snow > 0.1) { const q = F(8, -44); blob(x, q[0], q[1], 40, 17 * o.snow, p.lean * D2R, '#f7fbff'); }
  // near arm: wide cream sleeve with a gold cuff, bare forearm
  const a = s.aF[0], e = s.aF[1], ux = (e[0] - a[0]) / L.arm, uy = (e[1] - a[1]) / L.arm, q = (u, v) => [a[0] + ux * u - uy * v, a[1] + uy * u + ux * v];
  inked(x, [s.aF[1], s.aF[2]], L.limb * 0.86, '#ffffff'); soft(x, hull([q(-4, -16), q(-4, 16), q(L.arm + 10, 34), q(L.arm + 16, -24)]), 11, '#fbeed0'); x.strokeStyle = '#d9a441'; x.lineWidth = 10; x.beginPath(); x.moveTo(...q(L.arm + 12, 40)); x.quadraticCurveTo(...q(L.arm + 25, 6), ...q(L.arm + 18, -30)); x.stroke();
  soft(x, hull([q(-12, -26), q(-8, 24), q(62, 30), q(66, -26)]), 9, '#1b6b59', 6); x.strokeStyle = '#e3b34f'; x.lineWidth = 8; x.beginPath(); x.moveTo(...q(71, 36)); x.lineTo(...q(75, -32)); x.stroke(); return out;
}

// ---------- the guests. All face right, origin = ground under the body ----------
const eye = (x, cx, cy, r, shut) => { if (shut) { x.strokeStyle = INK; x.lineWidth = r * 0.62; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy - r * 0.5, r * 1.15, 0.35, 2.8); x.stroke(); } else { blob(x, cx, cy, r, r * 1.2, 0, INK); blob(x, cx + r * 0.3, cy - r * 0.42, r * 0.34, r * 0.34, 0, '#fff'); } };
const blinkAt = (t, k) => ((t + k * 1.3) % 3.4) < 0.13;
export function drawRabbit(x, t, o = {}) { const b = 'white', c = '#f3eef7', sh = '#cfc6dc', e = Math.sin(t * 5 + 1) > 0.86 ? 0.25 : 0; blob(x, -56, -42, 20, 19, 0, '#ffffff', 7); blob(x, -6, -50, 56, 48, -0.12, c, 7); blob(x, -24, -24, 34, 22, 0, sh, 5); blob(x, 30, -10, 22, 11, 0, c, 6);
  for (const [a, col] of [[-0.42 - e, sh], [-0.12, c]]) { x.save(); x.translate(38, -112); x.rotate(a); blob(x, 0, -40, 14, 46, 0, col, 7); blob(x, 1, -38, 6, 32, 0, '#f3a7bd'); x.restore(); } blob(x, 48, -92, 37, 33, 0, c, 7); eye(x, 60, -98, 6.5, o.sleep || blinkAt(t, 1)); blob(x, 82, -90, 5, 4, 0, '#e8799a'); blob(x, 62, -80, 9, 5, 0, 'rgba(244,150,175,0.55)'); }
export function drawFox(x, t, o = {}) { const c = '#ee7a2b', d = '#b84f16', w = '#fff3e2', sl = o.sleep ? 1 : 0; x.save(); x.translate(-62, -34); x.rotate(-0.5 + 0.16 * Math.sin(t * 2.2) * (1 - sl)); x.beginPath(); x.moveTo(10, 24); x.bezierCurveTo(-90, 44, -150, -20, -118, -92); x.bezierCurveTo(-84, -70, -20, -58, 16, -14); x.closePath(); x.strokeStyle = INK; x.lineWidth = 14; x.lineJoin = 'round'; x.stroke(); x.fillStyle = c; x.fill(); x.beginPath(); x.moveTo(-118, -92); x.bezierCurveTo(-142, -48, -120, -22, -98, -8); x.quadraticCurveTo(-88, -44, -76, -72); x.closePath(); x.fillStyle = w; x.fill(); x.restore();
  blob(x, -14, -66, 60, 64, 0.32, c, 7); blob(x, 22, -58, 25, 44, 0.25, w); for (const k of [14, 40]) { limb(x, [[k, -50], [k + 6, -8]], 36, INK); limb(x, [[k, -50], [k + 6, -8]], 22, '#3b2430'); } x.save(); x.translate(36, -150 + 26 * sl); x.rotate(0.12 * sl + 0.05 * Math.sin(t * 1.7)); for (const [ex, a] of [[-34, -0.3], [22, 0.12]]) { x.beginPath(); x.moveTo(ex - 22, -28); x.lineTo(ex + 6 + a * 30, -86); x.lineTo(ex + 28, -30); x.closePath(); x.strokeStyle = INK; x.lineWidth = 14; x.stroke(); x.fillStyle = ex < 0 ? d : c; x.fill(); }
  x.beginPath(); x.moveTo(-54, -14); x.bezierCurveTo(-50, -58, 40, -60, 50, -18); x.quadraticCurveTo(74, -4, 92, 14); x.quadraticCurveTo(60, 36, 14, 36); x.quadraticCurveTo(-50, 34, -54, -14); x.closePath(); x.strokeStyle = INK; x.lineWidth = 14; x.stroke(); x.fillStyle = c; x.fill(); x.beginPath(); x.moveTo(-40, 14); x.quadraticCurveTo(20, -4, 92, 14); x.quadraticCurveTo(56, 36, 14, 36); x.quadraticCurveTo(-26, 34, -40, 14); x.fillStyle = w; x.fill(); blob(x, 89, 12, 9, 8, 0, INK); eye(x, 28, -10, 7, sl || blinkAt(t, 2)); x.restore(); }
export function drawDeer(x, t, o = {}) { const c = '#b9793f', d = '#8c5527', w = '#ffeccd', nod = 0.07 * Math.sin(t * 1.3); for (const [k, col, f] of [[-92, d, 10], [58, d, -8], [-66, c, 0], [84, c, 0]]) { limb(x, [[k, -210], [k + f, -110], [k, -14]], 38, INK); limb(x, [[k, -210], [k + f, -110], [k, -14]], 24, col); limb(x, [[k, -16], [k + 4, -8]], 26, '#33222a'); } blob(x, -132, -264, 24, 16, 0.6, w, 7); blob(x, -4, -238, 128, 62, -0.06, c, 7); blob(x, -8, -206, 92, 24, 0, w); for (const [a, b] of [[-70, -268], [-34, -278], [6, -274], [-52, -246], [-10, -252]]) blob(x, a, b, 8, 7, 0, w);
  x.save(); x.translate(92, -262); x.rotate(nod); soft(x, hull([[-30, 14], [16, 34], [64, -118], [28, -124]]), 16, c); x.translate(58, -146); for (const s of [-1, 1]) { const a = [[0, -34], [s * 14 - 16, -92], [s * 48 - 26, -142]], b = [[s * 10 - 14, -84], [s * 14 + 14, -122]]; limb(x, a, 27, INK); limb(x, b, 24, INK); limb(x, a, 14, '#e9cf9f'); limb(x, b, 11, '#e9cf9f'); } blob(x, -38, -20, 28, 13, 0.5, d, 7); blob(x, 4, -8, 45, 36, 0.2, c, 7); blob(x, 48, 10, 32, 21, 0.25, w, 6); blob(x, 4, -8, 42, 33, 0.2, c); blob(x, 74, 6, 9, 7, 0, INK); eye(x, 16, -16, 7, o.sleep || blinkAt(t, 3)); x.restore(); }
export function drawBear(x, t, o = {}) { // up: 1 walking in, 0 lying down
  const c = '#7d4e31', d = '#5c3723', m = '#d3a577', up = o.up || 0, H = up * 118, br = 6 * Math.sin(t * 1.9), g = Math.sin(o.walk || 0); if (up > 0.03) for (const [k, col, s] of [[-170, d, 1], [120, d, -1], [-120, c, -1], [172, c, 1]]) { const a = [[k, -80 - H], [k + g * s * 46 * up, -22]]; limb(x, a, 104, INK); limb(x, a, 90, col); }
  blob(x, -30, -124 - H - br, 252, 126 + br, -0.03, c, 7); blob(x, -40, -72 - H, 200, 58, 0, d); if (up < 0.6) { blob(x, -196, -34, 74, 36, 0, c, 7); }
  x.save(); x.translate(206, -146 - H * 1.05 + (1 - up) * 26); x.rotate(0.12 * (1 - up) + 0.04 * Math.sin(t * 1.5)); for (const [a, b] of [[-62, -72], [30, -84]]) { blob(x, a, b, 32, 31, 0, c, 7); blob(x, a + 3, b + 3, 17, 17, 0, m); } blob(x, 0, -8, 98, 88, 0, c, 7); blob(x, 56, 22, 58, 42, 0.05, m, 6); blob(x, 88, -2, 21, 15, 0.1, INK); x.strokeStyle = INK; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(84, 14); x.quadraticCurveTo(80, 42, 54, 42); x.stroke(); eye(x, 26, -26, 10, o.sleep || blinkAt(t, 4)); x.restore(); if (up < 0.6) { x.globalAlpha = clamp(1 - up * 1.8); blob(x, 176, -26, 78, 30, 0, d, 7); blob(x, 232, -24, 13, 11, 0, m); x.globalAlpha = 1; } }
