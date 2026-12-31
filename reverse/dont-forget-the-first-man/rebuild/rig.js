// Stick figure: proportions measured on the reference (head radius .178, height about 4.9 heads).
import { hi, lo, tb, blob, clamp, mix, lerpDeep, hash, CX } from './engine.js';
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], lerp3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const GREY = [.555, .575, .665], WHITE = [.985, .985, 1.0];
export const HEAD = .178;
// local frame: x forward, y up, z to the figure's right. Hands are given from the shoulder, feet from the ground point under the figure.
export const STAND = { hip: [0, .815, 0], sp: .02, bend: .05, side: 0, neck: .02, nside: 0, tw: 0, hL: [.05, -.53, -.05], hR: [.05, -.53, .05], eL: [-1, -.1, -.25], eR: [-1, -.1, .25], fL: [-.03, .056, -.09], fR: [.03, .056, .09], kL: [1, 0, -.08], kR: [1, 0, .08], tL: 0, tR: 0 };
export const pose = (...o) => Object.assign({}, STAND, ...o);
export const KNEEL = pose({ hip: [-.02, .465, 0], sp: .10, bend: .10, neck: .1, fL: [-.40, .058, -.075], fR: [-.40, .058, .075], tL: Math.PI, tR: Math.PI, kL: [1, -.6, 0], kR: [1, -.6, 0] });
function ik(A, B, a, b, pole) { const d = sub(B, A); let l = len(d); const m = (a + b) * .9995; let T = B; if (l > m) { T = add(A, d, m / l); l = m; } const u = nrm(sub(T, A)); let p = add(pole, u, -dot(pole, u)); p = len(p) > 1e-4 ? nrm(p) : [0, 0, 1]; const x = (a * a - b * b + l * l) / (2 * l || 1), h = Math.sqrt(Math.max(0, a * a - x * x)); return [add(add(A, u, x), p, h), T]; }
export function solve(o) { // o: pos, yaw, s, pose, hLw/hRw (world hand targets), wL/wR (their weight), pitch (whole body tilt)
  const s = o.s ?? 1, P = o.pose, c = Math.cos(o.yaw || 0), q = Math.sin(o.yaw || 0), t = o.tilt || 0, ct = Math.cos(t), stt = Math.sin(t), ro = (o.roll || 0), cr = Math.cos(ro), sr = Math.sin(ro);
  let fwd = [c, 0, q], right = [-q, 0, c], up = [0, 1, 0];
  if (t) { const f = add([fwd[0] * ct, 0, fwd[2] * ct], up, -stt), u = add([fwd[0] * stt, 0, fwd[2] * stt], up, ct); fwd = f; up = u; } // positive tilt = falls forward
  if (ro) { const r = add([right[0] * cr, right[1] * cr, right[2] * cr], up, -sr), u = add([up[0] * cr, up[1] * cr, up[2] * cr], right, sr); right = r; up = u; }
  const D = v => [0, 1, 2].map(i => (fwd[i] * v[0] + up[i] * v[1] + right[i] * v[2]) * s), W = v => add(o.pos, D(v));
  const J = { s, fwd, right, up }; const hip = J.hip = W(P.hip); const sp = []; let p = hip; sp.push(p); const N = 6, sl = .575 / N; const dir = a => D([Math.sin(a), Math.cos(a), P.side || 0]); let last;
  for (let i = 0; i < N; i++) { last = dir(P.sp + P.bend * (i + .5) / N); const l = len(last); p = add(p, last, sl * s / l); sp.push(p); }
  J.spine = sp; J.chest = p; J.tdir = nrm(last); const nk = nrm(D([Math.sin(P.neck), Math.cos(P.neck), P.nside || 0])); J.neck = add(p, nk, .05 * s); J.head = add(p, nk, .232 * s); J.nk = nk;
  const tw = P.tw || 0, rt = nrm(add([right[0] * Math.cos(tw), right[1] * Math.cos(tw), right[2] * Math.cos(tw)], fwd, Math.sin(tw))); J.sr = rt; const sh = add(p, J.tdir, -.045 * s); J.shL = add(sh, rt, -.118 * s); J.shR = add(sh, rt, .118 * s);
  for (const [k, sg] of [['L', -1], ['R', 1]]) {
    let T = add(J['sh' + k], D(P['h' + k])); const w = o['w' + k] ?? (o['h' + k + 'w'] ? 1 : 0); if (w && o['h' + k + 'w']) T = lerp3(T, o['h' + k + 'w'], w);
    const [e, h] = ik(J['sh' + k], T, .295 * s, .275 * s, D(P['e' + k])); J['el' + k] = e; J['wr' + k] = h;
    const H = add(hip, right, sg * .060 * s), F = o['f' + k + 'w'] ? o['f' + k + 'w'] : W(P['f' + k]); const [kn, an] = ik(H, F, .395 * s, .385 * s, D(P['k' + k])); J['hp' + k] = H; J['kn' + k] = kn; J['an' + k] = an; const a = P['t' + k] || 0; J['to' + k] = add(an, D([Math.cos(a), Math.sin(a), 0]), .10);
  }
  J.waist = add(hip, sub(sp[2], sp[0]), .22); J.knot = add(add(J.waist, fwd, -.040 * s), right, (o.knotSide ?? .112) * s);
  return J;
}
export function draw(J, o = {}) {
  const B = o.lod === 'lo' ? lo : hi, c = o.col || GREY, s = J.s, k = o.k ?? 1, C = (a, ra, b, rb) => B.push(a, ra * s, b, rb * s, c, k);
  const sp = J.spine; if (o.lod === 'lo') { C(sp[0], .080, sp[3], .078); C(sp[3], .078, sp[6], .076); } else { const m = add(add([sp[3][0] * 2, sp[3][1] * 2, sp[3][2] * 2], sp[0], -.5), sp[6], -.5); tb.bend(sp[0], .083 * s, m, .003 * s, sp[6], .076 * s, c, k); }
  C(J.chest, .050, J.neck, .048); B.push(J.head, HEAD * s, add(J.head, [0, 1e-4, 0]), HEAD * s, c, k);
  for (const q of ['L', 'R']) {
    if (o.arms !== false) { C(J['sh' + q], .060, J['el' + q], .052); C(J['el' + q], .052, J['wr' + q], .046); const h = o['hand' + q] || o.hands; if (!h) B.push(J['wr' + q], .056 * s, add(J['wr' + q], nrm(sub(J['wr' + q], J['el' + q])), .03 * s), .054 * s, c, k); else if (h !== 'none') hand(J, q, h, c, k, B); }
    C(J['hp' + q], .068, J['kn' + q], .060); C(J['kn' + q], .060, J['an' + q], .054); C(J['an' + q], .056, J['to' + q], .052);
  }
  if (o.shadow !== false && o.gy != null) { const g = o.gy, m = [(J.anL[0] + J.anR[0] + J.hip[0]) / 3, 0, (J.anL[2] + J.anR[2] + J.hip[2]) / 3], h = Math.min(J.anL[1], J.anR[1], J.hip[1], J.knL[1]) - g, a = clamp(1 - h / 1.1) * (o.shadow ?? 1); blob(m[0], g, m[2], .44, .34, 0, .62 * a); for (const q of ['an', 'kn', 'wr']) for (const l of 'LR') { const p = J[q + l], y = p[1] - g; if (y < .30) blob(p[0], g, p[2], .16, .14, 0, .55 * (1 - Math.max(0, y) / .30)); } }
}
// open hand: palm + four thick fingers + thumb. h: {d: direction, n: palm normal, c: curl, sp: spread}
export function hand(J, q, h, c, k = 1, B = hi) {
  const W = J['wr' + q], s = J.s, d = nrm(h.d || sub(W, J['el' + q])); let n = h.n || J.fwd; n = nrm(add(n, d, -dot(n, d))); const sd = cross(d, n), sg = h.flip ? -1 : 1, cu = h.c ?? .25, sp = h.sp ?? .10;
  B.push(add(W, sd, .022 * s), .040 * s, add(add(W, d, .085 * s), sd, .026 * s), .036 * s, c, k); B.push(add(W, sd, -.022 * s), .040 * s, add(add(W, d, .085 * s), sd, -.026 * s), .036 * s, c, k);
  for (let i = 0; i < 4; i++) { const u = i - 1.5; let a = add(add(W, d, (.098 - .006 * u * u) * s), sd, u * .036 * s), ang = cu * .6 + (h.cv ? h.cv * i * .15 : 0); const L = (i === 0 || i === 3 ? .046 : .054) * s; const sdd = u * sp; for (let j = 0; j < 2; j++) { const v = nrm(add(add([d[0] * Math.cos(ang), d[1] * Math.cos(ang), d[2] * Math.cos(ang)], n, Math.sin(ang)), sd, sdd)), b = add(a, v, L); B.push(a, .0215 * s, b, .0205 * s, c, k); a = b; ang += cu; } }
  const tb = add(add(W, d, .030 * s), sd, sg * .040 * s), tv = nrm(add(add([d[0] * .62, d[1] * .62, d[2] * .62], sd, sg * .75), n, .35 + cu * .3)), t1 = add(tb, tv, .055 * s); B.push(tb, .026 * s, t1, .022 * s, c, k); B.push(t1, .022 * s, add(t1, nrm(add(tv, d, .7)), .040 * s), .020 * s, c, k);
}
// two hands holding each other's wrist. p: middle, ax: unit axis from the lower arm to the upper arm, view: towards the camera
export function clasp(p, ax, view, cLow, cUp, s = 1, kLow = 1, kUp = 1, B = hi) {
  const vw = nrm(add(view, ax, -dot(view, ax))), sd = cross(ax, vw);
  const fist = (o, col, k, sg, n, tl) => { B.push(add(add(o, ax, -.046 * s), vw, -.012 * s), .052 * s, add(add(o, ax, .046 * s), vw, -.012 * s), .052 * s, col, k); for (let i = 0; i < n; i++) { const y = (i - (n - 1) / 2) * .041 * s, w = 1 - .12 * Math.abs(i - 1), a = add(add(add(o, ax, y - tl * .020 * s), sd, -.060 * s * sg * w), vw, .016 * s), b = add(add(add(o, ax, y + tl * .010 * s), sd, .004 * s * sg), vw, .062 * s), e = add(add(add(o, ax, y - tl * .012 * s), sd, .056 * s * sg * w), vw, .022 * s); B.push(a, .0265 * s, b, .0262 * s, col, k); B.push(b, .0262 * s, e, .0245 * s, col, k); } };
  fist(add(add(p, ax, .070 * s), sd, .010 * s), cLow, kLow, 1, 3, 1); fist(add(add(p, ax, -.066 * s), sd, -.006 * s), cUp, kUp, -1, 4, -.5);
}
// cape anchor points round the back of the neck
export function capeTop(J, o = {}) { const top = [], s = J.s, f = J.fwd, r = J.sr, c = J.chest, w = o.w ?? 1.95, rr = (o.r ?? .098) * s; for (let i = 0; i < CX; i++) { const a = (i / (CX - 1) - .5) * w; const x = -Math.cos(a) * rr, z = Math.sin(a) * rr * 1.25; top.push([0, 1, 2].map(k => c[k] + J.tdir[k] * (.010 - .02 * Math.abs(i / (CX - 1) - .5)) + f[k] * x + r[k] * z)); } return top; }
export function collar(J, col = [1, .70, .06]) { const n = 12, s = J.s, P = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; P.push([0, 1, 2].map(k => J.chest[k] + J.tdir[k] * .016 + J.fwd[k] * Math.cos(a) * .080 * s + J.sr[k] * Math.sin(a) * .088 * s)); } for (let i = 0; i < n; i++) hi.push(P[i], .026 * s, P[i + 1], .026 * s, col); }
export const capeBody = J => [[J.chest, J.spine[0], .118 * J.s], [J.hip, lerp3(J.knL, J.knR, .5), .125 * J.s], [J.shL, J.elL, .085 * J.s], [J.shR, J.elR, .085 * J.s], [J.head, J.neck, .155 * J.s]];
export const beltLegs = J => [[J.hpL, J.knL, .084 * J.s], [J.hpR, J.knR, .084 * J.s], [J.knL, J.anL, .078 * J.s], [J.knR, J.anR, .078 * J.s]];
