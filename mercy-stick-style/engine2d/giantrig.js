// Articulated 2D giant (Mercy Stick look). Front 3/4 view, origin = between the feet, scale applied by caller via s.scale.
// Arms and legs are 2-bone IK chains (elbows / knees bend naturally toward the outside), torso leans on the pelvis, auto breathing.
// s = { x, y, scale, t, drop (crouch px), lean (rad), footL [x,y], footR [x,y], handL [x,y], handR [x,y]  (targets in body space, origin = feet),
//       club (rad, 0 = hanging down), noClub, mouth 0..1, laugh 0..1, look (-1..1), headTilt, dizzy 0..1, crack 0..1 (armour cracks),
//       helmetOff (bool), blood 0..1 (forehead trickle), bump 0..1, fall 0..1 (topples to screen-right), squint }
import { INK, P, ell, ink, lines, rng, lerp } from './paint.js';

const C = { skin: '#d9a57a', skinS: '#b98458', skinD: '#9a6a44', bronze: '#c99a45', bronzeS: '#9a7030', bronzeL: '#f0c977', leather: '#6b4528', leatherS: '#4f321c', beard: '#2a1a14', club: '#8a5a32', clubS: '#62401f', blood: '#c4161c' };
export function ik(A, T, L1, L2, bend) {
  let dx = T[0] - A[0], dy = T[1] - A[1], d = Math.hypot(dx, dy); const dm = Math.min(d, L1 + L2 - 0.5); if (d < 1e-3) { dx = 0; dy = 1; d = 1; }
  const a = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + dm * dm - L2 * L2) / (2 * L1 * dm)))), base = Math.atan2(dy, dx);
  const E = [A[0] + Math.cos(base + bend * a) * L1, A[1] + Math.sin(base + bend * a) * L1];
  const ang2 = Math.atan2(T[1] - E[1], T[0] - E[0]), H = d > L1 + L2 - 0.5 ? [E[0] + Math.cos(ang2) * L2, E[1] + Math.sin(ang2) * L2] : T;
  return [E, H];
}
function seg(c, a, b, w0, w1, col, hi) { // tapered limb segment with ink outline
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), n = [-Math.sin(ang), Math.cos(ang)];
  const p = new Path2D(); p.moveTo(a[0] + n[0] * w0 / 2, a[1] + n[1] * w0 / 2); p.lineTo(b[0] + n[0] * w1 / 2, b[1] + n[1] * w1 / 2);
  p.arc(b[0], b[1], w1 / 2, ang + Math.PI / 2, ang - Math.PI / 2, true); p.lineTo(a[0] - n[0] * w0 / 2, a[1] - n[1] * w0 / 2); p.arc(a[0], a[1], w0 / 2, ang - Math.PI / 2, ang + Math.PI / 2, true); p.closePath();
  ink(c, p, { fill: col, line: 3.2, detail: hi ? (x) => lines(x, [[[a[0] + n[0] * w0 * 0.28, a[1] + n[1] * w0 * 0.28], [b[0] + n[0] * w1 * 0.28, b[1] + n[1] * w1 * 0.28]]], hi, 2.4) : null });
}
export function drawGiantRig(c, s) {
  const st = { x: 0, y: 0, scale: 1, t: 0, drop: 0, lean: 0, footL: [-46, 0], footR: [46, 0], handL: null, handR: null, club: 0.2, noClub: false, mouth: 0, laugh: 0, look: 0, headTilt: 0, dizzy: 0, crack: 0, helmetOff: false, blood: 0, bump: 0, fall: 0, squint: 0, ...s };
  const breath = Math.sin(st.t * 2.1) * 3, shake = st.laugh * Math.sin(st.t * 38) * 3;
  const pel = [0, -212 + st.drop + breath * 0.3];
  const out = {};
  c.save(); c.translate(st.x, st.y); c.scale(st.scale, st.scale);
  c.save(); c.globalAlpha = 0.3 * (1 - st.fall); c.fillStyle = '#000'; c.fill(ell(0, 4, 140, 16)); c.restore();
  c.rotate(st.fall * 1.42);
  // ---- legs (IK, knees outward)
  for (const [side, F] of [[-1, st.footL], [1, st.footR]]) {
    const hip = [pel[0] + side * 44, pel[1]], [K, Ft] = ik(hip, F, 108, 108, side < 0 ? 1 : -1);
    seg(c, hip, K, 58, 50, C.skin, null);
    seg(c, K, Ft, 50, 42, C.skinS, null);
    // greave along the shin
    const ang = Math.atan2(Ft[1] - K[1], Ft[0] - K[0]); c.save(); c.translate(...K); c.rotate(ang - Math.PI / 2);
    ink(c, P([['M', -26, 12], ['L', 26, 12], ['L', 23, 92], ['L', -23, 92], ['Z']]), { fill: C.bronze, shade: C.bronzeS, shadeFn: (x) => x.fillRect(6 * side, 6, 24, 92), detail: (x) => { lines(x, [[[-18, 34], [18, 34]], [[-18, 64], [18, 64]]], C.bronzeS, 2); lines(x, [[-14, 18], [-14, 86]], C.bronzeL, 2.4); } });
    c.restore();
    ink(c, ell(K[0], K[1], 22, 18), { fill: C.bronze, detail: (x) => lines(x, [[[K[0] - 12, K[1] - 6], [K[0], K[1] - 12, K[0] + 12, K[1] - 6]]], C.bronzeL, 2) });
    ink(c, P([['M', Ft[0] - 34, Ft[1] - 2], ['C', Ft[0] - 36, Ft[1] - 26, Ft[0] + 32, Ft[1] - 30, Ft[0] + 36, Ft[1] - 6], ['Q', Ft[0] + 38, Ft[1] + 6, Ft[0] + 22, Ft[1] + 6], ['L', Ft[0] - 28, Ft[1] + 6], ['Q', Ft[0] - 38, Ft[1] + 6, Ft[0] - 34, Ft[1] - 2], ['Z']]), { fill: C.leather, shade: C.leatherS, shadeFn: (x) => x.fillRect(Ft[0] - 40, Ft[1] - 6, 80, 14) });
    out[side < 0 ? 'footL' : 'footR'] = Ft;
  }
  // ---- upper body in torso space (origin = pelvis), leaning
  c.save(); c.translate(pel[0] + shake * 0.4, pel[1]); c.rotate(st.lean);
  const shL = [-104, -172 - breath], shR = [104, -172 - breath];
  const hL = st.handL ? [st.handL[0] - pel[0], st.handL[1] - pel[1]] : [-150 + Math.sin(st.t * 1.3) * 4, 10 + breath];
  const hR = st.handR ? [st.handR[0] - pel[0], st.handR[1] - pel[1]] : [150 + Math.sin(st.t * 1.1 + 1) * 4, 10 + breath];
  // kilt
  for (let i = 0; i < 9; i++) { const x0 = -96 + i * 21.5, sw = Math.sin(st.t * 3 + i) * 1.5; ink(c, P([['M', x0, -26], ['L', x0 + 20, -26], ['L', x0 + 21 + sw, 44 + (i % 2) * 6], ['L', x0 + 1 + sw, 44 + (i % 2) * 6], ['Z']]), { fill: i % 2 ? C.leather : '#7d5432', line: 2.6 }); }
  // back arm (left)
  const [eL, wL] = ik(shL, hL, 112, 104, 1);
  seg(c, shL, eL, 62, 54, C.skinS, null); seg(c, eL, wL, 54, 46, C.skinD, null);
  ink(c, ell(wL[0], wL[1], 25, 23), { fill: C.skinS, detail: (x) => lines(x, [[[wL[0] - 14, wL[1] - 4], [wL[0] + 12, wL[1] - 4]]], C.skinD, 1.8) });
  // torso
  ink(c, P([['M', -112, -182], ['C', -70, -204, 70, -204, 112, -182], ['C', 122, -120, 102, -60, 88, -22], ['Q', 0, -8, -88, -22], ['C', -102, -60, -122, -120, -112, -182], ['Z']]), {
    fill: C.bronze, shade: C.bronzeS, shadeFn: (x) => { x.beginPath(); x.ellipse(-98, -100, 26, 90, 0, 0, Math.PI * 2); x.fill(); },
    detail: (x) => {
      for (let r = 0; r < 7; r++) { const y = -176 + r * 22; for (let k = -5; k <= 5; k++) { const cx = k * 19 + (r % 2) * 9.5; if (Math.abs(cx) > 96 - r * 2) continue; x.strokeStyle = C.bronzeS; x.lineWidth = 2; x.beginPath(); x.arc(cx, y, 9.5, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); } }
      lines(x, [[[60, -182], [84, -110, 70, -36]]], C.bronzeL, 3);
      if (st.crack > 0) { const R = rng(17); x.strokeStyle = INK; x.lineWidth = 3; x.lineCap = 'round'; for (let k = 0; k < 6; k++) { let px = -10, py = -100, n = Math.floor(3 + st.crack * 4); x.beginPath(); x.moveTo(px, py); const a0 = (k / 6) * Math.PI * 2; for (let j = 0; j < n; j++) { px += Math.cos(a0 + (R() - 0.5)) * 14 * st.crack; py += Math.sin(a0 + (R() - 0.5)) * 14 * st.crack; x.lineTo(px, py); } x.stroke(); }
        x.fillStyle = '#2a1a0a'; x.fill(P([['M', -22, -112], ['L', 4, -118], ['L', 10, -96], ['L', -14, -88], ['Z']])); }
    },
  });
  ink(c, P([['M', -92, -36], ['Q', 0, -22, 92, -36], ['L', 94, -10], ['Q', 0, 4, -94, -10], ['Z']]), { fill: C.leatherS, line: 3, detail: (x) => ink(x, P([['M', -16, -34], ['L', 16, -34], ['L', 16, -4], ['L', -16, -4], ['Z']]), { fill: C.bronzeL, line: 2.4 }) });
  for (const p of [shL, shR]) ink(c, ell(p[0], p[1] + 4, 42, 31), { fill: C.bronze, shade: C.bronzeS, shadeFn: (x) => x.fillRect(p[0] - 46, p[1] + 14, 92, 24), detail: (x) => lines(x, [[[p[0] - 26, p[1] - 8], [p[0], p[1] - 18, p[0] + 26, p[1] - 8]]], C.bronzeL, 2.4) });
  // head
  c.save(); c.translate(0, -232 - breath * 1.2); c.rotate(st.headTilt - st.laugh * 0.16 + st.dizzy * Math.sin(st.t * 6) * 0.14); c.translate(shake, 0);
  ink(c, P([['M', -44, -10], ['C', -46, -50, 46, -50, 44, -10], ['C', 46, 24, 30, 46, 0, 48], ['C', -30, 46, -46, 24, -44, -10], ['Z']]), { fill: C.skin, shade: C.skinS, shadeFn: (x) => { x.beginPath(); x.ellipse(-40, 6, 10, 34, 0, 0, Math.PI * 2); x.fill(); } });
  for (const sd of [-1, 1]) ink(c, ell(sd * 46, 0, 9, 13), { fill: C.skin, detail: (x) => lines(x, [[sd * 47, -6], [sd * 44, 0, sd * 47, 6]], C.skinS, 1.6) });
  const lx = st.look * 4;
  if (st.dizzy > 0.5) { for (const ex of [-17, 17]) { c.save(); c.translate(ex, -4); c.rotate(st.t * 12); lines(c, [[[-7, -7], [7, 7]], [[7, -7], [-7, 7]]], INK, 3.2); c.restore(); } }
  else { const h = st.laugh > 0.5 || st.squint ? 2 : 6; for (const ex of [-17, 17]) { c.fillStyle = '#2a0b00'; c.fill(ell(ex + lx, -2, 4.6, h)); } lines(c, [[[-30, -20 - st.mouth * 4], [-6, -12]], [[30, -20 - st.mouth * 4], [6, -12]]], INK, 6); }
  ink(c, P([['M', -4, -6], ['L', 6, 10], ['L', -6, 12], ['Z']]), { fill: C.skinS, line: 2.4 });
  ink(c, P([['M', -44, 2], ['C', -40, 20, -26, 20, -14, 16], ['Q', 0, 12, 14, 16], ['C', 26, 20, 40, 20, 44, 2], ['C', 48, 40, 30, 74 + st.mouth * 10, 0, 80 + st.mouth * 12], ['C', -30, 74 + st.mouth * 10, -48, 40, -44, 2], ['Z']]), { fill: C.beard, detail: (x) => lines(x, [[[-20, 40], [-16, 62]], [[0, 46], [0, 72]], [[20, 40], [16, 62]]], '#4a3328', 2) });
  const mo = Math.max(st.mouth, st.laugh * 0.8);
  if (mo > 0.15) ink(c, P([['M', -20, 22], ['Q', 0, 17, 20, 22], ['Q', 16, 24 + 34 * mo, 0, 26 + 36 * mo], ['Q', -16, 24 + 34 * mo, -20, 22], ['Z']]), { fill: '#5a1010', line: 2.6, detail: (x) => { x.fillStyle = '#fff'; x.fillRect(-15, 21, 30, 5); x.fillStyle = '#d06060'; x.fill(ell(0, 22 + 28 * mo, 9, 4 * mo)); } });
  else lines(c, [[[-14, 26], [0, 22, 14, 26]]], '#f0c8a8', 3);
  if (!st.helmetOff) ink(c, P([['M', -50, -6], ['C', -54, -66, 54, -66, 50, -6], ['L', 40, -10], ['C', 30, -26, 12, -26, 6, -20], ['L', 6, 8], ['L', -6, 8], ['L', -6, -20], ['C', -12, -26, -30, -26, -40, -10], ['Z']]), { fill: C.bronze, shade: C.bronzeS, shadeFn: (x) => { x.beginPath(); x.ellipse(-44, -24, 10, 26, 0, 0, Math.PI * 2); x.fill(); }, detail: (x) => { lines(x, [[[-30, -46], [0, -58, 30, -46]]], C.bronzeL, 3); for (const rx of [-34, -18, 18, 34]) { x.fillStyle = C.bronzeS; x.fill(ell(rx, -18 - Math.abs(rx) * 0.1, 2.4, 2.4)); } } });
  else { ink(c, P([['M', -44, -12], ['C', -44, -52, 44, -52, 44, -12], ['C', 30, -20, -30, -20, -44, -12], ['Z']]), { fill: '#3a2418' }); lines(c, [[[-30, -36], [-10, -42]], [[8, -42], [28, -36]]], '#5a3a28', 2); }
  if (st.bump > 0) ink(c, ell(-4, -40 - st.bump * 6, 11 * st.bump, 9 * st.bump), { fill: '#e8a888', line: 2.4, detail: (x) => lines(x, [[-8, -44 - st.bump * 6], [-2, -48 - st.bump * 6]], '#fff', 2) });
  if (st.blood > 0) { c.fillStyle = C.blood; c.strokeStyle = INK; c.lineWidth = 2; const L = 40 * st.blood; c.beginPath(); c.moveTo(-10, -34); c.quadraticCurveTo(-12, -34 + L * 0.5, -8, -34 + L); c.quadraticCurveTo(-4, -34 + L + 4, -2, -34 + L); c.quadraticCurveTo(-2, -34 + L * 0.5, -4, -34); c.closePath(); c.fill(); c.stroke(); }
  out.foreheadL = [-4, -40];
  c.restore();
  // front arm (right) + club
  const [eR, wR] = ik(shR, hR, 112, 104, -1);
  seg(c, shR, eR, 64, 56, C.skin, '#f0c09a'); seg(c, eR, wR, 56, 48, C.skin, '#f0c09a');
  if (!st.noClub) { c.save(); c.translate(...wR); c.rotate(st.club);
    ink(c, P([['M', -9, -10], ['L', 9, -10], ['L', 26, 200], ['C', 26, 222, -26, 222, -26, 200], ['Z']]), { fill: C.club, shade: C.clubS, shadeFn: (x) => x.fillRect(4, -12, 26, 240), detail: (x) => { lines(x, [[[-4, 40], [-8, 180]]], '#b07a48', 2.4); for (const [sx, sy] of [[-22, 150], [24, 170], [-24, 196], [20, 120], [0, 214]]) ink(x, P([['M', sx - 5, sy], ['L', sx + 5, sy], ['L', sx + Math.sign(sx || 1) * 14, sy + 4], ['Z']]), { fill: '#d8dde6', line: 2 }); } });
    c.restore(); }
  ink(c, ell(wR[0], wR[1], 27, 25), { fill: C.skin, detail: (x) => lines(x, [[[wR[0] - 14, wR[1] - 4], [wR[0] + 12, wR[1] - 4]], [[wR[0] - 14, wR[1] + 6], [wR[0] + 12, wR[1] + 6]]], C.skinS, 1.8) });
  c.restore(); c.restore();
  // world positions
  const a = st.fall * 1.42, toW = (p, torso) => { let q = p; if (torso) { const cl = Math.cos(st.lean), sl = Math.sin(st.lean); q = [pel[0] + shake * 0.4 + p[0] * cl - p[1] * sl, pel[1] + p[0] * sl + p[1] * cl]; } return [st.x + st.scale * (q[0] * Math.cos(a) - q[1] * Math.sin(a)), st.y + st.scale * (q[0] * Math.sin(a) + q[1] * Math.cos(a))]; };
  const clubTip = [wR[0] - Math.sin(st.club) * 210, wR[1] + Math.cos(st.club) * 210];
  return { handL: toW(wL, true), handR: toW(wR, true), clubTip: toW(clubTip, true), forehead: toW([0, -232 - 40], true), belly: toW([0, -100], true), footL: toW(out.footL), footR: toW(out.footR) };
}
