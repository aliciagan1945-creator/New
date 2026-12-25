// WHO CARRIES THE WEIGHT? Split-screen director in the look of WHO GROWS THE TREE?: timeline -> state -> 3D render -> 2D effects -> post -> UI. Pure function of the frame.
import * as THREE from 'three';
import EP from './episode.js';
import { W, H, FPS, clamp, lerp, sine, easeOut, easeIn, backOut, seg, bump, rng, rgb, mix3, css, canvas, tex } from '../tree/util.js';
import { K, CW, CH, HIPX, GROUND, HEADR, POSE, breathe, skeleton, plant, stride, hands, drawYou, drawJesus } from './chars.js';
import * as WD from './world.js';
import * as ST from './street.js';

const N = Math.round(EP.duration * FPS), B = EP.beats, TAN = Math.tan(14 * Math.PI / 180), DIST = 1.75 / TAN, CAMY = 0.95;
const PT = EP.pills.map(p => p[0]);
const blend = (a, b, u) => { const o = { lean: lerp(a.lean, b.lean, u) }; for (const k of ['aF', 'aB', 'lF', 'lB']) { const p = a[k] || b[k], q = b[k] || a[k]; if (p) o[k] = [lerp(p[0], q[0], u), lerp(p[1], q[1], u)]; } if ('bob' in a || 'bob' in b) o.bob = lerp(a.bob || 0, b.bob || 0, u); return o; };

// ---------- timeline ----------
const pillIndex = t => PT.reduce((a, p, k) => t >= p ? k : a, 0);
const BUB = EP.bubbles.map((b, i) => { let end = b.end ?? b.t + 1 / 30 + b.text.length / 45 + 0.6 + 0.06 * b.text.length; const nx = EP.bubbles.slice(i + 1).find(o => o.panel === b.panel && o.t > b.t); if (nx) end = Math.min(end, nx.t - 0.2); return { ...b, end, fadeEnd: end + 5 / 30 }; });
const DIV = (() => {
  const arr = new Float32Array(N + 1); const target = t => { const on = p => BUB.some(b => b.panel === p && t >= b.t - 0.13 && t < b.end), a = on('top'), b = on('bottom'); return a && !b ? 0.536 : b && !a ? 0.463 : 0.5; };
  let cur = 0.5, from = 0.5, to = 0.5, t0 = 0, dur = 1, pre = 0.5;
  for (let f = 0; f <= N; f++) { const t = f / FPS; let v;
    if (t < 2.4) v = 0.559; else if (t < 2.8) v = lerp(0.559, 0.477, sine(seg(t, 2.4, 2.8))); else if (t < 3.1) v = lerp(0.477, 0.5, sine(seg(t, 2.8, 3.1)));
    else if (t >= B.ret) v = lerp(1, 0.5, easeOut(seg(t, B.ret, B.ret + 0.45)));
    else if (t >= B.takeover) v = lerp(0.466, 1, sine(seg(t, B.takeover, B.takeover + 0.45)));
    else if (t >= B.takeover - 0.3) v = lerp(pre, 0.466, sine(seg(t, B.takeover - 0.3, B.takeover)));
    else { const g = target(t); if (g !== to) { from = cur; to = g; t0 = t; dur = 13 / FPS; } v = lerp(from, to, sine((t - t0) / dur)); pre = v; }
    cur = v; arr[f] = v; }
  return arr;
})();
const titleE = t => sine(seg(t, 2.4, 2.8));
function layout(t) { const d = DIV[clamp(Math.round(t * FPS), 0, N)] * H; return { top: { y0: 0.11 * H * (1 - titleE(t)), y1: d }, bottom: { y0: d, y1: H }, div: d }; }


// ---------- looks: one lighting set-up per time-skip ----------
const look = (top, mid, hor, sun, cloud, hillF, hillN, light, char, o) => ({ c: { top: rgb(top), mid: rgb(mid), hor: rgb(hor), sun: rgb(sun), cloud: rgb(cloud), hillF: rgb(hillF), hillN: rgb(hillN), light: rgb(light), char: rgb(char) }, n: { cloudA: 0.5, rays: 0.5, sunR: 0.055, stars: 0, storm: 0, low: 0, shadow: 0.55, hz: 16, bloom: 0.4, wind: 1, vig: 0.4, wet: 0, S: 0.29, rain: 0, lit: 0, leaf: 0, petal: 0, bow: 0, ...o } });
const DAY1 = look('#2a6cb0', '#78bcd8', '#ffe2ae', '#ffd98f', '#fff0dc', '#a9b7d0', '#a3aec4', '#fff2dc', '#ffffff', { cloudA: 0.75, rays: 0.5 });
const LT = [DAY1,
  look('#b0602e', '#e4954d', '#ffd382', '#ffc058', '#f0a765', '#c79a80', '#b28a78', '#ffdcae', '#fff4e2', { cloudA: 0.45, rays: 0.9, sunR: 0.08, bloom: 0.5, leaf: 0.3 }),
  look('#46365a', '#94607e', '#eda27c', '#ffae6a', '#a87286', '#8f7196', '#80678a', '#dcb8b4', '#efe2dc', { cloudA: 0.75, rays: 0.5, bloom: 0.4, leaf: 0.7, lit: 0.45 }),
  look('#231c36', '#583a58', '#b8644f', '#ff8648', '#54385a', '#5c486c', '#4c3c5c', '#a98a9c', '#d8c6c8', { cloudA: 0.85, rays: 0.35, bloom: 0.42, low: 0.12, sunR: 0.07, leaf: 0.9, lit: 0.85, S: 0.31 }),
  look('#0c1220', '#1f2d44', '#43566f', '#8fa6c8', '#334358', '#2c3a52', '#26334a', '#6f80a4', '#a8b4cc', { cloudA: 0.95, rays: 0, bloom: 0.4, low: 0.22, storm: 0.22, wind: 3.2, shadow: 0.1, sunR: 0, hz: 10, wet: 1, rain: 1, leaf: 0.6, lit: 1, S: 0.32 }),
  look('#060a1c', '#131b42', '#343d70', '#000000', '#1a2146', '#222c5a', '#1c244a', '#5a6594', '#8c96bc', { cloudA: 0.75, rays: 0, bloom: 0.36, shadow: 0, sunR: 0, stars: 0, wind: 1.4, hz: 12, low: 0.1, vig: 0.55, wet: 1, rain: 0.5, leaf: 0.6, lit: 0.55, S: 0.32 })];
const CALM = look('#2a5f9e', '#86aecb', '#ffdca2', '#ffe09a', '#fff0e0', '#a2b0ce', '#97a2c0', '#ffeacb', '#fffaf2', { cloudA: 0.6, rays: 1, bloom: 0.5, wet: 0.7, bow: 1, S: 0.31, petal: 0.3 });
const LB = [DAY1,
  look('#1d6fb3', '#6db8d3', '#ffe6ad', '#ffe09a', '#fff6e4', '#a9bbd4', '#9fb0c6', '#fff4de', '#ffffff', { cloudA: 0.7, rays: 0.5 }),
  look('#3d7fb0', '#a4c8bc', '#ffe29a', '#ffe6a0', '#fff6e0', '#b6b4c0', '#a9a6b4', '#ffedc8', '#ffffff', { cloudA: 0.55, rays: 0.95, bloom: 0.46, petal: 0.25 }),
  look('#4a4c92', '#c47c9c', '#ffc08a', '#ffc27a', '#f0a0a4', '#a78bb0', '#9a80a6', '#ffdcc8', '#fff4ec', { cloudA: 0.65, rays: 0.8, bloom: 0.48, lit: 0.45, petal: 0.4, S: 0.31 }),
  look('#1a2438', '#3c5068', '#8a94a4', '#8fa6c8', '#4e5f78', '#4a5a74', '#42526a', '#a2adc2', '#d0d8e6', { cloudA: 0.95, rays: 0, bloom: 0.4, low: 0.12, storm: 0.14, wind: 2.8, shadow: 0.12, sunR: 0, hz: 11, wet: 1, rain: 0.9, lit: 0.9, S: 0.32 }),
  look('#26508f', '#b887ae', '#ffc894', '#ffd08a', '#ffc8b4', '#a596bc', '#988ab0', '#ffe2ca', '#fff6ee', { cloudA: 0.6, rays: 0.95, bloom: 0.5, wet: 0.4, lit: 0.3, petal: 0.6, S: 0.32 })];
const HEAVEN = look('#1668b8', '#4fabdc', '#ffe2a0', '#ffe9a0', '#ffffff', '#aec4de', '#a6b8d0', '#fffaea', '#ffffff', { cloudA: 0.8, rays: 1.1, bloom: 0.46, sunR: 0.06, shadow: 0.5, vig: 0.28, petal: 1, S: 0.22 });
const mixLook = (a, b, u) => ({ c: Object.fromEntries(Object.keys(a.c).map(k => [k, mix3(a.c[k], b.c[k], u)])), n: Object.fromEntries(Object.keys(a.n).map(k => [k, lerp(a.n[k], b.n[k], u)])) });
function lookAt(list, t) {
  if (t >= B.miracle) { if (list === LB || t >= B.blossom + 1) return HEAVEN; const L = mixLook(LT[5], HEAVEN, 0.16 * seg(t, B.miracle, B.blossom)); for (const k of ['petal', 'S', 'vig', 'wet']) L.n[k] = LT[5].n[k]; L.n.rain = 0.5 * (1 - seg(t, B.miracle, B.miracle + 0.25)); if (t < B.blossom) return L; const g = easeOut(seg(t, B.blossom, B.blossom + 1)), o = mixLook(HEAVEN, HEAVEN, 0); o.n.petal = g; o.n.wet = 1 - g; o.n.S = lerp(LT[5].n.S, HEAVEN.n.S, sine(seg(t, B.blossom, B.blossom + 0.9))); return o; }
  const i = pillIndex(t), u = i ? sine(seg(t, PT[i] - 0.02, PT[i] + 0.75)) : 1; if (list === LB && i === 4 && t > B.calm) return mixLook(LB[4], CALM, sine(seg(t, B.calm, B.calm + 0.9)));
  return mixLook(list === LB && i === 5 ? CALM : list[Math.max(0, i - 1)], list[i], u);
}
// time-lapse: at every skip the sun races once around the world and drags every shadow with it
const TH0 = Math.atan2(0.27 / 0.385, 0.36 / 0.49);
function sunAt(t) { const i = pillIndex(t), u = i && t < B.takeover ? seg(t, PT[i] - 0.02, PT[i] + 0.85) : 0, th = TH0 - (u > 0 && u < 1 ? Math.PI * 2 * sine(u) : 0), s = Math.sin(th), c = Math.cos(th); return { x: 0.5 + c * 0.49, y: 0.4 + s * 0.385, day: lerp(0.34, 1, sine((s + 0.12) / 0.4)), L: [c * 0.72, 0.9, -0.62] }; }

// ---------- how far each panel has climbed ----------
const run = v => { const a = new Float32Array(N * 4 + 9); for (let i = 1; i < a.length; i++) a[i] = a[i - 1] + v((i - 0.5) / 120) / 120; return t => { const k = clamp(t, 0, EP.duration) * 120, i = Math.floor(k); return lerp(a[i], a[i + 1] ?? a[i], k - i); }; };
const heave = t => 0.5 + 0.5 * Math.sin(t * 4.7);
const stageMix = (a, t, d = 0.6) => { const i = pillIndex(t); return i ? lerp(a[i - 1], a[i], sine(seg(t, PT[i], PT[i] + d))) : a[0]; };
const VT = t => lerp(stageMix([0.62, 0.5, 0.42, 0.33, 0.2, 0.2], t) * (0.35 + 1.3 * heave(t)) - (t > 16.4 ? 0.34 * bump(t, 18.0, 19.3, 0.3) : 0), -0.12 * (1 - seg(t, 24.6, 25)), sine(seg(t, 21.8, 22.25))), VB = t => t < B.miracle ? lerp(0.5, 0.62, sine(seg(t, 1.6, 2.4))) : 0;
const DT = run(VT), DB = run(VB);

// ---------- the boulders: every burden is one more rock, and none of them ever stops growing ----------
const SEC = S => Math.sqrt(1 + S * S), R0 = [0.34, 0.35, 0.34, 0.36, 0.6];
const grow = t => { const i = pillIndex(t); return (i ? lerp([1, 1.13, 1.28, 1.46, 1.64, 1.74][i - 1], [1, 1.13, 1.28, 1.46, 1.64, 1.74][i], backOut(seg(t, PT[i] + 0.03, PT[i] + 0.55), 2.2)) : 1) + 0.06 * (i < 5 ? seg(t, PT[i], PT[i + 1]) : 0); };
const radius = t => R0[0] * grow(t);
const SPIN = [VT, VB].map(V => R0.map((r, k) => run(t => V(t) / (r * grow(t)) * (k === 2 ? -0.8 : k === 4 ? 0.35 : 1))));
const JOIN = [0, PT[1] + 0.05, PT[2] + 0.03, PT[3] + 0.05, PT[5] + 0.03];
const upper = (p, q, r) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), a = p[2] + r, b = q[2] + r, x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0.0001, a * a - x * x)), u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; return [p[0] + u[0] * x - u[1] * h, p[1] + u[1] * x + u[0] * h, r]; };
function pile(id, t, S, X1) { // X1: where the first rock's centre stands. Slope coordinates: a along the street, h above it
  const c = 1 / SEC(S), s = S * c, k = grow(t), r = R0.map(q => q * k * 0.93), P = [], a1 = (X1 + s * r[0]) / c, nxt = (a, r1, r2) => a + Math.sqrt((r1 + r2) ** 2 - (r2 - r1) ** 2), hv = id ? 0.3 : 1;
  P[0] = [a1, r[0], r[0]]; P[1] = [nxt(a1, r[0], r[1]), r[1], r[1]]; P[3] = [nxt(P[1][0], r[1], r[3]), r[3], r[3]]; P[2] = upper(P[0], P[1], r[2]); P[4] = upper(P[2], P[3], r[4]);
  const out = []; for (let j = 0; j < 5; j++) { const e = t - JOIN[j]; if (e < -0.95) continue; let [a, h] = P[j], rot = SPIN[id][j](t), air = 0, tilt = 0.05 * Math.sin(t * 2.1 + j * 1.9);
    if (e < 0) { const u = -e; if (j === 1 || j === 3) { const d = u * 3.4 + u * u * 1.4; a += d; h += 0.34 * Math.abs(Math.sin(u * 7.6)) * Math.min(1, u * 3); rot += d / r[j]; } else { const fall = j === 4 ? 0.62 : 0.55; if (u > fall) continue; h += 9.5 * u * u + 3.2 * u; a += u * 0.5; rot += u * 2.2; } air = 1; }
    else { const hit = Math.exp(-e * 7) * Math.sin(Math.min(e, 0.45) * 22); if (j === 2 || j === 4) h -= 0.05 * hit; }
    const land = JOIN.reduce((q, J, m) => q + (m > j && t > J && t < J + 0.5 ? Math.exp(-(t - J) * 9) * Math.sin((t - J) * 26) * (m === 4 ? 0.05 : 0.025) : 0), 0); h += land * (j === 2 ? 1 : 0.35); rot += 0.012 * hv * Math.sin(t * 9.4 + j); tilt += 0.05 * hv * Math.sin(t * 4.7 + j * 1.3);
    out.push({ j, X: a * c - h * s, Y: a * s + h * c, r: r[j] / 0.93, rot, tilt, air, z: [-0.18, -0.26, -0.32, -0.24, -0.42][j], e }); }
  return out;
}
const rel = (s, f, q) => [f * (q[0] - HIPX) / K, (GROUND - q[1]) / K], px = (f, a, b) => [HIPX + f * a * K, GROUND - b * K];

// ---------- acting ----------
const YX = [-0.55, -0.58, -0.6, -0.66, -0.74, -0.7], JX = [-0.5, -0.5, -0.52, -0.52, -0.52, -0.52];
const STEP = run(t => stageMix([0.85, 0.85, 0.85, 0.8, 1.2, 0.5], t, 0.4)), JSTEP = run(t => VB(t) / 0.6);
function push(id, t, S) { // bent into the hill, both palms on the first rock. id 0: the one alone, 1: Jesus
  const r = radius(t), x = stageMix(id ? JX : YX, t), hv = heave(t) * (id ? 0.35 : 1), i = pillIndex(t), hit = JOIN.slice(1).reduce((a, J) => a + (t > J ? Math.exp(-(t - J) * 6) * clamp((t - J) * 9) : 0), 0) * (id ? 0.3 : 1), sink = id ? 0 : sine(seg(t, B.kneel, 24.9));
  const lean = stageMix(id ? [36, 34, 31, 28, 26, 25] : [44, 45, 48, 52, 58, 62], t, 0.4) + 10 * sink, hip = stageMix(id ? [284, 286, 288, 290, 288, 290] : [262, 256, 246, 236, 216, 204], t, 0.4) - 50 * sink; let p = { lean: lean + 5 * hv - 10 * hit + (!id && i >= 3 ? Math.sin(t * 31) * (0.5 + 0.3 * (i - 3)) : 0), aF: [70, 90], aB: [60, 80] };
  const st = id ? stride(JSTEP(t), 88, 38) : stride(STEP(t), 84, 32); st.forEach(q => { q[0] -= id ? 14 : 36 + 14 * sink; q[1] *= 1 - sink; }); p = plant(p, st[0], st[1], hip - 9 * hv - 34 * hit, S);
  const s = skeleton(p), sh = rel(s, 1, s.sh); let hy = 0, hx = 0, cx = 0.8; for (let k = 0; k < 9; k++) { const cy = S * cx + r * SEC(S); hy = clamp(sh[1] - 0.16, cy - r * 0.35, cy + r * 0.72); hx = sh[0] + Math.sqrt(Math.max(0.03, 0.34 - (sh[1] - hy) ** 2)); cx = lerp(cx, hx + Math.sqrt(Math.max(0, (r * 0.96) ** 2 - (cy - hy) ** 2)), 0.8); }
  const cy = S * cx + r * SEC(S), on = h => { const d = clamp((h - cy) / r, -0.95, 0.95); return [cx - r * 0.95 * Math.sqrt(1 - d * d), h]; }, a = on(hy), b = on(hy - Math.min(0.17, r * 0.42)); p = hands(p, px(1, a[0], a[1]), px(1, b[0], b[1]), -1, -1); return { p, x, X1: x + cx };
}
const X1END = push(0, B.collapse - 0.001, LT[5].n.S), END = { you: 0.14, jes: -1.08 };
function topRig(t, S) {
  if (t < B.collapse) return { ...push(0, t, S), face: 1, conf: 0 };
  const c0 = X1END, xc = c0.x - 0.12; let u = seg(t, B.collapse, B.collapse + 0.45), p = blend(c0.p, POSE.collapse, backOut(u, 1.1)), x = lerp(c0.x, xc, sine(u)), conf = u, face = 1; p.bob = lerp(c0.p.bob, 0, u); p.lean += Math.sin(t * 2.6) * 1.5;
  if (t >= B.miracle + 0.2) { const a = seg(t, B.miracle + 0.45, B.miracle + 1.1), v = sine(seg(t, B.blossom + 0.5, B.blossom + 0.8)); face = lerp(1, -1, sine(seg(t, 30.3, 30.62))); const st = plant({ ...POSE.stand }, [36, 0], [-34, 0], 302, S * face), up = sine(seg(t, B.miracle + 0.2, B.miracle + 0.5)); let q = blend(POSE.collapse, { ...POSE.collapse, lean: 62 }, up); q = blend(q, st, backOut(a, 1.2)); q.lean -= 10 * a * (1 - a); conf = 1 - a; x = lerp(xc, END.you, sine(a)); const bob = st.bob * a;
    const ch = v * (1 - sine(seg(t, 30.0, 30.4))), hop = Math.abs(Math.sin((t - B.blossom) * 6.2)); q = blend(q, { ...q, lean: -8, aF: [156 + Math.sin(t * 12) * 9, 172 + Math.sin(t * 12 + 0.5) * 11], aB: [142, 162] }, ch); q.bob = bob + ch * hop * 74; if (t > 30.6) { const sg = Math.sin(t * 8), lk = bump(t, 30.9, 32.2, 0.3); q = blend(q, { ...q, lean: 7, aF: [58 + 5 * sg, 126 + 8 * sg], aB: [40, 116 - 8 * sg] }, lk * 0.9); const th = sine(seg(t, 32.3, 32.8)); q = blend(q, { ...q, lean: 14, aF: [46, 118], aB: [38, 110] }, th); q.bob = bob; } p = q; }
  return { p, x, X1: c0.X1, face, conf };
}
const talkOf = (panel, who, t, a = 0.3, b = 0.45) => Math.max(0, ...BUB.filter(q => q.panel === panel && q.who === who).map(q => bump(t, q.t - a, q.fadeEnd + b, 0.32)));
const KX = -1.2;
function jesusTop(t, S, you) {
  const X0 = -1.62 - 0.16 * seg(t, 12.4, 13), talk = Math.max(talkOf('top', 'jesus', t), bump(t, 18, 25.4, 0.5)); let p = blend(POSE.jIdle, { lean: 9, aF: [76, 90], aB: [-6, 34] }, talk), x = X0 + 0.12 * talk, ph = DT(t) / 0.57 + x / 0.57, w = clamp(Math.abs(VT(t)) * 3), F = [44, 0], Bk = [-40, 0], h = 302, A = 62, conf = 0, down = 0;
  if (t >= B.walk) { const u = seg(t, B.walk, B.walk + 0.75); x = lerp(X0, KX, sine(u)); ph = x / 0.8; A = 80; w = Math.sin(Math.PI * u) ** 0.6; down = sine(seg(t, B.walk + 0.55, B.arrive)) * (1 - sine(seg(t, B.miracle + 0.35, B.miracle + 0.95))); if (t > B.miracle + 0.3) { x = lerp(KX, END.jes, sine(seg(t, B.miracle + 0.4, B.miracle + 1.1))); w = 0; } }
  p = breathe(p, t + 0.6, 0.8); const st = stride(ph, A, 40); let q = plant({ ...p }, [lerp(F[0], st[0][0], w), st[0][1] * w], [lerp(Bk[0], st[1][0], w), st[1][1] * w], h - 4 * w, S);
  if (down > 0) { const b0 = q.bob; q = blend(q, { ...POSE.kneel, lean: 24, lF: [74, -4], lB: [4, -88], aF: q.aF, aB: q.aB }, down); q.bob = b0 * (1 - down); conf = down; }
  if (t >= B.walk + 0.5 && you) { // a hand on the back, then the hand that lifts it all
    const k = sine(seg(t, B.walk + 0.6, B.arrive)) * (1 - sine(seg(t, B.miracle - 0.12, B.miracle + 0.1))), up = sine(seg(t, B.miracle - 0.12, B.miracle + 0.12)) * (1 - sine(seg(t, B.blossom + 0.25, B.blossom + 0.8)));
    if (k > 0) { const c = hands(q, px(1, you[0] - x, you[1]), px(1, you[0] - 0.14 - x, you[1] - 0.05), -1, -1); q = blend(q, { ...c }, k); }
    if (up > 0) q = blend(q, { ...q, lean: q.lean * 0.25 - 4, aF: [138, 156], aB: [-20, -2] }, up); }
  if (t > B.blossom + 0.6) { const o = sine(seg(t, 30.4, 30.9)), b = q.bob; q = blend(q, { ...POSE.jOffer, lF: q.lF, lB: q.lB }, 0.35 * o + 0.65 * talkOf('top', 'jesus', t)); q.bob = b; }
  return { p: q, x, face: 1, conf, sway: Math.max(talk * 0.2, 0.1) + 0.4 * bump(t, 16.4, 21.9, 0.5) * (1 + 0.4 * Math.sin(t * 6)), nod: 5 * talkOf('top', 'jesus', t) * Math.sin(t * 5) + 8 * down };
}
function bottomRig(t, S) {
  const g = push(1, t, S), i = pillIndex(t), v = clamp(VB(t) * 2), talk = talkOf('bottom', 'jesus', t, 0.2, 0.2); let p = g.p, X1 = g.X1;
  if (t > B.calm - 0.3 && t < B.calm + 1.4) { const k = bump(t, B.calm - 0.25, B.calm + 1.2, 0.3); p = blend(p, { ...p, lean: p.lean - 10, aB: [146, 166] }, k); } // one hand still on the rock, one raised: the storm stops
  // YOU: walking free behind Him
  let yx = stageMix([-1.42, -1.5, -1.52, -1.54, -1.5, -1.54], t), y = { lean: 2, aF: [14, 26], aB: [-14, 2] }, bob = 0; const st = stride(JSTEP(t) + 0.3, 90, 46), sw = Math.sin((JSTEP(t) + 0.3) * 6.283), yt = talkOf('bottom', 'you', t, 0.2, 0.2); y.aF = [14 - 30 * sw, 34 - 26 * sw]; y.aB = [-10 + 30 * sw, 16 + 26 * sw];
  if (i === 0) { const c = bump(t, 1.75, 3.6, 0.35), h = 1 - sine(seg(t, 1.3, 1.9)); y = blend(y, { lean: 16, aF: [48, 70], aB: [40, 60] }, h); y = blend(y, { lean: -3, aF: [84, 104], aB: [-14, 6] }, c); }
  if (i === 1) { const c = bump(t, 5.4, 8.2, 0.35), q = Math.sin(t * 7); y = blend(y, { lean: -6, aF: [118 + 14 * q, 150 + 16 * q], aB: [104, 140 - 16 * q] }, c * 0.9); bob = Math.abs(q) * 24 * c; }
  if (i === 2) { const c = bump(t, 8.3, 9.4, 0.2), q = Math.sin(t * 9); y = blend(y, { lean: -12, aF: [112, 140 + 6 * Math.sin(t * 16)], aB: [100, 128] }, c); y = blend(y, { lean: -5, aF: [146 + 9 * q, 164 + 9 * q], aB: [-16, 4] }, yt); bob = Math.abs(Math.sin(t * 5.5)) * 26 * yt; }
  if (i === 3) { const c = bump(t, 13.0, 16.2, 0.45), d = Math.sin(t * 2.4); y = blend(y, { lean: -9 + 3 * d, aF: [132, 236], aB: [120, 226] }, c); } // hands behind the head, strolling
  if (i === 4) { const a = bump(t, 16.6, 20.2, 0.35), c = bump(t, 20.35, 21.7, 0.3); y = blend(y, { lean: 16 + Math.sin(t * 30) * 0.8, aF: [118, 186], aB: [106, 178] }, a * (1 - 0.9 * yt)); y = blend(y, { lean: 6, aF: [82 + 6 * Math.sin(t * 13), 98], aB: [72, 90 + 6 * Math.sin(t * 13)] }, a * yt); y = blend(y, { lean: -12, aF: [60, 82], aB: [-40, -58] }, c); }
  if (i === 5) { const c = bump(t, 22.2, 24.2, 0.3), d = Math.sin(t * 9), h = sine(seg(t, 24.4, 24.9)); y = blend(y, { lean: -9, aF: [152 + 10 * d, 168 + 12 * d], aB: [138, 158 - 10 * d] }, c); bob = Math.abs(Math.sin(t * 6.2)) * 80 * c; yx += 0.2 * h; y = blend(y, { lean: 6, aF: [84, 92], aB: [-14, 8] }, h); }
  y = plant(y, [st[0][0], st[0][1]], [st[1][0], st[1][1]], 301, S); y.bob += bob;
  return { jes: { p, x: g.x, face: 1, sway: 0.25 * v + 0.12 * Math.sin(t * 1.4) + 0.4 * bump(t, 16.4, 20.6, 0.5), nod: 6 * talk * Math.sin(t * 5.5) }, you: { p: y, x: yx, face: 1, hat: true, wind: 0.3 + 0.7 * bump(t, 16.4, 20.6, 0.4), moving: 0.4 }, X1 };
}
function stateFor(id, t) {
  const heaven = t >= B.blossom || (id === 'bottom' && t >= B.miracle), L = lookAt(id === 'top' ? LT : LB, t), S = L.n.S, sun = heaven ? { x: 0.6, y: 0.4 + lerp(0.12, 0.3, sine(seg(t, B.blossom, B.blossom + 1.4))), day: 1, L: [0.28, 0.9, -0.62] } : sunAt(t);
  if (id === 'top' || heaven) {
    const g = topRig(t, S), s = skeleton(g.p), k = 0.52, m = rel(s, g.face, [lerp(s.hip[0], s.sh[0], k), lerp(s.hip[1], s.sh[1], k)]), jes = jesusTop(t, S, [g.x + m[0], m[1] + 0.1 + S * (g.x + m[0] - KX) * 0]), storm = bump(t, 16.4, 25.9, 0.5), you = { p: breathe(g.p, t * 1.3, t < 21.8 ? 0.2 : 0.6), x: g.x, face: g.face, conf: g.conf || 0, hat: true, wind: storm * 0.9 + 0.16, moving: t < 21.8 ? 0.5 : 0 };
    let rocks = heaven ? [] : pile(0, t, S, g.X1); const lift = t >= B.miracle ? t - B.miracle : -1; if (lift >= 0) rocks = rocks.map(q => ({ ...q, X: q.X + 0.1 * lift * (q.X - 0.6), Y: q.Y + (0.35 + 0.12 * q.j) * easeIn(clamp(lift / 0.75)) * 1.6 + 0.02 * Math.sin(t * 9 + q.j), rot: q.rot + 0.3 * lift * (q.j % 2 ? 1 : -1), lift }));
    return { L, S, sun, you, jes, rocks, scroll: DT(t), heaven, glow: heaven ? 1.2 * Math.exp(-(t - B.blossom) * 2.2) : 0.45 * seg(t, B.arrive - 0.3, B.miracle) };
  }
  const g = bottomRig(t, S); return { L, S, sun, ...g, rocks: pile(1, t, S, g.X1), scroll: DB(t), heaven: false, glow: 0 };
}

// ---------- build one street per panel ----------
const HW = 2.45, SLOTS = 10, LOOP = HW * SLOTS, art = {}; // one set of paintings shared by both panels
const A = (k, fn) => art[k] || (art[k] = fn());
function buildWorld(id) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.1, 400), w = { id, scene, cam }, top = id === 'top';
  w.rt = new THREE.WebGLRenderTarget(1024, 1024, { depthBuffer: false }); w.sky = WD.makeSky(); w.ground = ST.makeStreet(w.rt.texture); w.veil = WD.makeVeil(); w.stones = [3, 7, 19, 11, 23].map((s, k) => WD.makeStone(s, [14, 13, 12, 13, 11][k])); w.stones.forEach((s, k) => WD.carve(s, [[EP.words[k], 0, 0.02, [1.18, 1.05, 1.42, 1.2, 1.4][k], 0, 1]]));
  scene.add(w.sky, w.ground, w.veil, ...w.stones.map(s => s.m)); w.props = []; w.far = [];
  const far = (tx, ww, hh, y, z, order, tint, hz, par, vis) => { const m = WD.cutout(ww, hh, tx, { order }); m.matrixAutoUpdate = false; scene.add(m); w.far.push({ m, y, z, hh, tint, hz, par, vis }); };
  const sky = A('sky', () => ST.skyline(4)); far(A('bay', ST.bay), 120, 37.5, -20, -90, -71, 'hillF', 0.22, 0.3); far(A('bow', ST.rainbow), 62, 33, -4, -80, -70, null, 0, 0.1, 'bow'); far(sky[0], 74, 27.5, -14, -50, -69, 'hillN', 0.16, 0.9); far(sky[1], 74, 27.5, -14, -49.9, -68, null, 0, 0.9, 'lit');
  const put = (tx, ww, hh, X, z, o = {}) => { const m = WD.cutout(ww, hh, tx, { order: o.order ?? (z > 0.5 ? 28 : -8 + z), shadow: o.lit || z < -4 ? 0 : 1 }); m.matrixAutoUpdate = false; scene.add(m); w.props.push({ m, X, z, hh, y: o.y ?? -0.03, k: o.k ?? 1, loop: o.loop || LOOP, on: o.on || (() => 1), wob: o.wob || 0, lit: o.lit || 0, hz: o.hz || 0 }); };
  const gap = [2, 6]; for (let i = 0; i < SLOTS; i++) { if (gap.includes(i)) continue; const h = A('h' + i, () => ST.house([0, 1, 2, 3, 4, 5, 6, 7, 10, 13][i])), H1 = 3.35 + 0.25 * Math.sin(i * 2.3), hh = H1 * 960 / 770, y = -H1 * 190 / 770; put(h[0], HW * 0.985, hh, i * HW, -4.15, { y, hz: 0.2 }); put(h[1], HW * 0.985, hh, i * HW, -4.14, { y, lit: 1 }); }
  const lp = A('lamp', ST.lamp), LL = ST.LAMP * 4; for (let i = 0; i < 4; i++) { put(lp[0], 0.7, 2.52, 1.9 + i * ST.LAMP, -2.6, { loop: LL }); put(lp[1], 1.9, 6.84, 1.9 + i * ST.LAMP, -2.59, { loop: LL, lit: 2, y: -3.69 }); }
  const green = A('green', () => ST.planter(WD.roundTree(1))), bare = A('bare', () => ST.planter(WD.deadTree(4))), pink = A('pink', () => ST.planter(ST.blossom(6))), hv = t => t >= B.blossom || (!top && t >= B.miracle) ? 1 : 0;
  [4.4, 9.9, 15.1, 20.6].forEach((X, k) => { const h = [2.1, 1.9, 2.2, 2.0][k], q = h * 420 / 620, o = { wob: 1 }; if (top) { put(green, q, h, X, -2.95, { ...o, on: t => hv(t) ? 0 : 1 - seg(t, PT[1], PT[1] + 0.5) }); put(bare, q, h, X, -2.95, { ...o, on: t => hv(t) ? 0 : seg(t, PT[1] - 0.05, PT[1] + 0.4) }); put(pink, q, h, X, -2.95, { ...o, on: hv }); } else { put(green, q, h, X, -2.95, { ...o, on: t => 1 - seg(t, PT[2], PT[2] + 0.5) }); put(pink, q, h, X, -2.95, { ...o, on: t => seg(t, PT[2] - 0.05, PT[2] + 0.4) }); } });
  const cars = [['#e4574b', '#a02d34'], ['#58b0b8', '#2b6f80'], ['#f3cf6c', '#c08c34']]; [6.9, 13.2, 23].forEach((X, k) => put(A('car' + k, () => ST.car(cars[k])), 1.95, 0.82, X, -1.85, { k: 0 }));
  put(A('hyd', ST.hydrant), 0.36, 0.58, 3.2, -2.35); put(A('hyd', ST.hydrant), 0.36, 0.58, 17.4, -2.35); put(A('mail', ST.mailbox), 0.55, 0.8, 11.6, -2.5); put(A('grade', ST.grade), 0.78, 1.68, 18.6, -2.45);
  w.jes = WD.charPlane(18); w.you = WD.charPlane(20); for (const c of [w.jes, w.you]) { c.g.matrixAutoUpdate = false; scene.add(c.g); }
  w.casters = []; scene.traverse(o => { if (o.userData.shadow) { o.layers.enable(1); w.casters.push(o); } }); return w;
}
const shadowCam = new THREE.Camera(); shadowCam.layers.set(1);
const set = (u, k, c) => u[k].value.set(...c);

function camFor(id, t, st) {
  const F = [1.04, 1.1, 1.2, 1.4, 1.52, 1.64], XX = [-0.18, 0.02, 0.1, 0.46, 0.52, 0.52]; let f = stageMix(F, t, 0.8), x = 0.03 * Math.sin(t * 0.55) + stageMix(XX, t, 0.8), q = 0.22;
  if (id === 'top') { const u = sine(seg(t, B.takeover, B.takeover + 0.5)); f = lerp(f - 0.1 * sine(seg(t, 23, 25)), 2.62, u); q = lerp(q, 0.25, u); x = lerp(x, 0.58, u); const z = sine(seg(t, 26.7, B.miracle)); if (t >= B.takeover) { f -= 0.1 * z; } }
  if (t >= B.miracle && !(id === 'top' && t < B.blossom)) { const m = Math.max(0, t - B.blossom), r = easeOut(seg(t, B.ret, B.ret + 0.45)); f = lerp(2.52, 1.8, easeOut(m / 0.9)) - 0.05 * Math.max(0, m - 0.8); q = lerp(0.25, 0.24, easeOut(m / 0.8)); const f2 = 1.18 - 0.05 * sine(seg(t, B.ret + 0.3, 33.4)); f = lerp(f, f2, r); q = lerp(q, 0.17, r); x = lerp(lerp(0.58, -0.3, sine(m / 0.9)), -0.3, r); if (id === 'bottom') { f = f2; q = 0.17; x = -0.3; } }
  let amp = 0; const hit = (t0, a, d) => { if (t >= t0 && t < t0 + d) amp += a * (1 - (t - t0) / d); };
  if (t < B.takeover) JOIN.slice(1).forEach((p, i) => hit(p, (id === 'top' ? 1 : 0.7) * [0.02, 0.035, 0.025, 0.085][i], i === 3 ? 0.6 : 0.4)); if (id === 'top') { hit(B.collapse + 0.25, 0.04, 0.4); hit(B.miracle, 0.06, 0.5); amp += 0.007 * bump(t, 16.4, 21.8, 0.5); } if (t >= B.miracle) { hit(B.blossom, 0.07, 0.7); hit(B.fruit, 0.02, 0.3); } if (t >= B.drums && t < 7) f *= 1 - 0.06 * Math.exp(-(t - B.drums) * 4.5);
  return { f, q, x: x + amp * Math.sin(t * 71), dy: amp * Math.cos(t * 83) };
}
function project(w, x, y, z) { const c = w.pc, s = c.ph / 2 / (TAN * (c.z - z)); return [W / 2 + (x - c.x) * s, c.y0 + c.ph / 2 - (y + c.S * x - c.y) * s + c.shift * c.ph / 2, s]; }


// mid-turn the body passes through a pose that is its own mirror image, so the flip never shows
const front = p => { const m = i => (Math.abs(p.aF[i]) + Math.abs(p.aB[i])) / 2, l = i => (p.lF[i] - p.lB[i]) / 2, o = { ...p, lean: 0, aF: [m(0), m(1)], aB: [-m(0), -m(1)] }; if (p.lF && p.lB) { o.lF = [l(0), l(1)]; o.lB = [-l(0), -l(1)]; } return o; };
function updateWorld(w, t, st, rect) {
  const ph = rect.y1 - rect.y0, { c, n } = st.L, S = st.S, sun = st.sun, day = sun.day, cm = camFor(w.id, t, st), D = DIST * cm.f, yc = 1.75 * cm.f * (1 - 2 * cm.q) + cm.dy, shift = (yc - CAMY) / (TAN * D);
  w.pc = { ph, y0: rect.y0, x: cm.x, y: CAMY, z: D, shift, f: cm.f, S };
  w.cam.aspect = W / ph; w.cam.position.set(cm.x, CAMY, D); w.cam.updateProjectionMatrix(); const P = w.cam.projectionMatrix; P.elements[9] = shift; P.multiply(new THREE.Matrix4().set(1, 0, 0, 0, S, 1, 0, S * cm.x, 0, 0, 1, 0, 0, 0, 0, 1)); w.cam.projectionMatrixInverse.copy(P).invert();
  const night = rgb('#0a1030'), Q = k => mix3(night, c[k], day), bolt = w.id === 'top' ? [16.62, 18.35, 20.7].reduce((a, b) => a + (t >= b && t < b + 0.5 ? Math.exp(-(t - b) * 9) * (0.6 + 0.4 * Math.cos((t - b) * 50)) : 0), 0) : 0; w.bolt = bolt; const light = mix3(rgb('#3a4470'), c.light, day).map(v => v + bolt * 0.55), chr = mix3(rgb('#6a76a8'), c.char, day).map(v => Math.min(1, v + bolt * 0.3)), haze = Q('hor').map(v => v + bolt * 0.35), hor = 0.5 - shift / 2;
  const su = w.sky.material.uniforms; for (const [k, v] of [['cTop', 'top'], ['cMid', 'mid'], ['cHor', 'hor'], ['cSun', 'sun'], ['cCloud', 'cloud']]) set(su, k, Q(v).map(a => a + bolt * 0.35)); if (n.sunR < 0.01) set(su, 'cSun', [0, 0, 0]);
  su.uHor.value = hor; su.uAsp.value = W / ph; su.uT.value = t; su.uCloud.value = n.cloudA; su.uRays.value = n.rays * day; su.uSunR.value = n.sunR; su.uStars.value = Math.max(n.stars, (1 - day) * 0.9); su.uSun.value.set(sun.x, hor + (sun.y - 0.4)); su.uScale.value = ph > 1200 ? lerp(1, 1.5, seg(ph, 1200, 1920)) : 1; w.sunPx = [sun.x * W, rect.y1 - (hor + sun.y - 0.4) * ph];
  const Ls = sun.L, gu = w.ground.material.uniforms, dark = clamp(n.lit + (1 - day) * 0.8); set(gu, 'cHaze', haze); set(gu, 'cLight', light); set(gu, 'cSky', Q('mid').map(a => a + bolt * 0.5)); gu.uWet.value = n.wet; gu.uShadow.value = n.shadow * day; gu.uGlow.value = st.glow; gu.uGlowX.value = st.jes.x + 0.3; gu.uHazeN.value = n.hz; gu.uL.value.set(Ls[0], Ls[2]); gu.uScroll.value = st.scroll; gu.uLamp.value = dark; gu.uT.value = t; gu.uLeaf.value = n.leaf; gu.uPetal.value = n.petal;
  // cutouts keep their own horizontals: undo the shear about their own foot
  const lay = (m, X, y, z, k, rot = 0, hh = 0) => { const cs = Math.cos(rot), sn = Math.sin(rot); m.matrix.set(cs, -sn, 0, X + sn * hh / 2, -S * k * cs + sn, S * k * sn + cs, 0, y - S * k * 0 + hh / 2 * cs - (1 - 1) , 0, 0, 1, z, 0, 0, 0, 1); m.matrixWorldNeedsUpdate = true; };
  for (const q of w.far) { const u = q.m.material.uniforms, v = q.vis === 'lit' ? dark : q.vis ? n[q.vis] : 1; q.m.visible = v > 0.01; const X = cm.x * 0.6 - st.scroll * q.par * 0.16; q.m.matrix.set(1, 0, 0, X, -S, 1, 0, q.y + q.hh / 2 - S * X, 0, 0, 1, q.z, 0, 0, 0, 1); u.uT.value = t; u.uShimmer.value = 0; u.uOp.value = v; set(u, 'uTint', q.tint ? Q(q.tint).map(a => a * 1.22) : [1, 1, 1]); set(u, 'uHaze', haze); u.uHz.value = q.hz; }
  for (const q of w.props) { const X = ((q.X - st.scroll + q.loop / 2) % q.loop + q.loop) % q.loop - q.loop / 2, o = q.on(t) * (q.lit ? dark : 1); q.m.visible = o > 0.01 && Math.abs(X) < 7.5; if (!q.m.visible) continue; const u = q.m.material.uniforms; lay(q.m, X, q.y, q.z, q.k, -q.wob * 0.012 * n.wind * (0.7 + Math.sin(t * (1.6 + n.wind * 0.7) + q.X * 3)), q.hh); u.uOp.value = o * (q.lit === 2 ? 0.95 + 0.05 * Math.sin(t * 23 + q.X) : 1); u.uSunDir.value.set(...Ls); set(u, 'uTint', q.lit ? [1, 1, 1] : light); set(u, 'uHaze', haze); u.uHz.value = q.lit ? 0 : 1 - (1 - q.hz) * Math.exp(-Math.max(D - q.z - 8, 0) / (n.hz * 1.7)); }
  // the boulders
  w.stones.forEach((s, j) => { const o = st.rocks.find(q => q.j === j); s.m.visible = !!o; if (!o) return; const u = s.u; u.uC.value.set(o.X, o.Y - S * o.X, o.z); u.uR.value = o.r; u.uRot.value = o.rot; u.uTilt.value = o.tilt; u.uS.value = S; u.uSunDir.value.set(...Ls); set(u, 'uTint', light.map(v => v * 1.04)); u.uWet.value = n.wet; const e = o.lift ?? -1, on = e >= 0; u.uGlow.value = on ? 1 : 0; u.uSpread.value = on ? 0.35 + 2.3 * easeIn(e / (B.blossom - B.miracle)) + 0.4 * easeOut(e / 0.2) : 0; u.uPalm.value.set(-0.75, -0.65); u.uFlash.value = on ? 0.95 * easeIn(seg(t, B.blossom - 0.22, B.blossom)) : j && o.e > 0 ? 0.4 * clamp(o.e * 40) * Math.exp(-o.e * 11) : 0; });
  const draw = (cp, s, fn, o) => { cp.x.setTransform(1, 0, 0, 1, 0, 0); cp.x.clearRect(0, 0, CW, CH); const af = Math.abs(s.face), r = fn(cp.x, af < 0.999 ? { ...s.p, ...blend(s.p, front(s.p), 1 - af) } : s.p, o); cp.t.needsUpdate = true; const f = (Math.sign(s.face) || 1) * lerp(0.74, 1, Math.abs(s.face)), k = 1 - (s.conf || 0); cp.g.matrix.set(f, 0, 0, s.x, -S * f * k, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1); cp.g.matrixWorldNeedsUpdate = true; const u = cp.m.material.uniforms; set(u, 'uTint', chr); u.uSunDir.value.set(...Ls); r.wx = q => { const a = f * (q[0] - HIPX) / K; return [s.x + a, (GROUND - q[1]) / K - S * a * k]; }; return r; };
  const pi = pillIndex(t), bot = w.id === 'bottom', gl = day * (st.heaven ? 1 : bot ? 0.8 : [0.7, 0.6, 0.4, 0.25, 0.1, 0][pi]), rim = day * (st.heaven ? 1 : bot ? [1, 1, 1, 0.8, 0.5, 0.8][pi] : [1, 0.7, 0.4, 0.1, 0, 0][pi]);
  w.rYou = draw(w.you, st.you, drawYou, { t, glow: gl, rim, hat: st.you.hat, wind: st.you.wind }); w.rJes = draw(w.jes, st.jes, drawJesus, { t, rim: rim * 0.8, glow: st.heaven ? 1 : 0.75, sway: st.jes.sway, nod: st.jes.nod });
  if (!bot && !st.heaven) set(w.jes.m.material.uniforms, 'uTint', mix3(chr, [1, 0.97, 0.9], 0.45 + 0.3 * seg(t, 21.8, 27)));
  const vu = w.veil.material.uniforms; vu.uT.value = t; vu.uStorm.value = n.storm; vu.uAsp.value = W / ph; vu.uLow.value = n.low; set(vu, 'cDust', mix3(Q('hor'), Q('mid'), 0.35)); w.veil.visible = n.storm > 0.01 || n.low > 0.01; w.light = light;
}
function renderWorld(w, rect) {
  const mats = w.casters.map(m => m.material); w.casters.forEach(m => { m.material = m.userData.shadow; }); renderer.setRenderTarget(w.rt); renderer.clear(); renderer.render(w.scene, shadowCam); w.casters.forEach((m, i) => { m.material = mats[i]; });
  const ph = rect.y1 - rect.y0, vy = H - rect.y1; renderer.setRenderTarget(null); renderer.setViewport(0, vy, W, ph); renderer.setScissor(0, vy, W, ph); renderer.setScissorTest(true); renderer.render(w.scene, w.cam); renderer.setScissorTest(false);
}

// ---------- 2D effects, projected from the street ----------
const GLOW = (() => { const c = canvas(256, 256), x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(0.25, 'rgba(255,220,150,0.5)'); g.addColorStop(0.6, 'rgba(255,200,120,0.12)'); g.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return c; })();
const glowAt = (x, p, r, a) => { if (a <= 0.004) return; x.save(); x.globalCompositeOperation = 'screen'; x.globalAlpha = clamp(a); x.drawImage(GLOW, p[0] - r, p[1] - r, r * 2, r * 2); x.restore(); };
const star = (x, cx, cy, r, a, col = '#fff8dc') => { if (a <= 0) return; x.save(); x.globalAlpha = clamp(a); x.fillStyle = col; x.beginPath(); x.moveTo(cx, cy - r); x.quadraticCurveTo(cx, cy, cx + r * 0.7, cy); x.quadraticCurveTo(cx, cy, cx, cy + r); x.quadraticCurveTo(cx, cy, cx - r * 0.7, cy); x.quadraticCurveTo(cx, cy, cx, cy - r); x.fill(); x.restore(); };
function leafShape(x, p, r, rot, flip, col) { x.save(); x.translate(p[0], p[1]); x.rotate(rot); x.scale(1, flip); x.fillStyle = col; x.beginPath(); x.moveTo(-r, 0); x.quadraticCurveTo(0, -r * 0.75, r, 0); x.quadraticCurveTo(0, r * 0.75, -r, 0); x.fill(); x.restore(); }
function chip(x, p, r, rot, col) { x.save(); x.translate(p[0], p[1]); x.rotate(rot); x.fillStyle = col; x.beginPath(); x.moveTo(-r, -r * 0.3); x.lineTo(-r * 0.1, -r * 0.9); x.lineTo(r, -r * 0.1); x.lineTo(r * 0.3, r * 0.8); x.closePath(); x.fill(); x.restore(); }
function dove(x, px, py, s, fl, dir) { x.save(); x.translate(px, py); x.scale(dir * s, s); x.fillStyle = '#ffffff'; x.shadowColor = 'rgba(255,240,190,0.9)'; x.shadowBlur = 12; x.beginPath(); x.moveTo(-34, 4); x.quadraticCurveTo(-10, 14, 14, 4); x.quadraticCurveTo(24, -2, 30, -6); x.quadraticCurveTo(22, -14, 12, -8); x.quadraticCurveTo(-8, -10, -34, 4); x.fill(); x.shadowBlur = 0; x.beginPath(); x.moveTo(-8, -4); x.quadraticCurveTo(-26, -34 * fl, -42, -44 * fl); x.quadraticCurveTo(-2, -42 * fl, 10, -4); x.fill(); x.fillStyle = '#dfe6f4'; x.beginPath(); x.moveTo(-2, -4); x.quadraticCurveTo(-8, -30 * fl, -16, -40 * fl); x.quadraticCurveTo(16, -32 * fl, 14, -5); x.fill(); x.fillStyle = '#f0a03c'; x.beginPath(); x.moveTo(29, -8); x.lineTo(38, -4); x.lineTo(29, -3); x.fill(); x.restore(); }
function drawFx(x, w, t, st, rect) {
  const top = w.id === 'top', R = rng(top ? 5 : 6), { you, jes, rocks } = st, n = st.L.n, P = (a, b, c = 0.1) => project(w, a, b, c), Lc = w.light, ph = rect.y1 - rect.y0; x.save(); x.beginPath(); x.rect(0, rect.y0, W, ph); x.clip();
  const jp = P(jes.x, 1.05); glowAt(x, jp, 1.5 * jp[2], st.heaven ? 0.28 : top ? 0.2 + 0.3 * seg(t, 21.8, 26.5) : 0.24);
  // scrabbling feet
  if (you.moving > 0.2) for (let i = 0; i < 12; i++) { const u = (t * 2.2 + i / 12) % 1, p = P(you.x - Math.sign(you.face) * (0.1 + u * 0.45) + Math.sin(i * 9) * 0.08, 0.03 + u * 0.15, 0.15); x.fillStyle = css(([0.74, 0.7, 0.7]).map((v, k) => v * Lc[k]), (top ? 0.36 : 0.18) * (1 - u) * you.moving * (top && t > 4.6 ? 1.6 : 1)); x.beginPath(); x.arc(p[0], p[1], (0.025 + u * 0.075) * p[2], 0, 7); x.fill(); }
  if (top && t > 5 && t < 21.8 && you.moving) for (let i = 0; i < 9; i++) { const u = (t * 1.3 + i / 9) % 1, p = P(you.x - 0.1 - u * (0.9 + (i % 3) * 0.4), 0.05 + 0.2 * Math.abs(Math.sin(u * 8 + i)) * (1 - u), 0.2 + (i % 3) * 0.1); chip(x, p, 0.022 * p[2] * (1 - u * 0.4), u * 12 + i, css([0.5, 0.44, 0.46].map((v, k) => v * Lc[k]), 1 - u)); }
  // effort: sweat
  if (top && t > 6 && t < 25) { const h = w.rYou.wx(w.rYou.s.head); for (let i = 0; i < 4; i++) { const u = (t * 1.1 + i * 0.25) % 1, p = P(h[0] - 0.12 - 0.42 * u * (i % 2 ? 1 : 0.6), h[1] + 0.16 + 0.34 * u - 0.75 * u * u, 0.1), r = 0.028 * p[2] * (1 - u * 0.4); x.fillStyle = `rgba(120,200,255,${0.95 * (1 - u)})`; x.beginPath(); x.moveTo(p[0], p[1] - r * 2.1); x.quadraticCurveTo(p[0] + r * 1.1, p[1] - r * 0.4, p[0] + r * 0.9, p[1] + r * 0.2); x.arc(p[0], p[1] + r * 0.2, r * 0.9, 0, Math.PI); x.quadraticCurveTo(p[0] - r * 1.1, p[1] - r * 0.4, p[0], p[1] - r * 2.1); x.fill(); } }
  // a burden on its way, and where it lands
  for (const o of rocks) { const p = P(o.X, o.Y - st.S * o.X, o.z), R0 = o.r * p[2]; if (o.air && (o.j === 2 || o.j === 4)) { x.save(); x.globalCompositeOperation = 'screen'; for (let i = -2; i <= 2; i++) { const g = x.createLinearGradient(0, p[1] - R0 * 4.5, 0, p[1] - R0 * 0.7); g.addColorStop(0, 'rgba(255,240,215,0)'); g.addColorStop(1, 'rgba(255,240,215,0.5)'); x.fillStyle = g; x.fillRect(p[0] + i * R0 * 0.38 - 4, p[1] - R0 * (4.5 - Math.abs(i)), 8, R0 * (3.8 - Math.abs(i))); } x.restore(); }
    if (o.air && (o.j === 1 || o.j === 3)) for (let i = 0; i < 8; i++) { const u = (t * 3 + i / 8) % 1, q = P(o.X + 0.2 + u * 0.9, 0.05 + u * 0.3, 0.2); x.fillStyle = css([0.72, 0.68, 0.68].map((v, k) => v * Lc[k]), 0.4 * (1 - u)); x.beginPath(); x.arc(q[0], q[1], (0.05 + u * 0.12) * q[2], 0, 7); x.fill(); }
    const e = o.e; if (!o.j || e < 0 || e > 0.9) continue; const big = o.j === 4 ? 1.7 : 1, side = o.j === 1 || o.j === 3, c = side ? P(o.X - o.r * 0.95, o.Y - st.S * o.X, o.z + 0.3) : P(o.X, o.Y - o.r * 0.85 - st.S * o.X, o.z + 0.3), u = e / 0.9;
    if (e < 0.26) { x.lineCap = 'round'; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + 0.3, k = easeOut(e / 0.26), r0 = (0.22 + 0.6 * k) * big * c[2], r1 = r0 + 0.34 * (1 - k) * big * c[2]; x.strokeStyle = `rgba(255,250,240,${0.9 * (1 - k * k)})`; x.lineWidth = 9 * big * (1 - k) + 2; x.beginPath(); x.moveTo(c[0] + Math.cos(a) * r0, c[1] + Math.sin(a) * r0); x.lineTo(c[0] + Math.cos(a) * r1, c[1] + Math.sin(a) * r1); x.stroke(); } }
    for (let i = 0; i < 22 * big; i++) { const a = -0.2 - R() * 2.75, v = (0.8 + R() * 1.7) * big, p2 = [c[0] + Math.cos(a) * v * e * c[2], c[1] + (Math.sin(a) * v * e + 2.4 * e * e) * c[2]]; if (i % 3) chip(x, p2, (0.02 + R() * 0.035) * big * c[2] * (1 - u * 0.5), a + e * 11, css([0.62, 0.57, 0.6].map((q, k) => q * Lc[k]), 1 - u)); else { const r = (0.14 + e * 0.36) * big * c[2], g = x.createRadialGradient(p2[0], p2[1], 0, p2[0], p2[1], r); g.addColorStop(0, `rgba(226,216,210,${0.34 * (1 - u)})`); g.addColorStop(1, 'rgba(226,216,210,0)'); x.fillStyle = g; x.fillRect(p2[0] - r, p2[1] - r, r * 2, r * 2); } } }
  // weather
  if (n.rain > 0.02) { x.lineCap = 'round'; for (let i = 0; i < 150; i++) { const v = 1.5 + R(), u = (t * v + R()) % 1, sx = R() * 1500 - 60, z = R(), y = rect.y0 + u * (ph + 160) - 80, l = 26 + z * 50; x.strokeStyle = `rgba(190,215,245,${(0.16 + z * 0.34) * n.rain})`; x.lineWidth = 1.4 + z * 2.4; x.beginPath(); x.moveTo(sx - u * 260, y); x.lineTo(sx - u * 260 + l * 0.27, y - l); x.stroke(); } for (let i = 0; i < 26; i++) { const u = (t * 3 + R()) % 1, p = P((R() - 0.5) * 5, 0.01, (R() - 0.6) * 3); x.strokeStyle = `rgba(200,222,248,${0.5 * (1 - u) * n.rain})`; x.lineWidth = 2; x.beginPath(); x.ellipse(p[0], p[1], u * 0.07 * p[2], u * 0.02 * p[2], 0, 0, 7); x.stroke(); } }
  if (w.bolt > 0.12) { const k = [16.62, 18.35, 20.7].findIndex(b => t >= b && t < b + 0.5), r2 = rng(90 + k); let bx = [610, 880, 520][k], by = rect.y0; x.save(); x.globalAlpha = clamp(w.bolt * 1.4); x.shadowColor = '#bcd6ff'; x.shadowBlur = 40; x.strokeStyle = '#f4f8ff'; x.lineJoin = 'round'; x.lineWidth = 9; x.beginPath(); x.moveTo(bx, by); for (let i = 0; i < 7; i++) { bx += (r2() - 0.5) * 90; by += ph * 0.042; x.lineTo(bx, by); if (i === 4) { x.moveTo(bx, by); x.lineTo(bx + 90, by + 60); x.lineTo(bx + 70, by + 130); x.moveTo(bx, by); } } x.stroke(); x.restore(); }
  // bottom: birds ride along
  if (!top && !st.heaven && t < 16.4) for (let i = 0; i < 5; i++) { const u = (t * 0.05 + i * 0.17) % 1, y = rect.y0 + ph * (0.27 + 0.05 * Math.sin(i * 2.2) + 0.012 * Math.sin(t * 1.5 + i)), q = u * 1300 - 110, f = Math.sin(t * 8 + i * 1.3), s = 13 + (i % 3) * 4; x.strokeStyle = css(mix3(st.L.c.top, [0.05, 0.08, 0.15], 0.55), 0.7); x.lineWidth = 3.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(q - s, y - f * 9); x.quadraticCurveTo(q - s * 0.4, y - 5 - f * 2, q, y); x.quadraticCurveTo(q + s * 0.4, y - 5 - f * 2, q + s, y - f * 9); x.stroke(); }
  // pigeons lift off the wires when the storm ends
  if (!top && !st.heaven && t > B.calm + 0.1 && t < 25) for (let i = 0; i < 5; i++) { const u = t - B.calm - 0.1 - i * 0.12; if (u < 0) continue; const p = P(-0.6 + i * 0.5 + u * (0.8 + i * 0.12), 2.6 + 0.3 * Math.sin(i * 2) + u * 0.8, -1); dove(x, p[0], p[1], backOut(u / 0.3) * p[2] / 330 * 0.75, Math.cos(u * 15 + i), 1); }
  // footsteps of light, then one hand
  if (top && t > B.walk && t < B.blossom) for (let i = 0; i < 5; i++) { const e = t - B.walk - 0.12 - i * 0.24; if (e < 0) continue; const p = P(-1.72 + i * 0.17, 0.02, 0.25 + (i % 2) * 0.12), k = backOut(e / 0.3); glowAt(x, p, 0.24 * p[2], 0.5 * k); for (let j = 0; j < 5; j++) { x.strokeStyle = css([0.45, 0.78, 0.35]); x.lineWidth = 0.013 * p[2]; x.beginPath(); x.moveTo(p[0] + (j - 2) * 6, p[1]); x.quadraticCurveTo(p[0] + (j - 2) * 9, p[1] - 0.06 * p[2] * k, p[0] + (j - 2) * 15, p[1] - (0.1 + (j % 2) * 0.04) * p[2] * k); x.stroke(); } x.fillStyle = '#ffd6e2'; for (let j = 0; j < 5; j++) { x.beginPath(); x.arc(p[0] + Math.cos(j * 1.257) * 0.02 * p[2] * k, p[1] - 0.15 * p[2] * k + Math.sin(j * 1.257) * 0.02 * p[2] * k, 0.016 * p[2] * k, 0, 7); x.fill(); } }
  if (top && t >= B.miracle && t < B.blossom) { const h = w.rJes.wx(w.rJes.s.aF[2]), p = P(h[0], h[1] + 0.06, 0.3), e = t - B.miracle; glowAt(x, p, (1.3 + e) * p[2], 0.95); star(x, p[0], p[1], (0.42 + 0.5 * Math.exp(-e * 8)) * p[2] * (1 + 0.06 * Math.sin(t * 40)), 1); for (let i = 0; i < 3; i++) { const u = seg(e, i * 0.07, 0.45 + i * 0.07); if (u > 0 && u < 1) { x.strokeStyle = `rgba(255,240,190,${0.9 * (1 - u)})`; x.lineWidth = 14 * (1 - u) + 1; x.beginPath(); x.arc(p[0], p[1], easeOut(u) * 2 * p[2], 0, 7); x.stroke(); } } for (let i = 0; i < 30; i++) { const a = R() * 6.283, v = 1 + R() * 2.4, u = e * 1.5; if (u < 1) star(x, p[0] + Math.cos(a) * v * u * p[2], p[1] + Math.sin(a) * v * u * p[2], 0.07 * p[2] * (1 - u), 1 - u); } }
  // it breaks into light: stone to petals, burdens to birds
  if (st.heaven && top) { const e = t - B.blossom, ROCK = w.last || (w.last = pile(0, B.blossom - 0.01, LT[5].n.S, X1END.X1).map(q => [q.X + 0.07 * (q.X - 0.6), q.Y - LT[5].n.S * q.X + (0.35 + 0.12 * q.j) * 1.5, q.r])), ox = 1.05, oy = 1.9; const c0 = P(ox, oy, 0); glowAt(x, c0, (2 + e) * c0[2], 0.95 * Math.exp(-e * 1.6)); for (let i = 0; i < 3; i++) { const u = seg(e, i * 0.09, 0.8 + i * 0.09); if (u > 0 && u < 1) { x.strokeStyle = `rgba(255,240,180,${0.85 * (1 - u)})`; x.lineWidth = 17 * (1 - u) + 1; x.beginPath(); x.arc(c0[0], c0[1], easeOut(u) * 3.4 * c0[2], 0, 7); x.stroke(); } }
    for (let i = 0; i < 190; i++) { const K = ROCK[i % 5], a = R() * 6.283, r0 = Math.sqrt(R()) * K[2], v = 0.8 + R() * 2.8, u = e, z = R() * 0.8, q = R(); if (u > 1.7) continue; const p = P(K[0] + Math.cos(a) * (r0 + v * u * Math.exp(-u * 0.5)), K[1] + Math.sin(a) * (r0 + v * u * Math.exp(-u * 0.5)) + 0.5 * u - 0.75 * u * u, z), m = clamp((u - 0.12 - q * 0.25) * 6); x.globalAlpha = 1 - seg(u, 1.2, 1.7); if (m < 1) chip(x, p, (0.035 + q * q * 0.15) * p[2] * (1 - m), a + u * 9, css(mix3([[0.36, 0.33, 0.42], [0.6, 0.56, 0.6], [0.88, 0.82, 0.76]][i % 3], [1, 0.9, 0.6], m))); if (m > 0) i % 4 ? leafShape(x, p, 0.052 * p[2] * m, a + u * 7, Math.cos(u * 9 + i), ['#ffd0de', '#ffffff', '#ffc24a', '#a5e35c'][i % 4]) : star(x, p[0], p[1], 0.1 * p[2] * m, 1); x.globalAlpha = 1; }
    for (let i = 0; i < 5; i++) { const u = e - 0.12 - i * 0.05; if (u < 0 || u > 3.2) continue; const a = 0.5 + i * 0.5, p = P(ox - 0.3 + i * 0.15 + Math.cos(a) * u * 1.5 + 0.1 * Math.sin(u * 3 + i), oy + Math.sin(a) * u * 1.25 + 0.35 * u, 0.6); dove(x, p[0], p[1], backOut(u / 0.3) * p[2] / 330 * 1.15, Math.cos(u * 15 + i), Math.cos(a) < 0 ? -1 : 1); } }
  const petals = st.heaven ? 0.7 * seg(t, B.blossom + 0.5, B.blossom + 1.3) : 0; if (petals > 0) for (let i = 0; i < 46 * petals; i++) { const u = (t * (0.13 + R() * 0.1) + R()) % 1, p = P((R() - 0.5) * 4.8 + 0.5 * u + Math.sin(t * 1.6 + i) * 0.13, lerp(4.2, 0, u), (R() - 0.35) * 2.2), r = (0.024 + R() * 0.017) * p[2]; leafShape(x, p, r, t * 2 + i, Math.cos(t * 3 + i * 2), ['#ffd9e4', '#ffffff', '#ffd77a'][i % 3]); }
  const mote = st.heaven || !top ? 0.8 : 0.35 * (1 - seg(t, 12, 16)); for (let i = 0; i < 26; i++) { const p = P((R() - 0.5) * 4.6 + 0.2 * Math.sin(t * 0.5 + i), 0.1 + ((R() + t * 0.035) % 1) * 2.8, (R() - 0.4) * 2), a = mote * (0.3 + 0.7 * Math.sin(t * 2 + i * 1.9) ** 2); x.fillStyle = `rgba(255,240,190,${0.65 * a})`; x.beginPath(); x.arc(p[0], p[1], 0.0085 * p[2], 0, 7); x.fill(); }
  x.restore();
}

// ---------- post: bloom, sun flare, vignette, grade ----------
const small = canvas(270, 480), sx = small.getContext('2d');
function post(x, w, st, rect, t) {
  const ph = rect.y1 - rect.y0, n = st.L.n; x.save(); x.beginPath(); x.rect(0, rect.y0, W, ph); x.clip();
  sx.globalCompositeOperation = 'source-over'; sx.filter = 'blur(6px) brightness(0.92) contrast(1.35)'; sx.drawImage(x.canvas, 0, 0, 270, 480); sx.filter = 'none';
  x.globalCompositeOperation = 'screen'; x.globalAlpha = clamp(n.bloom * 0.62); x.drawImage(small, 0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  if (n.sunR > 0.01) glowAt(x, w.sunPx, ph * 0.52, 0.3 * st.sun.day * (1 - n.storm * 0.6));
  const cy = (rect.y0 + rect.y1) / 2, r = Math.hypot(W / 2, ph / 2), g = x.createRadialGradient(W / 2, cy, r * 0.42, W / 2, cy, r * 1.04); g.addColorStop(0, 'rgba(14,8,26,0)'); g.addColorStop(1, `rgba(14,8,26,${n.vig})`); x.fillStyle = g; x.fillRect(0, rect.y0, W, ph);
  const g2 = x.createLinearGradient(0, rect.y0, 0, rect.y0 + 0.13 * H); g2.addColorStop(0, 'rgba(10,8,22,0.58)'); g2.addColorStop(1, 'rgba(10,8,22,0)'); x.fillStyle = g2; x.fillRect(0, rect.y0, W, 0.13 * H); x.restore();
}

// ---------- UI ----------
const FONT = 'Anton', SZ = { title: 92, label: 72, bubble: 52, tag: 38, pill: 38, counter: 40 };
const fit = (x, s, px) => { x.font = `${px}px ${FONT}`; return x.measureText(s).width; };
function textC(x, s, cx, y, px, col, sh = null, blur = 10) { x.font = `${px}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; if (sh) { x.shadowColor = sh; x.shadowBlur = blur; x.shadowOffsetY = 3; } x.fillStyle = col; x.fillText(s, cx, y); x.shadowColor = 'transparent'; x.shadowBlur = x.shadowOffsetY = 0; }
function headPx(w, who, hat) { const r = who === 'you' ? w.rYou : w.rJes, h = r.s.head, up = HEADR * (who === 'you' ? (hat ? 1.85 : 1.0) : 1.95), a = r.wx([h[0], h[1] - up]); return project(w, a[0], a[1], 0); }
function drawTag(x, who, px, py, a) { if (a <= 0) return; const s = who === 'you' ? 'YOU' : 'JESUS', w = fit(x, s, SZ.tag) + 28, h = 46; px = clamp(px, w / 2 + 12, W - w / 2 - 12); x.save(); x.globalAlpha *= a; x.beginPath(); x.roundRect(px - w / 2, py - h, w, h, 12); if (who === 'jesus') { x.shadowColor = 'rgba(255,215,120,0.85)'; x.shadowBlur = 20; const g = x.createLinearGradient(0, py - h, 0, py); g.addColorStop(0, '#fff0bd'); g.addColorStop(1, '#efcf7c'); x.fillStyle = g; } else { x.shadowColor = 'rgba(0,0,0,0.4)'; x.shadowBlur = 8; x.fillStyle = '#fff'; } x.fill(); x.shadowBlur = 0; textC(x, s, px, py - 9, SZ.tag, '#111'); x.restore(); }
function drawBubble(x, b, t, hx, hy, rect) {
  const fi = Math.floor((t - b.t) * FPS + 1e-6), pop = [0.05, 0.8, 1.08, 1.03, 1][clamp(fi, 0, 4)], al = t > b.end ? 1 - clamp((t - b.end) * 6) : 1; if (al <= 0) return;
  const shown = clamp(Math.floor((t - b.t - 1 / 30) * 45) + 1, 0, b.text.length), tw = fit(x, b.text, SZ.bubble), w = tw + 56, h = 82, cx = clamp(hx + ({ 'GIVE ME THE NEXT ONE.': -120, 'NOT FOR ME.': -60, 'GIVE ME THAT ONE TOO.': -110, 'WALK WITH ME.': -60, 'THANK YOU!': -20 }[b.text] || 0), w / 2 + 18, W - w / 2 - 18), by = Math.max(hy - 22, rect.y0 + h + 0.066 * H);
  x.save(); x.globalAlpha *= al; x.translate(cx, by); x.scale(pop, pop); x.translate(-cx, -by); x.beginPath(); x.roundRect(cx - w / 2, by - h, w, h, 20); const tx = clamp(hx, cx - w / 2 + 28, cx + w / 2 - 28); x.moveTo(tx - 14, by - 1); x.lineTo(tx, by + 17); x.lineTo(tx + 14, by - 1);
  if (b.who === 'jesus') { x.shadowColor = 'rgba(255,214,120,0.95)'; x.shadowBlur = 26; x.fillStyle = '#fff6dc'; } else { x.shadowColor = 'rgba(0,0,0,0.42)'; x.shadowBlur = 12; x.shadowOffsetY = 4; x.fillStyle = '#ffffff'; } x.fill(); x.shadowColor = 'transparent'; x.shadowBlur = x.shadowOffsetY = 0;
  x.font = `${SZ.bubble}px ${FONT}`; x.textAlign = 'left'; x.fillStyle = '#111'; x.fillText(b.text.slice(0, shown), cx - tw / 2, by - h / 2 + SZ.bubble * 0.36); x.restore();
}
function topLabel(t) { const a = EP.labels.top; if (t < B.labelDelete) return [a, 0]; if (t < B.captionType) return [a.slice(0, Math.max(0, a.length - Math.floor((t - B.labelDelete) * FPS / 0.9))), 0]; return [EP.caption.slice(0, clamp(Math.floor((t - B.captionType) * FPS / 1.2) + 1, 0, EP.caption.length)), 1]; }
function drawUI(x, t, lay) {
  for (const id of ['top', 'bottom']) { const rect = lay[id], ph = rect.y1 - rect.y0; if (ph < 8) continue; const w = worlds[id], st = w.state; x.save(); x.beginPath(); x.rect(0, rect.y0, W, ph); x.clip(); x.globalAlpha = seg(ph, 430, 640); if (ph < 432) { x.restore(); continue; }
    const [lab, gold] = id === 'top' ? topLabel(t) : [EP.labels.bottom, 0], ly = rect.y0 + (id === 'top' ? 0.056 * H : 0.02 * H + 82); textC(x, lab, W / 2, ly, SZ.label, gold ? '#ffe08a' : '#fff', gold ? 'rgba(120,60,0,0.85)' : 'rgba(0,0,0,0.75)', 16);
    const i = pillIndex(t), heavy = id === 'top' && t < B.miracle + 0.75, hv = heavy ? EP.pounds[t >= PT[i] + 0.05 ? i : Math.max(0, i - 1)] : '0 LB', pk = heavy && i ? 1 + 0.1 * Math.exp(-Math.max(0, t - PT[i] - 0.05) * 5) : id === 'top' && !heavy ? 1 + 0.06 * Math.exp(-(t - B.miracle - 0.75) * 5) : 1; x.save(); x.translate(W - 34, ly - 6); x.scale(pk, pk); x.textAlign = 'right'; x.font = `${SZ.counter}px ${FONT}`; x.shadowColor = 'rgba(0,0,0,0.7)'; x.shadowBlur = 9; const vw = x.measureText(hv).width; x.fillStyle = !heavy ? '#c8f58a' : i >= 4 ? '#ff6a5c' : i >= 2 ? '#ffc66b' : '#fff'; x.fillText(hv, 0, 0); x.fillStyle = 'rgba(255,255,255,0.82)'; x.fillText('ON YOU ', -vw - 4, 0); x.restore();
    const hd = { you: headPx(w, 'you', st.you.hat), jesus: headPx(w, 'jesus') }; for (const who of ['you', 'jesus']) { const sp = BUB.filter(b => b.panel === id && b.who === who).map(b => clamp(Math.min((t - b.t + 0.1) / 0.1, (b.fadeEnd + 0.1 - t) / 0.1))); drawTag(x, who, hd[who][0], hd[who][1] - 8, 1 - Math.max(0, ...sp)); }
    BUB.filter(b => b.panel === id && t >= b.t && t < b.fadeEnd).forEach(b => drawBubble(x, b, t, hd[b.who][0], hd[b.who][1] - 4, rect)); x.restore(); }
  if (t < 2.8) { x.save(); x.translate(0, -0.11 * H * titleE(t)); const g = x.createLinearGradient(0, 0, 0, 0.11 * H); g.addColorStop(0, '#0b0712'); g.addColorStop(1, '#17101f'); x.fillStyle = g; x.fillRect(0, 0, W, 0.11 * H); const a = EP.title.text.replace(EP.title.gold, '').trimEnd() + ' ', wa = fit(x, a, SZ.title), wg = fit(x, EP.title.gold, SZ.title), x0 = W / 2 - (wa + wg) / 2, y = 0.076 * H; x.textAlign = 'left'; x.fillStyle = '#fff'; x.fillText(a, x0, y); x.shadowColor = 'rgba(255,210,110,0.8)'; x.shadowBlur = 20; x.fillStyle = '#ffd968'; x.fillText(EP.title.gold, x0 + wa, y); x.restore(); }
  if (lay.div < H - 2) { x.fillStyle = '#0e0709'; x.fillRect(0, lay.div - 6, W, 12); x.fillStyle = '#fff'; x.fillRect(0, lay.div - 3, W, 6); if (t < B.takeover) { const i = pillIndex(t), s = EP.pills[i][1], e = t - PT[i], pop = i && e < 0.2 ? lerp(1.32, 1, backOut(e / 0.2)) : 1, fl = i ? 1 - clamp(e / 0.25) : 0, w = fit(x, s, SZ.pill) + 76, h = 70; x.save(); x.translate(W / 2, lay.div); x.scale(pop, pop); x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, h / 2); x.fillStyle = '#120c1c'; x.fill(); x.lineWidth = 9; x.strokeStyle = '#000'; x.stroke(); x.lineWidth = 5; x.strokeStyle = css(mix3(rgb('#ffd968'), [1, 1, 1], fl)); x.stroke(); textC(x, s, 0, SZ.pill * 0.37, SZ.pill, '#ffd968'); x.restore(); } }
}


// ---------- main ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0, 1); renderer.autoClear = false;
await document.fonts.load(`40px ${FONT}`);
const worlds = { top: buildWorld('top'), bottom: buildWorld('bottom') }, out = document.getElementById('out'), octx = out.getContext('2d'); let first = null;
function renderAt(t, x = octx) {
  const lay = layout(t); renderer.setRenderTarget(null); renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); renderer.clear(); const on = ['top', 'bottom'].filter(id => lay[id].y1 - lay[id].y0 >= 8);
  for (const id of on) { const w = worlds[id]; w.state = stateFor(id, t); updateWorld(w, t, w.state, lay[id]); renderWorld(w, lay[id]); }
  x.clearRect(0, 0, W, H); x.drawImage(renderer.domElement, 0, 0); for (const id of on) { drawFx(x, worlds[id], t, worlds[id].state, lay[id]); post(x, worlds[id], worlds[id].state, lay[id], t); } drawUI(x, t, lay);
  const fl = (t0, a, h) => { const k = (t - t0) * FPS; if (k >= -0.01) { const q = a * Math.pow(0.5, k / h); if (q > 0.01) { x.fillStyle = `rgba(255,253,240,${q})`; x.fillRect(0, 0, W, H); } } }; if (t < B.blossom) fl(B.miracle, 0.6, 2.2); else fl(B.blossom, 0.92, 3.4);
}
window.renderFrame = async (f, o = {}) => { const t = f / FPS; if (o.loop && f >= N - 8) { if (!first) { first = canvas(W, H); renderAt(0, first.getContext('2d')); } renderAt(t); octx.globalAlpha = (f - (N - 8) + 1) / 9; octx.drawImage(first, 0, 0); octx.globalAlpha = 1; } else renderAt(t); return true; };
window.probe = () => { const o = []; for (let f = 0; f < N; f++) { const t = f / FPS, lay = layout(t), r = {}; for (const id of ['top', 'bottom']) { if (lay[id].y1 - lay[id].y0 < 8) continue; const w = worlds[id], st = stateFor(id, t); w.state = st; updateWorld(w, t, st, lay[id]); for (const [n, c] of [['you', w.rYou], ['jes', w.rJes]]) for (const [j, q] of [['head', c.s.head], ['hF', c.s.aF[2]], ['hB', c.s.aB[2]], ['fF', c.s.lF[2]], ['fB', c.s.lB[2]]]) r[id + '.' + n + '.' + j] = c.wx(q); if (st.stone) r[id + '.stone'] = [st.stone.X, st.stone.Y]; } o.push(r); } return o; };
window.N = N; window.ready = true;
