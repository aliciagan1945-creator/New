// "Calm Guy" rig — 3D toon character built from primitives, matched to reference close-ups.
// Eyes = bulging 3D domes with a live-painted eye graphic (lid, lid band, lid line, pupil),
// so the flat cartoon read of the reference is exact while the eye still has real volume.
import * as THREE from 'three';
import { toon, flat, inked, tube, stroke, blob, capsule, INK, outlineMat, hull } from './toon.js';
import { RoundedBoxGeometry } from '../node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const PAL = {
  skin: 0xf6d6ac, blush: 0xf2988c, hair: 0x1d1c2b, hairHi: '#4d5078', hairMid: '#33354f',
  shirt: 0x222329, shirtRib: 0x30313a, clover: 0x47b552, jeans: 0x4f6ea8,
  polo: 0x1f5fd6, poloDk: 0x174bb0, kraft: 0xc89c62, kraftDk: 0xa97c45, tape: 0xdcc08f,
  shoe: 0xf2f2f2,
  // eye graphic (sampled from reference close-ups)
  sclera: '#eef7f1', scleraLow: '#d9ebe4', lidTop: '#f3d1a6', lidBand: '#eba585', ink: '#1a1420',
};

// head ellipsoid radii
const HR = { x: 0.48, y: 0.555, z: 0.47 };
const surfZ = (x, y, push = 0) => HR.z * Math.sqrt(Math.max(0, 1 - (x / HR.x) ** 2 - (y / HR.y) ** 2)) + push;

// ---------------- EYE ----------------
const EYE_R = 0.176;         // visible circle radius (eye diameter ≈ 38 % of head width)
const EYE_TALL = 1.17;       // taller than wide (reference eyes are tall ovals)
const TEX = 512;
const LID_REST = -0.04;        // lid-line height at lid 0.5: covers ~50 % of the eye (reference measures 45-52 %, see ../style.md)

function paintEye(ctx, st, P) {
  const S = TEX, c = S / 2, r = S * 0.462;              // r = drawn eye radius in px (outline outer edge = dome silhouette)
  const { lid, low, gx, gy, tilt, side } = st;
  ctx.clearRect(0, 0, S, S);
  // lid line position: -1 top … +1 bottom (normalized to r)
  const lidY = lid <= 0.5 ? THREE.MathUtils.lerp(-1.05, LID_REST, lid / 0.5) : THREE.MathUtils.lerp(LID_REST, 0.5, (lid - 0.5) / 0.5);
  const curve = lid > 0.75 ? THREE.MathUtils.lerp(0.03, 0.28, (lid - 0.75) / 0.25) : 0.03;   // closing lid line sags into a "u" arc
  const shut = lid >= 0.95;
  const tl = tilt * side;                                 // outer corner slightly lower
  const yAt = (x) => c + (lidY + tl * (x - c) / r) * r + curve * r * (1 - ((x - c) / r) ** 2);
  ctx.save();
  ctx.beginPath(); ctx.arc(c, c, r, 0, Math.PI * 2); ctx.clip();
  // sclera (mint-white, slightly darker toward the bottom)
  const sg = ctx.createLinearGradient(0, c - r, 0, c + r); sg.addColorStop(0, P.sclera); sg.addColorStop(1, P.scleraLow);
  ctx.fillStyle = sg; ctx.fillRect(0, 0, S, S);
  // pupil: small, tucked right under the lid line; slides sideways with gaze
  const pr = r * 0.25, pry = pr * 1.08;
  const px = c + gx * r * 0.5;
  const pyTucked = yAt(px) + pry * 0.38;                 // top of pupil clipped by the lid line
  const py = lid > 0.2 ? pyTucked + gy * r * 0.25 : c + gy * r * 0.4;
  ctx.fillStyle = '#0d0b12'; ctx.beginPath(); ctx.ellipse(px, py, pr, pry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px + pr * 0.1, py - pry * 0.1, pr * 0.3, 0, Math.PI * 2); ctx.fill();
  // upper lid: skin with a warm pink-orange band right above the lid line
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(S, 0);
  for (let x = S; x >= 0; x -= 8) ctx.lineTo(x, yAt(x));
  ctx.closePath();
  const ly = yAt(c);
  const lg = ctx.createLinearGradient(0, c - r, 0, ly);
  lg.addColorStop(0, P.lidTop); lg.addColorStop(Math.max(0.01, 1 - (r * 0.26) / Math.max(1, ly - (c - r))), P.lidTop); lg.addColorStop(1, P.lidBand);
  ctx.fillStyle = lg; ctx.fill();
  // fully shut: skin below the lash arc too (reference closed eye = outline circle + low curved lash line)
  if (shut) {
    ctx.beginPath(); ctx.moveTo(0, S); for (let x = 0; x <= S; x += 8) ctx.lineTo(x, yAt(x)); ctx.lineTo(S, S); ctx.closePath();
    ctx.fillStyle = P.lidTop; ctx.fill();
  }
  // lower lid (squint / content-closed)
  if (low > 0.01 && !shut) {
    const by = c + r * (1.05 - low * 1.2);
    ctx.beginPath(); ctx.moveTo(0, S); ctx.lineTo(0, by + r * 0.15);
    ctx.quadraticCurveTo(c, by - r * 0.12, S, by + r * 0.15); ctx.lineTo(S, S); ctx.closePath();
    ctx.fillStyle = P.lidTop; ctx.fill();
    ctx.strokeStyle = P.ink; ctx.lineWidth = r * 0.07; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, by + r * 0.15); ctx.quadraticCurveTo(c, by - r * 0.12, S, by + r * 0.15); ctx.stroke();
  }
  // thick lid line, edge to edge
  if (lidY > -1.0) {
    ctx.strokeStyle = P.ink; ctx.lineWidth = r * 0.105; ctx.lineCap = 'butt';
    ctx.beginPath(); for (let x = 0; x <= S; x += 8) { const y = yAt(x); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  }
  ctx.restore();
  // closed ink circle outline
  ctx.strokeStyle = P.ink; ctx.lineWidth = r * 0.085;
  ctx.beginPath(); ctx.arc(c, c, r + r * 0.0425, 0, Math.PI * 2); ctx.stroke();
}

function makeEye(side, P) {
  const cv = document.createElement('canvas'); cv.width = cv.height = TEX;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  // dome: sphere, planar-UV-projected from the front so the painted circle lands on the silhouette
  const geo = new THREE.SphereGeometry(EYE_R, 56, 32);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  const RR = EYE_R;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, 0.5 + pos.getX(i) / (2 * RR), 0.5 + pos.getY(i) / (2 * RR));
  const mat = toon(0xffffff, { map: tex });
  const g = new THREE.Group();
  const dome = new THREE.Mesh(geo, mat); g.add(dome);
    g.scale.set(1, EYE_TALL, 0.5);   // bulge
  const st = { lid: 0.5, low: 0, gx: 0, gy: 0, tilt: 0.04, side };
  g.userData = { ctx, tex, st, P, repaint() { paintEye(ctx, st, P); tex.needsUpdate = true; } };
  g.userData.repaint();
  return g;
}

// ---------------- HAIR TEXTURE (charcoal-purple with lighter strand streaks) ----------------
function hairTexture(P) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d');
  g.fillStyle = '#' + P.hair.toString(16).padStart(6, '0'); g.fillRect(0, 0, 512, 512);
  let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) {
    g.strokeStyle = r() < 0.6 ? P.hairMid : P.hairHi; g.globalAlpha = 0.25 + r() * 0.35;
    g.lineWidth = 10 + r() * 26; g.lineCap = 'round';
    const x = r() * 512, y0 = r() * 200, y1 = y0 + 150 + r() * 300;
    g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + (r() - 0.5) * 40, (y0 + y1) / 2, x + (r() - 0.5) * 30, y1); g.stroke();
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// ---------------- HAND (smooth soft hand, like the reference: one palm shape, 4 long touching fingers, separate thumb) ----------------
// built in head units; curl 0 = relaxed, 1 = gripping
function fingerGeo(len, r, curl) {
  const pts = []; const n = 6, bend = (0.35 + 1.9 * curl);
  let x = 0, y = 0, a = 0;
  for (let i = 0; i <= n; i++) { pts.push(new THREE.Vector3(0, y, x)); a += bend / n; y -= Math.cos(a) * len / n; x += Math.sin(a) * len / n; }
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, r, 10, false);
  // taper toward the tip
  const pos = g.attributes.position; const curve = new THREE.CatmullRomCurve3(pts);
  for (let i = 0; i <= 14; i++) { const t = i / 14, c = curve.getPoint(t), k = 1 - 0.18 * t;
    for (let j = 0; j <= 10; j++) { const id = i * 11 + j; const v = new THREE.Vector3().fromBufferAttribute(pos, id).sub(c).multiplyScalar(k).add(c); pos.setXYZ(id, v.x, v.y, v.z); } }
  g.computeVertexNormals(); g.userData.tip = curve.getPoint(1); return g;
}
function makeHand(P, side, curl = 0.3) {
  const hand = new THREE.Group();
  const mat = toon(P.skin);
  const palm = inked(new THREE.SphereGeometry(1, 28, 20), mat, 0.012); palm.scale.set(0.1, 0.11, 0.05); palm.position.y = -0.09; hand.add(palm);
  const wristJ = inked(new THREE.CapsuleGeometry(0.062, 0.06, 6, 16), mat, 0.012); wristJ.position.y = -0.02; hand.add(wristJ);
  const lens = [0.12, 0.14, 0.135, 0.11];
  lens.forEach((L, i) => {
    const fg = fingerGeo(L, 0.026, curl);
    const f = inked(fg, mat, 0.009); f.position.set((i - 1.5) * 0.05, -0.17, 0.005); hand.add(f);
    const tip = inked(new THREE.SphereGeometry(0.0205, 12, 10), mat, 0.009); tip.position.copy(fg.userData.tip).add(f.position); hand.add(tip);
  });
  const tg = fingerGeo(0.1, 0.03, curl * 0.8);
  const th = new THREE.Group(); th.position.set(side * 0.085, -0.1, 0.025); th.rotation.set(0, side * 0.6, side * 0.75); hand.add(th);
  th.add(inked(tg, mat, 0.009)); const tt = inked(new THREE.SphereGeometry(0.025, 12, 10), mat, 0.009); tt.position.copy(tg.userData.tip); th.add(tt);
  return hand;
}

// ---------------- SANDWICH (replaces the reference's coffee mug) ----------------
export function makeSandwich() {
  const sw = new THREE.Group();
  // triangle-cut: extruded rounded triangle layers
  const tri = (w, h, r) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2 - r * 0.5, -h / 2 + r);
    s.lineTo(r * 0.5, h / 2 - r); s.quadraticCurveTo(0, h / 2, -r * 0.5, h / 2 - r);
    s.lineTo(-w / 2 + r * 0.5, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    return s;
  };
  const layer = (shape, depth, color, y, w = 0.012) => {
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: depth * 0.3, bevelSize: 0.008, bevelSegments: 3, curveSegments: 16 });
    geo.center(); const m = inked(geo, toon(color), w); m.rotation.x = Math.PI / 2; m.position.y = y; sw.add(m); return m;
  };
  const W = 0.3, Hh = 0.26;
  layer(tri(W, Hh, 0.03), 0.035, 0xe2ac63, -0.055);              // bottom bread (crust)
  layer(tri(W * 0.97, Hh * 0.97, 0.03), 0.012, 0xf19ca0, -0.022, 0.009); // ham
  // lettuce: frilly ring of green blobs poking out
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2; const l = blob(0.035, 0x6cc04a, 1.4, 0.35, 1, 0.009);
    l.position.set(Math.cos(a) * 0.1, -0.005, Math.sin(a) * 0.08 + 0.01); sw.add(l);
  }
  // tomato slices
  for (const x of [-0.05, 0.05]) { const t = inked(new THREE.CylinderGeometry(0.045, 0.045, 0.016, 20), toon(0xe2483a), 0.009); t.position.set(x, 0.008, 0.02); sw.add(t); }
  // cheese: a yellow corner sticking out
  layer(tri(W * 1.06, Hh * 1.06, 0.01), 0.008, 0xf7c637, 0.024, 0.009).rotation.z = 0.25;
  layer(tri(W, Hh, 0.03), 0.035, 0xe8b46a, 0.058);               // top bread
  // soft inner-bread lighter face on top
  const top = new THREE.Mesh(new THREE.ShapeGeometry(tri(W * 0.82, Hh * 0.8, 0.03)), toon(0xf6e2b2));
  top.rotation.x = -Math.PI / 2; top.position.y = 0.083; sw.add(top);
  return sw;
}

// ---------------- DELIVERY BOX ----------------
export function makeBox(P = PAL, w = 1.0, h = 0.5, d = 0.5) {
  const box = new THREE.Group();
  box.add(inked(new RoundedBoxGeometry(w, h, d, 3, 0.025), toon(P.kraft), 0.016));
  // top flap seam + packing tape running over the top and down the front
  const seam = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, 0.004, 0.008), flat(0x7a5530)); seam.position.y = h / 2 + 0.002; box.add(seam);
  const tapeTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.006, d * 1.0), toon(P.tape)); tapeTop.position.set(w * 0.34, h / 2 + 0.003, 0); box.add(tapeTop);
  const tapeFront = new THREE.Mesh(new THREE.BoxGeometry(0.16, h * 0.32, 0.006), toon(P.tape)); tapeFront.position.set(w * 0.34, h / 2 - h * 0.16, d / 2 + 0.003); box.add(tapeFront);
  // soft darker edge bands (cardboard edges)
  for (const sy of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, 0.012, 0.006), flat(P.kraftDk)); e.position.set(0, sy * (h / 2 - 0.03), d / 2 + 0.002); box.add(e); }
  return box;
}

// ---------------- BASEBALL CAP ----------------
function makeCap(P) {
  const cap = new THREE.Group();
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#' + P.polo.toString(16).padStart(6, '0'); g.fillRect(0, 0, 512, 256);
  g.strokeStyle = '#' + P.poloDk.toString(16).padStart(6, '0'); g.lineWidth = 5;
  for (let i = 0; i < 6; i++) { const x = (i / 6) * 512 + 42; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }   // 6 panel seams
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const crownG = new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.5);
  const crown = new THREE.Mesh(crownG, toon(0xffffff, { map: tex })); crown.scale.set(0.4, 0.33, 0.43);
  const crownO = new THREE.Mesh(hull(crownG), outlineMat(0.018)); crownO.scale.copy(crown.scale);
  const crownIn = new THREE.Mesh(crownG, toon(P.poloDk, { side: THREE.BackSide })); crownIn.scale.copy(crown.scale);
  const tilt = new THREE.Group(); tilt.position.set(0, 0.36, -0.04); tilt.rotation.x = -0.12; tilt.add(crown, crownO, crownIn); cap.add(tilt);
  const btn = blob(0.028, P.polo, 1, 0.6, 1, 0.01); btn.position.set(0, 0.33, 0); tilt.add(btn);
  // brim: half-ellipse, arched, angled slightly down
  const sh = new THREE.Shape(); const bw = 0.38, bd = 0.37;
  sh.moveTo(-bw, 0); for (let k = 1; k <= 32; k++) { const an = Math.PI - (k / 32) * Math.PI; sh.lineTo(Math.cos(an) * bw, Math.sin(an) * bd); } sh.lineTo(-bw, 0);
  const bg = new THREE.ExtrudeGeometry(sh, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008, bevelSegments: 2, curveSegments: 32 });
  bg.rotateX(Math.PI / 2);
  const pos = bg.attributes.position; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i); pos.setY(i, pos.getY(i) - 0.9 * x * x); }
  bg.computeVertexNormals();
  const brim = inked(bg, toon(P.polo), 0.014); brim.position.set(0, 0.465, 0.31); brim.rotation.x = 0.42; cap.add(brim);
  return cap;
}

// ---------------- ARM SOLVER (puts a wrist on a world-space target; used for holding props) ----------------
const _v = new THREE.Vector3();
export function reachArm(h, i, target) {
  const arm = h.userData.arms[i];
  const P = [arm.sh.rotation.x, arm.sh.rotation.y, arm.sh.rotation.z, arm.el.rotation.x, arm.el.rotation.y];
  const lim = [[-2.8, 0.8], [-1.2, 1.2], [-1.4, 1.4], [-2.6, 0], [-0.8, 0.8]];
  const apply = () => { arm.sh.rotation.set(P[0], P[1], P[2]); arm.el.rotation.set(P[3], P[4], 0); };
  const cost = () => { apply(); arm.sh.updateMatrixWorld(true); arm.wrist.getWorldPosition(_v); return _v.distanceToSquared(target) + 0.0004 * (P[1] * P[1] + P[4] * P[4]); };
  let best = cost();
  for (let step = 0.5; step > 0.004; step *= 0.5) {
    let improved = true;
    while (improved) { improved = false;
      for (let k = 0; k < 5; k++) for (const d of [step, -step]) {
        const old = P[k]; P[k] = Math.min(lim[k][1], Math.max(lim[k][0], old + d));
        const c = cost(); if (c < best - 1e-9) { best = c; improved = true; } else P[k] = old;
      }
    }
  }
  apply(); return Math.sqrt(best);
}
// orient a hand in body space: fingers / palm directions given as body-local vectors
export function setHand(h, i, fingersDir, palmDir) {
  const arm = h.userData.arms[i], body = h.userData.torso || h.userData.body;
  const yl = fingersDir.clone().normalize().negate(), zl = palmDir.clone().normalize();
  const xl = new THREE.Vector3().crossVectors(yl, zl).normalize(); zl.crossVectors(xl, yl).normalize();
  const qBody = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(xl, yl, zl));
  body.updateMatrixWorld(true);
  const bq = new THREE.Quaternion(); body.getWorldQuaternion(bq);
  const eq = new THREE.Quaternion(); arm.el.getWorldQuaternion(eq);
  arm.wrist.quaternion.copy(eq.invert().multiply(bq.multiply(qBody)));
}
// both hands on the box: left palm-up under the bottom-left, right hand gripping the right side
export function holdBox(h) {
  const { box } = h.userData; if (!box) return;
  const body = box.parent; body.updateMatrixWorld(true);
  const bw = box.userData.size;
  const tL = body.localToWorld(new THREE.Vector3(box.position.x - bw[0] * 0.3, box.position.y - bw[1] / 2 - 0.085, box.position.z - 0.06));
  const tR = body.localToWorld(new THREE.Vector3(box.position.x + bw[0] / 2 + 0.07, box.position.y + 0.05, box.position.z + 0.08));
  reachArm(h, 0, tL); setHand(h, 0, new THREE.Vector3(0.15, 0.1, 1), new THREE.Vector3(0, 1, 0));
  reachArm(h, 1, tR); setHand(h, 1, new THREE.Vector3(0, -1, 0.35), new THREE.Vector3(-1, 0, 0));
}

export function makeHero(opts = {}) {
  const root = new THREE.Group();
  const P = { ...PAL, ...(opts.palette || {}) };
  const outfit = opts.outfit || 'delivery';          // 'delivery' (blue cap + polo + box) | 'tee' (black clover tee + sandwich)
  const prop = opts.prop ?? (outfit === 'delivery' ? 'box' : 'sandwich');
  if (outfit === 'delivery') { P.shirt = P.polo; P.shirtRib = P.poloDk; }

  // ---------- HEAD ----------
  const head = new THREE.Group(); root.add(head);
  const skull = inked(new THREE.SphereGeometry(1, 48, 32), toon(P.skin), 0.015);
  skull.scale.set(HR.x, HR.y, HR.z); head.add(skull);
  const jaw = inked(new THREE.SphereGeometry(1, 40, 24), toon(P.skin), 0.015);
  jaw.scale.set(0.445, 0.35, 0.41); jaw.position.set(0, -0.2, 0.0); head.add(jaw);
  for (const s of [-1, 1]) {
    const ear = blob(0.1, P.skin, 0.55, 1, 0.8, 0.016); ear.position.set(s * 0.49, -0.04, -0.02); head.add(ear);
  }
  // eyes — big, nearly touching, bulging out of the face
  const eyes = [-1, 1].map(s => {
    const x = s * 0.178, y = 0.02;
    const e = makeEye(s, P); e.position.set(x, y, surfZ(x, y) - 0.025);
    e.rotation.y = s * 0.3; head.add(e); return e;
  });
  // brows — short, thick, nearly straight bars with rounded ends, set high
  const brows = [-1, 1].map(s => {
    const y = 0.315, x0 = s * 0.115, x1 = s * 0.29;
    const b = tube([[x0, y - 0.004, surfZ(x0, y) + 0.012], [s * 0.21, y + 0.008, surfZ(s * 0.21, y) + 0.014], [x1, y + 0.002, surfZ(x1, y) + 0.012]], 0.02);
    const piv = new THREE.Group(); piv.add(b); head.add(piv); return piv;
  });
  // nose: tiny curved tick (warm brown)
  const ny = -0.15;
  head.add(tube([[-0.02, ny + 0.02, surfZ(0, ny) + 0.03], [0.0, ny - 0.005, surfZ(0, ny) + 0.045], [0.025, ny + 0.01, surfZ(0, ny) + 0.03]], 0.006, 0xb07a5a));
  // mouths (swap by name): smirk / flat / chew / open
  const my = -0.3, mz = (x, y) => surfZ(x, y) + 0.06;
  const mouths = {
    smirk: (() => { const m = new THREE.Group();
      m.add(tube([[-0.045, my + 0.008, mz(-0.045, my)], [0.0, my - 0.01, mz(0, my)], [0.045, my - 0.004, mz(0.045, my)], [0.07, my + 0.022, mz(0.07, my) - 0.01]], 0.0085));
      m.add(tube([[0.062, my + 0.03, mz(0.062, my) - 0.012], [0.078, my + 0.014, mz(0.078, my) - 0.012]], 0.0065)); return m; })(),
    flat: tube([[-0.035, my, mz(-0.035, my)], [0.035, my - 0.002, mz(0.035, my)]], 0.008),
    chew: (() => { const m = new THREE.Group();
      m.add(tube([[-0.05, my + 0.012, mz(-0.05, my)], [0, my - 0.006, mz(0, my)], [0.05, my + 0.012, mz(0.05, my)]], 0.009));
      const cheek = blob(0.05, P.skin, 1, 0.9, 0.6, 0.0); cheek.position.set(0.14, -0.22, surfZ(0.14, -0.22) - 0.015); m.add(cheek); return m; })(),
    open: (() => { const m = new THREE.Group();
      const o = new THREE.Mesh(new THREE.CircleGeometry(0.035, 20), flat(0x5a2430)); o.scale.set(1.2, 1, 1); o.position.set(0, my, mz(0, my) - 0.005); m.add(o);
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.035, 0.045, 24), flat(INK)); ring.scale.set(1.2, 1, 1); ring.position.copy(o.position); m.add(ring); return m; })(),
  };
  Object.values(mouths).forEach(m => { m.visible = false; head.add(m); }); mouths.smirk.visible = true;
  // blush ovals under the outer eye corners
  for (const s of [-1, 1]) {
    const bl = new THREE.Mesh(new THREE.CircleGeometry(0.055, 24), flat(P.blush, { transparent: true, opacity: 0.5, depthWrite: false }));
    const x = s * 0.31, y = -0.17; bl.position.set(x, y, surfZ(x, y) + 0.03); bl.rotation.y = s * 0.6; bl.scale.set(1.25, 0.7, 1); head.add(bl);
  }

  // ---------- HAIR: original short & simple crop (soft cap, short swept fringe, small crown tuft) ----------
  const hair = new THREE.Group(); head.add(hair);
  const hairMat = toon(0xffffff, { map: hairTexture(P) });
  const shell = (theta, rotX, sc, sy = sc) => {
    const g = new THREE.SphereGeometry(1, 48, 28, 0, Math.PI * 2, 0, theta);
    const m = new THREE.Mesh(g, hairMat); m.scale.set(HR.x * sc, HR.y * sy, HR.z * sc); m.rotation.x = rotX;
    const o = new THREE.Mesh(hull(g), outlineMat(0.018)); o.scale.copy(m.scale); o.rotation.copy(m.rotation);
    hair.add(m, o); return m;
  };
  shell(Math.PI * 0.25, 0.0, 1.05, 1.08);        // front/top: hairline sits at ≈ y 0.42
  shell(Math.PI * 0.42, -1.05, 1.05, 1.06);      // back: crown to nape
  // short fringe: soft rounded clumps swept to one side (rounded tips, not spikes)
  const clump = (len, r, pos, rot, flatZ = 0.45) => {
    const geo = new THREE.CapsuleGeometry(r, len, 6, 14); geo.translate(0, -len / 2, 0); geo.scale(1, 1, flatZ);
    const m = inked(geo, hairMat, 0.014); m.position.set(...pos); m.rotation.set(...rot, 'YXZ'); hair.add(m); return m;
  };
  [[-0.27, 0.45, 0.05, 0.55], [-0.14, 0.48, 0.07, 0.75], [0.0, 0.49, 0.075, 0.85], [0.14, 0.48, 0.065, 0.95], [0.27, 0.44, 0.05, 1.05]]
    .forEach(([x, y, L, rz]) => clump(L, 0.06, [x, y, surfZ(x, y - 0.03) + 0.035], [Math.PI - 0.5, 0, rz]));
  // gentle top volume + one small crown tuft (the only "spike")
  const vol = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), hairMat); vol.scale.set(0.44, 0.17, 0.42); vol.position.set(0.0, 0.47, -0.04);
  const volO = new THREE.Mesh(hull(vol.geometry), outlineMat(0.018)); volO.scale.copy(vol.scale); volO.position.copy(vol.position); hair.add(vol, volO);
  const tuftGeo = new THREE.ConeGeometry(0.07, 0.16, 12); tuftGeo.translate(0, 0.08, 0); tuftGeo.scale(1, 1, 0.5);
  const tuft = inked(tuftGeo, hairMat, 0.014); tuft.position.set(0.06, 0.58, -0.12); tuft.rotation.set(-0.6, 0, -0.35); hair.add(tuft);
  // short sides over the ears
  for (const sg of [-1, 1]) clump(0.08, 0.06, [sg * 0.455, 0.25, 0.05], [Math.PI - 0.05, 0, sg * 0.08], 0.6);

  // ---------- BODY: soft bean torso, narrow sloped shoulders, fuller belly/hips (reference body type), black tee ----------
  // head units (skull height ≈ 1.06); ≈4 heads tall; root scaled at the end
  const body = new THREE.Group(); root.add(body);
  const neck = inked(new THREE.CylinderGeometry(0.1, 0.115, 0.42, 24), toon(P.skin), 0.014); neck.position.y = 3.08; body.add(neck);
  // black tee: lathe bean (shoulder → chest → belly → hem), flattened front-to-back
  const prof = [[0.01, 1.5], [0.48, 1.5], [0.52, 1.58], [0.535, 1.75], [0.515, 1.98], [0.475, 2.25], [0.44, 2.48], [0.39, 2.66], [0.3, 2.8], [0.19, 2.89], [0.12, 2.92], [0.01, 2.92]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const shirtGeo = new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(40), 56);
  const shirt = inked(shirtGeo, toon(P.shirt), 0.02); shirt.scale.set(1, 1, 0.72); body.add(shirt);
  // hem band + crew neck rib
  const hem = inked(new THREE.TorusGeometry(0.485, 0.025, 8, 48), toon(P.shirtRib), 0.01); hem.rotation.x = Math.PI / 2; hem.scale.set(1, 0.72, 1); hem.position.y = 1.53; body.add(hem);
  if (outfit === 'tee') {
  const collar = inked(new THREE.TorusGeometry(0.14, 0.028, 10, 32), toon(P.shirtRib), 0.01);
  collar.rotation.x = Math.PI / 2 - 0.2; collar.position.set(0, 2.9, 0.02); body.add(collar);
  // clover print on the chest: green heart leaves with a white print outline
  const ccv = document.createElement('canvas'); ccv.width = ccv.height = 256; const cg = ccv.getContext('2d');
  const heart = (ang) => { cg.save(); cg.translate(128, 118); cg.rotate(ang); cg.beginPath();
    cg.moveTo(0, 0); cg.bezierCurveTo(-58, -20, -50, -86, -8, -70); cg.quadraticCurveTo(0, -66, 0, -58);
    cg.quadraticCurveTo(0, -66, 8, -70); cg.bezierCurveTo(50, -86, 58, -20, 0, 0); cg.closePath(); cg.fill(); cg.stroke(); cg.restore(); };
  cg.lineJoin = 'round'; cg.lineCap = 'round';
  cg.strokeStyle = '#f4f4ee'; cg.lineWidth = 20; cg.beginPath(); cg.moveTo(128, 120); cg.quadraticCurveTo(140, 190, 160, 228); cg.stroke();
  cg.strokeStyle = '#47b552'; cg.lineWidth = 8; cg.stroke();
  cg.strokeStyle = '#f4f4ee'; cg.lineWidth = 10; cg.fillStyle = '#47b552';
  [0, 1, 2, 3].forEach(i => heart(i * Math.PI / 2 + Math.PI / 4));
  cg.fillStyle = '#2f8a3a'; [0, 1, 2, 3].forEach(i => { cg.save(); cg.translate(128, 118); cg.rotate(i * Math.PI / 2 + Math.PI / 4); cg.fillRect(-2, -52, 4, 40); cg.restore(); });
  const ctex = new THREE.CanvasTexture(ccv); ctex.colorSpace = THREE.SRGBColorSpace;
  const clover = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), toon(0xffffff, { map: ctex, transparent: true, alphaTest: 0.05 }));
  clover.position.set(0, 2.36, 0.352); clover.rotation.x = -0.13; body.add(clover);
  } else {
    // POLO: collar stand, two collar wings, button placket, banded sleeves (added with the arms)
    const stand = inked(new THREE.TorusGeometry(0.15, 0.04, 10, 32), toon(P.polo), 0.012);
    stand.rotation.x = Math.PI / 2 - 0.25; stand.position.set(0, 2.93, 0.0); stand.scale.set(1, 1, 1.4); body.add(stand);
    for (const sg of [-1, 1]) {
      const wing = new THREE.Shape(); wing.moveTo(0, 0); wing.lineTo(sg * 0.2, -0.02); wing.quadraticCurveTo(sg * 0.17, -0.13, sg * 0.05, -0.2); wing.lineTo(0, 0);
      const wg = new THREE.ExtrudeGeometry(wing, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 });
      const w = inked(wg, toon(P.polo), 0.012); w.position.set(sg * 0.03, 2.93, 0.2); w.rotation.set(-0.62, sg * 0.32, 0); body.add(w);
    }
    const plk = inked(new THREE.BoxGeometry(0.075, 0.32, 0.016), toon(P.polo), 0.01); plk.position.set(0, 2.66, 0.285); plk.rotation.x = -0.32; body.add(plk);
    for (const y of [2.74, 2.6]) { const bt = inked(new THREE.CylinderGeometry(0.014, 0.014, 0.01, 12), toon(0xe8eef8), 0.004); bt.rotation.x = Math.PI / 2 - 0.32; bt.position.set(0, y, 0.302 + (2.74 - y) * 0.3); body.add(bt); }
  }
  // jeans
  const hips = inked(new THREE.CapsuleGeometry(0.4, 0.1, 8, 24), toon(P.jeans), 0.02); hips.scale.set(1.08, 1, 0.72); hips.position.y = 1.52; body.add(hips);
  const legs = [-1, 1].map(sg => {
    const hip = new THREE.Group(); hip.position.set(sg * 0.21, 1.5, 0); body.add(hip);
    const thigh = inked(new THREE.CapsuleGeometry(0.195, 0.46, 8, 20), toon(P.jeans), 0.02); thigh.position.y = -0.36; hip.add(thigh);
    const knee = new THREE.Group(); knee.position.y = -0.72; hip.add(knee);
    const shin = inked(new THREE.CapsuleGeometry(0.18, 0.5, 8, 20), toon(P.jeans), 0.02); shin.position.y = -0.34; knee.add(shin);
    const cuffJ = inked(new THREE.CylinderGeometry(0.19, 0.195, 0.06, 20), toon(0x46629a), 0.012); cuffJ.position.y = -0.62; knee.add(cuffJ);
    const shoe = new THREE.Group(); shoe.position.set(0, -0.72, 0.06); knee.add(shoe);
    const upper = blob(1, P.shoe, 0.18, 0.12, 0.27, 0.016); upper.position.y = 0.02; shoe.add(upper);
    const sole = inked(new THREE.CylinderGeometry(1, 1, 1, 24), toon(0xc9c9cf), 0.014); sole.scale.set(0.185, 0.05, 0.28); sole.position.y = -0.06; shoe.add(sole);
    return { hip, knee };
  });
  // arms: short tee sleeve, then slim smooth skin arms (no visible joints), soft hands
  const arms = [-1, 1].map(sg => {
    const sh = new THREE.Group(); sh.position.set(sg * 0.39, 2.6, 0); body.add(sh);
    const cap = blob(0.155, P.shirt, 1, 1, 0.92, 0.018); sh.add(cap);
    const sleeve = inked(new THREE.CylinderGeometry(0.15, 0.18, 0.28, 24, 1, true), toon(P.shirt, { side: THREE.DoubleSide }), 0.018);
    sleeve.position.y = -0.17; sh.add(sleeve);
    if (outfit === 'delivery') { const cuffB = inked(new THREE.TorusGeometry(0.178, 0.022, 8, 28), toon(P.poloDk), 0.008); cuffB.rotation.x = Math.PI / 2; cuffB.position.y = -0.305; sh.add(cuffB); }
    const up = inked(new THREE.CapsuleGeometry(0.098, 0.42, 8, 18), toon(P.skin), 0.014); up.position.y = -0.27; sh.add(up);
    const el = new THREE.Group(); el.position.y = -0.5; sh.add(el);
    const elb = new THREE.Mesh(new THREE.SphereGeometry(0.096, 16, 12), toon(P.skin)); el.add(elb);
    const fo = inked(new THREE.CapsuleGeometry(0.092, 0.36, 8, 18), toon(P.skin), 0.014); fo.position.y = -0.22; el.add(fo);
    const wrist = new THREE.Group(); wrist.position.y = -0.46; el.add(wrist);
    const hand = makeHand(P, sg, prop === 'box' ? 0.42 : (sg > 0 ? 0.85 : 0.25)); hand.scale.setScalar(1.05); wrist.add(hand);
    return { sh, el, wrist, hand };
  });
  // props
  let sandwich = null, box = null;
  if (prop === 'sandwich') {
    sandwich = makeSandwich(); sandwich.scale.setScalar(1.45);
    sandwich.position.set(0.0, -0.22, 0.17); sandwich.rotation.set(1.25, 0, 0.15);
    arms[1].wrist.add(sandwich);
  } else if (prop === 'box') {
    box = makeBox(P); box.userData.size = [1.0, 0.5, 0.5]; box.position.set(0.04, 2.12, 0.68); box.rotation.y = -0.04; body.add(box);
  }
  // cap over the short hair (only the sides/back of the hair show under it)
  if (outfit === 'delivery') {
    head.add(makeCap(P));
    hair.children.forEach(c => { const { x, y } = c.position; if (y > 0.4 || Math.abs(x) > 0.4) c.visible = false; });
  }
  head.position.y = 3.6;   // chin sits on the neck
  // spine: torso pivots at the belt (y 1.5), neck pivots at the collar (y 3.08)
  const torso = new THREE.Group(); torso.position.y = 1.5; body.add(torso);
  const keepLow = new Set([hips, ...legs.map(l => l.hip)]);
  [...body.children].forEach(c => { if (c === torso || keepLow.has(c)) return; body.remove(c); c.position.y -= 1.5; torso.add(c); });
  const neckPiv = new THREE.Group(); neckPiv.position.y = 3.08 - 1.5; torso.add(neckPiv);
  root.remove(head); head.position.y = 3.6 - 3.08; neckPiv.add(head);
  // no hard cast shadows on the face (reference faces are clean, only soft toon bands)
  head.traverse(m => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; } });
  root.scale.setScalar(opts.scale ?? 0.55);   // ≈2.35 world units tall: fits the sets
  root.userData = { torso, neck: neckPiv, head, eyes, brows, mouths, body, arms, legs, sandwich, box, hair, browBase: outfit === 'delivery' ? -0.04 : 0 };
  brows.forEach(b => b.position.y = root.userData.browBase);
  return root;
}

// ---- face + pose controls ----
// lid: 0 = wide open, 0.5 = signature heavy lid (line at the centre), 1 = shut
// gx: pupils sideways (-1 … 1), gy: small vertical nudge, low: lower lid (content squint)
export function setFace(h, { lid = 0.5, low = 0, gx = 0, gy = 0, brow = 0, browTilt = 0, mouth = 'smirk' } = {}) {
  const { eyes, brows, mouths } = h.userData;
  eyes.forEach(e => { Object.assign(e.userData.st, { lid, low, gx, gy }); e.userData.repaint(); });
  brows.forEach((b, i) => { b.position.y = (h.userData.browBase || 0) + brow * 0.05; b.rotation.z = (i ? -1 : 1) * browTilt; });
  Object.entries(mouths).forEach(([k, m]) => m.visible = k === mouth);
}
export function pose(h, p) {
  const { arms, legs, body, head } = h.userData;
  if (p.head) head.rotation.set(...p.head);
  if (p.body) body.rotation.set(...p.body);
  if (p.torso) h.userData.torso.rotation.set(...p.torso); else if (p.body) h.userData.torso.rotation.set(0, 0, 0);
  if (p.neck) h.userData.neck.rotation.set(...p.neck); else if (p.body) h.userData.neck.rotation.set(0, 0, 0);
  if (p.pelvis) body.position.set(...p.pelvis); else if (p.body) body.position.set(0, 0, 0);
  ['L', 'R'].forEach((n, i) => {
    const A = p['arm' + n]; if (A) { arms[i].sh.rotation.set(...A[0]); arms[i].el.rotation.set(...A[1]); if (A[2]) arms[i].wrist.rotation.set(...A[2]); }
    const Lg = p['leg' + n]; if (Lg) { legs[i].hip.rotation.set(...Lg[0]); legs[i].knee.rotation.set(...Lg[1]); }
  });
  if (p.box && h.userData.box) { const b = h.userData.box; b.position.set(0.04 + (p.box[3] || 0), p.box[0], p.box[1]); b.rotation.set(p.box[2] || 0, -0.04, p.box[4] || 0); }
  else if (p.body && h.userData.box) { const b = h.userData.box; b.position.set(0.04, 0.62, 0.68); b.rotation.set(0, -0.04, 0); }
  if (h.userData.box && !p.free) holdBox(h);
}
