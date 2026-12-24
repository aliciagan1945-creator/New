// Seaside cast. YOU: tomato overalls, striped tee, yellow hard hat. JESUS: white tunic, royal blue mantle, leather carpenter's apron.
import { lerp, clamp, rng } from '../tree/util.js';
import { HIPX, GROUND, HEADR as R, L, skeleton, limb, vgrad } from '../tree/chars.js';
const D2R = Math.PI / 180, INK = '#1a1626';
const P = (lean, aF, aB, lF, lB) => ({ lean, aF, aB, lF, lB });
export const POSE = {
  stand: P(2, [12, 24], [-16, -4], [14, -8], [0, -16]),
  hamUp: P(-8, [128, 196], [62, 92], [20, -6], [-14, -26]),
  hamDn: P(16, [82, 74], [58, 80], [28, -4], [-16, -34]),
  proud: P(-9, [44, -52], [-44, 50], [18, -2], [-12, -16]),
  thumbs: P(-7, [66, 140], [-44, 50], [16, -4], [-10, -18]),
  run: P(26, [66, 104], [-50, -20], [30, -20], [-24, -60]),
  reach: P(34, [98, 92], [84, 80], [36, -4], [-26, -46]),
  tug: P(-34, [84, 88], [74, 80], [44, 26], [16, 0]),
  push: P(30, [96, 88], [82, 78], [26, -14], [-30, -44]),
  pushHi: P(26, [118, 106], [104, 94], [24, -16], [-34, -48]),
  flag: P(4, [174, 178], [164, 172], [10, -14], [-10, -34]),
  beg: P(12, [70, 120], [60, 112], [16, -88], [4, -93]),
  crouch: P(26, [40, 70], [30, 60], [52, -52], [30, -66]),
  awe: P(-13, [34, 60], [-30, -10], [16, -4], [-8, -18]),
  cheer: P(-8, [156, 172], [142, 162], [14, -4], [-10, -18]),
  guard: P(-12, [104, 150], [92, 138], [18, -4], [-14, -22]),
  cover: P(30, [124, 176], [112, 164], [34, -32], [10, -56]),
  point: P(-4, [118, 122], [-30, 24], [14, -6], [-6, -16]),
  puzzled: P(5, [54, 158], [-20, 0], [14, -8], [-4, -18]),
  touch: P(8, [80, 90], [-14, 6], [18, -6], [-10, -22]),
  lift: P(-3, [150, 172], [140, 166], [16, -4], [-12, -22]),
  sink: P(-14, [150, 164], [-52, -86], [34, -10], [8, -40]),
  dive: P(4, [170, 176], [30, 10], [10, -6], [-8, -22]),
  sit: P(-3, [-24, -30], [-34, -40], [86, 6], [78, -4]),
  sitUp: P(-10, [138, 164], [-34, -40], [92, 26], [80, 0]),
  jStand: P(2, [16, 84], [8, 74], [9, -5], [-2, -12]),
  jOffer: P(8, [70, 92], [10, 60], [18, -4], [-8, -22]),
  jCall: P(12, [92, 96], [118, 140], [22, -4], [-12, -26]),
  jUp: P(-6, [130, 190], [58, 92], [18, -4], [-10, -20]),
  jDn: P(24, [66, 50], [44, 62], [30, -14], [-8, -34]),
  jSit: P(1, [28, 70], [-30, -36], [85, 5], [77, -4]),
  jBless: P(2, [104, 122], [14, 70], [12, -5], [-4, -14]),
};
const inked = (x, pts, w, col, k = 14) => { limb(x, pts, w + k, INK); limb(x, pts, w, col); };
function hull(pts) { const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), h = q => { const r = []; for (const a of q) { while (r.length > 1 && c(r.at(-2), r.at(-1), a) <= 0) r.pop(); r.push(a); } r.pop(); return r; }; return [...h(p), ...h([...p].reverse())]; }
function soft(x, pts, r, col, ink = 7) { x.lineJoin = 'round'; const path = () => { x.beginPath(); pts.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.closePath(); }; if (ink) { path(); x.fillStyle = x.strokeStyle = INK; x.lineWidth = r * 2 + ink * 2; x.stroke(); x.fill(); } path(); x.fillStyle = x.strokeStyle = col; x.lineWidth = r * 2; x.stroke(); x.fill(); }
const blob = (x, cx, cy, a, b, rot, col, ink = 0) => { x.beginPath(); x.ellipse(cx, cy, a, b, rot, 0, 7); if (ink) { x.strokeStyle = INK; x.lineWidth = ink * 2; x.stroke(); } x.fillStyle = col; x.fill(); };
const box = (x, a, b, w, h, r, col, ink = 7) => { x.beginPath(); x.roundRect(a, b, w, h, r); if (ink) { x.strokeStyle = INK; x.lineWidth = ink * 2; x.lineJoin = 'round'; x.stroke(); } x.fillStyle = col; x.fill(); };
export function drawHammer(x, big = 0) { // origin = grip, head points up
  box(x, -9, -118, 18, 150, 8, '#c98a4c'); if (big) { box(x, -52, -168, 104, 62, 12, '#a87345'); x.fillStyle = 'rgba(255,230,180,0.35)'; x.fillRect(-46, -162, 92, 12); } else { box(x, -46, -150, 74, 36, 8, '#8fa0b4'); x.beginPath(); x.moveTo(24, -148); x.quadraticCurveTo(58, -146, 64, -116); x.quadraticCurveTo(44, -128, 24, -120); x.strokeStyle = INK; x.lineWidth = 12; x.stroke(); x.fillStyle = '#8fa0b4'; x.fill(); }
}
export function drawHat(x) { // origin = head centre
  const r = R, d = () => { x.beginPath(); x.moveTo(-1.02 * r, -0.36 * r); x.bezierCurveTo(-1.06 * r, -1.62 * r, 0.98 * r, -1.66 * r, 1.0 * r, -0.4 * r); x.closePath(); }; d(); x.strokeStyle = INK; x.lineWidth = 14; x.lineJoin = 'round'; x.stroke(); const g = x.createLinearGradient(-r, 0, r, 0); g.addColorStop(0, '#e79a08'); g.addColorStop(0.5, '#ffc81f'); g.addColorStop(1, '#ffe569'); x.fillStyle = g; x.fill();
  for (const k of [-0.36, 0.06, 0.46]) { x.beginPath(); x.moveTo(k * r * 1.5, -0.5 * r); x.quadraticCurveTo(k * r * 1.35, -1.2 * r, k * r * 0.8, -1.34 * r); x.strokeStyle = 'rgba(150,84,0,0.55)'; x.lineWidth = 8; x.stroke(); } x.beginPath(); x.ellipse(0.42 * r, -1.02 * r, 0.24 * r, 0.1 * r, 0.6, 0, 7); x.fillStyle = 'rgba(255,255,255,0.85)'; x.fill();
  box(x, -1.16 * r, -0.52 * r, 2.62 * r, 0.24 * r, 0.12 * r, '#f5ab10');
}

export function drawYou(x, p, o = {}) {
  const s = skeleton(p), out = { s }, front = vgrad(x, s.sh[1], GROUND, '#ffffff', '#e4e8f2'), back = '#c3cadb', T = L.torso;
  const boot = (l, col, hi) => { const a = Math.atan2(l[2][1] - l[1][1], l[2][0] - l[1][0]) - Math.PI / 2; x.save(); x.translate(...l[2]); x.rotate(clamp(a, -1.5, 1.2) * (Math.abs(a) > 1.2 ? 1 : 0.55)); x.beginPath(); x.moveTo(-25, -46); x.lineTo(25, -46); x.lineTo(26, -18); x.quadraticCurveTo(64, -14, 62, 20); x.lineTo(-28, 20); x.closePath(); x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 14; x.stroke(); x.fillStyle = col; x.fill(); x.fillStyle = hi; x.fillRect(-28, 9, 90, 12); x.restore(); };
  const sleeve = (l, col, st) => { const a = l[0], e = l[1], q = u => [lerp(a[0], e[0], u), lerp(a[1], e[1], u)]; inked(x, [q(0), q(0.62)], L.limb * 1.32, col); x.save(); x.lineCap = 'butt'; for (const u of [0.18, 0.5]) limb(x, [q(u), q(u + 0.13)], L.limb * 1.32, st); x.restore(); };
  const trouser = (l, col) => { const e = [lerp(l[1][0], l[2][0], 0.5), lerp(l[1][1], l[2][1], 0.5)]; inked(x, l, L.limb * 0.92, front); inked(x, [l[0], l[1], e], L.limb * 1.34, col); limb(x, [[lerp(l[1][0], l[2][0], 0.44), lerp(l[1][1], l[2][1], 0.44)], e], L.limb * 1.5, '#ff9d7a'); };
  inked(x, s.aB, L.limb * 0.84, back); sleeve(s.aB, '#d5dbe8', '#22376b'); trouser(s.lB, '#b5341f'); boot(s.lB, '#5a3a28', '#2b1f24'); trouser(s.lF, '#dd4a2c'); boot(s.lF, '#7b5136', '#2b1f24');
  // bean body: striped tee, then the bib overalls
  x.save(); x.translate(...s.hip); x.rotate(p.lean * D2R); const bean = () => { x.beginPath(); x.moveTo(-52, 26); x.bezierCurveTo(-70, -60, -62, -T * 0.86, -34, -T * 0.97); x.quadraticCurveTo(4, -T * 1.06, 40, -T * 0.95); x.bezierCurveTo(68, -T * 0.8, 72, -60, 56, 26); x.quadraticCurveTo(0, 50, -52, 26); x.closePath(); };
  bean(); x.strokeStyle = INK; x.lineWidth = 14; x.lineJoin = 'round'; x.stroke(); x.fillStyle = '#ffffff'; x.fill(); x.save(); bean(); x.clip(); x.strokeStyle = '#2b4484'; x.lineWidth = 15; for (let i = 0; i < 8; i++) { const y = -T * 1.0 + i * 32; x.beginPath(); x.moveTo(-90, y - 4); x.quadraticCurveTo(0, y + 14, 90, y - 6); x.stroke(); }
  const g = x.createLinearGradient(-66, 0, 70, 0); g.addColorStop(0, '#b5341f'); g.addColorStop(0.55, '#e4502f'); g.addColorStop(1, '#ff7650'); x.beginPath(); x.moveTo(-90, 60); x.lineTo(-90, -T * 0.44); x.quadraticCurveTo(-40, -T * 0.42, -22, -T * 0.74); x.lineTo(50, -T * 0.72); x.quadraticCurveTo(54, -T * 0.46, 90, -T * 0.42); x.lineTo(90, 60); x.closePath(); x.fillStyle = g; x.fill(); x.strokeStyle = INK; x.lineWidth = 7; x.stroke();
  for (const [a, b] of [[-16, -36], [44, 32]]) { x.strokeStyle = INK; x.lineWidth = 27; x.beginPath(); x.moveTo(a, -T * 0.68); x.lineTo(b, -T * 1.08); x.stroke(); x.strokeStyle = '#d5452a'; x.lineWidth = 15; x.stroke(); } x.strokeStyle = 'rgba(255,210,150,0.85)'; x.lineWidth = 4; x.setLineDash([10, 8]); x.strokeRect(-8, -T * 0.52, 48, 44); x.setLineDash([]); x.restore(); for (const a of [-13, 42]) blob(x, a, -T * 0.68, 9, 9, 0, '#ffd45a', 4); x.restore();
  // head: offset shade disc keeps the lit crescent on the facing side
  x.save(); x.translate(...s.head); x.rotate((p.lean * 0.55 + (o.nod || 0)) * D2R); blob(x, 0, 0, R, R, 0, '#ffffff', 7); x.save(); x.beginPath(); x.arc(0, 0, R, 0, 7); x.clip(); blob(x, -0.36 * R, 0.24 * R, R * 0.86, R * 0.86, 0, o.blue ? '#b4d2ee' : '#cfd6e6'); x.restore();
  if (o.hat !== false) { x.save(); x.translate(0, -(o.lift || 0)); x.rotate((o.tip || 0) * D2R - 0.06); drawHat(x); x.restore(); } x.restore();
  if (o.hammer) { const a = Math.atan2(s.aF[2][1] - s.aF[1][1], s.aF[2][0] - s.aF[1][0]); x.save(); x.translate(...s.aF[2]); x.rotate(a + 0.25); drawHammer(x); x.restore(); }
  inked(x, s.aF, L.limb * 0.88, front); sleeve(s.aF, '#ffffff', '#2b4484'); return out;
}

export function drawJesus(x, p, o = {}) {
  const s = skeleton(p), r = R, { d, n } = s, T = L.torso, sway = o.sway || 0, out = { s }, G = GROUND, MB = '#2350c8', MD = '#16307f', GOLD = '#f0bb4a';
  const F = (u, v) => [s.top[0] - d[0] * u + n[0] * v, s.top[1] - d[1] * u + n[1] * v];
  const flap = sway * 60 + Math.sin((o.t || 0) * 5) * 9 * sway, legs = [s.lF, s.lB], hemAt = l => [lerp(l[1][0], l[2][0], 0.74), lerp(l[1][1], l[2][1], 0.74)];
  // mantle hanging behind
  const hb = [Math.min(s.hip[0] - 100, hemAt(s.lB)[0] - 66) - flap, G - 62 - Math.abs(flap) * 0.5]; soft(x, hull([F(4, -34), F(6, 20), F(T * 0.4, -64), [s.hip[0] - n[0] * 80 - flap * 0.4, s.hip[1] - n[1] * 58], hb, [hb[0] + 96, G - 52], [s.hip[0] + 6, s.hip[1] + 40]]), 16, MD, 7);
  x.strokeStyle = '#0e2060'; x.lineWidth = 6; for (const v of [0.35, 0.7]) { x.beginPath(); x.moveTo(...F(T * 0.7, -48)); x.quadraticCurveTo(s.hip[0] - 60 - flap * 0.5, s.hip[1] + 40, lerp(hb[0], hb[0] + 86, v), G - 64); x.stroke(); }
  inked(x, [s.aB[1], s.aB[2]], L.limb * 0.8, '#d5d9e4'); inked(x, [s.aB[0], s.aB[1]], L.limb * 1.3, '#cfd3de');
  for (const [i, l] of legs.entries()) { const a = l[2], bent = l[2][0] < l[1][0] - 60; blob(x, a[0] + (bent ? -4 : 14), a[1] + 4, bent ? 22 : 36, bent ? 28 : 17, 0, i ? '#b9c0d0' : '#eef1f7', 7); if (!bent) { x.strokeStyle = '#7a4a2a'; x.lineWidth = 8; x.beginPath(); x.moveTo(a[0] - 16, a[1] + 16); x.lineTo(a[0] + 46, a[1] + 16); x.moveTo(a[0] + 6, a[1] - 10); x.lineTo(a[0] + 22, a[1] + 14); x.stroke(); } }
  const hF = hemAt(s.lF), hB = hemAt(s.lB), sk = vgrad(x, s.hip[1] - 40, G, '#ffffff', '#dfe4f0');
  soft(x, hull([[s.hip[0] - n[0] * 34, s.hip[1] - n[1] * 34], [s.hip[0] + n[0] * 30, s.hip[1] + n[1] * 30], s.lF[1], s.lB[1], [hF[0] + 26, hF[1]], [hB[0] - 26, hB[1]], [hF[0] - 20, hF[1] + 4]]), 24, sk);
  x.strokeStyle = 'rgba(120,134,170,0.6)'; x.lineWidth = 6; x.lineCap = 'round'; for (const v of [0.2, 0.86]) { x.beginPath(); x.moveTo(lerp(s.hip[0] - 20, s.hip[0] + 24, v), s.hip[1] + 6); x.quadraticCurveTo(lerp(s.lB[1][0], s.lF[1][0], v), lerp(s.lB[1][1], s.lF[1][1], v), lerp(hB[0] - 26, hF[0] + 26, v), lerp(hB[1], hF[1], v) + 10); x.stroke(); }
  x.strokeStyle = GOLD; x.lineWidth = 10; x.beginPath(); x.moveTo(hB[0] - 44, hB[1] + 13); x.quadraticCurveTo((hF[0] + hB[0]) / 2, Math.max(hF[1], hB[1]) + 24, hF[0] + 45, hF[1] + 13); x.stroke();
  soft(x, hull([F(6, -22), F(6, 24), F(T * 0.5, 34), F(T, 34), F(T, -34), F(T * 0.5, -36)]), 14, '#ffffff');
  // carpenter's apron: chest to knee, one pocket, pencil
  { const k = [lerp(s.hip[0], s.lF[1][0], 0.86), lerp(s.hip[1], s.lF[1][1], 0.9)], k2 = [lerp(s.hip[0], s.lB[1][0], 0.6) + 4, lerp(s.hip[1], s.lB[1][1], 0.9)]; soft(x, hull([F(T * 0.3, 2), F(T * 0.3, 30), F(T, 42), F(T, -10), [k[0] + 30, k[1]], [k2[0], k2[1]]]), 9, '#a5672f', 5); x.strokeStyle = '#ffd59a'; x.lineWidth = 4; x.setLineDash([9, 8]); x.beginPath(); x.moveTo(...F(T * 0.34, 28)); x.lineTo(...F(T * 0.96, 40)); x.lineTo(k[0] + 28, k[1] - 6); x.stroke(); x.setLineDash([]); x.strokeStyle = '#6d3f1b'; x.lineWidth = 14; x.beginPath(); x.moveTo(...F(T * 0.9, -46)); x.quadraticCurveTo(...F(T * 0.98, 0), ...F(T * 0.9, 50)); x.stroke(); const a = F(T * 0.52, 20); x.save(); x.translate(...a); x.rotate(0.2 + p.lean * D2R); box(x, -5, -34, 11, 42, 3, '#ffc93c', 4); x.restore(); }
  soft(x, hull([F(-2, -34), F(0, 10), F(T * 0.45, 0), F(T * 1.2, -26), F(T * 1.25, -70 - flap * 0.2), F(T * 0.5, -66)]), 13, MB); x.strokeStyle = GOLD; x.lineWidth = 9; x.beginPath(); x.moveTo(...F(4, 22)); x.quadraticCurveTo(...F(T * 0.5, 16), ...F(T * 1.24, -14)); x.stroke();
  // head
  x.save(); x.translate(...s.head); x.rotate((p.lean * 0.45 + (o.nod || 0)) * D2R); const lag = sway * 0.26, E = (cx, cy, a, b, rot = 0) => { x.beginPath(); x.ellipse(cx * r, cy * r, a * r, b * r, rot, 0, 7); };
  const hair = x.createLinearGradient(-1.2 * r, 0, 0.6 * r, 0); hair.addColorStop(0, '#3c2414'); hair.addColorStop(0.5, '#5e3a20'); hair.addColorStop(1, '#774b2a');
  const hairPath = () => { x.beginPath(); x.moveTo(0.78 * r, -0.72 * r); x.bezierCurveTo(0.4 * r, -1.28 * r, -0.62 * r, -1.36 * r, -1.02 * r, -0.62 * r); x.bezierCurveTo(-1.34 * r, 0.02 * r, (-1.26 - lag) * r, 0.95 * r, (-0.86 - lag) * r, 1.62 * r); x.quadraticCurveTo((-0.62 - lag) * r, 1.95 * r, (-0.4 - lag) * r, 1.84 * r); x.bezierCurveTo(-0.2 * r, 1.5 * r, -0.12 * r, 1.0 * r, -0.2 * r, 0.5 * r); x.bezierCurveTo(-0.28 * r, -0.1 * r, 0.02 * r, -0.62 * r, 0.78 * r, -0.72 * r); x.closePath(); };
  x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 14; hairPath(); x.stroke(); x.fillStyle = '#e9ebf2'; x.fillRect(-0.2 * r, 0.3 * r, 0.5 * r, 0.9 * r);
  E(0.36, 0, 0.66, 0.86, 0.06); x.stroke(); const beard = () => { x.beginPath(); x.moveTo(-0.2 * r, -0.02 * r); x.bezierCurveTo(-0.05 * r, 0.42 * r, 0.55 * r, 0.62 * r, 1.03 * r, 0.24 * r); x.bezierCurveTo(1.06 * r, 0.75 * r, 0.8 * r, 1.18 * r, 0.42 * r, 1.16 * r); x.bezierCurveTo(0.02 * r, 1.08 * r, -0.2 * r, 0.6 * r, -0.2 * r, -0.02 * r); x.closePath(); }; beard(); x.stroke();
  x.fillStyle = '#ffffff'; E(0.36, 0.0, 0.66, 0.86, 0.06); x.fill(); x.save(); E(0.36, 0.0, 0.66, 0.86, 0.06); x.clip(); x.fillStyle = '#cfd6e6'; E(-0.12, 0.2, 0.52, 0.8, 0.2); x.fill(); x.restore();
  x.fillStyle = '#5d3a20'; beard(); x.fill(); x.fillStyle = hair; hairPath(); x.fill();
  x.strokeStyle = 'rgba(196,142,92,0.8)'; x.lineWidth = 5; for (const c of [[0.3, -0.98, -0.62, -0.62, -0.62, 0.5], [-0.1, -1.08, -0.98, -0.5, -0.9, 0.7], [0.5, -0.84, -0.34, -0.6, -0.4, 0.2]]) { x.beginPath(); x.moveTo(c[0] * r, c[1] * r); x.quadraticCurveTo(c[2] * r, c[3] * r, c[4] * r, c[5] * r); x.stroke(); }
  out.halo = [-0.12 * r, -1.62 * r]; out.headM = x.getTransform(); x.restore();
  // near arm: rolled white sleeve, bare forearm
  const a = s.aF[0], e = s.aF[1], ux = (e[0] - a[0]) / L.arm, uy = (e[1] - a[1]) / L.arm, q = (u, v) => [a[0] + ux * u - uy * v, a[1] + uy * u + ux * v];
  if (o.mallet) { const g = Math.atan2(s.aF[2][1] - e[1], s.aF[2][0] - e[0]); x.save(); x.translate(...s.aF[2]); x.rotate(g + 0.2); drawHammer(x, 1); x.restore(); }
  inked(x, [s.aF[1], s.aF[2]], L.limb * 0.88, '#ffffff'); soft(x, hull([q(-4, -16), q(-4, 16), q(L.arm - 4, 27), q(L.arm - 2, -22)]), 11, '#f4f6fb'); x.strokeStyle = GOLD; x.lineWidth = 10; x.beginPath(); x.moveTo(...q(L.arm + 2, 32)); x.quadraticCurveTo(...q(L.arm + 12, 4), ...q(L.arm + 4, -28)); x.stroke();
  soft(x, hull([q(-12, -26), q(-8, 24), q(50, 28), q(54, -26)]), 9, MB, 6); x.strokeStyle = GOLD; x.lineWidth = 8; x.beginPath(); x.moveTo(...q(59, 34)); x.lineTo(...q(63, -32)); x.stroke(); return out;
}

// ---------- little ones ----------
export function drawCrab(x, t, o = {}) { // origin = ground
  const c = '#ff5a3c', d = '#c5301f', w = Math.sin(t * 26) * (o.run ? 1 : 0.12); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = s * (34 + i * 13), k = 10 * w * (i % 2 ? 1 : -1); limb(x, [[a * 0.8, -44], [a + s * 26 + k, -40], [a + s * 34 + k, -4]], 17, INK); limb(x, [[a * 0.8, -44], [a + s * 26 + k, -40], [a + s * 34 + k, -4]], 8, d); }
  for (const s of [-1, 1]) { const up = o.up ? 34 : 0; limb(x, [[s * 46, -60], [s * 82, -84 - up]], 22, INK); limb(x, [[s * 46, -60], [s * 82, -84 - up]], 12, c); x.save(); x.translate(s * 88, -104 - up); x.rotate(s * 0.4 + 0.2 * Math.sin(t * 9 + s)); blob(x, 0, 0, 26, 22, 0, c, 7); x.fillStyle = INK; x.beginPath(); x.moveTo(0, 0); x.lineTo(-10, -30); x.lineTo(14, -28); x.fill(); x.restore(); }
  for (const s of [-1, 1]) { limb(x, [[s * 18, -74], [s * 20, -104]], 15, INK); blob(x, s * 20, -110, 13, 13, 0, '#fff', 6); blob(x, s * 20 + 4, -110, 6, 7, 0, INK); } blob(x, 0, -52, 62, 38, 0, c, 7); blob(x, -14, -66, 26, 9, -0.1, 'rgba(255,220,190,0.6)'); x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.arc(0, -52, 18, 0.4, 2.7); x.stroke();
  if (o.bag) { x.save(); x.translate(100, -150); x.rotate(0.12 * w); box(x, -36, 0, 72, 52, 8, '#8a5a34'); x.fillStyle = '#e8c07a'; x.fillRect(-22, 0, 9, 52); x.fillRect(14, 0, 9, 52); x.strokeStyle = INK; x.lineWidth = 8; x.beginPath(); x.arc(0, 2, 15, Math.PI, 0); x.stroke(); x.restore(); }
}
export function drawGull(x, t, o = {}) { // origin = feet
  const f = o.fly ? Math.sin(t * 15) : 0; for (const k of [-8, 14]) { limb(x, [[k, -30], [k + 2, -3]], 13, INK); limb(x, [[k, -30], [k + 2, -3]], 6, '#ff9d2e'); } x.beginPath(); x.moveTo(-40, -58); x.lineTo(-102, -74); x.lineTo(-92, -48); x.closePath(); x.strokeStyle = INK; x.lineWidth = 14; x.lineJoin = 'round'; x.stroke(); x.fillStyle = '#5a6a86'; x.fill(); blob(x, -8, -58, 56, 32, -0.12, '#ffffff', 7);
  blob(x, 42, -96 + 3 * Math.sin(t * 4), 28, 26, 0, '#ffffff', 7); x.beginPath(); x.moveTo(64, -102); x.lineTo(100, -90); x.lineTo(64, -82); x.closePath(); x.strokeStyle = INK; x.lineWidth = 12; x.stroke(); x.fillStyle = '#ffb02e'; x.fill(); blob(x, 50, -101, 5, 6, 0, INK);
  if (o.fly) { x.save(); x.translate(-10, -72); x.scale(1, f); x.beginPath(); x.moveTo(-34, 0); x.quadraticCurveTo(-60, -90, -120, -120); x.quadraticCurveTo(-20, -110, 26, 0); x.closePath(); x.stroke(); x.fillStyle = '#a9b7d0'; x.fill(); x.restore(); } else { blob(x, -18, -62, 44, 19, 0.12, '#a9b7d0', 5); }
}
export { inked, hull, soft, blob, box };
