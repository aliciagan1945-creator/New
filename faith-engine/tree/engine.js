// WHO GROWS THE TREE? Split-screen director: timeline -> state -> 3D render -> 2D effects -> post -> UI. Pure function of the frame.
import * as THREE from 'three';
import EP from './episode.js';
import { W, H, FPS, clamp, lerp, sine, easeOut, easeIn, backOut, seg, bump, rng, rgb, mix3, css, canvas, tex } from './util.js';
import { K, CW, CH, HIPX, GROUND, HEADR, POSE, blend, gait, breathe, drawYou, drawJesus, drawHat, drawBucket, drawFruit } from './chars.js';
import * as WD from './world.js';

const N = Math.round(EP.duration * FPS), B = EP.beats, HATLAND = EP.beats.hat, TX = WD.TREE.x, TZ = WD.TREE.z;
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

// ---------- looks: one lighting set-up per time-skip ----------
const look = (top, mid, hor, sun, cloud, hillF, hillN, light, char, o) => ({ c: { top: rgb(top), mid: rgb(mid), hor: rgb(hor), sun: rgb(sun), cloud: rgb(cloud), hillF: rgb(hillF), hillN: rgb(hillN), light: rgb(light), char: rgb(char) }, n: { cloudA: 0.5, rays: 0.5, sunR: 0.055, stars: 0, storm: 0, low: 0, shadow: 0.55, hz: 16, bloom: 0.4, crack: 1, lit: 1, wind: 1, vig: 0.4, ...o } });
const DAY1 = look('#1c5f97', '#4f9fb8', '#ffd291', '#ffd489', '#f7e3cb', '#8a7f92', '#a9785a', '#fff2dc', '#ffffff', { cloudA: 0.75, rays: 0.5 });
const LT = [DAY1,
  look('#9c3d17', '#d7702a', '#ffc765', '#ffb84d', '#e88b45', '#a9552f', '#8e4626', '#ffe0b4', '#fff3e0', { cloudA: 0.25, rays: 0.95, sunR: 0.085, bloom: 0.5, crack: 1.15 }),
  look('#4d2a22', '#97502c', '#e09a4c', '#ffa64a', '#7c4630', '#7a4330', '#633524', '#e6bd92', '#eadccb', { cloudA: 0.7, rays: 0.45, bloom: 0.34, crack: 1.3, low: 0.12 }),
  look('#35160f', '#7d3119', '#c9672b', '#ff7a30', '#5a2516', '#5d2a1c', '#4a2015', '#c9946c', '#cdbcae', { cloudA: 0.85, rays: 0.4, bloom: 0.3, crack: 1.5, low: 0.25, sunR: 0.075 }),
  look('#2a170f', '#6b3d20', '#a8682f', '#ff9a4a', '#4a2a18', '#5a3420', '#4a2a1a', '#a67a56', '#a59a90', { cloudA: 0.6, rays: 0.1, bloom: 0.25, crack: 1.6, storm: 1, wind: 3.2, shadow: 0.25, sunR: 0.045, hz: 6.5 }),
  look('#04060f', '#0d1226', '#27253d', '#000000', '#10142a', '#141630', '#0f1024', '#4a4a66', '#6d7288', { cloudA: 0.7, rays: 0, bloom: 0.15, crack: 1.7, shadow: 0, sunR: 0, stars: 0.5, wind: 0.4, hz: 11, low: 0.1, vig: 0.6 })];
const LB = [DAY1,
  look('#1d6fb3', '#6db8d3', '#ffe0a3', '#ffe09a', '#fff2dd', '#7f92a8', '#a3825f', '#fff6e4', '#ffffff', { cloudA: 0.7, rays: 0.5 }),
  look('#1a74bd', '#66bde0', '#fff0c4', '#fff0b8', '#ffffff', '#7ea0ad', '#8fa06a', '#ffffff', '#ffffff', { cloudA: 0.65, rays: 0.45, crack: 0.8 }),
  look('#25689f', '#e0995c', '#ffdf96', '#ffcf70', '#ffd9ae', '#8d8394', '#86924f', '#fff0d2', '#fffaf0', { cloudA: 0.7, rays: 0.8, bloom: 0.5, crack: 0.7 }),
  look('#5b2f1a', '#b0662f', '#f0ab55', '#ffc060', '#7e4a2a', '#8a5532', '#75502c', '#ffdfae', '#fff4e2', { cloudA: 0.6, rays: 0.8, storm: 0.42, wind: 2.3, hz: 10, bloom: 0.5, crack: 0.7 }),
  look('#1b1f52', '#7c3f7c', '#ff9a6b', '#ffa96a', '#c66a86', '#5b3f72', '#3c4a4a', '#d9b6b4', '#dccfd6', { cloudA: 0.8, rays: 0.4, stars: 0.35, bloom: 0.42, crack: 0.6 })];
const HEAVEN = look('#1668b8', '#4fabdc', '#ffe2a0', '#ffe9a0', '#ffffff', '#7fa6b8', '#7fae5a', '#fffdf2', '#ffffff', { cloudA: 0.8, rays: 1.1, bloom: 0.46, sunR: 0.06, crack: 0.5, shadow: 0.5, vig: 0.28 });
function lookAt(list, t) {
  if (t >= B.miracle) return HEAVEN;
  let i = pillIndex(t), u = i ? sine(seg(t, PT[i] - 0.02, PT[i] + 0.75)) : 1; const a = list[Math.max(0, i - 1)], b = list[i];
  return { c: Object.fromEntries(Object.keys(a.c).map(k => [k, mix3(a.c[k], b.c[k], u)])), n: Object.fromEntries(Object.keys(a.n).map(k => [k, lerp(a.n[k], b.n[k], u)])) };
}
// time-lapse: at every skip the sun races once around the world and drags every shadow with it
const TH0 = Math.atan2(0.27 / 0.385, 0.36 / 0.49);
function sunAt(t) { const i = pillIndex(t), u = i && t < B.takeover ? seg(t, PT[i] - 0.02, PT[i] + 0.85) : 0, th = TH0 - (u > 0 && u < 1 ? Math.PI * 2 * sine(u) : 0), s = Math.sin(th), c = Math.cos(th); return { x: 0.5 + c * 0.49, y: 0.4 + s * 0.385, day: lerp(0.34, 1, sine((s + 0.12) / 0.4)), L: [c * 0.72, 0.9, -0.62] }; }

// ---------- plant ----------
const spurt = (t, t0, a, b, d = 0.9) => lerp(a, b, backOut(seg(t, t0, t0 + d), 1.9));
function heightBottom(t) { const c = (a, b) => 0.06 * seg(t, a, b); if (t < 8.35) return 0; if (t < 12.4) return spurt(t, 8.4, 0.08, 0.34) + c(9.3, 12.4); if (t < 16.4) return spurt(t, 12.4, 0.4, 0.6) + c(13.3, 16.4); if (t < 21.8) return spurt(t, 16.4, 0.66, 0.78) + c(17.3, 21.8); return spurt(t, 21.8, 0.84, 0.97); }
const FEET = (id, t) => id === 'bottom' && t < B.miracle ? (t < 4.6 ? 0.2 : t < 8.4 ? spurt(t, 4.6, 0.2, 0.7) : heightBottom(t) * 16) : t >= B.miracle ? Math.max(0, 16 * easeOut(seg(t, B.miracle, B.miracle + 1.1))) : [0.2, 0.3, 0.25, 0.2, 0.1, 0][pillIndex(t)];
const fmt = f => f <= 0 ? '0 IN' : f < 1 ? `${Math.max(1, Math.round(f * 12))} IN` : `${Math.round(f)} FT`;
function drawSprout(x, s) { // 700x700 px = 1.1 world units
  x.clearRect(0, 0, 700, 700); if (!s) return; const { h, wilt, n, green, dead, wind, t } = s; x.save(); x.translate(350, 640); const Z = 636;
  let g = x.createRadialGradient(30, -14, 10, 0, 0, 150); g.addColorStop(0, s.wet ? '#6b4028' : '#a87444'); g.addColorStop(1, s.wet ? '#3f2417' : '#74482a'); x.fillStyle = g; x.beginPath(); x.moveTo(-150, 14); x.quadraticCurveTo(-80, -40, 0, -42); x.quadraticCurveTo(84, -40, 150, 14); x.quadraticCurveTo(0, 34, -150, 14); x.fill();
  const hh = h * Z, lean = wind * 0.3 + Math.sin(t * (1.6 + wind * 9)) * (0.03 + wind * 0.07) + wilt * 0.2, P = u => { const a = lean * u * u * 1.5; return [Math.sin(a) * hh * u, -30 - Math.cos(a) * hh * u * (1 - wilt * 0.18 * u)]; };
  const G = mix3(rgb('#8a5a2c'), rgb('#5dbb3f'), green), D = mix3(rgb('#5e3b1f'), rgb('#2f7d32'), green), Lt = mix3(rgb('#c08e4d'), rgb('#b6ea6a'), green);
  x.lineCap = 'round'; for (let i = 0; i < 14; i++) { x.strokeStyle = css(dead ? rgb('#6d4a30') : D); x.lineWidth = lerp(dead ? 25 : 20, dead ? 10 : 8, i / 13); x.beginPath(); x.moveTo(...P(i / 14)); x.lineTo(...P((i + 1) / 14)); x.stroke(); }
  if (dead) { x.strokeStyle = '#6d4a30'; x.lineWidth = 9; for (const [u, a] of [[0.55, -0.9], [0.75, 0.8]]) { const p = P(u); x.beginPath(); x.moveTo(...p); x.lineTo(p[0] + Math.sin(a) * 52, p[1] - Math.cos(a) * 52); x.stroke(); } }
  for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1, u = i >= n - 2 && n > 1 ? 1 : 0.4 + 0.55 * i / Math.max(n, 3), p = P(u), sz = (i >= n - 2 ? 1 : 0.8) * clamp(h * 2.4, 0.62, 1.15) * 118, droop = lerp(-0.62, 0.98, wilt) + Math.sin(t * (2.2 + wind * 14) + i) * (0.05 + wind * 0.16);
    x.save(); x.translate(...p); x.scale(side, 1); x.rotate(droop); g = x.createLinearGradient(0, -30, 0, 30); g.addColorStop(0, css(Lt)); g.addColorStop(0.5, css(G)); g.addColorStop(1, css(D)); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(sz * 0.25, -sz * 0.5, sz * 0.8, -sz * 0.4, sz * 1.1, 0); x.bezierCurveTo(sz * 0.75, sz * 0.22, sz * 0.25, sz * 0.25, 0, 0); x.fill();
    x.strokeStyle = css(D, 0.7); x.lineWidth = 3.5; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(sz * 0.5, -sz * 0.14, sz * 1.0, 0); x.stroke(); if (s.bite) { x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(sz * 0.62, -sz * 0.32, sz * 0.17, 0, 7); x.arc(sz * 0.95, 0.02, sz * 0.14, 0, 7); x.fill(); } x.restore(); }
  x.restore();
}
function sproutTop(t) {
  if (t >= B.miracle + 0.12) return null; const k = t, wind = t > 16.2 && t < 22.1 ? bump(t, 16.4, 22, 0.5) : 0, i = pillIndex(t), M = (a) => { const u = sine(seg(t, PT[i], PT[i] + 0.7)); return i ? lerp(a[i - 1], a[i], u) : a[0]; };
  const chew = seg(t, B.locust + 0.5, B.locust + 1.7);
  return { h: M([0.27, 0.36, 0.38, 0.4, 0.42, 0.42]), wilt: M([0.05, 0.36, 0.5, 0.78, 0.86, 1]), n: t >= B.lastLeaf ? 0 : t >= 16.4 ? 1 : t >= 12.4 ? 2 : i === 2 ? Math.round(lerp(4, 2, chew)) : i === 1 ? 4 : 2, green: M([1, 0.72, 0.5, 0.22, 0.1, 0]), dead: i >= 4, wind, t: k, wet: t < 8.4, bite: i >= 2 && chew > 0.3 };
}
const sproutBottom = t => t >= 8.5 ? null : { h: t < 4.6 ? 0.27 + 0.03 * seg(t, 0, 4.6) : spurt(t, 4.6, 0.3, 0.52), wilt: 0, n: t < 4.62 ? 2 : 5, green: 1, wind: 0, t, wet: true };

// ---------- acting ----------
const key = (list, u) => { for (let i = 1; i < list.length; i++) if (u <= list[i][0]) { const a = list[i - 1], b = list[i], s = sine((u - a[0]) / (b[0] - a[0])); return { pose: blend(a[1], b[1], s), x: lerp(a[2], b[2], s), face: lerp(a[3], b[3], s), tilt: lerp(a[4], b[4], s), moving: Math.abs(b[2] - a[2]) > 0.2 ? Math.sin(Math.PI * clamp((u - a[0]) / (b[0] - a[0]))) ** 0.6 : 0 }; } const z = list.at(-1); return { pose: z[1], x: z[2], face: z[3], tilt: z[4], moving: 0 }; };
const XP = 0.56, XW = 1.12;
const CYC = [[0, POSE.pour, XP, -1, 112], [0.28, POSE.pour, XP, -1, 118], [0.34, POSE.carry, XP, 1, 0], [0.5, POSE.carry, XW, 1, 0], [0.58, POSE.reach, XW, 1, 0], [0.64, POSE.reach, XW, 1, 0], [0.74, POSE.pull, XW, 1, 0], [0.8, POSE.carry, XW, -1, 0], [0.94, POSE.carry, XP, -1, 6], [1, POSE.pour, XP, -1, 112]];
function cycle(ph, water) { const k = key(CYC, ph); if (k.moving) k.pose = gait(k.pose, k.x + 3, k.moving); const full = ph > 0.66 || ph < 0.28; return { ...k, bucket: ph > 0.57 && ph < 0.66 ? null : { tilt: k.tilt, water: full ? water : 0 }, rope: ph > 0.55 && ph < 0.76 ? bump(ph, 0.55, 0.76, 0.03) : 0, pourA: bump(ph, 0.02, 0.27, 0.03) * water }; }
function youTop(t) {
  let s;
  if (t < 8.4) s = cycle(((t + 0.1) / 2.83) % 1, t < 4.6 ? 1 : 0.75);
  else if (t < 12.2) { // locusts: swing at the swarm, hop, miss
    const a = cycle(((8.4 + 0.1) / 2.83) % 1, 0.5), inn = sine(seg(t, 8.4, 8.8)), sw = t < B.locust ? 0 : bump(t, B.locust - 0.1, 11.9, 0.25), f = 0.5 + 0.5 * Math.sin((t - B.locust) * 9.5), side = Math.sin((t - B.locust) * 2.4) > 0.1 ? 1 : -1;
    let p = blend(a.pose, POSE.carry, inn); p = blend(p, blend(POSE.swatDn, POSE.swatUp, sine(f)), sw); p.bob = sw * Math.abs(Math.sin((t - B.locust) * 4.75)) * 62; if (t > 11.6) p = blend(p, POSE.pour, sine(seg(t, 11.6, 12.2)));
    s = { pose: p, x: lerp(a.x, XP + 0.12 * Math.sin(t * 2.4) * sw, inn), face: lerp(-1, side, sw), tilt: 0, bucket: { tilt: lerp(0, lerp(-30, 130, f), sw) + 112 * sine(seg(t, 11.7, 12.2)), water: 0 } };
  } else if (t < 16.4) s = cycle(((t - 12.2) / 2.1) % 1, 0.3);
  else if (t < 19.1) { const inn = sine(seg(t, 16.4, 16.8)), j = Math.sin(t * 26); const p = blend(POSE.pour, POSE.shake, inn); p.lean += 9 * inn + j * 1.4; p.aF = [p.aF[0], p.aF[1] + j * 7]; s = { pose: p, x: XP, face: -1, bucket: { tilt: 168 + j * 9, water: 0 }, pourA: 0 }; }
  else if (t < 21.8) { s = cycle(lerp(0.29, 0.83, seg(t, 19.1, 21.8)), 0); s.pose = { ...s.pose, lean: s.pose.lean + 10 * s.face * -1 }; s.x += 0.03 * Math.sin(t * 7); }
  else if (t < B.kneel) { const u = seg(t, 21.8, B.kneel); s = { pose: gait(POSE.slumpStand, u * 0.3, bump(u, 0, 1, 0.3), 0), x: lerp(1.12, 1.04, sine(u)), face: -1, ground: true }; }
  else if (t < B.collapse) { const u = seg(t, B.kneel, B.kneel + 0.55); const p = blend(POSE.slumpStand, POSE.kneel, easeIn(u)); p.lean += Math.sin(t * 34) * 0.7 * seg(t, 23.4, 24.2) + 9 * sine(seg(t, 23.4, 24.4)); s = { pose: p, x: 1.04, face: -1, ground: true }; }
  else if (t < B.miracle + 0.35) { const p = blend(POSE.kneel, POSE.collapse, backOut(seg(t, B.collapse, B.collapse + 0.45), 1.1)); p.lean += Math.sin(t * 2.6) * 1.6; s = { pose: p, x: 1.04, face: -1, ground: true }; }
  else { const u = seg(t, B.miracle + 0.35, B.miracle + 0.95), v = sine(seg(t, B.miracle + 0.95, B.miracle + 1.25)); let p = blend(POSE.collapse, POSE.stand, backOut(u, 1.3)); p.lean -= 12 * u; p = blend(p, POSE.cheer, v); const th = sine(seg(t, 30.6, 31.0)) * (1 - 0.8 * sine(seg(t, 32.2, 32.6))), hop = v * (1 - seg(t, 30.3, 30.7)); p.bob = hop * Math.abs(Math.sin((t - B.miracle - 0.95) * 6.2)) * 74; p.aF = [p.aF[0] + v * Math.sin(t * 12) * 9, p.aF[1] + v * Math.sin(t * 12 + 0.5) * 11]; p = blend(p, blend(POSE.stand, POSE.thanks, th), sine(seg(t, 30.5, 30.95))); s = { pose: p, x: lerp(1.04, 0.98, u), face: -1, ground: t < B.miracle + 0.6 }; }
  const storm = bump(t, 16.4, 21.9, 0.5); s.hat = t < B.storm + 0.95 || t >= HATLAND; s.hatLift = t >= HATLAND ? 0 : 26 * easeIn(seg(t, B.storm + 0.4, B.storm + 0.95)); s.hatTilt = Math.sin(t * 30) * 5 * seg(t, B.storm + 0.2, B.storm + 0.9) * (t < B.storm + 1 ? 1 : 0);
  s.wind = Math.max(storm * 0.95, s.moving || 0) + 0.12; s.pose = breathe(s.pose, t * 1.3, t < 21.8 ? 0.5 : 1); return s;
}

function jesusTop(t) {
  const talk = Math.max(0, ...BUB.filter(b => b.panel === 'top' && b.who === 'jesus').map(b => bump(t, b.t - 0.3, b.fadeEnd + 0.45, 0.35)));
  let p = blend(POSE.jIdle, POSE.jOffer, talk), x = -1.48 + 0.12 * talk + 0.025 * Math.sin(t * 0.9), tilt = 0, glow = 0.35 + 0.35 * talk;
  p = breathe(p, t + 0.6, 0.8); if (talk > 0 && talk < 1) p = gait(p, x, 0.5 * Math.sin(Math.PI * talk), 0);
  if (t >= B.walk) { const u = seg(t, B.walk, B.tip - 0.05); x = lerp(-1.48, -0.97, sine(u)); p = gait(POSE.jIdle, x, Math.sin(Math.PI * u) ** 0.5, 0); glow = lerp(0.35, 1, u); p = blend(p, POSE.jTip, sine(seg(t, B.tip - 0.2, B.tip + 0.2))); tilt = 78 * sine(seg(t, B.tip - 0.05, B.tip + 0.28)); if (t > B.miracle) { const r = sine(seg(t, B.miracle + 0.5, B.miracle + 1.0)); p = blend(p, POSE.jTalk, r); tilt *= 1 - r; } }
  return { pose: p, x, face: 1, jug: { tilt, glow }, sway: Math.max(talk * 0.2, t > B.walk && t < B.tip ? 0.9 : 0) + 0.35 * bump(t, 16.4, 21.9, 0.5) * (1 + 0.4 * Math.sin(t * 6)), nod: (t > B.miracle ? 7 : 5) * talk * Math.sin(t * 5) };
}
function jesusBottom(t) {
  const ph = (t % 3.2) / 3.2, pour = bump(ph, 0.03, 0.72, 0.1), talk = Math.max(0, ...BUB.filter(b => b.panel === 'bottom' && b.who === 'jesus').map(b => bump(t, b.t - 0.2, b.fadeEnd + 0.2, 0.3)));
  let p = blend(POSE.jIdle, POSE.jPour, pour); p.aB = [lerp(p.aB[0], 66, talk), lerp(p.aB[1], 120, talk)]; const spread = 0.1 * sine(seg(t, 12.4, 13));
  return { pose: breathe(p, t, 0.7), x: 0.8 + spread + 0.03 * Math.sin(t * 1.1), face: -1, jug: { tilt: 76 * pour, glow: 0.5 + 0.4 * pour }, pourA: bump(ph, 0.1, 0.68, 0.05), sway: 0.15 * Math.sin(t * 1.4) + 0.3 * bump(t, 16.4, 21.9, 0.5), nod: 6 * talk * Math.sin(t * 5.5) };
}
function youBottom(t) {
  let p = POSE.stand, x = -1.28, face = 1, fruit = false; const hop = (a, b, n, h) => t >= a && t < b ? Math.abs(Math.sin(seg(t, a, b) * Math.PI * n)) * h : 0;
  if (t < 4.6) { p = blend(POSE.stand, POSE.proud, bump(t, 0.1, 2.2, 0.3)); p = blend(p, POSE.crouch, 0.45 * bump(t, 2.7, 4.5, 0.4)); p.bob = Math.abs(Math.sin(t * 4.2)) * 13; }
  else if (t < 8.4) { p = blend(POSE.stand, POSE.crouch, bump(t, 4.9, 8.35, 0.45)); x = lerp(-1.28, -1.02, sine(seg(t, 4.8, 5.5))); p.lean += Math.sin(t * 2.4) * 5; }
  else if (t < 12.4) { x = lerp(-1.02, -1.38, easeOut(seg(t, 8.4, 8.9))); p = blend(POSE.crouch, POSE.cheer, bump(t, 8.42, 9.7, 0.18)); if (t > 9.5) p = blend(POSE.stand, blend(POSE.proud, POSE.point, sine(0.5 + 0.5 * Math.sin(t * 3))), sine(seg(t, 9.5, 9.9))); p.bob = hop(8.45, 9.6, 3, 105) + (t > 9.6 ? Math.abs(Math.sin(t * 5)) * 15 : 0); }
  else if (t < 16.4) { p = blend(POSE.stand, { ...POSE.stand, aF: [146, 170], aB: [-14, -6] }, bump(t, 12.5, 14.7, 0.2)); p.bob = hop(12.6, 14.7, 5, 135); if (t > 14.6) { const d = Math.sin(t * 7.5); p = blend(POSE.stand, POSE.cheer, bump(t, 14.7, 16.3, 0.25)); p.lean += d * 9; p.aF = [p.aF[0] + d * 14, p.aF[1] + d * 18]; p.bob = Math.abs(d) * 40; } x = -1.34; }
  else if (t < 21.8) { p = blend(POSE.hide, POSE.stand, sine(seg(t, 17.5, 18.1))); if (t < 16.75) p = blend(POSE.stand, POSE.hide, sine(seg(t, 16.4, 16.7))); p.lean += (t < 17.6 ? Math.sin(t * 32) * 1.3 : 0); p = blend(p, POSE.point, bump(t, 18.7, 21.3, 0.3)); x = lerp(-1.34, -1.2, sine(seg(t, 17.5, 18.2))); if (t > 18) p.bob = Math.abs(Math.sin(t * 4.2)) * 11; }
  else { fruit = t > 22.55; p = blend(POSE.stand, POSE.fruit, sine(seg(t, 22.0, 22.4))); p.aF = [p.aF[0], p.aF[1] + 16 * Math.sin(t * 5) * (fruit ? 1 : 0)]; p.bob = Math.abs(Math.sin(t * 4.2)) * (fruit ? 24 : 6); x = -1.2; }
  return { pose: breathe(p, t, 0.7), x, face, hat: true, wind: 0.12 + 0.75 * bump(t, 16.4, 21.9, 0.5), fruit, hatTilt: t > 16.4 && t < 21.8 ? Math.sin(t * 17) * 2 : 0 };
}
function stateFor(id, t) {
  const heaven = t >= B.miracle, L = lookAt(id === 'top' ? LT : LB, t), sun = heaven ? { x: 0.47, y: 0.4 + lerp(0.12, 0.3, sine(seg(t, B.miracle, B.miracle + 1.4))), day: 1, L: [0.28, 0.9, -0.62] } : sunAt(t);
  if (id === 'top' || heaven) {
    const m = t - B.miracle, G = heaven ? spurt(t, B.miracle, 0.03, 1, 1.0) : 0;
    return { L, sun, you: youTop(t), jes: jesusTop(t), sprout: sproutTop(t), G, leaf: heaven ? sine(seg(m, 0.12, 0.78)) : 0, bloom: heaven ? easeOut(seg(t, B.blossom - 0.03, B.blossom + 0.6)) : 0, fruit: heaven ? easeOut(seg(t, B.fruit - 0.03, B.fruit + 0.5)) : 0, green: heaven ? 14 * easeOut(seg(m, 0.03, 1.35)) : 0, wet: heaven ? 0 : (t < 8.4 ? 0.42 : 0), glow: heaven ? 1.3 * Math.exp(-m * 2.4) : 0.55 * seg(t, B.drop + 0.2, B.miracle), heaven };
  }
  const G = heightBottom(t), i = pillIndex(t), step = a => i ? lerp(a[i - 1], a[i], backOut(seg(t, PT[i], PT[i] + 1.0), 1.1)) : a[0];
  return { L, sun, you: youBottom(t), jes: jesusBottom(t), sprout: sproutBottom(t), G, leaf: clamp(step([0, 0, 0.62, 0.85, 0.95, 1])), bloom: clamp(step([0, 0, 0, 0.3, 0.45, 0.75])), fruit: clamp(step([0, 0, 0, 0, 0.3, 1])), green: Math.max(0, step([0.75, 1.35, 2.3, 4.0, 5.2, 8.0])), wet: 0.8, glow: 0.25 * Math.exp(-3 * Math.max(0, t - PT[i])) * (i ? 1 : 0), heaven: false };
}

// ---------- build one 3D field per panel ----------
function buildWorld(id) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.1, 400), w = { id, scene, cam };
  w.rt = new THREE.WebGLRenderTarget(1024, 1024, { depthBuffer: false }); w.sky = WD.makeSky(); w.ground = WD.makeGround(w.rt.texture); w.grass = WD.makeGrass(); w.flowers = WD.makeFlowers(); w.tree = WD.makeTree(); w.veil = WD.makeVeil();
  w.grassF = WD.frontHalf(w.grass, 30); w.flowersF = WD.frontHalf(w.flowers, 31);
  scene.add(w.grassF, w.flowersF, w.sky, w.ground, w.grass, w.flowers, w.tree.wood, w.tree.leaves, w.veil); w.cut = [];
  const put = (tx, ww, hh, x, z, order, o = {}) => { const m = WD.cutout(ww, hh, tx, { order, shadow: o.shadow, depthTest: o.depthTest }); m.position.set(x, hh / 2 + (o.y ?? 0), z); scene.add(m); w.cut.push({ m, kind: o.kind || 'prop' }); return m; };
  put(WD.mountains(3), 190, 15, 6, -100, -60, { kind: 'far', y: -3 }); put(WD.mesas(8), 120, 9, -4, -62, -59, { kind: 'near', y: -1.2 });
  put(WD.deadTree(4), 2.0, 2.5, -5.4, -11, -8, { shadow: 1 }); put(WD.deadTree(9), 1.7, 2.2, 5.1, -14, -8, { shadow: 1 });
  put(WD.windTower(), 1.5, 3.7, -2.6, -12.5, -8); w.wheel = put(WD.windWheel(), 1.7, 1.7, -2.6, -12.45, -7, { y: 2.65 });
  put(WD.fence(), 7.2, 1.03, id === 'top' ? -0.6 : 0.2, -4.6, -6, { shadow: 1 });
  const wl = id === 'top' ? [1.72, -0.55, 1] : [2.35, -2.6, 1]; put(WD.well(), 1.3 * wl[2], 1.71 * wl[2], wl[0], wl[1], -3, { shadow: 1, y: -0.09 });
  const R = rng(id === 'top' ? 71 : 72), rk = [1, 2, 3, 4].map(WD.rock), tf = [1, 2, 3].map(WD.tuft); w.tufts = [];
  for (let i = 0; i < 17; i++) { const z = 1.5 - R() * 8, x = (R() - 0.5) * (5 + (6 - z) * 0.8); if (z > -0.6 && z < 1.1 && Math.abs(x) < 1.75) continue; const s = 0.14 + R() * 0.24; put(rk[i % 4], s * 1.6, s, x, z, z > 0 ? 25 : -4, { shadow: 1, y: -0.02 }); }
  for (let i = 0; i < 20; i++) { const z = 1.3 - R() * 8, x = (R() - 0.5) * (5 + (6 - z) * 0.8); if (z > -0.7 && z < 1.1 && Math.abs(x) < 1.75) continue; const s = 0.28 + R() * 0.26; w.tufts.push(put(tf[i % 3], s, s, x, z, z > 0 ? 25 : -4, { shadow: 1, y: -0.02 })); }
  const sc = canvas(700, 700), st = tex(sc); w.sprout = { x: sc.getContext('2d'), t: st, m: put(st, 1.1, 1.1, TX, 0.02, 12, { shadow: 1, y: -0.094, kind: 'sprout' }) };
  const bc = canvas(200, 200), bx = bc.getContext('2d'); bx.translate(76, 160); bx.rotate(-1.5); bx.translate(0, -60); drawBucket(bx, 0); w.bucket = put(tex(bc), 0.5, 0.5, 1.5, 0.12, 13, { shadow: 1, y: -0.1, kind: 'bucket' });
  w.jes = WD.charPlane(18); w.you = WD.charPlane(20); scene.add(w.jes.g, w.you.g);
  w.casters = []; scene.traverse(o => { if (o.userData.shadow) { o.layers.enable(1); w.casters.push(o); } }); return w;
}
const shadowCam = new THREE.Camera(); shadowCam.layers.set(1);
const set = (u, k, c) => u[k].value.set(...c);

function camFor(id, t, st) {
  let f = 1, x = 0.03 * Math.sin(t * 0.55), q = 0.13;
  if (id === 'bottom' && t < B.miracle) { f = 1 + 0.42 * sine(seg(st.G, 0.35, 0.95)); x += 0; }
  if (id === 'top' && t < B.takeover) { f = 1 - 0.07 * sine(seg(t, 23.0, 25.2)) + 0.012 * Math.sin(t * 0.8); x -= 0.11 * sine(seg(t, 23.0, 25.2)); }
  if (id === 'top') { const u = sine(seg(t, B.takeover, B.takeover + 0.5)); f = lerp(f, 1.64, u); q = lerp(q, 0.24, u); x = lerp(x, lerp(-0.34, -0.12, sine(seg(t, B.walk, B.tip))), u); f -= 0.2 * sine(seg(t, 26.6, 27.8)) * (t < B.miracle ? 1 : 0); }
  if (t >= B.miracle) { const m = t - B.miracle; f = lerp(1.44, 1.98, easeOut(m / 0.8)); q = lerp(0.24, 0.17, easeOut(m / 0.8)); const r = easeOut(seg(t, B.ret, B.ret + 0.45)); f += 0.05 * (m - 0.8) * (m > 0.8 ? 1 : 0); const end = 1.5 - 0.07 * sine(seg(t, B.ret + 0.3, 33.4)); f = lerp(f, end, r); q = lerp(q, 0.09, r); x = -0.1 + 0.025 * Math.sin((t - 30) * 0.8); if (id === 'bottom') { f = end; q = 0.09; } }
  let amp = 0; const hit = (t0, a, d) => { if (t >= t0 && t < t0 + d) amp += a * (1 - (t - t0) / d); };
  hit(B.miracle, 0.06, 0.7); hit(B.blossom, 0.03, 0.35); hit(B.fruit, 0.022, 0.3); hit(B.collapse + 0.3, 0.03, 0.35); if (t >= B.drums && t < 7) f *= 1 - 0.075 * Math.exp(-(t - B.drums) * 4.5); if (t >= B.blossom) f *= 1 - 0.05 * Math.exp(-(t - B.blossom) * 5); if (id === 'bottom') PT.slice(1).forEach(p => hit(p + 0.1, 0.016, 0.45)); if (id === 'top') amp += 0.007 * bump(t, 16.4, 21.8, 0.5);
  return { f, q, x: x + amp * Math.sin(t * 71), dy: amp * Math.cos(t * 83) };
}
function project(w, x, y, z) { const c = w.pc, s = c.ph / 2 / (TAN * (c.z - z)); return [W / 2 + (x - c.x) * s, c.y0 + c.ph / 2 - (y - c.y) * s + c.shift * c.ph / 2, s]; }
const handWorld = (x, face, p) => [x + face * (p[0] - HIPX) / K, (GROUND - p[1]) / K];

function updateWorld(w, t, st, rect) {
  const ph = rect.y1 - rect.y0, { c, n } = st.L, sun = st.sun, day = sun.day, cm = camFor(w.id, t, st), D = DIST * cm.f, yc = 1.75 * cm.f * (1 - 2 * cm.q) + cm.dy, shift = (yc - CAMY) / (TAN * D);
  w.pc = { ph, y0: rect.y0, x: cm.x, y: CAMY, z: D, shift: shift, f: cm.f };
  w.cam.aspect = W / ph; w.cam.position.set(cm.x, CAMY, D); w.cam.updateProjectionMatrix(); w.cam.projectionMatrix.elements[9] = shift; w.cam.projectionMatrixInverse.copy(w.cam.projectionMatrix).invert();
  const night = rgb('#0a1030'), S = k => mix3(night, c[k], day), light = mix3(rgb('#3a4470'), c.light, day), chr = mix3(rgb('#6a76a8'), c.char, day), haze = S('hor'), hor = 0.5 - shift / 2;
  const su = w.sky.material.uniforms; for (const [k, v] of [['cTop', 'top'], ['cMid', 'mid'], ['cHor', 'hor'], ['cSun', 'sun'], ['cCloud', 'cloud']]) set(su, k, S(v)); if (n.sunR < 0.01) set(su, 'cSun', [0, 0, 0]);
  Object.assign(su.uHor, { value: hor }); su.uAsp.value = W / ph; su.uT.value = t; su.uCloud.value = n.cloudA; su.uRays.value = n.rays * day; su.uSunR.value = n.sunR; su.uStars.value = Math.max(n.stars, (1 - day) * 0.9); su.uSun.value.set(sun.x, hor + (sun.y - 0.4)); su.uScale.value = ph > 1200 ? lerp(1, 1.5, seg(ph, 1200, 1920)) : 1; w.sunPx = [sun.x * W, rect.y1 - (hor + sun.y - 0.4) * ph];
  const Ls = [sun.L[0], sun.L[1], sun.L[2]], gu = w.ground.material.uniforms;
  set(gu, 'cA', rgb('#dba36a')); set(gu, 'cB', rgb('#a8683c')); set(gu, 'cCrack', rgb('#4a2716')); set(gu, 'cHaze', haze); set(gu, 'cLight', light); set(gu, 'cGrass', rgb('#79bd45')); set(gu, 'cGrass2', rgb('#357a34'));
  gu.uGreen.value = st.green; gu.uWet.value = st.wet; gu.uShadow.value = n.shadow * day; gu.uCrack.value = n.crack; gu.uGlow.value = st.glow; gu.uHazeN.value = n.hz; gu.uL.value.set(Ls[0], Ls[2]);
  for (const g of [w.grass, w.flowers, w.grassF, w.flowersF]) { const u = g.material.uniforms; u.uT.value = t; u.uWind.value = n.wind; u.uGreen.value = st.green; set(u, 'uTint', light); if (u.uHaze) set(u, 'uHaze', haze); g.visible = st.green > 0.05; }
  const tu = w.tree.u; tu.uT.value = t; tu.uWind.value = n.wind; set(tu, 'uTint', light); tu.uSunDir.value.set(...Ls); tu.uGlow.value = st.heaven ? 0.8 * Math.exp(-(t - B.miracle) * 3) : 0; w.treeTop = w.tree.grow(st.G, st.leaf, st.bloom, st.fruit, t) || 0;
  for (const { m, kind } of w.cut) { const u = m.material.uniforms; u.uT.value = t; u.uSunDir.value.set(...Ls); set(u, 'uHaze', haze); if (kind === 'far') { set(u, 'uTint', S('hillF')); u.uHz.value = 0.42; u.uShimmer.value = 1; } else if (kind === 'near') { set(u, 'uTint', S('hillN')); u.uHz.value = 0.2; u.uShimmer.value = 1; } else { set(u, 'uTint', light); u.uHz.value = 1 - Math.exp(-Math.max(D - m.position.z - 8, 0) / (n.hz * 1.7)); } }
  w.wheel.rotation.z = -(t * 1.2 + (t > 16.4 ? (Math.min(t, 21.8) - 16.4) * 7 : 0)) * (st.heaven ? 1.6 : 1); w.tufts.forEach((m, i) => { m.rotation.z = -0.05 * n.wind * (1 + Math.sin(t * (2 + n.wind) + i)); const d = Math.hypot(m.position.x - TX, m.position.z - TZ); m.visible = d > st.green - 0.3; });
  drawSprout(w.sprout.x, st.sprout && { ...st.sprout }); w.sprout.t.needsUpdate = true; w.sprout.m.visible = !!st.sprout; if (w.id === 'top') { const k = 0.35 * seg(t, 21.8, 23) + 0.9 * seg(t, B.drop, B.miracle); set(w.sprout.m.material.uniforms, 'uTint', light.map((v, i) => v + k * [1, 0.86, 0.6][i])); } w.bucket.visible = !!st.you.ground;
  const draw = (cp, s, fn, o) => { cp.x.setTransform(1, 0, 0, 1, 0, 0); cp.x.clearRect(0, 0, CW, CH); const r = fn(cp.x, s.pose, o); cp.t.needsUpdate = true; cp.g.position.x = s.x; const f = Math.abs(s.face) < 0.12 ? 0.12 * (Math.sign(s.face) || 1) : s.face; cp.g.scale.x = f; const u = cp.m.material.uniforms; set(u, 'uTint', chr); u.uSunDir.value.set(...Ls); r.wx = q => handWorld(s.x, f, q); return r; };
  const gl = day * (st.heaven ? 1 : w.id === 'bottom' ? 0.8 : [0.7, 0.6, 0.4, 0.25, 0.15, 0][pillIndex(t)]);
  const pi = pillIndex(t), rim = day * (st.heaven ? 1 : w.id === 'bottom' ? [1, 1, 1, 0.9, 0.7, 0][pi] : [1, 0.7, 0.4, 0, 0, 0][pi]);
  w.rYou = draw(w.you, st.you, drawYou, { t, glow: gl, rim: rim, hat: st.you.hat, hatTilt: st.you.hatTilt, hatLift: st.you.hatLift, wind: st.you.wind, bucket: st.you.bucket, fruit: st.you.fruit }); w.rJes = draw(w.jes, st.jes, drawJesus, { t, rim: rim * 0.8, glow: st.heaven ? 1 : 0.75, jug: st.jes.jug, sway: st.jes.sway, nod: st.jes.nod });
  if (w.id === 'top' && !st.heaven) set(w.jes.m.material.uniforms, 'uTint', mix3(chr, [1, 0.97, 0.9], 0.45 + 0.3 * seg(t, 21.8, 27)));
  const vu = w.veil.material.uniforms; vu.uT.value = t; vu.uStorm.value = n.storm; vu.uAsp.value = W / ph; vu.uLow.value = n.low; set(vu, 'cDust', mix3(S('hor'), S('mid'), 0.35)); w.veil.visible = n.storm > 0.01 || n.low > 0.01; w.light = light;
}
function renderWorld(w, rect) {
  const mats = w.casters.map(m => m.material); w.casters.forEach(m => { m.material = m.userData.shadow; }); renderer.setRenderTarget(w.rt); renderer.clear(); renderer.render(w.scene, shadowCam); w.casters.forEach((m, i) => { m.material = mats[i]; });
  const ph = rect.y1 - rect.y0, vy = H - rect.y1; renderer.setRenderTarget(null); renderer.setViewport(0, vy, W, ph); renderer.setScissor(0, vy, W, ph); renderer.setScissorTest(true); renderer.render(w.scene, w.cam); renderer.setScissorTest(false);
}

// ---------- 2D effects, projected from the 3D field ----------
const GLOW = (() => { const c = canvas(256, 256), x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(0.25, 'rgba(255,220,150,0.5)'); g.addColorStop(0.6, 'rgba(255,200,120,0.12)'); g.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return c; })();
const glowAt = (x, p, r, a) => { if (a <= 0.004) return; x.save(); x.globalCompositeOperation = 'screen'; x.globalAlpha = clamp(a); x.drawImage(GLOW, p[0] - r, p[1] - r, r * 2, r * 2); x.restore(); };
const star = (x, cx, cy, r, a, col = '#fff8dc') => { if (a <= 0) return; x.save(); x.globalAlpha = clamp(a); x.fillStyle = col; x.beginPath(); x.moveTo(cx, cy - r); x.quadraticCurveTo(cx, cy, cx + r * 0.7, cy); x.quadraticCurveTo(cx, cy, cx, cy + r); x.quadraticCurveTo(cx, cy, cx - r * 0.7, cy); x.quadraticCurveTo(cx, cy, cx, cy - r); x.fill(); x.restore(); };
function stream(x, w, from, to, a, t, gold, seed) { // a parabola of water with moving beads and a splash
  if (a < 0.02) return; const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(project(w, lerp(from[0], to[0], 1 - (1 - u) ** 1.7), lerp(from[1], to[1], u * u * 0.85 + u * 0.15), 0.1)); } const s = pts[0][2];
  x.save(); x.lineCap = x.lineJoin = 'round'; for (const [wd, col] of [[0.05, 'rgba(60,140,205,0.45)'], [0.03, 'rgba(150,215,245,0.8)'], [0.009, 'rgba(255,255,255,0.9)']]) { x.strokeStyle = col; x.lineWidth = wd * s * a * (1 + 0.1 * Math.sin(t * 40)); x.beginPath(); pts.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0] + Math.sin(i * 1.4 - t * 28) * 0.006 * s, p[1])); x.stroke(); }
  const R = rng(seed); for (let i = 0; i < 16; i++) { const u = (t * 2.3 + R()) % 1, vx = (R() - 0.5) * 0.7, vy = 0.5 + R() * 0.7, p = project(w, to[0] + vx * u * 0.7, Math.max(0, to[1] + vy * u * 0.7 - 1.3 * u * u), 0.12); x.fillStyle = gold && i % 3 === 0 ? `rgba(255,226,140,${(1 - u) * a})` : `rgba(190,232,255,${(1 - u) * a})`; x.beginPath(); x.arc(p[0], p[1], (0.008 + R() * 0.012) * s, 0, 7); x.fill(); } x.restore();
  if (gold) for (let i = 0; i < 7; i++) { const u = (t * 0.9 + i / 7) % 1, p = project(w, to[0] + Math.sin(i * 2.4) * 0.35, 0.1 + u * 0.8, 0.1); star(x, p[0], p[1], 0.05 * s, Math.sin(u * Math.PI) * a); }
}
function leafShape(x, p, r, rot, flip, col) { x.save(); x.translate(p[0], p[1]); x.rotate(rot); x.scale(1, flip); x.fillStyle = col; x.beginPath(); x.moveTo(-r, 0); x.quadraticCurveTo(0, -r * 0.75, r, 0); x.quadraticCurveTo(0, r * 0.75, -r, 0); x.fill(); x.restore(); }
function drawFx(x, w, t, st, rect) {
  const top = w.id === 'top', R = rng(top ? 5 : 6), { you, jes } = st, P = (a, b, c = 0.1) => project(w, a, b, c), Lc = w.light; x.save(); x.beginPath(); x.rect(0, rect.y0, W, rect.y1 - rect.y0); x.clip();
  const jp = P(jes.x, 1.05); glowAt(x, jp, 1.5 * jp[2], st.heaven ? 0.28 : top ? 0.2 + 0.3 * seg(t, 21.8, 26.5) : 0.24);
  // well rope
  if (you.rope && w.rYou.s) { const h = w.rYou.wx(w.rYou.s.aF[2]), a = P(...h), b = P(1.72, 0.62, -0.5); x.strokeStyle = css(mix3([0, 0, 0], [0.85, 0.7, 0.45].map((v, i) => v * Lc[i]), 1), you.rope); x.lineWidth = 0.02 * a[2]; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
  if (you.pourA > 0.02 && w.rYou.mouth) stream(x, w, w.rYou.wx(w.rYou.mouth), [TX + 0.03, 0.06], you.pourA, t, false, 3);
  if (jes.pourA > 0.02 && w.rJes.mouth) stream(x, w, w.rJes.wx(w.rJes.mouth), [TX + (st.G > 0.3 ? 0.2 : 0.03), 0.06], jes.pourA, t, true, 4);
  // running feet kick up dust
  if (top && you.moving > 0.3) for (let i = 0; i < 9; i++) { const u = (t * 2.6 + i / 9) % 1, p = P(you.x - Math.sign(you.face) * (0.12 + u * 0.4) + Math.sin(i * 9) * 0.08, 0.04 + u * 0.14, 0.15); x.fillStyle = css([0.86, 0.66, 0.44].map((v, k) => v * Lc[k]), 0.34 * (1 - u) * you.moving); x.beginPath(); x.arc(p[0], p[1], (0.03 + u * 0.08) * p[2], 0, 7); x.fill(); }
  // locusts: a swarm that pours in, orbits the plant, and leaves it chewed
  if (top && t > B.locust - 0.5 && t < 12.6) { const e = t - B.locust; for (let i = 0; i < 330; i++) { const a = R() * 6.283, r = 0.25 + R() * 1.25, sp = 3 + R() * 5, lag = R() * 0.9, inn = sine((e + 0.45 - lag * 0.7) / 0.9), out = easeIn((e - 2.3 - lag * 0.5) / 0.9), near = i % 3 === 0 ? 0.4 : 1; const px = TX + 0.35 + Math.cos(a + t * sp * 0.5) * r * near + Math.sin(t * sp + a) * 0.13 + (1 - inn) * (3.4 + R()) - out * 4.4, py = 0.55 + R() * 1.35 * near + Math.sin(t * sp * 1.3 + a * 3) * 0.17 + (1 - inn) * 0.9 + out * 1.6, z = (R() - 0.5) * 2.2, p = P(px, py, z), s = p[2] * (0.022 + R() * 0.018), fl = Math.sin(t * 70 + i); x.save(); x.translate(p[0], p[1]); x.rotate(-0.25 + 0.4 * Math.sin(t * sp + a)); x.fillStyle = `rgba(240,214,160,0.45)`; x.beginPath(); x.ellipse(0, -s * 0.5 * fl, s * 1.15, s * 0.42, 0.35 * fl, 0, 7); x.fill(); x.fillStyle = i % 4 ? '#2c1a10' : '#51340f'; x.beginPath(); x.ellipse(0, 0, s * 1.25, s * 0.34, 0, 0, 7); x.fill(); x.restore(); } }
  // nibbled scraps
  if (top) for (let i = 0; i < 6; i++) { const e = t - B.locust - 0.5 - i * 0.2; if (e > 0 && e < 0.9) { const p = P(TX + Math.sin(i * 3) * 0.2 * (1 + e), 0.42 + e * 0.35 - 0.75 * e * e, 0.12); leafShape(x, p, 0.035 * p[2], e * 9 + i, Math.cos(e * 11), '#7f9a3c'); } }
  // bottom: butterflies and birds live where the tree lives
  if (!top && !st.heaven && t > 8.6 || st.heaven && t > B.miracle + 0.9) for (let i = 0; i < 6; i++) { const a = i * 1.7, r = st.G * 1.1 + 0.55, p = P(TX + Math.sin(t * 0.8 + a) * r, 0.75 + st.G * 1.1 + Math.sin(t * 1.7 + a * 2) * 0.35, 0.3), f = Math.abs(Math.sin(t * 13 + i)), s = 0.055 * p[2], al = st.heaven ? seg(t, B.miracle + 0.9, B.miracle + 1.4) : bump(t, 8.6, 16.6, 0.5) + (t > 17 ? 0 : 0); if (al <= 0) continue; x.save(); x.globalAlpha = al; x.translate(p[0], p[1]); x.rotate(0.3 * Math.sin(t * 2 + i)); for (const sd of [-1, 1]) { x.fillStyle = ['#ff9d2e', '#5cc4ff', '#ff6f9f'][i % 3]; x.beginPath(); x.ellipse(sd * s * 0.62 * f, -s * 0.28, s * 0.68 * f, s * 0.6, sd * 0.5, 0, 7); x.fill(); x.fillStyle = '#fff3c4'; x.beginPath(); x.ellipse(sd * s * 0.5 * f, s * 0.34, s * 0.44 * f, s * 0.4, 0, 0, 7); x.fill(); } x.fillStyle = '#2b1a14'; x.fillRect(-s * 0.08, -s * 0.5, s * 0.16, s); x.restore(); }
  if (!top && !st.heaven && t < 16.4) for (let i = 0; i < 5; i++) { const u = (t * 0.05 + i * 0.17 + (st.heaven ? 0.2 : 0)) % 1, y = rect.y0 + (rect.y1 - rect.y0) * (0.27 + 0.05 * Math.sin(i * 2.2) + 0.012 * Math.sin(t * 1.5 + i)), px = u * 1300 - 110, f = Math.sin(t * 8 + i * 1.3), s = 13 + (i % 3) * 4; x.strokeStyle = css(mix3(st.L.c.top, [0.05, 0.08, 0.15], 0.55), 0.7); x.lineWidth = 3.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(px - s, y - f * 9); x.quadraticCurveTo(px - s * 0.4, y - 5 - f * 2, px, y); x.quadraticCurveTo(px + s * 0.4, y - 5 - f * 2, px + s, y - f * 9); x.stroke(); }
  // growth spurt burst
  if (!top && !st.heaven) PT.slice(1).forEach((p0, j) => { const e = t - p0 - 0.08; if (e < 0 || e > 1) return; for (let i = 0; i < 34; i++) { const a = R() * 6.283, v = 0.5 + R() * 1.5, y0 = [0.3, 0.7, 1.7, 2.4, 2.7][j], p = P(TX + Math.cos(a) * v * e * (1 + j * 0.25), y0 + Math.sin(a) * v * e - 0.5 * e * e, 0.3); i % 2 ? leafShape(x, p, 0.04 * p[2], a + e * 8, Math.cos(e * 9 + i), ['#8bd450', '#4fae3f', '#c9ef77'][i % 3]) && 0 : star(x, p[0], p[1], 0.075 * p[2] * (1 - e), 1 - e); } });
  // storm: tumbling grit and torn leaves
  const storm = bump(t, 16.4, 21.9, 0.5); if (storm > 0) { for (let i = 0; i < (top ? 95 : 45); i++) { const v = 0.7 + R() * 0.9, u = (t * v + R()) % 1, y = rect.y0 + (rect.y1 - rect.y0) * (R() + 0.03 * Math.sin(t * 9 + i)), px = u * 1300 - 110, l = 18 + R() * 60; x.strokeStyle = `rgba(255,214,150,${(0.16 + R() * 0.32) * storm})`; x.lineWidth = 1.5 + R() * 3.2; x.beginPath(); x.moveTo(px, y); x.lineTo(px - l, y - l * 0.06); x.stroke(); } if (top) { const u = seg(t, 18.9, 20.7); if (u > 0 && u < 1) { const p = P(-2.6 + u * 5.4, 0.24 + Math.abs(Math.sin(u * 14)) * 0.3, 0.7), r = 0.24 * p[2]; x.save(); x.translate(p[0], p[1]); x.rotate(u * 20); x.strokeStyle = 'rgba(122,82,44,0.95)'; x.lineWidth = 3.5; for (let i = 0; i < 17; i++) { x.beginPath(); x.ellipse(0, 0, r * (0.55 + 0.45 * Math.sin(i * 7) ** 2), r * (0.35 + 0.5 * Math.cos(i * 3) ** 2), i * 0.77, 0.3, 5.4); x.stroke(); } x.restore(); } } }
  // the hat: torn off by the storm, returned at the end
  const hx = B.storm + 0.95; if (top && t >= hx && t < hx + 1.5) { const e = t - hx, h = w.hat0 || [0.4, 1.85], p = P(h[0] + 0.55 * e + 1.7 * e * e, h[1] + 0.75 * e + 0.35 * Math.sin(e * 6) * e, 0.05), s = p[2] / K; x.save(); x.translate(p[0], p[1]); x.scale(s, s); x.rotate(e * 6.5); drawHat(x, HEADR); x.restore(); }
  if (st.heaven && t < HATLAND && t > 29.2) { const u = seg(t, 29.2, HATLAND), h = w.rYou.wx(w.rYou.s.head), p = P(h[0] + 0.5 * Math.sin((1 - u) * 7) * (1 - u), h[1] + 1.55 * (1 - u), 0.05), s = p[2] / K; x.save(); x.translate(p[0], p[1]); x.scale(s, s); x.rotate(Math.sin((1 - u) * 9) * 0.45 * (1 - u) + 0.1); drawHat(x, HEADR); x.restore(); }
  // the last leaf
  if (top && t >= B.lastLeaf && t < B.lastLeaf + 1.9) { const u = seg(t, B.lastLeaf, B.lastLeaf + 1.7), p = P(TX + 0.2 + 0.17 * Math.sin(u * 11) * (1 - u * 0.4), lerp(0.46, 0.025, u), 0.15); leafShape(x, p, 0.078 * p[2], 0.7 * Math.cos(u * 11), 0.55 + 0.4 * Math.cos(u * 9), css([0.72, 0.48, 0.24])); }
  if (top && t >= B.lastLeaf + 1.7 && t < B.miracle) { const p = P(TX + 0.13, 0.02, 0.15); leafShape(x, p, 0.075 * p[2], 0.1, 0.4, css([0.42, 0.29, 0.18])); }
  if (!top && t > 22.0 && t < 22.56) { const u = easeIn(seg(t, 22.0, 22.56)), h = w.rYou.wx(w.rYou.s.aF[2]), p = P(h[0], lerp(2.5, h[1], u), 0.1); x.save(); x.translate(p[0], p[1]); x.scale(p[2] / K, p[2] / K); drawFruit(x, 30); x.restore(); }
  // footsteps of light, then the single drop
  if (top && t > B.walk && t < B.miracle) for (let i = 0; i < 4; i++) { const e = t - B.walk - 0.1 - i * 0.16; if (e < 0) continue; const p = P(-1.42 + i * 0.16, 0.02, 0.2 + (i % 2) * 0.12), k = backOut(e / 0.3); glowAt(x, p, 0.24 * p[2], 0.5 * k); for (let j = 0; j < 5; j++) { x.strokeStyle = css([0.45, 0.78, 0.35]); x.lineWidth = 0.013 * p[2]; x.beginPath(); x.moveTo(p[0] + (j - 2) * 6, p[1]); x.quadraticCurveTo(p[0] + (j - 2) * 9, p[1] - 0.06 * p[2] * k, p[0] + (j - 2) * 15, p[1] - (0.1 + (j % 2) * 0.04) * p[2] * k); x.stroke(); } x.fillStyle = '#ffd6e2'; for (let j = 0; j < 5; j++) { x.beginPath(); x.arc(p[0] + Math.cos(j * 1.257) * 0.02 * p[2] * k, p[1] - 0.15 * p[2] * k + Math.sin(j * 1.257) * 0.02 * p[2] * k, 0.016 * p[2] * k, 0, 7); x.fill(); } }
  if (top && t >= B.drop - 0.12 && t < B.miracle + 0.03) { const g = seg(t, B.drop - 0.12, B.drop), u = seg(t, B.drop, B.miracle), m = w.rJes.wx(w.rJes.mouth), p = P(lerp(m[0], TX, u), lerp(m[1], 0.5, u * u * 0.75 + u * 0.25), 0.15), r = 0.036 * p[2] * g; glowAt(x, p, 0.75 * p[2], 0.95); x.save(); x.translate(p[0], p[1]); const gr = x.createRadialGradient(-r * 0.3, 0, 0, 0, 0, r * 1.3); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#8fdcff'); x.fillStyle = gr; x.beginPath(); x.moveTo(0, -r * 2.5); x.quadraticCurveTo(r * 1.15, -r * 0.6, r, r * 0.15); x.arc(0, r * 0.1, r, 0, Math.PI); x.quadraticCurveTo(-r * 1.15, -r * 0.6, 0, -r * 2.5); x.fill(); x.restore(); star(x, p[0], p[1], 0.2 * p[2] * g, 0.9); }
  if (st.heaven) { // eruption, then petals forever
    const e = t - B.miracle; const c0 = P(TX, 0.5 + 2.2 * easeOut(e / 0.7)); glowAt(x, c0, (1.6 + e) * c0[2], 0.95 * Math.exp(-e * 1.5)); for (let i = 0; i < 3; i++) { const u = seg(e, i * 0.09, 0.75 + i * 0.09); if (u > 0 && u < 1) { const p = P(TX, 0.02, TZ), r = easeOut(u) * 3.4 * p[2]; x.strokeStyle = `rgba(255,240,180,${0.8 * (1 - u)})`; x.lineWidth = 15 * (1 - u) + 1; x.beginPath(); x.ellipse(p[0], p[1], r, r * 0.17, 0, 0, 7); x.stroke(); } }
    for (let i = 0; i < 120; i++) { const a = R() * 6.283, v = 1 + R() * 3.2, dl = R() * 0.25, u = e - dl, z = R() - 0.3; if (u < 0 || u > 1.5) continue; const p = P(TX + Math.cos(a) * v * u, 0.8 + Math.sin(a) * v * u + 1.3 * u - 1.1 * u * u, z); i % 3 ? leafShape(x, p, 0.05 * p[2], a + u * 7, Math.cos(u * 9 + i), i % 3 === 1 ? '#a5e35c' : '#ffc4d6') : star(x, p[0], p[1], 0.1 * p[2] * (1 - u / 1.5), 1 - u / 1.5); }
  }
  if (st.heaven && t >= B.blossom && t < B.blossom + 1.1) { const u = t - B.blossom; glowAt(x, P(TX, 2.9), 3.2 * P(TX, 2.9)[2], 0.5 * Math.exp(-u * 5)); for (let i = 0; i < 90; i++) { const a = R() * 6.283, v = 0.8 + R() * 2.4, r0 = 0.6 + R() * 1.1, p = P(TX + Math.cos(a) * (r0 + v * u), 2.8 + Math.sin(a) * (r0 * 0.7 + v * u) - 0.9 * u * u, 0.6); x.globalAlpha = 1 - u / 1.1; leafShape(x, p, 0.05 * p[2], a + u * 8, Math.cos(u * 10 + i), ['#ffd0de', '#ffffff', '#ff9dbd'][i % 3]); x.globalAlpha = 1; } }
  const petals = st.heaven ? seg(t, B.blossom + 0.1, B.blossom + 0.9) : !top ? seg(t, 12.6, 13.6) * 0.6 : 0; if (petals > 0) for (let i = 0; i < 46 * petals; i++) { const u = (t * (0.13 + R() * 0.1) + R()) % 1, px = TX + (R() - 0.5) * 4.4 + 0.5 * u * st.L.n.wind + Math.sin(t * 1.6 + i) * 0.13, p = P(px, lerp(3.6 * st.G + 0.3, 0, u), (R() - 0.35) * 2.2), r = (0.024 + R() * 0.017) * p[2]; leafShape(x, p, r, t * 2 + i, Math.cos(t * 3 + i * 2), ['#ffd9e4', '#ffffff', '#ffb3cb'][i % 3]); }
  // warm motes in the light
  const mote = st.heaven || !top ? 0.8 : 0.35 * (1 - seg(t, 12, 21)); for (let i = 0; i < 26; i++) { const p = P((R() - 0.5) * 4.6 + 0.2 * Math.sin(t * 0.5 + i), 0.1 + ((R() + t * 0.035) % 1) * 2.8, (R() - 0.4) * 2), a = mote * (0.3 + 0.7 * Math.sin(t * 2 + i * 1.9) ** 2); x.fillStyle = `rgba(255,240,190,${0.65 * a})`; x.beginPath(); x.arc(p[0], p[1], 0.0085 * p[2], 0, 7); x.fill(); }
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
const FONT = 'Anton', SZ = { title: 96, label: 72, bubble: 52, tag: 38, pill: 38, counter: 40 };
const fit = (x, s, px) => { x.font = `${px}px ${FONT}`; return x.measureText(s).width; };
function textC(x, s, cx, y, px, col, sh = null, blur = 10) { x.font = `${px}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; if (sh) { x.shadowColor = sh; x.shadowBlur = blur; x.shadowOffsetY = 3; } x.fillStyle = col; x.fillText(s, cx, y); x.shadowColor = 'transparent'; x.shadowBlur = x.shadowOffsetY = 0; }
function headPx(w, who, hat) { const r = who === 'you' ? w.rYou : w.rJes, g = who === 'you' ? w.you.g : w.jes.g, h = r.s.head, up = HEADR * (who === 'you' ? (hat ? 1.5 : 1.0) : 1.95), a = handWorld(g.position.x, g.scale.x, [h[0], h[1] - up]); return project(w, a[0], a[1], 0); }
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
    const hv = fmt(FEET(id, t)), dead = id === 'top' && t >= 21.8 && t < B.miracle, i = pillIndex(t), pk = id === 'bottom' && i && t < B.miracle ? 1 + 0.35 * Math.exp(-(t - PT[i]) * 5) : 1; x.save(); x.translate(W - 58, ly + 0.034 * H); x.scale(pk, pk); x.textAlign = 'right'; x.font = `${SZ.counter}px ${FONT}`; x.shadowColor = 'rgba(0,0,0,0.7)'; x.shadowBlur = 9; const vw = x.measureText(hv).width; x.fillStyle = dead ? '#ff6a5c' : id === 'bottom' || t >= B.miracle ? '#c8f58a' : '#fff'; x.fillText(hv, 0, 0); x.fillStyle = 'rgba(255,255,255,0.82)'; x.fillText('HEIGHT ', -vw - 4, 0); x.restore();
    const hd = { you: headPx(w, 'you', st.you.hat), jesus: headPx(w, 'jesus') }; for (const who of ['you', 'jesus']) { const sp = BUB.filter(b => b.panel === id && b.who === who).map(b => clamp(Math.min((t - b.t + 0.1) / 0.1, (b.fadeEnd + 0.1 - t) / 0.1))); drawTag(x, who, hd[who][0], hd[who][1] - 8, 1 - Math.max(0, ...sp)); }
    BUB.filter(b => b.panel === id && t >= b.t && t < b.fadeEnd).forEach(b => drawBubble(x, b, t, hd[b.who][0], hd[b.who][1] - 4, rect)); x.restore(); }
  if (t < 2.8) { x.save(); x.translate(0, -0.11 * H * titleE(t)); const g = x.createLinearGradient(0, 0, 0, 0.11 * H); g.addColorStop(0, '#0b0712'); g.addColorStop(1, '#17101f'); x.fillStyle = g; x.fillRect(0, 0, W, 0.11 * H); const a = EP.title.text.replace(EP.title.gold, '').trimEnd() + ' ', wa = fit(x, a, SZ.title), wg = fit(x, EP.title.gold, SZ.title), x0 = W / 2 - (wa + wg) / 2, y = 0.076 * H; x.textAlign = 'left'; x.fillStyle = '#fff'; x.fillText(a, x0, y); x.shadowColor = 'rgba(255,210,110,0.8)'; x.shadowBlur = 20; x.fillStyle = '#ffd968'; x.fillText(EP.title.gold, x0 + wa, y); x.restore(); }
  if (lay.div < H - 2) { x.fillStyle = '#0e0709'; x.fillRect(0, lay.div - 6, W, 12); x.fillStyle = '#fff'; x.fillRect(0, lay.div - 3, W, 6); if (t < B.takeover) { const i = pillIndex(t), s = EP.pills[i][1], e = t - PT[i], pop = i && e < 0.2 ? lerp(1.32, 1, backOut(e / 0.2)) : 1, fl = i ? 1 - clamp(e / 0.25) : 0, w = fit(x, s, SZ.pill) + 76, h = 70; x.save(); x.translate(W / 2, lay.div); x.scale(pop, pop); x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, h / 2); x.fillStyle = '#120c1c'; x.fill(); x.lineWidth = 9; x.strokeStyle = '#000'; x.stroke(); x.lineWidth = 5; x.strokeStyle = css(mix3(rgb('#ffd968'), [1, 1, 1], fl)); x.stroke(); textC(x, s, 0, SZ.pill * 0.37, SZ.pill, '#ffd968'); x.restore(); } }
}

// ---------- main ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0, 1); renderer.autoClear = false;
const worlds = { top: buildWorld('top'), bottom: buildWorld('bottom') }, out = document.getElementById('out'), octx = out.getContext('2d'); let first = null;
{ const s = youTop(B.storm + 0.94), c = canvas(CW, CH), r = drawYou(c.getContext('2d'), s.pose, {}); worlds.top.hat0 = handWorld(s.x, s.face, r.s.head); }
function renderAt(t, x = octx) {
  const lay = layout(t); renderer.setRenderTarget(null); renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); renderer.clear(); const on = ['top', 'bottom'].filter(id => lay[id].y1 - lay[id].y0 >= 8);
  for (const id of on) { const w = worlds[id]; w.state = stateFor(id, t); updateWorld(w, t, w.state, lay[id]); renderWorld(w, lay[id]); }
  x.clearRect(0, 0, W, H); x.drawImage(renderer.domElement, 0, 0); for (const id of on) { drawFx(x, worlds[id], t, worlds[id].state, lay[id]); post(x, worlds[id], worlds[id].state, lay[id], t); } drawUI(x, t, lay);
  if (t >= B.miracle - 0.034) { const k = (t - B.miracle) * FPS, a = k < 0 ? 0.4 : 0.9 * Math.pow(0.5, k / 3.4); if (a > 0.01) { x.fillStyle = `rgba(255,253,240,${a})`; x.fillRect(0, 0, W, H); } }
}
window.renderFrame = async (f, o = {}) => { const t = f / FPS; if (o.loop && f >= N - 8) { if (!first) { first = canvas(W, H); renderAt(0, first.getContext('2d', { willReadFrequently: false })); } renderAt(t); octx.globalAlpha = (f - (N - 8) + 1) / 9; octx.drawImage(first, 0, 0); octx.globalAlpha = 1; } else renderAt(t); return true; };
window.N = N; await document.fonts.load(`40px ${FONT}`); window.ready = true;
