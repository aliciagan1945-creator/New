// Pure Canvas2D characters in the Mercy Stick look (no three.js).
// Local space = 720-design px, origin at the feet (ground contact), y grows down, character faces RIGHT (3/4 view).
// Rig: articulated arms (shoulder + elbow), head tilt, body lean; everything else is drawn as illustrated shapes.
import { INK, P, ell, ink, lines, rng } from './paint.js';

const dirv = (a) => [Math.sin(a), Math.cos(a)]; // angle 0 = straight down, + = forward (toward facing side)
const add = (p, v, s = 1) => [p[0] + v[0] * s, p[1] + v[1] * s];
const nrm = (v) => [-v[1], v[0]];

// ---------- tube along a 3-point polyline (sleeves / arms), widths per point
function tube(pts, ws) {
  const L = [], R = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let d = [b[0] - a[0], b[1] - a[1]]; const len = Math.hypot(...d) || 1; d = [d[0] / len, d[1] / len];
    const n = nrm(d); L.push(add(pts[i], n, ws[i] / 2)); R.push(add(pts[i], n, -ws[i] / 2));
  }
  const p = new Path2D();
  p.moveTo(...L[0]);
  for (let i = 1; i < L.length; i++) { if (i < L.length - 1) { const m = [(L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2]; p.quadraticCurveTo(L[i][0], L[i][1], m[0], m[1]); } else p.lineTo(...L[i]); }
  p.lineTo(...R[R.length - 1]);
  for (let i = R.length - 2; i >= 0; i--) { if (i > 0) { const m = [(R[i][0] + R[i - 1][0]) / 2, (R[i][1] + R[i - 1][1]) / 2]; p.quadraticCurveTo(R[i][0], R[i][1], m[0], m[1]); } else p.lineTo(...R[i]); }
  p.closePath();
  return { path: p, L, R };
}

// ---------- hands
function hand(c, wrist, ang, k, kind = 'open', back = false) {
  const skin = back ? k.skinShade : k.skin, sh = back ? k.skinDeep : k.skinShade;
  c.save(); c.translate(wrist[0], wrist[1]); c.rotate(-ang); c.scale(1.28, 1.28); // local +y = along the forearm
  if (kind === 'fist') {
    ink(c, P([['M', -6.5, -1], ['C', -8, 6, -7, 13, 0, 13.5], ['C', 7, 13.5, 8.5, 6, 7, -1], ['C', 3, -3, -3, -3, -6.5, -1], ['Z']]), { fill: skin, shade: sh, shadeFn: (x) => x.fillRect(-9, 9, 20, 6) });
    lines(c, [[[-5.5, 5], [1, 5]], [[-5.5, 9], [1, 9]]], sh, 1.1);
    ink(c, P([['M', 5, 1], ['C', 9, 3, 9, 8, 6, 9], ['L', 3, 6], ['Z']]), { fill: skin, line: 2 });
  } else if (kind === 'point') {
    ink(c, P([['M', -6, -1], ['C', -7, 6, -6, 11, 0, 11.5], ['C', 6, 11, 7.5, 6, 6.5, -1], ['C', 3, -3, -3, -3, -6, -1], ['Z']]), { fill: skin });
    ink(c, P([['M', -2.2, 9], ['L', -2, 22], ['C', -2, 24.5, 2, 24.5, 2, 22], ['L', 2.2, 9], ['Z']]), { fill: skin, line: 2 });
  } else { // open relaxed hand with fingers
    const p = P([['M', -6, -1], ['C', -7.5, 5, -7.5, 10, -7, 13], ['Q', -7.5, 19, -5, 19.5], ['Q', -3.6, 20.5, -2.6, 17.5], ['Q', -1.6, 21.5, 0.6, 21], ['Q', 2.4, 21, 2.4, 17.6], ['Q', 4, 20.6, 5.4, 19.4], ['Q', 7, 18, 6.6, 13], ['C', 7.5, 8, 7.2, 4, 6.5, -1], ['C', 3, -3, -3, -3, -6, -1], ['Z']]);
    ink(c, p, { fill: skin, shade: sh, shadeFn: (x) => x.fillRect(-9, -3, 4, 26) });
    lines(c, [[[-2.6, 13], [-2.6, 17.5]], [[0.6, 13.2], [0.8, 18.5]], [[2.6, 13], [2.6, 17.2]]], sh, 1.1);
    ink(c, P([['M', 5.6, 3], ['C', 10.5, 5, 11.5, 10, 9, 13.5], ['C', 7.5, 14.5, 6.5, 12, 6.2, 10], ['Z']]), { fill: skin, line: 2 }); // thumb (forward side)
    if (k.nailMark) { c.fillStyle = '#a32a22'; c.fill(ell(0.5, 4, 1.5, 1.5)); }
  }
  c.restore();
}

// ---------- arm (sleeve + forearm + hand)
function arm(c, sh, a1, a2, k, back) {
  const U = 44, F = 40, el = add(sh, dirv(a1), U), wr = add(el, dirv(a1 + a2), F);
  const robe = back ? k.robeShade : k.robe, robeSh = back ? k.robeDeep : k.robeShade;
  const s = k.sleeve; // 0..1 of the forearm covered by the sleeve
  // forearm skin first (sticks out of the cuff)
  if (s < 0.98) {
    const st = add(el, dirv(a1 + a2), F * Math.max(0, s - 0.1));
    ink(c, tube([st, wr], [8.5, 7.5]).path, { fill: back ? k.skinShade : k.skin });
  }
  hand(c, wr, a1 + a2, k, back ? k.handB : k.handF, back);
  // sleeve tube
  const cuff = add(el, dirv(a1 + a2), F * s);
  const T = tube([add(sh, dirv(a1), -4), el, cuff], [k.sleeveW0, k.sleeveW1, k.sleeveW2]);
  ink(c, T.path, {
    fill: robe, shade: robeSh,
    shadeFn: (x) => { const t2 = tube([add(sh, dirv(a1), -4), el, cuff], [k.sleeveW0 * 0.35, k.sleeveW1 * 0.35, k.sleeveW2 * 0.35]); x.save(); x.translate(...nrm(dirv(a1)).map((v) => -v * k.sleeveW1 * 0.36)); x.fill(t2.path); x.restore(); },
    detail: (x) => { if (!back) lines(x, [[add(sh, dirv(a1), 6), add(el, dirv(a1), -6)]], k.rim || 'rgba(255,255,255,.35)', 1.4); },
  });
  // cuff opening line
  const n = nrm(dirv(a1 + a2)); lines(c, [[add(cuff, n, k.sleeveW2 / 2 - 1), add(add(cuff, dirv(a1 + a2), -3.5), [0, 0]), add(cuff, n, -k.sleeveW2 / 2 + 1)]], k.fold, 1.2);
  return { el, wr };
}

// ---------- feet
function foot(c, x, k, back) {
  const skin = back ? k.skinShade : k.skin, sh = back ? k.skinDeep : k.skinShade;
  ink(c, P([['M', x - 4.5, -26], ['L', x + 4.5, -26], ['L', x + 5, -6], ['L', x - 5, -6], ['Z']]), { fill: skin, shade: sh, shadeFn: (q) => q.fillRect(x + 1.5, -30, 6, 30) }); // shin
  ink(c, P([['M', x - 6, -9], ['C', x - 7, -3, x - 5, -1.5, x, -1.5], ['L', x + 18, -1.5], ['C', x + 23, -1.5, x + 23, -6, x + 18, -7], ['C', x + 12, -8, x + 7, -9, x + 5, -11], ['L', x - 5, -11], ['Z']]), { fill: skin, shade: sh, shadeFn: (q) => q.fillRect(x - 8, -4, 34, 4) });
  lines(c, [[[x + 17, -6.5], [x + 17, -2.5]], [[x + 20, -6], [x + 20.2, -2.8]]], sh, 0.9); // toes
  ink(c, P([['M', x - 8, -2.2], ['L', x + 21, -2.2], ['C', x + 25, -2.2, x + 25, 2.2, x + 21, 2.2], ['L', x - 7, 2.2], ['C', x - 10, 2.2, x - 10, -2.2, x - 8, -2.2], ['Z']]), { fill: k.sandal }); // sole
  lines(c, [[[x - 5, -9], [x + 11, -6]], [[x + 6, -8], [x + 12, -2]]], k.strap, 2.6); // straps over the foot
  lines(c, [[[x - 5, -14], [x + 5, -18]], [[x - 5, -20], [x + 5, -24]]], k.strap, 2.4); // wrapped up the shin
  lines(c, [[[x - 5, -14], [x + 5, -18]], [[x - 5, -20], [x + 5, -24]]], 'rgba(255,236,200,.45)', 0.8);
}

// ---------- head (3/4 right). centre ≈ (4,-238) in rest pose; drawn relative to hc
function head(c, hc, k, t) {
  const [hx, hy] = hc;
  if (k.hairBack) k.hairBack(c, hx, hy, k);
  // head silhouette: round cranium, jaw tapering to a rounded chin at front-low
  const skull = P([['M', hx - 27, hy - 4], ['C', hx - 30, hy - 30, hx - 12, hy - 38, hx + 4, hy - 38], ['C', hx + 24, hy - 38, hx + 33, hy - 22, hx + 32, hy - 4],
    ['C', hx + 31, hy + 10, hx + 27, hy + 24, hx + 16, hy + 33], ['C', hx + 10, hy + 37, hx + 2, hy + 36, hx - 6, hy + 30], ['C', hx - 18, hy + 22, hx - 26, hy + 12, hx - 27, hy - 4], ['Z']]);
  ink(c, skull, { fill: k.skin, shade: k.skinShade, shadeFn: (x) => { x.beginPath(); x.ellipse(hx - 26, hy + 8, 16, 30, 0, 0, Math.PI * 2); x.fill(); } });
  // ear (back side), pale like the reference
  ink(c, P([['M', hx - 10, hy - 2], ['C', hx - 20, hy - 6, hx - 22, hy + 12, hx - 10, hy + 13], ['Z']]), { fill: k.ear || '#f7e6d6', line: 2.2, detail: (x) => lines(x, [[hx - 13, hy + 1], [hx - 17, hy + 5, hx - 13, hy + 9]], k.skinDeep, 1.2) });
  face(c, hx, hy, k, t);
  if (k.beard) k.beard(c, hx, hy, k);
  if (k.hair) k.hair(c, hx, hy, k);
}
function face(c, hx, hy, k) {
  const e = k.expr || 'smile', dark = '#24110a', E1 = [hx + 6, hy + 1], E2 = [hx + 22, hy + 0];
  c.save(); c.globalAlpha = 0.38; c.fillStyle = '#ef8d86'; c.fill(ell(hx + 2, hy + 14, 6, 3.4)); c.fill(ell(hx + 27, hy + 13, 4.5, 3)); c.restore();
  const brow = (p, tilt, dy = -10, w = 5) => lines(c, [[p[0] - w, p[1] + dy - tilt], [p[0], p[1] + dy - 1.2 - tilt * 0.2, p[0] + w, p[1] + dy + tilt]], k.browC || '#4a2a16', 2);
  const whiteEye = (p, s = 1, look = 1.2) => { // sclera + pupil (Jesus / soft characters)
    ink(c, ell(p[0], p[1], 4.6 * s, 6.2 * s), { fill: '#ffffff', line: 1.5, stroke: dark });
    c.fillStyle = dark; c.fill(ell(p[0] + look, p[1] + 0.6, 2.9 * s, 4.3 * s));
    c.fillStyle = '#ffffff'; c.fill(ell(p[0] + look + 0.9, p[1] - 1.4, 0.9, 1.1));
  };
  const dotEye = (p, s = 1) => { c.fillStyle = dark; c.fill(ell(p[0], p[1], 3 * s, 4.8 * s)); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(ell(p[0] + 0.9, p[1] - 1.8, 0.85, 1.05)); };
  if (k.eyes === 'white') { whiteEye(E1, 1); whiteEye(E2, 0.9); } else if (e !== 'smug') { dotEye(E1, e === 'worried' ? 1.15 : 1); dotEye(E2, e === 'worried' ? 1.05 : 0.92); }
  if (e === 'smug') {
    for (const [p, s] of [[E1, 1], [E2, 0.9]]) { c.fillStyle = dark; c.fill(P([['M', p[0] - 4.2 * s, p[1] - 0.5], ['L', p[0] + 4.2 * s, p[1] - 1.5], ['C', p[0] + 4 * s, p[1] + 4 * s, p[0] - 4 * s, p[1] + 4.2 * s, p[0] - 4.2 * s, p[1] - 0.5], ['Z']])); }
    lines(c, [[[E1[0] - 5, E1[1] - 1], [E1[0] + 5, E1[1] - 2.4]], [[E2[0] - 4.5, E2[1] - 1.8], [E2[0] + 4.5, E2[1] - 3]]], dark, 2.2);
    brow(E1, -1.5, -9); brow(E2, -2.5, -9.5, 4.5);
    lines(c, [[hx + 9, hy + 20], [hx + 17, hy + 22.5, hx + 25, hy + 16]], dark, 2);
  } else if (e === 'worried') {
    brow(E1, -2.6, -11); brow(E2, 2.6, -11, 4.5);
    ink(c, P([['M', hx + 10, hy + 22], ['Q', hx + 13, hy + 17, hx + 17, hy + 19], ['Q', hx + 21, hy + 17, hx + 23, hy + 22], ['Q', hx + 16.5, hy + 25.5, hx + 10, hy + 22], ['Z']]), { fill: '#fdfdfd', line: 1.8, detail: (x) => lines(x, [[[hx + 10, hy + 21.5], [hx + 23, hy + 21.5]], [[hx + 14, hy + 18], [hx + 14, hy + 25]], [[hx + 18.5, hy + 18], [hx + 18.5, hy + 25]]], '#6d5a52', 0.9) });
  } else if (e === 'calm') {
    brow(E1, 0, -11); brow(E2, 0, -11.5, 4.5);
  } else {
    brow(E1, 0); brow(E2, 0, -10, 4.5);
    if (!k.beard) lines(c, [[hx + 10, hy + 19], [hx + 17, hy + 24, hx + 24, hy + 18.5]], dark, 2);
  }
  lines(c, [[hx + 29, hy + 5], [hx + 32.5, hy + 10.5, hx + 28.5, hy + 12]], k.skinDeep, 1.5); // nose
}

// ---------- robe body
function body(c, k) {
  const robe = P([['M', -9, -201], ['C', -16, -199, -22, -195, -24, -186], ['C', -27, -160, -26, -140, -27, -118], ['C', -30, -80, -33, -45, -35, -20],
    ['Q', -2, -12, 32, -20], ['C', 31, -45, 28, -80, 25, -118], ['C', 23, -140, 22, -165, 21, -185], ['C', 19, -195, 14, -200, 8, -201], ['Q', 0, -195, -9, -201], ['Z']]);
  ink(c, robe, {
    fill: k.robe, shade: k.robeShade,
    shadeFn: (x) => { x.beginPath(); x.moveTo(-30, -205); x.bezierCurveTo(-14, -160, -18, -90, -20, -10); x.lineTo(-45, -10); x.lineTo(-45, -205); x.fill(); },
    detail: (x) => {
      lines(x, [[[-12, -110], [-14, -60, -15, -18]], [[4, -112], [5, -60, 6, -16]], [[16, -100], [18, -60, 20, -18]]], k.fold, 1.3);
      lines(x, [[[25, -112], [28, -60, 30, -24]]], k.rim || 'rgba(255,255,255,.3)', 1.5);
      lines(x, [[[-9, -201], [0, -195, 8, -201]]], k.fold, 1.2);
      if (k.hemDetail) k.hemDetail(x);
    },
  });
  ink(c, P([['M', -6, -206], ['L', 6, -206], ['L', 7, -199], ['Q', 0, -195, -7, -199], ['Z']]), { fill: k.skinShade, line: 2 }); // neck
  if (k.paintBody) k.paintBody(c, k);
}

// ---------- full character
export function drawChar(c, k, s) {
  const st = { x: 0, y: 0, flip: false, scale: 1, lean: 0, tilt: 0, shF: 0.05, elF: 0.1, shB: -0.05, elB: 0.1, ...s };
  c.save(); c.translate(st.x, st.y); c.scale(st.flip ? -st.scale : st.scale, st.scale);
  foot(c, -14, k, true);
  c.save(); c.rotate(st.lean);
  const shB = [-17, -188], shF = [10, -186];
  arm(c, shB, st.shB, st.elB, k, true);
  if (k.hairBackLayer) k.hairBackLayer(c, 4, -238, k);
  c.restore();
  foot(c, 3, k, false);
  c.save(); c.rotate(st.lean);
  body(c, k);
  c.save(); c.translate(0, -204); c.rotate(st.tilt); c.translate(0, 204); head(c, [4, -238], k, st.t);
  if (k.halo) halo(c, 6, -290);
  c.restore();
  const A = arm(c, shF, st.shF, st.elF, k, false);
  if (k.prop) k.prop(c, A, st);
  c.restore();
  c.restore();
}
function halo(c, x, y) {
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(x, y, 0, x, y, 44); g.addColorStop(0, 'rgba(255,214,100,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.save(); c.translate(x, y); c.scale(1, 0.45); c.translate(-x, -y); c.fillRect(x - 44, y - 44, 88, 88); c.restore(); c.restore();
  c.save(); c.lineWidth = 8; c.strokeStyle = '#5c3a08'; c.beginPath(); c.ellipse(x, y, 27, 7.5, 0, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 5; c.strokeStyle = '#ffd267'; c.stroke();
  c.lineWidth = 1.4; c.strokeStyle = '#fff3a8'; c.beginPath(); c.ellipse(x, y - 0.6, 24, 5.6, 0, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.restore();
}

// ---------- hair & beards
const strand = (c, segs, col, w = 1.3) => lines(c, segs, col, w);
export const HAIR = {
  jesusBack(c, hx, hy, k) { // long wavy hair behind head + shoulders
    const p = P([['M', hx - 26, hy - 26], ['C', hx - 40, hy + 4, hx - 38, hy + 36, hx - 42, hy + 58], ['Q', hx - 36, hy + 56, hx - 34, hy + 64], ['Q', hx - 28, hy + 58, hx - 24, hy + 66], ['Q', hx - 18, hy + 58, hx - 12, hy + 62],
      ['L', hx - 4, hy + 34], ['L', hx + 24, hy + 36], ['C', hx + 30, hy + 44, hx + 34, hy + 52, hx + 33, hy + 58], ['Q', hx + 38, hy + 50, hx + 40, hy + 54], ['C', hx + 44, hy + 30, hx + 40, hy + 4, hx + 32, hy - 18], ['Z']]);
    ink(c, p, { fill: k.hairD, detail: (x) => strand(x, [[[hx - 30, hy], [hx - 36, hy + 30, hx - 32, hy + 56]], [[hx - 22, hy + 10], [hx - 26, hy + 40, hx - 20, hy + 58]], [[hx + 36, hy + 6], [hx + 38, hy + 30, hx + 35, hy + 50]]], k.hairC, 1.4) });
  },
  jesusFront(c, hx, hy, k) { // centre-parted cap framing the face, flowing down behind the ear
    const p = P([['M', hx - 30, hy + 30], ['C', hx - 36, hy + 10, hx - 34, hy - 18, hx - 24, hy - 32], ['C', hx - 14, hy - 44, hx + 14, hy - 46, hx + 26, hy - 34], ['C', hx + 34, hy - 26, hx + 37, hy - 10, hx + 34, hy + 6],
      ['C', hx + 31, hy - 8, hx + 26, hy - 20, hx + 14, hy - 26], ['C', hx + 10, hy - 22, hx + 9, hy - 18, hx + 8, hy - 14], ['C', hx + 4, hy - 22, hx - 6, hy - 26, hx - 12, hy - 20],
      ['C', hx - 16, hy - 12, hx - 16, hy - 4, hx - 14, hy + 2], ['C', hx - 20, hy + 6, hx - 22, hy + 18, hx - 18, hy + 30], ['Q', hx - 24, hy + 28, hx - 30, hy + 30], ['Z']]);
    ink(c, p, { fill: k.hairC, shade: k.hairD, shadeFn: (x) => { x.beginPath(); x.ellipse(hx - 32, hy + 10, 12, 30, 0, 0, Math.PI * 2); x.fill(); },
      detail: (x) => { strand(x, [[[hx - 22, hy - 30], [hx - 6, hy - 42, hx + 6, hy - 34]], [[hx + 12, hy - 38], [hx + 26, hy - 34, hx + 32, hy - 16]], [[hx - 28, hy - 12], [hx - 26, hy - 26, hx - 16, hy - 34]], [[hx - 26, hy + 2], [hx - 28, hy + 16, hx - 22, hy + 26]]], k.hairL, 1.5); } });
  },
  jesusBeard(c, hx, hy, k) {
    const p = P([['M', hx - 8, hy + 6], ['C', hx - 8, hy + 20, hx - 4, hy + 34, hx + 6, hy + 40], ['C', hx + 14, hy + 44, hx + 24, hy + 40, hx + 29, hy + 30], ['C', hx + 32, hy + 22, hx + 32, hy + 12, hx + 31, hy + 6],
      ['C', hx + 28, hy + 12, hx + 24, hy + 14, hx + 18, hy + 14], ['C', hx + 12, hy + 13, hx + 8, hy + 15, hx + 2, hy + 14], ['C', hx - 2, hy + 12, hx - 5, hy + 9, hx - 8, hy + 6], ['Z']]);
    ink(c, p, { fill: k.beardC, shade: k.hairD, shadeFn: (x) => x.fillRect(hx - 10, hy + 32, 50, 14), detail: (x) => strand(x, [[[hx + 2, hy + 28], [hx + 4, hy + 35]], [[hx + 13, hy + 31], [hx + 13, hy + 38]], [[hx + 23, hy + 28], [hx + 22, hy + 34]]], k.hairL, 1.2) });
    // mouth inside the beard: smile with teeth
    ink(c, P([['M', hx + 9, hy + 21], ['Q', hx + 17, hy + 29, hx + 25, hy + 20], ['Q', hx + 17, hy + 24, hx + 9, hy + 21], ['Z']]), { fill: '#fff8f0', line: 1.6, stroke: '#3a1a0c' });
    // moustache
    ink(c, P([['M', hx + 3, hy + 19], ['C', hx + 8, hy + 13, hx + 14, hy + 14, hx + 17, hy + 17], ['C', hx + 21, hy + 14, hx + 27, hy + 13, hx + 30, hy + 18], ['C', hx + 24, hy + 18, hx + 20, hy + 19, hx + 17, hy + 21], ['C', hx + 13, hy + 19, hx + 8, hy + 19, hx + 3, hy + 19], ['Z']]), { fill: k.beardC, line: 1.8 });
  },
  quiff(c, hx, hy, k) { // slick black side part with a tall proud quiff
    const p = P([['M', hx - 28, hy + 16], ['C', hx - 34, hy - 10, hx - 26, hy - 34, hx - 6, hy - 40], ['C', hx + 4, hy - 56, hx + 32, hy - 58, hx + 40, hy - 42], ['C', hx + 32, hy - 44, hx + 26, hy - 40, hx + 28, hy - 28],
      ['C', hx + 18, hy - 32, hx + 2, hy - 28, hx - 6, hy - 20], ['C', hx - 12, hy - 12, hx - 14, hy - 4, hx - 13, hy + 2], ['C', hx - 18, hy + 4, hx - 20, hy + 12, hx - 18, hy + 18], ['Q', hx - 24, hy + 14, hx - 28, hy + 16], ['Z']]);
    ink(c, p, { fill: k.hairC, shade: k.hairD, shadeFn: (x) => x.fillRect(hx - 40, hy - 10, 22, 34), detail: (x) => strand(x, [[[hx - 22, hy - 22], [hx - 6, hy - 36, hx + 18, hy - 44]], [[hx - 26, hy - 6], [hx - 14, hy - 24, hx + 8, hy - 32]], [[hx + 10, hy - 50], [hx + 26, hy - 54, hx + 34, hy - 46]]], k.hairL, 1.6) });
  },
  ginger(c, hx, hy, k) { // messy ginger curls
    const R = rng(7), p = new Path2D(); let first = true;
    for (let a = 0.86 * Math.PI; a <= 2.14 * Math.PI; a += 0.2) {
      const r = 33 + R() * 6, px = hx + 2 + Math.cos(a) * r, py = hy - 6 + Math.sin(a) * (r - 1);
      if (first) { p.moveTo(px, py); first = false; } else p.quadraticCurveTo(hx + 2 + Math.cos(a - 0.1) * (r + 8), hy - 6 + Math.sin(a - 0.1) * (r + 7), px, py);
    }
    p.quadraticCurveTo(hx + 30, hy - 18, hx + 22, hy - 20); p.quadraticCurveTo(hx + 14, hy - 12, hx + 6, hy - 22); p.quadraticCurveTo(hx - 2, hy - 12, hx - 10, hy - 16);
    p.quadraticCurveTo(hx - 14, hy - 4, hx - 13, hy + 2); p.quadraticCurveTo(hx - 20, hy + 6, hx - 18, hy + 16); p.quadraticCurveTo(hx - 26, hy + 14, hx - 30, hy + 14); p.closePath();
    ink(c, p, { fill: k.hairC, shade: k.hairD, shadeFn: (x) => x.fillRect(hx - 42, hy - 12, 24, 34), detail: (x) => { const r2 = rng(3); for (let i = 0; i < 10; i++) { const ax = hx - 24 + r2() * 46, ay = hy - 36 + r2() * 20; strand(x, [[ax, ay], [ax + 4, ay - 4, ax + 7, ay + 1]], k.hairL, 1.4); } } });
    c.save(); c.fillStyle = 'rgba(176,90,50,.65)'; for (const [fx, fy] of [[0, 10], [4, 12], [24, 10], [27, 12], [2, 14]]) c.fill(ell(hx + fx, hy + fy, 0.95, 0.95)); c.restore();
  },
};

// ---------- cast (new outfits, Jesus is canonical)
const base = { strap: '#7c5a3e', sandal: '#6e5240', sleeve: 0.55, sleeveW0: 21, sleeveW1: 22, sleeveW2: 27, handF: 'open', handB: 'open' };
export const CAST = {
  jesus: {
    ...base, skin: '#f2cdac', skinShade: '#dcae8a', skinDeep: '#b38462', robe: '#fdf6e6', robeShade: '#e3d2b4', robeDeep: '#cdb894', fold: '#c4a982', rim: 'rgba(255,255,255,.7)',
    sleeve: 0.86, sleeveW2: 29, eyes: 'white', expr: 'smile', halo: true, nailMark: true, sandal: '#735239',
    hairC: '#7b5131', hairD: '#5a3820', hairL: '#a3734a', beardC: '#6a4429', browC: '#5a3820',
    hair: HAIR.jesusFront, hairBack: null, hairBackLayer: HAIR.jesusBack, beard: HAIR.jesusBeard,
    paintBody(c) { // red mantle over the back shoulder + wide red waist wrap + rope belt
      ink(c, P([['M', 6, -200], ['L', 18, -194], ['L', -18, -140], ['L', -28, -146], ['Z']]), { fill: '#b1332a', shade: '#8a2a22', shadeFn: (x) => x.fillRect(-32, -160, 12, 30), detail: (x) => lines(x, [[[12, -194], [-20, -146]]], '#d54b38', 1.4) });
      ink(c, P([['M', -27, -146], ['Q', -2, -141, 23, -147], ['L', 24, -126], ['Q', -2, -120, -28, -124], ['Z']]), { fill: '#bf3e38', shade: '#8f2c25', shadeFn: (x) => x.fillRect(-32, -131, 60, 8), detail: (x) => lines(x, [[[-24, -137], [-2, -133, 20, -139]]], '#d9584a', 1.3) });
      ink(c, P([['M', -28, -126], ['L', -19, -124], ['C', -19, -108, -20, -96, -21, -86], ['L', -30, -87], ['C', -30, -100, -30, -114, -28, -126], ['Z']]), { fill: '#a93529', shade: '#7d3523', shadeFn: (x) => x.fillRect(-24, -130, 8, 50) });
      ink(c, P([['M', -28, -124], ['Q', -2, -120, 24, -126], ['L', 24.5, -120], ['Q', -2, -114, -28.5, -118], ['Z']]), { fill: '#c39e70', line: 2, detail: (x) => { for (let i = -26; i < 24; i += 5) lines(x, [[i, -124], [i + 3, -117]], '#8a6a44', 0.9); } });
    },
  },
  proud: { // royal purple robe, gold trim, gold collar chain, hand mirror
    ...base, skin: '#f6d6b8', skinShade: '#e2b893', skinDeep: '#bd916d', robe: '#6c4c90', robeShade: '#553a75', robeDeep: '#432c5e', fold: '#4a3268', rim: 'rgba(190,160,230,.55)',
    expr: 'smug', hairC: '#2d2433', hairD: '#1c1520', hairL: '#55496a', browC: '#2b2230', hair: HAIR.quiff, sandal: '#5e432c', strap: '#8a6a3a', handB: 'fist',
    hemDetail(x) { x.fillStyle = '#e2b14a'; x.fill(P([['M', -40, -30], ['Q', -2, -22, 36, -30], ['L', 36, -14], ['L', -40, -14], ['Z']])); lines(x, [[-40, -30], [-2, -22, 36, -30]], INK, 2); },
    paintBody(c) {
      ink(c, P([['M', -27, -134], ['Q', -2, -128, 24, -136], ['L', 24.5, -125], ['Q', -2, -117, -27.5, -123], ['Z']]), { fill: '#e2b14a', shade: '#b8862c', shadeFn: (x) => x.fillRect(-32, -128, 14, 14), detail: (x) => lines(x, [[-24, -131], [-2, -126, 22, -133]], '#fff0b0', 1.2) });
      ink(c, ell(-1, -128, 6, 6), { fill: '#e2b14a', line: 2, detail: (x) => { x.fillStyle = '#c0304a'; x.fill(ell(-1, -128, 2.6, 2.6)); } });
      lines(c, [[[-9, -199], [-2, -180, 8, -199]]], '#e2b14a', 2.2);
    },
    prop(c, A) { // golden hand mirror in the front hand
      const [x, y] = A.wr; c.save(); c.translate(x + 4, y - 2);
      ink(c, P([['M', -2.2, 6], ['L', 2.2, 6], ['L', 2, -12], ['L', -2, -12], ['Z']]), { fill: '#c9922e', line: 2 });
      ink(c, ell(0, -25, 11, 13), { fill: '#e8b84f', line: 2.4, detail: (q) => { q.fillStyle = '#b8dcef'; q.fill(ell(0, -25, 7.8, 9.8)); lines(q, [[-3.5, -31], [-0.5, -28]], '#ffffff', 2); } });
      c.restore();
    },
  },
  anxious: { // rust-orange tunic, olive sash, patched hem, ginger curls
    ...base, skin: '#f6d6b8', skinShade: '#e2b893', skinDeep: '#bd916d', robe: '#c46e36', robeShade: '#a05427', robeDeep: '#7e3f1c', fold: '#8e4720', rim: 'rgba(255,190,140,.45)',
    sleeve: 0.35, expr: 'worried', hairC: '#c8602a', hairD: '#9a4518', hairL: '#ec8d50', browC: '#9a4518', hair: HAIR.ginger, sandal: '#5e432c', strap: '#6a4a30',
    hemDetail(x) { lines(x, [[[-36, -27], [-28, -21], [-20, -26], [-12, -20], [-4, -25], [4, -19], [12, -24], [20, -19], [28, -24], [34, -20]]], '#8e4720', 1.3); },
    paintBody(c) {
      ink(c, P([['M', -27, -130], ['Q', -2, -125, 24, -132], ['L', 24.5, -121], ['Q', -2, -114, -27.5, -119], ['Z']]), { fill: '#6f7a3a', shade: '#545d2a', shadeFn: (x) => x.fillRect(-32, -126, 14, 14) });
      ink(c, P([['M', 6, -120], ['L', 13, -119], ['L', 15, -88], ['L', 8, -86], ['Z']]), { fill: '#6f7a3a', line: 2 });
      ink(c, P([['M', 13, -119], ['L', 19, -120], ['L', 24, -92], ['L', 17, -90], ['Z']]), { fill: '#545d2a', line: 2 });
      ink(c, P([['M', -18, -70], ['L', -6, -72], ['L', -5, -58], ['L', -17, -57], ['Z']]), { fill: '#d9a26a', line: 1.8, detail: (x) => lines(x, [[[-16, -67], [-7, -67]], [[-16, -61], [-7, -61]]], '#a0703f', 0.9) });
    },
  },
};
