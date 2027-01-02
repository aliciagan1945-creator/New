// Stick figure: skeleton, faces, clothes, hair, hats, hands, cape anchors, walk and run cycles.
import { hi, lo, tb, blob, clamp, mix, lerpDeep, hash, CX, put, basis, groundY, Sim, drawCape } from './engine.js';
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
    const H = add(hip, right, sg * .060 * s), F = o['f' + k + 'w'] ? o['f' + k + 'w'] : W(P['f' + k]); if (o.gnd && !o['f' + k + 'w']) F[1] += groundY(F[0], F[2]) - groundY(o.pos[0], o.pos[2]); const [kn, an] = ik(H, F, .395 * s, .385 * s, D(P['k' + k])); J['hp' + k] = H; J['kn' + k] = kn; J['an' + k] = an; const a = P['t' + k] || 0; J['to' + k] = add(an, D([Math.cos(a), Math.sin(a), 0]), .10);
  }
  J.waist = add(hip, sub(sp[2], sp[0]), .22); J.knot = add(add(J.waist, fwd, -.040 * s), right, (o.knotSide ?? .112) * s);
  return J;
}
const DARK = [.02, .02, .03];
export function headBasis(J, yaw = 0, pitch = 0) { let u = J.nk, f = nrm(add(J.fwd, u, -dot(J.fwd, u))), r = cross(f, u); f = nrm(add(f.map(v => v * Math.cos(yaw)), r, Math.sin(yaw))); r = cross(f, u); const f2 = nrm(add(f.map(v => v * Math.cos(pitch)), u, Math.sin(pitch))); u = nrm(add(u.map(v => v * Math.cos(pitch)), f, -Math.sin(pitch))); return { f: f2, u, r }; }
// face: look, pitch (head turn), gx gy (gaze), eye (openness), wide, brow (-1 sad .. 1 angry), lift (brows up), mouth (-1..1), open (0..1), tear, seed (blinks)
export function face(J, e, t = 0, B = hi) {
  const s = J.s, R = HEAD * s, { f, u, r } = J.hb, at = (a, b, k = .99) => [0, 1, 2].map(i => J.head[i] + R * k * (f[i] * Math.cos(b) * Math.cos(a) + u[i] * Math.sin(b) + r[i] * Math.cos(b) * Math.sin(a)));
  const sd = e.seed || 0, per = 3.1 + 1.1 * hash(sd, 3), bl = ((t + per * hash(sd, 9)) % per) / .15, blink = bl < 1 ? Math.abs(bl * 2 - 1) : 1, eye = (e.eye ?? 1) * (e.noblink ? 1 : blink), w = 1 + .42 * (e.wide || 0), gx = (e.gx || 0) * .22, gy = (e.gy || 0) * .18;
  for (const q of [-1, 1]) {
    const a = q * .37 + gx, b = .07 + gy; if (eye < .22) { const P = [-1, 0, 1].map(i => at(a + i * .13, b - .05 + (e.happy ? .07 : -.03) * (1 - i * i))); B.push(P[0], .011 * s, P[1], .012 * s, DARK, 1); B.push(P[1], .012 * s, P[2], .011 * s, DARK, 1); }
    else { const h = .19 * eye * w, c = at(a, b); if (e.wide > .5) { B.push(at(a, b - .10, .93), .050 * s, at(a, b + .10, .93), .050 * s, [1, 1, 1], 1); B.push(at(a, b - .03, 1.06), .020 * s, at(a, b + .03, 1.06), .020 * s, DARK, 1); } else { B.push(at(a, b - h * .62), .0255 * s * Math.min(1, .6 + .4 * eye) * w, at(a, b + h * .62), .0255 * s * Math.min(1, .6 + .4 * eye) * w, DARK, 1); if (eye > .6) { const k = at(a - .05, b + .09 * eye, 1.11); B.push(k, .0075 * s, add(k, [0, 1e-4, 0]), .0075 * s, [1, 1, 1], 1.1); } } }
    if (e.brow != null) { const bw = e.brow - 1.1 * clamp(-(J.hb.f[1])) , y = .40 + .16 * (e.lift || 0) + .10 * (e.wide || 0), A = at(q * .17 + gx * .5, y - .13 * bw), C = at(q * .60 + gx * .5, y + .11 * bw); B.push(A, .0165 * s, C, .0125 * s, e.browC || DARK, 1); }
    if (e.tear) { const T = e.tear, n = 5; for (let i = 0; i < n; i++) { const k = (i / n + t * .55 + q * .2) % 1, b2 = b - .22 - .62 * k; if (k < T) { const p = at(a * 1.12, b2, 1.02); B.push(p, .0125 * s, at(a * 1.12, b2 - .10, 1.02), .016 * s, [.45, .72, 1], 1.02); } } }
  }
  const m = e.mouth || 0, op = e.open || 0, mb = -.40, mx = gx * .6; if (op > .05) { const wd = .12 + .05 * (e.wideM || 0), a = at(mx - wd, mb), c = at(mx + wd, mb); B.push(a, (.014 + .034 * op) * s, c, (.014 + .034 * op) * s, [.16, .02, .04], 1); } else { const N = 6, w2 = .25; let p = null; for (let i = 0; i <= N; i++) { const x = i / N * 2 - 1, q = at(mx + x * w2, mb + m * (x * x - .5) * .17 + (e.wob ? .02 * Math.sin(t * 22 + i * 2.2) : 0)); if (p) B.push(p, .0115 * s, q, .0115 * s, DARK, 1); p = q; } }
}
// hair and hats sit on the head; clothes are colours on the limbs plus a few shapes
export function headwear(J, k, c, c2 = [.5, .4, .1], B = hi) { const s = J.s, { f, u, r } = J.hb, P = (x, y, z) => [0, 1, 2].map(i => J.head[i] + s * (f[i] * x + u[i] * y + r[i] * z)), b = (x, y, z, q, X = x, Y = y + 1e-4, Z = z, q2 = q) => B.push(P(x, y, z), q * s, P(X, Y, Z), q2 * s, c, 1);
  if (k === 'short' || k === 'bun' || k === 'bob' || k === 'long' || k === 'pony' || k === 'spiky') b(-.034, .036, 0, .176);
  if (k === 'short') { b(.10, .150, -.05, .045, .13, .145, .04, .035); }
  if (k === 'spiky') for (let i = 0; i < 5; i++) { const a = (i - 2) * .55; b(.02 - .03 * Math.abs(i - 2), .15 * Math.cos(a) + .03, .15 * Math.sin(a), .045, .05 - .03 * Math.abs(i - 2), .245 * Math.cos(a * .8) + .01, .22 * Math.sin(a), .010); }
  if (k === 'bun') b(-.13, .19, 0, .082);
  if (k === 'bob') { for (const z of [-1, 1]) b(-.03, .05, z * .125, .085, -.02, -.10, z * .140, .070); b(-.11, .0, 0, .12, -.12, -.10, 0, .10); }
  if (k === 'long') { for (const z of [-1, 1]) b(-.075, .05, z * .105, .095, -.115, -.27, z * .115, .050); b(-.10, .0, 0, .13, -.15, -.30, 0, .085); }
  if (k === 'pony') { b(-.17, .10, 0, .055, -.27, -.02, 0, .060); b(-.27, -.02, 0, .060, -.30, -.18, 0, .022); }
  if (k === 'bald') { for (const z of [-1, 1]) b(-.06, -.01, z * .135, .060, -.12, -.02, z * .09, .060); }
  if (k === 'beard' || k === 'longbeard') { b(.055, -.105, 0, .105); for (const z of [-1, 1]) b(.03, -.03, z * .135, .045, .06, -.10, z * .09, .055); if (k === 'longbeard') b(.075, -.12, 0, .09, .09, -.30, 0, .025); }
  if (k === 'stache') { for (const z of [-1, 1]) b(.170, -.042, z * .012, .024, .135, -.058, z * .088, .010); }
  if (k === 'beanie') { b(-.012, .058, 0, .174); B.push(P(-.012, .255, 0), .038 * s, P(-.012, .2551, 0), .038 * s, c2, 1); const n = 14; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, a2 = (i + 1) / n * 6.2832; B.push(P(Math.cos(a) * .168 - .008, .072, Math.sin(a) * .168), .030 * s, P(Math.cos(a2) * .168 - .008, .072, Math.sin(a2) * .168), .030 * s, c2, 1); } }
  if (k === 'hood') { b(-.050, .020, 0, .205); b(-.07, -.10, 0, .165); }
  if (k === 'specs') { for (const z of [-1, 1]) { const n = 12; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, a2 = (i + 1) / n * 6.2832, q = (v) => P(.172 - .02 * Math.abs(Math.cos(v)) , .012 + .052 * Math.sin(v), z * .066 + .052 * Math.cos(v)); B.push(q(a), .007 * s, q(a2), .007 * s, c, 1); } } }
  const M = basis(J.head, f, u, r, s); if (k[0] === '@') put(k.slice(1), M, c); }
export function person(o) { // solve + dress + draw; returns the joints
  const J = o.J || solve(o); dress(J, o, o.t || 0); return J; }
export function dress(J, o = {}, t = 0) {
  const B = o.lod === 'lo' ? lo : hi, skin = o.skin || GREY, top = o.top || skin, slv = o.sleeve || top, leg = o.pants || skin, shoe = o.shoe || leg, s = J.s, k = o.k ?? 1, C = (a, ra, b, rb, c) => B.push(a, ra * s, b, rb * s, c, k), e = o.face || null; J.hb = headBasis(J, e ? e.look || 0 : o.look || 0, e ? e.pitch || 0 : o.pitch || 0);
  const sp = J.spine, fat = o.fat || 1; if (o.lod === 'lo') { C(sp[0], .080 * fat, sp[3], .080 * fat, top); C(sp[3], .080 * fat, sp[6], .078, top); } else { const m = add(add([sp[3][0] * 2, sp[3][1] * 2, sp[3][2] * 2], sp[0], -.5), sp[6], -.5); const s0 = lerp3(sp[0], sp[1], .75); tb.bend(s0, .088 * s * fat, m, -.005 * s * fat, sp[6], .079 * s, top, k); if (o.pants && o.pants !== top) { B.push(add(J.hpL, J.up, .010 * s), .074 * s * (1 + (fat - 1) * .7), add(J.hpR, J.up, .010 * s), .074 * s * (1 + (fat - 1) * .7), leg, k); B.push(J.hip, .082 * s * fat, add(J.hip, J.up, .03 * s), .084 * s * fat, leg, k); } }
  C(J.chest, .050, J.neck, .048, skin); B.push(J.head, HEAD * s, add(J.head, [0, 1e-4, 0]), HEAD * s, skin, k);
  for (const q of ['L', 'R']) { C(J['sh' + q], .061, J['el' + q], .053, slv); C(J['el' + q], .053, lerp3(J['el' + q], J['wr' + q], .86), .050, slv); C(lerp3(J['el' + q], J['wr' + q], .80), .043, J['wr' + q], .045, o.glove || skin); const h = o['hand' + q] || o.hands; if (!h) B.push(J['wr' + q], .056 * s, add(J['wr' + q], nrm(sub(J['wr' + q], J['el' + q])), .035 * s), .052 * s, o.glove || skin, k); else if (h !== 'none') hand(J, q, h, o.glove || skin, k, B);
    C(J['hp' + q], .069, J['kn' + q], .060, leg); C(J['kn' + q], .060, J['an' + q], .054, leg); C(J['an' + q], .058, J['to' + q], .054, shoe); }
  if (e && o.lod !== 'lo') face(J, { seed: o.seed || 0, ...e }, t, B);
  for (const h of o.head || []) headwear(J, h[0], h[1], h[2], B);
  if (o.coat) { const u = nrm(sub(sp[2], sp[0])), rt = J.right, f = cross(u, rt); put('coat' + (o.coatN || ''), basis(add(J.hip, u, .10 * s), f, u, cross(f, u), s), o.coat); }
  if (o.belt) { const n = 10; let p = null; for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, q = add(add(add(J.hip, J.up, .05 * s), J.fwd, Math.cos(a) * .088 * fat * s), J.right, Math.sin(a) * .088 * fat * s); if (p) B.push(p, .020 * s, q, .020 * s, o.belt, k); p = q; } }
  if (o.scarf) { const n = 10; let p = null; for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, q = add(add(add(J.chest, J.tdir, .030 * s), J.fwd, Math.cos(a) * .078 * s), J.sr, Math.sin(a) * .082 * s); if (p) B.push(p, .034 * s, q, .034 * s, o.scarf, k); p = q; } const w = o.scarfW || [-.6, .1, 0]; let a = add(add(J.chest, J.fwd, -.06 * s), J.sr, .05 * s); for (let i = 0; i < 4; i++) { const d = nrm(add([w[0], w[1] - .25, w[2]], [0, Math.sin(t * 9 - i * 1.1) * .45, Math.cos(t * 7 - i) * .25])), b = add(a, d, .095 * s); B.push(a, .030 * s, b, .030 * s, o.scarf, k); a = b; } }
  if (o.tie) { const a = add(J.chest, J.fwd, .078 * s), b = add(lerp3(J.chest, sp[3], .9), J.fwd, .090 * s); B.push(a, .020 * s, b, .030 * s, o.tie, k); }
  if (o.tear) {}
  if (o.shadow !== 0) { const gy = o.gy, G = o.gnd ? (x, z) => groundY(x, z) : () => gy ?? 0; if (gy != null || o.gnd) { const m = [(J.anL[0] + J.anR[0] + J.hip[0]) / 3, (J.anL[2] + J.anR[2] + J.hip[2]) / 3], g = G(m[0], m[1]), h = Math.min(J.anL[1], J.anR[1], J.hip[1], J.knL[1]) - g, a = clamp(1 - h / 1.1) * (o.shadow ?? 1); blob(m[0], g, m[1], .46, .36, 0, .55 * a); for (const q of ['an', 'kn', 'wr']) for (const l of 'LR') { const p = J[q + l], gg = G(p[0], p[2]), y = p[1] - gg; if (y < .30) blob(p[0], gg, p[2], .17, .15, 0, .5 * (1 - Math.max(0, y) / .30)); } } }
}
// walk by distance, so feet never slide. o: L stride, st share of the cycle a foot is down, lift, lean, arm swing, hip height
export function gait(dist, o = {}) { const L = o.L ?? .52, st = o.st ?? .56, C = L / st, ph = ((dist / C + (o.ph || 0)) % 1 + 1) % 1, lift = o.lift ?? .10, hy = o.hip ?? .80, lean = o.lean ?? .06, sw = o.swing ?? .30, fo = (p, z) => { p = ((p % 1) + 1) % 1; if (p < st) return [[L / 2 - L * p / st + lean * .35, .056, z], p > st * .8 ? -.5 * (p / st - .8) / .2 : 0]; const q = (p - st) / (1 - st), e = q * q * (3 - 2 * q); return [[-L / 2 + L * e + lean * .35, .056 + lift * Math.sin(Math.PI * Math.pow(q, .8)), z], mix(-.9, .25, q)]; };
  const A = fo(ph, -.075), B = fo(ph + .5, .075), a = Math.sin(ph * 6.2832 + .6), b = Math.cos(ph * 12.566), el = o.elbow ?? 0; return pose({ hip: [0, hy + .018 * b * (o.bob ?? 1), 0], sp: lean, bend: .05 + lean * .5, neck: o.neck ?? .02 + lean * .2, side: .02 * a, fL: A[0], fR: B[0], tL: A[1], tR: B[1], tw: .16 * a * (o.twist ?? 1), hL: [sw * a + .05 + el * .18, -.52 + el * .26 + .05 * Math.abs(a), -.05], hR: [-sw * a + .05 + el * .18, -.52 + el * .26 + .05 * Math.abs(a), .05], eL: [-1, -.15, -.25], eR: [-1, -.15, .25] }, o.over || {}); }
export const run = (dist, o = {}) => gait(dist, { L: .86, st: .36, lift: .30, lean: .34, swing: .36, elbow: .8, hip: .78, bob: 2.2, neck: -.05, ...o });
export const both = (a, b, k) => lerpDeep(a, b, k);
// cape: one cloth per name, simulated from the start of its shot
const SIMS = new Map();
export function cape(name, t, jf, o = {}) { let s = SIMS.get(name); if (!s) SIMS.set(name, s = new Sim({ t0: 0, pre: o.pre ?? .8, len: o.len ?? 1.0, wTop: o.wTop ?? .26, wBot: o.wBot ?? .80, dir: o.dir ?? [0, -1, 0], belt: false, fold: o.fold ?? .55, grav: o.grav ?? .6, carry: o.carry ?? 0, aero: o.aero, floorY: o.floorY, damp: o.damp, wind: typeof o.wind === 'function' ? o.wind : () => o.wind || [0, 0, 0], anchor: u => { const J = jf(u); return { top: capeTop(J, o.top || {}), side: J.sr, c: J.chest, body: o.body ? o.body(J) : capeBody(J), pins: o.pins ? o.pins(u, J) : [] }; } })); const c = s.at(t).cloth; if (!o.hide) { drawCape(c, o); if (o.collar !== false) collar(J0(jf, t), o.hem || o.col); } return c; }
const J0 = (f, t) => f(t);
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
