// Cut-out puppet characters: every body part is a Canvas2D-painted texture on a three.js plane, hung on joint pivots.
// Local space = 720-design px, origin at the feet, y grows DOWN in painters (canvas); the group flips it for three.js.
import * as THREE from 'three';
import { INK, OUT_W, SS, P, ell, ink, lines, glow, rng } from './paint.js';

const ADD = { blending: THREE.AdditiveBlending };
let ORDER = 0; // global render order counter (back-to-front), reset per scene build

// ---------- part factory
function part(w, h, ox, oy, draw, opts = {}) {
  const cv = document.createElement('canvas'); cv.width = Math.ceil(w * SS); cv.height = Math.ceil(h * SS);
  const c = cv.getContext('2d'); c.scale(SS, SS); c.translate(ox, oy); draw(c);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, ...(opts.add ? ADD : {}) });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(w / 2 - ox, -(h / 2 - oy), 0);
  m.userData.redraw = (fn) => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.scale(SS, SS); c.translate(ox, oy); fn(c); tex.needsUpdate = true; };
  return m;
}
function joint(parent, x, y) { const j = new THREE.Object3D(); j.position.set(x, -y, 0); parent.add(j); return j; }
function order(m, o) { m.renderOrder = o; return m; }

// ---------- painters
function paintLeg(c, k) { // pivot at top of shin (inside the robe), sandal at y≈34
  const skin = k.skin, sh = k.skinShade;
  ink(c, P([['M', -5, -4], ['L', 5, -4], ['L', 5.5, 27], ['L', -5.5, 27], ['Z']]), { fill: skin, shade: sh, shadeFn: (x) => x.fillRect(1.5, -6, 6, 40) });
  // strap wraps up the shin
  lines(c, [[[-5.5, 6], [5.5, 2]], [[-5.5, 13], [5.5, 9]], [[-5.5, 20], [5.5, 16]]], k.strap, 2.2);
  lines(c, [[[-5.5, 6], [5.5, 2]], [[-5.5, 13], [5.5, 9]], [[-5.5, 20], [5.5, 16]]], 'rgba(255,240,215,.55)', 0.8);
  // foot + sole (pointing right, 3/4 view)
  ink(c, P([['M', -6, 25], ['C', -6, 31, -3, 33, 2, 33], ['L', 13, 33], ['C', 17, 33, 17, 28, 12, 26], ['C', 8, 25, 5, 24, 4, 22], ['L', -5, 22], ['Z']]), { fill: skin, shade: sh, shadeFn: (x) => x.fillRect(-8, 30, 30, 4) });
  ink(c, P([['M', -8, 32], ['L', 16, 32], ['C', 19, 32, 19, 36.5, 15, 36.5], ['L', -7, 36.5], ['C', -10, 36.5, -10, 32, -8, 32], ['Z']]), { fill: k.sandal });
  lines(c, [[-4, 27], [7, 30]], k.strap, 2.4);
}
function paintArmUpper(c, k, back) { // pivot at shoulder; sleeve hangs to y≈44
  const fill = back ? k.robeShade : k.robe, shade = back ? k.robeDeep : k.robeShade;
  const p = P([['M', -10, -6], ['C', -12, 14, -13, 30, -14, 46], ['L', 12, 46], ['C', 12, 30, 12, 12, 10, -6], ['C', 5, -10, -5, -10, -10, -6], ['Z']]);
  ink(c, p, { fill, shade, shadeFn: (x) => x.fillRect(4, -12, 14, 70), detail: (x) => lines(x, [[[-3, 12], [-5, 40]]], k.fold, 1.1) });
}
function paintArmLower(c, k, back, hand = 'open') { // pivot at elbow; hand at y≈38
  const fill = back ? k.robeShade : k.robe, shade = back ? k.robeDeep : k.robeShade, L = k.sleeve; // sleeve length below elbow
  const skin = back ? k.skinShade : k.skin;
  // forearm skin (visible past the sleeve)
  ink(c, P([['M', -4.5, L - 4], ['L', 4.5, L - 4], ['L', 4, 34], ['L', -4, 34], ['Z']]), { fill: skin });
  paintHand(c, 0, 38, skin, back ? k.skinDeep : k.skinShade, hand);
  if (L > 0) {
    ink(c, P([['M', -12, -6], ['L', 12, -6], ['C', 13, L * 0.5, 14, L, 15, L + 2], ['C', 6, L + 5, -6, L + 5, -15, L + 2], ['C', -14, L, -13, L * 0.5, -12, -6], ['Z']]),
      { fill, shade, shadeFn: (x) => x.fillRect(5, -10, 14, L + 16), detail: (x) => lines(x, [[[-15, L - 3], [0, L + 1], [15, L - 3]]], k.fold, 1) });
  }
}
function paintHand(c, x, y, skin, shade, kind) {
  c.save(); c.translate(x, y);
  if (kind === 'fist') {
    ink(c, ell(0, 1, 7.5, 8), { fill: skin, shade, shadeFn: (q) => q.fillRect(2, -9, 8, 20) });
    lines(c, [[[-6, -1], [3, -1]], [[-6, 3], [3, 3]]], shade, 1);
  } else { // open mitten: palm + thumb + finger lines
    ink(c, P([['M', -7, -4], ['C', -8, 6, -6, 13, 0, 13], ['C', 6, 13, 8, 6, 7, -4], ['C', 4, -7, -4, -7, -7, -4], ['Z']]), { fill: skin, shade, shadeFn: (q) => q.fillRect(2.5, -8, 8, 24) });
    ink(c, P([['M', 5, -2], ['C', 11, -1, 12, 5, 8, 7], ['L', 5, 5], ['Z']]), { fill: skin, line: 2 });
    lines(c, [[[-2.5, 6], [-2.5, 12]], [[1.5, 6], [1.5, 12.5]]], shade, 1);
  }
  c.restore();
}
function paintBody(c, k) { // pivot at neck (top centre); hem at y≈150
  const H = 150;
  // neck skin
  ink(c, P([['M', -7, -8], ['L', 9, -8], ['L', 9, 6], ['L', -7, 6], ['Z']]), { fill: k.skinShade });
  const robe = P([['M', -14, 0], ['C', -24, 2, -29, 8, -30, 18], ['C', -32, 60, -36, 110, -38, H - 2], ['Q', 0, H + 6, 38, H - 2], ['C', 36, 110, 32, 60, 30, 18], ['C', 29, 8, 24, 2, 14, 0], ['Q', 2, 9, -14, 0], ['Z']]);
  ink(c, robe, {
    fill: k.robe, shade: k.robeShade,
    shadeFn: (x) => { x.beginPath(); x.moveTo(14, -5); x.bezierCurveTo(18, 50, 20, 100, 22, H + 10); x.lineTo(60, H + 10); x.lineTo(60, -5); x.fill(); },
    detail: (x) => {
      lines(x, [[[-16, 88], [-19, H - 2]], [[-4, 92], [-5, H + 1]], [[9, 86], [11, H]], [[-22, 30], [-24, 58]]], k.fold, 1.2);
      lines(x, [[[-14, 0], [2, 9, 14, 0]]], k.fold, 1.2);
      if (k.rimLight) lines(x, [[[-28.5, 22], [-32.5, 80], [-35.5, H - 6]]], k.rimLight, 1.4);
    },
  });
  if (k.paintBody) k.paintBody(c, k, H);
}
function paintHead(c, k) { // pivot at the neck joint; head centre at (2,-40)
  const hx = 2, hy = -40, rx = 35, ry = 33;
  if (k.hairBack) k.hairBack(c, hx, hy, k); // only for styles without a separate back layer
  // ear (back side)
  ink(c, ell(hx - 15, hy + 6, 6, 8), { fill: k.skin, detail: (x) => lines(x, [[[hx - 17, hy + 2], [hx - 13, hy + 6, hx - 17, hy + 10]]], k.skinDeep, 1.2) });
  const head = P([['M', hx - rx, hy - 2], ['C', hx - rx, hy - ry - 4, hx + rx, hy - ry - 4, hx + rx, hy - 2], ['C', hx + rx + 1, hy + 18, hx + 22, hy + ry, hx + 2, hy + ry], ['C', hx - 20, hy + ry, hx - rx, hy + 18, hx - rx, hy - 2], ['Z']]);
  ink(c, head, { fill: k.skin, shade: k.skinShade, shadeFn: (x) => x.fillRect(hx - rx - 2, hy + 22, 80, 20) });
  paintFace(c, hx, hy, k);
  if (k.hair) k.hair(c, hx, hy, k);
}
function paintFace(c, hx, hy, k) {
  const e = k.expr || 'smile', ex1 = hx + 5, ex2 = hx + 22, ey = hy + 4, dark = '#2a1408';
  // blush
  c.save(); c.globalAlpha = 0.42; c.fillStyle = '#f08f88'; c.fill(ell(hx - 2, hy + 15, 6.5, 3.6)); c.fill(ell(hx + 27, hy + 15, 5.5, 3.4)); c.restore();
  const eye = (x, open = 1) => { c.fillStyle = dark; c.fill(ell(x, ey, 2.7, 4.6 * open)); };
  const brow = (x, a, dy = -9) => lines(c, [[x - 4.5, ey + dy - a], [x + 4.5, ey + dy + a]], k.browColor || '#4a2a16', 1.8);
  if (e === 'smug') { // chin-up half-lidded smirk
    lines(c, [[[ex1 - 4, ey - 1], [ex1 + 4, ey - 1]], [[ex2 - 4, ey - 1.5], [ex2 + 4, ey - 1.5]]], dark, 2);
    c.fillStyle = dark; c.fill(ell(ex1 + 0.5, ey + 1, 2.4, 2.4)); c.fill(ell(ex2 + 0.5, ey + 0.5, 2.4, 2.4));
    brow(ex1, -1.5, -8); brow(ex2, -2, -8.5);
    lines(c, [[hx + 9, hy + 20], [hx + 17, hy + 22, hx + 24, hy + 17]], dark, 1.8);
  } else if (e === 'worried') {
    eye(ex1, 1.08); eye(ex2, 1.08);
    c.fillStyle = '#fff'; c.fill(ell(ex1 + 0.8, ey - 1.8, 0.9, 1.2)); c.fill(ell(ex2 + 0.8, ey - 1.8, 0.9, 1.2));
    brow(ex1, 2.2); brow(ex2, -2.2);
    ink(c, P([['M', hx + 11, hy + 21], ['Q', hx + 16, hy + 17, hx + 21, hy + 21], ['Q', hx + 16, hy + 25, hx + 11, hy + 21], ['Z']]), { fill: '#7a2f26', line: 1.6 });
  } else if (e === 'calm') {
    lines(c, [[[ex1 - 3.5, ey + 0.5], [ex1, ey - 2.5, ex1 + 3.5, ey + 0.5]], [[ex2 - 3.5, ey], [ex2, ey - 3, ex2 + 3.5, ey]]], dark, 2);
    brow(ex1, 0, -9.5); brow(ex2, 0, -10);
  } else { // smile
    eye(ex1); eye(ex2); brow(ex1, 0); brow(ex2, 0);
    lines(c, [[hx + 10, hy + 19], [hx + 16, hy + 23.5, hx + 23, hy + 18.5]], dark, 1.8);
  }
  lines(c, [[hx + 30.5, hy + 6], [hx + 33, hy + 11, hx + 29.5, hy + 12]], k.skinDeep, 1.4); // nose tick
}

// ---------- character
export const SKINS = {
  peach: { skin: '#f5c9a4', skinShade: '#e2ad88', skinDeep: '#b9835f' },
  light: { skin: '#f2cdac', skinShade: '#ddb08c', skinDeep: '#b98a66' },
  fair: { skin: '#f6d6b8', skinShade: '#e4b994', skinDeep: '#bf9370' },
};
export function makeCharacter(scene, kit, { x = 360, y = 896, flip = false, scale = 1 } = {}) {
  const k = { sleeve: 14, strap: '#7c5a3e', sandal: '#7c604b', fold: kit.robeShade, ...kit };
  const root = new THREE.Group(); root.position.set(x, -y, 0); root.scale.set(flip ? -scale : scale, scale, 1); scene.add(root);
  const base = (ORDER += 40);
  // joint layout (feet at origin)
  const legB = joint(root, -9, -36), legF = joint(root, 9, -36);
  const body = joint(root, 0, -182);
  const neck = joint(root, 1, -182), shB = joint(root, -20, -170), shF = joint(root, 16, -170);
  const elB = joint(shB, -1, 40), elF = joint(shF, -1, 40);
  const add = (j, m, o) => { j.add(order(m, base + o)); return m; };
  if (k.hairBackLayer) add(neck, part(130, 190, 65, 110, (c) => k.hairBackLayer(c, 2, -40, k)), 0);
  add(shB, part(40, 64, 20, 12, (c) => paintArmUpper(c, k, true)), 1);
  add(elB, part(44, 62, 22, 10, (c) => paintArmLower(c, k, true, k.handB)), 2);
  add(legB, part(34, 44, 12, 6, (c) => paintLeg(c, { ...k, skin: k.skinShade, skinShade: k.skinDeep })), 3);
  add(legF, part(34, 44, 12, 6, (c) => paintLeg(c, k)), 4);
  add(body, part(90, 170, 45, 12, (c) => paintBody(c, k)), 5);
  const head = add(neck, part(124, 134, 62, 112, (c) => paintHead(c, k)), 7);
  add(shF, part(40, 64, 20, 12, (c) => paintArmUpper(c, k, false)), 10);
  add(elF, part(44, 62, 22, 10, (c) => paintArmLower(c, k, false, k.handF)), 11);
  const handF = joint(elF, 0, 38), handB = joint(elB, 0, 38);
  if (k.halo) {
    const hj = joint(neck, 4, -94);
    add(hj, part(110, 50, 55, 25, (c) => { glow(c, 0, 0, 40, 'rgba(255,214,90,.55)'); }, { add: true }), 8);
    add(hj, part(80, 30, 40, 15, (c) => {
      ink(c, ell(0, 0, 29, 7.5), { fill: 'rgba(0,0,0,0)', line: 7.5, stroke: '#5c3a08' });
      ink(c, ell(0, 0, 29, 7.5), { fill: 'rgba(0,0,0,0)', line: 5, stroke: '#ffd267', noStroke: false });
      lines(c, [[-22, -4], [0, -8.2, 22, -4]], '#fff3a8', 1.4);
    }), 9);
  }
  if (k.propF) add(handF, k.propF(part), 12);
  if (k.propB) add(handB, k.propB(part), 2.5);
  const J = { root, body, neck, shB, shF, elB, elF, legB, legF, head, handF, handB };
  const rest = { y };
  J.pose = (p = {}) => { // angles in radians (positive = forward / toward facing direction)
    shF.rotation.z = p.shF ?? 0.08; elF.rotation.z = p.elF ?? 0.15; shB.rotation.z = p.shB ?? -0.06; elB.rotation.z = p.elB ?? 0.12;
    neck.rotation.z = p.neck ?? 0; body.rotation.z = p.lean ?? 0;
    root.position.y = -(p.y ?? rest.y); root.position.x = p.x ?? x;
  };
  J.pose({});
  return J;
}
export function resetOrder() { ORDER = 0; }

// ---------- hair styles & outfits (new cast: none reuse a reference outfit)
const strands = (c, pts, color) => lines(c, pts, color, 1.2);
export const HAIR = {
  quiff(c, hx, hy, k) { // slick black side-part with a tall proud quiff
    const p = P([['M', hx - 37, hy + 6], ['C', hx - 42, hy - 30, hx - 18, hy - 50, hx + 8, hy - 48], ['C', hx + 18, hy - 62, hx + 40, hy - 58, hx + 44, hy - 40], ['C', hx + 36, hy - 44, hx + 26, hy - 40, hx + 30, hy - 28],
      ['C', hx + 20, hy - 34, hx + 4, hy - 30, hx - 6, hy - 22], ['C', hx - 14, hy - 14, hx - 18, hy - 4, hx - 20, hy + 6], ['C', hx - 26, hy + 2, hx - 30, hy + 4, hx - 37, hy + 6], ['Z']]);
    ink(c, p, { fill: k.hairC, shade: k.hairD, shadeFn: (x) => x.fillRect(hx - 45, hy - 20, 30, 40), detail: (x) => strands(x, [[[hx - 26, hy - 26], [hx - 6, hy - 42, hx + 20, hy - 46]], [[hx - 30, hy - 12], [hx - 14, hy - 30, hx + 10, hy - 36]], [[hx + 14, hy - 52], [hx + 30, hy - 54, hx + 38, hy - 44]]], k.hairL) });
  },
  ginger(c, hx, hy, k) { // messy ginger curls
    const R = rng(7), pts = [];
    const p = new Path2D(); let first = true;
    for (let a = 0.92 * Math.PI; a <= 2.18 * Math.PI; a += 0.21) {
      const r = 38 + (R() * 6 - 1), px = hx + Math.cos(a) * r, py = hy - 6 + Math.sin(a) * (r - 2);
      if (first) { p.moveTo(px, py); first = false; } else p.quadraticCurveTo(hx + Math.cos(a - 0.1) * (r + 8), hy - 6 + Math.sin(a - 0.1) * (r + 6), px, py);
      pts.push([px, py]);
    }
    p.quadraticCurveTo(hx + 30, hy - 16, hx + 22, hy - 20); p.quadraticCurveTo(hx + 10, hy - 12, hx + 4, hy - 22); p.quadraticCurveTo(hx - 6, hy - 10, hx - 16, hy - 16);
    p.quadraticCurveTo(hx - 20, hy - 2, hx - 22, hy + 8); p.quadraticCurveTo(hx - 32, hy + 4, hx - 37, hy + 10); p.closePath();
    ink(c, p, { fill: k.hairC, shade: k.hairD, shadeFn: (x) => x.fillRect(hx - 48, hy - 14, 28, 40), detail: (x) => { const r2 = rng(3); for (let i = 0; i < 9; i++) { const ax = hx - 26 + r2() * 46, ay = hy - 40 + r2() * 22; strands(x, [[ax, ay], [ax + 4, ay - 4, ax + 7, ay + 1]], k.hairL); } } });
    // freckles
    c.save(); c.fillStyle = 'rgba(176,90,50,.6)'; for (const [fx, fy] of [[-1, 11], [3, 13], [24, 11], [28, 13], [1, 15]]) c.fill(ell(hx + fx, hy + fy, 0.9, 0.9)); c.restore();
  },
  jesusFront(c, hx, hy, k) { // centre-part long hair framing the face (front layer) + beard
    const top = P([['M', hx - 36, hy + 4], ['C', hx - 40, hy - 34, hx - 12, hy - 46, hx + 6, hy - 44], ['C', hx + 26, hy - 44, hx + 40, hy - 30, hx + 38, hy - 6], ['C', hx + 34, hy - 20, hx + 26, hy - 28, hx + 12, hy - 30],
      ['C', hx + 6, hy - 28, hx + 4, hy - 24, hx + 2, hy - 20], ['C', hx - 2, hy - 26, hx - 12, hy - 26, hx - 18, hy - 20], ['C', hx - 24, hy - 10, hx - 24, hy, hx - 26, hy + 8], ['Z']]);
    ink(c, top, { fill: k.hairC, shade: k.hairD, shadeFn: (x) => x.fillRect(hx - 44, hy - 14, 20, 30), detail: (x) => strands(x, [[[hx - 26, hy - 30], [hx - 10, hy - 40, hx + 2, hy - 38]], [[hx + 8, hy - 38], [hx + 24, hy - 38, hx + 32, hy - 22]], [[hx - 32, hy - 14], [hx - 28, hy - 26, hx - 18, hy - 32]]], k.hairL) });
    // beard + moustache
    const beard = P([['M', hx - 12, hy + 6], ['C', hx - 10, hy + 26, hx - 2, hy + 40, hx + 14, hy + 41], ['C', hx + 28, hy + 40, hx + 34, hy + 28, hx + 34, hy + 10], ['C', hx + 30, hy + 16, hx + 26, hy + 13, hx + 16, hy + 14],
      ['C', hx + 8, hy + 13, hx + 2, hy + 16, hx - 2, hy + 14], ['C', hx - 6, hy + 12, hx - 9, hy + 9, hx - 12, hy + 6], ['Z']]);
    ink(c, beard, { fill: k.beard, shade: k.hairD, shadeFn: (x) => x.fillRect(hx - 14, hy + 32, 60, 12), detail: (x) => { strands(x, [[[hx + 2, hy + 28], [hx + 4, hy + 34]], [[hx + 14, hy + 30], [hx + 14, hy + 37]], [[hx + 25, hy + 27], [hx + 23, hy + 33]]], k.hairL); } });
    c.fillStyle = '#fff6ee'; c.fill(P([['M', hx + 9, hy + 21], ['Q', hx + 16, hy + 27, hx + 23, hy + 20], ['Q', hx + 16, hy + 23, hx + 9, hy + 21], ['Z']]));
    lines(c, [[hx + 9, hy + 21], [hx + 16, hy + 26, hx + 23, hy + 20]], '#3a1a0c', 1.4);
  },
  jesusBack(c, hx, hy, k) { // long hair falling behind the shoulders (drawn behind the body)
    const p = P([['M', hx - 34, hy - 18], ['C', hx - 46, hy + 30, hx - 44, hy + 70, hx - 34, hy + 92], ['Q', hx - 28, hy + 86, hx - 24, hy + 96], ['Q', hx - 16, hy + 86, hx - 10, hy + 94], ['L', hx - 2, hy + 40],
      ['L', hx + 26, hy + 40], ['L', hx + 32, hy + 84], ['Q', hx + 38, hy + 76, hx + 42, hy + 86], ['C', hx + 48, hy + 60, hx + 46, hy + 20, hx + 36, hy - 18], ['Z']]);
    ink(c, p, { fill: k.hairD, detail: (x) => strands(x, [[[hx - 36, hy + 10], [hx - 38, hy + 50, hx - 30, hy + 84]], [[hx + 38, hy + 10], [hx + 40, hy + 44, hx + 36, hy + 76]]], k.hairC) });
  },
};

export const CAST = {
  jesus: {
    ...SKINS.light, robe: '#fdf6e6', robeShade: '#e6d4b6', robeDeep: '#cdb894', fold: '#c4a982', sleeve: 26, halo: true, expr: 'calm',
    hairC: '#784f2f', hairD: '#5a3820', hairL: '#9a6c44', beard: '#6a4429', browColor: '#5a3820', hair: HAIR.jesusFront, hairBackLayer: HAIR.jesusBack,
    paintBody(c, k, H) { // red sash: front shoulder → back hip, hanging down the left; rope belt
      ink(c, P([['M', 14, 2], ['L', 26, 8], ['L', -24, 76], ['L', -32, 70], ['Z']]), { fill: '#b1332a', shade: '#7d3523', shadeFn: (x) => x.fillRect(-40, 66, 80, 20), detail: (x) => lines(x, [[[18, 9], [-24, 66]]], '#d54b38', 1.4) });
      ink(c, P([['M', -32, 70], ['L', -24, 74], ['C', -24, 92, -26, 108, -26, 122], ['L', -35, 124], ['C', -35, 108, -35, 88, -32, 70], ['Z']]), { fill: '#a93529', shade: '#7d3523', shadeFn: (x) => x.fillRect(-29, 70, 10, 60) });
      ink(c, P([['M', -27, 70], ['Q', 2, 76, 28, 69], ['L', 28.5, 75], ['Q', 2, 82, -27.5, 76], ['Z']]), { fill: '#c39e70', detail: (x) => { for (let i = -24; i < 28; i += 5) lines(x, [[i, 70], [i + 3, 78]], '#8a6a44', 1); } });
    },
  },
  proud: { // new outfit: royal purple robe, gold trim, gold collar chain, hand mirror
    ...SKINS.fair, robe: '#6c4c90', robeShade: '#553a75', robeDeep: '#432c5e', fold: '#4a3268', sleeve: 18, expr: 'smug',
    hairC: '#2b2230', hairD: '#1c1520', hairL: '#4d4258', browColor: '#2b2230', hair: HAIR.quiff, rimLight: '#8f72b4', strap: '#8a6a3a', sandal: '#6a4b2e',
    paintBody(c, k, H) {
      ink(c, P([['M', -38, H - 10], ['Q', 0, H - 4, 38, H - 10], ['L', 38, H - 2], ['Q', 0, H + 6, -38, H - 2], ['Z']]), { fill: '#e2b14a', line: 2 }); // gold hem band
      ink(c, P([['M', -29, 64], ['Q', 0, 72, 30, 63], ['L', 30.5, 73], ['Q', 0, 82, -29.5, 74], ['Z']]), { fill: '#e2b14a', shade: '#b8862c', shadeFn: (x) => x.fillRect(12, 60, 30, 20), detail: (x) => lines(x, [[-26, 67], [0, 74, 28, 66]], '#fff0b0', 1.2) });
      ink(c, ell(3, 76, 6, 6), { fill: '#e2b14a', line: 2, detail: (x) => { x.fillStyle = '#c0304a'; x.fill(ell(3, 76, 2.6, 2.6)); } });
      lines(c, [[[-12, 2], [-4, 20, 10, 2]]], '#e2b14a', 2.2); // gold collar chain
    },
    propF: (part) => part(40, 60, 20, 50, (c) => { // golden hand mirror, held up
      ink(c, P([['M', -2.5, -4], ['L', 2.5, -4], ['L', 2, -20], ['L', -2, -20], ['Z']]), { fill: '#c9922e', line: 2 });
      ink(c, ell(0, -33, 12, 14), { fill: '#e8b84f', line: 2.4, detail: (x) => { x.fillStyle = '#b8dcef'; x.fill(ell(0, -33, 8.5, 10.5)); lines(x, [[-4, -39], [-1, -36]], '#ffffff', 2); } });
    }),
  },
  anxious: { // new outfit: rust-orange tunic, olive sash, ginger curls, freckles
    ...SKINS.fair, robe: '#c46e36', robeShade: '#a05427', robeDeep: '#7e3f1c', fold: '#8e4720', sleeve: 10, expr: 'worried',
    hairC: '#c8602a', hairD: '#9a4518', hairL: '#e8894c', browColor: '#9a4518', hair: HAIR.ginger, strap: '#6a4a30', sandal: '#5e432c', handF: 'open', handB: 'open',
    paintBody(c, k, H) {
      ink(c, P([['M', -29, 66], ['Q', 0, 72, 30, 65], ['L', 30.5, 76], ['Q', 0, 83, -29.5, 77], ['Z']]), { fill: '#6f7a3a', shade: '#545d2a', shadeFn: (x) => x.fillRect(12, 60, 30, 20) });
      ink(c, P([['M', 6, 76], ['L', 13, 77], ['L', 15, 108], ['L', 8, 110], ['Z']]), { fill: '#6f7a3a', line: 2 });
      ink(c, P([['M', 13, 77], ['L', 19, 76], ['L', 24, 104], ['L', 17, 106], ['Z']]), { fill: '#545d2a', line: 2 });
      lines(c, [[[-36, H - 12], [-28, H - 6], [-20, H - 11], [-12, H - 5], [-4, H - 10], [4, H - 4], [12, H - 9], [20, H - 4], [28, H - 9], [36, H - 5]]], '#8e4720', 1.2); // patched hem stitch
      ink(c, P([['M', -22, 104], ['L', -10, 102], ['L', -9, 116], ['L', -21, 117], ['Z']]), { fill: '#d9a26a', line: 1.8, detail: (x) => lines(x, [[[-20, 106], [-11, 106]], [[-20, 112], [-11, 112]]], '#a0703f', 0.9) }); // patch
    },
  },
};
