// WHO KEEPS THE FIRE? Split-screen director: timeline -> state -> lit 3D render -> 2D effects -> post -> UI. Pure function of the frame.
import * as THREE from 'three';
import EP from './episode.js';
import { W, H, FPS, clamp, lerp, sine, easeOut, easeIn, backOut, seg, bump, rng, rgb, mix3, css, canvas, tex } from '../tree/util.js';
import { K, CW, CH, HIPX, GROUND, HEADR, blend, gait, breathe } from '../tree/chars.js';
import { POSE, drawYou, drawJesus, drawLog, drawSled, drawFireLogs, drawRabbit, drawFox, drawDeer, drawBear } from './chars.js';
import * as WD from './world.js';

const N = Math.round(EP.duration * FPS), B = EP.beats, FX0 = WD.FIRE.x, FZ = WD.FIRE.z, hgt = WD.hgt;
const TAN = Math.tan(14 * Math.PI / 180), DIST = 1.75 / TAN, CAMY = 0.95;
const PT = EP.pills.map(p => p[0]);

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

// ---------- looks: one night, getting colder above and warmer below ----------
const look = (top, mid, hor, cloud, au1, au2, amb, moon, o) => ({ c: { top: rgb(top), mid: rgb(mid), hor: rgb(hor), cloud: rgb(cloud), au1: rgb(au1), au2: rgb(au2), amb: rgb(amb), moon: rgb(moon) }, n: { cloud: 0.25, aur: 0.8, stars: 1, snow: 0.22, vx: 0.25, vy: 0.75, wind: 0.6, storm: 0, mist: 0.2, hz: 15, vig: 0.42, bloom: 0.42, moonA: 1, ...o } });
const DUSK = look('#101b4a', '#3a4c93', '#e58f7c', '#6a5f96', '#4dffb4', '#8a6bff', '#7f8fd0', '#8fb0ff', { aur: 0.45, stars: 0.6 });
const LT = [DUSK,
  look('#0a1238', '#1f3a78', '#5b78b8', '#465a92', '#35f0a8', '#7a6bff', '#6076bd', '#7fa2f5', { aur: 0.6, snow: 0.34, vx: 0.6, vy: 1.0, cloud: 0.4 }),
  look('#080e2c', '#19305f', '#46649c', '#3b4d7e', '#2fd0a0', '#6a60e0', '#5067a8', '#6f92e2', { aur: 0.35, snow: 0.46, vx: 1.3, vy: 1.3, cloud: 0.6, wind: 1.1, hz: 12 }),
  look('#070b22', '#152648', '#3a5280', '#31416a', '#2fb0a0', '#5a50c0', '#435890', '#5e7ec4', { aur: 0.12, snow: 0.6, vx: 2.1, vy: 1.6, cloud: 0.8, wind: 1.6, hz: 9.5, mist: 0.35, moonA: 0.6 }),
  look('#0c1430', '#24385c', '#5a7199', '#4a5d84', '#2fb0a0', '#5a50c0', '#4a5f92', '#56719f', { aur: 0, stars: 0.1, snow: 1, vx: 8.5, vy: 2.6, cloud: 1, wind: 4.2, storm: 0.85, hz: 6, vig: 0.5, bloom: 0.36, moonA: 0.15 }),
  look('#050918', '#101d3d', '#2b4068', '#1a2544', '#1f8070', '#3a3080', '#5266a0', '#86a8ee', { aur: 0.06, stars: 0.9, snow: 0.14, vx: 0.15, vy: 0.55, cloud: 0.35, wind: 0.25, hz: 12, mist: 0.3, vig: 0.46, bloom: 0.36, moonA: 1 })];
const LB = [DUSK,
  look('#0a1238', '#17346f', '#33618f', '#4c65a6', '#36ffae', '#8f6bff', '#6d83cc', '#8fb0ff', { aur: 1.0, snow: 0.3 }),
  look('#091034', '#143566', '#2c6a88', '#4a68a6', '#2dffb0', '#c06bff', '#687fca', '#8fb0ff', { aur: 1.35, snow: 0.3 }),
  look('#0a0e34', '#1f2f6c', '#40609a', '#4e60a4', '#37ffd0', '#ff6bd0', '#667bc6', '#8fb0ff', { aur: 1.4, snow: 0.36, vx: 0.8, vy: 1 }),
  look('#101a3e', '#2c4470', '#6d86b2', '#566a96', '#2fd0b0', '#7a60e0', '#6277b0', '#6f8cc4', { aur: 0.1, stars: 0.2, snow: 1, vx: 8, vy: 2.5, cloud: 0.95, wind: 3, storm: 0.6, hz: 8, moonA: 0.2 }),
  look('#0a1242', '#1c3a78', '#4a7596', '#5a6cb0', '#3cffb4', '#a07bff', '#6a80cc', '#9ab8ff', { aur: 1.5, snow: 0.12, vx: 0.15, vy: 0.5, cloud: 0.15 })];
const HEAVEN = look('#060b30', '#15245c', '#4a3a56', '#4a4668', '#4dffa6', '#38b8ff', '#6170b4', '#ffcf9a', { aur: 1.0, stars: 1.1, snow: 0, cloud: 0.08, mist: 0, hz: 26, vig: 0.4, bloom: 0.36, moonA: 0.55, wind: 0.9 });
function lookAt(id, t) {
  const list = id === 'top' ? LT : LB; if (id === 'top' && t >= B.miracle) return HEAVEN;
  const i = pillIndex(t), u = i ? sine(seg(t, PT[i] - 0.02, PT[i] + 0.8)) : 1, a = list[Math.max(0, i - 1)], b = list[i], k = id === 'top' ? sine(seg(t, B.die, B.die + 0.5)) * 0.2 : 0;
  return { c: Object.fromEntries(Object.keys(a.c).map(q => [q, mix3(a.c[q], b.c[q], u).map(v => v * (1 - k))])), n: Object.fromEntries(Object.keys(a.n).map(q => [q, lerp(a.n[q], b.n[q], u)])) };
}
// at every skip the moon sweeps to its next place and the stars wheel round the pole
const MOON = [[0.15, 0.58], [0.18, 0.69], [0.22, 0.77], [0.73, 0.73], [0.77, 0.64], [0.79, 0.57]];
function skyMotion(t) { const i = pillIndex(t), u = i ? sine(seg(t, PT[i] - 0.02, PT[i] + 0.85)) : 1, a = MOON[Math.max(0, i - 1)], b = MOON[i]; return { moon: [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], spin: (Math.max(0, i - 1) + (i ? u : 0)) * 0.62 + t * 0.004 }; }
// wind-driven snow must never jump, so its travel is integrated once per panel
const TRAVEL = Object.fromEntries(['top', 'bottom'].map(id => { const X = [0], Y = [0]; for (let f = 1; f <= N; f++) { const t = f / FPS, n = lookAt(id, t).n, i = pillIndex(t), rush = i && t < B.takeover ? 1 + 5 * bump(t, PT[i] - 0.02, PT[i] + 0.8, 0.3) : 1; X.push(X[f - 1] + n.vx * rush / FPS); Y.push(Y[f - 1] + n.vy * rush / FPS); } return [id, { X, Y }]; }));

// ---------- the two fires ----------
const pulse = (t, t0, a, k) => t < t0 ? 0 : a * Math.min(1, (t - t0) / 0.07) * Math.exp(-(t - t0) * k);
const pw = (t, pts) => { for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], seg(t, pts[i - 1][0], pts[i][0])); return pts.at(-1)[1]; };
const flick = t => 0.05 * Math.sin(t * 21) + 0.04 * Math.sin(t * 34.7 + 1.3) + 0.03 * Math.sin(t * 13.1 + 4);
function fireTop(t) {
  if (t >= B.miracle) { const m = t - B.miracle, r = easeOut(seg(t, B.ret, B.ret + 0.5)); const s = lerp(lerp(0.15, 4.3, backOut(seg(m, 0, 0.75), 2.1)) + 0.25 * Math.sin(m * 3) * seg(m, 0.7, 1.2) + pulse(t, B.shatter, 0.5, 4) + pulse(t, B.guests, 0.35, 4), 2.45 + 0.08 * Math.sin(t * 3), r); return { s, I: 1.75 + 1.2 * Math.exp(-m * 2.4) + 2.5 * flick(t), heat: 1, gold: lerp(0.62, 0.5, r), lean: 0.04 * Math.sin(t * 1.4), burn: 0.6, snow: 0, wide: lerp(0.68, 0.88, r) }; }
  let s = pw(t, [[0, 0.92], [1.8, 0.62], [4.4, 0.6], [5.46, 0.62], [6.2, 0.5], [7.8, 0.36], [8.66, 0.42], [9.6, 0.32], [11.45, 0.24], [12.4, 0.26], [12.92, 0.24], [17.1, 0.19], [17.6, 0.2], [20.2, 0.12], [21.44, 0.055], [21.9, 0]]);
  for (const L of B.logs) s += pulse(t, L, 0.42, 1.0) + pulse(t, L, 0.25, 5); s += pulse(t, B.sled, 1.25, 1.55) * (t > B.gust ? 1 - 0.75 * sine(seg(t, B.gust, B.gust + 0.35)) : 1); for (const b of B.blows) s += pulse(t, b + 0.06, 0.26 - 0.03 * B.blows.indexOf(b), 2.6);
  const storm = bump(t, 17.18, 21.6, 0.45), beat = Math.max(0, Math.sin((t - 21.5) * 4.4)) ** 3; s *= 1 + storm * 0.3 * Math.sin(t * 17) * Math.sin(t * 5.3);
  const heat = t < 21.44 ? lerp(0.95, 0.5, seg(t, 5, 21.4)) : t < B.die ? lerp(0.5, 0.16, seg(t, 21.44, B.die - 0.3)) * (0.65 + 0.5 * beat) * (1 - easeIn(seg(t, B.die - 0.22, B.die))) : 0, re = sine(seg(t, B.breath + 0.15, B.miracle - 0.1)), dim = seg(t, B.miracle - 0.1, B.miracle) * 0.5;
  return { s: Math.max(0, s), I: (s > 0.01 ? 0.2 + 1.02 * Math.pow(s, 0.6) : 0) * (1 + flick(t) * (1 + storm * 2)) + heat * (0.55 + 0.75 * seg(t, 21.3, 22.2)) + re * (0.95 - dim) * (1 + flick(t)), heat: Math.max(heat, re), gold: re, lean: 0.12 * Math.sin(t * 1.3) + 0.14 * bump(t, 8.8, 17, 0.5) + 0.62 * storm + 0.7 * bump(t, B.gust, B.gust + 0.7, 0.18), burn: seg(t, 0, 16) * 0.9 + 0.1, snow: 0.35 * seg(t, 18, 21) + 0.65 * seg(t, 21.44, 24.5) * (1 - re), wide: 1, ember: re };
}
function fireBottom(t) { const i = pillIndex(t), A = [1.0, 1.22, 1.36, 1.46, 1.62, 1.5]; let s = i ? lerp(A[i - 1], A[i], backOut(seg(t, PT[i], PT[i] + 0.7), 2.2)) : A[0]; if (i) s += pulse(t, PT[i], 0.3, 3); if (t >= B.ret) s = lerp(1.5, 1.62, seg(t, B.ret, B.ret + 1)); s *= 1 + flick(t) * 0.6; return { s, I: 1.3 + 0.12 * i + flick(t) * 1.3, heat: 1, gold: 0.18, lean: 0.06 * Math.sin(t * 1.2) + 0.1 * bump(t, 17.18, 21.4, 0.4), burn: 0.5, snow: 0, wide: 1.05 }; }
const PCT = [[0, 100], [5.46, 71], [7.8, 48], [8.66, 40], [11.5, 24], [12.4, 21], [12.92, 17], [17.1, 9], [21.44, 3], [23.2, 1], [B.die - 0.02, 1], [B.die, 0]];
const percent = (id, t) => id === 'bottom' ? 100 : t >= B.miracle ? Math.round(100 * easeOut(seg(t, B.miracle, B.miracle + 0.9))) : Math.round(pw(t, PCT) + (t > B.sled && t < B.gust ? 9 * bump(t, B.sled, B.gust + 0.3, 0.2) : 0));

// ---------- acting ----------
const track = (t, list) => { if (t <= list[0][0]) { const a = list[0]; return { pose: a[1], x: a[2], face: a[3], moving: 0 }; } for (let i = 1; i < list.length; i++) if (t <= list[i][0]) { const a = list[i - 1], b = list[i], q = seg(t, a[0], b[0]), s = sine(q), dx = b[2] - a[2]; return { pose: blend(a[1], b[1], s), x: lerp(a[2], b[2], s), face: a[3] === b[3] ? a[3] : lerp(a[3], b[3], sine(q * 1.6)), moving: Math.abs(dx) > 0.15 ? Math.sin(Math.PI * q) ** 0.6 : 0 }; } const z = list.at(-1); return { pose: z[1], x: z[2], face: z[3], moving: 0 }; };
const X0 = -0.98, XS = -1.1;
const throwCycle = L => [[L - 2.15, POSE.warm, X0, 1], [L - 1.95, POSE.carry, X0 - 0.03, -1], [L - 1.45, POSE.grab, XS, -1], [L - 1.1, POSE.grab, XS, -1], [L - 0.95, POSE.carry, XS, 1], [L - 0.55, POSE.carry, X0, 1], [L - 0.36, POSE.back, X0 - 0.05, 1], [L - 0.2, POSE.fling, X0 + 0.05, 1], [L + 0.1, POSE.fling, X0 + 0.04, 1], [L + 0.4, POSE.warmUp, X0, 1]];
const hopAt = (t, a, b, n, h) => t >= a && t < b ? Math.abs(Math.sin(seg(t, a, b) * Math.PI * n)) * h : 0;
const RELEASE = B.sled - 0.32;
const SLEDT = [[8.9, POSE.hug, X0, 1], [9.15, POSE.carry, X0 - 0.02, -1], [9.55, POSE.grab, XS, -1], [9.95, POSE.grab, XS, -1], [10.45, POSE.lift, XS + 0.04, -1], [10.7, POSE.lift, XS + 0.1, 1], [10.98, POSE.back, X0 - 0.02, 1], [RELEASE, POSE.fling, X0 + 0.08, 1], [B.sled + 0.15, POSE.fling, X0 + 0.06, 1], [B.sled + 0.45, POSE.warmUp, X0 - 0.06, 1], [B.gust, POSE.warmUp, X0 - 0.06, 1], [B.gust + 0.3, POSE.guard, X0 - 0.12, 1], [12.95, POSE.stand, X0, 1]];
function youTop(t) {
  let s; const L = B.logs.find(l => t < l + 0.7 && t > l - 2.2);
  if (t < 8.4 && L) { s = track(t, throwCycle(L)); if (t > L - 1.12 && t < L - 0.2) s.log = { rot: 0.15 }; }
  else if (t < 8.9) { s = { pose: blend(POSE.warmUp, POSE.hug, sine(seg(t, 7.9, 8.4))), x: X0, face: 1 }; if (t < 6) s.pose = blend(POSE.warmUp, POSE.warm, sine(seg(t, 5.0, 5.6))); }
  else if (t < 12.95) s = track(t, SLEDT);
  else if (t < 17.18) { const d = sine(seg(t, 12.95, 13.3)); let p = blend(POSE.stand, POSE.blowUp, d); const near = Math.max(0, ...B.blows.map(b => bump(t, b - 0.34, b + 0.5, 0.26))); p = blend(p, POSE.blow, near); s = { pose: p, x: lerp(X0, -0.92, d), face: 1 }; }
  else if (t < 21.44) { const d = backOut(seg(t, 17.18, 17.6), 1.2); const p = blend(POSE.blowUp, POSE.shield, d), g = 0.5 + 0.5 * Math.sin(t * 5.3); p.lean += 9 * g * seg(t, 17.4, 18) + Math.sin(t * 31) * 1.2; p.aB = [p.aB[0] + 14 * Math.sin(t * 9), p.aB[1] + 20 * Math.sin(t * 9 + 1)]; s = { pose: p, x: -0.9 + 0.05 * g, face: 1 }; }
  else if (t < B.miracle + 0.1) { const d = easeIn(seg(t, 21.44, 21.95)), e = backOut(seg(t, B.die + 0.1, B.die + 0.6), 1.0); const p = blend(blend(POSE.shield, POSE.cup, d), POSE.droop, e); p.lean += Math.sin(t * 30) * 0.8 * (1 - seg(t, B.die, B.die + 0.4)) + (e > 0 ? 1.5 * Math.sin(t * 2.4) : 0); s = { pose: p, x: lerp(lerp(-0.88, -0.8, d), -1.08, sine(seg(t, B.die + 0.1, B.die + 0.6))), face: 1 }; }
  else { const m = t - B.miracle, u = backOut(seg(m, 0.1, 0.5), 1.2); let p = blend(POSE.droop, POSE.guard, u); p = blend(p, POSE.awe, sine(seg(t, B.shatter + 0.1, B.shatter + 0.5))); p = blend(p, POSE.cheer, bump(t, B.guests, 30.75, 0.22)); p = blend(p, POSE.stand, sine(seg(t, 30.75, 31.05))); const q = bump(t, 30.95, 32.2, 0.25); p = blend(p, POSE.awe, q * 0.8); p = blend(p, POSE.warm, 0.6 * sine(seg(t, 32.4, 32.8))); p.bob = hopAt(t, B.guests, 30.75, 3, 88); s = { pose: p, x: lerp(-1.08, -1.14, easeOut(seg(m, 0.1, 0.6))), face: 1 }; }
  const cold = t < B.shatter ? pw(t, [[0, 0], [5.6, 0.1], [8.7, 0.3], [12.9, 0.55], [17.2, 0.7], [21.4, 1], [40, 1]]) : 0, sh = cold * (t > B.miracle ? 0 : 1) * (s.moving ? 0.3 : 1);
  if (s.moving) s.pose = gait(s.pose, s.x * -1 + 3, s.moving * 0.9); s.pose = breathe({ ...s.pose, lean: s.pose.lean + Math.sin(t * 41) * 0.9 * sh, aF: [s.pose.aF[0], s.pose.aF[1] + Math.sin(t * 47) * 4 * sh] }, t * 1.3, 0.6);
  return { ...s, ice: t < 9 ? 0 : cold * 0.98, snow: t < B.shatter ? clamp(seg(t, 5.5, 21) * 1.0) : 0, wind: bump(t, 17.18, 21.4, 0.4), nod: 0 };
}
const talkOf = (id, who, t, r = 0.3) => Math.max(0, ...BUB.filter(b => b.panel === id && b.who === who).map(b => bump(t, b.t - 0.25, b.fadeEnd + 0.3, r)));
function jesusTop(t) {
  const talk = talkOf('top', 'jesus', t), storm = bump(t, 17.18, 21.6, 0.5); let x = lerp(1.5, 1.32, sine(seg(t, 21.44, 22.3))) - 0.1 * talk + 0.02 * Math.sin(t * 0.9), p = blend(POSE.jStand, POSE.jOffer, talk);
  if (t >= B.walk) { const u = seg(t, B.walk, B.kneel), k = sine(seg(t, B.kneel - 0.08, B.kneel + 0.34)); x = lerp(1.32, 1.0, sine(u)); p = gait(POSE.jStand, x + 3, Math.sin(Math.PI * u) ** 0.5, 0); p = blend(p, POSE.jBreathe, k); p.lean += 5 * sine(seg(t, B.breath - 0.1, B.breath + 0.12)) - 6 * bump(t, B.breath - 0.22, B.breath + 0.02, 0.1); }
  if (t >= B.miracle) { const r = sine(seg(t, B.miracle + 0.3, B.miracle + 0.95)); x = lerp(1.0, 1.17, r); p = blend(p, POSE.jStand, r); p = blend(p, POSE.jBless, bump(t, B.shatter - 0.1, 30.6, 0.4)); p = blend(p, POSE.jOffer, 0.9 * talk); }
  return { pose: breathe(p, t + 0.6, 0.8), x, face: -1, sway: 0.12 + 0.75 * storm * (0.8 + 0.3 * Math.sin(t * 7)) * -0.35 + (t > B.walk && t < B.kneel ? 0.5 : 0), nod: (t > B.miracle ? 5 : 3) * talk * Math.sin(t * 5), snow: t < B.shatter ? 0.9 * seg(t, 6, 21) : 0, moving: 0 };
}
function jesusBottom(t) {
  const talk = talkOf('bottom', 'jesus', t), ph = (t % 4.3) / 4.3, tend = bump(ph, 0.5, 0.92, 0.12) * (1 - talk); let p = blend(blend(POSE.jSit, POSE.jTend, tend), POSE.jSitTalk, talk); p.aF = [p.aF[0], p.aF[1] + 8 * Math.sin(t * 6) * tend];
  return { pose: breathe(p, t, 0.8), x: 1.32, face: -1, sway: 0.1 + 0.05 * Math.sin(t * 1.3), nod: 5 * talk * Math.sin(t * 5.2) + 2 * Math.sin(t * 0.8), snow: 0, tend, y: 0 };
}
function youBottom(t) {
  let p = blend(POSE.sitWarm, POSE.sit, 0.5 + 0.5 * Math.sin(t * 1.7)), stick = null, bob = 0; const talk = talkOf('bottom', 'you', t, 0.18);
  if (t < 5.46) { p = blend(p, POSE.sitPoint, 0.6 * bump(t, -0.4, 2.0, 0.3)); p.lean += 4 * Math.sin(t * 2.3); }
  else if (t < 17.18) { p = blend(POSE.sit, { ...POSE.sit, lean: 5, aF: [60, 84], aB: [40, 74] }, sine(seg(t, 5.8, 6.3))); if (t > 5.95) stick = { rot: -11 + 5 * Math.sin(t * 1.9), toast: seg(t, 6, 13) }; if (t > 11.6 && t < 12.92) { p = blend(p, POSE.sitPoint, 0.55 * bump(t, 11.7, 13.0, 0.2)); bob = hopAt(t, 11.8, 12.9, 4, 30); } p.lean += 3 * Math.sin(t * 2.1); if (t > 14.6) p = blend(p, { ...POSE.sit, lean: -12, aF: [70, 150], aB: [30, 60] }, bump(t, 14.8, 16.6, 0.5)); if (t > 14.7) stick = null; }
  else if (t < 21.44) { const j = bump(t, 17.45, 18.75, 0.12); p = blend(POSE.sit, POSE.sitJump, j); p.lean += j * 4 * Math.sin(t * 38); bob = hopAt(t, 17.45, 18.0, 1, 120); p = blend(p, POSE.sitWarm, sine(seg(t, 18.9, 19.5))); p = blend(p, { ...POSE.sit, lean: -16, aB: [-60, -84] }, 0.9 * sine(seg(t, 19.7, 20.3))); p.aB = [p.aB[0], p.aB[1] + 12 * Math.sin(t * 8) * seg(t, 20.2, 20.6)]; }
  else { p = blend({ ...POSE.sit, lean: -16 }, POSE.sitSleep, sine(seg(t, 21.44, 22.0))); p.lean += 1.6 * Math.sin(t * 1.6); }
  p = { ...breathe(p, t, 0.7), bob }; return { pose: p, x: -1.2, face: 1, blanket: t < 5.5 ? 0 : 1, stick, nod: t > 21.44 ? -10 + 3 * Math.sin(t * 1.6) : 4 * talk * Math.sin(t * 7), ice: 0, snow: 0, wind: 0 };
}
// guests: [kind, arrive, from x, to x, z, scale, face]
const GUESTS = { bottom: [['rabbit', 8.72, -2.9, -0.44, 0.75, 1, 1], ['fox', 11.3, 3.0, 0.62, 0.95, 1, -1], ['deer', 13.0, 3.2, 2.02, -1.25, 0.96, -1], ['rabbit', 13.55, -3.0, -0.92, 0.98, 0.72, 1], ['bear', B.bear, -4.2, -1.78, -0.7, 1, 2], ['rabbit', 17.35, -3.2, -0.12, 1.12, 0.62, 1]],
  top: [['deer', B.guests - 0.25, 3.6, 1.95, -1.5, 0.96, -1], ['bear', B.guests - 0.15, -4.8, -2.3, -1.25, 0.95, 1], ['rabbit', B.guests, -2.8, -0.52, 0.85, 1, 1], ['fox', B.guests + 0.12, 2.9, 0.55, 0.95, 1, -1], ['rabbit', B.guests + 0.3, -3.0, -0.95, 1.05, 0.72, 1]] };
function guest(g, id, t) { let [kind, t0, xa, xb, z, sc, face] = g; const dur = kind === 'bear' ? 1.35 : kind === 'deer' ? 1.0 : 0.72, u = seg(t, t0, t0 + dur); if (t < t0) return null; const x = lerp(xa, xb, easeOut(u) * 0.35 + 0.65 * sine(u)), hop = kind === 'rabbit' ? Math.abs(Math.sin(u * Math.PI * 4)) * 0.3 * (u < 1 ? 1 : 0) : kind === 'fox' ? Math.abs(Math.sin(u * Math.PI * 4)) * 0.14 * (u < 1 ? 1 : 0) : kind === 'deer' ? Math.abs(Math.sin(u * Math.PI * 3)) * 0.2 * (u < 1 ? 1 : 0) : 0, idle = kind === 'rabbit' && u >= 1 ? Math.max(0, Math.sin(t * 2.3 + xb * 9) - 0.93) * 1.6 : 0;
  if (face === 2) { face = lerp(1, -1, sine(seg(t, t0 + 1.5, t0 + 2.0))); if (Math.abs(face) < 0.12) face = 0.12 * (Math.sign(face) || 1); } return { x, y: (id === 'bottom' && t > 21.44 && t < B.ret ? 0 : idle) + hop, z, sc, face, sleep: id === 'bottom' && t > 21.8 && kind !== 'deer' || (id === 'bottom' && kind === 'bear' && t > 19.6), up: kind === 'bear' ? 1 - sine(seg(t, t0 + dur + 0.15, t0 + dur + 0.8)) : 0, walk: x * 7 }; }
const DRAW = { rabbit: [drawRabbit, 260, 260], fox: [drawFox, 500, 330], deer: [drawDeer, 480, 620], bear: [drawBear, 760, 500] };

function stateFor(id, t) {
  const L = lookAt(id, t), top = id === 'top', heaven = top && t >= B.miracle, m = t - B.miracle, i = pillIndex(t);
  const melt = heaven ? 0.7 + 16 * easeOut(seg(m, 0.02, 1.5)) : top ? pw(t, [[0, 0.8], [8, 0.62], [17, 0.5], [21.4, 0.42], [25, 0.3], [40, 0.3]]) : (() => { const A = [0.95, 1.2, 1.5, 1.75, 1.95, 2.15]; return i ? lerp(A[i - 1], A[i], backOut(seg(t, PT[i], PT[i] + 1), 1)) : A[0]; })();
  return { L, heaven, fire: top ? fireTop(t) : fireBottom(t), you: top ? youTop(t) : youBottom(t), jes: top ? jesusTop(t) : jesusBottom(t), melt, meltG: heaven ? melt - 0.9 * Math.exp(-m * 2) : top ? 0 : Math.max(0, melt - 0.42) * (i ? 1 : 0), snowT: heaven ? 1 - sine(seg(t, B.shatter - 0.02, B.shatter + 0.35)) : 1, dome: top ? 0 : [1.75, 1.95, 2.1, 2.2, 2.35, 2.4][i], drift: top && !heaven ? seg(t, 9, 24) : 0 };
}

// ---------- one lit field per panel ----------
function buildWorld(id) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.1, 400), L = WD.makeLight(), w = { id, scene, cam, L };
  w.rt = new THREE.WebGLRenderTarget(1024, 1024, { depthBuffer: false }); w.sky = WD.makeSky(); w.ground = WD.makeGround(L, w.rt.texture); w.snow = WD.makeSnow(); w.veil = WD.makeVeil(); w.fire = WD.makeFire(14); w.grass = [WD.makeGrass(L, 15000, 0), WD.makeGrass(L, 15000, 1), WD.makeBells(L, 200, 0), WD.makeBells(L, 200, 1)];
  scene.add(w.sky, w.ground, w.snow, w.veil, w.fire, ...w.grass); w.cut = [];
  const put = (tx, ww, hh, x, z, order, o = {}) => { const m = WD.lit(L, ww, hh, tx, { order, ...o }); m.position.set(x, hh / 2 + (o.abs ? 0 : hgt(x, z)) + (o.y ?? 0), z); if (o.flip) { m.scale.x = -1; m.material.uniforms.uFlip.value = -1; } scene.add(m); w.cut.push({ m, kind: o.kind || 'prop' }); return m; };
  w.far = [put(ridge, 150, 21, 4, -95, -60, { kind: 'far', abs: 1, y: -1, puff: 0 }), put(treeA, 95, 10.5, -5, -58, -59, { kind: 'line', abs: 1, y: 1.2, puff: 0 }), put(treeB, 62, 7.6, 7, -36, -58, { kind: 'line2', abs: 1, y: 0.6, puff: 0 })];
  const R = rng(id === 'top' ? 31 : 32), tr = []; for (let i = 0; i < 26; i++) { const z = -7 - R() * 14, x = (R() - 0.5) * 2 * (3.2 - z * 0.42); if (Math.abs(x) < 1.5 - z * 0.05) continue; tr.push([x, z, 2.3 + R() * 1.6]); }
  tr.push([-3.05, -2.3, 4.6], [3.1, -2.6, 4.8], [-2.45, -5.0, 3.5], [2.35, -5.7, 3.7], [-4.2, -4.3, 5.0], [4.3, -4.8, 4.8], [-1.35, -9.5, 2.7], [1.25, -10.5, 2.5]);
  w.pines = tr.sort((a, b) => a[1] - b[1]).map(([x, z, h], i) => put(PINES[i % 4][0], h * 0.605, h, x, z, -40 + i * 0.5, { map2: PINES[i % 4][1], shadow: z > -7, sway: 0.03, y: -0.1, puff: 0.16, flip: i % 3 === 0, rim: 0.75 }));
  if (id === 'top') put(stumpT, 0.62, 0.62, -2.35, -0.95, -3, { shadow: 1, ink: 0.022, y: -0.06 }); else { put(seatT, 1.05, 0.47, -1.24, -0.12, 11, { shadow: 1, ink: 0.025, y: -0.03 }); put(seatT, 1.05, 0.47, 1.36, -0.12, 11, { shadow: 1, ink: 0.025, y: -0.03, flip: 1 }); }
  put(rocksB, 1.8, 0.52, 0, FZ - 0.18, 12, { y: -0.12, puff: 0.02 }); put(rocksF, 1.8, 0.52, 0, FZ + 0.18, 16, { y: -0.3, puff: 0.02, shadow: 1 });
  const lc = canvas(900, 420), lt = tex(lc); w.logs = { x: lc.getContext('2d'), t: lt, m: put(lt, 900 / 430, 420 / 430, 0, FZ + 0.02, 13, { y: -0.085, ink: 0.018, puff: 0.03 }) };
  if (id === 'top') { const sc = canvas(480, 300), st = tex(sc); w.sled = { x: sc.getContext('2d'), t: st, m: put(st, 1.2, 0.75, -1.6, 0.18, 15, { shadow: 1, ink: 0.024, kind: 'sled' }) }; }
  w.drifts = [[1.9, 0.5, -1.75, 1.75, 33, 1], [2.1, 0.5, 1.9, 1.95, 33, 2], [1.35, 0.36, -0.92, 0.3, 26, 3], [1.2, 0.3, 1.42, 0.3, 26, 1]].map(([a, b, x, z, o, s], i) => { const m = put(DRIFT[s - 1], a, b, x, z, o, { kind: 'drift', y: -0.07, puff: 0.04 }); m.userData.k = i; m.userData.h = b; return m; });
  w.guests = GUESTS[id].map((g, i) => { const [fn, cw, ch] = DRAW[g[0]], c = canvas(cw, ch), tx = tex(c), m = WD.lit(L, cw / K, ch / K, tx, { order: g[4] < -1 ? 4 : g[4] < 0 ? 9 : 27 + g[4], shadow: 1, ink: 0.026, puff: 0.06, boost: 1.05 }), gr = new THREE.Group(); m.position.set(0, ch / 2 / K - 30 / K, 0); gr.add(m); scene.add(gr); return { g, fn, c, x: c.getContext('2d'), t: tx, m, gr, cw, ch }; });
  w.jes = WD.charPlane(L, 18); w.you = WD.charPlane(L, 20); scene.add(w.jes.g, w.you.g);
  w.casters = []; scene.traverse(o => { if (o.userData.shadow) { o.layers.enable(1); w.casters.push(o); } }); return w;
}
const ridge = WD.ridge(3), treeA = WD.treeline(5), treeB = WD.treeline(9), PINES = [11, 12, 13, 14].map(s => [WD.pine(s, 1), WD.pine(s, 0)]), stumpT = WD.stump(), seatT = WD.seat(), rocksB = WD.rocks(1), rocksF = WD.rocks(0), DRIFT = [1, 2, 3].map(WD.drift);
const shadowCam = new THREE.Camera(); shadowCam.layers.set(1);
const set = (u, k, c) => u[k].value.set(...c);

function camFor(id, t, st) {
  let f = 1, x = 0.02 * Math.sin(t * 0.55), q = 0.13; const top = id === 'top';
  if (!top) { f = 1.06 + 0.05 * sine(seg(t, 8.66, 9.6)) + 0.09 * sine(seg(t, 12.92, 14)) + 0.06 * sine(seg(t, 17.18, 18.2)); }
  else if (t < B.miracle) { f = 1.05 - 0.05 * bump(t, 13, 17.2, 0.6) - 0.14 * sine(seg(t, 21.8, 24.6)); const u = sine(seg(t, B.takeover, B.takeover + 0.5)); f = lerp(f, 1.4, u); f -= 0.24 * sine(seg(t, 26.7, 27.9)); q = lerp(0.13 + 0.03 * sine(seg(t, 21.8, 24.6)), 0.25, u); x += lerp(0, 0.08, u); }
  else { const m = t - B.miracle, r = easeOut(seg(t, B.ret, B.ret + 0.45)); f = lerp(1.16, 1.72, easeOut(m / 0.75)) + 0.035 * Math.max(0, m - 0.75); q = lerp(0.25, 0.19, easeOut(m / 0.75)); x = lerp(0.08, 0, easeOut(m / 0.7)); f = lerp(f, 1.24 - 0.05 * sine(seg(t, B.ret + 0.3, 33.4)), r); q = lerp(q, 0.13, r); }
  let amp = 0; const hit = (t0, a, d) => { if (t >= t0 && t < t0 + d) amp += a * (1 - (t - t0) / d); };
  if (top) { hit(B.miracle, 0.07, 0.75); hit(B.shatter, 0.035, 0.35); hit(B.guests, 0.02, 0.3); hit(B.sled, 0.045, 0.4); B.logs.forEach(l => hit(l, 0.014, 0.25)); hit(B.die, 0.018, 0.3); amp += 0.008 * bump(t, 17.3, 21.3, 0.5); if (t >= B.miracle) for (const [b, a] of [[B.shatter, 0.05], [B.guests, 0.035]]) if (t >= b) f *= 1 - a * Math.exp(-(t - b) * 5); if (t >= B.sled && t < 13) f *= 1 - 0.06 * Math.exp(-(t - B.sled) * 4); } else { hit(B.bear + 0.2, 0.018, 0.9); }
  if (t < B.takeover) PT.slice(1).forEach(p => { if (t >= p) f *= 1 - 0.05 * Math.exp(-(t - p) * 5); });
  return { f, q, x: x + amp * Math.sin(t * 71), dy: amp * Math.cos(t * 83) };
}
function project(w, x, y, z) { const c = w.pc, s = c.ph / 2 / (TAN * (c.z - z)); return [W / 2 + (x - c.x) * s, c.y0 + c.ph / 2 - (y - c.y) * s + c.shift * c.ph / 2, s]; }
const handWorld = (x, face, p) => [x + face * (p[0] - HIPX) / K, (GROUND - p[1]) / K];
const sledAt = t => { // sits by YOU, is dragged up, hurled in, burns
  if (t < 9.95) return { x: -1.6, y: 0, r: 0, s: 1 }; if (t < 10.45) { const u = sine(seg(t, 9.95, 10.45)); return { x: lerp(-1.6, -1.06, u), y: 2.0 * u, r: 0.12 * u, s: 1, held: u }; } if (t < RELEASE) { const u = sine(seg(t, 10.55, RELEASE)); return { x: lerp(-1.06, -0.8, u), y: 2.0 + 0.1 * Math.sin(u * 3), r: lerp(0.12, 0.28 - 0.5 * easeIn(u), u), s: 1, held: 1 }; }
  if (t < B.sled) { const u = seg(t, RELEASE, B.sled); return { x: lerp(-0.8, 0.02, u), y: lerp(2.05, 0.1, u * u) + 0.35 * Math.sin(u * Math.PI), r: -0.22 - 0.9 * u, s: lerp(1, 0.86, u) }; } if (t < B.sled + 1.0) { const u = seg(t, B.sled, B.sled + 1.0); return { x: 0.02, y: 0.1 - 0.15 * u, r: -1.12, s: lerp(0.86, 0.55, u), burn: u }; } return null; };
const sledLogs = t => 3 - B.logs.filter(l => t >= l - 1.12).length;

function updateWorld(w, t, st, rect) {
  const ph = rect.y1 - rect.y0, { c, n } = st.L, L = w.L, cm = camFor(w.id, t, st), D = DIST * cm.f, yc = 1.75 * cm.f * (1 - 2 * cm.q) + cm.dy, shift = (yc - CAMY) / (TAN * D), F = st.fire, top = w.id === 'top';
  w.pc = { ph, y0: rect.y0, x: cm.x, y: CAMY, z: D, shift, f: cm.f }; w.cam.aspect = W / ph; w.cam.position.set(cm.x, CAMY, D); w.cam.updateProjectionMatrix(); w.cam.projectionMatrix.elements[9] = shift; w.cam.projectionMatrixInverse.copy(w.cam.projectionMatrix).invert();
  const hor = 0.5 - shift / 2, sm = skyMotion(t), su = w.sky.material.uniforms, fc = mix3([1.0, 0.56, 0.24], [1.0, 0.74, 0.38], F.gold).map(v => v * F.I * (st.heaven ? 1.05 : 1.75)), i = pillIndex(t);
  for (const [k, v] of [['cTop', 'top'], ['cMid', 'mid'], ['cHor', 'hor'], ['cCloud', 'cloud'], ['cAu1', 'au1'], ['cAu2', 'au2']]) set(su, k, c[v]);
  su.uHor.value = hor; su.uAsp.value = W / ph; su.uT.value = t; su.uTS.value = sm.spin; su.uCloud.value = n.cloud; su.uAur.value = n.aur * (st.heaven ? 0.35 + 0.65 * seg(t, B.miracle + 0.2, B.shatter + 0.3) : 1); su.uStars.value = n.stars; su.uMoonP.value.set(sm.moon[0], ph > 1200 ? 0.8 : sm.moon[1] + 0.02); su.uMoonA.value = n.moonA; su.uScale.value = ph > 1200 ? lerp(1, 1.5, seg(ph, 1200, 1920)) : 1; su.uGold.value = st.heaven ? 0.2 + 0.6 * Math.exp(-(t - B.miracle) * 1.5) : 0.1 * F.I * (top ? 0.8 : 1);
  const warmHaze = 0.09 * Math.min(F.I, 2), haze = c.hor.map((v, k) => lerp(v, c.mid[k], 0.45) + warmHaze * [1, 0.5, 0.2][k]);
  set(L, 'uAmb', c.amb.map(v => v * (st.heaven ? 0.85 : lerp(0.66, 0.95, top ? seg(t, 21.4, 22.4) : 0)))); set(L, 'uFC', fc); set(L, 'uMoonC', c.moon.map(v => v * n.moonA * 0.62)); set(L, 'uHaze', haze); L.uF.value.set(FX0 + 0.05 * Math.sin(t * 17) * Math.min(1, F.s) + F.lean * 0.25, clamp(0.34 + 0.55 * F.s, 0.34, 1.75) + 0.05 * Math.sin(t * 23.3), FZ + 0.04 * Math.sin(t * 19.1)); L.uFall.value = st.heaven ? 0.15 : lerp(0.42, 0.26, clamp(F.s / 1.4)); L.uT.value = t; L.uWind.value = n.wind; L.uMelt.value = st.melt; L.uMeltG.value = st.meltG; L.uSnow.value = st.snowT;
  const gu = w.ground.material.uniforms; gu.uShadow.value = clamp(F.I * 1.1) * 0.92; gu.uTrack.value = top && !st.heaven ? 1 - 0.8 * seg(t, 17.5, 20.5) : 0; gu.uHazeN.value = n.hz; gu.uCoal.value = F.heat * (top ? 0.8 : 1);
  const bl = gu.uBlob.value; bl[0].set(st.you.x, 0.02, 0.36); bl[1].set(st.jes.x, 0.02, 0.36); bl[2].set(FX0, FZ, 0.01); for (let k = 3; k < 8; k++) bl[k].set(0, 0, 0);
  for (const g of w.grass) g.visible = st.meltG > 0.3;
  for (const { m, kind } of w.cut) { const u = m.material.uniforms, z = m.position.z; if (kind === 'far') { u.uHz.value = 0.42; } else if (kind === 'line') { u.uHz.value = 0.6; u.uBoost.value = 0.34; } else if (kind === 'line2') { u.uHz.value = 0.42; u.uBoost.value = 0.24; } else u.uHz.value = 1 - Math.exp(-Math.max(D - z - 9, 0) / (n.hz * 1.35)); }
  w.pines.forEach((m, k) => { if (st.heaven) { const e = t - B.shatter; m.rotation.z = e > 0 ? 0.05 * Math.exp(-e * 3) * Math.sin(e * 22 + k) : 0; } });
  w.drifts.forEach((m, k) => { const g = k < 2 ? (st.heaven ? 1 - seg(t, B.miracle, B.miracle + 0.5) : top ? 0.55 + 0.6 * st.drift : 0.5) : top ? st.drift * (t >= B.walk && k === 3 ? 1 - seg(t, B.walk, B.walk + 0.4) : 1) : 0; m.visible = g > 0.03; m.scale.y = Math.max(0.01, g); m.position.y = m.userData.h / 2 * g - 0.07; });
  // logs, sled, flame
  { const x = w.logs.x; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 900, 420); x.translate(450, 372); drawFireLogs(x, { heat: F.heat, burn: F.burn, snow: F.snow, t, n: 5 }); w.logs.t.needsUpdate = true; w.logs.m.material.uniforms.uSelf.value = 0.25 * clamp(F.heat); }
  if (w.sled) { const s = st.heaven ? null : sledAt(t), m = w.sled.m; m.visible = !!s; if (s) { const x = w.sled.x; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 480, 300); x.translate(230, 270); drawSled(x, sledLogs(t), 0.7 * seg(t, 3, 9.6) * (t < 9.95 ? 1 : 0)); w.sled.t.needsUpdate = true; m.position.set(s.x, 0.375 * s.s + s.y - 0.07, s.burn !== undefined ? FZ + 0.03 : 0.18); m.rotation.z = s.r; m.scale.setScalar(s.s); m.material.uniforms.uOp.value = s.burn ? 1 - easeIn(s.burn) : 1; m.renderOrder = s.burn !== undefined ? 13.5 : s.held || s.y > 0.2 ? 22 : 15; if (s.held) w.sledHeld = 1; } }
  const f = w.fire, fu = f.material.uniforms; f.visible = F.s > 0.03; { const hh = F.s * 1.16, ww = Math.pow(F.s, 0.72) * 1.42 * F.wide * (F.s < 0.3 ? 0.9 : 1); f.scale.set(ww, hh, 1); f.position.set(FX0, 0.02 + hh / 2, FZ + 0.03); fu.uT.value = t; fu.uLean.value = F.lean; fu.uGold.value = F.gold; fu.uTall.value = clamp(hh / ww * 0.8, 0.8, 2.2); fu.uFoot.value = Math.min(0.045, 0.05 / hh); fu.uRag.value = 1 + 0.6 * bump(t, 17.18, 21.4, 0.4) * (top ? 1 : 0.3); fu.uA.value = seg(F.s, 0.03, 0.09); }
  // weather
  const sn = w.snow.material.uniforms, fi = clamp(t * FPS, 0, N), i0 = Math.floor(fi), tv = TRAVEL[w.id]; sn.uX.value = tv.X[i0]; sn.uY.value = tv.Y[i0]; sn.uSp.value.set(n.vx, -n.vy); sn.uAmt.value = n.snow; sn.uDome.value = st.dome; sn.uT.value = t; sn.uF.value.copy(L.uF.value); set(sn, 'uFC', fc); set(sn, 'uCol', c.amb.map((v, k) => v * 0.85 + [0.14, 0.18, 0.25][k])); sn.uFall.value = 0.3; w.snow.visible = n.snow > 0.01;
  const vu = w.veil.material.uniforms, hp = project(w, FX0, 0.75, FZ); vu.uT.value = t; vu.uStorm.value = n.storm; vu.uAsp.value = W / ph; vu.uMist.value = n.mist; set(vu, 'uCol', mix3(c.hor, [0.85, 0.92, 1], 0.3)); vu.uHole.value.set(hp[0] / W, 1 - (hp[1] - rect.y0) / ph, st.dome * hp[2] / ph * 0.98); w.veil.visible = n.storm > 0.01 || n.mist > 0.01;
  // cast
  const draw = (cp, s, fn, o) => { cp.x.setTransform(1, 0, 0, 1, 0, 0); cp.x.clearRect(0, 0, CW, CH); const r = fn(cp.x, s.pose, o); cp.t.needsUpdate = true; cp.g.position.x = s.x; const fa = Math.abs(s.face) < 0.12 ? 0.12 * (Math.sign(s.face) || 1) : s.face; cp.g.scale.x = fa; cp.m.material.uniforms.uFlip.value = Math.sign(fa); r.wx = q => handWorld(s.x, fa, q); r.face = fa; return r; };
  w.rYou = draw(w.you, st.you, drawYou, { t, ...st.you }); w.rJes = draw(w.jes, st.jes, drawJesus, { t, ...st.jes }); w.jes.m.material.uniforms.uBoost.value = top && !st.heaven ? 1.18 + 0.5 * seg(t, 21.5, 26) : 1.12;
  let bi = 3; w.guests.forEach(q => { const s = guest(q.g, w.id, t); q.gr.visible = !!s; if (!s) return; const x = q.x; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, q.cw, q.ch); x.translate(q.g[0] === 'bear' ? 340 : q.g[0] === 'deer' ? 200 : q.g[0] === 'fox' ? 290 : 110, q.ch - 30); q.fn(x, t + q.g[2], s); q.t.needsUpdate = true; q.gr.position.set(s.x, hgt(s.x, s.z) + s.y, s.z); q.gr.scale.set(s.sc * s.face, s.sc, 1); q.m.material.uniforms.uFlip.value = Math.sign(s.face); if (bi < 8) bl[bi++].set(s.x, s.z + 0.02, (q.g[0] === 'bear' ? 0.62 : 0.24) * s.sc); });
}
function renderWorld(w, rect) {
  const mats = w.casters.map(m => m.material); w.casters.forEach(m => { m.material = m.userData.shadow; }); renderer.setRenderTarget(w.rt); renderer.clear(); renderer.render(w.scene, shadowCam); w.casters.forEach((m, i) => { m.material = mats[i]; });
  const ph = rect.y1 - rect.y0, vy = H - rect.y1; renderer.setRenderTarget(null); renderer.setViewport(0, vy, W, ph); renderer.setScissor(0, vy, W, ph); renderer.setScissorTest(true); renderer.render(w.scene, w.cam); renderer.setScissorTest(false);
}

// ---------- 2D effects, projected from the 3D field ----------
const GLOW = (() => { const c = canvas(256, 256), x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(0.25, 'rgba(255,220,150,0.5)'); g.addColorStop(0.6, 'rgba(255,200,120,0.12)'); g.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return c; })();
const glowAt = (x, p, r, a) => { if (a <= 0.004) return; x.save(); x.globalCompositeOperation = 'screen'; x.globalAlpha = clamp(a); x.drawImage(GLOW, p[0] - r, p[1] - r, r * 2, r * 2); x.restore(); };
const star = (x, cx, cy, r, a, col = '#fff8dc') => { if (a <= 0) return; x.save(); x.globalAlpha = clamp(a); x.fillStyle = col; x.beginPath(); x.moveTo(cx, cy - r); x.quadraticCurveTo(cx, cy, cx + r * 0.7, cy); x.quadraticCurveTo(cx, cy, cx, cy + r); x.quadraticCurveTo(cx, cy, cx - r * 0.7, cy); x.quadraticCurveTo(cx, cy, cx, cy - r); x.fill(); x.restore(); };
const SOFT = (() => { const c = canvas(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.5, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; })();
const COLD = (() => { const c = canvas(128, 128), x = c.getContext('2d'); x.drawImage(SOFT, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#b9c6de'; x.fillRect(0, 0, 128, 128); return c; })();
const puff = (x, img, p, r, a) => { if (a <= 0.004) return; x.globalAlpha = clamp(a); x.drawImage(img, p[0] - r, p[1] - r, r * 2, r * 2); x.globalAlpha = 1; };
function sparks(x, P, t, n, rate, hgtU, spread, seed, size, lean, gold = 0) { const R = rng(seed); x.save(); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const sp = rate * (0.6 + R() * 0.8), u = (t * sp + R()) % 1, a = R() * 6.283, w = R(), z = FZ + (R() - 0.3) * 0.5, px = FX0 + Math.cos(a) * 0.12 + (Math.sin(t * (2 + w * 3) + a * 3) * 0.12 + Math.cos(a) * spread) * u + lean * u * u * 2.2, p = P(px, 0.25 + u * hgtU * (0.6 + 0.6 * w), z), r = size * (0.6 + w) * p[2] * (1 - u * 0.6), al = Math.sin(Math.PI * Math.min(1, u * 1.15)) * (0.55 + 0.45 * Math.sin(t * 19 + i * 2)); if (al <= 0) continue; x.fillStyle = `rgba(255,${gold ? 214 : Math.round(200 - u * 110)},${gold ? 120 : Math.round(90 - u * 70)},${al})`; x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fill(); x.fillStyle = `rgba(255,150,50,${al * 0.18})`; x.beginPath(); x.arc(p[0], p[1], r * 3.2, 0, 7); x.fill(); } x.restore(); }
function burst(x, P, e, n, o) { if (e < 0 || e > o.d) return; const R = rng(o.seed); x.save(); if (!o.solid) x.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const a = -Math.PI * (o.fan ? R() : 2 * R()), v = o.v * (0.35 + R() * 0.9), u = e * (0.8 + R() * 0.4), k = 1 - e / o.d, p = P(o.x + Math.cos(a) * v * u, o.y - Math.sin(a) * v * u - (o.g ?? 1.6) * u * u, o.z ?? 0.1); o.draw(x, p, k, i, a + e * 6 * (R() - 0.5) * 4, R()); } x.restore(); }
const dot = (r, g, b, s) => (x, p, k, i, a, w) => { x.fillStyle = `rgba(${r},${g},${b},${k})`; x.beginPath(); x.arc(p[0], p[1], s * (0.5 + w) * p[2] * (0.4 + 0.6 * k), 0, 7); x.fill(); };
const shard = (x, p, k, i, a, w) => { const s = (0.035 + 0.06 * w) * p[2]; x.save(); x.translate(p[0], p[1]); x.rotate(a); x.globalAlpha = clamp(k * 1.6); x.fillStyle = ['#e9fbff', '#a9e4ff', '#6fc4f2'][i % 3]; x.strokeStyle = 'rgba(30,60,110,0.6)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(-s, -s * 0.5); x.lineTo(s * 0.4, -s * 0.8); x.lineTo(s, s * 0.35); x.lineTo(-s * 0.3, s * 0.7); x.closePath(); x.fill(); x.stroke(); x.restore(); };
function breathCloud(x, P, from, dir, t, t0, d, img, a0, reach) { const e = (t - t0) / d; if (e < 0 || e > 1) return; const R = rng(Math.round(t0 * 100)); for (let i = 0; i < 12; i++) { const u = clamp(e * 1.25 - i * 0.02), p = P(from[0] + dir * (0.06 + reach * easeOut(u) * (0.5 + 0.5 * R())), from[1] - 0.05 + (R() - 0.5) * 0.12 * (1 + u * 2) + 0.1 * u, 0.15); puff(x, img, p, (0.05 + 0.13 * u) * p[2], a0 * Math.sin(Math.PI * Math.min(1, u + 0.05)) * (1 - e * 0.5)); } }
function drawFx(x, w, t, st, rect) {
  const top = w.id === 'top', { you, jes, fire: F } = st, P = (a, b, c = 0.1) => project(w, a, b, c), heaven = st.heaven; x.save(); x.beginPath(); x.rect(0, rect.y0, W, rect.y1 - rect.y0); x.clip();
  const fp = P(FX0 + F.lean * 0.2, 0.3 + F.s * 0.35, FZ), hy = w.rYou.wx(w.rYou.s.head), hj = w.rJes.wx(w.rJes.s.head);
  // light in the air round the fire, and round Him
  glowAt(x, fp, (0.55 + 1.35 * Math.sqrt(F.s)) * fp[2] * (heaven ? 1.15 : 1), clamp(0.5 * F.I) * (1 + flick(t) * 2) * (heaven ? 0.4 : 0.85)); const jp = P(jes.x, 1.15); glowAt(x, jp, 1.25 * jp[2], heaven ? 0.2 : top ? 0.15 + 0.38 * sine(seg(t, 21.6, 26.4)) : 0.14);
  // halo
  { const m = w.rJes.headM.transformPoint(new DOMPoint(...w.rJes.halo)), q = w.rJes.wx([m.x, m.y]), p = P(q[0], q[1] + 0.008 * Math.sin(t * 2.4), 0), r = HEADR / K * p[2], a = Math.atan2(w.rJes.headM.b, w.rJes.headM.a) * Math.sign(w.rJes.face); x.save(); x.translate(p[0], p[1]); x.rotate(a - 0.03); x.shadowColor = 'rgba(255,206,96,1)'; x.shadowBlur = 24; x.strokeStyle = '#ffdc80'; x.lineWidth = 0.13 * r; x.beginPath(); x.ellipse(0, 0, 1.06 * r, 0.25 * r, 0, 0, 7); x.stroke(); x.stroke(); x.shadowBlur = 0; x.strokeStyle = '#fffbe0'; x.lineWidth = 0.045 * r; x.stroke(); x.restore(); }
  // sparks
  if (F.s > 0.07) sparks(x, P, t, heaven ? 150 : Math.round(10 + 34 * Math.min(1.7, F.s)), heaven ? 0.5 : 0.62, heaven ? 4.6 : 0.6 + F.s * 1.35, heaven ? 1.7 : 0.22, top ? 5 : 6, heaven ? 0.013 : 0.0085, F.lean, F.gold > 0.5);
  if (top && !heaven) { // dying: smoke takes over as the flame goes
    const sm = clamp(1 - F.s * 2.6) * seg(t, 5, 13) * (t < B.breath ? 1 : 1 - seg(t, B.breath, B.breath + 0.3)), wx = lerp(0.12, 1.9, bump(t, 17.18, 21.4, 0.5)) + 0.5 * bump(t, 12, 17.2, 0.5); if (sm > 0) { const R = rng(21); for (let i = 0; i < 20; i++) { const u = (t * 0.3 + i / 20) % 1, p = P(FX0 + 0.07 * Math.sin(u * 7 + t * 1.2 + i * 0.2) + wx * u * u, 0.24 + u * 1.75, FZ + 0.05); puff(x, COLD, p, (0.045 + 0.17 * u) * p[2] * (0.8 + R() * 0.5), 0.36 * sm * Math.sin(Math.PI * Math.sqrt(u))); } }
    // his breath: shivers, then blowing on the coals
    for (let k = Math.max(0, Math.floor((t - 1.6) / 1.45)); k <= Math.floor(t / 1.45); k++) { const t0 = k * 1.45 + 0.4; if (t0 > 5 && t0 < 27.5 && !(t0 > 12.9 && t0 < 21.6)) breathCloud(x, P, [hy[0] + 0.13, hy[1] - 0.03], 1, t, t0, 1.1, SOFT, 0.17, 0.42); } for (const b of B.blows) breathCloud(x, P, [hy[0] + 0.13, hy[1] - 0.02], 1, t, b - 0.12, 0.75, SOFT, 0.34, 0.66);
    B.logs.forEach((l, i) => { if (t > l - 0.2 && t < l) { const u = seg(t, l - 0.2, l), p = P(lerp(-0.5, 0, u), lerp(1.25, 0.25, u * u) + 0.16 * Math.sin(u * 3.14), 0), s = p[2] / K; x.save(); x.translate(p[0], p[1]); x.scale(s, s); x.rotate(0.2 + u * 5); drawLog(x, 160, 23); x.restore(); } burst(x, P, t - l, 46, { d: 0.75, v: 2.1, x: 0, y: 0.35, z: FZ, fan: 1, seed: 40 + i, draw: dot(255, 176, 70, 0.012) }); });
    burst(x, P, t - B.sled, 130, { d: 1.15, v: 3.3, x: 0, y: 0.4, z: FZ, fan: 1, seed: 51, draw: dot(255, 170, 64, 0.016) }); for (const b of B.blows) burst(x, P, t - b - 0.1, 16, { d: 0.6, v: 1.3, x: 0.1, y: 0.25, z: FZ, fan: 1, seed: Math.round(b * 10), draw: dot(255, 150, 50, 0.009) });
    // the last ember, beating like a heart; then nothing
    if (t > 21.6 && t < B.die + 0.02) { const beat = Math.max(0, Math.sin((t - 21.5) * 4.4)) ** 3, k = (1 - 0.55 * seg(t, 21.6, B.die - 0.3)) * (0.62 + 0.38 * beat) * (1 - easeIn(seg(t, B.die - 0.24, B.die))), p = P(0.02, 0.19, FZ + 0.2); glowAt(x, p, 1.25 * p[2], k); glowAt(x, p, 0.5 * p[2], k); x.fillStyle = `rgba(255,110,24,${k})`; x.beginPath(); x.ellipse(p[0], p[1], 0.075 * p[2], 0.048 * p[2], 0, 0, 7); x.fill(); x.fillStyle = `rgba(255,232,170,${k})`; x.beginPath(); x.ellipse(p[0], p[1], 0.044 * p[2], 0.026 * p[2], 0, 0, 7); x.fill(); }
    if (t > B.walk) for (let i = 0; i < 4; i++) { const e = t - B.walk - 0.1 - i * 0.18; if (e < 0) continue; const p = P(1.3 - i * 0.11, 0.0, 0.2 + (i % 2) * 0.14), k = Math.min(1, e / 0.2); x.save(); x.translate(p[0], p[1]); x.scale(1, 0.34); glowAt(x, [0, 0], 0.2 * p[2], 0.95 * k); x.fillStyle = `rgba(255,226,150,${0.8 * k})`; x.beginPath(); x.ellipse(0, 0, 0.075 * p[2], 0.07 * p[2], 0, 0, 7); x.fill(); x.restore(); }
    // His breath: a stream of gold into the ash
    if (t > B.breath) { const a = [hj[0] - 0.15, hj[1] - 0.05], b = [0.03, 0.2], R = rng(8), on = seg(t, B.breath, B.breath + 0.12), off = 1 - seg(t, B.miracle - 0.16, B.miracle - 0.04); x.save(); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 260; i++) { const u = ((t - B.breath) * (1.5 + R()) + R()) % 1, d = R() - 0.5, r0 = R(); if ((t - B.breath) * 2.2 < u) continue; const p = P(lerp(a[0], b[0], u) + d * 0.2 * Math.sin(u * 3.14), lerp(a[1], b[1], u * u * 0.6 + u * 0.4) + 0.09 * Math.sin(u * 8 + d * 9 + t * 5) * Math.sin(u * 3.14), 0.15), al = on * Math.max(off, 0) * Math.sin(Math.PI * Math.min(1, u * 1.1)); x.fillStyle = i % 5 ? `rgba(255,170,58,${0.5 * al})` : `rgba(255,236,170,${0.9 * al})`; x.beginPath(); x.arc(p[0], p[1], (0.004 + 0.0075 * r0) * p[2], 0, 7); x.fill(); } x.restore(); for (let i = 0; i < 6; i++) { const u = i / 5, p = P(lerp(a[0], b[0], u), lerp(a[1], b[1], u), 0.15); glowAt(x, p, (0.2 + 0.1 * u) * p[2], 0.5 * on * Math.max(off, 0)); } const g = sine(seg(t, B.breath + 0.1, B.miracle - 0.08)), k = 1 - 0.55 * seg(t, B.miracle - 0.1, B.miracle), p = P(0, 0.22, FZ + 0.2); glowAt(x, p, (0.4 + 0.9 * g) * p[2], g * k); star(x, p[0], p[1], 0.36 * p[2] * g * k, g, '#fffbe6'); }
  }
  if (top && t > 17.18 && t < 21.7) { const k = bump(t, 17.18, 21.6, 0.4), R = rng(12); for (let i = 0; i < 60; i++) { const v = 1.1 + R() * 1.2, u = (t * v + R()) % 1, y = rect.y0 + (rect.y1 - rect.y0) * R() + u * 90, l = 40 + R() * 130, px = u * 1400 - 160; x.strokeStyle = `rgba(235,244,255,${(0.1 + R() * 0.3) * k})`; x.lineWidth = 1.5 + R() * 4; x.beginPath(); x.moveTo(px, y); x.lineTo(px - l, y - l * 0.2); x.stroke(); } }
  // bottom: the hand that tends it, and the one asleep
  if (!top) { if (jes.tend > 0.4) sparks(x, P, t * 1.5, 18, 0.9, 2.2, 0.5, 71, 0.011, 0, 1); PT.slice(1).forEach((p0, j) => burst(x, P, t - p0, 60, { d: 0.95, v: 2.3, x: 0, y: 0.5, z: FZ, fan: 1, seed: 60 + j, draw: dot(255, 200, 96, 0.013) }));
    if (t > 22.0) for (let i = 0; i < 3; i++) { const u = ((t - 22) * 0.42 + i / 3) % 1; if ((t - 22) * 0.42 < 1 && (t - 22) * 0.42 + i / 3 - 1 < 0 && i) continue; const p = P(hy[0] + 0.18 + 0.32 * u + 0.05 * Math.sin(u * 9), hy[1] + 0.12 + 0.55 * u, 0.1); x.save(); x.globalAlpha = Math.sin(Math.PI * u); x.font = `${(0.11 + 0.1 * u) * p[2]}px Anton`; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 9; x.strokeStyle = '#1b1524'; x.strokeText('Z', p[0], p[1]); x.fillStyle = '#fff'; x.fillText('Z', p[0], p[1]); x.restore(); }
    if (you.blanket && t < 6.2) burst(x, P, t - 5.5, 16, { d: 0.6, v: 1.3, x: you.x, y: 0.9, g: 0.5, seed: 3, draw: (c, p, k, i) => star(c, p[0], p[1], 0.09 * p[2] * k, k) }); }
  if (heaven) { // eruption: shock rings, thrown snow, light shafts; then embers become stars
    const e = t - B.miracle, c0 = P(0, 0.6 + 1.6 * easeOut(e / 0.7), FZ); x.save(); x.globalCompositeOperation = 'lighter'; x.translate(c0[0], c0[1]); const ra = 0.42 * Math.exp(-e * 1.5) + 0.045; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + t * 0.12 + Math.sin(i * 5) * 0.12, l = 2300, wd = 0.045 + 0.035 * Math.sin(i * 3.7 + t * 2); const g = x.createRadialGradient(0, 0, 60, 0, 0, l * 0.62); g.addColorStop(0, `rgba(255,214,120,${ra * 0.7})`); g.addColorStop(1, 'rgba(255,190,90,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a - wd) * l, Math.sin(a - wd) * l); x.lineTo(Math.cos(a + wd) * l, Math.sin(a + wd) * l); x.fill(); } x.restore(); glowAt(x, c0, (1.8 + e) * c0[2], 0.95 * Math.exp(-e * 1.8));
    for (let i = 0; i < 3; i++) { const u = seg(e, i * 0.1, 0.85 + i * 0.1); if (u > 0 && u < 1) { const p = P(0, 0.02, FZ), r = easeOut(u) * 4.2 * p[2]; x.strokeStyle = `rgba(255,232,160,${0.85 * (1 - u)})`; x.lineWidth = 20 * (1 - u) + 1; x.beginPath(); x.ellipse(p[0], p[1], r, r * 0.17, 0, 0, 7); x.stroke(); } }
    burst(x, P, e, 150, { d: 1.2, v: 4.2, x: 0, y: 0.2, z: 0.2, fan: 1, g: 2.2, solid: 1, seed: 81, draw: (c, p, k, i, a, w) => puff(c, SOFT, p, (0.05 + 0.13 * w) * p[2] * (1.5 - k * 0.5), 0.85 * k) }); burst(x, P, e, 170, { d: 1.5, v: 4.6, x: 0, y: 0.6, z: 0.1, g: 0.8, seed: 82, draw: dot(255, 206, 100, 0.017) });
    burst(x, P, t - B.shatter, 74, { d: 1.0, v: 3.0, x: you.x, y: 1.05, z: 0.3, g: 3.2, solid: 1, seed: 83, draw: shard }); burst(x, P, t - B.shatter, 26, { d: 0.6, v: 2.4, x: you.x, y: 1.1, g: 0.4, seed: 84, draw: (c, p, k) => star(c, p[0], p[1], 0.13 * p[2] * k, k, '#e8fbff') });
    const fs = t - B.shatter; if (fs > 0 && fs < 1.3) w.pines.slice(-8).forEach((m, k) => { const R = rng(k + 90); for (let i = 0; i < 16; i++) { const y0 = (0.25 + 0.65 * R()) * m.geometry.parameters.height, u = Math.max(0, fs - R() * 0.2), y = y0 - 3.4 * u * u, wd = (1 - y0 / m.geometry.parameters.height) * 1.3; const px = m.position.x + (R() - 0.5) * 2 * wd; if (y < -0.1) continue; const p = P(px, y, m.position.z + 0.2); puff(x, SOFT, p, (0.1 + 0.12 * R()) * p[2], 0.95 * (1 - fs / 1.3)); } });
    burst(x, P, t - B.guests, 50, { d: 0.8, v: 2.6, x: 0, y: 1.6, g: 0.6, seed: 85, draw: (c, p, k) => star(c, p[0], p[1], 0.11 * p[2] * k, k) });
  }
  if (!top || heaven) { const a = heaven ? seg(t, B.shatter, B.shatter + 0.6) : 0.7, R = rng(19); for (let i = 0; i < 20; i++) { const p = P((R() - 0.5) * 4.4 + 0.25 * Math.sin(t * 0.6 + i), 0.15 + ((R() + t * 0.04) % 1) * 2.4, (R() - 0.4) * 2), q = a * (0.25 + 0.75 * Math.sin(t * 1.9 + i * 1.9) ** 2); x.fillStyle = `rgba(255,232,150,${0.75 * q})`; x.beginPath(); x.arc(p[0], p[1], 0.009 * p[2], 0, 7); x.fill(); } }
  x.restore();
}

// ---------- post: bloom, vignette, grade ----------
const small = canvas(270, 480), sx = small.getContext('2d');
function post(x, w, st, rect, t) {
  const ph = rect.y1 - rect.y0, n = st.L.n; x.save(); x.beginPath(); x.rect(0, rect.y0, W, ph); x.clip();
  sx.globalCompositeOperation = 'source-over'; sx.filter = 'blur(6px) brightness(0.92) contrast(1.35)'; sx.drawImage(x.canvas, 0, 0, 270, 480); sx.filter = 'none';
  x.globalCompositeOperation = 'screen'; x.globalAlpha = clamp(n.bloom * 0.62); x.drawImage(small, 0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  const cy = (rect.y0 + rect.y1) / 2, r = Math.hypot(W / 2, ph / 2), g = x.createRadialGradient(W / 2, cy, r * 0.42, W / 2, cy, r * 1.04); g.addColorStop(0, 'rgba(14,8,26,0)'); g.addColorStop(1, `rgba(14,8,26,${n.vig})`); x.fillStyle = g; x.fillRect(0, rect.y0, W, ph);
  const g2 = x.createLinearGradient(0, rect.y0, 0, rect.y0 + 0.13 * H); g2.addColorStop(0, 'rgba(10,8,22,0.58)'); g2.addColorStop(1, 'rgba(10,8,22,0)'); x.fillStyle = g2; x.fillRect(0, rect.y0, W, 0.13 * H); x.restore();
}

// ---------- UI ----------
const FONT = 'Anton', SZ = { title: 96, label: 72, bubble: 52, tag: 38, pill: 38, counter: 40 };
const fit = (x, s, px) => { x.font = `${px}px ${FONT}`; return x.measureText(s).width; };
function textC(x, s, cx, y, px, col, sh = null, blur = 10) { x.font = `${px}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; if (sh) { x.shadowColor = sh; x.shadowBlur = blur; x.shadowOffsetY = 3; } x.fillStyle = col; x.fillText(s, cx, y); x.shadowColor = 'transparent'; x.shadowBlur = x.shadowOffsetY = 0; }
function headPx(w, who, hat) { const r = who === 'you' ? w.rYou : w.rJes, g = who === 'you' ? w.you.g : w.jes.g, h = r.s.head, up = HEADR * (who === 'you' ? 1.95 : 1.98), a = handWorld(g.position.x, g.scale.x, [h[0], h[1] - up]); return project(w, a[0], a[1], 0); }
function drawTag(x, who, px, py, a) { if (a <= 0) return; const s = who === 'you' ? 'YOU' : 'JESUS', w = fit(x, s, SZ.tag) + 28, h = 46; px = clamp(px, w / 2 + 12, W - w / 2 - 12); x.save(); x.globalAlpha *= a; x.beginPath(); x.roundRect(px - w / 2, py - h, w, h, 12); if (who === 'jesus') { x.shadowColor = 'rgba(255,215,120,0.85)'; x.shadowBlur = 20; const g = x.createLinearGradient(0, py - h, 0, py); g.addColorStop(0, '#fff0bd'); g.addColorStop(1, '#efcf7c'); x.fillStyle = g; } else { x.shadowColor = 'rgba(0,0,0,0.4)'; x.shadowBlur = 8; x.fillStyle = '#fff'; } x.fill(); x.shadowBlur = 0; textC(x, s, px, py - 9, SZ.tag, '#111'); x.restore(); }
function drawBubble(x, b, t, hx, hy, rect) {
  const fi = Math.floor((t - b.t) * FPS + 1e-6), pop = [0.05, 0.8, 1.08, 1.03, 1][clamp(fi, 0, 4)], al = t > b.end ? 1 - clamp((t - b.end) * 6) : 1; if (al <= 0) return;
  const shown = clamp(Math.floor((t - b.t - 1 / 30) * 45) + 1, 0, b.text.length), tw = fit(x, b.text, SZ.bubble), w = tw + 56, h = 82, cx = clamp(hx, w / 2 + 18, W - w / 2 - 18), by = Math.max(hy - 22, rect.y0 + h + 0.066 * H);
  x.save(); x.globalAlpha *= al; x.translate(cx, by); x.scale(pop, pop); x.translate(-cx, -by); x.beginPath(); x.roundRect(cx - w / 2, by - h, w, h, 20); const tx = clamp(hx, cx - w / 2 + 28, cx + w / 2 - 28); x.moveTo(tx - 14, by - 1); x.lineTo(tx, by + 17); x.lineTo(tx + 14, by - 1);
  if (b.who === 'jesus') { x.shadowColor = 'rgba(255,214,120,0.95)'; x.shadowBlur = 26; x.fillStyle = '#fff6dc'; } else { x.shadowColor = 'rgba(0,0,0,0.42)'; x.shadowBlur = 12; x.shadowOffsetY = 4; x.fillStyle = '#ffffff'; } x.fill(); x.shadowColor = 'transparent'; x.shadowBlur = x.shadowOffsetY = 0;
  x.font = `${SZ.bubble}px ${FONT}`; x.textAlign = 'left'; x.fillStyle = '#111'; x.fillText(b.text.slice(0, shown), cx - tw / 2, by - h / 2 + SZ.bubble * 0.36); x.restore();
}
function topLabel(t) { const a = EP.labels.top; if (t < B.labelDelete) return [a, 0]; if (t < B.captionType) return [a.slice(0, Math.max(0, a.length - Math.floor((t - B.labelDelete) * FPS / 0.9))), 0]; return [EP.caption.slice(0, clamp(Math.floor((t - B.captionType) * FPS / 1.2) + 1, 0, EP.caption.length)), 1]; }
function drawUI(x, t, lay) {
  for (const id of ['top', 'bottom']) { const rect = lay[id], ph = rect.y1 - rect.y0; if (ph < 8) continue; const w = worlds[id], st = w.state; x.save(); x.beginPath(); x.rect(0, rect.y0, W, ph); x.clip(); x.globalAlpha = seg(ph, 430, 640); if (ph < 432) { x.restore(); continue; }
    const [lab, gold] = id === 'top' ? topLabel(t) : [EP.labels.bottom, 0], ly = rect.y0 + (id === 'top' ? 0.056 * H : 0.02 * H + 82); textC(x, lab, W / 2, ly, SZ.label, gold ? '#ffe08a' : '#fff', gold ? 'rgba(120,60,0,0.85)' : 'rgba(0,0,0,0.75)', 16);
    const pc = percent(id, t), hv = pc + '%', dead = id === 'top' && pc < 20 && t < B.miracle, pk = dead && t > 21.4 ? 1 + 0.12 * Math.max(0, Math.sin((t - 21.5) * 4.4)) ** 3 : 1; x.save(); x.translate(W - 58, ly + 0.034 * H); x.scale(pk, pk); x.textAlign = 'right'; x.font = `${SZ.counter}px ${FONT}`; x.shadowColor = 'rgba(0,0,0,0.7)'; x.shadowBlur = 9; const vw = x.measureText(hv).width; x.fillStyle = dead ? '#ff6a5c' : id === 'bottom' || t >= B.miracle ? '#ffd968' : '#fff'; x.fillText(hv, 0, 0); x.fillStyle = 'rgba(255,255,255,0.82)'; x.fillText('FIRE ', -vw - 4, 0); x.restore();
    const hd = { you: headPx(w, 'you', st.you.hat), jesus: headPx(w, 'jesus') }; for (const who of ['you', 'jesus']) { const sp = BUB.filter(b => b.panel === id && b.who === who).map(b => clamp(Math.min((t - b.t + 0.1) / 0.1, (b.fadeEnd + 0.1 - t) / 0.1))); drawTag(x, who, hd[who][0], hd[who][1] - 8, (1 - Math.max(0, ...sp)) * (id === 'top' ? 1 - (who === 'you' ? bump(t, 9.95, 11.75, 0.15) : bump(t, 22.3, 26.4, 0.25)) : 1)); }
    BUB.filter(b => b.panel === id && t >= b.t && t < b.fadeEnd).forEach(b => drawBubble(x, b, t, hd[b.who][0], hd[b.who][1] - 4, rect)); x.restore(); }
  if (t < 2.8) { x.save(); x.translate(0, -0.11 * H * titleE(t)); const g = x.createLinearGradient(0, 0, 0, 0.11 * H); g.addColorStop(0, '#0b0712'); g.addColorStop(1, '#17101f'); x.fillStyle = g; x.fillRect(0, 0, W, 0.11 * H); const a = EP.title.text.replace(EP.title.gold, '').trimEnd() + ' ', wa = fit(x, a, SZ.title), wg = fit(x, EP.title.gold, SZ.title), x0 = W / 2 - (wa + wg) / 2, y = 0.076 * H; x.textAlign = 'left'; x.fillStyle = '#fff'; x.fillText(a, x0, y); x.shadowColor = 'rgba(255,210,110,0.8)'; x.shadowBlur = 20; x.fillStyle = '#ffd968'; x.fillText(EP.title.gold, x0 + wa, y); x.restore(); }
  if (lay.div < H - 2) { x.fillStyle = '#0e0709'; x.fillRect(0, lay.div - 6, W, 12); x.fillStyle = '#fff'; x.fillRect(0, lay.div - 3, W, 6); if (t < B.takeover) { const i = pillIndex(t), s = EP.pills[i][1], e = t - PT[i], pop = i && e < 0.2 ? lerp(1.32, 1, backOut(e / 0.2)) : 1, fl = i ? 1 - clamp(e / 0.25) : 0, w = fit(x, s, SZ.pill) + 76, h = 70; x.save(); x.translate(W / 2, lay.div); x.scale(pop, pop); x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, h / 2); x.fillStyle = '#120c1c'; x.fill(); x.lineWidth = 9; x.strokeStyle = '#000'; x.stroke(); x.lineWidth = 5; x.strokeStyle = css(mix3(rgb('#ffd968'), [1, 1, 1], fl)); x.stroke(); textC(x, s, 0, SZ.pill * 0.37, SZ.pill, '#ffd968'); x.restore(); } }
}

// ---------- main ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0, 1); renderer.autoClear = false;
const worlds = { top: buildWorld('top'), bottom: buildWorld('bottom') }, out = document.getElementById('out'), octx = out.getContext('2d'); let first = null;
function renderAt(t, x = octx) {
  const lay = layout(t); renderer.setRenderTarget(null); renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); renderer.clear(); const on = ['top', 'bottom'].filter(id => lay[id].y1 - lay[id].y0 >= 8);
  for (const id of on) { const w = worlds[id]; w.state = stateFor(id, t); updateWorld(w, t, w.state, lay[id]); renderWorld(w, lay[id]); }
  x.clearRect(0, 0, W, H); x.drawImage(renderer.domElement, 0, 0); for (const id of on) { drawFx(x, worlds[id], t, worlds[id].state, lay[id]); post(x, worlds[id], worlds[id].state, lay[id], t); } drawUI(x, t, lay);
  if (t >= B.miracle - 0.034) { const k = (t - B.miracle) * FPS, a = k < 0 ? 0.35 : 0.92 * Math.pow(0.5, k / 2.8); if (k < 0) { const cx = 0.462 * W, cy = 0.695 * H, r = (k < -0.9 ? 0.34 : 0.62) * H, g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(255,248,215,1)'); g.addColorStop(0.22, 'rgba(255,205,95,0.85)'); g.addColorStop(0.55, 'rgba(255,130,30,0.35)'); g.addColorStop(1, 'rgba(255,90,10,0)'); x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore(); } else if (a > 0.01) { x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = `rgba(255,232,168,${a})`; x.fillRect(0, 0, W, H); x.restore(); } }
}
window.renderFrame = async (f, o = {}) => { const t = f / FPS; if (o.loop && f >= N - 8) { if (!first) { first = canvas(W, H); renderAt(0, first.getContext('2d', { willReadFrequently: false })); } renderAt(t); octx.globalAlpha = (f - (N - 8) + 1) / 9; octx.drawImage(first, 0, 0); octx.globalAlpha = 1; } else renderAt(t); return true; };
window.N = N; await document.fonts.load(`40px ${FONT}`); window.ready = true;