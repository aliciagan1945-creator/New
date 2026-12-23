// Original 2D giant warrior (Mercy Stick look: thick ink, flat cel colours). Front 3/4 view, origin = between the feet.
// State: { x, y, scale, club (angle of the club arm, 0 = hanging, + = raised to his left/screen-right), armL, stomp (-1..1: which foot lifted, amount),
//          laugh 0..1, dizzy 0..1, fall 0..1 (topples to screen-right), bump 0..1 (forehead lump), t }
import { INK, P, ell, ink, lines, rng, lerp } from './paint.js';

const C = { skin: '#d9a57a', skinS: '#b98458', bronze: '#c99a45', bronzeS: '#9a7030', bronzeL: '#f0c977', leather: '#6b4528', leatherS: '#4f321c', cloth: '#7a2a2a', beard: '#2a1a14', club: '#8a5a32', clubS: '#62401f' };
function limb(c, a, b, d, w, col) { // a → b → d thick ink-outlined limb
  const path = () => { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...b, ...d); };
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; path(); c.strokeStyle = INK; c.lineWidth = w + 6; c.stroke(); path(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.restore();
}
const dirv = (a) => [Math.sin(a), Math.cos(a)];
export function drawGiant(c, s) {
  const st = { x: 0, y: 0, scale: 1, club: 0.3, armL: 0.25, armLUp: 0, noClub: false, stomp: 0, laugh: 0, dizzy: 0, fall: 0, bump: 0, t: 0, ...s };
  c.save(); c.translate(st.x, st.y); c.scale(st.scale, st.scale);
  c.save(); c.globalAlpha = 0.3 * (1 - st.fall); c.fillStyle = '#000'; c.fill(ell(0, 4, 130, 16)); c.restore();
  c.rotate(st.fall * 1.42);
  const lift = (side) => (Math.sign(st.stomp) === side ? Math.abs(st.stomp) * 70 : 0);
  const shake = st.laugh * Math.sin(st.t * 40) * 3;
  // legs
  for (const side of [-1, 1]) {
    const lx = side * 42, up = lift(side);
    limb(c, [lx, -205], [lx + side * 6, -110 - up * 0.6], [lx, -18 - up], 52, C.skin);
    ink(c, P([['M', lx - 26, -118 - up], ['L', lx + 26, -118 - up], ['L', lx + 24, -26 - up], ['L', lx - 24, -26 - up], ['Z']]), { fill: C.bronze, shade: C.bronzeS, shadeFn: (x) => x.fillRect(lx + 6, -124 - up, 24, 110), detail: (x) => { lines(x, [[[lx - 18, -100 - up], [lx + 18, -100 - up]], [[lx - 18, -60 - up], [lx + 18, -60 - up]]], C.bronzeS, 2); lines(x, [[lx - 14, -112 - up], [lx - 14, -34 - up]], C.bronzeL, 2.4); } });
    ink(c, P([['M', lx - 32, -2 - up], ['C', lx - 34, -26 - up, lx + 30, -30 - up, lx + 34, -6 - up], ['Q', lx + 36, 6 - up, lx + 20, 6 - up], ['L', lx - 26, 6 - up], ['Q', lx - 36, 6 - up, lx - 32, -2 - up], ['Z']]), { fill: C.leather, shade: C.leatherS, shadeFn: (x) => x.fillRect(lx - 40, -6 - up, 80, 14) });
  }
  c.translate(shake * 0.5, 0);
  // kilt strips
  for (let i = 0; i < 9; i++) { const x0 = -96 + i * 21.5; ink(c, P([['M', x0, -238], ['L', x0 + 20, -238], ['L', x0 + 21, -168 + (i % 2) * 6], ['L', x0 + 1, -168 + (i % 2) * 6], ['Z']]), { fill: i % 2 ? C.leather : '#7d5432', line: 2.6 }); }
  // back (left) arm
  const shL = [-104, -384], shR = [104, -384];
  const u = st.armLUp, elL0 = [shL[0] - 30 - st.laugh * 10, shL[1] + 92 - st.laugh * 30], wrL0 = [elL0[0] - 4 + Math.sin(st.armL) * -40, elL0[1] + 88 - Math.sin(st.armL) * 60 - st.laugh * 40];
  const elL = [lerp(elL0[0], -170, u), lerp(elL0[1], -360, u)], wrL = [lerp(wrL0[0], -200, u), lerp(wrL0[1], -300, u)];
  limb(c, shL, elL, wrL, 46, C.skinS);
  ink(c, ell(wrL[0], wrL[1] + 8, 22, 20), { fill: C.skinS });
  // torso
  ink(c, P([['M', -110, -392], ['C', -70, -414, 70, -414, 110, -392], ['C', 120, -330, 100, -270, 86, -232], ['Q', 0, -218, -86, -232], ['C', -100, -270, -120, -330, -110, -392], ['Z']]), {
    fill: C.bronze, shade: C.bronzeS, shadeFn: (x) => { x.beginPath(); x.ellipse(-96, -310, 26, 90, 0, 0, Math.PI * 2); x.fill(); },
    detail: (x) => { for (let r = 0; r < 7; r++) { const y = -386 + r * 22; for (let k = -5; k <= 5; k++) { const cx = k * 19 + (r % 2) * 9.5; if (Math.abs(cx) > 96 - r * 2) continue; x.strokeStyle = C.bronzeS; x.lineWidth = 2; x.beginPath(); x.arc(cx, y, 9.5, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); } } lines(x, [[[60, -392], [84, -320, 70, -246]]], C.bronzeL, 3); },
  });
  ink(c, P([['M', -90, -246], ['Q', 0, -232, 90, -246], ['L', 92, -220], ['Q', 0, -206, -92, -220], ['Z']]), { fill: C.leatherS, line: 3, detail: (x) => { ink(x, P([['M', -16, -244], ['L', 16, -244], ['L', 16, -214], ['L', -16, -214], ['Z']]), { fill: C.bronzeL, line: 2.4 }); } });
  for (const p of [shL, shR]) ink(c, ell(p[0], p[1] + 4, 40, 30), { fill: C.bronze, shade: C.bronzeS, shadeFn: (x) => x.fillRect(p[0] - 44, p[1] + 14, 88, 24), detail: (x) => lines(x, [[[p[0] - 26, p[1] - 8], [p[0], p[1] - 18, p[0] + 26, p[1] - 8]]], C.bronzeL, 2.4) });
  // head
  c.save(); c.translate(0, -440); c.rotate(-st.laugh * 0.18 + st.dizzy * Math.sin(st.t * 6) * 0.12); c.translate(shake, 0);
  ink(c, P([['M', -44, -10], ['C', -46, -50, 46, -50, 44, -10], ['C', 46, 24, 30, 46, 0, 48], ['C', -30, 46, -46, 24, -44, -10], ['Z']]), { fill: C.skin, shade: C.skinS, shadeFn: (x) => { x.beginPath(); x.ellipse(-40, 6, 10, 34, 0, 0, Math.PI * 2); x.fill(); } });
  for (const sd of [-1, 1]) ink(c, ell(sd * 46, 0, 9, 13), { fill: C.skin, detail: (x) => lines(x, [[sd * 47, -6], [sd * 44, 0, sd * 47, 6]], C.skinS, 1.6) });
  // eyes / brows
  if (st.dizzy > 0.5) { for (const ex of [-17, 17]) { c.save(); c.translate(ex, -4); c.rotate(st.t * 12); lines(c, [[[-7, -7], [7, 7]], [[7, -7], [-7, 7]]], INK, 3.2); c.restore(); } }
  else {
    for (const ex of [-17, 17]) { c.fillStyle = '#2a0b00'; c.fill(ell(ex, -2, 4.6, st.laugh > 0.5 ? 2 : 6)); }
    lines(c, [[[-30, -20], [-6, -12]], [[30, -20], [6, -12]]], INK, 6);
  }
  ink(c, P([['M', -4, -6], ['L', 6, 10], ['L', -6, 12], ['Z']]), { fill: C.skinS, line: 2.4 });
  // beard + mouth
  ink(c, P([['M', -44, 2], ['C', -40, 20, -26, 20, -14, 16], ['Q', 0, 12, 14, 16], ['C', 26, 20, 40, 20, 44, 2], ['C', 48, 40, 30, 74, 0, 80], ['C', -30, 74, -48, 40, -44, 2], ['Z']]), { fill: C.beard, detail: (x) => lines(x, [[[-20, 40], [-16, 62]], [[0, 46], [0, 72]], [[20, 40], [16, 62]]], '#4a3328', 2) });
  if (st.laugh > 0.2) ink(c, P([['M', -18, 22], ['Q', 0, 18, 18, 22], ['Q', 14, 22 + 26 * st.laugh, 0, 24 + 28 * st.laugh], ['Q', -14, 22 + 26 * st.laugh, -18, 22], ['Z']]), { fill: '#5a1010', line: 2.6, detail: (x) => { x.fillStyle = '#fff'; x.fillRect(-14, 21, 28, 5); } });
  else lines(c, [[[-14, 26], [0, 22, 14, 26]]], '#f0c8a8', 3);
  // helmet
  ink(c, P([['M', -50, -6], ['C', -54, -66, 54, -66, 50, -6], ['L', 40, -10], ['C', 30, -26, 12, -26, 6, -20], ['L', 6, 8], ['L', -6, 8], ['L', -6, -20], ['C', -12, -26, -30, -26, -40, -10], ['Z']]), { fill: C.bronze, shade: C.bronzeS, shadeFn: (x) => { x.beginPath(); x.ellipse(-44, -24, 10, 26, 0, 0, Math.PI * 2); x.fill(); }, detail: (x) => { lines(x, [[[-30, -46], [0, -58, 30, -46]]], C.bronzeL, 3); for (const rx of [-34, -18, 18, 34]) { x.fillStyle = C.bronzeS; x.fill(ell(rx, -18 - Math.abs(rx) * 0.1, 2.4, 2.4)); } } });
  if (st.bump > 0) ink(c, ell(-4, -40 - st.bump * 4, 9 * st.bump, 8 * st.bump), { fill: '#e8b088', line: 2.4 });
  c.restore();
  // club arm (front, screen-right)
  const a1 = Math.PI - st.club * 2.2, el = [shR[0] + Math.sin(a1 * 0.5 + 0.2) * 30 + 30 * (1 - st.club), shR[1] + 90 - st.club * 150];
  const wr = [el[0] + 18 - st.club * 30, el[1] + 80 - st.club * 150];
  limb(c, shR, el, wr, 48, C.skin);
  const ca = -st.club * 2.6 + 0.35; // club angle from the fist (0 = pointing down)
  if (!st.noClub) { c.save(); c.translate(...wr); c.rotate(ca);
  ink(c, P([['M', -9, -10], ['L', 9, -10], ['L', 26, 200], ['C', 26, 222, -26, 222, -26, 200], ['Z']]), { fill: C.club, shade: C.clubS, shadeFn: (x) => x.fillRect(4, -12, 26, 240), detail: (x) => { lines(x, [[[-4, 40], [-8, 180]]], '#b07a48', 2.4); for (const [sx, sy] of [[-22, 150], [24, 170], [-24, 196], [20, 120], [0, 214]]) ink(x, P([['M', sx - 5, sy], ['L', sx + 5, sy], ['L', sx + Math.sign(sx || 1) * 14, sy + 4], ['Z']]), { fill: '#d8dde6', line: 2 }); } });
  c.restore(); }
  ink(c, ell(wr[0], wr[1], 26, 24), { fill: C.skin, detail: (x) => lines(x, [[[wr[0] - 14, wr[1] - 4], [wr[0] + 12, wr[1] - 4]], [[wr[0] - 14, wr[1] + 6], [wr[0] + 12, wr[1] + 6]]], C.skinS, 1.8) });
  c.restore();
  const a = st.fall * 1.42, toW = (p) => { const px = p[0] + shake * 0.5, py = p[1]; return [st.x + st.scale * (px * Math.cos(a) - py * Math.sin(a)), st.y + st.scale * (px * Math.sin(a) + py * Math.cos(a))]; };
  return { forehead: toW([0, -480]), handL: toW(wrL), handR: toW(wr), clubTip: toW([wr[0] - Math.sin(ca) * 210, wr[1] + Math.cos(ca) * 210]) };
}
