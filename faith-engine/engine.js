// "ALONE vs LET HIM" split-screen faith Shorts engine: three.js 2.5D, deterministic (frame -> image).
import * as THREE from 'three';
import EP from './episode.js';

const W = 1080, H = 1920, FPS = 30;
const N = Math.round(EP.duration * FPS);
const VIS = 2 * 30 * Math.tan(THREE.MathUtils.degToRad(9)); // 9.503 world units of panel height at z=0
const K = 110;            // character canvas px per world unit
const CHW = 1200, CHH = 1300, HIPX = 600, HIPY = 520, GROUND = 760;
const HC = 0.535 * VIS * K; // character height in px (~559)
const SY = -1.2; // stage drop: feet sit near the panel bottom like the reference

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const sine = u => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u));
const easeOut = u => 1 - Math.pow(1 - clamp(u), 3);
const easeInQ = u => clamp(u) * clamp(u);
const backOut = u => { u = clamp(u); const c = 1.6; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const seg = (t, a, b) => clamp((t - a) / (b - a));
function rng(seed) { let s = seed >>> 0; return () => { s += 0x6D2B79F5; let r = Math.imul(s ^ s >>> 15, 1 | s); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
const hex = h => new THREE.Color(h);
const mixC = (a, b, u) => hex(a).lerp(hex(b), clamp(u));
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tex(c, repeatX = 1) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeatX !== 1) { t.wrapS = THREE.RepeatWrapping; t.repeat.x = repeatX; }
  return t;
}
function plane(w, h, map, order, opts = {}) {
  const m = new THREE.MeshBasicMaterial({ map, transparent: true, depthTest: false, depthWrite: false, ...opts });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); mesh.renderOrder = order; return mesh;
}
// place an object at depth z so it appears at screen-equivalent (x,y) and size (scale relative to z=0)
const depthScale = z => (30 - z) / 30;

// ---------- timeline ----------
const B = EP.beats;
const pillTimes = EP.pills.map(p => p[0]);
function pillIndex(t) { let i = 0; EP.pills.forEach((p, k) => { if (t >= p[0]) i = k; }); return i; }
function ladder(t) { let s = 0; for (let k = 1; k < pillTimes.length; k++) s += clamp((t - pillTimes[k]) / 1.5); return s; } // 0..5

// bubbles: start, end of hold, fade end
const BUB = EP.bubbles.map((b, i) => {
  const chars = b.text.length;
  let end = b.end ?? (b.t + 1 / 30 + chars / 45 + 0.6 + 0.06 * chars);
  const next = EP.bubbles.slice(i + 1).find(o => o.panel === b.panel && o.t > b.t);
  if (next) end = Math.min(end, next.t - 0.2);
  return { ...b, end, fadeEnd: end + 5 / 30 };
});
const activeBubbles = t => BUB.filter(b => t >= b.t && t < b.fadeEnd);

// divider track, precomputed per frame
const DIV = (() => {
  const arr = new Float32Array(N + 1);
  const target = t => {
    const lead = 0.13;
    const tops = BUB.some(b => b.panel === 'top' && t >= b.t - lead && t < b.end);
    const bots = BUB.some(b => b.panel === 'bottom' && t >= b.t - lead && t < b.end);
    if (tops && !bots) return 0.536; if (bots && !tops) return 0.463; return 0.5;
  };
  let cur = 0.5, from = 0.5, to = 0.5, t0 = 0, dur = 1;
  for (let f = 0; f <= N; f++) {
    const t = f / FPS; let v;
    if (t < 2.4) v = 0.559;
    else if (t < 2.8) v = lerp(0.559, 0.477, sine(seg(t, 2.4, 2.8)));
    else if (t < 3.1) v = lerp(0.477, 0.5, sine(seg(t, 2.8, 3.1)));
    else if (t >= B.takeover - 0.3 && t < B.takeover) v = lerp(arr[Math.round((B.takeover - 0.3) * FPS) - 1] || 0.5, 0.466, sine(seg(t, B.takeover - 0.3, B.takeover)));
    else if (t >= B.takeover && t < B.ret) v = lerp(0.466, 1.0, easeInQ(seg(t, B.takeover, B.takeover + 0.4)));
    else if (t >= B.ret) v = lerp(1.0, 0.5, easeOut(seg(t, B.ret, B.ret + 0.35)));
    else {
      const tg = target(t);
      if (tg !== to) { from = cur; to = tg; t0 = t; dur = Math.abs(to - from) > 0.05 ? 13 / FPS : 8 / FPS; }
      v = lerp(from, to, sine((t - t0) / dur));
    }
    cur = v; if (t >= 3.1 && !(t >= B.takeover - 0.3)) {} arr[f] = v;
  }
  return arr;
})();
const divAt = t => DIV[clamp(Math.round(t * FPS), 0, N)];
const titleE = t => sine(seg(t, 2.4, 2.8));

function layout(t) {
  const top0 = 0.11 * H * (1 - titleE(t));
  const d = divAt(t) * H;
  return { top: { y0: top0, y1: d }, bottom: { y0: d, y1: H }, div: d };
}

// ---------- poses (absolute angles in degrees, 0 = straight down, + = forward) ----------
const P = (lean, aF, aB, lF, lB, extra = {}) => ({ lean, aF, aB, lF, lB, ...extra });
const POSE = {
  stand: P(2, [6, 10], [-5, -2], [3, 1], [-3, -2]),
  fold: P(2, [10, 38], [5, 32], [3, 1], [-3, -2]),
  offer: P(6, [72, 84], [-4, 0], [6, 2], [-5, -3]),
  reach: P(60, [20, 10], [14, 6], [22, 0], [-16, -8], { rope: 120 }),
  pull: P(4, [60, 135], [52, 128], [10, 2], [-14, -6], { rope: 120 }),
  tReach: P(46, [10, 6], [6, 2], [16, 0], [-12, -6], { rope: 120 }),
  tPull: P(22, [40, 98], [34, 92], [10, 2], [-12, -6], { rope: 120 }),
  slumpStand: P(16, [2, 4], [-2, 0], [5, 2], [-4, -2]),
  kneel: P(8, [4, 6], [0, 2], [86, 2], [-6, -96]),
  slump: P(104, [4, 0], [-2, -4], [86, 2], [-6, -96]),
  cheer: P(-4, [158, 172], [148, 168], [6, 2], [-6, -2]),
  hold: P(2, [50, 112], [44, 106], [4, 1], [-4, -2], { rope: 10 }),
  command: P(4, [128, 142], [-4, 0], [8, 2], [-6, -3]),
};
function blend(a, b, u) {
  const o = {}; for (const k of ['lean', 'rope']) o[k] = lerp(a[k] ?? 0, b[k] ?? 0, u);
  for (const k of ['aF', 'aB', 'lF', 'lB']) o[k] = [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u)];
  return o;
}
function walkPose(ph, base = POSE.fold) {
  const s = Math.sin(ph * Math.PI * 2), c = Math.cos(ph * Math.PI * 2);
  return { ...base, lF: [22 * s, 22 * s - Math.max(0, 25 * c)], lB: [-22 * s, -22 * s - Math.max(0, -25 * c)], bob: Math.abs(s) * 0.006 * VIS * K };
}
function breathe(p, t, amp = 1) { return { ...p, lean: p.lean + Math.sin(t * Math.PI * 2 / 2.0) * 1.2 * amp }; }

// haul cycle: returns pose for phase 0..1
function haulPose(ph, tired) {
  const R = tired ? POSE.tReach : POSE.reach, U = tired ? POSE.tPull : POSE.pull;
  if (ph < 0.3) return blend(U, R, sine(ph / 0.3));
  if (ph < 0.42) return R;
  if (ph < 0.72) return blend(R, U, easeOut((ph - 0.42) / 0.3));
  return U;
}

// ---------- character drawing (flat, no outline) ----------
const L = { head: 0.198 * HC, gap: 0.019 * HC, torso: 0.364 * HC, tw: 0.067 * HC, limb: 0.056 * HC, arm: 0.168 * HC, leg: 0.215 * HC };
function skeleton(p) {
  const d = THREE.MathUtils.degToRad;
  const dir = [Math.sin(d(p.lean)), -Math.cos(d(p.lean))];
  const hip = [0, 0];
  const top = [dir[0] * L.torso, dir[1] * L.torso];
  const sh = [dir[0] * L.torso * 0.9, dir[1] * L.torso * 0.9];
  const head = [dir[0] * (L.torso + L.gap + L.head / 2), dir[1] * (L.torso + L.gap + L.head / 2)];
  const limb = (o, [a, b], len) => { const e = [o[0] + Math.sin(d(a)) * len, o[1] + Math.cos(d(a)) * len]; return [o, e, [e[0] + Math.sin(d(b)) * len, e[1] + Math.cos(d(b)) * len]]; };
  const aF = limb(sh, p.aF, L.arm), aB = limb(sh, p.aB, L.arm), lF = limb(hip, p.lF, L.leg), lB = limb(hip, p.lB, L.leg);
  // auto-ground on feet and knees
  const pts = [lF[1], lF[2], lB[1], lB[2]];
  const maxY = Math.max(...pts.map(q => q[1]));
  const oy = GROUND - maxY - (p.bob || 0), ox = HIPX;
  const T = q => [q[0] + ox, q[1] + oy];
  return { dir, hip: T(hip), top: T(top), sh: T(sh), head: T(head), aF: aF.map(T), aB: aB.map(T), lF: lF.map(T), lB: lB.map(T) };
}
function limbPath(ctx, pts, w, col) {
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) ctx.lineTo(...pts[i]); ctx.stroke();
}
function drawYou(ctx, p, o = {}) {
  const s = skeleton(p); const r = L.head / 2;
  ctx.save();
  if (o.glow) { ctx.shadowColor = `rgba(255,255,255,${0.55 * o.glow})`; ctx.shadowBlur = 22 * o.glow; }
  limbPath(ctx, s.aB, L.limb, '#e2e4ea');
  limbPath(ctx, s.lB, L.limb, '#e2e4ea');
  limbPath(ctx, s.lF, L.limb, '#f4f5f8');
  limbPath(ctx, [s.hip, s.top], L.tw, '#f4f5f8');
  ctx.shadowBlur = 0;
  // tie on the front edge of the torso
  const n = [-s.dir[1], s.dir[0]]; // forward normal
  const f = L.tw * 0.32, a0 = [s.top[0] + n[0] * f - s.dir[0] * 8, s.top[1] + n[1] * f - s.dir[1] * 8];
  const a1 = [a0[0] - s.dir[0] * L.torso * 0.55, a0[1] - s.dir[1] * L.torso * 0.55], tw = 0.015 * HC / 2;
  ctx.fillStyle = '#2f62b8'; ctx.beginPath();
  ctx.moveTo(a0[0] - n[0] * tw, a0[1] - n[1] * tw); ctx.lineTo(a0[0] + n[0] * tw, a0[1] + n[1] * tw); ctx.lineTo(a1[0], a1[1]); ctx.fill();
  // head + offset shade disc (lit crescent on the facing side)
  if (o.glow) { ctx.shadowColor = `rgba(255,255,255,${0.55 * o.glow})`; ctx.shadowBlur = 22 * o.glow; }
  ctx.fillStyle = '#f6f7fa'; ctx.beginPath(); ctx.arc(s.head[0], s.head[1], r, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.save(); ctx.beginPath(); ctx.arc(s.head[0], s.head[1], r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#c8ccd8'; ctx.beginPath(); ctx.arc(s.head[0] - 0.14 * L.head, s.head[1] + 0.08 * L.head, r * 0.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (o.glow) { ctx.shadowColor = `rgba(255,255,255,${0.55 * o.glow})`; ctx.shadowBlur = 22 * o.glow; }
  limbPath(ctx, s.aF, L.limb, '#f4f5f8');
  ctx.restore();
  return s;
}
function drawJesus(ctx, p) {
  const s = skeleton(p); const r = L.head / 2; const d = s.dir, n = [-d[1], d[0]];
  // torso frame: u down from top along -dir, v forward along n
  const F = (u, v) => [s.top[0] - d[0] * u + n[0] * v, s.top[1] - d[1] * u + n[1] * v];
  const hemU = 0.8 * HC - (L.head + L.gap);
  // far arm
  limbPath(ctx, [s.aB[1], s.aB[2]], L.limb * 0.9, '#e9e4de');
  limbPath(ctx, [s.aB[0], s.aB[1]], L.limb * 1.25, '#9c1b1b');
  // legs
  limbPath(ctx, s.lB, L.limb, '#e6e2dc');
  limbPath(ctx, s.lF, L.limb, '#f2f0ec');
  // robe (A-line, back flared)
  ctx.fillStyle = '#bd2222'; ctx.beginPath();
  const robe = [F(-6, 16), F(-4, -22), F(hemU * 0.55, -40), F(hemU, -74), F(hemU + 6, -20), F(hemU, 52), F(hemU * 0.5, 30)];
  ctx.moveTo(...robe[0]); robe.slice(1).forEach(q => ctx.lineTo(...q)); ctx.closePath(); ctx.fill();
  // cream undergarment panel down the front
  ctx.fillStyle = '#f6ebe4'; ctx.beginPath();
  [F(2, 18), F(hemU * 0.5, 32), F(hemU, 54), F(hemU, 30), F(hemU * 0.5, 14), F(6, 6)].forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q)); ctx.closePath(); ctx.fill();
  // fold strokes
  ctx.strokeStyle = '#7a1210'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  [[-30, 0.45], [-48, 0.6], [-14, 0.7]].forEach(([v, u0]) => { ctx.beginPath(); ctx.moveTo(...F(hemU * u0, v)); ctx.quadraticCurveTo(...F(hemU * 0.85, v - 8), ...F(hemU - 6, v - 12)); ctx.stroke(); });
  // belt
  const bu = 0.42 * HC - (L.head + L.gap);
  ctx.strokeStyle = '#eaab5f'; ctx.lineWidth = 0.009 * VIS * K * 0.95; ctx.beginPath(); ctx.moveTo(...F(bu, -30)); ctx.quadraticCurveTo(...F(bu + 5, 0), ...F(bu, 26)); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(...F(bu, 22)); ctx.lineTo(...F(bu + 40, 26)); ctx.stroke();
  // head: hood hair, face window, beard
  const [cx, cy] = s.head;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(THREE.MathUtils.degToRad(p.lean * 0.5));
  ctx.fillStyle = '#5f3d21'; ctx.beginPath();
  ctx.moveTo(0.42 * r, -1.02 * r);
  ctx.bezierCurveTo(-0.4 * r, -1.45 * r, -1.35 * r, -1.0 * r, -1.3 * r, 0.1 * r);
  ctx.bezierCurveTo(-1.3 * r, 1.2 * r, -1.2 * r, 1.9 * r, -0.95 * r, 2.15 * r);
  ctx.quadraticCurveTo(-0.6 * r, 2.05 * r, -0.45 * r, 1.7 * r);
  ctx.lineTo(0.1 * r, 1.3 * r);
  ctx.bezierCurveTo(0.9 * r, 1.0 * r, 1.05 * r, -0.4 * r, 0.42 * r, -1.02 * r);
  ctx.fill();
  ctx.strokeStyle = 'rgba(160,112,70,0.75)'; ctx.lineWidth = 2.5;
  [[-0.2, -1.1, -1.05, 0.4, -0.9, 1.6], [0.1, -1.05, -0.7, 0.2, -0.55, 1.3]].forEach(c => { ctx.beginPath(); ctx.moveTo(c[0] * r, c[1] * r); ctx.quadraticCurveTo(c[2] * r, c[3] * r, c[4] * r, c[5] * r); ctx.stroke(); });
  // face window
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0.3 * r, 0.02 * r, 0.62 * r, 0.9 * r, 0.12, 0, Math.PI * 2); ctx.fill();
  // beard wedge (lower 45% of the face window)
  ctx.save(); ctx.beginPath(); ctx.ellipse(0.3 * r, 0.02 * r, 0.62 * r, 0.9 * r, 0.12, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#56361e'; ctx.beginPath(); ctx.moveTo(-0.5 * r, 0.05 * r); ctx.quadraticCurveTo(0.35 * r, 0.42 * r, 1.0 * r, 0.25 * r); ctx.lineTo(1.0 * r, 1.2 * r); ctx.lineTo(-0.5 * r, 1.2 * r); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#56361e'; ctx.beginPath(); ctx.ellipse(0.38 * r, 0.88 * r, 0.3 * r, 0.16 * r, 0, 0, Math.PI * 2); ctx.fill();
  // halo ring
  ctx.save(); ctx.shadowColor = 'rgba(255,220,120,0.8)'; ctx.shadowBlur = 12;
  ctx.strokeStyle = '#f0c75e'; ctx.lineWidth = 0.006 * VIS * K * 1.15;
  ctx.beginPath(); ctx.ellipse(-0.08 * r, -1.36 * r - 10, 1.1 * r, 0.27 * r, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  ctx.restore();
  // near arm: red sleeve + white forearm
  limbPath(ctx, [s.aF[1], s.aF[2]], L.limb * 0.9, '#f4f1ec');
  limbPath(ctx, [s.aF[0], s.aF[1]], L.limb * 1.3, '#c42424');
  return s;
}

// net bag, drawn on its own canvas (sits in front of the hull)
const tmpC = canvas(CHW, CHH), tmpX = tmpC.getContext('2d');
function drawNet(ctx, s, rope, full, waterY, t, wiggle = 1) {
  const hx = (s.aF[2][0] + s.aB[2][0]) / 2, hy = (s.aF[2][1] + s.aB[2][1]) / 2;
  const x = tmpX; x.clearRect(0, 0, CHW, CHH);
  x.strokeStyle = '#cdb98f'; x.lineWidth = 3;
  x.beginPath(); x.moveTo(hx - 6, hy); x.lineTo(hx - 24, hy + rope); x.moveTo(hx + 6, hy); x.lineTo(hx + 24, hy + rope); x.stroke();
  const top = hy + rope, w = full ? 150 : 78, h = full ? 165 : 190;
  const path = () => { x.beginPath(); x.moveTo(hx - 26, top); x.bezierCurveTo(hx - w * 0.75, top + h * 0.35, hx - w * 0.6, top + h, hx, top + h); x.bezierCurveTo(hx + w * 0.6, top + h, hx + w * 0.75, top + h * 0.35, hx + 26, top); x.closePath(); };
  if (full) { // fish inside, over a deep-water backing
    x.save(); path(); x.fillStyle = 'rgba(28,66,98,0.92)'; x.fill(); x.clip();
    const R = rng(7);
    for (let i = 0; i < 14; i++) {
      const fx = hx + (R() - 0.5) * w * 0.9, fy = top + 30 + R() * (h - 40), a = (R() - 0.5) * 1.2 + Math.sin(t * 9 + i) * 0.15 * wiggle;
      x.save(); x.translate(fx, fy); x.rotate(a); x.shadowColor = 'rgba(190,240,255,0.9)'; x.shadowBlur = 14;
      x.fillStyle = i % 3 ? '#dfe9f2' : '#c4d6e6'; x.beginPath(); x.ellipse(0, 0, 30, 12, 0, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.moveTo(-26, 0); x.lineTo(-44, -12); x.lineTo(-44, 12); x.fill();
      x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(6, -4, 10, 3, 0, 0, Math.PI * 2); x.fill(); x.restore();
    }
    x.restore();
  }
  // mesh
  x.save(); path(); x.clip(); x.strokeStyle = 'rgba(214,196,150,0.85)'; x.lineWidth = 2.2;
  for (let k = -12; k < 12; k++) { x.beginPath(); x.moveTo(hx + k * 16 - 100, top); x.lineTo(hx + k * 16 + 100, top + h + 40); x.moveTo(hx + k * 16 + 100, top); x.lineTo(hx + k * 16 - 100, top + h + 40); x.stroke(); }
  x.restore(); path(); x.strokeStyle = '#cdb98f'; x.lineWidth = 4; x.stroke();
  // under the waterline the net disappears
  x.save(); x.globalCompositeOperation = 'destination-out';
  const g = x.createLinearGradient(0, waterY - 14, 0, waterY + 18); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
  x.fillStyle = g; x.fillRect(0, waterY - 14, CHW, CHH); x.restore();
  ctx.drawImage(tmpC, 0, 0);
  return { x: hx, y: top + h };
}

// ---------- set textures ----------
const GLOW = (() => { const c = canvas(256, 256), x = c.getContext('2d'); const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.55)'); g.addColorStop(0.6, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return tex(c); })();
function gradTex(stops, w = 16, h = 1024) { const c = canvas(w, h), x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, h); stops.forEach(([o, col]) => g.addColorStop(o, col)); x.fillStyle = g; x.fillRect(0, 0, w, h); return tex(c); }
const SKY_NIGHT = gradTex([[0, '#03050f'], [0.35, '#070c22'], [0.62, '#111a3e'], [0.7, '#1d2552'], [0.73, '#262d5c'], [1, '#0b1228']]);
const SKY_DAWN = gradTex([[0, '#26315e'], [0.3, '#5a5a8a'], [0.52, '#c88a86'], [0.66, '#f6b98a'], [0.72, '#ffd9a0'], [1, '#e8a878']]);
function shoreTex(dawn) {
  const c = canvas(2048, 256), x = c.getContext('2d'); const R = rng(11);
  x.filter = 'blur(3px)'; x.fillStyle = dawn ? '#5b5470' : '#0a0f24'; x.beginPath(); x.moveTo(0, 256);
  for (let i = 0; i <= 2048; i += 64) x.lineTo(i, 150 + Math.sin(i / 230) * 30 + Math.sin(i / 97) * 14 + R() * 6);
  x.lineTo(2048, 256); x.fill();
  if (!dawn) for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(255,${190 + R() * 40 | 0},110,${0.6 + R() * 0.4})`; x.beginPath(); x.arc(R() * 2048, 175 + R() * 40, 2 + R() * 2.5, 0, Math.PI * 2); x.fill(); }
  return tex(c, 6);
}
function waterTex(dawn) {
  const c = canvas(512, 1024), x = c.getContext('2d'); const R = rng(dawn ? 5 : 3);
  const g = x.createLinearGradient(0, 0, 0, 1024);
  if (dawn) { g.addColorStop(0, '#e8b88e'); g.addColorStop(0.15, '#a98a8c'); g.addColorStop(0.6, '#4d5679'); g.addColorStop(1, '#262c48'); }
  else { g.addColorStop(0, '#1b2452'); g.addColorStop(0.12, '#111a3c'); g.addColorStop(0.6, '#070d22'); g.addColorStop(1, '#03060f'); }
  x.fillStyle = g; x.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 140; i++) { const y = Math.pow(R(), 1.6) * 1024, w = 20 + R() * 90 * (0.3 + y / 1024); x.strokeStyle = dawn ? `rgba(255,225,190,${0.12 + R() * 0.2})` : `rgba(120,150,230,${0.06 + R() * 0.12})`; x.lineWidth = 1 + y / 600; x.beginPath(); const x0 = R() * 512; x.moveTo(x0, y); x.lineTo(x0 + w, y); x.stroke(); }
  return tex(c, 20);
}
function frontWaterTex(dawn) {
  const c = canvas(512, 512), x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512);
  if (dawn) { g.addColorStop(0, 'rgba(70,86,128,0)'); g.addColorStop(0.03, 'rgba(70,86,128,1)'); g.addColorStop(1, '#1b2038'); }
  else { g.addColorStop(0, 'rgba(14,24,58,0)'); g.addColorStop(0.03, 'rgba(14,24,58,1)'); g.addColorStop(1, '#03060f'); }
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  x.strokeStyle = dawn ? 'rgba(255,220,180,0.55)' : 'rgba(110,140,220,0.45)'; x.lineWidth = 3;
  x.beginPath(); for (let i = 0; i <= 512; i += 8) x.lineTo(i, 12 + Math.sin(i / 512 * Math.PI * 4) * 4); x.stroke();
  const R = rng(9); for (let i = 0; i < 40; i++) { x.strokeStyle = dawn ? 'rgba(255,220,180,0.2)' : 'rgba(100,130,210,0.15)'; x.lineWidth = 2; const y = 30 + R() * 480, x0 = R() * 512; x.beginPath(); x.moveTo(x0, y); x.lineTo(x0 + 30 + R() * 60, y); x.stroke(); }
  return tex(c, 14);
}
// hull: world rect x -2.65..3.35, y -3.55..-1.15
const HULL = { x0: -2.65, x1: 3.35, y0: -3.55, y1: -1.15, k: 240 };
function hullTex() {
  const w = (HULL.x1 - HULL.x0) * HULL.k, h = (HULL.y1 - HULL.y0) * HULL.k, c = canvas(w, h), x = c.getContext('2d');
  const X = wx => (wx - HULL.x0) * HULL.k, Y = wy => (HULL.y1 - wy) * HULL.k;
  const sheer = u => { const a = [-2.45, -1.45], c = [0.2, -2.05], b = [3.15, -1.3]; const v = 1 - u; return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]; };
  const hullPath = () => {
    x.beginPath(); x.moveTo(X(-2.45), Y(-1.45));
    for (let u = 0; u <= 1.0001; u += 0.02) { const [a, b] = sheer(u); x.lineTo(X(a), Y(b)); }
    x.quadraticCurveTo(X(2.95), Y(-3.1), X(2.0), Y(-3.35)); x.lineTo(X(-1.5), Y(-3.35)); x.quadraticCurveTo(X(-2.3), Y(-3.2), X(-2.45), Y(-1.45)); x.closePath();
  };
  hullPath(); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5a3a23'); g.addColorStop(0.5, '#43291a'); g.addColorStop(1, '#24160d'); x.fillStyle = g; x.fill();
  x.save(); hullPath(); x.clip(); x.strokeStyle = 'rgba(28,16,9,0.85)'; x.lineWidth = 4;
  for (let k = 1; k < 6; k++) { x.beginPath(); for (let u = 0; u <= 1.0001; u += 0.02) { const [a, b] = sheer(u); x.lineTo(X(a), Y(b - k * 0.3)); } x.stroke(); }
  x.restore();
  x.strokeStyle = '#86593a'; x.lineWidth = 16; x.lineCap = 'round'; x.beginPath(); for (let u = 0; u <= 1.0001; u += 0.02) { const [a, b] = sheer(u); x.lineTo(X(a), Y(b)); } x.stroke();
  x.strokeStyle = 'rgba(255,214,160,0.35)'; x.lineWidth = 4; x.beginPath(); for (let u = 0; u <= 1.0001; u += 0.02) { const [a, b] = sheer(u); x.lineTo(X(a), Y(b) - 5); } x.stroke();
  return tex(c);
}
function mastTex() {
  const c = canvas(240, 940), x = c.getContext('2d'); // world x 0.35..1.35, y -1.9..2.0 (k ~240)
  x.fillStyle = '#3a2414'; x.fillRect(52, 40, 18, 900); // mast at x~0.6
  x.fillRect(52, 90, 120, 10); // arm
  x.strokeStyle = '#2a1a0e'; x.lineWidth = 3; x.beginPath(); x.moveTo(150, 100); x.lineTo(150, 160); x.stroke();
  x.fillStyle = '#2a1a0e'; x.fillRect(120, 160, 60, 10); x.fillRect(120, 236, 60, 10); x.fillRect(122, 168, 6, 70); x.fillRect(172, 168, 6, 70);
  return tex(c);
}
function glassTex() { const c = canvas(64, 96), x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 64, 96); return tex(c); }
function moonTex() { const c = canvas(256, 256), x = c.getContext('2d'); x.filter = 'blur(2px)'; x.fillStyle = '#efeadb'; x.beginPath(); x.arc(128, 128, 60, 0, Math.PI * 2); x.fill(); x.fillStyle = 'rgba(200,196,180,0.5)'; x.beginPath(); x.arc(110, 112, 14, 0, 7); x.arc(150, 150, 10, 0, 7); x.fill(); return tex(c); }

// ---------- world (one per panel) ----------
function buildWorld(id) {
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(18, 1, 0.1, 200); cam.position.set(0, 0, 30);
  const w = { id, scene, cam };
  const add = (m, x, y, z) => { m.position.set(x, y, z); scene.add(m); return m; };
  const at = (m, x, y, z) => { const s = depthScale(z); m.position.set(x * s, y * s, z); m.scale.multiplyScalar(s); scene.add(m); return m; };
  w.sky = at(plane(220, VIS * 1.8, SKY_NIGHT, 0), 0, 1.6, -40);
  w.skyD = at(plane(220, VIS * 1.8, SKY_DAWN, 0, { opacity: 0 }), 0, 1.6, -40);
  w.moon = at(plane(1.8, 1.8, moonTex(), 1), 4.3, 0.7 + SY, -38);
  w.moonGlow = at(new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0x9fb2ff, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthTest: false })), 4.3, 0.7 + SY, -37);
  w.moonGlow.scale.set(4, 4, 1).multiplyScalar(depthScale(-37)); w.moonGlow.renderOrder = 1;
  w.sun = at(new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xffd7a0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthTest: false })), 2.6, -0.9 + SY, -37);
  w.sun.scale.set(7, 7, 1).multiplyScalar(depthScale(-37)); w.sun.renderOrder = 1;
  // stars
  const R = rng(id === 'top' ? 21 : 22), sp = [];
  for (let i = 0; i < 220; i++) sp.push((R() - 0.5) * 120, -0.6 + R() * 12, -39);
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  w.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0.8, depthTest: false }));
  w.stars.renderOrder = 2; scene.add(w.stars);
  w.shore = at(plane(140, 1.6, shoreTex(false), 3), 0, -0.55 + SY, -24);
  w.shoreD = at(plane(140, 1.6, shoreTex(true), 3, { opacity: 0 }), 0, -0.55 + SY, -24);
  w.water = add(plane(200, 11, waterTex(false), 4), 0, -0.95 - 5.5 + SY, -1);
  w.waterD = add(plane(200, 11, waterTex(true), 4, { opacity: 0 }), 0, -0.95 - 5.5 + SY, -1);
  w.water.scale.setScalar(depthScale(-1)); w.waterD.scale.setScalar(depthScale(-1));
  // moon streak on the water
  w.streak = add(new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0x8ea4ff, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthTest: false })), 4.3, -2.0 + SY, -0.9);
  w.streak.scale.set(1.0, 2.6, 1); w.streak.renderOrder = 5;
  // mist
  w.mist = []; for (let i = 0; i < 6; i++) { const m = add(new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xa8b8e0, transparent: true, opacity: 0.1, depthTest: false })), 0, -2.0 - (i % 3) * 0.5 + SY, -0.5); m.scale.set(6, 0.9, 1); m.renderOrder = i < 3 ? 6 : 16; w.mist.push(m); }
  // boat group
  w.boat = new THREE.Group(); scene.add(w.boat);
  const ba = (m, x, y, z) => { m.position.set(x, y, z); w.boat.add(m); return m; };
  w.ambient = ba(new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xffa860, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthTest: false })), 0.9, 0.2, -0.2); w.ambient.scale.set(9, 7, 1); w.ambient.renderOrder = 6;
  w.mast = ba(plane(1.0, 3.92, mastTex(), 7), 0.85, 0.05, 0.3);
  w.glass = ba(plane(0.21, 0.29, glassTex(), 8), 0.95 + 0.0, 2.0 - 0.05 - 1.15 - 0.0 + 0.04, 0.35);
  w.glass.position.set(0.48 + 0.6 - 0.13, 2.0 - (203 / 940) * 3.92 + 0.02, 0.35);
  w.lamp = ba(new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xffb85a, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthTest: false })), w.glass.position.x, w.glass.position.y, 0.4); w.lamp.scale.set(3.2, 3.2, 1); w.lamp.renderOrder = 9;
  w.aura = ba(new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xffcf80, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthTest: false })), 0, 0, 0.5); w.aura.scale.set(6.6, 6.6, 1); w.aura.renderOrder = 10;
  const charPlane = (order, inBoat) => { const c = canvas(CHW, CHH); const t = tex(c); const m = plane(CHW / K, CHH / K, t, order); (inBoat ? w.boat : scene).add(m); m.position.z = 0.6; return { c, ctx: c.getContext('2d'), t, m }; };
  w.you = charPlane(11, true); w.youNet = charPlane(14, true);
  w.jes = charPlane(12, id === 'bottom'); w.jesNet = charPlane(14, id === 'bottom');
  w.hull = ba(plane(HULL.x1 - HULL.x0, HULL.y1 - HULL.y0, hullTex(), 13), (HULL.x0 + HULL.x1) / 2, (HULL.y0 + HULL.y1) / 2, 1.5);
  w.front = add(plane(200, 9, frontWaterTex(false), 15), 0, -3.0 - 4.5 + SY, 2.5);
  w.frontD = add(plane(200, 9, frontWaterTex(true), 15, { opacity: 0 }), 0, -3.0 - 4.5 + SY, 2.5);
  // fx canvas (particles, ripples, heap) in world x -7..7, y -5.5..5.5
  const fc = canvas(1400, 1100); w.fx = { c: fc, ctx: fc.getContext('2d'), t: tex(fc) };
  w.fxm = add(plane(14, 11, w.fx.t, 17), 0, 0, 3); w.fxm.scale.setScalar(1);
  return w;
}
const WX = (wx) => (wx + 7) * 100, WY = (wy) => (5.5 - wy) * 100; // world -> fx canvas

// ---------- per-panel state ----------
const YOU_TINT = ['#c9ccd6', '#c0c4ce', '#9ba0a9', '#6f7480', '#3e444d', '#1f232b'];
function stepColor(arr, s) { const i = Math.min(Math.floor(s), arr.length - 2); return mixC(arr[i], arr[i + 1], s - i); }
function topYouPhase(t) { // integrated haul phase (1.2 s, then 2.0 s from pill 5)
  const t5 = 16.4; return t < t5 ? t / 1.2 : t5 / 1.2 + (t - t5) / 2.0;
}
function stateTop(t) {
  const s = ladder(t), dawn = t >= B.miracle;
  const st = { dawn, bg: lerp(1, 0.3, s / 5), lamp: [1, 0.85, 0.62, 0.45, 0.25, 0][Math.min(5, Math.round(s))] * 1, mist: 0.1 + 0.05 * Math.min(s, 4), bloom: lerp(0.35, 0.12, s / 5) };
  st.lamp = lerp(1, 0, s / 5) * (s > 3.5 && s < 5 ? 0.7 + 0.3 * Math.sin(t * 37) * Math.sin(t * 13) : 1);
  if (s >= 4.95) st.lamp = 0;
  st.youTint = stepColor(YOU_TINT, s); st.youGlow = lerp(0.35, 0, s / 3);
  st.jesTint = mixC('#ffffff', '#d9d4cc', s / 5); st.jesX = -3.05; st.spot = lerp(0.08, 0.3, s / 5);
  // YOU action
  let pose, rope = 120, netMode = 'hand', full = false;
  if (t < 16.4) { pose = haulPose(topYouPhase(t) % 1, false); }
  else if (t < 21.8) { pose = haulPose(topYouPhase(t) % 1, true); }
  else if (t < B.kneel) { pose = blend(haulPose(topYouPhase(21.8) % 1, true), POSE.slumpStand, sine(seg(t, 21.8, 22.2))); netMode = t > 22.0 ? 'heap' : 'hand'; }
  else if (t < B.collapse) { pose = blend(POSE.slumpStand, POSE.kneel, sine(seg(t, B.kneel, B.kneel + 0.5))); netMode = 'heap'; }
  else if (t < B.miracle) { pose = blend(POSE.kneel, POSE.slump, easeInQ(seg(t, B.collapse, B.collapse + 0.4))); netMode = 'heap'; }
  else { pose = blend(POSE.slump, POSE.hold, backOut(seg(t, B.miracle + 0.05, B.miracle + 0.4))); netMode = 'hand'; full = true; rope = lerp(120, 10, seg(t, B.miracle + 0.05, B.miracle + 0.4)); }
  if (t >= B.kneel && t < B.collapse) pose = { ...pose, lean: pose.lean + Math.sin(t * 38) * 0.6 };
  if (t < 21.8 || t >= B.miracle + 0.4) pose = breathe(pose, t, 0.5);
  st.you = { pose: { ...pose, rope }, x: 1.85, feet: -2.6, netMode, full };
  // Jesus: idle folded, offers when he speaks, walks + commands at the climax
  let jp = POSE.fold, jx = -3.05;
  const offer = BUB.find(b => b.panel === 'top' && b.who === 'jesus' && t >= b.t - 0.25 && t < b.fadeEnd + 0.3);
  if (offer) jp = blend(POSE.fold, POSE.offer, sine(Math.min((t - offer.t + 0.25) / 0.25, (offer.fadeEnd + 0.3 - t) / 0.25)));
  if (t >= B.walk && t < B.raise) { const u = seg(t, B.walk, B.raise); jx = lerp(-3.05, -2.25, u); jp = walkPose((t - B.walk) / 1.07); }
  else if (t >= B.raise) { jx = -2.25; jp = blend(POSE.fold, POSE.command, sine(seg(t, B.raise, B.raise + 0.27))); if (t > B.miracle + 1.0) jp = blend(POSE.command, POSE.fold, sine(seg(t, B.miracle + 1.0, B.miracle + 1.4))); }
  st.jes = { pose: breathe(jp, t + 0.7, 0.6), x: jx, feet: -3.12 + SY, onWater: true };
  if (dawn) { st.bg = 1; st.lamp = 0; st.youTint = hex('#ffffff'); st.youGlow = 0.9; st.jesTint = hex('#ffffff'); st.mist = 0.14; st.bloom = lerp(1.0, 0.6, seg(t, B.miracle, B.miracle + 1)); st.spot = 0; }
  st.wave = t >= B.wave && t < B.wave + 1.1 ? Math.sin((t - B.wave) / 1.0 * Math.PI * 2) * Math.sin(seg(t, B.wave, B.wave + 1.1) * Math.PI) : 0;
  return st;
}
function stateBottom(t) {
  const end = t >= B.miracle; // offscreen until return; then mirrors the top's final tableau
  if (end) { const s = stateTop(t); s.bloom = 0.7; return s; }
  const dim = seg(t, 21.8, 22.3);
  const st = { dawn: false, bg: lerp(1, 0.5, dim), lamp: 1, mist: 0.08, bloom: lerp(0.55, 0.25, dim) };
  st.youTint = mixC('#fbfaf6', '#8a8a92', dim); st.youGlow = lerp(0.85, 0.1, dim); st.jesTint = mixC('#ffffff', '#b8b0a8', dim);
  st.spot = 0; st.aura = lerp(0.32, 0.16, dim);
  // Jesus hauls a full net, steady 1.2 s cycle
  st.jes = { pose: haulPose((t / 1.2 + 0.15) % 1, false), x: 1.85, feet: -2.6, netMode: 'hand', full: true };
  // YOU relaxed, cheers on "TOO HEAVY", little bounce
  let yp = breathe(POSE.stand, t, 0.8); yp.bob = Math.abs(Math.sin(t * Math.PI / 0.6)) * 4;
  const cheer = seg(t, 12.5, 12.75) * (1 - seg(t, 14.1, 14.4));
  if (cheer > 0) yp = blend(yp, POSE.cheer, sine(cheer));
  st.you = { pose: yp, x: -1.0, feet: -2.6, netMode: 'none' };
  st.wave = t >= B.wave && t < B.wave + 1.1 ? Math.sin((t - B.wave) / 1.0 * Math.PI * 2) * Math.sin(seg(t, B.wave, B.wave + 1.1) * Math.PI) * 0.8 : 0;
  return st;
}
function counterValue(id, t) {
  if (t >= B.miracle) return Math.round(EP.finalCount * easeOut(seg(t, B.miracle, B.miracle + 0.8)) + (id === 'bottom' ? 0 : 0));
  if (id === 'top') return 0;
  const hauls = Math.floor(t / 1.2 + 0.15 - 0.72); const R = rng(3); let n = 0; for (let k = 0; k < Math.max(0, hauls); k++) n += 2 + Math.floor(R() * 3); return n;
}

// ---------- apply state + draw characters ----------
function updateWorld(w, t, st, rect) {
  const dawnU = st.dawn ? 1 : 0;
  const bg = st.bg;
  const tint = (m, k = 1) => m.material.color.setScalar(clamp(bg * k, 0, 1));
  [w.sky, w.shore, w.water, w.front, w.hull, w.mast].forEach(m => tint(m));
  w.skyD.material.opacity = w.shoreD.material.opacity = w.waterD.material.opacity = w.frontD.material.opacity = dawnU;
  w.sky.visible = w.shore.visible = w.water.visible = w.front.visible = !st.dawn;
  w.moon.material.opacity = st.dawn ? 0 : clamp(0.4 + bg * 0.6); w.moonGlow.material.opacity = st.dawn ? 0 : 0.3 * bg; w.streak.material.opacity = st.dawn ? 0 : 0.22 * bg;
  w.sun.material.opacity = st.dawn ? 0.9 : 0;
  w.stars.material.opacity = st.dawn ? 0 : (0.55 + 0.25 * Math.sin(t * 2.3)) * (0.5 + 0.5 * bg);
  const lampC = mixC('#3a3026', '#ffe8a0', st.lamp); w.glass.material.color.copy(lampC);
  w.lamp.material.opacity = 0.6 * st.lamp * (0.94 + 0.06 * Math.sin(t * 31) * Math.sin(t * 17));
  w.ambient.material.opacity = 0.16 * st.lamp;
  if (st.dawn) { w.glass.material.color.set('#8a7a60'); }
  w.mist.forEach((m, i) => { const base = [-4, 1.5, 4.5, -1.5, 3, -5][i]; m.position.x = ((base + t * 0.12 * (i % 2 ? 1 : -1) + 7) % 14 + 14) % 14 - 7; m.material.opacity = st.mist * (i < 3 ? 1 : 0.7); m.material.color.set(st.dawn ? '#ffd9b0' : '#a8b8e0'); });
  // boat bob + wave
  const rot = 0.6 * Math.sin(t * Math.PI * 2 / 3.2) + 5 * (st.wave || 0);
  w.boat.rotation.z = THREE.MathUtils.degToRad(rot); w.boat.position.y = SY + 0.04 * Math.sin(t * Math.PI * 2 / 2.4) - 0.08 * Math.abs(st.wave || 0);
  // aura / spotlight around Jesus
  const jx = st.jes.x, jy = st.jes.feet + 0.535 * VIS * 0.62;
  w.aura.position.set(jx, jy, 0.5);
  if (st.jes && w.jes.m.parent !== w.boat) { w.aura.position.set(jx - w.boat.position.x, jy - w.boat.position.y, 0.5); }
  w.aura.material.opacity = st.aura ?? st.spot ?? 0; w.aura.material.color.set(st.aura ? '#ffcf80' : '#fff0c8');
  // characters
  const waterYfor = feet => GROUND + (feet + 3.0) * K; // boat-local water level is -3.0
  const place = (cp, x, feet) => { cp.m.position.x = x; cp.m.position.y = feet + (GROUND - CHH / 2) / K; };
  // YOU
  const yc = w.you.ctx; yc.clearRect(0, 0, CHW, CHH);
  const ys = drawYou(yc, st.you.pose, { glow: st.youGlow });
  w.you.t.needsUpdate = true; place(w.you, st.you.x, st.you.feet); place(w.youNet, st.you.x, st.you.feet);
  w.you.m.material.color.copy(st.youTint);
  const nc = w.youNet.ctx; nc.clearRect(0, 0, CHW, CHH); w.netEnd = null;
  if (st.you.netMode === 'hand') w.netEnd = drawNet(nc, ys, st.you.pose.rope ?? 120, st.you.full, waterYfor(st.you.feet), t, st.dawn ? 1 : 0.3);
  w.youNet.t.needsUpdate = true; w.youNet.m.material.color.setScalar(st.dawn ? 1 : clamp(0.35 + 0.65 * bg));
  // Jesus
  const jc = w.jes.ctx; jc.clearRect(0, 0, CHW, CHH);
  const js = drawJesus(jc, st.jes.pose); w.jes.t.needsUpdate = true; const jLocal = (st.jes.onWater && w.jes.m.parent === w.boat) ? [st.jes.x - w.boat.position.x, st.jes.feet - w.boat.position.y] : [st.jes.x, st.jes.feet];
  place(w.jes, ...jLocal); place(w.jesNet, ...jLocal);
  w.jes.m.material.color.copy(st.jesTint);
  const jn = w.jesNet.ctx; jn.clearRect(0, 0, CHW, CHH);
  if (st.jes.netMode === 'hand') drawNet(jn, js, st.jes.pose.rope ?? 120, true, waterYfor(st.jes.feet), t);
  w.jesNet.t.needsUpdate = true; w.jesNet.m.material.color.copy(st.jesTint);
  w.skel = { you: ys, jes: js };
  drawFx(w, t, st);
}
// ---------- particles / fx (pure functions of t) ----------
function star4(x, cx, cy, r, a) { x.globalAlpha = a; x.beginPath(); x.moveTo(cx, cy - r); x.quadraticCurveTo(cx, cy, cx + r, cy); x.quadraticCurveTo(cx, cy, cx, cy + r); x.quadraticCurveTo(cx, cy, cx - r, cy); x.quadraticCurveTo(cx, cy, cx, cy - r); x.fill(); x.globalAlpha = 1; }
function drawFx(w, t, st) {
  const x = w.fx.ctx; x.clearRect(0, 0, 1400, 1100);
  // ripples under Jesus' feet (top panel: he stands on the water)
  if (w.id === 'top' || st.dawn) {
    for (let k = 0; k < 3; k++) { const u = ((t / 1.6 + k / 3) % 1); x.strokeStyle = `rgba(${st.dawn ? '255,230,200' : '170,190,255'},${0.45 * (1 - u)})`; x.lineWidth = 3; x.beginPath(); x.ellipse(WX(st.jes.x), WY(st.jes.feet + 0.05), 40 + u * 120, 8 + u * 22, 0, 0, Math.PI * 2); x.stroke(); }
  }
  // net heap hanging over the bow (top, before the miracle)
  if (st.you.netMode === 'heap') {
    x.strokeStyle = 'rgba(190,172,130,0.8)'; x.lineWidth = 3; const bx = WX(3.05), by = WY(-1.45 + SY);
    for (let k = 0; k < 6; k++) { x.beginPath(); x.moveTo(bx - 10 + k * 6, by); x.quadraticCurveTo(bx + 30 + k * 4, by + 60, bx + 20 + k * 5, by + 130); x.stroke(); }
  }
  // drips from the empty net (top, while hauling)
  if (w.id === 'top' && st.you.netMode === 'hand' && !st.you.full && w.netEnd) {
    const ph = topYouPhase(t) % 1; if (ph > 0.6) {
      const R = rng(Math.floor(topYouPhase(t)) + 1);
      for (let k = 0; k < 4; k++) { const age = (ph - 0.6 - k * 0.07) * (t < 16.4 ? 1.2 : 2.0); if (age < 0) continue; const ex = w.you.m.position.x + (w.netEnd.x - HIPX) / K, ey = w.boat.position.y + w.you.m.position.y + (CHH / 2 - w.netEnd.y) / K;
        x.fillStyle = 'rgba(170,200,255,0.8)'; x.beginPath(); x.arc(WX(ex + (R() - 0.5) * 0.4), WY(ey - 4.9 * age * age * 4), 4, 0, 7); x.fill(); }
    }
  }
  // wave beat: splash (top) / silver sparkles (bottom)
  if (t >= B.wave && t < B.wave + 1.4 && !st.dawn) {
    const R = rng(w.id === 'top' ? 31 : 32);
    for (let i = 0; i < 40; i++) {
      const t0 = B.wave + 0.15 + R() * 0.4, age = t - t0, sx = 1.8 + R() * 1.8, vx = (R() - 0.5) * 3, vy = 2 + R() * 3;
      if (age < 0 || age > 0.8) continue;
      const px = sx + vx * age, py = -1.9 + SY + vy * age - 4.5 * age * age;
      if (w.id === 'top') { x.fillStyle = `rgba(185,210,245,${0.85 * (1 - age / 0.8)})`; x.beginPath(); x.arc(WX(px), WY(py), 4 + R() * 4, 0, 7); x.fill(); }
      else { x.fillStyle = '#eef6ff'; star4(x, WX(px), WY(-1.2 + SY + R() * 2.5 + age * 0.6), 8 + R() * 8, Math.sin(Math.PI * age / 0.8)); }
    }
  }
  // miracle: water burst + golden sparkles around the net
  if (st.dawn && t < B.miracle + 2.2) {
    const R = rng(77);
    for (let i = 0; i < 90; i++) {
      const age = t - B.miracle - R() * 0.15, ang = R() * Math.PI * 2, sp = 1 + R() * 3.5; if (age < 0 || age > 1.6) continue;
      const px = 3.4 + Math.cos(ang) * sp * age, py = -1.2 + SY + Math.sin(ang) * sp * age - 2.0 * age * age;
      if (i % 2) { x.fillStyle = `rgba(255,236,190,${1 - age / 1.6})`; x.beginPath(); x.arc(WX(px), WY(py), 3 + R() * 5, 0, 7); x.fill(); }
      else { x.fillStyle = '#fff6dc'; star4(x, WX(px), WY(py), 10 + R() * 10, 1 - age / 1.6); }
    }
  }
  if (st.dawn) { // gentle glints on the full net
    const R = rng(88); x.fillStyle = '#ffffff';
    for (let i = 0; i < 8; i++) { const ph = (t * 1.4 + R()) % 1; star4(x, WX(3.0 + R() * 1.0), WY(-0.4 + SY - R() * 1.5), 10, Math.sin(ph * Math.PI) * 0.9); }
  }
  w.fx.t.needsUpdate = true;
}

// ---------- 2D UI overlay ----------
const FONT = 'Anton';
function fit(ctx, txt, px) { ctx.font = `${px}px ${FONT}`; return ctx.measureText(txt).width; }
function textC(ctx, txt, x, y, px, col, opt = {}) {
  ctx.font = `${px}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  if (opt.shadow) { ctx.shadowColor = opt.shadow; ctx.shadowBlur = opt.blur ?? 8; ctx.shadowOffsetY = opt.oy ?? 2; }
  ctx.fillStyle = col; ctx.fillText(txt, x, y); ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
}
const SZ = { title: 92, label: 70, bubble: 50, tag: 40, pill: 36, counter: 34 };
function projectHead(w, which, rectH, y0) {
  const s = w.skel[which]; const cp = which === 'you' ? w.you : w.jes; const r = L.head / 2;
  let hy = s.head[1] - r; if (which === 'jes') hy -= r * 0.75 + 16;
  const v = new THREE.Vector3((s.head[0] - CHW / 2) / K, (CHH / 2 - hy) / K, 0); cp.m.localToWorld(v); v.project(w.cam);
  return { x: (v.x + 1) / 2 * W, y: y0 + (1 - v.y) / 2 * rectH };
}
function drawTag(ctx, who, x, y, a) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  const txt = who === 'you' ? 'YOU' : 'JESUS', tw = fit(ctx, txt, SZ.tag), w = tw + 26, h = 46;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h, w, h, 12);
  if (who === 'jesus') { ctx.shadowColor = 'rgba(255,215,120,0.75)'; ctx.shadowBlur = 18; const g = ctx.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, '#fbe4a2'); g.addColorStop(1, '#ebd489'); ctx.fillStyle = g; ctx.fill(); ctx.shadowBlur = 0; }
  else { ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = '#222'; ctx.lineWidth = 1.5; ctx.stroke(); }
  textC(ctx, txt, x, y - 9, SZ.tag, '#0c0c0c'); ctx.restore();
}
function drawBubble(ctx, b, t, hx, hy, rect) {
  const fi = Math.floor((t - b.t) * FPS + 1e-6); const pop = [0.05, 0.8, 1.08, 1.03, 1][Math.min(Math.max(fi, 0), 4)];
  const alpha = t > b.end ? 1 - clamp((t - b.end) / (5 / 30)) : 1; if (alpha <= 0) return;
  const shown = clamp(Math.floor((t - b.t - 1 / 30) * 45) + 1, 0, b.text.length);
  const tw = fit(ctx, b.text, SZ.bubble), w = tw + 2 * 0.024 * W, h = 0.041 * H;
  let cx = clamp(hx, w / 2 + 0.015 * W, W - w / 2 - 0.015 * W); const by = Math.max(hy - 0.018 * H, rect.y0 + h + 0.075 * H);
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(cx, by - h / 2); ctx.scale(pop, pop); ctx.translate(-cx, -(by - h / 2));
  ctx.beginPath(); ctx.roundRect(cx - w / 2, by - h, w, h, 0.017 * W);
  const tx = clamp(hx, cx - w / 2 + 24, cx + w / 2 - 24); ctx.moveTo(tx - 12, by - 1); ctx.lineTo(tx, by + 14); ctx.lineTo(tx + 12, by - 1);
  if (b.who === 'jesus') { ctx.shadowColor = 'rgba(255,217,138,0.85)'; ctx.shadowBlur = 22; ctx.fillStyle = '#fdf5df'; }
  else { ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3; ctx.fillStyle = '#fefcfc'; }
  ctx.fill(); ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.strokeStyle = '#1e1e1e'; ctx.lineWidth = 2; ctx.stroke();
  ctx.font = `${SZ.bubble}px ${FONT}`; ctx.textAlign = 'left'; ctx.fillStyle = '#111';
  ctx.fillText(b.text.slice(0, shown), cx - tw / 2, by - h / 2 + SZ.bubble * 0.36);
  ctx.restore();
}
function drawPill(ctx, t, y) {
  const i = pillIndex(t), txt = EP.pills[i][1], since = t - EP.pills[i][0];
  const pop = i > 0 && since < 5 / 30 ? lerp(1.15, 1, easeOut(since / (5 / 30))) : 1, flash = i > 0 ? 1 - clamp(since / (5 / 30)) : 0;
  const tw = fit(ctx, txt, SZ.pill), w = tw + 2 * 0.033 * W, h = 0.036 * H;
  ctx.save(); ctx.translate(W / 2, y); ctx.scale(pop, pop);
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = '#0a0f24'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#000'; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = flash > 0 ? mixC('#f4da87', '#ffffff', flash).getStyle() : '#f4da87'; ctx.stroke();
  textC(ctx, txt, 0, SZ.pill * 0.37, SZ.pill, '#f4da87'); ctx.restore();
}
function topLabelText(t) {
  const L0 = EP.labels.top;
  if (t < B.labelDelete) return { txt: L0, gold: false };
  if (t < B.captionType) { const k = Math.floor((t - B.labelDelete) * FPS / 1.5); return { txt: L0.slice(0, Math.max(0, L0.length - k)), gold: false }; }
  const k = Math.floor((t - B.captionType) * FPS / 1.3) + 1; return { txt: EP.caption.slice(0, clamp(k, 0, EP.caption.length)), gold: true };
}
function drawUI(ctx, t, lay, worlds) {
  const lt = lay.top, lb = lay.bottom;
  for (const [id, rect] of [['top', lt], ['bottom', lb]]) {
    const ph = rect.y1 - rect.y0; if (ph < 4) continue;
    const w = worlds[id];
    ctx.save(); ctx.beginPath(); ctx.rect(0, rect.y0, W, ph); ctx.clip();
    // label
    const lab = id === 'top' ? topLabelText(t) : { txt: EP.labels.bottom, gold: false };
    const ly = id === 'top' ? rect.y0 + 0.03 * H + 0.027 * H : rect.y0 + 0.02 * H + 62;
    textC(ctx, lab.txt, W / 2, ly, SZ.label, lab.gold ? '#f4da87' : '#ffffff', { shadow: lab.gold ? 'rgba(255,210,120,0.7)' : 'rgba(0,0,0,0.6)', blur: lab.gold ? 14 : 8 });
    // counter
    const cv = counterValue(id, t), red = id === 'top' && t >= 21.8 && t < B.miracle;
    ctx.font = `${SZ.counter}px ${FONT}`; ctx.textAlign = 'right'; ctx.fillStyle = red ? '#d9605a' : 'rgba(207,211,240,0.88)';
    if (id === 'bottom' && t >= 21.8 && t < B.miracle) ctx.fillStyle = 'rgba(138,142,153,0.8)';
    ctx.fillText(`${EP.counterWord} ${cv}`, 0.93 * W, ly + 0.035 * H);
    // tags + bubbles
    const st = w.state;
    const heads = {}; for (const who of ['you', 'jesus']) heads[who] = projectHead(w, who === 'you' ? 'you' : 'jes', ph, rect.y0);
    for (const who of ['you', 'jesus']) {
      const sp = BUB.filter(b => b.panel === id && b.who === who).map(b => clamp(Math.min((t - b.t + 3 / 30) / (3 / 30), (b.fadeEnd + 3 / 30 - t) / (3 / 30))));
      drawTag(ctx, who, heads[who].x, heads[who].y - 8, 1 - Math.max(0, ...sp));
    }
    for (const who of ['you', 'jesus']) activeBubbles(t).filter(b => b.panel === id && b.who === who).forEach(b => drawBubble(ctx, b, t, heads[who].x, heads[who].y - 8, rect));
    ctx.restore();
  }
  // title band
  if (t < 2.8) {
    const off = -0.11 * H * titleE(t);
    ctx.save(); ctx.translate(0, off);
    const g = ctx.createLinearGradient(0, 0, 0, 0.11 * H); g.addColorStop(0, '#07040a'); g.addColorStop(1, '#0f0d13'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 0.11 * H);
    const [a, gold] = [EP.title.text.replace(EP.title.gold, '').trimEnd() + ' ', EP.title.gold];
    const wa = fit(ctx, a, SZ.title), wg = fit(ctx, gold, SZ.title), x0 = W / 2 - (wa + wg) / 2, y = 0.073 * H;
    ctx.font = `${SZ.title}px ${FONT}`; ctx.textAlign = 'left'; ctx.fillStyle = '#f6f5f6'; ctx.fillText(a, x0, y);
    ctx.shadowColor = 'rgba(255,215,130,0.6)'; ctx.shadowBlur = 14; ctx.fillStyle = '#f4da87'; ctx.fillText(gold, x0 + wa, y); ctx.restore();
  }
  // divider + pill
  if (lay.div < H - 2 && lay.div > 2) {
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(0, lay.div - 8, W, 16);
    ctx.fillStyle = '#0e0500'; ctx.fillRect(0, lay.div - 4, W, 8); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, lay.div - 2.5, W, 5);
    if (t < B.takeover) drawPill(ctx, t, lay.div);
  }
}

// ---------- post (per panel bloom + vignette) ----------
const small = canvas(270, 480), sctx = small.getContext('2d');
function post(ctx, glc, rect, bloom) {
  const ph = rect.y1 - rect.y0; if (ph < 4) return;
  ctx.save(); ctx.beginPath(); ctx.rect(0, rect.y0, W, ph); ctx.clip();
  sctx.clearRect(0, 0, 270, 480); sctx.filter = 'blur(5px)'; sctx.drawImage(glc, 0, 0, 270, 480); sctx.filter = 'none';
  ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = clamp(bloom * 0.6); ctx.drawImage(small, 0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  const cx = W / 2, cy = (rect.y0 + rect.y1) / 2, R = Math.hypot(W / 2, ph / 2);
  const g = ctx.createRadialGradient(cx, cy, R * 0.35, cx, cy, R * 1.05); g.addColorStop(0, 'rgba(8,6,16,0)'); g.addColorStop(1, 'rgba(8,6,16,0.5)');
  ctx.fillStyle = g; ctx.fillRect(0, rect.y0, W, ph);
  const g2 = ctx.createLinearGradient(0, rect.y1 - ph * 0.14, 0, rect.y1); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = g2; ctx.fillRect(0, rect.y1 - ph * 0.14, W, ph * 0.14);
  ctx.restore();
}

// ---------- main ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: false });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
renderer.setClearColor(0x000000); renderer.autoClear = false;
const glc = renderer.domElement;
const worlds = { top: buildWorld('top'), bottom: buildWorld('bottom') };
const out = document.getElementById('out'), octx = out.getContext('2d');
let firstFrame = null;

function camFor(id, t) {
  if (id !== 'top') return { f: 1, x: 0, y: 0 };
  let f = 1 - 0.08 * sine(seg(t, 23.0, 25.6));
  f = lerp(f, 1.45, sine(seg(t, B.takeover, B.takeover + 0.4)));
  const u = sine(seg(t, B.takeover, B.takeover + 0.4)); return { f, x: 0.15 * u, y: -1.0 * u };
}
function renderAt(t, target = octx) {
  const lay = layout(t);
  renderer.setScissorTest(false); renderer.clear(); renderer.setScissorTest(true);
  for (const id of ['top', 'bottom']) {
    const r = lay[id], ph = r.y1 - r.y0; if (ph < 2) continue;
    const w = worlds[id]; const st = id === 'top' ? stateTop(t) : stateBottom(t); w.state = st;
    const c = camFor(id, t); w.cam.aspect = W / ph; w.cam.position.set(c.x, c.y, 30 * c.f); w.cam.updateProjectionMatrix();
    updateWorld(w, t, st, r); w.scene.updateMatrixWorld(true);
    const vy = H - r.y1; renderer.setViewport(0, vy, W, ph); renderer.setScissor(0, vy, W, ph); renderer.render(w.scene, w.cam);
  }
  target.clearRect(0, 0, W, H); target.drawImage(glc, 0, 0);
  for (const id of ['top', 'bottom']) post(target, glc, lay[id], worlds[id].state ? worlds[id].state.bloom : 0.3);
  drawUI(target, t, lay, worlds);
  // miracle flash
  if (t >= B.miracle - 1 / 30) { const k = (t - B.miracle) * FPS; const a = k < 0 ? 0.3 : 0.75 * Math.pow(0.5, k / 4); if (a > 0.01) { target.fillStyle = `rgba(255,255,255,${a})`; target.fillRect(0, 0, W, H); } }
}
window.renderFrame = async (f, opts = {}) => {
  const t = f / FPS;
  if (opts.loop && f >= N - 8) {
    if (!firstFrame) { firstFrame = canvas(W, H); renderAt(0, firstFrame.getContext('2d')); }
    renderAt(t); octx.globalAlpha = (f - (N - 8) + 1) / 9; octx.drawImage(firstFrame, 0, 0); octx.globalAlpha = 1;
  } else renderAt(t);
  return true;
};
window.N = N; window.FPS = FPS;
await document.fonts.load(`40px ${FONT}`);
window.ready = true;

// ---------- thumbnail (separately composed, sunburst close-up, thick outlines, no text) ----------
function outlined(src, px, col) {
  const c = canvas(src.width + px * 4, src.height + px * 4), x = c.getContext('2d');
  const sil = canvas(src.width, src.height), sx = sil.getContext('2d');
  sx.drawImage(src, 0, 0); const id = sx.getImageData(0, 0, sil.width, sil.height), d = id.data, cc = hex(col);
  for (let i = 0; i < d.length; i += 4) { const on = d[i + 3] > 150; d[i] = cc.r * 255; d[i + 1] = cc.g * 255; d[i + 2] = cc.b * 255; d[i + 3] = on ? 255 : 0; }
  sx.putImageData(id, 0, 0);
  for (let a = 0; a < 24; a++) { const ang = a / 24 * Math.PI * 2; x.drawImage(sil, px * 2 + Math.cos(ang) * px, px * 2 + Math.sin(ang) * px); }
  x.drawImage(src, px * 2, px * 2); return c;
}
window.renderThumb = () => {
  const ctx = octx; ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ff9a3c'); g.addColorStop(0.45, '#e8364a'); g.addColorStop(1, '#5b1f8f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const cx = W * 0.62, cy = H * 0.42;
  for (let i = 0; i < 28; i++) { const a0 = i / 28 * Math.PI * 2, a1 = a0 + Math.PI / 28; ctx.fillStyle = i % 2 ? 'rgba(255,230,160,0.16)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a0) * 3000, cy + Math.sin(a0) * 3000); ctx.lineTo(cx + Math.cos(a1) * 3000, cy + Math.sin(a1) * 3000); ctx.fill(); }
  const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 700); rg.addColorStop(0, 'rgba(255,240,190,0.75)'); rg.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  // Jesus, huge, left, cropped
  const jc = canvas(CHW, CHH), jx = jc.getContext('2d'); drawJesus(jx, { ...POSE.command, aF: [120, 135] });
  ctx.drawImage(outlined(jc, 9, '#1a0f14'), -1180, -60, CHW * 2.3, CHH * 2.3);
  // YOU holding the bursting net, right
  const yc = canvas(CHW, CHH), yx = yc.getContext('2d'); const s = drawYou(yx, POSE.hold, { glow: 0 });
  drawNet(yx, s, 10, true, 5000, 0.4, 1);
  const yo = outlined(yc, 9, '#1a0f14');
  ctx.save(); ctx.shadowColor = 'rgba(255,255,255,0.8)'; ctx.shadowBlur = 40; ctx.translate(W, 0); ctx.scale(-1, 1); ctx.drawImage(yo, -1006, 174, yo.width * 2.0, yo.height * 2.0); ctx.restore();
  // glints + water spray
  const R = rng(5); ctx.fillStyle = '#fffbe8';
  for (let i = 0; i < 26; i++) star4(ctx, 280 + R() * 520, 700 + R() * 800, 12 + R() * 22, 0.6 + R() * 0.4);
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); vg.addColorStop(0, 'rgba(30,0,40,0)'); vg.addColorStop(1, 'rgba(30,0,40,0.45)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.restore(); return true;
};
