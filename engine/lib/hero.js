// "Calm Guy" rig — 3D toon character built from primitives, matched to reference close-ups.
import * as THREE from 'three';
import { toon, flat, inked, tube, stroke, blob, capsule, INK, outlineMat } from './toon.js';

export const PAL = {
  skin: 0xf3c9a0, skinLid: 0xf1bf98, blush: 0xf08f8a, hair: 0x23212f, hairHi: 0x3a3f63,
  hoodie: 0x8d8a96, hoodieDk: 0x6f6c79, tee: 0xf4f1ea, clover: 0x3e9e45, jeans: 0x4f6ea8,
  shoe: 0xf2f2f2, mug: 0xefe3c8, coffee: 0x4a2a1a, eyeW: 0xfbfaf4,
};

// head ellipsoid radii
const HR = { x: 0.5, y: 0.53, z: 0.47 };
const surfZ = (x, y, push = 0) => HR.z * Math.sqrt(Math.max(0, 1 - (x / HR.x) ** 2 - (y / HR.y) ** 2)) + push;

function makeEye(side, o) {
  const R = 0.2;
  const g = new THREE.Group();
  // eyeball (white, toon) + thick ink rim
  g.add(inked(new THREE.SphereGeometry(R, 40, 28), toon(PAL.eyeW), 0.013));
  // gaze pivot -> pupil + highlight (tiny pupil, like the reference)
  const gaze = new THREE.Group(); g.add(gaze);
  // pupil = spherical-cap decal hugging the eyeball (never pokes through the lid)
  const capGeo = (r, th) => { const gg = new THREE.SphereGeometry(r, 24, 8, 0, Math.PI * 2, 0, th); gg.rotateX(Math.PI / 2); return gg; };
  const pup = new THREE.Mesh(capGeo(R * 1.004, 0.2), flat(0x0c0a10)); pup.scale.set(1, 1.12, 1); gaze.add(pup);
  const hi = new THREE.Mesh(capGeo(R * 1.008, 0.055), flat(0xffffff)); hi.rotation.set(-0.075, 0.07, 0); gaze.add(hi);
  // heavy upper lid: skin cap over the top, rotates down over the eye
  const lidPivot = new THREE.Group(); g.add(lidPivot);
  const lidGeo = new THREE.SphereGeometry(R * 1.035, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);
  const lid = new THREE.Mesh(lidGeo, toon(PAL.skinLid)); lidPivot.add(lid);
  // lid edge: thick ink line (the dominant shape of the reference eye)
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R * 1.035, 0.017, 10, 64, Math.PI * 1.15), flat(INK));
  rim.rotation.x = Math.PI / 2; rim.rotation.z = -Math.PI * 0.075; lidPivot.add(rim);
  // faint pink inner-lid line just under the ink lid line
  const pink = new THREE.Mesh(new THREE.TorusGeometry(R * 1.03, 0.006, 6, 64, Math.PI * 0.9), flat(0xe58a86));
  pink.rotation.x = Math.PI / 2 + 0.11; pink.rotation.z = Math.PI * 0.05; lidPivot.add(pink);
  // lower lid (for squints / closed-happy)
  const lowPivot = new THREE.Group(); g.add(lowPivot);
  const low = new THREE.Mesh(new THREE.SphereGeometry(R * 1.03, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), toon(PAL.skin));
  lowPivot.add(low);
  const lowRim = new THREE.Mesh(new THREE.TorusGeometry(R * 1.03, 0.012, 8, 64, Math.PI * 1.1), flat(INK));
  lowRim.rotation.x = Math.PI / 2; lowRim.rotation.z = -Math.PI * 0.05; lowPivot.add(lowRim);

  // continuous front-facing ink circle (the eye outline stays closed over the lid, as in the reference)
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R * 1.045, 0.011, 8, 64), flat(INK)); ring.position.z = R * 0.08; g.add(ring);
  g.scale.set(1, 1.08, 0.78);           // slightly tall oval, flattened into the face
  g.userData = { gaze, lidPivot, lowPivot, side };
  return g;
}

export function makeHero(opts = {}) {
  const root = new THREE.Group();
  const P = { ...PAL, ...(opts.palette || {}) };

  // ---------- HEAD ----------
  const head = new THREE.Group(); head.position.y = 1.62; root.add(head);
  const skull = inked(new THREE.SphereGeometry(1, 48, 32), toon(P.skin), 0.015);
  skull.scale.set(HR.x, HR.y, HR.z); head.add(skull);
  // jaw/cheek fullness (egg shape, wider low)
  const jaw = inked(new THREE.SphereGeometry(1, 40, 24), toon(P.skin), 0.015);
  jaw.scale.set(0.43, 0.33, 0.4); jaw.position.set(0, -0.17, 0.0); head.add(jaw);
  // ears
  for (const s of [-1, 1]) {
    const ear = blob(0.1, P.skin, 0.55, 1, 0.8, 0.018); ear.position.set(s * 0.49, -0.03, -0.02); head.add(ear);
  }
  // eyes — big, touching, protruding past the face
  const eyes = [-1, 1].map(s => {
    const e = makeEye(s); e.position.set(s * 0.185, 0.03, surfZ(s * 0.185, 0.03) - 0.06);
    e.rotation.y = s * 0.12; head.add(e); return e;
  });
  // brows — thin tapered arcs, high above the eyes
  const brows = [-1, 1].map(s => {
    const x0 = s * 0.07, x1 = s * 0.27, y = 0.27;
    const b = stroke([[x0, y - 0.005, surfZ(x0, y) + 0.01], [s * 0.17, y + 0.03, surfZ(s * 0.17, y + 0.03) + 0.012], [x1, y + 0.005, surfZ(x1, y) + 0.008]], 0.017);
    const piv = new THREE.Group(); piv.add(b); head.add(piv); return piv;
  });
  // nose: tiny curved tick
  const ny = -0.14;
  head.add(tube([[-0.02, ny + 0.02, surfZ(0, ny) + 0.03], [0.0, ny - 0.005, surfZ(0, ny) + 0.045], [0.025, ny + 0.01, surfZ(0, ny) + 0.03]], 0.006, 0xb07a5a));
  // mouth: lopsided smirk with a corner tick
  const mouth = new THREE.Group(); head.add(mouth);
  const my = -0.29;
  const mz = (x, y) => surfZ(x, y) + 0.06;
  mouth.add(tube([[-0.045, my + 0.008, mz(-0.045, my)], [0.0, my - 0.01, mz(0, my)], [0.045, my - 0.004, mz(0.045, my)], [0.07, my + 0.022, mz(0.07, my) - 0.01]], 0.0085));
  mouth.add(tube([[0.062, my + 0.03, mz(0.062, my) - 0.012], [0.078, my + 0.014, mz(0.078, my) - 0.012]], 0.0065));
  // blush ovals under the outer eye corners
  for (const s of [-1, 1]) {
    const bl = new THREE.Mesh(new THREE.CircleGeometry(0.06, 24), flat(P.blush, { transparent: true, opacity: 0.55, depthWrite: false }));
    const x = s * 0.3, y = -0.16; bl.position.set(x, y, surfZ(x, y) + 0.032); bl.rotation.y = s * 0.55; bl.scale.set(1.2, 0.75, 1); head.add(bl);
  }
  // ---------- HAIR (spiky, black-navy, swept up and back) ----------
  const hair = new THREE.Group(); head.add(hair);
  const hairMat = toon(P.hair);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), hairMat);
  cap.scale.set(HR.x * 1.05, HR.y * 1.06, HR.z * 1.07); cap.rotation.x = -0.62; cap.position.set(0, 0.03, -0.03);
  hair.add(cap, new THREE.Mesh(cap.geometry, outlineMat(0.022)).copy(cap, false));
  const spike = (len, r, pos, rot) => {
    const geo = new THREE.ConeGeometry(r, len, 14, 1); geo.translate(0, len / 2, 0);
    const s = inked(geo, hairMat, 0.018); s.position.set(...pos); s.rotation.set(...rot); hair.add(s);
  };
  // crown spikes (fan from top, leaning back)
  const crown = [[-0.32, 0.30, 0.5, 0.75], [-0.18, 0.42, 0.62, 0.35], [0, 0.46, 0.68, 0], [0.18, 0.42, 0.6, -0.35], [0.32, 0.30, 0.5, -0.75],
                 [-0.1, 0.38, 0.55, 0.15], [0.1, 0.38, 0.56, -0.18], [-0.38, 0.12, 0.42, 1.25], [0.38, 0.12, 0.42, -1.25]];
  crown.forEach(([x, y, L, rz], i) => spike(L * 0.85, 0.15, [x, y - 0.05, -0.02 - (i % 2) * 0.08], [-0.35 - (i % 3) * 0.08, 0, rz]));
  // back spikes
  [[-0.25, 0.15], [0, 0.22], [0.25, 0.15], [-0.15, -0.05], [0.15, -0.05]].forEach(([x, y], i) =>
    spike(0.34, 0.12, [x, y, -0.28], [-1.6 - (i % 2) * 0.2, 0, x * 1.2]));
  // fringe: strands falling over the forehead (pointing down)
  [[-0.24, 0.36, 0.5], [-0.09, 0.4, 0.1], [0.06, 0.4, -0.12], [0.2, 0.37, -0.45], [0.33, 0.28, -0.8]].forEach(([x, y, rz]) =>
    spike(0.2, 0.065, [x, y, surfZ(x, y) - 0.02], [Math.PI - 0.55, 0, rz]));
  // sideburns
  for (const s of [-1, 1]) spike(0.18, 0.07, [s * 0.43, 0.15, 0.08], [Math.PI - 0.1, 0, s * 0.25]);
  // bluish sheen streaks on the hair (reference has navy highlight bands)
  for (const s of [-0.12, 0.08]) {
    const st = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.16, 4, 8), flat(P.hairHi));
    st.position.set(s, 0.47, 0.12); st.rotation.set(0.7, 0, s * 2); hair.add(st);
  }

  // ---------- BODY ----------
  const body = new THREE.Group(); body.position.y = 0.92; root.add(body);
  const neck = capsule(0.08, 0.1, P.skin, 0.016); neck.position.y = 0.42; body.add(neck);
  const torso = capsule(0.3, 0.32, P.hoodie, 0.024); torso.scale.set(1, 1, 0.78); torso.position.y = 0.06; body.add(torso);
  // open hoodie front: white tee panel + clover
  const tee = inked(new THREE.SphereGeometry(1, 32, 20), toon(P.tee), 0.014);
  tee.scale.set(0.16, 0.36, 0.1); tee.position.set(0, 0.06, 0.19); body.add(tee);
  const clover = new THREE.Group(); clover.position.set(0, 0.0, 0.293); body.add(clover);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4;
    const leaf = new THREE.Mesh(new THREE.CircleGeometry(0.03, 16), flat(P.clover));
    leaf.position.set(Math.cos(a) * 0.028, Math.sin(a) * 0.028, 0); clover.add(leaf);
  }
  clover.add(tube([[0, 0, 0.002], [0.01, -0.05, 0.002], [0.02, -0.07, 0.002]], 0.006, P.clover));
  // hoodie zipper edges
  for (const s of [-1, 1]) {
    const edge = capsule(0.035, 0.46, P.hoodieDk, 0.012); edge.position.set(s * 0.15, 0.05, 0.18); edge.rotation.z = s * 0.06; body.add(edge);
  }
  // hood bunched behind neck
  const hood = inked(new THREE.TorusGeometry(0.2, 0.08, 12, 28), toon(P.hoodie), 0.02);
  hood.rotation.x = Math.PI / 2 - 0.3; hood.position.set(0, 0.36, -0.04); body.add(hood);
  // hips + legs
  const hips = capsule(0.25, 0.08, P.jeans, 0.022); hips.scale.set(1.05, 1, 0.8); hips.position.y = -0.3; body.add(hips);
  const legs = [-1, 1].map(s => {
    const hip = new THREE.Group(); hip.position.set(s * 0.13, -0.36, 0); body.add(hip);
    const thigh = capsule(0.105, 0.3, P.jeans, 0.02); thigh.position.y = -0.2; hip.add(thigh);
    const knee = new THREE.Group(); knee.position.y = -0.38; hip.add(knee);
    const shin = capsule(0.095, 0.26, P.jeans, 0.02); shin.position.y = -0.17; knee.add(shin);
    const shoe = inked(new THREE.SphereGeometry(1, 24, 16), toon(P.shoe), 0.018);
    shoe.scale.set(0.11, 0.075, 0.17); shoe.position.set(0, -0.36, 0.05); knee.add(shoe);
    return { hip, knee };
  });
  // arms
  const arms = [-1, 1].map(s => {
    const sh = new THREE.Group(); sh.position.set(s * 0.33, 0.28, 0); body.add(sh);
    const up = capsule(0.085, 0.22, P.hoodie, 0.02); up.position.y = -0.16; sh.add(up);
    const el = new THREE.Group(); el.position.y = -0.3; sh.add(el);
    const fo = capsule(0.08, 0.2, P.hoodie, 0.02); fo.position.y = -0.14; el.add(fo);
    const cuff = capsule(0.075, 0.03, P.hoodieDk, 0.014); cuff.position.y = -0.27; el.add(cuff);
    const hand = blob(0.075, P.skin, 1, 1.05, 0.9, 0.016); hand.position.y = -0.34; el.add(hand);
    return { sh, el, hand };
  });
  // mug (cream, coffee, steam) in right hand
  const mug = new THREE.Group();
  const cup = inked(new THREE.CylinderGeometry(0.1, 0.09, 0.2, 28), toon(P.mug), 0.016); mug.add(cup);
  const cof = new THREE.Mesh(new THREE.CircleGeometry(0.088, 28), toon(P.coffee)); cof.rotation.x = -Math.PI / 2; cof.position.y = 0.085; mug.add(cof);
  const handle = inked(new THREE.TorusGeometry(0.055, 0.018, 8, 20), toon(P.mug), 0.012); handle.position.x = 0.1; mug.add(handle);
  const steam = new THREE.Group(); mug.add(steam);
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.035;
    steam.add(tube([[x, 0.12, 0], [x + 0.02, 0.2, 0], [x - 0.015, 0.28, 0], [x + 0.01, 0.36, 0]], 0.006, 0xffffff));
  }
  steam.children.forEach(c => c.children.forEach(m => { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = 0.7; }));
  mug.position.set(-0.02, -0.38, 0.08); mug.rotation.y = -Math.PI / 2;
  arms[1].el.add(mug);

  root.userData = { head, eyes, brows, mouth, body, arms, legs, mug, steam, hair };
  return root;
}

// ---- face + pose controls ----
// lid: 0 = wide open, 0.5 = the signature half-lid, 1 = shut
export function setFace(h, { lid = 0.5, low = 0, gx = 0, gy = -0.05, brow = 0, browTilt = 0 } = {}) {
  const { eyes, brows } = h.userData;
  eyes.forEach(e => {
    const u = e.userData;
    const la = THREE.MathUtils.lerp(-1.3, 0.9, lid);
    u.lidPivot.rotation.x = la;  // cap pivots forward/down
    u.lowPivot.rotation.x = THREE.MathUtils.lerp(0.9, -0.2, low);
    // signature look: pupil tucked right under the heavy lid line (gy nudges it)
    const pitch = lid > 0.15 ? Math.max(la + 0.2 - gy, 0.05) : -gy;
    u.gaze.rotation.set(Math.min(pitch, 0.9), gx, 0, 'YXZ');
  });
  brows.forEach((b, i) => { b.position.y = brow * 0.05; b.rotation.z = (i ? -1 : 1) * browTilt; });
}
export function pose(h, p) {
  const { arms, legs, body, head } = h.userData;
  const a = (o, k, v) => { if (v !== undefined) o.rotation[k] = v; };
  if (p.head) head.rotation.set(...p.head);
  if (p.body) body.rotation.set(...p.body);
  ['L', 'R'].forEach((n, i) => {
    const A = p['arm' + n]; if (A) { arms[i].sh.rotation.set(...A[0]); arms[i].el.rotation.set(...A[1]); }
    const Lg = p['leg' + n]; if (Lg) { legs[i].hip.rotation.set(...Lg[0]); legs[i].knee.rotation.set(...Lg[1]); }
  });
}
