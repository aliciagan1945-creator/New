// Pure Canvas2D characters in the Mercy Stick look (no three.js).
// Local space = 720-design px, origin at the feet (ground contact), y grows down, character faces RIGHT (3/4 view).
// Rig: articulated arms (shoulder + elbow), head tilt, body lean; everything else is drawn as illustrated shapes.
import { INK, P, ell, ink, lines, rng } from './paint.js';
import { jesusHeadBack, jesusHeadFront, jesusHalo, JESUS_SKIN } from './jesus_head.js';
const HEAD_F = [4, -238];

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

// ---------- head, built in LAYERS like the reference (3/4 right). F = face centre.
// 1 hair silhouette (big, frames everything) → 2 face window (small skin shape, top edge = fringe line)
// → 3 ear → 4 eyes / brows / blush / nose → 5 beard + mouth + moustache → 6 front locks / fringe curls
function head(c, F, k, t) {
  if (k.headFront) return k.headFront(c, F, k);
  const [fx, fy] = F;
  if (k.hairDraw) k.hairDraw(c, fx, fy, k); else ink(c, k.hairShape(fx, fy), { fill: k.hairC, shade: k.hairD, shadeFn: (x) => k.hairShadeFn && k.hairShadeFn(x, fx, fy), detail: (x) => k.hairStrands && k.hairStrands(x, fx, fy, k) });
  const faceP = (k.faceShape || defaultFace)(fx, fy);                  // layer 2
  ink(c, faceP, { fill: k.skin, shade: k.skinShade, shadeFn: (x) => { x.beginPath(); x.ellipse(fx - 20, fy + 8, 7, 22, 0, 0, Math.PI * 2); x.fill(); } });
  // layer 3: pale C-shaped ear on the face's back edge
  ink(c, P([['M', fx - 16, fy - 5], ['C', fx - 27, fy - 8, fx - 29, fy + 11, fx - 16, fy + 11], ['Z']]), { fill: k.ear || '#f9ebde', line: 2.2, detail: (x) => lines(x, [[fx - 19.5, fy - 1], [fx - 24, fy + 3, fx - 19.5, fy + 7.5]], k.skinShade, 1.2) });
  face(c, fx, fy, k);                                                  // layer 4
  if (k.beard) k.beard(c, fx, fy, k);                                  // layer 5
  else mouth(c, fx, fy, k);
  if (k.hairFront) k.hairFront(c, fx, fy, k);                          // layer 6
}
function defaultFace(fx, fy) { // forehead under a soft hairline, cheek, jaw tapering to a rounded chin front-low
  return P([['M', fx - 18, fy + 4], ['C', fx - 19, fy - 6, fx - 15, fy - 17, fx - 6, fy - 21], ['C', fx + 2, fy - 24, fx + 12, fy - 23, fx + 18, fy - 18],
    ['C', fx + 21, fy - 10, fx + 21, fy + 2, fx + 20, fy + 9], ['C', fx + 19, fy + 19, fx + 13, fy + 27, fx + 4, fy + 28], ['C', fx - 6, fy + 28, fx - 15, fy + 19, fx - 18, fy + 4], ['Z']]);
}
function face(c, fx, fy, k) {
  const e = k.expr || 'smile', dark = '#24110a', E1 = [fx - 3, fy - 2], E2 = [fx + 12, fy - 2.5];
  c.save(); c.globalAlpha = 0.36; c.fillStyle = '#ef8d86'; c.fill(ell(fx - 9, fy + 7, 4.6, 2.8)); c.fill(ell(fx + 17, fy + 6, 3.4, 2.5)); c.restore();
  const brow = (p, tilt, dy = -10.5, w = 4.4) => lines(c, [[p[0] - w, p[1] + dy - tilt], [p[0], p[1] + dy - 1.6 - tilt * 0.2, p[0] + w, p[1] + dy + tilt]], '#1c0600', 1.7);
  const eye = (p, s = 1, far = false) => { c.fillStyle = '#2a0b00'; c.fill(ell(p[0], p[1], (far ? 2.2 : 3.0) * s, (far ? 4.3 : 4.6) * s)); }; // solid dark oval, no white (measured)
  if (e === 'smug') {
    for (const [p, sc] of [[E1, 1], [E2, 0.92]]) { c.fillStyle = dark; c.fill(P([['M', p[0] - 3.8 * sc, p[1] - 0.2], ['L', p[0] + 3.8 * sc, p[1] - 1.2], ['C', p[0] + 3.6 * sc, p[1] + 3.8 * sc, p[0] - 3.6 * sc, p[1] + 4 * sc, p[0] - 3.8 * sc, p[1] - 0.2], ['Z']])); }
    lines(c, [[[E1[0] - 4.5, E1[1] - 0.6], [E1[0] + 4.5, E1[1] - 2]], [[E2[0] - 4, E2[1] - 1.4], [E2[0] + 4, E2[1] - 2.6]]], dark, 2);
    brow(E1, -1.4, -8.5); brow(E2, -2.2, -9);
  } else {
    eye(E1, e === 'worried' ? 1.12 : 1); eye(E2, e === 'worried' ? 1.08 : 1, true);
    if (e === 'worried') { brow(E1, -2.4, -11.5); brow(E2, 2.4, -11.5, 3.6); } else { brow(E1, 0); brow(E2, 0, -10, 3.2); }
  }
  if (!k.beard) lines(c, [[fx + 16, fy + 3], [fx + 18.5, fy + 7.5, fx + 15, fy + 8.5]], k.skinDeep, 1.4); // small nose tick
}
function mouth(c, fx, fy, k) {
  const e = k.expr || 'smile', dark = '#24110a';
  if (e === 'smug') lines(c, [[fx + 1, fy + 16], [fx + 8, fy + 18.5, fx + 15, fy + 13]], dark, 1.9);
  else if (e === 'worried') ink(c, P([['M', fx + 1, fy + 17.5], ['Q', fx + 4, fy + 13.5, fx + 7.5, fy + 15.5], ['Q', fx + 11, fy + 13.5, fx + 14, fy + 17.5], ['Q', fx + 7.5, fy + 21, fx + 1, fy + 17.5], ['Z']]),
    { fill: '#fdfdfd', line: 1.7, detail: (x) => lines(x, [[[fx + 1, fy + 17.2], [fx + 14, fy + 17.2]], [[fx + 5, fy + 14], [fx + 5, fy + 21]], [[fx + 9.5, fy + 14], [fx + 9.5, fy + 21]]], '#6d5a52', 0.9) });
  else lines(c, [[fx + 1, fy + 15.5], [fx + 7.5, fy + 20, fx + 14, fy + 14.5]], dark, 1.9);
}

// ---------- robe body
function body(c, k) {
  const robe = P([['M', -9, -206], ['C', -19, -205, -26, -200, -27, -189], ['C', -28, -162, -26, -140, -27, -118], ['C', -30, -80, -33, -45, -35, -20],
    ['Q', -2, -12, 32, -20], ['C', 31, -45, 28, -80, 25, -118], ['C', 23, -140, 23, -165, 23, -189], ['C', 22, -200, 16, -205, 8, -206], ['Q', 0, -200, -9, -206], ['Z']]);
  ink(c, robe, {
    fill: k.robe, shade: k.robeShade,
    shadeFn: (x) => { x.beginPath(); x.moveTo(-30, -205); x.bezierCurveTo(-14, -160, -18, -90, -20, -10); x.lineTo(-45, -10); x.lineTo(-45, -205); x.fill(); },
    detail: (x) => {
      lines(x, [[[-12, -110], [-14, -60, -15, -18]], [[4, -112], [5, -60, 6, -16]], [[16, -100], [18, -60, 20, -18]]], k.fold, 1.3);
      lines(x, [[[25, -112], [28, -60, 30, -24]]], k.rim || 'rgba(255,255,255,.3)', 1.5);
      lines(x, [[[-9, -206], [0, -200, 8, -206]]], k.fold, 1.2);
      if (k.hemDetail) k.hemDetail(x);
    },
  });
  ink(c, P([['M', -6, -211], ['L', 6, -211], ['L', 7, -204], ['Q', 0, -200, -7, -204], ['Z']]), { fill: k.skinShade, line: 2 }); // neck
  if (k.paintBody) k.paintBody(c, k);
}

// ---------- full character
export function drawChar(c, k, s) {
  const st = { x: 0, y: 0, flip: false, scale: 1, lean: 0, tilt: 0, shF: 0.05, elF: 0.1, shB: -0.05, elB: 0.1, ...s };
  const fx = st.face !== undefined ? (Math.abs(st.face) < 0.03 ? 0.03 * Math.sign(st.face || 1) : st.face) : (st.flip ? -1 : 1);
  c.save(); c.translate(st.x, st.y); c.scale(fx * st.scale, st.scale);
  const wp = st.walk, w1 = wp === undefined ? 0 : Math.sin(wp) * 8, w2 = -w1, l1 = wp === undefined ? 0 : Math.max(0, Math.cos(wp)) * 5, l2 = wp === undefined ? 0 : Math.max(0, -Math.cos(wp)) * 5;
  c.save(); c.translate(w1, -l1); foot(c, -14, k, true); c.restore();
  c.save(); c.rotate(st.lean);
  if (k.headBack) { c.save(); c.translate(0, -204); c.rotate(st.tilt); c.translate(0, 204); k.headBack(c, HEAD_F, k); c.restore(); }
  const shB = [-18, -196], shF = [12, -195];
  arm(c, shB, st.shB, st.elB, k, true);
  c.restore();
  c.save(); c.translate(w2, -l2); foot(c, 3, k, false); c.restore();
  c.save(); c.rotate(st.lean);
  body(c, k);
  c.save(); c.translate(0, -204); c.rotate(st.tilt); c.translate(0, 204); head(c, HEAD_F, k, st.t);
  if (k.halo) jesusHalo(c, HEAD_F[0] + 3 - 11.5, HEAD_F[1] + 1 - 58); // measured: halo centre = eye line - (11.5, 58)
  c.restore();
  const A = arm(c, shF, st.shF, st.elF, k, false);
  if (k.prop && st.prop !== false) k.prop(c, A, st);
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

// ---------- hair silhouettes, faces & beards (all relative to the face centre F)
const strand = (c, segs, col, w = 1.3) => lines(c, segs, col, w);
export const HAIR = {
  jesus: {
    hairShape: (fx, fy) => P([ // big flowing mass: full dome, centre part, waves over the back shoulder, lock down beside the beard
      ['M', fx + 3, fy - 33], ['C', fx + 16, fy - 36, fx + 27, fy - 28, fx + 28, fy - 14], ['C', fx + 30, fy - 2, fx + 28, fy + 10, fx + 26, fy + 18],
      ['C', fx + 30, fy + 26, fx + 32, fy + 34, fx + 29, fy + 43], ['Q', fx + 25, fy + 48, fx + 20, fy + 44], ['Q', fx + 22, fy + 36, fx + 16, fy + 30],
      ['L', fx - 18, fy + 26], ['C', fx - 22, fy + 32, fx - 28, fy + 34, fx - 34, fy + 38], ['C', fx - 40, fy + 42, fx - 44, fy + 40, fx - 48, fy + 44],
      ['Q', fx - 54, fy + 50, fx - 62, fy + 47], ['Q', fx - 55, fy + 44, fx - 57, fy + 38], ['C', fx - 50, fy + 34, fx - 56, fy + 26, fx - 51, fy + 20],
      ['C', fx - 47, fy + 14, fx - 54, fy + 6, fx - 50, fy - 2], ['C', fx - 52, fy - 18, fx - 42, fy - 34, fx - 26, fy - 40],
      ['C', fx - 14, fy - 45, fx - 3, fy - 42, fx + 3, fy - 33], ['Z']]),
    hairShadeFn: (x, fx, fy) => { x.beginPath(); x.moveTo(fx - 62, fy + 50); x.bezierCurveTo(fx - 40, fy + 20, fx - 38, fy - 10, fx - 46, fy - 40); x.lineTo(fx - 70, fy - 40); x.lineTo(fx - 70, fy + 50); x.fill(); },
    hairStrands: (x, fx, fy, k) => {
      strand(x, [[[fx - 4, fy - 36], [fx - 26, fy - 32, fx - 36, fy - 12]], [[fx - 12, fy - 30], [fx - 32, fy - 18, fx - 38, fy + 10]], [[fx - 24, fy - 18], [fx - 40, fy + 4, fx - 40, fy + 30]],
        [[fx - 34, fy + 18], [fx - 42, fy + 32, fx - 54, fy + 40]], [[fx + 9, fy - 30], [fx + 19, fy - 26, fx + 21, fy - 12]], [[fx + 22, fy + 18], [fx + 25, fy + 28, fx + 24, fy + 38]]], k.hairL, 1.5);
      lines(x, [[fx + 3, fy - 31], [fx + 2.5, fy - 22]], k.hairD, 1.4); // centre part
    },
    faceShape: (fx, fy) => P([ // small window; top edge sweeps up to the centre part
      ['M', fx - 18, fy + 4], ['C', fx - 19, fy - 6, fx - 14, fy - 16, fx - 6, fy - 20], ['C', fx - 2, fy - 22, fx + 1, fy - 23, fx + 3, fy - 22],
      ['C', fx + 8, fy - 23, fx + 14, fy - 21, fx + 17, fy - 17], ['C', fx + 20, fy - 12, fx + 20, fy - 2, fx + 19, fy + 8], ['C', fx + 18, fy + 20, fx + 12, fy + 28, fx + 2, fy + 28],
      ['C', fx - 10, fy + 28, fx - 17, fy + 16, fx - 18, fy + 4], ['Z']]),
    beard(c, fx, fy, k) {
      const b = P([['M', fx - 19, fy + 6], ['C', fx - 15, fy + 11, fx - 9, fy + 12, fx - 4, fy + 10.5], ['C', fx + 1, fy + 9, fx + 4, fy + 11.5, fx + 8, fy + 10.5], ['C', fx + 13, fy + 9.5, fx + 18, fy + 9, fx + 21, fy + 3],
        ['C', fx + 23, fy + 15, fx + 21, fy + 24, fx + 15, fy + 30], ['C', fx + 10, fy + 35, fx + 2, fy + 35.5, fx - 3, fy + 31], ['C', fx - 12, fy + 27, fx - 19, fy + 18, fx - 19, fy + 6], ['Z']]);
      ink(c, b, { fill: k.beardC, shade: k.hairD, shadeFn: (x) => { x.beginPath(); x.ellipse(fx - 14, fy + 24, 9, 12, 0, 0, Math.PI * 2); x.fill(); }, detail: (x) => strand(x, [[[fx - 10, fy + 20], [fx - 8, fy + 27]], [[fx + 1, fy + 26], [fx + 2, fy + 32]], [[fx + 13, fy + 23], [fx + 12, fy + 29]]], k.hairL, 1.2) });
      ink(c, P([['M', fx + 1, fy + 18.5], ['Q', fx + 8, fy + 24.5, fx + 15, fy + 17.5], ['Q', fx + 8, fy + 20.5, fx + 1, fy + 18.5], ['Z']]), { fill: '#f7d9c4', line: 1.6, stroke: '#3a1a0c' }); // smile
      lines(c, [[[fx - 2, fy + 16.5], [fx + 3, fy + 13.5, fx + 8, fy + 15.5]], [[fx + 8, fy + 15.5], [fx + 13, fy + 13, fx + 18, fy + 16]]], k.hairD, 1.6); // moustache line
    },
  },
  quiff: { // slick dark side-part with a tall proud quiff
    hairShape: (fx, fy) => P([['M', fx - 19, fy + 14], ['C', fx - 30, fy + 12, fx - 33, fy - 4, fx - 31, fy - 16], ['C', fx - 29, fy - 31, fx - 17, fy - 39, fx - 5, fy - 39], ['C', fx + 3, fy - 53, fx + 25, fy - 57, fx + 32, fy - 43],
      ['C', fx + 26, fy - 45, fx + 21, fy - 41, fx + 22, fy - 33], ['C', fx + 24, fy - 27, fx + 23, fy - 20, fx + 20, fy - 14], ['L', fx - 12, fy + 6], ['Z']]),
    hairShadeFn: (x, fx, fy) => { x.beginPath(); x.ellipse(fx - 30, fy, 9, 26, 0, 0, Math.PI * 2); x.fill(); },
    hairStrands: (x, fx, fy, k) => strand(x, [[[fx - 24, fy - 20], [fx - 10, fy - 34, fx + 12, fy - 44]], [[fx - 28, fy - 6], [fx - 18, fy - 24, fx + 2, fy - 32]], [[fx + 6, fy - 50], [fx + 22, fy - 54, fx + 30, fy - 46]]], k.hairL, 1.6),
    faceShape: (fx, fy) => P([['M', fx - 18, fy + 4], ['C', fx - 19, fy - 6, fx - 16, fy - 16, fx - 10, fy - 20], ['C', fx - 2, fy - 25, fx + 12, fy - 24, fx + 18, fy - 19], ['C', fx + 21, fy - 10, fx + 21, fy + 2, fx + 20, fy + 9],
      ['C', fx + 19, fy + 19, fx + 13, fy + 27, fx + 4, fy + 28], ['C', fx - 6, fy + 28, fx - 15, fy + 19, fx - 18, fy + 4], ['Z']]),
    hairFront(c, fx, fy, k) { // side-swept lock over the forehead
      ink(c, P([['M', fx - 12, fy - 20], ['C', fx - 2, fy - 28, fx + 14, fy - 28, fx + 20, fy - 19], ['C', fx + 12, fy - 22, fx + 2, fy - 20, fx - 4, fy - 14], ['C', fx - 6, fy - 17, fx - 9, fy - 19, fx - 12, fy - 20], ['Z']]), { fill: k.hairC, line: 2.2, detail: (x) => strand(x, [[fx - 6, fy - 20], [fx + 4, fy - 25, fx + 14, fy - 22]], k.hairL, 1.3) });
    },
  },
  ginger: { // big messy curl cloud + curls over the forehead
    hairDraw(c, fx, fy, k) { // union of round curl bumps, one shared outline (stroke pass, then fill pass)
      const cx = fx - 6, cy = fy - 12, R = rng(7), bumps = [[cx, cy, 27]];
      for (let a = 0.6 * Math.PI; a <= 2.4 * Math.PI; a += 0.26) { const r = 25 + R() * 3; bumps.push([cx + Math.cos(a) * r, cy + Math.sin(a) * (r - 2), 8 + R() * 2.5]); }
      c.save(); c.fillStyle = INK; for (const [x, y, r] of bumps) c.fill(ell(x, y, r + 2.4, r + 2.4));
      c.fillStyle = k.hairC; for (const [x, y, r] of bumps) c.fill(ell(x, y, r, r));
      c.fillStyle = k.hairD; for (const [x, y, r] of bumps) if (x < cx - 14) c.fill(ell(x + 1.5, y + 1, r * 0.8, r * 0.8));
      const r2 = rng(3); for (let i = 0; i < 14; i++) { const ax = cx - 26 + r2() * 46, ay = cy - 26 + r2() * 30; strand(c, [[ax, ay], [ax + 3.5, ay - 4, ax + 7, ay]], k.hairL, 1.4); }
      c.restore();
    },
    hairShadeFn: (x, fx, fy) => { x.beginPath(); x.ellipse(fx - 32, fy - 6, 10, 26, 0, 0, Math.PI * 2); x.fill(); },
    hairStrands: (x, fx, fy, k) => { const r2 = rng(3); for (let i = 0; i < 12; i++) { const ax = fx - 34 + r2() * 48, ay = fy - 40 + r2() * 30; strand(x, [[ax, ay], [ax + 4, ay - 4, ax + 7, ay + 1]], k.hairL, 1.4); } },
    hairFront(c, fx, fy, k) {
      for (const [x, y, r] of [[-14, -18, 6.5], [-5, -22, 6.5], [5, -23, 6], [14, -20, 5.5]]) ink(c, ell(fx + x, fy + y, r, r * 0.9), { fill: k.hairC, line: 2.2, detail: (q) => strand(q, [[fx + x - 2, fy + y + 1], [fx + x, fy + y - 3, fx + x + 3, fy + y]], k.hairL, 1.2) });
      c.save(); c.fillStyle = 'rgba(176,90,50,.65)'; for (const [a, b] of [[-11, 5], [-7, 7], [15, 4], [18, 6], [-9, 9]]) c.fill(ell(fx + a, fy + b, 0.9, 0.9)); c.restore();
    },
  },
};

// ---------- cast (new outfits, Jesus is canonical)
const base = { strap: '#7c5a3e', sandal: '#6e5240', sleeve: 0.55, sleeveW0: 21, sleeveW1: 22, sleeveW2: 27, handF: 'open', handB: 'open' };
export const CAST = {
  jesus: {
    ...base, skin: JESUS_SKIN, skinShade: '#e0ae84', skinDeep: '#b88a62', robe: '#fdf6e6', robeShade: '#e3d2b4', robeDeep: '#cdb894', fold: '#c4a982', rim: 'rgba(255,255,255,.7)',
    sleeve: 0.86, sleeveW2: 29, eyes: 'white', expr: 'smile', halo: true, nailMark: true, sandal: '#735239',
    hairC: '#7b5131', hairD: '#5a3820', hairL: '#a3734a', beardC: '#6a4429', browC: '#5a3820',
    headBack: (c, F) => jesusHeadBack(c, F), headFront: (c, F) => jesusHeadFront(c, F),
    paintBody(c) { // red mantle over the back shoulder + wide red waist wrap + rope belt
      ink(c, P([['M', 6, -205], ['L', 20, -199], ['L', -18, -140], ['L', -28, -146], ['Z']]), { fill: '#b1332a', shade: '#8a2a22', shadeFn: (x) => x.fillRect(-32, -160, 12, 30), detail: (x) => lines(x, [[[13, -199], [-20, -146]]], '#d54b38', 1.4) });
      ink(c, P([['M', -27, -146], ['Q', -2, -141, 23, -147], ['L', 24, -126], ['Q', -2, -120, -28, -124], ['Z']]), { fill: '#bf3e38', shade: '#8f2c25', shadeFn: (x) => x.fillRect(-32, -131, 60, 8), detail: (x) => lines(x, [[[-24, -137], [-2, -133, 20, -139]]], '#d9584a', 1.3) });
      ink(c, P([['M', -28, -126], ['L', -19, -124], ['C', -19, -108, -20, -96, -21, -86], ['L', -30, -87], ['C', -30, -100, -30, -114, -28, -126], ['Z']]), { fill: '#a93529', shade: '#7d3523', shadeFn: (x) => x.fillRect(-24, -130, 8, 50) });
      ink(c, P([['M', -28, -124], ['Q', -2, -120, 24, -126], ['L', 24.5, -120], ['Q', -2, -114, -28.5, -118], ['Z']]), { fill: '#c39e70', line: 2, detail: (x) => { for (let i = -26; i < 24; i += 5) lines(x, [[i, -124], [i + 3, -117]], '#8a6a44', 0.9); } });
    },
  },
  proud: { // royal purple robe, gold trim, gold collar chain, hand mirror
    ...base, skin: '#f6d6b8', skinShade: '#e2b893', skinDeep: '#bd916d', robe: '#6c4c90', robeShade: '#553a75', robeDeep: '#432c5e', fold: '#4a3268', rim: 'rgba(190,160,230,.55)',
    expr: 'smug', hairC: '#2d2433', hairD: '#1c1520', hairL: '#55496a', browC: '#2b2230', ...HAIR.quiff, sandal: '#5e432c', strap: '#8a6a3a', handB: 'fist',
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
    sleeve: 0.35, expr: 'worried', hairC: '#c8602a', hairD: '#9a4518', hairL: '#ec8d50', browC: '#9a4518', ...HAIR.ginger, sandal: '#5e432c', strap: '#6a4a30',
    hemDetail(x) { lines(x, [[[-36, -27], [-28, -21], [-20, -26], [-12, -20], [-4, -25], [4, -19], [12, -24], [20, -19], [28, -24], [34, -20]]], '#8e4720', 1.3); },
    paintBody(c) {
      ink(c, P([['M', -27, -130], ['Q', -2, -125, 24, -132], ['L', 24.5, -121], ['Q', -2, -114, -27.5, -119], ['Z']]), { fill: '#6f7a3a', shade: '#545d2a', shadeFn: (x) => x.fillRect(-32, -126, 14, 14) });
      ink(c, P([['M', 6, -120], ['L', 13, -119], ['L', 15, -88], ['L', 8, -86], ['Z']]), { fill: '#6f7a3a', line: 2 });
      ink(c, P([['M', 13, -119], ['L', 19, -120], ['L', 24, -92], ['L', 17, -90], ['Z']]), { fill: '#545d2a', line: 2 });
      ink(c, P([['M', -18, -70], ['L', -6, -72], ['L', -5, -58], ['L', -17, -57], ['Z']]), { fill: '#d9a26a', line: 1.8, detail: (x) => lines(x, [[[-16, -67], [-7, -67]], [[-16, -61], [-7, -61]]], '#a0703f', 0.9) });
    },
  },
};
