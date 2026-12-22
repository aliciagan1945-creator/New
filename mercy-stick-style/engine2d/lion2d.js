// Original 2D lion for the Mercy Stick look (thick ink outline, flat cel colours). Side view, faces RIGHT, origin = paws on the ground.
// State: { x, y, face ±1, scale, walk (phase), roar 0..1 (jaw open), crouch 0..1, lie 0..1 (lying down tame), sleep 0..1 (eyes shut), tilt, t }
import { INK, P, ell, ink, lines, rng, lerp } from './paint.js';

const COL = { body: '#d89c48', shade: '#b77c33', far: '#b07434', mane: '#9a5320', maneD: '#733a14', maneL: '#c0702e', muzzle: '#f4dba8', nose: '#4a2414', mouth: '#6e1414', tongue: '#e07a7a' };
function limb(c, pts, w, col) {
  const path = () => { c.beginPath(); c.moveTo(...pts[0]); c.quadraticCurveTo(...pts[1], ...pts[2]); };
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  path(); c.strokeStyle = INK; c.lineWidth = w + 5; c.stroke();
  path(); c.strokeStyle = col; c.lineWidth = w; c.stroke();
  c.restore();
  ink(c, ell(pts[2][0] + 5, pts[2][1] - 1, w * 0.68, w * 0.42), { fill: col });
}
const mixPts = (A, B, u) => A.map((p, i) => [lerp(p[0], B[i][0], u), lerp(p[1], B[i][1], u)]);

export function drawLion(c, s) {
  const st = { x: 0, y: 0, face: 1, scale: 1, walk: undefined, roar: 0, crouch: 0, lie: 0, sleep: 0, tilt: 0, t: 0, ...s };
  const Lq = st.lie, cr = st.crouch * (1 - Lq), drop = 16 * cr + 50 * Lq;
  const sw = st.walk === undefined ? 0 : Math.sin(st.walk) * 15, lf = st.walk === undefined ? 0 : Math.max(0, Math.cos(st.walk)) * 6, lf2 = st.walk === undefined ? 0 : Math.max(0, -Math.cos(st.walk)) * 6;
  c.save(); c.translate(st.x, st.y); c.scale(st.face * st.scale, st.scale);
  // shadow
  c.save(); c.globalAlpha = 0.28; c.fillStyle = '#000'; c.fill(ell(0, 2, 120, 10)); c.restore();
  const leg = (S, Lp, w, col) => limb(c, mixPts(S, Lp, Lq), w, col);
  // far legs
  leg([[-60, -74 + drop], [-48 - sw, -38], [-58 - sw, -6 - lf2]], [[-60, -30], [-32, -14], [-8, -6]], 20, COL.far);
  leg([[54, -74 + drop], [62 + sw, -40], [58 + sw, -6 - lf]], [[52, -30], [92, -12], [124, -6]], 20, COL.far);
  // tail
  const tw = Math.sin(st.t * 3) * 10;
  c.save(); c.lineCap = 'round'; const tail = () => { c.beginPath(); c.moveTo(-104, -84 + drop); c.bezierCurveTo(-150, -70 + drop, -160, -100 + drop + tw, -150, -128 + drop + tw); };
  tail(); c.strokeStyle = INK; c.lineWidth = 11; c.stroke(); tail(); c.strokeStyle = COL.body; c.lineWidth = 6; c.stroke(); c.restore();
  ink(c, ell(-150, -132 + drop + tw, 9, 13, 0.3), { fill: COL.mane });
  // body
  const dy = drop;
  ink(c, P([['M', -112, -80 + dy], ['C', -112, -110 + dy, -70, -116 + dy, -20, -110 + dy], ['C', 30, -106 + dy, 62, -120 + dy, 84, -102 + dy], ['C', 98, -88 + dy, 90, -58 + dy, 64, -50 + dy],
    ['C', 20, -40 + dy, -40, -40 + dy, -86, -46 + dy], ['C', -110, -50 + dy, -114, -64 + dy, -112, -80 + dy], ['Z']]), {
    fill: COL.body, shade: COL.shade, shadeFn: (x) => { x.beginPath(); x.ellipse(-10, -42 + dy, 100, 16, 0, 0, Math.PI * 2); x.fill(); },
    detail: (x) => lines(x, [[[-90, -100 + dy], [-40, -108 + dy, 10, -104 + dy]]], '#f0c07a', 1.6),
  });
  // near legs
  leg([[-78, -70 + drop], [-66 + sw, -36], [-78 + sw, -6 - lf]], [[-78, -26], [-48, -10], [-22, -6]], 23, COL.body);
  leg([[42, -70 + drop], [48 - sw, -36], [44 - sw, -6 - lf2]], [[40, -26], [80, -8], [112, -6]], 23, COL.body);
  // head
  c.save(); c.translate(94, -116 + dy + cr * 14 + Lq * 4); c.rotate(st.tilt);
  const R = rng(9), bumps = [[-6, 2, 44]];
  for (let a = 0; a < Math.PI * 2; a += 0.42) { const r = 42 + R() * 4; bumps.push([-6 + Math.cos(a) * r, 2 + Math.sin(a) * r, 12 + R() * 4]); }
  c.fillStyle = INK; for (const [x, y, r] of bumps) c.fill(ell(x, y, r + 2.6, r + 2.6));
  c.fillStyle = COL.mane; for (const [x, y, r] of bumps) c.fill(ell(x, y, r, r));
  c.fillStyle = COL.maneD; for (const [x, y, r] of bumps) if (x < -30) c.fill(ell(x + 2, y + 1, r * 0.8, r * 0.8));
  const r2 = rng(4); for (let i = 0; i < 16; i++) { const a = r2() * Math.PI * 2, rr = 22 + r2() * 26, x0 = -6 + Math.cos(a) * rr, y0 = 2 + Math.sin(a) * rr; lines(c, [[x0, y0], [x0 + Math.cos(a) * 9, y0 + Math.sin(a) * 9]], COL.maneL, 1.6); }
  // ears
  for (const [ex, ey] of [[-4, -36], [16, -38]]) ink(c, P([['M', ex - 9, ey + 6], ['Q', ex - 6, ey - 12, ex + 4, ey - 10], ['Q', ex + 10, ey - 2, ex + 8, ey + 6], ['Z']]), { fill: COL.body, detail: (x) => { x.fillStyle = COL.shade; x.fill(ell(ex, ey - 2, 3, 4)); } });
  // face
  ink(c, P([['M', -14, -28], ['C', 8, -40, 32, -32, 38, -12], ['L', 52, 2], ['C', 60, 12, 54, 30, 38, 33], ['C', 20, 40, 0, 36, -10, 26], ['C', -24, 12, -26, -16, -14, -28], ['Z']]),
    { fill: COL.body, shade: COL.shade, shadeFn: (x) => { x.beginPath(); x.ellipse(-12, 10, 9, 22, 0, 0, Math.PI * 2); x.fill(); } });
  // jaw (opens with roar)
  const jo = st.roar * 0.62;
  if (st.roar > 0.02) {
    ink(c, P([['M', 14, 16], ['Q', 36, 12, 58, 14], ['L', 56, 20], ['Q', 40, 26 + 40 * jo, 18, 26 + 30 * jo], ['Z']]), { fill: COL.mouth, line: 2.4 });
    c.save(); c.translate(14, 20); c.rotate(jo); c.translate(-14, -20);
    ink(c, P([['M', 14, 22], ['Q', 34, 24, 52, 22], ['C', 54, 30, 48, 38, 34, 38], ['C', 22, 38, 14, 32, 14, 22], ['Z']]), { fill: COL.muzzle, detail: (x) => { x.fillStyle = COL.tongue; x.fill(ell(32, 24, 12, 4)); } });
    for (const fx of [24, 44]) ink(c, P([['M', fx - 3, 23], ['L', fx + 3, 23], ['L', fx, 15], ['Z']]), { fill: '#ffffff', line: 1.6 });
    c.restore();
    for (const fx of [28, 48]) ink(c, P([['M', fx - 3.5, 16], ['L', fx + 3.5, 16], ['L', fx, 27], ['Z']]), { fill: '#ffffff', line: 1.6 });
  }
  ink(c, P([['M', 18, 2], ['C', 22, -8, 52, -8, 58, 6], ['C', 62, 16, 54, 22, 40, 20], ['C', 28, 22, 16, 16, 18, 2], ['Z']]), { fill: COL.muzzle }); // upper muzzle
  if (st.roar <= 0.02) lines(c, [[[36, 20], [42, 27, 50, 22]]], INK, 2);
  c.fillStyle = '#7a5530'; for (const [wx, wy] of [[34, 10], [40, 13], [46, 10], [38, 6]]) c.fill(ell(wx, wy, 1.1, 1.1));
  ink(c, P([['M', 46, -4], ['L', 60, -2], ['Q', 58, 8, 52, 9], ['Q', 46, 6, 46, -4], ['Z']]), { fill: COL.nose, line: 2 });
  // eye + brow
  if (st.sleep > 0.5) lines(c, [[[16, -6], [22, -1, 29, -6]]], INK, 2.4);
  else {
    c.fillStyle = '#2a0b00'; c.fill(ell(23, -7, 3.2, 4.4 * (1 - st.sleep * 0.8)));
    const ang = 1 - st.sleep * 2; lines(c, [[12, -16 - 3 * ang], [32, -12 + 4 * ang]], '#3a1404', 3.4);
  }
  c.restore();
  c.restore();
}
