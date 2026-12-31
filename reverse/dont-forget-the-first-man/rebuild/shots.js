import { clamp, mix, S, key, curve, ease, hash, inv, lerpDeep, hex, glow, puff, ball, blob, Sim, drawCape, drawBelt, hi, CX } from './engine.js';
import { solve, draw, hand, clasp, collar, capeTop, capeBody, beltLegs, pose, STAND, KNEEL, GREY, WHITE, add, sub, nrm, lerp3, len, HEAD } from './rig.js';
import { fit, toCam, project, groundAt } from './cam.js';
const PI = Math.PI, sin = Math.sin, cos = Math.cos, WX = .50;
export const H = 18, R = 9, FPS = 60, END = 2242 / 60;
export const CUTS = [0, 1.61667, 3.96667, 6.56667, 8.31667, 10.03333, 11.98333, 14.38333, 16.03333, 17.38333, 19.48333, 24.43333, 27.33333, 28.93333, 31.93333, 33.78333, END];

// ================================================================== light and colour (sampled from the reference frames)
const PIT = {
  R, H, uZen: hex(0x173f97), uMid: hex(0x3a62b4), uHor: hex(0x86a3dc), uCl: hex(0xe6dcd6), uClS: hex(0x8f9fca), uClP: [.50, .11, .13, .37], uGlowC: hex(0xf7e6c8), uGlow: [0, .5, 1, 0],
  uSun: [1, .34, .12], uWallA: [.25, .29, .40], uWallB: [.575, .65, .845], uWarm: [.62, .44, .26], uWarmK: .55, uDeep: .30, uFloorC: [.48, .51, .61], uFogC: hex(0x6f88b8), uFog: [6, .42],
  uSlabA: hex(0x9a7c72), uSlabB: hex(0xd8b4a4), uSunC: [1, .8, .5], uShadeC: hex(0x474654),
  uUp: [1.03, 1.10, 1.24], uDown: [.45, .505, .665], uKeyD: [-.3, .9, .35], uKeyC: [.05, .05, .04], uRimC: [.05, .07, .13], uRimD: [-.5, .5, .4], uInk: hex(0x0b0e18),
  vig: .36, bloom: .22, clK: .34, grad: [0, .4, .3, .85], con: 1.06, sat: 1.08, exp: 1, shadow: [4, 0, 14, 0],
};
const TOPSUN = { // looking out at the low sun
  ...PIT, uZen: hex(0x35529f), uMid: hex(0x8f86bb), uHor: hex(0xf2c3a8), uCl: hex(0xf6cfcb), uClS: hex(0xa38cb4), uClP: [.70, .10, .52, .71], clK: .30, grad: [0, .22, .20, .72], uGlowC: [1.14, 1.08, .93], uGlow: [.98, .15, .40, .05], halo: hex(0xf6c4b6), haloK: .92, haloW: .32, uSun: [1, .34, -.12], uFogC: hex(0xf5cfae), uFog: [6, .55],
  uWallA: [.27, .265, .29], uWallB: [.63, .605, .62], uDeep: .22, uWarmK: .9, uSlabA: hex(0x8d7165), uSlabB: hex(0xcfa593), uSunC: [1.15, .86, .50], uShadeC: hex(0x454452),
  uUp: [1.26, 1.10, 1.10], uDown: [.68, .60, .64], uKeyD: [.6, .7, 0], uKeyC: [.12, .08, .04], uRimC: [.75, .52, .30], uRimD: [.8, .35, -.1], uInk: hex(0x1a1116), vig: .34, bloom: .26, bth: .90,
};
const DUSK = { uGlow: [1, .21, .16, .06], uGlowC: [1.16, 1.09, .88], halo: hex(0xffbfb2), haloK: .96, haloW: .37, uZen: hex(0x2446a0), uMid: hex(0x8b83c4), uHor: hex(0xe9b9b0), grad: [0, .16, .09, .46], uCl: hex(0xffdccb), uClP: [.61, .10, .37, .20], uSunC: [1.75, 1.18, .62], uShadeC: hex(0x3d4153), uWallA: [.20, .20, .225], uWallB: [.49, .48, .505], capeL: .75, soft: .9 };
const ANTI = { // sun behind the camera: deep blue sky, warm light on the figures
  ...PIT, uZen: hex(0x16429c), uMid: hex(0x5a78bb), uHor: hex(0xf3c98a), uCl: hex(0xf6d9c4), uClS: hex(0xa79ab8), uClP: [.62, .10, .21, .66], clK: .30, grad: [0, .17, .10, .42], uGlow: [0, .5, .5, 0], uFogC: hex(0xe8c39a), uFog: [9, .45], uSun: [1, .32, .35],
  uWallA: [.24, .235, .26], uWallB: [.55, .52, .51], uDeep: .30, uWarmK: .75, uSlabA: hex(0xa3847a), uSlabB: hex(0xe0bba8), uSunC: [.5, .38, .24], uShadeC: hex(0x4a4757),
  uUp: [1.22, 1.13, 1.12], uDown: [.55, .51, .56], uKeyD: [.75, .55, .3], uKeyC: [.22, .17, .12], uRimC: [.10, .09, .09], uRimD: [.2, .8, .3], uInk: hex(0x120e12), vig: .34, bloom: .22,
};
const lit = (e, k, v = e.vig) => ({ ...e, uWallA: e.uWallA.map(x => x * k), uWallB: e.uWallB.map(x => x * k), uFloorC: e.uFloorC.map(x => x * k), vig: v });
const mixEnv = (a, b, k) => lerpDeep(a, b, clamp(k));

// ================================================================== shared acting
const P0 = [0, 0, 0];
const crowdMan = (i, t, o = {}) => { const a = hash(i, 1), b = hash(i, 2), c = hash(i, 3), w = t * (1.6 + a) + a * 9; return pose({ hip: [-.02 + .02 * sin(w * .7), .795 + .018 * sin(w) - .03 * b, 0], sp: .05 + .10 * a + .03 * sin(w * .9), bend: .06 + .12 * c, neck: -.10 + .22 * b + .05 * sin(w * .6), hL: [.08 + .10 * a + .03 * sin(w), -.52, -.05], hR: [.06 + .12 * c - .03 * sin(w), -.52, .05], fL: [-.10 + .10 * b, .056, -.09], fR: [.06 + .10 * a, .056, .09], tw: .25 * (a - .5), ...o }); };
const walkPose = (ph, k = 1, o = {}) => { const s = sin(ph), c = cos(ph), foot = q => { const x = sin(q) * .30 * k, y = .056 + Math.max(0, cos(q)) * .13 * k; return [x, y]; }; const l = foot(ph), r = foot(ph + PI); return pose({ hip: [0, .80 + .018 * cos(2 * ph) * k, 0], sp: .07 * k + .02, bend: .06, fL: [l[0], l[1], -.075], fR: [r[0], r[1], .075], hL: [-s * .24 * k + .06, -.50, -.05], hR: [s * .24 * k + .06, -.50, .05], tL: -.5 * Math.max(0, -cos(ph + .8)) * k, tR: -.5 * Math.max(0, cos(ph + .8)) * k, tw: .18 * s * k, ...o }); };
const person = (i, x, z, yaw, p, o = {}) => { const J = solve({ pos: [x, o.y ?? 0, z], yaw, s: (o.s ?? 1) * (.97 + .07 * hash(i, 8)), pose: p, tilt: o.tilt, roll: o.roll }); const g = .92 + .14 * hash(i, 5); draw(J, { lod: o.lod || 'lo', col: GREY.map(c => c * g), gy: o.gy ?? o.y ?? 0, k: o.k, shadow: o.shadow }); return J; };
const OPEN = (n = [1, 0, 0], d = [.1, 1, 0], c = .12, sp = .16) => ({ n, d, c, sp });

// ---- the first man (white, blue belt): one continuous performance for all the scenes in the pit
const WALLH = (y, z, x = WX - .045) => [x, y, z];
function firstPose(t) {
  if (t < 3.96667) { // walks to the wall, drops to his knees, pats his shoulder: "climb on me"
    const x = key(t, [[0, -1.12], [1.36, -1.10], [1.60, -.88, 'in2'], [2.08, -.13, 'lin'], [2.22, .0, 'out']]);
    if (t < 2.05) return { pos: [x, 0, 0], pose: lerpDeep(crowdMan(3, t, { neck: -.22, sp: .02, tw: 0 }), walkPose((t - 1.42) * 8.6 + .2, 1), S(1.34, 1.58, t)) };
    const k = S(2.05, 2.24, t, 'in2'), st = walkPose((2.05 - 1.42) * 8.6 + .2, 1), kn = { ...KNEEL, sp: .10 + .06 * sin(inv(2.24, 2.7, t) * PI), bend: .16, neck: -.02 };
    const p = lerpDeep(st, kn, k); p.kL = [1, -.3, -.05]; p.kR = [1, -.3, .05];
    const w = S(2.06, 2.30, t), pat = key(t, [[2.84, 0], [3.02, 1], [3.05, 1], [3.20, 2], [3.33, 1.25], [3.46, 2], [3.66, 1.75], [3.86, 2]]);
    p.eR = lerp3([.7, -.8, .4], pat > 1 ? lerp3([1, -.1, .4], [.62, -1, .12], pat - 1) : [1, -.1, .4], clamp(pat)); p.eL = [.4, -.9, -.4]; p.neck += .10 * clamp(pat); p.bend += .22 * S(2.75, 3.2, t); p.sp -= .03 * S(2.75, 3.2, t);
    return { pos: [x, 0, 0], pose: p, hLw: WALLH(1.38, -.31), hRw: null, wL: w, wall: w, pat };
  }
  if (t < 11.98333) { const b = .012 * sin(t * 9) + (t > 4.2 && t < 5.6 ? .02 * sin(t * 23) * S(4.2, 4.5, t) * (1 - S(5.2, 5.6, t)) : 0); return { pos: P0, pose: { ...KNEEL, hip: [-.02, .465 - .02 * S(5.4, 5.6, t) + b * .5, 0], sp: .20, bend: .26, neck: .16 + b, eR: [.7, -.8, .4], eL: [.4, -.9, -.4] }, hLw: WALLH(1.36, -.31), wL: 1, wall: 1, pat: 0 }; }
  if (t < 24.43333) { // left behind, waits with one hand up, loses hope, then the hand comes
    const up = { sp: .20, bend: .26, neck: .16 }, look = { sp: -.03, bend: .02, neck: -.24 };
    let a = lerpDeep(up, look, S(12.25, 12.75, t));
    const slump = key(t, [[20.0, 0], [20.62, .72, 'io'], [21.0, 1, 'out2'], [22.36, 1], [22.6, .62], [23.12, .55], [23.5, 0]]);
    a = lerpDeep(a, { sp: .02, bend: .74, neck: .86 }, slump); a.neck = mix(a.neck, .02, S(22.34, 22.58, t) * (1 - S(23.3, 23.6, t))); a.neck = mix(a.neck, -.10, S(23.3, 23.6, t));
    const sit = key(t, [[20.1, 0], [20.75, 1], [23.05, 1], [23.5, .0]]); const br = .008 * sin(t * 2.4);
    const p = { ...KNEEL, ...a, hip: [mix(-.02, -.36, sit), mix(.465, .262, sit) + br, 0], fL: [-.40, .058, -.085], fR: [-.40, .058, .085] };
    return { pos: P0, pose: p, late: true, sit, slump };
  }
  return null;
}
// solved first man, including where his hands go
function firstMan(t) {
  const f = firstPose(t), o = { pos: f.pos, yaw: 0, pose: f.pose }; let hl = 0, hr = 0; const J0 = solve(o);
  if (f.late) {
    const wallR = [WX - .10, 1.40, .10], rest = add(J0.shR, [.10, -.52, .04]);
    const A = key(t, [[12.3, [WX - .045, 1.32, .13]], [12.7, [.38, 1.20, .16]], [13.05, [.34, 1.60, .14]], [14.4, [.34, 1.61, .14]], [19.4, [.40, 1.60, .14]], [20.0, [.42, 1.58, .14]], [20.14, [.60, 1.24, .16], 'in2'], [20.30, [.55, .92, .18], 'lin'], [20.52, [.34, .22, .18], 'lin'], [20.72, [.25, .070, .17], 'out'], [23.10, [.26, .070, .17]], [23.24, [.62, .55, .16], 'in2'], [23.42, [.30, 1.42, .10], 'lin'], [23.60, [.22, 1.50, .05], 'out']]);
    const L = key(t, [[12.35, [WX - .045, 1.36, -.31]], [12.95, [.18, .52, -.17]], [20.2, [.16, .50, -.17]], [20.7, [.14, .08, -.17]], [23.2, [.14, .08, -.17]], [23.6, [.10, .44, -.18]]]);
    o.hRw = A; o.hLw = L; o.wR = o.wL = 1; o.pose = { ...f.pose, eR: key(t, [[12.3, [.5, -.8, .5]], [13, [.9, -.4, .3]], [20, [.9, -.4, .3]], [20.3, [-.4, -1, .5]], [20.7, [-1, .2, .5]], [23.1, [-1, .2, .5]], [23.4, [.5, -.8, .9]], [23.6, [.6, -.6, .9]]]), eL: [-1, .1, -.5] };
    const J = solve(o); const g = S(23.5, 23.62, t);
    const f1 = S(20.35, 20.75, t) * (1 - S(23.15, 23.3, t));
    return { J, handR: g > .9 ? 'none' : { n: lerp3([1, 0, 0], [0, -1, 0], f1), d: f1 > .5 ? [.75, -.42, .12] : t > 20 && t < 20.4 || t > 23.1 ? undefined : [.12, 1, .02], c: t > 20.05 && t < 20.4 ? .35 : t > 23.1 && t < 23.6 ? .2 : .14, sp: .14 }, handL: f1 > .5 ? { n: [0, -1, 0], d: [.8, -.35, -.2], c: .15 } : t < 12.9 ? OPEN() : null };
  }
  const st = J0;
  if (f.wall != null) {
    const A = WALLH(1.29, .13), B = add(st.head, [.20, .03, .10]), C = add(st.shR, [.150, .165, .095]); const q = f.pat; const T = q < 1 ? lerp3(A, B, q) : lerp3(B, C, q - 1); o.hRw = T; o.wR = f.wall; o.hLw = f.hLw; o.wL = f.wL; const J = solve(o);
    return { J, handR: f.wall < .5 ? null : q < .4 ? OPEN([1, 0, 0], [.10, 1, .05]) : { n: [-.5, -.7, -.3], d: nrm([-.84, -.46, .02]), c: .16, sp: .07 }, handL: f.wall < .5 ? null : OPEN([1, 0, 0], [.12, 1, -.08]) };
  }
  return { J: st };
}
const white = (F, o = {}) => draw(F.J, { col: WHITE, handR: F.handR, handL: F.handL, gy: 0, ...o });
const sims = {}; const sim = (id, mk) => sims[id] || (sims[id] = new Sim(mk()));
const beltSim = (id, t0, J, wind, beltWind) => sim(id, () => ({ t0, pre: .8, cape: false, floorY: .015, anchor: t => { const j = J(t); return { knot: j.knot, side: j.right, legs: beltLegs(j) }; }, wind, beltWind }));

// ---- the ladder of people: each one squats on the shoulders below
const SP = .98, BASE = 1.09;
const ladderPose = (i, t, amp = 1) => { const a = hash(i, 11), b = hash(i, 12), w = sin(t * (5 + 3 * a) + a * 7) * .022 * amp; return { hip: [-.15 - .05 * b + w, .43 + .06 * a + w * .6, 0], sp: .24 + .10 * a, bend: .10 + .2 * b, neck: -.05 + .25 * b + w, fL: [.0, .06, -.115], fR: [.03, .06, .115], kL: [1, .3, -.55], kR: [1, .3, .55], hL: [.42, .10 + .16 * a, -.03], hR: [.42, -.05 + .22 * b, .06], eL: [0, -1, -.7], eR: [0, -1, .7], tL: -.15, tR: -.15, tw: .2 * (a - .5) }; };
function ladder(t, n, from = 0, y0 = BASE, amp = 1, hiN = 4) { const r = []; for (let i = from; i < n; i++) { const sw = i * i * .0006 * sin(t * 2.6) + .018 * sin(t * 4 + i * .7) * amp; const J = solve({ pos: [.10 + sw * .5, y0 + i * SP, sw], yaw: 0, pose: pose(ladderPose(i, t, amp)) }); draw(J, { lod: i - from < hiN ? 'hi' : 'lo', shadow: false, col: GREY.map(c => c * (.92 + .14 * hash(i, 5))), hands: i - from < 3 ? OPEN([1, 0, 0], [.2, 1, .1], .2) : null }); r.push(J); } return r; }

// ---- the hanging chain: hand to wrist, each one holds the next
const LINK = 1.095;
function chainMan(i, t, P, Q, o = {}) { // P: his upper hand, Q: his lower hand (both world)
  const a = hash(i, 21), b = hash(i, 22), up = i % 2 ? 'L' : 'R', dn = i % 2 ? 'R' : 'L', sg = i % 2 ? -1 : 1, w = sin(t * (3.2 + a) + i) * .03; const sp = .22 + .12 * a + w, bend = -.06; const an = sp + bend / 2, dz = -.118 * sg; // shoulder that carries sits on the line
  const sh = add(P, [.02, -.545, 0]); const hip = [sh[0] - .575 * sin(an) - .02, sh[1] + .045 - .575 * cos(an), sh[2] + dz]; const px = o.legs ?? 1;
  const po = pose({ hip: P0, sp, bend, neck: .25 + .2 * b + (o.neck || 0), fL: [.12 + .20 * a * px + .12 * px, -.56 + .12 * b * px, -.07], fR: [.20 * px + .16 * b * px, -.62 + .16 * a * px, .07], kL: [1, .2, -.2], kR: [1, .2, .2], tL: -.5, tR: -.4, ['e' + up]: [-.4, 0, sg], ['e' + dn]: [-.6, 0, -sg], tw: -.35 * sg });
  return solve({ pos: hip, yaw: 0, pose: po, ['h' + up + 'w']: P, ['h' + dn + 'w']: Q, wL: 1, wR: 1 });
}
function chain(t, top, n, o = {}) { // top: hand point at the top. Returns the solved men, the last one may wear the cape
  const out = []; const sway = k => [sin(t * 2.1 + .3) * .004 * k * (o.sway ?? 1), 0, sin(t * 1.7) * .006 * k * (o.sway ?? 1)]; const from = o.from || 0;
  for (let i = from; i < n; i++) { const P = add(add(top, [0, -LINK * i, 0]), sway(i)), Q = add(add(top, [0, -LINK * (i + 1), 0]), sway(i + 1)); const last = i === n - 1, J = chainMan(i + (o.seed || 0), t, P, Q, last ? { legs: 1.1, neck: o.lastNeck || 0 } : {}); const near = o.hi ? o.hi(i, n) : n - i < 5; const g = last && o.cape ? 1 : .92 + .14 * hash(i, 5); draw(J, { lod: near ? 'hi' : 'lo', shadow: false, hands: 'none', col: GREY.map(c => c * g), k: o.k }); if (i > from || o.topClasp) near ? clasp(P, [0, 1, 0], o.view || [-.6, -.1, .8], GREY, GREY, 1, 1, 1) : hi.push(add(P, [0, -.09, 0]), .058, add(P, [0, .09, 0]), .058, GREY); out.push(J); }
  out.end = add(add(top, [0, -LINK * n, 0]), sway(n)); return out;
}
const dust = (t, t0, p, n, size, col, a, seed, life = .7, spread = .5) => { const k = (t - t0) / life; if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const h = hash(i, seed) * 2 * PI, r = (.25 + .75 * hash(i, seed + 1)) * spread * ease.out(k); puff([p[0] + cos(h) * r, p[1] + .04 + .16 * hash(i, seed + 2) * k, p[2] + sin(h) * r * .7], size * (.5 + k) * (.6 + .8 * hash(i, seed + 3)), col, a * (1 - k) ** 1.3 * Math.min(1, k * 8), hash(i, seed + 4), i, .7); } };
const motes = (t, c, box, n, col, a, seed = 0) => { for (let i = 0; i < n; i++) { const f = j => hash(i, seed + j) - .5, tw = .5 + .5 * sin(t * (1 + 2 * hash(i, 9)) + i); glow([c[0] + f(1) * box[0] + .15 * sin(t * .6 + i), c[1] + ((f(2) - t * .02 * (.5 + hash(i, 4)) + 9) % 1 - .5) * box[1], c[2] + f(3) * box[2]], .012 + .014 * hash(i, 6), col, a * tw); } };

// ---- people on the ground above
const topMan = (i, t, x, z, yaw, p, o = {}) => person(i, x, z, yaw, p, { y: H, gy: H, ...o });
const GRID = []; for (let r = 0; r < 9; r++) for (let c = 0; c < 15; c++) { const i = r * 15 + c; GRID.push([3.35 + r * .95 + .5 * (hash(i, 31) - .5), (c - 7) * (.78 + .03 * r) + .45 * (hash(i, 32) - .5) + (r % 2) * .36, i]); }
const lane = {}; const inLane = (id, x, z, i, lo, hi, far) => (lane[id + '_' + i] ??= (() => { const s = project(C[id][1][1], [x, H + .8, z]); return (s[0] > lo && s[0] < hi && x < far) || hash(i, 48) < .22; })()); // keeps a path of light open toward the sun
const cheer = (i, t) => { const a = hash(i, 41), f = 2 * PI / .7104 * (a > .5 ? 1 : 1.12), w = t * f + a * 6, j = Math.max(0, sin(w)), b = hash(i, 42); const up = .30 + .22 * j, one = b > .72; return { y: j * .20 * (.5 + a), p: pose({ hip: [-.03, .74 + .06 * j, 0], sp: .04 - .06 * j, bend: .05, neck: -.18, hL: [.02 + .1 * a, one ? -.45 : up + .12 * a, -.16 - .06 * b], hR: [.05, up + .12 * b, .15 + .08 * a], eL: [.1, one ? -.4 : .2, -1], eR: [.1, .2, 1], fL: [-.08, .056 + .05 * j, -.10], fR: [.06, .056, .10] }) }; };

// ================================================================== cameras: fitted to positions read off the reference (x, y as fractions of the picture)
const C = {};
const cams = (id, ks) => { C[id] = ks; };
const camAt = (id, t) => toCam(curve(t, C[id].map(k => [k[0], { p: k[1].p, yaw: k[1].yaw, pitch: k[1].pitch, fov: k[1].fov, roll: k[1].roll || 0 }])));
const rideAt = (id, t, y) => { const c = curve(t, C[id].map(k => [k[0], { p: [k[1].p[0], k[1].p[1] - y(k[0]), k[1].p[2]], yaw: k[1].yaw, pitch: k[1].pitch, fov: k[1].fov, roll: k[1].roll || 0 }])); return toCam({ ...c, p: [c.p[0], c.p[1] + y(t), c.p[2]] }); }; // rides with a moving height
function buildCams() {
  // 1: wide, the pit, the crowd and the wall
  const w1 = firstMan(.4).J, w1b = firstMan(1.4).J;
  const a = fit({ p: [-1.7, .9, 3.8], yaw: -80, pitch: 20, fov: 78, roll: 0 }, [[w1.head, .322, .560], [[-1.12, 0, 0], .335, .795], [[.12, 0, -.15], .60, .79]], [.02, .3, .02, .02, .03]);
  const b = fit({ ...a }, [[w1b.head, .352, .535], [[-1.10, 0, 0], .362, .805], [[.12, 0, -.15], .63, .80]], [.02, .3, .02, .02, .03]);
  cams(1, [[0, a], [1.62, b, 'lin']]);
  // 2: behind the crowd, following him to the wall
  const f = t => firstMan(t).J, A = f(1.65), B = f(2.53), D = f(3.87);
  const c0 = { p: [-2.1, 1.15, 3.2], yaw: -45, pitch: 3, fov: 50, roll: 0 };
  const a2 = fit(c0, [[A.head, .483, .433], [[A.hip[0], 0, 0], .49, .665]], [.05, .4, .05, .02, .05]), b2 = fit(c0, [[B.head, .61, .456], [B.knR, .635, .655], [B.anR, .53, .665]], [.05, .3, .05, .02, .05]), d2 = fit(c0, [[D.head, .655, .39], [D.knR, .705, .735], [D.anR, .52, .745]], [.05, .3, .05, .02, .05]);
  cams(2, [[1.61, a2], [2.0, lerpDeep(a2, b2, .45), 'in2'], [2.53, b2, 'out2'], [3.35, lerpDeep(b2, d2, .85)], [3.97, d2]]);
  // 3
  const E = f(4.13), G = f(6.4), a3 = fit(c0, [[E.head, .60, .435], [E.knR, .635, .70], [E.anR, .50, .712]], [.05, .3, .05, .02, .05]), b3 = fit(c0, [[G.knR, .565, .785], [G.anR, .45, .79], [G.waist, .50, .70], [[-.02, 2.27, 0], .53, .315]], [.05, .3, .05, .02, .05]);
  cams(3, [[3.96, a3], [4.7, a3], [5.5, b3], [6.57, { ...b3, p: add(b3.p, [-.03, 0, .06]) }]]);
  // 4: low, looking up the ladder of people
  const c4 = { p: [-1.55, .30, 1.85], yaw: -48, pitch: 34, fov: 94, roll: 0 }, w4 = f(7);
  const a4 = fit(c4, [[w4.anR, .47, .815], [w4.knR, .56, .812], [[.05, 2.1, 0], .47, .52], [[.12, 15.5, 0], .47, .165, .4]], [.05, 2, .05, .02, .02]), b4 = fit({ ...c4, p: [-1.15, .24, 1.40] }, [[w4.anR, .385, .945], [w4.knR, .57, .94], [w4.waist, .53, .785], [w4.head, .55, .635], [[.12, 15.5, 0], .47, .275, .4]], [.02, 40, .02, .01, .01]);
  cams(4, [[6.56, a4], [7.2, lerpDeep(a4, b4, .22)], [8.32, b4, 'in2']]);
  // 5: up the wall to the top
  const J5 = capeMan5(9.9).J, a5 = fit({ p: [-1.7, H - .10, 1.9], yaw: -44, pitch: -26, fov: 94, roll: 0 }, [[J5.head, .52, .385], [[WX, H, 0], null, .27], [add(J5.pos0, [0, -4 * SP, 0]), .53, .90]], [.05, .3, .05, .04, .02]);
  C[5] = { a: { ...b4 }, z: a5 };
  // 6: over the edge, looking down on the climber
  const J6 = capeMan6(10.2).J, K6 = capeMan6(11.3).J; const c6 = { p: [-1.05, H + 1.0, -.75], yaw: 35, pitch: -42, fov: 94, roll: 3 };
  const a6 = fit(c6, [[J6.head, .49, .485], [[WX, H, .06], .50, .357], [[.02, H - 2.22 - .98 + 1.15, 0], .54, .665], [[.1, H - 12, 0], .50, .80, .1], [[330, H, 230], null, .075]], [.02, .02, .02, .02, .02]), b6 = fit(c6, [[K6.head, .497, .52], [[WX, H, .06], .51, .405], [[.02, H - 2.22 - .98 + 1.15, 0], .57, .77], [[.1, H - 12, 0], .475, .93, .1], [[330, H, 230], null, .195, 1.5]], [.02, .02, .02, .02, .02]);
  cams(6, [[10.03, a6], [10.6, lerpDeep(a6, b6, .12)], [11.3, b6], [11.99, { ...b6, p: add(b6.p, [.05, -.05, 0]) }]]);
  // 7
  const w7 = f(12.1), x7 = f(14.2), c7 = { p: [-2.2, .9, 3.4], yaw: -46, pitch: 8, fov: 52, roll: 0 };
  const a7 = fit(c7, [[w7.head, .55, .53], [w7.knR, .555, .755], [w7.anR, .435, .765]], [.05, .3, .05, .02, .03]), b7 = fit(c7, [[x7.head, .456, .54], [x7.knR, .505, .85], [x7.anR, .37, .86]], [.05, .3, .05, .02, .03]);
  cams(7, [[11.98, a7], [12.3, a7], [14.39, b7]]);
  // 8: the crowd above, he walks to the edge
  const h8 = capeMan8(14.42).J, i8 = capeMan8(14.95).J, k8 = capeMan8(15.95).J, c8 = { p: [-3.4, H + 1.0, .2], yaw: -3, pitch: 5, fov: 50, roll: 0 };
  const T8 = (J, hx, hy, fy, ry, i = c8, hz = .515) => fit(i, [[J.head, hx, hy], [[J.hip[0], H, J.hip[2]], null, fy], [[WX, H, 0], null, ry, .6], [[400, H, 0], null, hz]], [.02, .02, .05, .01, .01]); // hz: the horizon, read off how the crowd shrinks
  const a8 = T8(h8, .46, .418, .68, .715), b8 = T8(i8, .525, .38, .69, .73), d8 = T8(k8, .605, .315, .735, .765); a8.roll = -4.2; b8.roll = -4.2; d8.roll = -3;
  cams(8, [[14.38, a8], [14.95, b8], [16.04, d8]]);
  // 9: what he sees down there
  C[9] = 1;
  // 10
  const a10 = T8(capeMan10(17.42).J, .59, .33, .725, .735), b10 = T8(capeMan10(18.0).J, .52, .305, .715, .73), d10 = T8(capeMan10(19.3).J, .456, .395, .63, .665, { ...c8, p: [-3.2, H + 1.0, 0] }); a10.roll = -2.2; b10.roll = -1.2; d10.roll = 0;
  cams(10, [[17.38, a10], [18.0, b10], [18.35, lerpDeep(b10, d10, .1)], [19.49, d10]]);
  // 11: slow push in, nobody left
  const p0 = f(19.5), p1 = f(21.07), p2 = f(22.27), p3 = f(22.95), p4 = f(24.1), c11 = { p: [-2.0, .9, 3.0], yaw: -45, pitch: 5, fov: 50, roll: 0 };
  const F11 = (J, a, b, x = []) => fit(c11, [[J.head, ...a], [J.waist, ...b], ...x], [.06, .3, .06, .025, .03]);
  cams(11, [[19.48, F11(p0, [.44, .47], [.45, .69], [[p0.knR, .50, .775], [p0.anR, .36, .785]])], [20.0, F11(f(20), [.45, .475], [.46, .70], [[f(20).knR, .51, .79]])], [21.07, F11(p1, [.56, .48], [.43, .715], [[p1.anR, .30, .79]])], [22.27, F11(p2, [.565, .515], [.345, .79])], [22.95, F11(p3, [.36, .513], [.29, .855])], [23.95, F11(p4, [.385, .515], [.385, .895])], [24.44, F11(p4, [.385, .52], [.38, .90])]]);
  // 12: up the chain to the top
  const j12 = man12(24.6), k12 = man12(25.35), c12 = { p: [-1.5, .30, 1.9], yaw: -48, pitch: 34, fov: 94, roll: 0 };
  const a12 = fit(c12, [[j12.J.head, .49, .61], [j12.J.knR, .56, .855], [j12.J.anR, .47, .895], [[.1, 15.5, 0], .44, .17, .4]], [.05, 2, .05, .02, .02]), b12 = fit(c12, [[k12.J.head, .49, .645], [k12.J.knR, .56, .95], [k12.J.anR, .42, .985], [[.1, 15.5, 0], .42, .20, .4]], [.05, 2, .05, .02, .02]);
  const z12 = fit({ p: [-5.7, H + 1.35, 6.0], yaw: -45, pitch: -4.6, fov: 54, roll: 0 }, [[[.52, H + .66, 0], .355, .49], [[400, H, -400], null, .425]], [9, 9, 9, .01, .01]);
  C[12] = { a: a12, b: b12, z: z12 };
  // 13: along the edge
  C[13] = { p: [-3.75, H + .66, -7.25], yaw: 53.5, pitch: -1, fov: 54, roll: 0 };
  // 14: lifted
  const j14 = man14(28.95).J, k14 = man14(29.6).J, l14 = man14(30.1).J, m14 = man14(30.72).J, n14 = man14(31.07).J, o14 = man14(31.7).J, c14 = { p: [-2.0, .9, 3.0], yaw: -46, pitch: 6, fov: 52, roll: 0 };
  const F14 = (J, a, b, i, e = []) => fit(i, [[J.head, ...a], [lerp3(J.anL, J.anR, .5), ...b], ...e], [.06, .06, .06, .04, .04]);
  const u = (J, dy, dp, fov = 52, yaw = -46) => ({ p: [-2.0, J.hip[1] + dy, 2.6], yaw, pitch: dp, fov, roll: 0 });
  cams(14, [[28.93, F14(j14, [.46, .48], [.385, .765], c14, [[j14.knR, .49, .755]])], [29.2, F14(j14, [.46, .485], [.385, .775], c14, [[j14.knR, .49, .765]])], [29.6, F14(k14, [.467, .478], [.49, .865], c14)], [30.1, F14(l14, [.46, .47], [.47, .86], { ...c14, p: [-2.1, 1.7, 3.0], pitch: -4, roll: -3 })], [30.5, { ...F14(man14(30.5).J, [.49, .50], [.50, .74], { ...u(man14(30.5).J, 1.2, -18), roll: -6 }) }], [30.8, F14(man14(30.8).J, [.50, .52], [.52, .76], u(man14(30.8).J, .1, 0))], [31.07, F14(n14, [.455, .44], [.46, .82], u(n14, -1.2, 26))], [31.35, F14(man14(31.35).J, [.45, .47], [.46, .82], u(man14(31.35).J, -1.6, 32, 60))], [31.93, F14(man14(31.9).J, [.455, .50], [.46, .86], u(man14(31.9).J, -1.7, 33, 60))]]);
  // 15: at the edge, two of them pull him out
  { const mk = (d, y) => fit({ p: [.8 + d, H + .40, .0], yaw: 180, pitch: 9, fov: 42, roll: 0 }, [[[.85, H, 0], .5, y]], [9, .4, 9, 9, .001]), A = mk(4.7, .725), B = mk(3.85, .75); cams(15, [[31.93, A], [32.42, A], [32.62, B, 'out2'], [33.12, B], [33.5, A], [33.79, { ...A, p: add(A.p, [.08, 0, 0]) }]]); }
  // 16
  const a16 = T8(man16(33.9).J, .52, .375, .785, .815, { ...c8, p: [-3.4, H + 1.15, .1] }, .505), b16 = T8(man16(35.3).J, .49, .385, .77, .825, { ...c8, p: [-3.6, H + 1.15, .1] }, .505), d16 = T8(man16(37).J, .47, .40, .765, .805, { ...c8, p: [-3.7, H + 1.15, .1] }, .505); a16.roll = 3.4; b16.roll = 2.2; d16.roll = .3;
  cams(16, [[33.78, a16], [35.3, b16], [36.3, d16], [END, { ...d16, p: add(d16.p, [-.06, 0, 0]) }]]);
}

// ================================================================== the caped climber
function capeMan5(t) { // scrambles over the last two, then stands and reaches
  const yT = H - 2.22, k = key(t, [[9.0, -1.5], [9.22, -.75, 'lin'], [9.45, -.32, 'io'], [9.66, -.05], [9.9, 0]]); const ph = t * 19, cl = 1 - S(9.3, 9.62, t), st = S(9.55, 9.9, t);
  const base = pose(ladderPose(77, t, .5)); const climb = pose({ hip: [-.24, .50, 0], sp: .30, bend: .12, neck: -.15, fL: [-.02, .06 + .34 * Math.max(0, sin(ph)), -.12], fR: [0, .06 + .34 * Math.max(0, -sin(ph)), .12], kL: [.5, .3, -1], kR: [.5, .3, 1], hL: [.30, .42 + .16 * sin(ph), -.05], hR: [.30, .40 - .18 * sin(ph), .08], eL: [-.2, -1, -.8], eR: [-.2, -1, .8] });
  const stand = pose({ hip: [-.10, .70, 0], sp: .14, bend: .06, neck: -.12, fL: [0, .06, -.115], fR: [.03, .06, .115], hL: [.36, .28, -.03], hR: [.34, .22, .12], eL: [0, -1, -.7], eR: [-.1, -.6, 1], kL: [1, .2, -.4], kR: [1, .2, .4] });
  const p = lerpDeep(lerpDeep(base, stand, st), climb, cl); const J = solve({ pos: [.10, yT + k, .0], yaw: 0, pose: p }); J.pos0 = [.10, yT, 0]; return { J, y: yT + k };
}
function capeMan6(t) {
  const yT = H - 2.22, up = key(t, [[10.03, 0], [10.55, .05], [10.78, -.10], [11.0, .60, 'out'], [11.22, .53], [11.5, .57], [11.7, .52], [11.98, .86, 'in2']]), bx = key(t, [[10.78, .10], [11.0, .27, 'out'], [11.98, .28]]); const legs = S(10.86, 11.02, t);
  const p = pose({ hip: [-.10, .72, 0], sp: .10, bend: .06, neck: -.10 + .10 * sin(t * 3), fL: [0, .06, -.115], fR: [.03, .06, .115], kL: [1, .2, -.4], kR: [1, .2, .4], eL: [-.4, -.8, -1], eR: [-.2, -.4, 1] });
  const L = key(t, [[10.03, [WX - .05, H - .74, -.30]], [11.28, [WX - .05, H - .62, -.30]], [11.50, [.57, H + .035, -.20], 'io']]), Rr = key(t, [[10.03, [WX - .05, H - .34, .06]], [10.55, [WX - .04, H - .20, .06]], [10.78, [WX - .06, H - .36, .06]], [10.98, [.57, H + .035, .06], 'out']]);
  p.fL = [mix(0, .06, legs), .06 - up * (1 - .4 * legs), -.115]; p.fR = [mix(.03, .10, legs), .06 - up * (1 - .7 * legs), .115];
  const J = solve({ pos: [bx, yT + up, 0], yaw: 0, pose: p, hLw: L, hRw: Rr }); J.pos0 = [.10, yT, 0]; return { J, L, R: Rr };
}
function capeMan8(t) { // walks to the edge, bends to look down
  const x = key(t, [[14.38, 1.95], [15.10, 1.08, 'lin'], [15.28, .93, 'out']]), z = key(t, [[14.38, -.12], [15.2, .04], [15.95, .16]]), w = 1 - S(15.0, 15.25, t), b = S(15.32, 15.85, t); const p = lerpDeep(walkPose((t - 14.38) * 8.4, w), pose({ hip: [-.20, .70, .10], sp: .40, bend: .24, side: -.24, neck: .56, nside: -.10, hL: [.10, -.46, -.24], hR: [-.02, -.50, .12], fL: [-.16, .056, -.10], fR: [.16, .056, .16], kL: [1, .1, -.6], kR: [1, .1, .7], eL: [-.4, .2, -1], tw: .35 }), b); p.neck = mix(p.neck, .32, S(14.9, 15.2, t) * (1 - b));
  return { J: solve({ pos: [x, H, z], yaw: PI + .10, pose: p }) };
}
function capeMan10(t) { // still looking down, straightens, turns his back and leaves with everyone
  const b = 1 - S(17.45, 17.85, t), turn = S(18.18, 18.52, t), go = inv(18.28, 19.48, t), x = .93 + 1.30 * go * go * .5 + 1.0 * go * .8; const wk = S(18.25, 18.5, t); let p = lerpDeep(pose({ hip: [-.02, .80, 0], sp: .06, bend: .10, neck: .26 }), pose({ hip: [-.20, .70, .10], sp: .40, bend: .24, side: -.24, neck: .56, nside: -.10, hL: [.10, -.46, -.24], hR: [-.02, -.50, .12], fL: [-.16, .056, -.10], fR: [.16, .056, .16], kL: [1, .1, -.6], kR: [1, .1, .7], eL: [-.4, .2, -1], tw: .35 }), b); p = lerpDeep(p, walkPose((t - 18.2) * 8.2, .85), wk); p.neck = mix(p.neck, .30, wk);
  return { J: solve({ pos: [x, H, key(t, [[17.38, .16], [18.2, .04], [19.48, -.16]])], yaw: PI + .10 + turn * (PI - .05), pose: p }), turn };
}
// first man hanging from the chain
const lift12 = t => key(t, [[24.43, .0], [24.9, .05], [25.5, .13]]);
function hang(t, y, k, o = {}) { // k: 0 knees on the ground, 1 hangs free. y: height of the clasp
  const cl = [.24, y, .03], w = sin(t * 3.1) * .02; const p = lerpDeep({ ...KNEEL, sp: -.02, bend: .04, neck: -.05 }, pose({ hip: [-.02, .465, 0], sp: .04 + w, bend: -.04, neck: -.02, fL: [.03 + w, -.24, -.07], fR: [.12 + w * 1.5, -.27, .07], kL: [1, .1, -.1], kR: [1, .1, .1], tL: -.9, tR: -.8 }), k);
  p.eR = [.2, -.3, 1]; p.hL = [.04, -.52, -.06]; const dy = y - 1.565; const J = solve({ pos: [0, dy * o.follow, 0], yaw: 0, pose: k < 1 ? { ...p, fL: [p.fL[0], p.fL[1] - dy * o.follow * (1 - k), p.fL[2]], fR: [p.fR[0], p.fR[1] - dy * o.follow * (1 - k), p.fR[2]] } : p, hRw: cl }); return { J, clasp: cl };
}
const man12 = t => hang(t, 1.565 + lift12(t), 0, { follow: 1 });
const lift14 = t => key(t, [[28.93, .13], [29.2, .15], [29.42, .42, 'io'], [29.62, .50, 'out2'], [29.86, .51, 'lin'], [31.56, H - 3.28, 'io'], [31.93, H - 3.05, 'out2']]);
const man14 = t => { const y = 1.565 + lift14(t); return hang(t, y, S(29.22, 29.46, t), { follow: 1 }); };
// at the edge: pulled over, climbs, stands
const T15 = [31.93, 32.2, 32.4, 32.68, 32.82, 33.05, 33.3, 33.5, 33.78];
function man15(t) {
  const y = key(t, [[31.93, -1.72], [32.2, -1.30], [32.4, -1.46], [32.68, -.70], [32.82, -.84], [33.06, -.22], [33.2, -.20], [33.36, 0], [33.5, 0]]), x = key(t, [[31.93, .24], [32.68, .36], [33.06, .62], [33.4, .90], [33.78, .95]]);
  const up = S(33.18, 33.46, t), knee = S(32.5, 32.66, t) * (1 - .7 * S(32.72, 32.8, t)) + S(32.86, 33.02, t); const kk = clamp(knee), gy = -y, el = S(32.80, 32.98, t); // el: once his shoulders are above the hands the elbows hang down
  const p = pose({ hip: [0, .80, 0], sp: mix(.16, .04, up), bend: mix(.10, .06, up), neck: mix(.05, .12, up), fL: lerp3([-.05, .02, -.08], [.04, gy * .4 + .02, -.10], kk * (1 - up)), fR: lerp3([.02, -.04, .08], [.24, gy + .06, .16], kk * (1 - up)), kL: [1, 0, -.4], kR: [1, .4, .5], eL: lerp3([0, -.3, -1], [-.55, -1, -.55], el), eR: lerp3([0, -.3, 1], [-.55, -1, .55], el), tL: mix(-.9, 0, up), tR: mix(-.9, 0, Math.max(kk, up)) }); if (up > 0) { p.fL = lerp3(p.fL, [-.04, .056 + gy, -.20], up); p.fR = lerp3(p.fR, [.04, .056 + gy, .19], up); p.hip = [0, mix(.80, .80, up), 0]; p.hL = lerp3(p.hL, [.16, -.36, -.30], up); p.hR = lerp3(p.hR, [.20, -.34, .30], up); p.eL = lerp3(p.eL, [-.5, -.2, -1], up); p.eR = lerp3(p.eR, [-.5, -.2, 1], up); }
  return { x, y, p, up, yaw: mix(0, -.70, S(33.12, 33.42, t)) };
}
// the hero on top
const man16 = t => { const sal = S(33.95, 34.1, t) * (1 - S(34.72, 34.92, t)), w = sin(t * 2.2) * .01; const st = S(35.0, 35.5, t); const p = pose({ hip: [0, .818 + w * .5, 0], sp: mix(.06, -.02, st), bend: .03, neck: mix(-.02, -.12, st), hL: [.02, -.53, mix(-.06, -.16, st)], hR: [.02, -.53, mix(.06, .16, st)], eL: [-1, 0, -.4], eR: [-.4, -.3, 1], fL: [.06 * (1 - st), .056, -.075], fR: [-.05 * (1 - st), .056, .075], tw: .05 }); const J = solve({ pos: [1.14, H, .06], yaw: mix(-.10, 0, st), pose: p }); if (sal > 0) { return { J: solve({ pos: [1.14, H, .06], yaw: mix(-.10, 0, st), pose: p, hRw: add(J.head, [.16, .02, .09]), wR: sal }), sal }; } return { J, sal }; };
const gy16 = (t, kn) => mix(key(t, [[33.78, 1.05], [34.1, .95], [34.45, .55], [34.9, .35]]), 0, kn);
const giver = t => { // the caped man takes the cape off and puts it on the first man
  const w16 = man16(t).J, z = key(t, [[33.78, -.66], [34.45, -.60], [34.75, -.40], [35.05, -.42], [35.35, -.72]]), x = key(t, [[33.78, .98], [34.5, .92], [34.8, .84], [35.1, .92], [35.4, 1.18]]), kn = S(35.26, 35.70, t);
  const st = pose({ hip: [-.04, .775, 0], sp: .10, bend: .14, neck: .12, fL: [-.06, .056, -.11], fR: [.08, .056, .11], eR: [-.2, .2, 1], eL: [-.6, -.3, -1] }), p = lerpDeep(st, KN(5, t), kn);
  const J0 = solve({ pos: [x, H, z], yaw: gy16(t, kn), pose: p }); const raise = [x - .16, H + 2.02, z - .30], nk = add(J0.chest, [-.10, .06, .02]);
  const hd = key(t, [[33.78, add(J0.shL, [.1, -.5, -.05])], [33.95, nk], [34.10, nk], [34.32, raise], [34.46, raise], [34.72, add(w16.chest, [-.12, .16, -.02]), 'io'], [34.98, add(w16.chest, [-.12, .05, .06])], [35.12, add(w16.chest, [-.14, 0, 0])], [35.35, add(J0.shL, [.1, -.5, -.05])]]);
  const wR = 1 - S(35.2, 35.4, t); return { J: solve({ pos: [x, H, z], yaw: gy16(t, kn), pose: p, hLw: hd, wL: wR }), hd, kn };
};
const KN = (i, t) => { const a = hash(i, 51), b = .006 * sin(t * 2.3 + i); return pose({ hip: [-.06, .47 + b, 0], sp: .24 + .10 * a, bend: .22, neck: .62 + .2 * a, fL: [-.46, .058, -.10], kL: [1, -.6, -.1], tL: PI, fR: [.30, .056, .12], kR: [.7, 1, .1], hL: [.10, -.44, -.03], hR: [.38, -.32, -.04], eL: [-1, 0, -.6], eR: [-.4, -.4, 1] }); };

// ================================================================== the shots
const EX = .30;
const SIT2 = () => add(groundAt(C[2][0][1], .335, .665), [.42, 0, 0]);
function pullTeam(t, tug, o = {}) { // the man at the edge holds the chain, two lines of people pull him
  const l = tug(t), D = (a) => [cos(a), sin(a)]; const eJ = solve({ pos: [.86 + .05 * l, H, 0], yaw: PI, pose: pose({ hip: [-.18 - .08 * l, .42 + .03 * l, 0], sp: .92 - .10 * l, bend: .30, neck: .35, fL: [.20, .056, -.20], fR: [.10, .056, .22], kL: [.8, .3, -1], kR: [.8, .3, 1], eL: [0, .2, -1], eR: [0, .2, 1] }), hRw: [EX, H + .19 + .05 * l, 0], hLw: [1.16 + .08 * l, H + .66, .02] }); draw(eJ, { gy: H, hands: 'none', col: GREY });
  clasp([EX, H + .13 + .05 * l, 0], [0, 1, 0], o.view || [-.5, .2, -.8], GREY, GREY);
  const line = (ang, n, seed, x0, z0) => { let prev = [1.16 + .08 * l, H + .66, .02]; for (let i = 0; i < n; i++) { const d = D(ang + (i ? 0 : 0)), lag = tug(t - .03 * i), q = .98 * (i + .55), x = x0 + d[0] * q + .10 * lag, z = z0 + d[1] * q, nx = [x0 + d[0] * (q + .49) + .11 * tug(t - .03 * (i + 1)), H + .74, z0 + d[1] * (q + .49)]; const a = hash(i, seed); const J = solve({ pos: [x, H, z], yaw: PI + ang, s: .98 + .05 * a, pose: pose({ hip: [-.14 - .10 * lag, .66 - .05 * lag + .03 * a, 0], sp: -.06 - .20 * lag + .05 * a, bend: .05, neck: .05 + .10 * a, fL: [.24, .056, -.16], fR: [-.16, .056, .16], kL: [1, .1, -.7], kR: [1, .1, .7], eL: [0, -1, -.5], eR: [0, -1, .5], tw: .35 }), hRw: prev, hLw: nx }); draw(J, { lod: i < 4 ? 'hi' : 'lo', gy: H, col: GREY.map(c => c * (.94 + .12 * a)), hands: 'none' }); const c = nx; if (i < 5) { hi.push(add(c, [-.045, .0, 0]), .056, add(c, [.045, 0, 0]), .056, GREY); hi.push(add(c, [-.02, -.05, .02]), .022, add(c, [-.02, .05, .02]), .022, GREY); hi.push(add(c, [.025, -.05, .02]), .022, add(c, [.025, .05, .02]), .022, GREY); } prev = nx; } };
  line(o.a1 ?? -.62, o.n1 ?? 11, 61, 1.16, 0); line(o.a2 ?? .16, o.n2 ?? 11, 62, 1.16, .06); if (o.a3 != null) line(o.a3, 7, 63, 1.5, .3); return eJ;
}
const beat = 60 / 84.46, tugF = t => { const x = ((t - 27.33) / .475) % 1, y = x < 0 ? x + 1 : x; return y < .35 ? ease.io(y / .35) : 1 - ease.io((y - .35) / .65); };
const SHADEF = (t0, len) => ({ shadow: [3.6, 0, 11, 0] });

const FALLER = t => { // jumps, cannot reach, falls on his back
  const y = key(t, [[0, 0], [.07, 0], [.20, .36, 'out'], [.42, .66, 'out'], [.62, .66], [.94, 0, 'in2'], [2, 0]]), x = key(t, [[0, .16], [.4, .20], [.94, .20], [1.24, .12], [9, .12]]);
  const cr = pose({ hip: [-.18, .40, 0], sp: .55, bend: .25, neck: .15, hL: [.32, -.05, 0], hR: [.36, -.08, 0], eL: [0, -1, -.5], eR: [0, -1, .5] }), air = pose({ hip: [-.10, .80, 0], sp: .04, bend: .10, neck: -.20, hL: [.34, .42, 0], hR: [.36, .34, .02], eL: [.6, -.8, -.3], eR: [.6, -.8, .3], fL: [-.04, .26, -.08], fR: [.12, .16, .08], tL: -.6, tR: -.5 }), rise = pose({ hip: [-.06, .84, 0], sp: .10, bend: .05, neck: -.18, hL: [.30, .10, 0], hR: [.34, .18, 0], fL: [-.12, .12, -.08], fR: [-.06, .02, .08], tL: -.9, tR: -.9, eL: [.3, -1, -.3], eR: [.3, -1, .3] }), land = pose({ hip: [-.26, .46, 0], sp: .35, bend: .2, neck: 0, hL: [.34, -.10, -.1], hR: [.36, -.02, .1], fL: [.02, .056, -.1], fR: [.10, .056, .1] });
  const br = .008 * sin(t * 4), sit = pose({ hip: [-.42, .115, 0], sp: -.42 + br, bend: .16, neck: -.18, hL: [-.32, -.62, -.06], hR: [-.30, -.63, .10], eL: [-1, .2, -.6], eR: [-1, .2, .6], fL: [.32, .056, -.10], fR: [.22, .056, .11], kL: [.3, 1, -.1], kR: [.3, 1, .1] });
  return { pos: [x, y, -.34], pose: key(t, [[0, cr], [.05, cr], [.17, rise, 'out'], [.34, air], [.72, air], [.92, land], [1.02, land], [1.22, sit, 'io'], [9, sit]]) };
};
export const shots = [
  { // 1
    env: () => ({ ...PIT, H: 11.2, R: 10.2, uFog: [5, .52], uDeep: .16, uWarmK: .75, uClP: [.525, .12, .30, .12], clK: .55 }), cam: t => camAt(1, t), K: t => (t < 1.1 ? 3 : 1),
    draw(t) {
      const F = firstMan(t), b = beltSim('b1', 0, q => firstMan(q).J, () => [.2, 0, .3]); white(F, { lod: 'hi' }); drawBelt(F.J, b.at(t).rb);
      const f = FALLER(t), J = solve({ ...f, yaw: 0 }); draw(J, { gy: 0, hands: t > .15 && t < .9 ? OPEN([1, 0, 0], [.35, 1, 0], .2) : null }); dust(t, .02, [.05, 0, -.16], 6, .16, [.62, .58, .56], .35, 3, .5, .3); dust(t, .95, [.15, 0, -.1], 9, .22, [.66, .60, .57], .40, 4, .75, .5); dust(t, 1.15, [-.35, 0, -.1], 9, .22, [.66, .60, .57], .45, 5, .8, .5);
      [[-1.66, .20], [-2.18, .62], [-1.98, -.55], [-2.40, -.05], [-1.72, -1.15], [-2.75, .35], [-2.35, -.95], [-2.05, -1.9], [-2.75, -1.5], [-3.1, -.6], [-1.5, -2.4], [-2.6, -2.5], [-3.4, -2.0], [-2.1, -3.2], [-3.2, -3.2], [-1.4, -3.6], [-2.8, -4.2], [-3.9, -3.0], [-1.9, -4.6], [-4.2, -4.3], [-3.3, -5.2], [-5.0, -3.4], [-2.3, -5.8], [-4.4, -5.8], [-5.6, -4.8], [-6.0, -3.2], [-5.4, -6.4]].forEach(([x, z], i) => person(i + 1, x, z, .0 + .25 * (hash(i, 3) - .5), crowdMan(i + 1, t), { lod: i < 7 ? 'hi' : 'lo' }));
      motes(t, [-1.5, 3, -2], [8, 6, 8], 40, [.8, .85, 1], .25, 1);
    }
  },
  { // 2
    env: () => ({ ...PIT, uFloorC: [.47, .49, .585] }), cam: t => camAt(2, t), K: t => (t < 2.5 ? 3 : t > 2.85 && t < 3.6 ? 2 : 1),
    draw(t) {
      const F = firstMan(t), b = beltSim('b2', 1.6, q => firstMan(q).J, () => [-.2, 0, .3]); white(F); drawBelt(F.J, b.at(t).rb); dust(t, 2.21, [0, 0, .12], 8, .20, [.60, .55, .52], .34, 7, .8, .5);
      const f = FALLER(t); draw(solve({ pos: SIT2(), yaw: -.05, pose: { ...f.pose, neck: -.05 + .1 * sin(t * 2) } }), { gy: 0 });
      const c0 = C[2][0][1], at = (x, y) => groundAt(c0, x, y); [[.235, .665], [-.02, .865], [.02, .70]].forEach(([x, y], i) => { const p = at(x, y); person(21 + i, p[0], p[2], .05, crowdMan(21 + i, t, { neck: .18 }), { lod: 'hi' }); });
    }
  },
  { // 3
    env: () => lit({ ...PIT, uFloorC: [.50, .49, .53], uWallA: [.26, .285, .355], uWallB: [.59, .635, .75] }, 1.20), cam: t => camAt(3, t), K: t => (t > 4.5 && t < 5.7 ? 3 : 1),
    draw(t) {
      const F = firstMan(t), b = beltSim('b3', 3.9, q => firstMan(q).J, () => [.1, 0, .2]); white(F); drawBelt(F.J, b.at(t).rb);
      const sh = F.J.shL, y = sh[1] + .085, L = [sh[0] + .01, y, -.13], Rr = [sh[0] + .03, y, .13], G = z => [-.52, .056, z]; const hs = [.10, 1.10, .13], hsl = [.10, 1.10, -.13], W1 = [WX - .05, 2.02, -.10], W2 = [WX - .05, 1.92, .15];
      const hip = key(t, [[3.96, [-.52, .815, 0]], [4.10, [-.52, .80, 0]], [4.30, [-.60, .64, 0]], [4.44, [-.60, .65, 0]], [4.66, [-.50, .78, 0]], [4.84, [-.38, .84, 0]], [4.95, [-.23, 1.11, 0]], [5.10, [-.15, 1.26, 0]], [5.24, [-.11, 1.43, 0]], [5.36, [-.07, 1.60, 0]], [5.47, [-.04, 1.80, 0], 'out2'], [5.62, [-.10, 1.60, 0]], [5.85, [-.15, 1.50, 0]], [6.2, [-.12, 1.53, 0]], [6.57, [-.07, 1.63, 0]]]);
      const fR = key(t, [[4.46, G(.10)], [4.66, [-.12, .64, .13]], [5.18, [-.10, .62, .13]], [5.40, Rr]]), fL = key(t, [[4.88, G(-.10)], [4.97, [-.62, .30, -.10], 'out2'], [5.08, [-.48, .66, -.12], 'lin'], [5.22, L, 'out2']]);
      const po = key(t, [[3.96, { sp: .02, bend: .06, neck: .12 }], [4.30, { sp: .30, bend: .20, neck: .30 }], [4.66, { sp: .34, bend: .12, neck: .25 }], [4.95, { sp: .26, bend: .08, neck: .15 }], [5.24, { sp: .22, bend: .08, neck: .15 }], [5.47, { sp: .34, bend: .10, neck: .30 }], [5.75, { sp: .34, bend: .16, neck: .20 }], [6.57, { sp: .24, bend: .14, neck: .10 }]]);
      const wob = .02 * sin(t * 8) * S(5.5, 5.8, t); hip[0] += wob; hip[2] += wob;
      const hR = key(t, [[4.0, add([-.52, 0, 0], [.10, .82, .18])], [4.20, hs, 'io'], [5.02, hs], [5.25, add(hs, [.02, .42, .02])], [5.5, W2], [5.7, W2], [5.95, add(W2, [0, .05, .02])], [6.25, add(W2, [0, -.02, 0])], [6.57, add(W2, [0, .06, 0])]]), hL = key(t, [[4.0, add([-.52, 0, 0], [.10, .82, -.18])], [4.20, hsl], [4.95, hsl], [5.15, [.24, 1.52, -.1]], [5.45, W1], [6.57, W1]]);
      const J = solve({ pos: P0, yaw: 0, pose: pose({ ...po, hip, kL: [1, .3, -.55], kR: [1, .3, .6], eL: [-.2, -1, -.8], eR: [-.2, -1, .8], tL: -.1, tR: -.1 }), hLw: hL, hRw: hR, fLw: fL, fRw: fR }); draw(J, { gy: 0, hands: t > 5.4 ? OPEN([1, 0, 0], [.25, 1, .1], .18) : t > 4.1 ? { n: [0, -1, 0], d: [.8, -.2, 0], c: .3 } : null }); dust(t, 5.5, [.02, 0, .1], 5, .14, [.6, .55, .5], .25, 9, .6, .35);
      const g3 = groundAt(C[3][0][1], -.045, .715); person(31, g3[0], g3[2], .05, crowdMan(31, t), { lod: 'hi' });
    }
  },
  { // 4
    env: () => ({ ...PIT, uFog: [4, .40], uDeep: .12, uFloorC: [.50, .50, .55], uClP: [.55, .10, .13, .37] }), cam: t => camAt(4, t), K: t => ([6.40, 6.93, 7.47, 8.0].some(a => t - a > -.02 && t - a < .36) ? 9 : 2), shutter: () => .6,
    draw(t) {
      const F = firstMan(t), b = beltSim('b4', 6.5, q => firstMan(q).J, () => [.6, 0, 1.4]); white(F); drawBelt(F.J, b.at(t).rb); ladder(t, 15);
      [6.40, 6.93, 7.47, 8.0].forEach((t0, i) => { const k = t - t0; if (k < -.05 || k > 1.1) return; const run = inv(0, .16, k), jump = S(.16, .30, k, 'lin'), up = Math.max(0, k - .34); const x = k < .16 ? mix(-2.25, -1.10, run) : mix(-1.10, -.16, jump), y = k < .16 ? 0 : jump < 1 ? sin(jump * PI * .5) * .62 : .62 + 1.35 * ease.in2(inv(0, .28, up)) + Math.max(0, up - .28) * 7.6; const z = mix(mix(.42, .34, run), .24, jump); const ph = k * 24;
        const rp = pose({ hip: [0, .74, 0], sp: .42, bend: .10, neck: .1, fL: [.42 * sin(ph), .10 + .22 * Math.max(0, cos(ph)), -.08], fR: [-.42 * sin(ph), .10 + .22 * Math.max(0, -cos(ph)), .08], hL: [.32 * -sin(ph) + .05, -.24, -.1], hR: [.32 * sin(ph) + .05, -.24, .1], eL: [-1, -.6, -.3], eR: [-1, -.6, .3] }), jp = pose({ hip: [-.02, .70, 0], sp: .22, bend: .1, neck: -.1, fL: [-.20, .12, -.08], fR: [.28, .34, .10], hL: [.42, .16, -.1], hR: [.42, .08, .1], eL: [0, -1, -.5], eR: [0, -1, .5] }), cp = pose({ hip: [-.10, .42, 0], sp: .20, bend: .1, neck: -.12, fL: [.10, .06 + .30 * Math.max(0, sin(ph)), -.14], fR: [.10, .06 + .30 * Math.max(0, -sin(ph)), .14], hL: [.30, .30 + .22 * sin(ph), -.08], hR: [.30, .30 - .22 * sin(ph), .08], kL: [.5, .3, -1], kR: [.5, .3, 1], eL: [0, -1, -.8], eR: [0, -1, .8] });
        const p = k < .16 ? rp : lerpDeep(lerpDeep(rp, jp, clamp(jump * 3)), cp, S(.27, .36, k)); draw(solve({ pos: [x, y, z], yaw: -.06, pose: p }), { gy: 0, shadow: k < .4 ? 1 : 0 }); });
      person(41, -3.0, .2, 0, crowdMan(41, t)); person(42, -3.6, -.9, 0, crowdMan(42, t));
    }
  },
  { // 5
    env: t => mixEnv({ ...PIT, uFog: [4, .40], uDeep: .12 }, { ...PIT, uZen: hex(0x46559a), uMid: hex(0xa58fae), uHor: hex(0xf6c184), uCl: hex(0xf3d6bf), uClS: hex(0xa695b0), uClP: [.50, .11, .43, .21], clK: .20, grad: [0, .22, .16, .6], uWallA: [.20, .22, .295], uWallB: [.46, .49, .61], uWarmK: .7, uDeep: .10, uFogC: hex(0xc9a9a8), uFog: [10, .25] }, S(8.75, 9.1, t)), K: t => (t < 9.22 ? 16 : t < 9.6 ? 5 : 2), shutter: t => mix(2.3, 1, S(9.08, 9.22, t)),
    cam(t) { const { a, z } = C[5], q = S(8.27, 8.37, t), y = z.p[1] - curve(t, [[8.30, z.p[1] - a.p[1]], [8.35, z.p[1] - a.p[1] - .6], [8.50, z.p[1] - a.p[1] - 4.0], [9.10, 4.0], [9.16, 2.0], [9.20, .80], [9.24, .22], [9.31, 0]]), set = S(8.92, 9.15, t, 'io'); return toCam({ p: [mix(a.p[0], z.p[0], q), y, mix(a.p[2], z.p[2], q)], yaw: mix(a.yaw, z.yaw, q), pitch: curve(t, [[8.30, a.pitch], [8.38, 21], [8.60, 11], [9.10, z.pitch * .72], [9.24, z.pitch]]), fov: mix(a.fov, z.fov, set), roll: mix(0, -1.5, set) + 5 * sin(inv(9.06, 9.32, t) * PI) }); },
    draw(t) { ladder(t, 15, Math.max(0, t > 8.9 ? 8 : 0), BASE, 1, 15); const m = capeMan5(t); if (t > 8.95) { draw(m.J, { shadow: false, hands: OPEN([1, 0, 0], [.2, 1, .1], .2) }); collar(m.J); const s = sim('c5', () => ({ t0: 9.0, pre: .1, belt: false, carry: q => q < 9.7 ? .75 : 0, len: .92, wBot: .62, dir: [-.9, -.3, .1], anchor: q => { const j = capeMan5(q).J; return { top: capeTop(j), side: j.sr, c: j.chest, body: capeBody(j) }; }, wind: q => q < 9.42 ? [-4.5, -1.2, 1.0] : [-1.2, -.3, 1.4] })); drawCape(s.at(t).cloth); if (t < 9.3) glow([.1, H - 1, 0], .01, [1, 1, 1], 0); } }
  },
  { // 6
    env: () => ({ ...TOPSUN, uSun: [1, .30, .62], uGlow: [1.0, .42, .50, .10], halo: hex(0xffd09a), haloK: .85, haloW: .62, uHor: hex(0xffdf9e), uMid: hex(0xe9b9a0), uZen: hex(0x9a87a8), uClP: [.52, .13, .22, .4], uWallA: [.21, .24, .335], uWallB: [.52, .575, .73], uFloorC: [.30, .34, .44], uFogC: hex(0x4d608c), uFog: [7, .55], uDeep: .42, uWarmK: .55, uUp: [1.0, .98, 1.08], uDown: [.44, .46, .60], uRimC: [.30, .22, .16], uSlabA: hex(0xb39488), uSlabB: hex(0xf0cdbd), bloom: .30, soft: 1.0, bump: .42, shadow: [3, 1, 12, 0] }), cam: t => camAt(6, t), K: t => (t > 10.7 && t < 11.6 ? 3 : 2),
    draw(t) {
      ladder(t, 15, 0, BASE, .5, 0); const m = capeMan6(t), g1 = S(10.96, 11.0, t), g2 = S(11.48, 11.52, t); const top = H + .06;
      draw(m.J, { shadow: false, handL: g2 > .5 ? { n: [-.2, -1, 0], d: [1, .12, -.05], c: .30, sp: .2 } : { n: [1, 0, 0], d: [.1, 1, -.35], c: .10, sp: .26, flip: 1 }, handR: g1 > .5 ? { n: [-.2, -1, 0], d: [1, .12, .05], c: .30, sp: .2 } : { n: [1, 0, 0], d: [.25, 1, .05], c: .08, sp: .26 } }); collar(m.J);
      const s = sim('c6', () => ({ t0: 10.03, belt: false, len: 1.0, wBot: .62, dir: [-.3, -.6, .6], grav: .30, anchor: q => { const j = capeMan6(q).J; return { top: capeTop(j), side: j.sr, c: j.chest, body: capeBody(j) }; }, wind: q => { const k = S(10.7, 11.1, q); return [-.8, mix(-.6, 1.5, k), mix(4.2, 7.5, k) * (1 - .45 * S(11.35, 11.7, q))]; } })); drawCape(s.at(t).cloth);
      for (const [t0, p] of [[10.97, [.58, H + .05, .06]], [11.49, [.58, H + .05, -.20]]]) { const k = t - t0; if (k > 0) { const a = Math.exp(-k * 1.6); glow(p, .30, [1, .66, .28], .75 * a + .14); glow(p, .11, [1, .92, .7], .9 * a + .25); if (k < .6) for (let i = 0; i < 10; i++) { const h = hash(i, 71) * 2 * PI, r = .1 + k * (.4 + .5 * hash(i, 72)); glow([p[0] - .1 * k, p[1] + sin(h) * r * .7 - k * k * .6, p[2] + cos(h) * r], .014, [1, .75, .35], 1.2 * (1 - k / .6)); } } }
      if (t > 10.98) for (let i = 0; i < 7; i++) { const k = (t - 11.0) - i * .07; if (k > 0 && k < 1) ball([.42 - .06 * i % .1, H - .05 - 4 * k * k, .06 + .16 * (hash(i, 74) - .5)], .012 + .01 * hash(i, 75), [.4, .4, .45]); }
    }
  },
  { // 7
    env: () => lit({ ...PIT, uFog: [5, .40] }, 1.16), cam: t => camAt(7, t), K: t => (t < 13.3 ? 2 : 1),
    draw(t) {
      const F = firstMan(t), b = beltSim('b7', 11.9, q => firstMan(q).J, () => [.3, 0, .7]); white(F); drawBelt(F.J, b.at(t).rb);
      const up = key(t, [[12.12, 0], [12.5, .42, 'io'], [12.75, .62, 'out2'], [13.1, 1.02], [13.5, 1.75, 'lin'], [14.0, 3.3, 'lin'], [14.4, 4.6, 'lin']]), hk = S(12.1, 12.5, t); const n = 9;
      for (let i = 0; i < n; i++) { const g = GREY.map(c => c * (.92 + .14 * hash(i, 5))); const la = ladderPose(i, t, 1); const curl = lerpDeep(pose(la), pose({ hip: [-.18, .46, 0], sp: .30, bend: .22, neck: .55, fL: [.18, -.02, -.10], fR: [.32, -.12, .10], kL: [.4, -.6, -.7], kR: [1, .1, .3], hL: [.02, .52, .0], hR: [.10, -.42, .0], eL: [-.5, 0, -1], eR: [-.6, -.2, 1], tL: -.8, tR: -.9 }), hk); const J = solve({ pos: [.10 + .02 * sin(t * 3 + i), BASE + i * mix(SP, 1.06, hk) + up, .02 * sin(t * 2.3 + i)], yaw: 0, pose: curl }); draw(J, { lod: i < 5 ? 'hi' : 'lo', shadow: false, col: g, hands: i < 3 ? { c: .5, sp: .06 } : null }); }
      dust(t, 12.15, [.1, 1.1, 0], 6, .10, [.6, .57, .55], .3, 12, .6, .25); motes(t, [-.5, 2, 0], [3, 3, 3], 14, [.8, .85, 1], .2, 2);
    }
  },
  { // 8
    env: () => ({ ...TOPSUN, uSun: [1, .30, -.22], ...DUSK, shadow: [3.4, 0, 11, 0] }), cam: t => camAt(8, t), K: () => 2,
    draw(t) {
      const calm = S(15.15, 15.55, t); for (const [x, z, i] of GRID) { if (Math.abs(z) < .55 && x < 3.2 || inLane(8, x, z, i, .27, .40, 8)) continue; const c = cheer(i, t), k = clamp(calm * 1.6 - hash(i, 44) * .6); topMan(i, t, x, z, PI + .3 * (hash(i, 3) - .5), lerpDeep(c.p, crowdMan(i, t, { neck: .18 }), k), { y: H + c.y * (1 - k), lod: x < 4.1 ? 'hi' : 'lo' }); }
      const m = capeMan8(t); draw(m.J, { gy: H }); collar(m.J); const s = sim('c8', () => ({ t0: 14.38, belt: false, len: .92, dir: [.4, -.9, -.2], anchor: q => { const j = capeMan8(q).J; return { top: capeTop(j), side: j.sr, c: j.chest, body: capeBody(j) }; }, wind: q => { const k = S(15.1, 15.5, q); return [mix(1.5, .8, k), -.3, mix(-1.8, 4.2, k)]; }, grav: .85 })); drawCape(s.at(t).cloth);
    }
  },
  { // 9
    env: t => lit({ ...PIT, H: 30, R: 9, uFogC: hex(0x5d74a4), uFog: [6, mix(.62, .0, S(16.35, 16.8, t))], uFloorC: [.47, .445, .46], uWallA: [.25, .265, .32], uWallB: [.57, .595, .68], uDeep: mix(.55, .1, S(16.4, 16.8, t)), uWarmK: .8, vig: .36, soft: 1.2, bump: .42 }, 1.14), K: t => (t > 16.29 && t < 16.85 ? 14 : 1), shutter: t => (t > 16.29 && t < 16.85 ? mix(.6, 1.5, S(16.31, 16.50, t)) : 1),
    cam(t) { const k = S(16.35, 16.815, t, 'io') ** 1.6, k2 = S(16.8, 17.38, t); const g = [.02, .75, 0]; const p0 = [.30, 31.0, .05], l0 = [-6.4, 0, -4.2]; const p1 = [-2.6, 8.0, -1.9]; const p = lerp3(p0, lerp3(p1, add(p1, [0, -.08, 0]), k2), k), l = add(p, nrm(lerp3(nrm(sub(l0, p0)), nrm(sub(g, p)), S(16.28, 16.62, t, 'io')))); return { p, l, fov: mix(74, 50, S(16.46, 16.815, t)), roll: mix(-14, -8, k) }; },
    draw(t) { const F = firstMan(t); F.J && white(F); const b = beltSim('b9', 16.0, q => firstMan(q).J, () => [.3, 0, .8]); drawBelt(F.J, b.at(t).rb); }
  },
  { // 10
    env: () => ({ ...TOPSUN, uSun: [1, .30, -.22], ...DUSK, shadow: [3.4, 0, 11, 0] }), cam: t => camAt(10, t), K: () => 2,
    draw(t) {
      for (const [x, z, i] of GRID) { if (Math.abs(z) < .55 && x < 3.2 || inLane(8, x, z, i, .27, .40, 8)) continue; const a = hash(i, 45) * .35, tr = S(18.25 + a, 18.6 + a, t), go = Math.max(0, t - 18.45 - a) * .85; const p = lerpDeep(crowdMan(i, t, { neck: .22 }), walkPose((t - 18.3) * 8 + i, .85), tr); topMan(i, t, x + go, z, PI + .3 * (hash(i, 3) - .5) + tr * PI * (hash(i, 46) > .5 ? 1 : -1), p, { lod: x < 4.1 ? 'hi' : 'lo' }); }
      const m = capeMan10(t); draw(m.J, { gy: H }); collar(m.J); const s = sim('c10', () => ({ t0: 17.38, belt: false, len: .94, dir: [.3, -.6, .6], anchor: q => { const j = capeMan10(q).J; return { top: capeTop(j), side: j.sr, c: j.chest, body: capeBody(j) }; }, wind: q => [mix(.8, -1.4, S(18.2, 18.7, q)), -.3, 4.4], grav: .85 })); drawCape(s.at(t).cloth);
    }
  },
  { // 11
    env: t => { const d = S(20.25, 21.15, t), l = S(21.35, 22.2, t), g = S(23.62, 23.85, t); const e = mixEnv({ ...PIT, uFog: [5, .30] }, { ...PIT, uFog: [5, .10], uWallA: [.140, .155, .205], uWallB: [.325, .355, .435], uFloorC: [.235, .235, .27], uUp: [.78, .82, .96], uDown: [.31, .34, .45], vig: .74 }, d); const e2 = mixEnv(e, { ...PIT, uFog: [5, 0], uWallA: [.20, .205, .235], uWallB: [.45, .455, .49], uFloorC: [.30, .295, .31], uUp: [1.04, 1.04, 1.08], uDown: [.54, .55, .62], vig: .62 }, g); return { ...lit(e2, mix(1.18, 1.42, d) * mix(1, .90, g)), spot: [.55, 2.75, 0, l * .20 + g * .06], spotC: [1, .74, .52], bloom: mix(.2, .30, g) }; }, cam: t => camAt(11, t), K: t => (t > 20.05 && t < 20.7 ? 3 : t > 23.1 && t < 23.65 ? 7 : 1), shutter: t => (t > 23.1 && t < 23.65 ? 1.3 : 1),
    draw(t) {
      const F = firstMan(t), b = beltSim('b11', 19.4, q => firstMan(q).J, () => [.1, 0, .25]); white(F); drawBelt(F.J, b.at(t).rb);
      for (let i = 0; i < 6; i++) { const t0 = 20.35 + i * .13, k = t - t0; if (k < 0) continue; const x = .42 + .16 * hash(i, 81), z = .02 + .34 * hash(i, 82), r = .012 + .013 * hash(i, 83), tf = .64, y = k < tf ? 2.0 - 4.9 * k * k : 0; const bn = k - tf, yy = k < tf ? Math.max(r, y) : r + Math.max(0, .10 * sin(clamp(bn / .22) * PI)); ball([x - clamp(bn / .4) * .07, yy, z + clamp(bn / .4) * .05], r, [.36, .36, .42]); blob(x - clamp(bn / .4) * .07, 0, z + clamp(bn / .4) * .05, .04, .03, 0, k > tf ? .6 : 0); }
      // the hand from above
      if (t > 21.3) { const y = key(t, [[21.3, 3.05], [21.95, 2.02, 'out2'], [22.3, 1.93], [23.4, 1.905], [23.62, 1.80], [24.44, 1.82]]), g = S(23.52, 23.64, t), W = [.33, y, .04], reach = sin(t * 2.1) * .015 * (1 - g), wr = [W[0] + reach, y, .04], el = [.41, y + .30, .02], sh = [.405, y + 1.0, .02], c = GREY.map(v => v * mix(.62, 1, S(23.62, 23.85, t))); const J = { wrL: wr, elL: el, s: 1, fwd: [1, 0, 0] }; hi.push(el, .058, sh, .066, c); if (g < .5) { hi.push(el, .058, wr, .050, c); hand(J, 'L', { d: [-.32, -.94, .06], n: [-.62, .1, .75], c: .22, sp: .16 }, c, 1); } else { const cl = F.J.wrR, p = add(cl, [.02, .09, .01]); hi.push(el, .058, add(p, [.01, .06, 0]), .050, c); clasp(p, nrm([.18, 1, 0]), [-.62, .05, .78], WHITE, c); }
        const gl = S(23.62, 23.8, t) * (1 - .35 * S(24.0, 24.4, t)); if (gl > 0) { const p = add(F.J.wrR, [.06, .10, -.12]); glow(p, .60, [1, .74, .46], .30 * gl); glow(p, .24, [1, .88, .66], .34 * gl); } }
      motes(t, [.0, 1.4, .3], [2.4, 2.6, 2], 16, [.9, .85, .8], .22, 3);
    }
  },
  { // 12
    env: t => mixEnv({ ...PIT, uFog: [4, .34], uDeep: .10, uWallA: [.25, .27, .34], uWallB: [.58, .615, .72], uClP: [.43, .12, .23, .57], clK: .62 }, { ...TOPSUN, uSun: [1, .30, -.56], soft: 1.0, bump: .5, uZen: hex(0x2145a0), uMid: hex(0x6f7dc0), uHor: hex(0xf6cf9c), grad: [0, .15, .07, .40], uClP: [.53, .10, .3, .62], uGlow: [1, .17, .42, .05], halo: hex(0xffd39c), haloK: .94, haloW: .33, uWallA: [.24, .235, .255], uWallB: [.60, .575, .575], uUp: [1.12, 1.0, 1.0], uDown: [.50, .45, .50], uFog: [9, .35], shadow: [4, 0, 11, 0] }, S(26.15, 26.5, t)), K: t => (t > 25.42 && t < 26.64 ? 16 : t < 25.42 ? 2 : 3), shutter: t => (t > 25.42 && t < 26.64 ? 1.7 : 1),
    cam(t) { const { a, b, z } = C[12]; if (t < 25.4) return toCam(lerpDeep(a, b, S(24.43, 25.4, t, 'in2'))); const k = S(25.36, 26.68, t, 'io'), q = S(25.4, 26.2, t), set = S(26.30, 26.72, t, 'out'); return toCam({ p: [mix(b.p[0], z.p[0], q), mix(b.p[1], z.p[1], k), mix(b.p[2], z.p[2], q)], yaw: mix(b.yaw, z.yaw, q), pitch: mix(mix(b.pitch, 28, S(25.4, 25.9, t)), z.pitch, set), fov: mix(b.fov, z.fov, set), roll: 3 * sin(inv(26.3, 26.7, t) * PI) }); },
    draw(t) {
      const m = man12(t), n = 15; const cl = m.clasp; // the chain hangs from the edge to his hand
      if (t < 26.2) { white(m, { handR: 'none' }); const s = sim('b12', () => ({ t0: 24.43, cape: false, anchor: q => { const j = man12(q).J; return { knot: j.knot, side: j.right, legs: beltLegs(j) }; }, wind: () => [.6, 0, 1.3] })); drawBelt(m.J, s.at(t).rb); }
      const T0 = [cl[0], cl[1] + LINK * n, cl[2]]; const c = chain(t, T0, n, { cape: true, hi: (i, n) => t > 25.8 ? i < 5 : n - i < 6, sway: .0, view: [-.62, -.15, .75] }); const last = c[c.length - 1]; if (t < 26.2) { clasp(cl, [0, 1, 0], [-.62, -.05, .78], WHITE, GREY); collar(last); const s = sim('c12', () => ({ t0: 24.43, belt: false, len: .90, wBot: .80, dir: [-.6, -.8, .1], grav: .85, anchor: q => { const j = chainMan(14, q, add(man12(q).clasp, [0, LINK, 0]), man12(q).clasp, { legs: 1.1 }); return { top: capeTop(j), side: j.sr, c: j.chest, body: capeBody(j) }; }, wind: () => [-3.0, -.2, 1.0] })); drawCape(s.at(t).cloth); glow(add(cl, [.05, 0, -.1]), .4, [1, .66, .3], .30 * (1 - S(24.5, 25.2, t))); }
      if (t > 25.9) pullTeam(t, tugF, { view: [-.6, .1, .8], a1: -.72, a2: .02, n1: 13, n2: 13 });
    }
  },
  { // 13
    env: () => ({ ...ANTI, soft: 1.0, bump: .45, uSun: [.75, .30, .60], uGlow: [.0, .5, .5, 0], uZen: hex(0x304e9c), uMid: hex(0x968aae), uHor: hex(0xf2cc8c), grad: [0, .15, .07, .46], uClP: [.66, .11, .35, .30], shadow: [4, 1, 12, 0], uFogC: hex(0x8a95b8), uFog: [8, .35], uWallA: [.29, .285, .31], uWallB: [.66, .63, .63], uFloorC: [.40, .42, .50] }), cam: t => { const c = C[13], k = inv(27.33, 28.93, t); return toCam({ ...c, p: add(c.p, [-.03 * k, .02 * k, -.05 * k]) }); }, K: () => 2,
    draw(t) { const l = tugF(t), rise = .16 * inv(27.33, 28.93, t) + .07 * l; pullTeam(t, tugF, { view: [-.5, .1, -.85], a1: -.62, a2: .22, n1: 10, n2: 9 }); chain(t, [EX, H + .13 + .05 * l, 0], 11, { from: 0, hi: i => i < 7, sway: .4, view: [-.5, 0, -.85] }); dust(t, 27.5, [1.3, H, .1], 6, .2, [.8, .68, .6], .3, 15, 1, .7); dust(t, 28.2, [1.6, H, .2], 6, .2, [.8, .68, .6], .3, 16, 1, .8); }
  },
  { // 14
    env: t => { const k = S(30.3, 31.3, t); return mixEnv({ ...lit(PIT, 1), uFog: [5, .25], uWallA: [.285, .295, .345], uWallB: [.66, .68, .765], uFloorC: [.56, .52, .535] }, { ...ANTI, uSun: [1, .86, -.66], uGlow: [.96, .22, 1.5, .1], halo: hex(0xf3cdbb), haloK: .9, haloW: .42, uGlowC: hex(0xfff0d0), uMid: hex(0x7a80b4), uHor: hex(0xe6bfae), uZen: hex(0x46589c), uClP: [.50, .11, .6, .2], uWallA: [.33, .295, .28], uWallB: [.80, .72, .65], uUp: [1.14, 1.04, .98], uDown: [.56, .49, .48], uFogC: hex(0xd9b79c), uFog: [6, .3], uDeep: .1, bloom: .32, vig: .36 }, k); }, cam: t => rideAt(14, t, lift14), K: t => (t > 30.3 && t < 31.34 ? 14 : t > 29.2 ? 2 : 1), shutter: t => (t > 30.3 && t < 31.34 ? 1.4 : 1),
    draw(t) {
      const m = man14(t), cl = m.clasp; white(m, { handR: 'none' }); const bs = sim('b14', () => ({ t0: 28.93, cape: false, carry: .93, anchor: q => { const j = man14(q).J; return { knot: j.knot, side: j.right, legs: beltLegs(j) }; }, wind: q => [.5, -2.5 * S(30.3, 30.7, q) * (1 - S(31.1, 31.4, q)), .9] })); drawBelt(m.J, bs.at(t).rb); clasp(cl, [0, 1, 0], [-.62, t > 31 ? -.4 : 0, .78], WHITE, GREY);
      const room = Math.max(1, Math.round((H + .15 - cl[1]) / LINK)), n = Math.min(9, room); const T0 = [cl[0], cl[1] + LINK * n, cl[2]], c = chain(t, T0, n, { cape: true, seed: 15 - n, hi: () => true, sway: 0, view: [-.62, 0, .75] }), last = c[c.length - 1]; collar(last);
      const s = sim('c14', () => ({ t0: 28.93, belt: false, len: .90, wBot: .80, dir: [-.6, -.8, .1], grav: .85, carry: .93, anchor: q => { const k = man14(q).clasp, j = chainMan(14, q, add(k, [0, LINK, 0]), k, { legs: 1.1 }); return { top: capeTop(j), side: j.sr, c: j.chest, body: capeBody(j) }; }, wind: q => { const u = S(30.35, 30.7, q) * (1 - S(31.05, 31.3, q)); return [mix(-3.0, -.8, u), mix(-.2, -5, u), 1.0]; } })); drawCape(s.at(t).cloth);
      if (t < 30.6) dust(t, 29.3, [.05, 0, .05], 8, .20, [.55, .50, .48], .45, 17, .9, .4); if (t > 31.0) { const e = [.80, H, 0]; for (const [x, z, i] of [[.98, -.06, 1], [1.22, .34, 2], [1.35, -.50, 3], [1.75, .1, 4]]) topMan(i, t, x, z, PI, pose({ hip: [-.12, .52, 0], sp: .45, bend: .15, neck: .3, fL: [.14, .056, -.18], fR: [-.10, .056, .18], hL: [.40, -.38, .05], hR: [.42, -.36, -.05], kL: [1, .2, -.7], kR: [1, .2, .7] }), { lod: 'hi' }); }
    }
  },
  { // 15
    env: () => ({ ...ANTI, soft: 1.4, bump: .42, shadow: [1.5, 0, 6, 0], uZen: hex(0x2a4a9e), uMid: hex(0x8d86ac), uHor: hex(0xf0c48a), grad: [0, .16, .07, .36], uClP: [.66, .10, .21, .66], uKeyD: [.35, .45, .82], uKeyC: [.34, .28, .22], uUp: [1.10, 1.0, .96], uDown: [.50, .455, .46], uFogC: hex(0xe8b77e), uFog: [7, .5], uWarmK: .9 }), cam: t => camAt(15, t), K: t => (t > 32.42 && t < 32.75 || t > 33.15 && t < 33.5 ? 14 : t > 32.80 && t < 33.10 ? 8 : 2),
    draw(t) {
      const m = man15(t), pos = [m.x, H + m.y, 0], g = 1 - S(33.26, 33.44, t); const w0 = solve({ pos, yaw: m.yaw, pose: m.p }); // the clasped hands
      const dy = key(t, [[31.93, .16], [32.2, .52], [32.4, .36], [32.68, .95], [32.82, .85], [33.06, 1.00], [33.3, 1.02]]), hz = key(t, [[31.93, .13], [32.4, .15], [32.68, .24]]), cL = [m.x + .12, H + dy, hz], cR = [m.x + .12, H + dy + .03, -hz - .01]; const W = solve({ pos, yaw: m.yaw, pose: m.p, hRw: cL, hLw: cR, wL: g, wR: g }); draw(W, { col: WHITE, hands: g > .5 ? 'none' : { c: .3 }, gy: H, shadow: t > 33 ? 1 : 0 });
      const bs = sim('b15', () => ({ t0: 31.93, cape: false, anchor: q => { const k = man15(q), j = solve({ pos: [k.x, H + k.y, 0], yaw: k.yaw, pose: k.p }); return { knot: j.knot, side: j.right, legs: beltLegs(j) }; }, wind: () => [-1.6, 0, -.3] })); drawBelt(W, bs.at(t).rb);
      const up = key(t, [[31.93, 0], [32.2, .42], [32.4, .16], [32.68, .85], [32.82, .70], [33.06, .78], [33.32, .85], [33.55, 1]]), helper = (side, i, h) => { const low = pose({ hip: [-.30, .42, 0], sp: .62, bend: .18, neck: .55, fL: [-.42, .058, -.12], tL: PI * .85, kL: [1, -.4, -.1], fR: [.12, .056, .14], kR: [1, .6, .2] }), mid = pose({ hip: [-.24, .60, 0], sp: .22, bend: .12, neck: .30, fL: [-.42, .058, -.12], tL: PI * .7, kL: [1, -.1, -.1], fR: [.14, .056, .14], kR: [1, .4, .2] }), hiP = pose({ hip: [-.02, .80, 0], sp: .06, bend: .08, neck: .16 }); const p = up < .8 ? lerpDeep(low, mid, up / .8) : lerpDeep(mid, hiP, S(33.2, 33.5, t)); const yaw = side > 0 ? -PI / 2 + .12 : PI / 2 - .12; const J = solve({ pos: [m.x * .15 + .84, H, side * key(t, [[31.93, .56], [32.45, .58], [32.68, .63], [33.1, .60], [33.55, .56]])], yaw, pose: p, hLw: add(h, [0, .02, 0]), hRw: add(h, [0, -.02, 0]), wL: g, wR: g }); return J; };
      const a = helper(1, 1, cL), b = helper(-1, 2, cR); draw(a, { gy: H, hands: g > .5 ? 'none' : { c: .3 } }); draw(b, { gy: H, hands: g > .5 ? 'none' : { c: .3 } }); if (g > .5) { clasp(cL, nrm([0, .55, .85]), [1, 0, 0], WHITE, GREY); clasp(cR, nrm([0, .55, -.85]), [1, 0, 0], WHITE, GREY); }
      collar(b); const s = sim('c15', () => ({ t0: 31.93, belt: false, len: .90, dir: [-.1, -.9, -.4], anchor: q => { return { top: capeTop(helperAt(q)), side: helperAt(q).sr, c: helperAt(q).chest, body: capeBody(helperAt(q)) }; }, wind: q => [-1.0, 0, -2.6 - 2.5 * S(33.3, 33.6, q)], floorY: H }));
      drawCape(s.at(t).cloth); dust(t, 32.66, [.9, H, .1], 7, .16, [.85, .72, .62], .3, 18, .8, .5); dust(t, 33.36, [1.0, H, 0], 7, .16, [.85, .72, .62], .3, 19, .8, .5);
    }
  },
  { // 16
    env: t => ({ ...TOPSUN, uSun: [1, .27, .19], uGlow: [1, .26, .42, .06], halo: hex(0xffc2ae), haloK: .96, haloW: .42, uSunC: [1.75, 1.18, .62], capeL: .75, soft: .9, uZen: hex(0x3450a0), uMid: hex(0x9286bf), uHor: hex(0xf0c4b0), grad: [0, .16, .10, .48], uCl: hex(0xffe4d2), uClP: [.50, .09, .12, .55], uGlowC: [1.16, 1.09, .86], uUp: [1.18, 1.07, 1.07], uDown: [.62, .56, .60], uWallA: [.20, .20, .225], uWallB: [.49, .48, .505], uSlabA: hex(0xa08076), uSlabB: hex(0xe2bba8), uShadeC: hex(0x3d4153), shadow: [3.4, 0, 11, 0], bloom: .28, vig: .32 }), cam: t => camAt(16, t), K: t => (t > 34.1 && t < 35.1 ? 4 : 2),
    draw(t) {
      for (const [x, z, i] of GRID) { if (Math.abs(z - .06) < .62 && x < 3.4 || inLane(16, x, z, i, .55, .71, 12)) continue; const a = hash(i, 47) * .32, k = S(35.12 + a, 35.54 + a, t); topMan(i, t, x, z, PI + .22 * (hash(i, 3) - .5) - z * .05, lerpDeep(crowdMan(i, t, { neck: .15 }), KN(i, t), k), { lod: x < 4.1 ? 'hi' : 'lo' }); }
      for (const [x, z, i] of [[1.85, .98, 301], [1.75, -1.25, 302], [2.2, 1.55, 303], [2.1, -1.9, 304]]) { const k = S(35.30 + .05 * (i - 300), 35.72 + .05 * (i - 300), t); topMan(i, t, x, z, PI - (z > 0 ? .35 : -.35), lerpDeep(crowdMan(i, t, { neck: .1 }), KN(i, t), k), { lod: 'hi' }); }
      const m = man16(t); draw(m.J, { col: WHITE, gy: H, handR: m.sal > .6 ? { n: [0, -1, 0], d: [-.35, .05, -.9], c: .1, sp: .05 } : null }); const bs = sim('b16', () => ({ t0: 33.78, cape: false, anchor: q => { const j = man16(q).J; return { knot: add(j.waist, add([j.right[0] * .09, 0, j.right[2] * .09], j.fwd, -.03)), side: j.fwd, legs: beltLegs(j) }; }, wind: () => [-.6, 0, 3.6] })); const wJ = { ...m.J, knot: add(m.J.waist, add([m.J.right[0] * .09, 0, m.J.right[2] * .09], m.J.fwd, -.03)) }; drawBelt(wJ, bs.at(t).rb);
      const gv = giver(t); draw(gv.J, { gy: H, handL: t > 34.0 && t < 35.2 ? { c: .6 } : null });
      const s = sim('c16', () => ({ t0: 33.78, pre: .9, belt: false, len: 1.20, wBot: .96, wTop: .30, fold: .60, dir: [0, -1, 0], anchor: capeHand, wind: q => { const w = S(35.56, 35.80, q); return [mix(-.8 - 1.2 * S(35.0, 35.2, q), -.6, w), mix(-.1, 3.6 + 1.3 * sin(q * 5.1), w), mix(-.3 - 2.6 * S(34.6, 34.8, q) * (1 - S(35.05, 35.35, q)) - 5.5 * S(34.60, 34.72, q) * (1 - S(34.86, 35.0, q)) + 5.2 * S(35.08, 35.24, q) * (1 - S(35.42, 35.56, q)), 12.5, w)]; }, grav: .95 })); drawCape(s.at(t).cloth); if (t > 34.98) collar(m.J); else if (t < 33.95) collar(gv.J);
      motes(t, [1.5, H + 1.2, 0], [4, 2.4, 5], 34, [1, .82, .5], .5, 5);
    }
  },
];
// cape in shot 16: from the giver's neck, through his raised hand, onto the first man's shoulders
const GB = j => [[j.head, j.head, .215], [j.chest, j.hip, .20], [j.shL, j.elL, .10], [j.elL, j.wrL, .10], [j.shR, j.elR, .10], [j.elR, j.wrR, .10], [j.hipL, j.knL, .135], [j.hipR, j.knR, .135], [j.knL, j.anL, .12], [j.knR, j.anR, .12]].filter(b => b[0] && b[1]);
function capeHand(t) { const g = giver(t), w = man16(t).J, A = capeTop(g.J), B = capeTop(w, { r: .104 }), h = g.hd; const a = S(33.9, 34.12, t), b = S(34.70, 35.0, t); const bun = A.map((_, i) => add(h, [(-.04) + .0 * i, -.02 * Math.abs(i - 4) / 4, (i - 4) * .012])); const top = A.map((p, i) => lerp3(lerp3(p, bun[i], a), B[i], b)); return { top, side: b > .5 ? w.sr : g.J.sr, c: g.J.chest, body: t > 34.75 ? [...capeBody(w), [w.head, w.head, .20], ...(t < 35.62 ? GB(g.J) : [])] : t > 34.12 ? [...capeBody(g.J).slice(0, 2), [g.J.head, g.J.head, .215], [g.J.shL, g.J.elL, .075], [g.J.elL, g.J.wrL, .065]] : capeBody(g.J).slice(0, 2) }; }
// the caped helper of shot 15, for the cloth
function helperAt(t) { const m = man15(t), g = 1 - S(33.26, 33.44, t), dy = key(t, [[31.93, .16], [32.2, .52], [32.4, .36], [32.68, .95], [32.82, .85], [33.06, 1.00], [33.3, 1.02]]), h = [m.x + .12, H + dy + .03, -key(t, [[31.93, .13], [32.4, .15], [32.68, .24]]) - .01], up = key(t, [[31.93, 0], [32.2, .42], [32.4, .16], [32.68, .85], [32.82, .70], [33.06, .78], [33.32, .85], [33.55, 1]]); const low = pose({ hip: [-.30, .42, 0], sp: .62, bend: .18, neck: .55, fL: [-.42, .058, -.12], tL: PI * .85, kL: [1, -.4, -.1], fR: [.12, .056, .14], kR: [1, .6, .2] }), mid = pose({ hip: [-.24, .60, 0], sp: .22, bend: .12, neck: .30, fL: [-.42, .058, -.12], tL: PI * .7, kL: [1, -.1, -.1], fR: [.14, .056, .14], kR: [1, .4, .2] }), hiP = pose({ hip: [-.02, .80, 0], sp: .06, bend: .08, neck: .16 }); const p = up < .8 ? lerpDeep(low, mid, up / .8) : lerpDeep(mid, hiP, S(33.2, 33.5, t)); return solve({ pos: [m.x * .15 + .84, H, -key(t, [[31.93, .56], [32.45, .58], [32.68, .63], [33.1, .60], [33.55, .56]])], yaw: PI / 2 - .12, pose: p, hLw: add(h, [0, .02, 0]), hRw: add(h, [0, -.02, 0]), wL: g, wR: g }); }
export const fits = C;
buildCams();
