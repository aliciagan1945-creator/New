// "The Luckiest Deliveryman Alive" — full film timeline, synced to the ElevenLabs VO (50.52 s).
// Each set runs ONE continuous action timeline; shots only cut the camera (like the reference: action carries across cuts).
import * as THREE from 'three';
import { SETS, labelBox, sign, wind, rbox } from './sets.js';
import { setFace, pose, makeBox, PAL } from './hero.js';
import { toon, inked } from './toon.js';
import { idle, walk as mvWalk, headLife, POSES } from './moves.js';

export const DURATION = 50.52;

// ---------- math ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const sm = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const easeIn = (x) => clamp(x) ** 2;
const easeOut = (x) => 1 - (1 - clamp(x)) ** 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const vl = (a, b, k) => a.clone().lerp(b, k);
const qb = (a, c, b, k) => vl(vl(a, c, k), vl(c, b, k), k);            // quadratic bezier
const settle = (t, t0, f = 9, w = 14) => t < t0 ? 0 : Math.exp(-(t - t0) * f) * Math.sin((t - t0) * w);   // damped wobble
function blink(t, times) {                // reference blink: 3 frames down, 2 held, 4 up
  for (const b of times) if (t >= b && t < b + 0.3) {
    if (t < b + 0.1) return (t - b) / 0.1; if (t < b + 0.167) return 1; return 1 - (t - b - 0.167) / 0.133;
  }
  return 0;
}
// ---- reactions: deadpan-scale, cued to each gag (global time) ----
let NOW = 0;
const REACT = [   // [start, duration, type]
  [0.95, 0.8, 'unimpressed'], [3.75, 0.8, 'hm'], [6.25, 0.5, 'slowBlink'], [6.75, 0.6, 'nod'], [7.5, 0.9, 'sigh'],
  [9.85, 0.5, 'surprise'], [10.35, 0.5, 'unimpressed'], [12.85, 0.7, 'nod'], [16.2, 0.75, 'unimpressed'], [18.0, 0.45, 'doubleTake'],
  [20.55, 0.75, 'nod'], [23.05, 0.5, 'slowBlink'], [24.75, 1.0, 'smirkCam'], [26.8, 0.85, 'hm'], [28.55, 0.9, 'sigh'],
  [30.6, 0.5, 'hm'], [32.0, 0.7, 'hm'], [35.05, 0.45, 'surprise'], [38.3, 0.6, 'nod'], [39.0, 1.0, 'smirkCam'],
  [41.3, 0.5, 'slowBlink'], [42.1, 0.5, 'doubleTake'], [44.1, 0.85, 'sigh'], [47.1, 0.5, 'slowBlink'], [48.2, 0.7, 'nod'],
];
const RX = {   // face overrides + extra neck [nod, turn, tilt]
  unimpressed: { lid: 0.66, mouth: 'flat', n: [-0.03, 0.06, 0.05] },
  hm: { lid: 0.47, brow: 0.3, mouth: 'flat', n: [0.02, 0.04, 0.14] },
  slowBlink: { blink: true, n: [0.04, 0, 0.03] },
  nod: { lid: 0.88, low: 0.3, mouth: 'smirk', nod: true, n: [0, 0.05, 0.06] },
  sigh: { lid: 0.72, brow: -0.1, mouth: 'flat', n: [0.14, 0, -0.06] },
  surprise: { lid: 0.22, brow: 0.32, mouth: 'open', n: [-0.12, 0, 0] },
  doubleTake: { lid: 0.3, brow: 0.28, snap: true, n: [-0.05, 0.38, -0.05] },
  smirkCam: { lid: 0.55, brow: 0.08, mouth: 'smirk', n: [0.04, 0.12, 0.12] },
};
function reaction(t) {
  for (const [a, d, k] of REACT) if (t >= a && t < a + d) {
    const R = RX[k], u = (t - a) / d;
    let e = sm(0, 0.18, u) * (1 - sm(0.75, 1, u));
    if (R.snap) e = Math.sin(Math.min(1, u / 0.35) * Math.PI) * (u < 0.35 ? 1 : 0);    // look away... snap back
    if (R.nod) e = Math.sin(u * Math.PI);
    return { R, e, u };
  }
  return null;
}
function face(h, t, o = {}) {
  const b = blink(t, o.blinks || []);
  const f = { lid: lerp(o.lid ?? 0.5, 1, b), gx: o.gx ?? 0, gy: o.gy ?? 0, mouth: o.mouth || 'smirk', brow: o.brow || 0, low: o.low || 0 };
  const r = reaction(NOW);
  if (r) {
    const { R, e, u } = r;
    if (R.lid !== undefined) f.lid = Math.max(lerp(f.lid, R.lid, e), lerp(0.5, 1, b));
    if (R.blink) f.lid = lerp(f.lid, 1, sm(0, 0.35, u) * (1 - sm(0.6, 1, u)));
    if (R.brow !== undefined) f.brow = lerp(f.brow, R.brow, e);
    if (R.low !== undefined) f.low = lerp(f.low, R.low, e);
    if (R.mouth && e > 0.4) f.mouth = R.mouth;
    const n = h.userData.neck.rotation; n.x += R.n[0] * e + (R.nod ? 0.16 * e : 0); n.y += R.n[1] * e; n.z += R.n[2] * e;
  }
  setFace(h, f);
}
const addV = (a, b) => a.map((v, i) => v + (b?.[i] || 0));
function mixP(A, B, k) {   // blend two pose-param objects
  const o = {}; for (const key of new Set([...Object.keys(A), ...Object.keys(B)])) {
    const a = A[key], b = B[key]; if (!a || !b) { o[key] = k < 0.5 ? (a || b) : (b || a); continue; }
    o[key] = Array.isArray(a[0]) ? a.map((r, i) => r.map((v, j) => lerp(v, b[i][j], k))) : a.map((v, i) => lerp(v, b[i], k));
  }
  return o;
}
function stand(h, t, o = {}) {           // contrapposto idle + breathing + head life every 2.5 s
  const I = idle(t, o.w ?? 0.8, o);
  pose(h, { ...I, head: [o.hx ?? 0, o.hy ?? 0, o.hz ?? 0], neck: addV(I.neck, headLife(t, 2.5, o.hl ?? 0).neck) });
}
function walk(h, t, phase, amp = 1, o = {}) {   // full walk: pelvis bob, counter-twist, box sway
  const W = mvWalk(phase, amp);
  pose(h, { ...W, head: [o.hx ?? 0, o.hy ?? 0, 0], neck: addV(W.neck, headLife(t).neck.map(v => v * 0.5)) });
  return 0;
}
function place(h, p, ry = 0, rz = 0, squash = 0) {
  h.rotation.order = 'ZYX'; h.position.copy(p); h.rotation.set(0, ry, rz);
  h.scale.set(0.55 * (1 + squash * 0.5), 0.55 * (1 - squash), 0.55 * (1 + squash * 0.5));
}
const headPos = (h) => { h.updateMatrixWorld(true); return h.userData.head.getWorldPosition(new THREE.Vector3()); };
const boxPos = (h) => { h.updateMatrixWorld(true); return h.userData.box.getWorldPosition(new THREE.Vector3()); };
const rel = (h, x, y, z) => { h.updateMatrixWorld(true); return h.localToWorld(V(x, y, z)); };
function star() {
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.07 : 0.17, a = Math.PI / 2 + i * Math.PI / 5; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  return inked(new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1 }), toon(0xffd23a), 0.012);
}
const hide = (o, v) => { o.visible = v; };
const keep = (o) => { o.userData.p0 ??= o.position.clone(); o.userData.r0 ??= o.rotation.clone(); o.userData.s0 ??= o.scale.clone(); return o.userData; };

// ======================================================================
export function buildFilm() {
  const S = {};
  for (const k of ['pileup', 'gate', 'stairs', 'floor3', 'door4b', 'curb', 'launch']) S[k] = SETS[k].build();

  // ---------------- A. PILEUP (0 – 6.7, and the loop-in 49.28 – 50.52) ----------------
  {
    const A = S.pileup, { fly, c1, k, ml, sm1, sm2, ex } = A.P, h = A.h;
    [sm1, sm2, ex].forEach(keep);
    const coneRest = V(0.05, 2.62, 0.03);
    A.anim = (t) => {
      const tl = t < 20 ? t : t - DURATION;          // loop: the end runs into frame 1
      // flying car crosses the sky; it clips the cone off its roof
      const u = (tl + 0.2) / 1.9;
      fly.position.copy(qb(V(-6.5, 5.2, -3.2), V(0.4, 4.4, -1.6), V(7, 2.6, -1.0), clamp(u)));
      fly.rotation.set(0.35 + u * 0.4, 0.5, -0.4 - u * 0.9);
      // cone drops onto the cap at 0.85 s (gravity ease-in), settles with a wobble
      if (tl < 0.85) { const f = clamp(tl / 0.85); k.position.set(coneRest.x + 0.25 * (1 - f), coneRest.y + 3.6 * (1 - f * f), coneRest.z); k.rotation.set(0.25, 0, -0.3 - (1 - f) * 2.2); }
      else { const w = settle(tl, 0.85, 7, 18); k.position.set(coneRest.x, coneRest.y + Math.abs(w) * 0.06, coneRest.z); k.rotation.set(0.12, 0, -0.18 + w * 0.25); }
      ml.visible = tl > 0.3 && tl < 0.85; ml.position.set(k.position.x, k.position.y + 0.55, k.position.z);
      // car flips over him (4.8 – 6.2): drives in, launches off the wreck, full flip, lands on its wheels
      if (tl < 5.35) { const d = clamp((tl - 4.6) / 0.75); c1.position.set(lerp(-9, -2.6, d), 0, -1.6); c1.rotation.set(0, 0.05, 0); }
      else { const d = clamp((tl - 5.35) / 0.8); c1.position.set(lerp(-2.6, 3.4, d), Math.sin(Math.PI * d) * 3.7, lerp(-1.6, -2.6, d)); c1.rotation.set(0, 0.05 + d * 0.3, -Math.PI * 2 * ease(d)); }
      if (tl >= 6.15) { const w = settle(tl, 6.15, 8, 20); c1.position.y = Math.abs(w) * 0.12; }
      sm1.scale.copy(sm1.userData.s0).multiplyScalar(1 + Math.sin(t * 1.3) * 0.05); sm1.position.y = sm1.userData.p0.y + Math.sin(t * 0.7) * 0.08;
      sm2.scale.copy(sm2.userData.s0).multiplyScalar(1 + Math.sin(t * 1.7 + 1) * 0.06);
      ex.scale.copy(ex.userData.s0).multiplyScalar(1 + Math.sin(t * 5) * 0.08);
      // hero: unbothered; in the loop-in he drops back into the pileup and lands in the opening pose
      let y = 0, sq = 0;
      if (tl < 0 && tl > -2) { const land = -0.92; if (tl < land) y = 6 * ((land - tl) / 0.32) ** 2; else sq = 0.16 * Math.exp(-(tl - land) * 8) * Math.cos((tl - land) * 18); }
      const dip = tl > 0.85 && tl < 1.4 ? Math.sin((tl - 0.85) / 0.55 * Math.PI) * 0.08 : 0;
      place(h, V(0, y, 0), 0.1, 0, sq);
      stand(h, t, { hx: -0.1 + dip, hy: 0.08 });
      let gx = 0.45, gy = 0.2;
      gx = lerp(gx, 0.1, sm(1.5, 1.8, tl)); gy = lerp(gy, 0.75, sm(1.5, 1.8, tl)); gy = lerp(gy, 0.0, sm(2.25, 2.55, tl));   // glance up at the cone
      if (tl > 3.6) { gx = lerp(0.1, -0.2, sm(3.7, 3.95, tl)); gy = lerp(0, -0.6, sm(3.7, 3.95, tl)); }   // look down at the box
      if (tl > 4.8) { gx = lerp(-0.7, 0.75, sm(5.3, 6.1, tl)); gy = lerp(0.1, 0.45, Math.sin(clamp((tl - 5.3) / 0.8) * Math.PI)); }   // follow the flipping car
      if (tl < 0) { gx = 0.45; gy = 0.2; }
      face(h, tl, { gx, gy, blinks: [2.35, -0.45] });
      // tug at the stuck box (3.15 – 3.75)
      const tug = sm(3.15, 3.25, tl) * (1 - sm(3.65, 3.8, tl));
      h.userData.box.position.y = 0.62 + Math.sin(tl * 38) * 0.035 * tug;
      pose(h, {});   // re-solve hands on the box
    };
  }

  // ---------------- B. GATE (6.7 – 15.92) ----------------
  {
    const B = S.gate, { gate, van, crash, d, sp, ok, okg, lab, wl } = B.P, h = B.h;
    [crash, sp, wl].forEach(keep);
    const okMat = ok.material; okMat.color.set(0xff5a4a);
    // ID badge clipped at his hip (he can't reach it)
    const badge = new THREE.Group();
    const card = rbox(0.2, 0.28, 0.02, 0xffffff, 0.02, 0.01); badge.add(card);
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.07), toon(0x1f5fd6)); strip.position.set(0, 0.09, 0.012); badge.add(strip);
    const clipM = rbox(0.06, 0.06, 0.03, 0x3a3f4c, 0.01, 0.006); clipM.position.y = 0.17; badge.add(clipM);
    badge.position.set(0.36, 1.45, 0.33); badge.rotation.set(-0.1, 0.4, 0.05); h.userData.body.add(badge);
    const boxLabel = h.userData.box.children.filter(c => c.geometry?.type === 'PlaneGeometry')[0];
    const scanPos = V(-0.77, 1.66, 0.66);
    B.anim = (t) => {
      // van: drives straight at the gate from the lot (+z), drone clips its roof at 9.2, it swerves and bursts through at 9.8
      const vu = clamp((t - 8.4) / 1.4);
      const swerve = t > 9.2 ? Math.sin(clamp((t - 9.2) / 0.6) * Math.PI) * 0.7 : 0;
      van.position.set(swerve * 0.6 + sm(9.6, 10.2, t) * 0.2, 0, lerp(-17, -4.6, easeOut(vu) * 0.35 + vu * 0.65));
      van.rotation.set(0, -Math.PI / 2 + swerve * 0.35 + sm(9.75, 10.1, t) * 0.25, t > 9.8 ? settle(t, 9.8, 6, 16) * 0.06 : 0);
      if (t > 9.8) van.position.y = Math.abs(settle(t, 9.8, 7, 18)) * 0.1;
      // drone: zips in from the left, hits the van roof, tumbles away
      if (t < 9.2) { const du = clamp((t - 8.3) / 0.9); d.position.set(lerp(-4.5, 0.0, du), 2.9 + Math.sin(t * 9) * 0.05, lerp(-8, -10.3 + 0.0, du)); d.rotation.set(0.15, 0.3, -0.15 + Math.sin(t * 7) * 0.08); }
      else { const du = clamp((t - 9.2) / 0.7); d.position.set(lerp(0, 2.8, du), 2.9 + Math.sin(du * Math.PI) * 0.8 - du * du * 2.8, lerp(-10.3, -8.6, du)); d.rotation.set(0.15 + du * 6, 0.3, -0.15 + du * 4); }
      sp.visible = t > 9.18 && t < 9.6; sp.position.set(0.2, 2.6, -10.1); sp.scale.setScalar(0.6 + sm(9.18, 9.35, t) * 0.8 - sm(9.4, 9.6, t) * 0.6);
      // gate: locked between the pillars, then blown off its hinges
      if (t < 9.8) { gate.position.set(0, 0, -2.5); gate.rotation.set(0, 0, 0); gate.scale.setScalar(0.74); }
      else { const g = clamp((t - 9.8) / 1.1); gate.position.set(lerp(0, 4.4, g), Math.sin(g * Math.PI) * 3.6 + g * 0.1, lerp(-2.5, -1.2, g)); gate.rotation.set(-1.8 * g, -0.6 * g, 2.4 * easeOut(g)); }
      crash.visible = t > 9.78; crash.position.set(0.2, 1.1 + (t - 9.8) * 0.15, -2.8); crash.scale.copy(crash.userData.s0).multiplyScalar(0.8 * sm(9.78, 10.05, t) * (1 - sm(10.9, 11.8, t)));
      // barcode label: peels off the box and rides the wind onto the scanner (10.9 – 12.3)
      const bp = boxPos(h); const start = bp.clone().add(V(-0.12, 0.02, 0.17));
      if (t < 10.9) lab.visible = false;
      else {
        lab.visible = true; const lu = ease((t - 10.9) / 1.4);
        lab.position.copy(qb(start, V(0.2, 2.6, 1.3), scanPos, lu));
        lab.rotation.set(-0.25 + Math.sin(t * 11) * 0.5 * (1 - lu), Math.sin(t * 7) * 0.8 * (1 - lu), 0.2 + Math.sin(t * 9) * 1.2 * (1 - lu));
      }
      if (boxLabel) boxLabel.visible = t < 10.9;
      wl.visible = t > 10.6 && t < 12.6; wl.position.set(lerp(0.4, -0.6, clamp((t - 10.6) / 2)), 1.9, 0.9);
      // scanner: red -> GREEN at 12.75
      const g = t >= 12.75; okMat.color.set(g ? 0x5dff7a : 0xff5a4a); okg.visible = g; okg.scale.setScalar(1 + settle(t, 12.75, 6, 14) * 0.6);
      // hero: stands, looks at badge, watches the chaos, then strolls through the broken gate
      let p = V(0.4, 0, 0.6), ry = -0.35, bob = 0;
      if (t > 13.75) {
        ry = lerp(-0.35, -2.75, sm(13.75, 14.2, t));
        const wu = clamp((t - 14.0) / 1.95); p = V(lerp(0.4, -0.3, wu), 0, lerp(0.6, -1.9, wu));
        bob = walk(h, t, (t - 14.0) * Math.PI * 2 * 1.7, sm(13.9, 14.1, t));
      } else stand(h, t, { hx: 0.08, hy: -0.25 });
      place(h, p.add(V(0, bob, 0)), ry);
      let gx = -0.55, gy = 0;
      if (t < 8.6) { gx = lerp(-0.4, 0.35, sm(7.0, 7.3, t)); gy = lerp(0, -0.75, sm(7.0, 7.3, t)); }   // down at the badge
      else if (t < 10.7) { gx = lerp(0.2, 0.0, sm(9.0, 9.6, t)); gy = 0.1; }                         // the van
      else if (t < 13.7) { gx = lerp(0.3, -0.8, sm(10.9, 12.2, t)); gy = 0.05; }                      // follows the label
      face(h, t, { gx, gy, blinks: [8.2, 12.95] });
      pose(h, {});
    };
  }

  // ---------------- C. LOBBY (15.92 – 21.75) ----------------
  {
    const C = S.stairs, { bucket, mop, head, soap, board, trail, BUB } = C.P, h = C.h;
    [soap, trail, mop, head].forEach(keep); BUB.forEach(keep);
    // soap sheet rides with him (child of the hero)
    C.scene.remove(board); h.add(board); board.position.set(0, 0.04, 0.1); board.rotation.set(-Math.PI / 2, 0, 0); board.scale.set(1.5 / 0.55, 0.8 / 0.55, 1);
    C.anim = (t) => {
      // bucket tips at 17.95 (opening toward him), soap floods across the floor
      const tip = easeIn((t - 17.95) / 0.25);
      bucket.position.set(-1.4, lerp(0.3, 0.32, tip), 0.4); bucket.rotation.set(0, 0, -(Math.PI / 2 - 0.15) * tip + settle(t, 18.2, 9, 20) * 0.1);
      mop.rotation.set(0, 0, -0.5 * easeIn((t - 18.0) / 0.35)); mop.position.copy(mop.userData.p0);
      const fl = sm(17.98, 18.6, t);
      soap.visible = fl > 0.01; soap.scale.set(1.6 * fl, 0.8 * fl, 1); soap.position.set(lerp(-1.1, -0.2, fl), 0.012, 0.6);
      BUB.forEach((b, i) => { const u = b.userData; const r = ((t * 0.22 + i * 0.137) % 1); b.position.set(u.p0.x + Math.sin(t * 1.3 + i) * 0.1, 0.1 + r * 2.6, u.p0.z); b.visible = t > 18.1 || i % 3 === 0; });
      // hero: looks at the OUT OF ORDER elevator, turns, soap launches him, he surfs up the stair rail
      let p = V(-0.45, 0, 0.9), ry = -2.6, rz = 0;
      ry = lerp(-2.6, 0.45, sm(16.95, 17.4, t));
      if (t > 18.5) {
        const a = ease((t - 18.5) / 1.05); p = V(lerp(-0.45, 1.0, a), 0, lerp(0.9, 0.45, a)); ry = lerp(0.45, 1.2, a);
      }
      if (t > 19.55) {
        const a = easeIn((t - 19.55) / 2.2) * 0.75 + ((t - 19.55) / 2.2) * 0.25;
        const x = lerp(1.0, 6.2, a); p = V(x, Math.max(0, (x - 1.0) * 0.62) + 0.05, lerp(0.45, -0.95, clamp(a * 2))); ry = 1.25; rz = 0.3 * sm(19.55, 19.8, t);
      }
      place(h, p, ry, rz);
      board.visible = t > 18.45;
      const surf = t > 18.45;
      const base = mixP(idle(t, 0.8), POSES.surf().p, sm(18.45, 18.75, t));
      pose(h, { ...base, head: [0, surf ? -0.4 : 0, 0], neck: addV(base.neck, headLife(t).neck) });
      trail.visible = t > 18.6; trail.position.copy(p).add(V(-1.3, 0.6, 0.2)); trail.rotation.set(0, 0, rz + 0.2);
      let gx = 0.0, gy = 0.05;
      if (t < 17.0) { gx = -0.2; gy = 0.1; } else if (t < 18.4) { gx = lerp(-0.2, 0.15, sm(17.0, 17.4, t)); gy = 0; }
      if (t > 17.9 && t < 18.5) { gx = -0.6; gy = -0.4; }    // glances at the bucket
      face(h, t, { gx, gy, blinks: [17.45, 20.6] });
    };
  }

  // ---------------- D. FLOOR 3 (21.75 – 28.33) ----------------
  {
    const D = S.floor3, { hg, sm: soda, dust, CANS, board, tr, BUB } = D.P, h = D.h;
    [dust, tr].forEach(keep); CANS.forEach(keep); BUB.forEach(keep);
    D.scene.remove(board); h.add(board); board.position.set(0, 0.04, 0.1); board.rotation.set(-Math.PI / 2, 0, 0); board.scale.set(1.5 / 0.55, 0.8 / 0.55, 1);
    const sodaUp = V(2.05, 1.0, -1.3), sodaDown = V(1.25, 0.42, -0.95);
    D.anim = (t) => {
      // hero: up the ramp, airborne, lands, glides to the fire door and through it
      let p, ry = Math.PI / 2, rz = 0, sq = 0;
      if (t < 22.55) { const a = clamp((t - 21.6) / 0.95); p = V(lerp(-2.9, -0.31, a), lerp(-0.1, 0.78, a), 0.4); rz = -0.32; }
      else if (t < 23.0) { const a = (t - 22.55) / 0.45; p = V(lerp(-0.31, 0.35, a), lerp(0.78, 0, a) + Math.sin(a * Math.PI) * 0.35, 0.4); rz = lerp(-0.32, 0, a); }
      else {
        sq = 0.14 * Math.exp(-(t - 23.0) * 9) * Math.cos((t - 23.0) * 20);
        const a = ease((t - 23.15) / 3.0), b = easeIn((t - 28.05) / 0.5);
        p = V(lerp(0.35, 0.95, a), 0, lerp(0.4, -1.1, a) - b * 1.9); ry = lerp(Math.PI / 2, 0.25, sm(23.2, 24.4, t));
      }
      place(h, p, ry, rz, sq);
      const SP = POSES.surf().p;
      pose(h, { ...SP, head: [0, t < 23.2 ? -0.3 : lerp(-0.3, 0.1, sm(23.2, 24.4, t)), 0], neck: addV(lerp(1, 0.2, sm(23.2, 24.4, t)) === 1 ? SP.neck : SP.neck.map(v => v * lerp(1, 0.2, sm(23.2, 24.4, t))), headLife(t).neck) });
      // soda machine tips over and wedges the fire door open (impact 22.9)
      const f = easeIn((t - 22.4) / 0.5);
      soda.position.copy(vl(sodaUp, sodaDown, f)); soda.position.y += Math.abs(settle(t, 22.9, 9, 22)) * 0.05;
      soda.rotation.set(0, lerp(-0.3, -0.15, f), (Math.PI / 2 - 0.1) * f);
      hg.rotation.y = lerp(0, -0.85, easeOut((t - 22.88) / 0.2)) + settle(t, 23.08, 8, 18) * 0.08;
      dust.visible = t > 22.88; dust.scale.copy(dust.userData.s0).multiplyScalar(sm(22.88, 23.1, t) * (1 + (t - 22.9) * 0.15) * (1 - sm(25.5, 26.5, t)));
      CANS.forEach((c, i) => { const u = c.userData; const a = clamp((t - 22.9 - i * 0.03) / 0.45);
        c.visible = t > 22.9; c.position.copy(qb(V(1.3, 0.6, -0.8), V(lerp(1.3, u.p0.x, 0.5), 1.2 + i * 0.1, lerp(-0.8, u.p0.z, 0.5)), u.p0, a)); c.rotation.set(Math.PI / 2, u.r0.y + a * 5, a * 3); });
      BUB.forEach((b, i) => { const u = b.userData; const r = ((t * 0.25 + i * 0.19) % 1); b.position.set(u.p0.x + Math.sin(t + i) * 0.1, 0.3 + r * 2.0, u.p0.z); });
      tr.visible = t < 23.3; tr.position.copy(p).add(V(-1.4, 0.4, 0));
      let gx = 0.55, gy = 0;
      if (t > 22.7 && t < 23.6) { gx = 0.85; gy = -0.2; }
      if (t > 24.5) { gx = 0.15; gy = 0.0; }
      if (t > 26.1) { gx = 0.1; gy = -0.7; }   // down at his hands
      face(h, t, { gx, gy, blinks: [24.2, 27.3], brow: t > 26.6 && t < 27.6 ? 0.12 : 0 });
    };
  }

  // ---------------- E. HALLWAY 4B (28.33 – 40.17) ----------------
  {
    const E = S.door4b, { hinge, pg, pen, paper, spr, DROPS, vac, vw, mat, welcome, dw } = E.P, h = E.h;
    [pg, pen, paper, spr, vac, vw, mat, welcome, dw].forEach(keep); pen.scale.setScalar(0.6); DROPS.forEach(keep);
    // blank sheet over the RECEIVED stamp until the sprinkler "stamps" it
    const blank = new THREE.Mesh(paper.geometry, toon(0xffffff)); blank.rotation.copy(paper.rotation); blank.position.copy(paper.position); blank.position.y += 0.003; E.scene.add(blank);
    // the delivered box that slides out of his box and onto the mat
    const ib = makeBox(PAL); ib.scale.setScalar(0.5); E.scene.add(ib);
    const ibl = sign('APT 4B', 0.42, 0.2, { bg: '#ffffff', fg: '#1a1420' }); ibl.position.set(-0.2, 0, 0.252); ib.add(ibl);
    const stars = [0, 1, 2, 3, 4].map(() => { const s = star(); s.scale.setScalar(0.85); E.scene.add(s); return s; });
    const matEnd = V(-0.4, 0.02, -0.8), matStart = V(0.3, 0.02, -0.3);
    E.anim = (t) => {
      // pigeon flies in, lands on the clipboard, drops the pen
      const pu = clamp((t - 29.75) / 0.5);
      const pgEnd = V(-1.3, 0.2, 0.62); pg.position.copy(qb(V(1.8, 3.2, 1.2), V(0.3, 1.6, 1.0), pgEnd, easeOut(pu))); pg.position.y += Math.abs(settle(t, 30.25, 8, 20)) * 0.05;
      pg.rotation.set(Math.sin(t * 30) * 0.15 * (1 - pu), -0.2 + (1 - pu) * 0.8, 0); pg.visible = t > 29.7;
      const beak = pg.position.clone().add(V(0.29, 0.19, 0.06));
      const penEnd = V(-0.72, 0.065, 0.38);
      if (t < 30.35) { pen.position.copy(beak); pen.rotation.set(0, 0.5, Math.PI / 2); }
      else { const a = easeIn((t - 30.35) / 0.25); pen.position.copy(vl(beak, penEnd, a)); pen.position.y += Math.abs(settle(t, 30.6, 10, 25)) * 0.05; pen.rotation.set(lerp(0, Math.PI / 2, a), 0.5, lerp(Math.PI / 2, 0.9, a)); }
      pen.visible = t > 29.7;
      // sprinkler pops, rains on the sheet, RECEIVED appears (31.95)
      spr.position.y = spr.userData.p0.y - sm(31.2, 31.3, t) * 0.07;
      DROPS.forEach((dr, i) => { const u = dr.userData; dr.visible = t > 31.28 && t < 32.75;
        const r = ((t * 1.6 + i * 0.173) % 1); dr.position.set(lerp(spr.position.x, u.p0.x * 0.4 - 0.45, r) , 3.75 - r * 3.7, lerp(spr.position.z, u.p0.z * 0.5 + 0.2, r)); });
      blank.visible = t < 31.95; paper.scale.setScalar(1 + settle(t, 31.95, 7, 16) * 0.25);
      // robot vacuum pushes the mat into perfect alignment
      const ma = ease((t - 33.6) / 0.85);
      mat.position.copy(vl(matStart, matEnd, ma)); mat.rotation.set(0, lerp(0.6, 0.12, ma), 0);
      welcome.position.copy(mat.position).add(V(0, 0.026, 0)); welcome.rotation.set(-Math.PI / 2, 0, lerp(0.6, 0.12, ma));
      let vp;
      if (t < 33.6) vp = vl(V(2.6, 0.07, 0.35), V(mat.position.x + 0.98, 0.07, mat.position.z + 0.15), ease((t - 32.85) / 0.75));
      else vp = V(mat.position.x + 0.98, 0.07, mat.position.z + 0.15).add(V(sm(34.5, 35.4, t) * 0.9, 0, sm(34.5, 35.4, t) * 0.8));
      vac.position.copy(vp); vac.rotation.y = 0.6 + t * 0.8; vac.visible = t > 32.8;
      vw.visible = t > 32.85 && t < 34.5; vw.position.copy(vp).add(V(0.45, 0.08, 0.05));
      // draft: door swings itself open (35.0)
      hinge.rotation.y = lerp(0, 1.05, easeOut((t - 35.0) / 0.45)) + settle(t, 35.45, 6, 12) * 0.06;
      dw.visible = t > 34.85 && t < 36.4; dw.position.set(lerp(0.8, -1.4, clamp((t - 34.85) / 1.5)), 1.0, -1.0);
      // delivered box: pops out of his box, drops, slides across the mat and stops DEAD CENTER
      const bp = boxPos(h); const mid = V(-0.1, 0.14, -0.25), end = V(-0.4, 0.18, -0.82);
      ib.visible = t > 36.7;
      if (t < 37.05) { const a = easeIn((t - 36.7) / 0.35); ib.position.copy(qb(bp.clone().add(V(0, 0.05, 0.25)), V(0.1, 1.0, 0.2), mid, a)); ib.rotation.set(0, -0.4 + a * 0.4, a * 0.3); }
      else { const a = easeOut((t - 37.05) / 1.15); ib.position.copy(vl(mid, end, a)); ib.rotation.set(0, -a * 0.12, 0.3 * (1 - clamp((t - 37.05) / 0.15))); ib.scale.set(0.5 * (1 + settle(t, 38.2, 9, 20) * 0.08), 0.5 * (1 - settle(t, 38.2, 9, 20) * 0.08), 0.5); }
      // five stars pop above his head
      const hp = headPos(h);
      stars.forEach((s, i) => { const a = sm(38.85 + i * 0.09, 38.97 + i * 0.09, t); s.visible = a > 0.01;
        s.position.set(hp.x - 0.52 + i * 0.26, hp.y + 0.72 + Math.sin(t * 3 + i) * 0.03, hp.z + 0.1); s.scale.setScalar(0.62 * a * (1 + settle(t, 38.97 + i * 0.09, 8, 18) * 0.3)); s.rotation.set(0, Math.sin(t * 2 + i) * 0.3, (i - 2) * -0.08); });
      // hero
      place(h, V(0.55, 0, 0.4), -0.45);
      stand(h, t, { hx: 0.15, hy: -0.25 });
      let gx = -0.7, gy = -0.2;
      if (t < 29.7) { gx = lerp(-0.7, 0.1, sm(28.9, 29.2, t)); gy = 0; }
      else if (t < 31.2) { gx = -0.75; gy = -0.6; }       // pigeon
      else if (t < 32.85) { gx = -0.6; gy = lerp(0.6, -0.6, sm(31.4, 32.2, t)); }   // sprinkler -> sheet
      else if (t < 34.9) { gx = lerp(0.5, -0.4, sm(33.0, 34.3, t)); gy = -0.7; }   // vacuum
      else if (t < 36.6) { gx = -0.75; gy = 0.0; }        // door
      else if (t < 38.7) { gx = lerp(-0.2, -0.75, sm(37.0, 38.0, t)); gy = -0.6; }   // box
      else { gx = 0.1; gy = 0.0; }
      face(h, t, { gx, gy, blinks: [29.3, 33.1, 36.4, 39.5] });
      pose(h, {});
    };
  }

  // ---------------- F. CURB (40.17 – 45.61) ----------------
  {
    const F = S.curb, { sleeve, wd, STARS, cop } = F.P, h = F.h;
    STARS.forEach(s => s.visible = false); keep(wd);
    // outer sleeve (a slightly bigger plain kraft box) hides the RETURN TO SENDER box until the gust
    const shell = makeBox(PAL, 1.07, 0.56, 0.56); h.userData.box.add(shell);
    const shl = sign('PARCEL', 0.42, 0.22, { bg: '#ffffff', fg: '#1a1420' }); shl.position.set(-0.22, 0, 0.282); shell.add(shl);
    const glows = []; cop.traverse(m => { if (m.isMesh && m.material.isMeshBasicMaterial) glows.push(m); });
    F.anim = (t) => {
      // hero walks out, stops, faces us
      let p = V(0, 0.28, 0.6), ry = 0.15, bob = 0;
      if (t < 41.6) { const a = clamp((t - 40.0) / 1.6); p.x = lerp(-1.9, 0, a); ry = lerp(1.35, 0.15, sm(41.2, 41.75, t)); bob = walk(h, t, (t - 40.0) * Math.PI * 2 * 1.6, 1 - sm(41.3, 41.6, t)); }
      else stand(h, t, { hx: 0.12 });
      place(h, p.add(V(0, bob, 0)), ry);
      // the gust rips the sleeve off (42.0)
      const g = clamp((t - 42.0) / 1.0);
      shell.position.set(g * 9, g * 8 + g * g * 4, -g * 3); shell.rotation.set(g * 4, g * 3, -g * 5); shell.visible = g < 1;
      sleeve.visible = t > 42.05 && t < 43.6; const sb = boxPos(h);
      sleeve.position.copy(sb).add(V(0.3 + g * 3.2, 0.2 + g * 2.6, -g * 1.5)); sleeve.rotation.set(0.6 + g * 6, 0.8 + g * 4, 0.9 + g * 5);
      wd.visible = t > 41.8 && t < 43.4; wd.position.set(lerp(-1.4, 0.8, clamp((t - 41.8) / 1.6)), 2.2, 0.0);
      // sirens
      const red = Math.sin(t * 13) > 0;
      glows.forEach((m, i) => { m.material.opacity = (i % 2 === 0) === red ? 0.6 : 0.05; });
      let gx = 0.0, gy = 0.0;
      if (t < 41.6) { gx = 0.6; gy = 0; }
      if (t > 42.0 && t < 43.0) { gx = 0.7; gy = 0.5; }    // watches the sleeve fly off
      if (t > 43.5 && t < 44.5) { gx = 0.0; gy = -0.75; }  // looks down at the new box
      face(h, t, { gx, gy, blinks: [41.3, 44.85] });
      pose(h, {});
    };
  }

  // ---------------- G. LAUNCH (45.61 – 49.28) ----------------
  {
    const G = S.launch, { c, cw, ml, pf, cop } = G.P, h = G.h;
    [cw, ml, pf].forEach(keep);
    const glows = []; cop.traverse(m => { if (m.isMesh && m.material.isMeshBasicMaterial) glows.push(m); });
    G.anim = (t) => {
      // stray cart rolls in and takes out his legs at 46.4
      const cu = clamp((t - 45.5) / 0.9);
      c.position.set(lerp(5.5, 0.75, cu) - sm(46.4, 46.9, t) * 0.35, 0.42 + (t > 46.4 ? Math.abs(settle(t, 46.4, 8, 22)) * 0.08 : Math.abs(Math.sin(t * 25)) * 0.015), 1.1);
      c.rotation.set(0, -0.25, 0.08 + (t > 46.4 ? settle(t, 46.4, 7, 15) * 0.15 : 0));
      cw.visible = t < 46.45; cw.position.copy(c.position).add(V(0.9, 0.1, 0));
      pf.visible = t > 46.38 && t < 47.4; pf.position.set(0.5, 0.5 + (t - 46.4) * 0.2, 1.0); pf.scale.copy(pf.userData.s0).multiplyScalar(sm(46.38, 46.55, t) * (1 - sm(46.9, 47.4, t) * 0.7));
      // launch: flies up and back, still deadpan, box still glued on
      let p = V(0.1, 0.28, 0.6), ry = 0.15, rz = 0;
      const u = Math.max(0, (t - 46.4) / 1.6);
      if (u > 0) { p = V(0.1 - 3.0 * u, 0.28 + 4.6 * u - 1.05 * u * u, 0.6 - 2.2 * u); rz = 1.05 * easeOut(u * 2) + 0.12 * u; ry = 0.15 + 0.35 * u; }
      place(h, p, ry, rz);
      const fl = sm(46.4, 46.7, t);
      const LP = mixP(idle(t, 0.6), POSES.fly().p, fl);
      pose(h, { ...LP, head: [Math.sin(t * 2) * 0.02, 0, 0], neck: addV(LP.neck, headLife(t).neck) });
      ml.visible = u > 0.05; ml.position.copy(p).add(V(1.0, 1.3, 0));
      const red = Math.sin(t * 13) > 0; glows.forEach((m, i) => { m.material.opacity = (i % 2 === 0) === red ? 0.6 : 0.05; });
      let gx = 0.6, gy = -0.2;
      if (t > 46.5) { gx = 0.1; gy = 0.1; }
      face(h, t, { gx, gy, blinks: [48.4] });
    };
  }

  // ---------------- camera shots (cut on the VO beats) ----------------
  const Cam = (p0, l0, p1, l1) => (k) => ({ pos: vl(V(...p0), V(...p1), k), look: vl(V(...l0), V(...l1), k) });
  const Follow = (h, off, lo, drift = [0, 0, 0]) => (k) => { const hp = headPos(h); return { pos: hp.clone().add(V(...off)).add(V(...drift).multiplyScalar(k)), look: hp.clone().add(V(...lo)) }; };
  const FollowRoot = (h, off, lo, drift = [0, 0, 0]) => (k) => { const p = h.position.clone(); return { pos: p.clone().add(V(...off)).add(V(...drift).multiplyScalar(k)), look: p.clone().add(V(...lo)) }; };
  const FollowBox = (h, off, lo, drift = [0, 0, 0]) => (k) => { const p = boxPos(h); return { pos: p.clone().add(V(...off)).add(V(...drift).multiplyScalar(k)), look: p.clone().add(V(...lo)) }; };
  const hA = S.pileup.h, hB = S.gate.h, hC = S.stairs.h, hD = S.floor3.h, hE = S.door4b.h, hF = S.curb.h, hG = S.launch.h;
  const P1 = [0.5, 1.5, 6.2], L1 = [0.1, 1.72, 0];
  const SH = [
    // --- HOOK: pileup ---
    { t: 0.00, s: 'pileup', cam: Cam(P1, L1, [0.45, 1.56, 5.6], [0.1, 1.78, 0]) },
    { t: 1.25, s: 'pileup', cam: Follow(hA, [0.28, 0.02, 2.2], [0.04, -0.03, 0], [-0.03, 0, -0.25]) },
    { t: 2.62, s: 'pileup', cam: FollowBox(hA, [0.55, 0.22, 1.25], [-0.05, 0.02, 0], [-0.08, -0.02, -0.2]) },
    { t: 3.7, s: 'pileup', cam: Cam([-0.9, 0.75, 3.9], [0.0, 1.55, 0], [-0.8, 0.8, 3.5], [0.0, 1.6, 0]) },
    { t: 4.8, s: 'pileup', whip: true, cam: Cam([0.9, 0.65, 8.2], [0.2, 2.0, -1.5], [0.8, 0.7, 7.5], [0.25, 2.05, -1.5]), shake: [[6.17, 0.09]] },
    // --- SET 1: gate ---
    { t: 6.70, s: 'gate', cam: Cam([-0.3, 1.5, 4.4], [0.3, 1.35, 0.2], [-0.25, 1.52, 3.9], [0.3, 1.38, 0.2]) },
    { t: 7.70, s: 'gate', cam: Cam([1.05, 1.05, 2.05], [0.55, 0.95, 0.7], [0.98, 1.05, 1.85], [0.55, 0.95, 0.7]) },
    { t: 8.62, s: 'gate', cam: Cam([1.3, 1.25, 4.3], [0.2, 1.9, -6], [1.25, 1.3, 3.9], [0.2, 1.9, -6]) },
    { t: 9.55, s: 'gate', cam: Cam([0.4, 1.9, 9.0], [0.5, 1.8, -2.5], [0.4, 1.95, 8.5], [0.6, 1.9, -2.5]), shake: [[9.8, 0.12]] },
    { t: 10.72, s: 'gate', whip: true, cam: Cam([0.6, 1.65, 3.4], [0.2, 1.5, 0.6], [-0.4, 1.75, 2.9], [-0.7, 1.62, 0.6]) },
    { t: 12.62, s: 'gate', cam: Cam([-0.62, 1.78, 1.55], [-0.8, 1.64, 0.62], [-0.64, 1.76, 1.32], [-0.8, 1.64, 0.62]) },
    { t: 13.72, s: 'gate', cam: Cam([0.6, 1.55, 4.4], [0.3, 1.45, 0.2], [0.55, 1.6, 4.0], [0.2, 1.45, 0]) },
    { t: 14.82, s: 'gate', cam: FollowRoot(hB, [0.75, 2.0, 2.9], [-0.1, 1.3, -3.0], [0, 0, 0.3]) },
    // --- SET 2: lobby ---
    { t: 15.92, s: 'stairs', whip: true, cam: Cam([0.4, 1.9, 6.2], [-1.2, 1.5, -1.5], [0.35, 1.9, 5.7], [-1.2, 1.55, -1.5]) },
    { t: 17.0, s: 'stairs', cam: Follow(hC, [0.5, 0.0, 2.3], [0.0, -0.05, 0], [-0.05, 0, -0.25]) },
    { t: 17.9, s: 'stairs', cam: Cam([0.1, 1.3, 5.8], [-0.4, 0.8, 0], [0.15, 1.35, 5.4], [-0.3, 0.85, 0]), shake: [[18.2, 0.05]] },
    { t: 19.55, s: 'stairs', whip: true, cam: FollowRoot(hC, [-0.9, 1.75, 4.9], [0.4, 1.25, 0]) },
    // --- SET 2b: floor 3 ---
    { t: 21.75, s: 'floor3', cam: Cam([-0.3, 1.9, 8.2], [-0.3, 1.3, -0.6], [-0.2, 1.9, 7.7], [-0.2, 1.3, -0.6]) },
    { t: 22.7, s: 'floor3', cam: Cam([1.9, 1.4, 4.4], [1.05, 0.95, -1.2], [1.85, 1.4, 4.0], [1.05, 0.95, -1.2]), shake: [[22.9, 0.1]] },
    { t: 24.55, s: 'floor3', whip: true, cam: Follow(hD, [0.45, -0.05, 2.4], [0.0, -0.08, 0], [0, 0, -0.2]) },
    { t: 26.15, s: 'floor3', cam: FollowBox(hD, [0.15, 0.32, 1.65], [0, 0.04, 0], [0, 0, -0.15]) },
    // --- SET 3: hallway 4B ---
    { t: 28.33, s: 'door4b', whip: true, cam: Cam([0.0, 1.9, 7.0], [-0.1, 1.55, -0.4], [0.0, 1.88, 6.4], [-0.1, 1.5, -0.4]) },
    { t: 29.75, s: 'door4b', cam: Cam([0.2, 1.05, 2.8], [-0.95, 0.35, 0.45], [0.15, 1.0, 2.55], [-0.95, 0.32, 0.45]) },
    { t: 31.23, s: 'door4b', cam: Cam([-0.6, 2.4, 1.25], [-0.78, 0.03, 0.33], [-0.62, 2.1, 1.1], [-0.78, 0.03, 0.33]) },
    { t: 32.88, s: 'door4b', cam: Cam([2.3, 1.9, 0.7], [0.3, 0.05, -0.55], [2.1, 1.8, 0.6], [0.05, 0.05, -0.65]) },
    { t: 34.97, s: 'door4b', cam: Cam([0.3, 1.6, 5.4], [-0.4, 1.3, -1.4], [0.25, 1.6, 4.9], [-0.4, 1.3, -1.4]), shake: [[35.02, 0.03]] },
    { t: 36.66, s: 'door4b', cam: Cam([0.7, 0.95, 3.3], [-0.25, 0.45, -0.6], [0.65, 0.9, 3.0], [-0.3, 0.4, -0.7]) },
    { t: 38.74, s: 'door4b', cam: Follow(hE, [0.0, 0.25, 4.2], [0.0, 0.2, 0], [0, 0, -0.3]) },
    // --- SET 4: curb ---
    { t: 40.17, s: 'curb', whip: true, cam: (k) => { const p = hF.position; return { pos: V(lerp(-0.4, 0.3, k), 1.65, 5.6), look: V(p.x * 0.6, 1.55, 0.3) }; } },
    { t: 41.85, s: 'curb', cam: Cam([0.4, 1.8, 3.6], [0.1, 1.55, 0.4], [0.35, 1.82, 3.3], [0.1, 1.58, 0.4]) },
    { t: 43.53, s: 'curb', cam: FollowBox(hF, [0.3, 0.2, 1.4], [0, 0.02, 0], [0, 0.0, -0.25]) },
    { t: 44.6, s: 'curb', cam: Follow(hF, [0.2, -0.15, 2.4], [0.02, -0.2, 0], [0, 0, -0.2]) },
    // --- SET 4b: launch ---
    { t: 45.61, s: 'launch', cam: Cam([0.1, 1.5, 8.2], [0.3, 1.3, -0.3], [0.1, 1.55, 7.8], [0.25, 1.35, -0.3]), shake: [[46.4, 0.1]] },
    { t: 46.75, s: 'launch', whip: true, cam: (k) => { const hp = headPos(hG); return { pos: V(lerp(1.4, 0.4, k), 0.8, 7.6), look: hp.clone().add(V(0.3, -0.3, 0)) }; } },
    { t: 47.94, s: 'launch', cam: (k) => { const hp = headPos(hG); return { pos: hp.clone().add(V(0.6, -0.35, 2.4 - k * 0.2)), look: hp.clone().add(V(0.05, -0.15, 0)) }; } },
    // --- loop-in: back to the pileup, ends on frame 1 ---
    { t: 49.28, s: 'pileup', whip: true, cam: Cam(P1, L1, P1, L1) },
  ];
  SH.forEach((s, i) => s.t1 = i + 1 < SH.length ? SH[i + 1].t : DURATION);

  // ---------------- captions (1–2 words, popped on the VO timing) ----------------
  const SENT = [
    [0.20, 2.38, 'HE IS|THE|LUCKIEST|DELIVERYMAN|ALIVE'], [2.80, 4.64, 'BOTH|HANDS ARE|STUCK|TO THE BOX'], [5.03, 6.50, 'TRAFFIC|HANDLES|THE REST'],
    [6.89, 8.29, 'HE CANNOT|REACH|HIS BADGE'], [8.74, 10.44, 'GOOD THING|THE VAN|OPENS|DOORS'], [10.93, 12.32, 'WIND|SCANS|THE LABEL'],
    [12.72, 13.42, 'GREEN|LIGHT'], [13.84, 15.36, 'NOBODY|EVEN|CHECKS|HIS ID'],
    [15.92, 17.53, 'STAIRS|TAKE|TOO LONG'], [17.90, 19.15, 'SOAP|GIVES HIM|A BOOST'], [19.59, 20.27, 'THIRD|FLOOR'], [20.47, 21.24, 'NO|SWEAT'],
    [21.78, 24.14, 'A FALLING|SODA|MACHINE|WEDGES|THE DOOR|OPEN'], [24.58, 25.84, 'VIP|SERVICE'], [26.15, 27.85, 'STILL|ZERO|FINGERS|USED'],
    [28.35, 29.28, 'NOBODY|IS HOME'], [29.76, 30.89, 'THE|PIGEON|SIGNS'], [31.23, 32.45, 'THE|SPRINKLER|STAMPS IT'], [32.88, 34.50, 'THE|VACUUM|ALIGNS|THE MAT'],
    [34.97, 36.29, 'DOOR|OPENS|ITSELF'], [36.66, 38.30, 'BOX|LANDS|DEAD|CENTER'], [38.74, 39.75, 'FIVE|STARS'],
    [40.17, 41.36, 'HE WALKS|OUT|CLEAN'], [41.85, 43.10, 'THE|SLEEVE|BLOWS OFF'], [43.53, 45.19, 'NOW|HE HAS|ANOTHER|BOX'],
    [45.61, 47.55, 'A ROGUE|CART|SENDS HIM|FLYING'], [47.94, 48.90, 'GREAT|SHIFT'], [49.28, 50.52, 'SAME|TIME|TOMORROW'],
  ];
  const GREEN = new Set(['LUCKIEST', 'GREEN', 'LIGHT', 'A BOOST', 'VIP', 'DEAD', 'CENTER', 'FIVE', 'STARS']);
  const YELLOW = new Set(['STUCK', 'HIS ID', 'ZERO', 'ITSELF', 'ANOTHER', 'FLYING', 'TOMORROW']);
  const CAPS = [];
  for (const [a, b, txt] of SENT) {
    const ch = txt.split('|'); const w = ch.map(c => c.replace(/ /g, '').length + 2); const tot = w.reduce((x, y) => x + y, 0);
    let acc = a; ch.forEach((c, i) => { CAPS.push([acc - 0.04, c]); acc += (b - a) * w[i] / tot; });
  }

  // ---------------- per-frame ----------------
  const shotAt = (t) => { for (let i = SH.length - 1; i >= 0; i--) if (t >= SH[i].t) return SH[i]; return SH[0]; };
  return {
    duration: DURATION,
    scene: S.pileup.scene, camera: S.pileup.camera,
    update(t) {
      const sh = shotAt(t), set = S[sh.s];
      NOW = t; set.anim(t);
      const k = (t - sh.t) / (sh.t1 - sh.t);
      const c = sh.cam(lerp(k, ease(k), 0.5));
      // camera life: every shot drifts — alternating arc around the subject, extra push, soft boom, handheld float
      {
        const idx = SH.indexOf(sh), dir = idx % 2 ? 1 : -1, ke = ease(k);
        const off = c.pos.clone().sub(c.look), dist = off.length();
        off.applyAxisAngle(V(0, 1, 0), dir * 0.085 * (ke - 0.5));            // ±2.5° arc
        off.multiplyScalar(1 - 0.07 * ke);                                     // extra 7 % push
        c.pos.copy(c.look).add(off); c.pos.y += dir * 0.025 * dist * (ke - 0.5);
        const hh = 0.006 * dist;                                               // handheld float
        c.pos.add(V(Math.sin(t * 1.1) * hh + Math.sin(t * 2.7) * hh * 0.4, Math.sin(t * 1.4 + 1) * hh * 0.8, 0));
        c.look.add(V(Math.sin(t * 0.9 + 2) * hh * 0.6, Math.sin(t * 1.2) * hh * 0.5, 0));
      }
      // impact shake
      for (const [ti, amp] of (sh.shake || [])) if (t >= ti) {
        const e = Math.exp(-(t - ti) * 7) * amp;
        c.pos.add(V(Math.sin(t * 71) * e, Math.sin(t * 59 + 1) * e, 0)); c.look.add(V(Math.sin(t * 53 + 2) * e, Math.sin(t * 67) * e, 0));
      }
      set.camera.position.copy(c.pos); set.camera.lookAt(c.look);
      // whip blur around flagged cuts (3 frames each side)
      let whip = 0;
      for (const s of SH) if (s.whip) { const d = Math.abs(t - s.t); if (d < 0.1) whip = Math.max(whip, (1 - d / 0.1) * 120); }
      // impact flash (gate blast, soda crash)
      const flash = Math.max(0, 0.55 - (t - 9.8) * 4) * (t >= 9.8 ? 1 : 0) + Math.max(0, 0.3 - (t - 22.9) * 3) * (t >= 22.9 ? 1 : 0);
      // caption
      let ci = -1; for (let i = 0; i < CAPS.length; i++) if (t >= CAPS[i][0]) ci = i;
      const cap = ci >= 0 ? CAPS[ci] : CAPS[0];
      const pk = ci >= 0 ? clamp((t - cap[0]) / 0.1) : 1;
      const col = GREEN.has(cap[1]) ? '#7bea5a' : YELLOW.has(cap[1]) ? '#ffe14a' : '#ffffff';
      return { scene: set.scene, camera: set.camera, bgBlur: set.bgBlur, grade: set.grade, glow: set.glow,
        caption: cap[1], capColor: col, capScale: 0.7 + 0.3 * pk, whip, whipDir: 1, flash };
    },
  };
}
