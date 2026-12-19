// "Calm Guy" rig — 3D toon character built from primitives, matched to reference close-ups.
// Eyes = bulging 3D domes with a live-painted eye graphic (lid, lid band, lid line, pupil),
// so the flat cartoon read of the reference is exact while the eye still has real volume.
import * as THREE from 'three';
import { toon, flat, inked, tube, stroke, blob, capsule, INK, outlineMat } from './toon.js';

export const PAL = {
  skin: 0xf6d6ac, blush: 0xf2988c, hair: 0x1d1c2b, hairHi: '#4d5078', hairMid: '#33354f',
  hoodie: 0x7f8595, hoodieDk: 0x646a7a, tee: 0xebeae4, clover: 0x3e9e45, jeans: 0x4f6ea8,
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

function paintEye(ctx, st, P) {
  const S = TEX, c = S / 2, r = S * 0.462;              // r = drawn eye radius in px (outline outer edge = dome silhouette)
  const { lid, low, gx, gy, tilt, side } = st;
  ctx.clearRect(0, 0, S, S);
  // lid line position: -1 top … +1 bottom (normalized to r)
  const lidY = lid <= 0.5 ? THREE.MathUtils.lerp(-1.05, 0.1, lid / 0.5) : THREE.MathUtils.lerp(0.1, 0.5, (lid - 0.5) / 0.5);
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

// ---------------- HAND (palm + 4 curled fingers + thumb) ----------------
function makeHand(P, side, curl = 1) {
  const hand = new THREE.Group();
  const palm = blob(0.062, P.skin, 1.05, 1.15, 0.7, 0.014); palm.position.y = -0.02; hand.add(palm);
  const fingers = new THREE.Group(); fingers.position.set(0, -0.075, 0.0); hand.add(fingers);
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Group(); f.position.set((i - 1.5) * 0.03, 0, 0.0); fingers.add(f);
    const k1 = capsule(0.017, 0.035 - Math.abs(i - 1.5) * 0.004, P.skin, 0.011); k1.position.y = -0.025; f.add(k1);
    const j = new THREE.Group(); j.position.y = -0.05; f.add(j);
    const k2 = capsule(0.016, 0.022, P.skin, 0.011); k2.position.y = -0.02; j.add(k2);
    f.rotation.x = 0.9 * curl; j.rotation.x = 1.2 * curl;
  }
  const th = new THREE.Group(); th.position.set(side * 0.05, -0.03, 0.03); hand.add(th);
  const t1 = capsule(0.019, 0.04, P.skin, 0.011); t1.position.y = -0.03; th.add(t1);
  th.rotation.set(0.5 * curl, 0, side * 0.9);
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

export function makeHero(opts = {}) {
  const root = new THREE.Group();
  const P = { ...PAL, ...(opts.palette || {}) };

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

  // ---------- HAIR: big charcoal-purple mass, jagged spikes, triangle fringe ----------
  const hair = new THREE.Group(); head.add(hair);
  const hairMat = toon(0xffffff, { map: hairTexture(P) });
  // shell 1 (front/top): unrotated cap whose rim hugs the skull at the hairline (y≈0.40)
  const shell = (theta, rotX, sc) => {
    const g = new THREE.SphereGeometry(1, 48, 28, 0, Math.PI * 2, 0, theta);
    const m = new THREE.Mesh(g, hairMat); m.scale.set(HR.x * sc, HR.y * sc, HR.z * sc); m.rotation.x = rotX;
    const o = new THREE.Mesh(g, outlineMat(0.02)); o.scale.copy(m.scale); o.rotation.copy(m.rotation);
    hair.add(m, o); return m;
  };
  shell(Math.PI * 0.23, 0, 1.06);
  // shell 2 (back): cap tipped backwards, covers crown + back of head down to the nape
  shell(Math.PI * 0.47, -1.15, 1.07);
  // crown volume, kept low so the silhouette is spikes, not a beanie
  const vol = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), hairMat); vol.scale.set(0.47, 0.3, 0.44); vol.position.set(0.02, 0.5, -0.08);
  const volO = new THREE.Mesh(vol.geometry, outlineMat(0.02)); volO.scale.copy(vol.scale); volO.position.copy(vol.position);
  hair.add(vol, volO);
  // blade = flattened cone (triangular hair clump)
  const blade = (len, r, flatZ, pos, rot) => {
    const geo = new THREE.ConeGeometry(r, len, 16, 1); geo.translate(0, len / 2, 0); geo.scale(1, 1, flatZ);
    const s = inked(geo, hairMat, 0.016); s.position.set(...pos); s.rotation.set(...rot, 'YXZ'); hair.add(s); return s;
  };
  // top clumps: big wide flame-like clumps radiating up/back, swept slightly to one side
  [[-0.4, 0.26, 0.42, 1.05], [-0.3, 0.4, 0.55, 0.7], [-0.16, 0.5, 0.62, 0.38], [0.0, 0.54, 0.66, 0.08],
   [0.15, 0.52, 0.62, -0.22], [0.29, 0.44, 0.56, -0.55], [0.4, 0.3, 0.46, -0.9], [0.47, 0.12, 0.34, -1.3], [-0.47, 0.12, 0.32, 1.35],
   [-0.08, 0.44, 0.5, 0.2], [0.22, 0.4, 0.5, -0.38]]
    .forEach(([x, y, L, rz], i) => blade(L, 0.22, 0.7, [x, y - 0.02, -0.05 - (i % 2) * 0.07], [-0.4 - (i % 3) * 0.12, 0, rz - 0.1]));
  // front risers: clumps rising from the hairline, leaning back (gives the tall front mass)
  [[-0.27, 0.42, 0.44, 0.5], [-0.1, 0.46, 0.5, 0.18], [0.07, 0.47, 0.52, -0.1], [0.23, 0.44, 0.46, -0.38], [0.36, 0.36, 0.38, -0.7]]
    .forEach(([x, y, L, rz]) => blade(L, 0.2, 0.55, [x, y, surfZ(x, y) * 1.06 + 0.01], [-0.42, 0, rz]));
  // temple clumps framing the face down to eye-top level
  for (const sgn of [-1, 1]) blade(0.26, 0.11, 0.5, [sgn * 0.43, 0.3, 0.12], [Math.PI - 0.1, 0, sgn * 0.12]);
  // back clumps pointing down/back
  [[-0.28, 0.12], [0, 0.18], [0.28, 0.12], [-0.18, -0.08], [0.18, -0.08], [0, -0.02]].forEach(([x, y], i) =>
    blade(0.3, 0.14, 0.55, [x, y, -0.3], [-2.0 - (i % 2) * 0.25, 0, x * 1.4]));
  // FRINGE: big sharp triangles pointing straight down onto the forehead (zigzag hairline)
  [[-0.32, 0.43, 0.13, 0.4], [-0.18, 0.46, 0.15, 0.1], [-0.04, 0.47, 0.12, -0.08], [0.1, 0.47, 0.16, -0.15], [0.24, 0.44, 0.12, -0.35], [0.35, 0.39, 0.11, -0.6]]
    .forEach(([x, y, L, rz]) => {
      const z0 = surfZ(x, y) + 0.05, z1 = surfZ(x, y - L) + 0.014;
      const tilt = Math.atan2(z1 - z0, L);                       // lean so the tip hugs the forehead
      blade(L, 0.1, 0.3, [x, y, z0], [Math.PI - tilt, 0, rz]);
    });
  // side tufts over the ears
  for (const s of [-1, 1]) {
    blade(0.22, 0.08, 0.45, [s * 0.47, 0.22, 0.02], [Math.PI - 0.15, 0, s * 0.3]);
    blade(0.18, 0.07, 0.45, [s * 0.46, 0.1, -0.12], [Math.PI - 0.1, 0, s * 0.15]);
  }

  // ---------- BODY (≈4 heads tall: head 1 · torso 1.5 · legs 1.5, measured from reference full-body frames) ----------
  // all body numbers are in head units (skull height ≈ 1.06); root is scaled at the end
  const body = new THREE.Group(); root.add(body);
  // neck: slim, clearly visible between chin and tee collar
  const neck = inked(new THREE.CylinderGeometry(0.1, 0.115, 0.42, 24), toon(P.skin), 0.014); neck.position.y = 3.08; body.add(neck);
  // tee: core torso + crew neckline
  const tee = inked(new THREE.CapsuleGeometry(0.4, 0.68, 10, 28), toon(P.tee), 0.016);
  tee.scale.set(1, 1, 0.72); tee.position.y = 2.3; body.add(tee);
  const collar = inked(new THREE.TorusGeometry(0.135, 0.025, 10, 32), toon(0xe4e0d6), 0.01);
  collar.rotation.x = Math.PI / 2 - 0.18; collar.position.set(0, 2.9, 0.03); body.add(collar);
  const ccv = document.createElement('canvas'); ccv.width = ccv.height = 256; const cg = ccv.getContext('2d');
  cg.lineJoin = 'round'; cg.lineWidth = 9; cg.strokeStyle = '#1f5e2a'; cg.fillStyle = '#3f9f47';
  const heart = (ang) => { cg.save(); cg.translate(128, 118); cg.rotate(ang); cg.beginPath();
    cg.moveTo(0, 0); cg.bezierCurveTo(-58, -20, -50, -86, -8, -70); cg.quadraticCurveTo(0, -66, 0, -58);
    cg.quadraticCurveTo(0, -66, 8, -70); cg.bezierCurveTo(50, -86, 58, -20, 0, 0); cg.closePath(); cg.fill(); cg.stroke(); cg.restore(); };
  cg.beginPath(); cg.moveTo(128, 120); cg.quadraticCurveTo(140, 190, 160, 228); cg.lineWidth = 14; cg.stroke(); cg.lineWidth = 7; cg.strokeStyle = '#3f9f47'; cg.stroke();
  cg.lineWidth = 9; cg.strokeStyle = '#1f5e2a'; [0, 1, 2, 3].forEach(i => heart(i * Math.PI / 2 + Math.PI / 4));
  const ctex = new THREE.CanvasTexture(ccv); ctex.colorSpace = THREE.SRGBColorSpace;
  const clover = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), toon(0xffffff, { map: ctex, transparent: true, alphaTest: 0.05 }));
  clover.position.set(0, 2.42, 0.292); body.add(clover);
  // hoodie: puffy open shell (lathe with a gap at the front), darker lining inside
  const prof = [[0.01, 1.45], [0.5, 1.45], [0.56, 1.54], [0.55, 1.8], [0.58, 2.2], [0.6, 2.45], [0.55, 2.66], [0.44, 2.82], [0.3, 2.9], [0.2, 2.92]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const gap = 0.95;
  const shellGeo = new THREE.LatheGeometry(prof, 48, gap / 2, Math.PI * 2 - gap);
  const shellM = new THREE.Mesh(shellGeo, toon(P.hoodie)); shellM.castShadow = true;
  const lining = new THREE.Mesh(shellGeo, toon(P.hoodieDk, { side: THREE.BackSide }));
  const shellO = new THREE.Mesh(shellGeo, outlineMat(0.024));
  const hoodie = new THREE.Group(); hoodie.add(shellM, lining, shellO); hoodie.scale.set(1, 1, 0.74); body.add(hoodie);
  // open zip fronts: soft rolled edge + darker zipper line
  for (const sgn of [-1, 1]) {
    const x = Math.sin(gap / 2) * 0.57 * sgn, z = Math.cos(gap / 2) * 0.57 * 0.74;
    const band = inked(new THREE.CapsuleGeometry(0.045, 1.1, 8, 16), toon(P.hoodie), 0.012);
    band.scale.set(1.3, 1, 0.6); band.position.set(x * 0.98, 2.1, z - 0.02); band.rotation.z = -sgn * 0.03; body.add(band);
    const zip = tube([[x * 0.93, 1.5, z + 0.005], [x * 0.93, 2.62, z - 0.03]], 0.008, 0x4d5260); body.add(zip);
  }
  // big hood collar around the back of the neck and over the shoulders
  const hood = inked(new THREE.TorusGeometry(0.3, 0.165, 18, 44, Math.PI * 1.5), toon(P.hoodie), 0.022);
  hood.rotation.set(Math.PI / 2 + 0.12, 0, Math.PI * 0.25 + Math.PI / 2); hood.position.set(0, 2.9, -0.04); hood.scale.set(1.05, 0.8, 1); body.add(hood);
  const hoodBack = blob(0.34, P.hoodie, 1.15, 0.85, 0.5, 0.022); hoodBack.position.set(0, 2.8, -0.4); body.add(hoodBack);
  // jeans
  const hips = inked(new THREE.CapsuleGeometry(0.4, 0.12, 8, 24), toon(P.jeans), 0.02); hips.scale.set(1.05, 1, 0.72); hips.position.y = 1.6; body.add(hips);
  const legs = [-1, 1].map(sg => {
    const hip = new THREE.Group(); hip.position.set(sg * 0.21, 1.52, 0); body.add(hip);
    const thigh = inked(new THREE.CapsuleGeometry(0.2, 0.46, 8, 20), toon(P.jeans), 0.02); thigh.position.y = -0.36; hip.add(thigh);
    const knee = new THREE.Group(); knee.position.y = -0.72; hip.add(knee);
    const shin = inked(new THREE.CapsuleGeometry(0.185, 0.5, 8, 20), toon(P.jeans), 0.02); shin.position.y = -0.34; knee.add(shin);
    const hem = inked(new THREE.CylinderGeometry(0.19, 0.195, 0.06, 20), toon(0x46629a), 0.012); hem.position.y = -0.62; knee.add(hem);
    // chunky white sneaker: upper + grey sole
    const shoe = new THREE.Group(); shoe.position.set(0, -0.72, 0.06); knee.add(shoe);
    const upper = blob(1, P.shoe, 0.18, 0.12, 0.27, 0.016); upper.position.y = 0.02; shoe.add(upper);
    const sole = inked(new THREE.CylinderGeometry(1, 1, 1, 24), toon(0xc9c9cf), 0.014); sole.scale.set(0.185, 0.05, 0.28); sole.position.y = -0.06; shoe.add(sole);
    return { hip, knee };
  });
  // arms: bulky sleeves, long enough that relaxed hands reach the upper thigh
  const arms = [-1, 1].map(sg => {
    const sh = new THREE.Group(); sh.position.set(sg * 0.56, 2.6, 0); body.add(sh);
    const puff = blob(0.22, P.hoodie, 1, 1, 0.9, 0.02); sh.add(puff);
    const up = inked(new THREE.CapsuleGeometry(0.175, 0.34, 8, 18), toon(P.hoodie), 0.02); up.position.y = -0.24; sh.add(up);
    const el = new THREE.Group(); el.position.y = -0.5; sh.add(el);
    const fo = inked(new THREE.CapsuleGeometry(0.16, 0.3, 8, 18), toon(P.hoodie), 0.02); fo.position.y = -0.2; el.add(fo);
    const cuff = inked(new THREE.CylinderGeometry(0.13, 0.14, 0.08, 18), toon(P.hoodieDk), 0.014); cuff.position.y = -0.43; el.add(cuff);
    const wrist = new THREE.Group(); wrist.position.y = -0.46; el.add(wrist);
    const hand = makeHand(P, sg, sg > 0 ? 1.15 : 0.55); hand.scale.setScalar(1.55); wrist.add(hand);
    return { sh, el, wrist, hand };
  });
  // sandwich in the right hand (replaces the reference's coffee mug)
  const sandwich = makeSandwich(); sandwich.scale.setScalar(1.45);
  sandwich.position.set(0.0, -0.17, 0.16); sandwich.rotation.set(1.25, 0, 0.15);
  arms[1].wrist.add(sandwich);
  head.position.y = 3.6;   // chin sits on the neck
  // no hard cast shadows on the face (reference faces are clean, only soft toon bands)
  head.traverse(m => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; } });
  root.scale.setScalar(opts.scale ?? 0.55);   // ≈2.35 world units tall: fits the sets
  root.userData = { head, eyes, brows, mouths, body, arms, legs, sandwich, hair };
  return root;
}

// ---- face + pose controls ----
// lid: 0 = wide open, 0.5 = signature heavy lid (line just below centre), 1 = shut
// gx: pupils sideways (-1 … 1), gy: small vertical nudge, low: lower lid (content squint)
export function setFace(h, { lid = 0.5, low = 0, gx = 0, gy = 0, brow = 0, browTilt = 0, mouth = 'smirk' } = {}) {
  const { eyes, brows, mouths } = h.userData;
  eyes.forEach(e => { Object.assign(e.userData.st, { lid, low, gx, gy }); e.userData.repaint(); });
  brows.forEach((b, i) => { b.position.y = brow * 0.05; b.rotation.z = (i ? -1 : 1) * browTilt; });
  Object.entries(mouths).forEach(([k, m]) => m.visible = k === mouth);
}
export function pose(h, p) {
  const { arms, legs, body, head } = h.userData;
  if (p.head) head.rotation.set(...p.head);
  if (p.body) body.rotation.set(...p.body);
  ['L', 'R'].forEach((n, i) => {
    const A = p['arm' + n]; if (A) { arms[i].sh.rotation.set(...A[0]); arms[i].el.rotation.set(...A[1]); if (A[2]) arms[i].wrist.rotation.set(...A[2]); }
    const Lg = p['leg' + n]; if (Lg) { legs[i].hip.rotation.set(...Lg[0]); legs[i].knee.rotation.set(...Lg[1]); }
  });
}
