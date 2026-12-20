// The wild silverback: near-black fur with a silver saddle, leathery face, sagittal crest, long knuckle arms.
// Same ink recipe as every card: fill -> rim band on the light side -> thin inner line -> outer ink.
import { P, inkShape, linear, radial } from './paint.js';

export const GOR = {
  fur: '#2e2a2e', furLight: '#4a4550', furDark: '#151216', silver: '#a9a7b0', silverDark: '#6e6c76', skin: '#3c3538', skinLight: '#5e5458',
  ink: '#050304', iris: '#E0201E', irisDark: '#5a0606', mouth: '#2a0a0e', tongue: '#a8485a', fang: '#f2e8d4',
};
export const GOR_SHOULDER = [40, -200], GOR_ARM = 190;
export function gorFist(a) { return [GOR_SHOULDER[0] + Math.sin(a) * GOR_ARM, GOR_SHOULDER[1] - Math.cos(a) * GOR_ARM]; }

// o: {x, y (feet on ground), s (px per unit; ~280 units tall), arm (front arm angle: 0 up, pi down to the ground),
//     armB (back arm angle), expr: angry|roar|happy|sleep|blink, head:{dx,dy,rot}, rim, light, inkW, rimW, look}
export function drawGorilla(ctx, o) {
  const C = GOR, s = o.s, iw = (o.inkW || 3) / s, rimW = (o.rimW || (o.inkW || 3) * 1.3) / s;
  const L = o.light || [0.5, -0.85], rim = o.rim || null;
  const sh = { rim, light: L, rimW, ink: C.ink, inkW: iw, innerW: iw * 0.5 };
  const ex = o.expr || 'angry';
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const furG = (y0, y1) => linear(ctx, 0, y0, 0, y1, [[0, C.furLight], [0.5, C.fur], [1, C.furDark]]);

  // back arm (knuckles on the ground, behind)
  arm(ctx, [-70, -195], o.armB ?? 3.45, C.furDark, { fill: C.furDark, ink: C.ink, inkW: iw }, iw, true);
  // legs
  for (const [lx, back] of [[-60, 1], [10, 0]]) {
    inkShape(ctx, P([['M', lx - 30, -90], ['C', lx - 44, -60, lx - 36, -20, lx - 30, 0], ['L', lx + 34, 0], ['C', lx + 30, -14, lx + 24, -30, lx + 30, -60], ['C', lx + 30, -80, lx + 20, -95, lx, -100], ['Z']]),
      back ? { fill: C.furDark, ink: C.ink, inkW: iw } : { ...sh, fill: furG(-100, 0) });
    inkShape(ctx, P([['M', lx - 8, -6], ['C', lx + 4, -18, lx + 34, -16, lx + 40, -4], ['L', lx + 40, 0], ['L', lx - 8, 0], ['Z']]), { fill: C.skin, ink: C.ink, inkW: iw * .8 });
  }
  // torso: hunched, shoulder hump high, rump low at the back
  const torso = P([['M', -110, -70], ['C', -130, -120, -100, -200, -40, -240], ['C', 0, -268, 60, -262, 96, -228], ['C', 120, -200, 112, -140, 88, -100], ['C', 70, -70, 20, -56, -40, -54], ['C', -80, -52, -104, -58, -110, -70], ['Z']]);
  inkShape(ctx, torso, { ...sh, fill: furG(-265, -50), detail: (c) => {
    // silver saddle on the back
    c.fillStyle = linear(c, -110, -200, 0, -120, [[0, C.silver], [1, C.silverDark]]);
    c.beginPath(); c.moveTo(-120, -90); c.quadraticCurveTo(-110, -200, -40, -238); c.quadraticCurveTo(-30, -200, -50, -150); c.quadraticCurveTo(-70, -110, -120, -90); c.fill();
    c.strokeStyle = 'rgba(40,36,44,.55)'; c.lineWidth = iw * 1.1; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-100 + i * 8, -110 - i * 14); c.lineTo(-88 + i * 8, -118 - i * 14); c.stroke(); }
    // leathery chest plate
    c.fillStyle = radial(c, 70, -160, 60, [[0, C.skinLight], [1, C.skin]]); c.beginPath(); c.ellipse(64, -160, 34, 46, -0.25, 0, 7); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = iw; c.beginPath(); c.moveTo(48, -170); c.quadraticCurveTo(62, -160, 80, -172); c.stroke();
    // fur strokes
    c.strokeStyle = 'rgba(90,84,96,.5)'; c.lineWidth = iw * .9; for (let i = 0; i < 10; i++) { const x = -20 + (i % 5) * 18, y = -90 - Math.floor(i / 5) * 40; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y + 12); c.stroke(); }
  } });

  // head (pivot at 78,-232) — low and forward of the shoulders
  const hd = o.head || { dx: 0, dy: 0, rot: 0 };
  ctx.save(); ctx.translate(78 + (hd.dx || 0), -232 + (hd.dy || 0)); ctx.rotate(hd.rot || 0); ctx.scale(1.25, 1.25);
  const skull = P([['M', -36, 10], ['C', -50, -20, -44, -62, -16, -78], ['L', 2, -98], ['C', 22, -86, 48, -70, 56, -42], ['C', 64, -14, 58, 12, 44, 26], ['C', 20, 40, -20, 36, -36, 10], ['Z']]);
  inkShape(ctx, skull, { ...sh, fill: furG(-98, 36) });
  // face mask
  const open = ex === 'roar';
  const face = P([['M', -6, -40], ['C', 10, -54, 46, -52, 58, -34], ['C', 70, -14, 70, 14 + (open ? 14 : 0), 52, 30 + (open ? 14 : 0)], ['C', 34, 40 + (open ? 12 : 0), 6, 36, -2, 18], ['C', -10, 0, -14, -26, -6, -40], ['Z']]);
  inkShape(ctx, face, { fill: linear(ctx, 0, -50, 0, 40, [[0, C.skinLight], [1, C.skin]]), ink: C.ink, inkW: iw, detail: (c) => {
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(4, 0, 14, 30, 0, 0, 7); c.fill();
  } });
  // brow ridge
  inkShape(ctx, P([['M', -8, -34], ['C', 10, -50, 44, -50, 62, -36], ['C', 60, -26, 52, -24, 44, -28], ['C', 30, -34, 12, -32, -4, -24], ['Z']]), { ...sh, fill: C.furDark });
  // scar across the brow
  ctx.strokeStyle = '#4a1a1e'; ctx.lineWidth = iw * 1.8; ctx.beginPath(); ctx.moveTo(18, -52); ctx.lineTo(44, -4); ctx.stroke(); ctx.strokeStyle = '#8a4a4e'; ctx.lineWidth = iw * .6; ctx.stroke();
  ctx.strokeStyle = '#4a1a1e'; ctx.lineWidth = iw * 1.0; for (const k of [0.25, 0.5, 0.75]) { const x = 18 + 26 * k, y = -52 + 48 * k; ctx.beginPath(); ctx.moveTo(x - 6, y + 2); ctx.lineTo(x + 6, y - 2); ctx.stroke(); }
  // eye
  ctx.save(); ctx.translate(34, -20);
  if (ex === 'sleep' || ex === 'blink' || ex === 'happy') {
    ctx.strokeStyle = C.ink; ctx.lineWidth = iw * 1.6; ctx.beginPath(); if (ex === 'happy') ctx.arc(0, 5, 8, Math.PI * 1.1, Math.PI * 1.9); else ctx.arc(0, -2, 8, 0.3, Math.PI - 0.3); ctx.stroke();
  } else {
    ctx.fillStyle = '#e8c8b8'; ctx.beginPath(); ctx.ellipse(0, 0, 10, 7, 0, 0, 7); ctx.fill(); ctx.lineWidth = iw; ctx.strokeStyle = C.ink; ctx.stroke();
    const lk = o.look || [3, 1]; ctx.fillStyle = radial(ctx, lk[0] - 2, lk[1] - 2, 7, [[0, '#ffb070'], [0.5, C.iris], [1, C.irisDark]]); ctx.beginPath(); ctx.arc(lk[0], lk[1], 5.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(lk[0], lk[1], 2.6, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(lk[0] - 2, lk[1] - 2, 1.4, 0, 7); ctx.fill();
    if (ex === 'angry' || ex === 'roar') { ctx.fillStyle = C.furDark; ctx.beginPath(); ctx.moveTo(-14, -12); ctx.lineTo(14, -6); ctx.lineTo(14, -1); ctx.lineTo(-14, -6); ctx.closePath(); ctx.fill(); }
  }
  ctx.restore();
  // nose
  ctx.fillStyle = C.furDark; ctx.beginPath(); ctx.ellipse(58, -2, 9, 7, 0.3, 0, 7); ctx.fill();
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(56, 1, 3, 2.2, 0.4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(63, 0, 2.6, 2, 0.4, 0, 7); ctx.fill();
  // mouth
  if (open) {
    inkShape(ctx, P([['M', 22, 14], ['C', 30, 50, 62, 50, 66, 16], ['C', 50, 22, 36, 22, 22, 14], ['Z']]), { fill: C.mouth, ink: C.ink, inkW: iw });
    ctx.fillStyle = C.tongue; ctx.beginPath(); ctx.ellipse(44, 34, 12, 5, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(220,235,240,.8)'; ctx.lineWidth = iw * 1.2; ctx.beginPath(); ctx.moveTo(30, 30); ctx.quadraticCurveTo(28, 44, 30, 56); ctx.moveTo(56, 34); ctx.lineTo(57, 50); ctx.stroke();
    for (const [fx, fy, d] of [[28, 16, 1], [60, 17, 1], [32, 40, -1], [58, 40, -1], [44, 18, 1]]) inkShape(ctx, P([['M', fx - 5, fy], ['L', fx, fy + 18 * d], ['L', fx + 5, fy], ['Z']]), { fill: C.fang, ink: C.ink, inkW: iw * .6 });
  } else if (ex === 'happy') {
    ctx.strokeStyle = C.ink; ctx.lineWidth = iw * 1.4; ctx.beginPath(); ctx.moveTo(26, 16); ctx.quadraticCurveTo(46, 30, 64, 12); ctx.stroke();
  } else {
    ctx.strokeStyle = C.ink; ctx.lineWidth = iw * 1.4; ctx.beginPath(); ctx.moveTo(26, 20); ctx.quadraticCurveTo(46, 14, 64, 18); ctx.stroke();
  }
  ctx.restore();
  // front arm (pivot at the shoulder)
  arm(ctx, GOR_SHOULDER, o.arm ?? 3.0, null, { ...sh, fill: furG(-260, -40) }, iw, false);
  ctx.restore();
}

// a long tapered arm drawn upward (local -y) and rotated by a; fist at length GOR_ARM
function arm(ctx, [px, py], a, _c, style, iw, back) {
  const C = GOR; ctx.save(); ctx.translate(px, py); ctx.rotate(a);
  const L = GOR_ARM;
  inkShape(ctx, P([['M', -30, 6], ['C', -38, -50, -26, -110, -20, -L + 20], ['L', 20, -L + 20], ['C', 26, -110, 36, -50, 28, 6], ['C', 10, 18, -14, 18, -30, 6], ['Z']]), style);
  // elbow fur tuft
  ctx.strokeStyle = back ? 'rgba(0,0,0,.4)' : 'rgba(110,104,116,.6)'; ctx.lineWidth = iw; for (const k of [0, 1, 2]) { ctx.beginPath(); ctx.moveTo(-26 + k * 5, -90 - k * 4); ctx.lineTo(-36 + k * 5, -100 - k * 4); ctx.stroke(); }
  // fist (knuckles)
  inkShape(ctx, P([['M', -24, -L + 26], ['C', -30, -L - 4, -14, -L - 16, 4, -L - 14], ['C', 24, -L - 12, 30, -L + 4, 24, -L + 26], ['Z']]), { fill: back ? '#2a2426' : linear(ctx, 0, -L - 16, 0, -L + 26, [[0, C.skinLight], [1, C.skin]]), ink: C.ink, inkW: iw });
  ctx.strokeStyle = C.ink; ctx.lineWidth = iw * .7; for (const k of [-10, 2, 14]) { ctx.beginPath(); ctx.moveTo(k, -L - 10); ctx.lineTo(k + 2, -L + 2); ctx.stroke(); }
  ctx.restore();
}

// eye position in local units (for the red glow on the additive layer)
export const GOR_EYE = [78 + 34 * 1.25, -232 - 20 * 1.25];
