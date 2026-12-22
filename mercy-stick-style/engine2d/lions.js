// "WHO CAN / SURVIVE THE LIONS?" — Mercy Stick look, pure Canvas2D, 720×1280 design drawn at S = 1.5, 60 fps, 28 s loop.
// hook (roar) → BOASTFUL fights and is pinned → SCARED climbs and falls → lions close in → slow-mo pounce →
// Jesus comes down (night → gold), shockwave → lions' mouths shut, they lie down → he lifts both → GRACE → comment CTA.
import { INK, P, ell, ink, lines, glow, rng, clamp, lerp, easeOut, easeInOut } from './paint.js';
import { drawChar, CAST } from './char2d.js';
import { drawLion } from './lion2d.js';
import { RED, GOLD, YEL, paintCard, cardLayer, burst, badge, graceStamp } from './kit2d.js';

const W = 720, H = 1280, S = 1.5, FPS = 60, DUR = 28, G = 962, BACK = 906; // G = front lane ground, BACK = upstage ground
const out = document.getElementById('out'), c = out.getContext('2d');
const seg = (t, a, b) => clamp((t - a) / (b - a)), sm = (u) => u * u * (3 - 2 * u);
function offscreen(draw) { const cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S; const x = cv.getContext('2d'); x.scale(S, S); draw(x); return cv; }

// ---------------------------------------------------------------- new cast (new outfits)
const base = { strap: '#6a4a30', sandal: '#5e432c', sleeve: 0.55, sleeveW0: 21, sleeveW1: 22, sleeveW2: 27, handF: 'open', handB: 'open', skin: '#f6d6b8', skinShade: '#e2b893', skinDeep: '#bd916d' };
const BOASTFUL = { // crimson tunic, bronze breastplate + crested helmet, leather strips, spear
  ...base, robe: '#b3303a', robeShade: '#8e222c', robeDeep: '#6e1820', fold: '#7a1c24', rim: 'rgba(255,150,150,.4)', sleeve: 0.12, sleeveW0: 22, sleeveW1: 21, sleeveW2: 22,
  expr: 'smug', handB: 'fist', hairC: '#c48d3c', hairD: '#8f6224', hairL: '#f1c672', strap: '#5a3a20',
  hairShape: (fx, fy) => P([['M', fx - 25, fy + 16], ['C', fx - 31, fy - 4, fx - 30, fy - 26, fx - 18, fy - 36], ['C', fx - 6, fy - 45, fx + 14, fy - 44, fx + 23, fy - 31], ['C', fx + 27, fy - 24, fx + 26, fy - 16, fx + 24, fy - 12], ['L', fx - 12, fy - 8], ['C', fx - 14, fy, fx - 16, fy + 10, fx - 16, fy + 18], ['Z']]),
  hairShadeFn: (x, fx, fy) => { x.beginPath(); x.ellipse(fx - 28, fy - 4, 8, 26, 0, 0, Math.PI * 2); x.fill(); },
  hairStrands: (x, fx, fy, k) => { x.fillStyle = k.hairL; for (const [a, b] of [[-20, -20], [-14, -30], [-2, -36], [12, -34]]) x.fill(ell(fx + a, fy + b, 1.4, 1.4)); lines(x, [[fx - 22, fy - 28], [fx - 4, fy - 40, fx + 16, fy - 36]], k.hairL, 1.6); },
  hairFront(c, fx, fy, k) {
    ink(c, P([['M', fx - 18, fy - 19], ['C', fx - 4, fy - 25, fx + 14, fy - 25, fx + 25, fy - 18], ['L', fx + 25, fy - 12], ['C', fx + 14, fy - 18, fx - 4, fy - 18, fx - 18, fy - 13], ['Z']]), { fill: k.hairC, line: 2.2, detail: (x) => lines(x, [[fx - 14, fy - 18], [fx + 4, fy - 22, fx + 22, fy - 17]], k.hairL, 1.2) });
    ink(c, P([['M', fx - 34, fy - 26], ['C', fx - 34, fy - 52, fx - 8, fy - 66, fx + 14, fy - 58], ['C', fx + 26, fy - 54, fx + 30, fy - 46, fx + 28, fy - 40], ['C', fx + 18, fy - 48, fx + 2, fy - 50, fx - 8, fy - 44], ['C', fx - 20, fy - 40, fx - 28, fy - 32, fx - 34, fy - 26], ['Z']]),
      { fill: '#d9353a', shade: '#a3222a', shadeFn: (x) => { x.beginPath(); x.ellipse(fx - 24, fy - 38, 10, 14, 0, 0, Math.PI * 2); x.fill(); }, detail: (x) => lines(x, [[[fx - 26, fy - 36], [fx - 12, fy - 54, fx + 12, fy - 54]], [[fx - 18, fy - 34], [fx - 6, fy - 46, fx + 18, fy - 47]]], '#ff7a6e', 1.4) });
  },
  paintBody(c) {
    ink(c, P([['M', -22, -196], ['Q', -2, -202, 19, -196], ['C', 23, -170, 23, -150, 22, -128], ['Q', -2, -122, -25, -128], ['C', -26, -150, -26, -172, -22, -196], ['Z']]),
      { fill: '#c9933f', shade: '#946726', shadeFn: (x) => x.fillRect(-30, -200, 12, 80), detail: (x) => { lines(x, [[[-12, -178], [-4, -170, 6, -178]], [[-3, -170], [-3, -140]], [[-14, -152], [-4, -148, 8, -152]]], '#7a521c', 1.6); lines(x, [[[14, -190], [17, -160, 16, -134]]], '#f6cf7c', 1.6); } });
    for (let i = 0; i < 6; i++) { const x0 = -27 + i * 9; ink(c, P([['M', x0, -128], ['L', x0 + 8, -128], ['L', x0 + 8.5, -100], ['L', x0 + 0.5, -100], ['Z']]), { fill: i % 2 ? '#6b4426' : '#7d5230', line: 2 }); }
    ink(c, P([['M', -28, -132], ['Q', -2, -126, 25, -132], ['L', 25, -125], ['Q', -2, -119, -28, -125], ['Z']]), { fill: '#4a2e18', line: 2, detail: (x) => { x.fillStyle = '#e2b14a'; x.fill(ell(-2, -125, 3.4, 3)); } });
  },
  hemDetail(x) { lines(x, [[-38, -26], [-2, -19, 34, -26]], '#e2b14a', 3); },
  prop(c, A, st) { // spear (or the broken half) through the front hand
    const d = [A.wr[0] - A.el[0], A.wr[1] - A.el[1]], n = Math.hypot(...d) || 1, u = [d[0] / n, d[1] / n];
    const back = st.spearBroken ? 34 : 70, fwd = st.spearBroken ? 26 : 120, a = [A.wr[0] - u[0] * back, A.wr[1] - u[1] * back], b = [A.wr[0] + u[0] * fwd, A.wr[1] + u[1] * fwd];
    c.save(); c.lineCap = 'round'; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(); c.strokeStyle = '#9a6a3a'; c.lineWidth = 4; c.stroke(); c.restore();
    if (!st.spearBroken) spearTip(c, b, Math.atan2(u[1], u[0]));
    else { c.save(); c.translate(...b); c.rotate(Math.atan2(u[1], u[0])); lines(c, [[[0, -3], [5, -1], [2, 1], [6, 3]]], INK, 1.6); c.restore(); }
  },
};
function spearTip(c, p, ang) { c.save(); c.translate(...p); c.rotate(ang); ink(c, P([['M', -2, -5], ['L', 22, 0], ['L', -2, 5], ['Q', 2, 0, -2, -5], ['Z']]), { fill: '#d8dde6', line: 2.2, detail: (x) => lines(x, [[0, 0], [18, 0]], '#9aa3b2', 1.2) }); c.restore(); }
const SCARED = { // teal tunic, cream shawl, rope belt, straw-blond bowl cut
  ...base, robe: '#3f8f98', robeShade: '#2f6f78', robeDeep: '#22545c', fold: '#245a62', rim: 'rgba(170,240,240,.45)', sleeve: 0.62,
  expr: 'worried', hairC: '#e2bf6a', hairD: '#b8923e', hairL: '#fbe3a0',
  hairShape: (fx, fy) => P([['M', fx - 24, fy + 12], ['C', fx - 32, fy - 6, fx - 28, fy - 30, fx - 12, fy - 38], ['C', fx + 4, fy - 46, fx + 22, fy - 38, fx + 25, fy - 22], ['C', fx + 26, fy - 16, fx + 25, fy - 12, fx + 24, fy - 8], ['L', fx - 14, fy - 4], ['C', fx - 15, fy + 2, fx - 16, fy + 8, fx - 16, fy + 14], ['Z']]),
  hairShadeFn: (x, fx, fy) => { x.beginPath(); x.ellipse(fx - 27, fy, 8, 22, 0, 0, Math.PI * 2); x.fill(); },
  hairStrands: (x, fx, fy, k) => lines(x, [[[fx - 20, fy - 26], [fx - 6, fy - 38, fx + 12, fy - 36]], [[fx - 24, fy - 10], [fx - 20, fy - 24, fx - 8, fy - 30]]], k.hairL, 1.5),
  hairFront(c, fx, fy, k) {
    ink(c, P([['M', fx - 16, fy - 24], ['C', fx - 2, fy - 32, fx + 16, fy - 30, fx + 25, fy - 20], ['L', fx + 22, fy - 11], ['L', fx + 17, fy - 16], ['L', fx + 12, fy - 10], ['L', fx + 7, fy - 16], ['L', fx + 1, fy - 10], ['L', fx - 4, fy - 16], ['L', fx - 10, fy - 11], ['L', fx - 13, fy - 17], ['Z']]), { fill: k.hairC, line: 2.2, detail: (x) => lines(x, [[fx - 8, fy - 24], [fx + 6, fy - 28, fx + 18, fy - 24]], k.hairL, 1.2) });
  },
  paintBody(c) {
    ink(c, P([['M', -26, -192], ['C', -14, -204, 14, -206, 24, -192], ['C', 22, -176, 8, -164, -4, -160], ['C', -16, -164, -26, -176, -26, -192], ['Z']]), { fill: '#efe2c4', shade: '#cdbb94', shadeFn: (x) => x.fillRect(-30, -200, 10, 50), detail: (x) => lines(x, [[[-18, -186], [-6, -172, 14, -186]], [[-12, -178], [-4, -168, 8, -178]]], '#b9a57c', 1.2) });
    ink(c, P([['M', -27, -124], ['Q', -2, -119, 24, -125], ['L', 24.5, -119], ['Q', -2, -113, -27.5, -118], ['Z']]), { fill: '#b08a5a', line: 2, detail: (x) => { for (let i = -24; i < 24; i += 5) lines(x, [[i, -123], [i + 3, -117]], '#7a5c38', 0.9); } });
    lines(c, [[[10, -118], [12, -98]], [[15, -118], [18, -100]]], '#7a5c38', 2.4);
  },
  hemDetail(x) { x.fillStyle = '#efe2c4'; x.fill(P([['M', -38, -28], ['Q', -2, -21, 34, -28], ['L', 35, -21], ['Q', -2, -14, -39, -21], ['Z']])); lines(x, [[-38, -28], [-2, -21, 34, -28]], INK, 1.6); },
};

// ---------------------------------------------------------------- den (night + gold palettes)
const PAL = {
  night: { void: ['#07080d', '#0c0f18'], wall: '#2b2a33', wallL: '#3a3944', wallD: '#1c1b22', mortar: '#15141a', floor: ['#3b3026', '#2a221b'], beam: 'rgba(150,170,220,.16)' },
  gold: { void: ['#3a2410', '#6a4218'], wall: '#8a6a45', wallL: '#a7845a', wallD: '#6a4f32', mortar: '#4e3a24', floor: ['#c79a5a', '#9a7442'], beam: 'rgba(255,226,150,.55)' },
};
function paintDen(c, p) {
  const v = c.createLinearGradient(0, 0, 0, 470); v.addColorStop(0, p.void[0]); v.addColorStop(1, p.void[1]); c.fillStyle = v; c.fillRect(0, 0, W, 480);
  // round opening high above (moonlight / heaven light)
  c.save(); c.translate(360, 40); c.scale(1, 0.3); glow(c, 0, 0, 200, p.beam.replace(/[\d.]+\)$/, '0.9)')); c.restore();
  ink(c, ell(360, 40, 120, 30), { fill: p === PAL.gold ? '#fff2c4' : '#33405e', line: 3 });
  for (let i = -3; i <= 3; i++) lines(c, [[360 + i * 30, 12 + Math.abs(i) * 1.5], [360 + i * 30, 68 - Math.abs(i) * 1.5]], INK, 3); // grate bars
  // stone back wall
  const R = rng(3);
  c.fillStyle = p.mortar; c.fillRect(0, 470, W, 440);
  for (let row = 0; row < 9; row++) {
    const y = 470 + row * 49, off = (row % 2) * 45;
    for (let x = -off; x < W; x += 90) {
      const w = 84 + R() * 6, h = 44, sh = R();
      const path = new Path2D(); path.roundRect(x + 3, y + 3, w - 4, h - 4, 8);
      c.fillStyle = sh < 0.3 ? p.wallD : sh > 0.8 ? p.wallL : p.wall; c.fill(path);
      c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2; c.stroke(path);
      c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 10, y + 8); c.lineTo(x + w - 14, y + 8); c.stroke();
      if (R() < 0.25) { c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1.4; c.beginPath(); const cx0 = x + 20 + R() * 40; c.moveTo(cx0, y + 6); c.lineTo(cx0 + 8, y + 20); c.lineTo(cx0 + 2, y + 34); c.stroke(); }
    }
  }
  const top = c.createLinearGradient(0, 470, 0, 640); top.addColorStop(0, 'rgba(0,0,0,.75)'); top.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = top; c.fillRect(0, 470, W, 170);
  // side rock walls (right one is the climbing face, with handholds)
  for (const side of [0, 1]) {
    const x0 = side ? 664 : 0, x1 = side ? W : 46;
    ink(c, P(side ? [['M', W + 5, 520], ['L', 676, 540], ['C', 664, 640, 680, 720, 666, 800], ['C', 660, 860, 670, 900, 664, G + 30], ['L', W + 5, G + 30], ['Z']] : [['M', -5, 540], ['L', 40, 560], ['C', 52, 650, 36, 740, 46, 820], ['C', 52, 880, 40, 920, 46, G + 30], ['L', -5, G + 30], ['Z']]),
      { fill: p.wallD, shade: p.mortar, shadeFn: (x) => x.fillRect(x0 + (side ? 30 : 0), 500, 26, 500), line: 3 });
  }
  for (const [hx, hy] of [[680, 870], [690, 820], [676, 772], [688, 724], [678, 676]]) ink(c, P([['M', hx - 12, hy], ['Q', hx, hy - 9, hx + 14, hy - 2], ['L', hx + 12, hy + 5], ['Q', hx, hy + 2, hx - 12, hy + 6], ['Z']]), { fill: p.wallL, line: 2.2 });
  // floor
  const f = c.createLinearGradient(0, 900, 0, H); f.addColorStop(0, p.floor[0]); f.addColorStop(1, p.floor[1]); c.fillStyle = f; c.fillRect(0, 902, W, H - 902);
  c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 900, W, 5);
  const R2 = rng(8); for (let i = 0; i < 70; i++) { const x = R2() * W, y = 912 + Math.pow(R2(), 1.4) * 360; c.fillStyle = `rgba(0,0,0,${0.12 + R2() * 0.12})`; c.fill(ell(x, y, 3 + R2() * 6, 1.4 + R2() * 1.6)); }
  // pebbles + old bones
  for (const [x, y, r] of [[90, 1012, 9], [612, 1040, 11], [300, 1100, 7], [470, 1120, 8]]) ink(c, ell(x, y, r, r * 0.6), { fill: p.wall, line: 2 });
  const bone = (x, y, a, len) => { c.save(); c.translate(x, y); c.rotate(a); ink(c, P([['M', -len / 2, -2.5], ['L', len / 2, -2.5], ['L', len / 2, 2.5], ['L', -len / 2, 2.5], ['Z']]), { fill: '#e8dcc0', line: 2 }); for (const s of [-1, 1]) { ink(c, ell(s * len / 2, -3, 4.5, 4.5), { fill: '#e8dcc0', line: 2 }); ink(c, ell(s * len / 2, 3, 4.5, 4.5), { fill: '#e8dcc0', line: 2 }); } c.restore(); };
  bone(130, 1060, 0.3, 34); bone(560, 1110, -0.5, 28); bone(404, 1000, 0.1, 22);
  ink(c, P([['M', 230, 1150], ['C', 226, 1132, 250, 1124, 262, 1134], ['C', 270, 1142, 266, 1156, 254, 1158], ['L', 236, 1158], ['Z']]), { fill: '#e8dcc0', line: 2.2, detail: (x) => { x.fillStyle = INK; x.fill(ell(242, 1140, 3.2, 3.6)); x.fill(ell(254, 1140, 3, 3.4)); } }); // skull
  // torch brackets
  for (const tx of [120, 600]) { ink(c, P([['M', tx - 6, 640], ['L', tx + 6, 640], ['L', tx + 4, 690], ['L', tx - 4, 690], ['Z']]), { fill: '#5a3e26', line: 2.4 }); ink(c, P([['M', tx - 12, 628], ['L', tx + 12, 628], ['L', tx + 7, 644], ['L', tx - 7, 644], ['Z']]), { fill: '#3a3a40', line: 2.4 }); }
}
const DEN_N = offscreen((x) => paintDen(x, PAL.night)), DEN_G = offscreen((x) => paintDen(x, PAL.gold));
function torch(c, x, t) {
  const fl = Math.sin(t * 17 + x) * 2 + Math.sin(t * 29 + x * 2) * 1.5;
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, 612, 110 + fl * 3, 'rgba(255,150,60,.45)'); glow(c, x, 612, 40, 'rgba(255,220,140,.7)'); c.restore();
  ink(c, P([['M', x - 11, 630], ['C', x - 14, 612, x - 4 + fl, 600, x + fl * 0.6, 586], ['C', x + 6, 600, x + 15, 612, x + 11, 630], ['Z']]), { fill: '#ff9a2e', line: 2.2, detail: (q) => { q.fillStyle = '#ffe27a'; q.fill(P([['M', x - 5, 630], ['C', x - 6, 618, x + fl * 0.4, 608, x + fl * 0.3, 600], ['C', x + 4, 612, x + 6, 620, x + 5, 630], ['Z']])); } });
}

// ---------------------------------------------------------------- cards
const CARDS = [
  { t: 0.0, l1: 'WHO CAN', l2: [['SURVIVE THE LIONS?']] },
  { t: 3.2, l1: 'BOASTFUL SAYS', l2: [["I'LL FIGHT IT MYSELF."]] },
  { t: 6.8, l1: 'SCARED SAYS', l2: [["I'LL CLIMB OUT."]] },
  { t: 10.4, l1: 'THE LIONS', l2: [['CLOSED '], ['IN.', ...RED]] },
  { t: 13.4, l1: 'NOBODY SURVIVES', l2: [['THIS ALONE.']] },
  { t: 15.6, l1: 'THEN', l2: [['JESUS', ...GOLD], [' CAME DOWN.']] },
  { t: 18.8, l1: 'HE SHUT', l2: [["THE LIONS' MOUTHS."]] },
  { t: 22.4, l1: 'NOT BY STRENGTH.', l2: [['BY '], ['GRACE.', ...YEL]] },
  { t: 25.4, l1: 'IF HE SHUT YOUR LIONS', l2: [['TYPE '], ['"AMEN"', ...GOLD]], verse: 'DANIEL 6:22' },
];
let CARD_IMG = [];

// ---------------------------------------------------------------- timeline
function lionA(t) { // the hook lion: roars, pounces on BOASTFUL, blown back by the shockwave, lies down
  const s = { x: 372, y: G - 4, face: 1, crouch: 0.5, roar: 0, t };
  s.roar = sm(seg(t, 0.05, 0.25)) * (1 - sm(seg(t, 1.3, 1.6))) + 0.15 * Math.max(0, Math.sin(t * 2));
  if (t >= 3.5) s.face = lerp(1, -1, sm(seg(t, 3.5, 3.75)));
  if (t >= 4.2) { s.crouch = 1; s.roar = 0.4; }
  if (t >= 4.5) { const u = seg(t, 4.5, 4.9); s.x = lerp(372, 262, easeInOut(u)); s.y = G - 4 - Math.sin(u * Math.PI) * 90; s.crouch = 0; s.roar = 1; s.tilt = -0.2 * Math.sin(u * Math.PI); }
  if (t >= 4.9) { s.x = 262; s.y = G - 4; s.crouch = 0.25; s.roar = 0.55 + 0.45 * Math.max(0, Math.sin((t - 4.9) * 3.2)); }
  if (t >= 10.4) s.roar = sm(seg(t, 10.6, 10.8)) * (1 - sm(seg(t, 11.6, 11.9))) * 1 + 0.25;
  if (t >= 13.4) { s.crouch = lerp(0.25, 1, seg(t, 13.4, 14.4)); s.roar = 0.3; }
  if (t >= 14.8) { const u = clamp((t - 14.8) / 0.8) * 0.35 + Math.max(0, t - 15.6) * 0.03; s.x = lerp(262, 200, u); s.y = G - 4 - Math.sin(Math.min(1, u) * Math.PI) * 120; s.crouch = 0; s.roar = 1; s.tilt = -0.15; }
  if (t >= 17.4) { const u = seg(t, 17.4, 17.95); s.face = lerp(-1, 1, sm(seg(t, 17.6, 17.9))); s.x = lerp(s.x, 74, easeOut(u)); s.y = lerp(s.y, BACK, easeOut(u)) - Math.sin(u * Math.PI) * 40; s.scale = lerp(1, 0.74, easeOut(u)); s.roar = lerp(1, 0.7, u); s.tilt = lerp(-0.15, 0, u); }
  if (t >= 17.95) { s.x = 74; s.y = BACK; s.scale = 0.74; s.face = 1; s.roar = 0.6 * (1 - sm(seg(t, 18.9, 19.3))); s.crouch = 0.6 * (1 - seg(t, 18.9, 19.3)); s.lie = sm(seg(t, 19.3, 20.0)); s.sleep = sm(seg(t, 19.9, 20.3)); s.tilt = 0.05 * s.lie; }
  s.front = t >= 4.85 && t < 17.4; // drawn in front of the pinned BOASTFUL
  return s;
}
function lionB(t) { // the second lion: stalks SCARED
  const s = { x: 360, y: BACK, face: 1, scale: 0.72, alpha: 0, t, vis: t >= 10.2 };
  if (t >= 10.2) { const u = seg(t, 10.3, 11.7); s.alpha = sm(seg(t, 10.2, 10.6)); s.x = lerp(330, 468, u); s.y = lerp(BACK, G - 2, u); s.scale = lerp(0.72, 1, u); s.walk = u * 5 * Math.PI; s.roar = 0; }
  if (t >= 11.7) { s.x = 468; s.y = G - 2; s.scale = 1; s.walk = undefined; s.crouch = 0.4; s.roar = sm(seg(t, 11.9, 12.1)) * (1 - 0.5 * sm(seg(t, 12.9, 13.3))); }
  if (t >= 13.4) { s.crouch = lerp(0.4, 1, seg(t, 13.4, 14.4)); s.roar = 0.4; }
  if (t >= 14.8) { const u = clamp((t - 14.8) / 0.8) * 0.35 + Math.max(0, t - 15.6) * 0.03; s.x = lerp(468, 530, u); s.y = G - 2 - Math.sin(Math.min(1, u) * Math.PI) * 120; s.crouch = 0; s.roar = 1; s.tilt = -0.15; }
  if (t >= 17.4) { const u = seg(t, 17.4, 17.95); s.face = lerp(1, -1, sm(seg(t, 17.6, 17.9))); s.x = lerp(s.x, 648, easeOut(u)); s.y = lerp(s.y, BACK, easeOut(u)) - Math.sin(u * Math.PI) * 40; s.scale = lerp(1, 0.74, easeOut(u)); s.roar = lerp(1, 0.7, u); s.tilt = lerp(-0.15, 0, u); }
  if (t >= 17.95) { s.x = 648; s.y = BACK; s.scale = 0.74; s.face = -1; s.roar = 0.6 * (1 - sm(seg(t, 18.9, 19.3))); s.crouch = 0.6 * (1 - seg(t, 18.9, 19.3)); s.lie = sm(seg(t, 19.4, 20.1)); s.sleep = sm(seg(t, 20.0, 20.4)); s.tilt = -0.05 * s.lie; }
  return s;
}
function boastful(t) {
  const k = { ...BOASTFUL }, st = { x: 168, y: G, face: 1, rot: 0, shF: 2.75, elF: -0.4, shB: -0.4, elB: 1.9, tilt: -0.08, lean: -0.03 }; // spear raised, fist on hip
  st.shF = 2.75 + Math.sin(t * 2.2) * 0.06;
  if (t >= 3.4) { const u = seg(t, 3.4, 4.2); st.x = lerp(168, 196, sm(u)); st.walk = u * 3 * Math.PI; st.shF = lerp(2.75, 2.2, u); st.elF = lerp(-0.4, -0.9, u); st.lean = 0.06 * u; }
  if (t >= 4.3) { const u = seg(t, 4.3, 4.7); st.shF = lerp(2.2, 1.55, easeOut(u)); st.elF = lerp(-0.9, 0.05, easeOut(u)); st.lean = 0.12; } // thrust
  if (t >= 4.75) { st.spearBroken = true; k.expr = 'worried'; const u = seg(t, 4.75, 5.05); st.rot = lerp(0, -0.72, easeInOut(u)); st.shF = lerp(1.55, 2.6, u); st.elF = 0.5; st.shB = lerp(-0.4, -1.6, u); st.elB = 0.6; st.lean = 0; st.tilt = 0.12; }
  if (t >= 5.05) { st.shF = 2.6 + Math.sin(t * 9) * 0.15; st.shB = -1.6 + Math.sin(t * 8 + 1) * 0.2; }
  if (t >= 20.35) { const u = seg(t, 20.35, 20.9); st.rot = lerp(-0.72, 0, easeInOut(u)); st.shF = lerp(2.6, 2.3, u); st.elF = lerp(0.5, 0.1, u); st.shB = lerp(-1.6, -0.3, u); st.elB = 0.3; if (t > 20.7) k.expr = 'smile'; }
  if (t >= 20.9) { st.prop = false; const u = seg(t, 20.9, 21.3); st.shF = lerp(2.3, 0.35, sm(u)); st.elF = lerp(0.1, 0.4, u); st.shB = -0.35; st.tilt = lerp(0.12, -0.03, u); }
  if (t >= 22.6) { const u = seg(t, 22.6, 23.2); st.x = lerp(196, 222, sm(u)); }
  if (t >= 23.2) { st.shF = 0.9 + Math.sin(t * 3) * 0.06; st.elF = 0.4; st.shB = -0.6; st.elB = 0.2; }
  return { k, st };
}
function scared(t) {
  const k = { ...SCARED }, st = { x: 552 + Math.sin(t * 57) * 0.7, y: G, face: -1, rot: 0, shF: 0.4, elF: 2.85, shB: 0.4, elB: 2.4, tilt: 0.1, lean: 0.03 }; // hands to mouth, trembling
  if (t >= 6.9) { st.face = lerp(-1, 1, sm(seg(t, 6.9, 7.12))); const u = seg(t, 7.1, 7.7); st.x = lerp(552, 626, sm(u)) + Math.sin(t * 60) * 0.6; st.walk = u * 3 * Math.PI; st.shF = lerp(0.4, 2.9, u); st.elF = lerp(2.85, 0.3, u); st.shB = lerp(0.4, 2.7, u); st.elB = 0.4; }
  if (t >= 7.7) { // climbing: alternating reach
    const u = seg(t, 7.7, 8.8), ph = (t - 7.7) * 9; st.x = 630; st.y = G - 150 * easeInOut(u); st.shF = 2.9 + Math.sin(ph) * 0.25; st.shB = 2.7 - Math.sin(ph) * 0.25; st.elF = 0.3; st.elB = 0.4; st.walk = ph; st.tilt = -0.1; st.lean = -0.06;
  }
  if (t >= 8.8) { // slips
    k.expr = 'worried'; const u = seg(t, 8.85, 9.15); st.y = lerp(G - 150, G, u * u); st.shF = 3.0 + Math.sin(t * 30) * 0.3; st.shB = 2.2; st.rot = lerp(0, -0.25, u); st.walk = undefined;
  }
  if (t >= 9.15) { const u = seg(t, 9.15, 9.6); st.y = G; st.face = lerp(1, -1, sm(seg(t, 9.25, 9.45))); st.x = lerp(630, 598, u); st.rot = lerp(-0.25, 0.2, easeOut(u)); st.shF = lerp(3.0, 2.1, u); st.elF = lerp(0.3, 1.5, u); st.shB = lerp(2.2, 1.8, u); st.elB = 1.2; st.tilt = 0.15; }
  if (t >= 9.6) { st.shF = 2.1 + Math.sin(t * 11) * 0.05; st.x = 598 + Math.sin(t * 50) * 0.8; }
  if (t >= 21.7) { const u = seg(t, 21.7, 22.15); st.rot = lerp(0.2, 0, easeInOut(u)); st.shF = lerp(2.1, 2.3, u); st.elF = lerp(1.5, 0.1, u); st.shB = lerp(1.8, -0.2, u); st.elB = 0.3; if (t > 22.0) k.expr = 'smile'; }
  if (t >= 22.15) { const u = seg(t, 22.3, 23.0); st.x = lerp(598, 522, sm(u)); if (u > 0 && u < 1) st.walk = u * 3 * Math.PI; st.shF = lerp(2.3, 0.6, sm(seg(t, 22.15, 22.6))); st.elF = lerp(0.1, 1.7, sm(seg(t, 22.15, 22.6))); st.shB = 0.5; st.elB = 1.8; st.tilt = 0.02; }
  if (t >= 23.0) { st.shF = 0.8 + Math.sin(t * 3 + 2) * 0.06; st.elF = 1.6; st.shB = 0.6; st.elB = 1.8; }
  return { k, st };
}
function jesus(t) {
  const st = { x: 360, y: G, face: 1, shF: 0.6, elF: 0.3, shB: -0.6, elB: -0.3, tilt: 0.02, vis: t >= 15.8 };
  if (t < 17.4) st.y = lerp(G - 760, G, easeOut(seg(t, 15.9, 17.4)));
  const walkTo = (t0, t1, x0, x1) => { const u = seg(t, t0, t1); st.x = lerp(x0, x1, sm(u)); if (t > t0 && t < t1) st.walk = u * Math.max(2, Math.round(Math.abs(x1 - x0) / 20)) * Math.PI; };
  const flip = (t0, from, to) => { if (t >= t0) st.face = lerp(from, to, sm(seg(t, t0, t0 + 0.22))); };
  if (t >= 18.85) { const u = seg(t, 18.85, 19.2), d = seg(t, 19.6, 19.85); st.shF = lerp(0.6, 2.75, easeOut(u)) - lerp(0, 2.15, d); st.elF = lerp(0.3, -0.2, u); st.shB = lerp(-0.6, -1.0, u) + lerp(0, 0.4, d); } // hand raised: "shut"
  if (t >= 19.6) { flip(19.6, 1, -1); walkTo(19.82, 20.3, 360, 268); const r = seg(t, 20.25, 20.4), p = seg(t, 20.4, 20.9); st.shF = 0.6 + lerp(0, 0.4, r) + lerp(0, 0.9, p); st.elF = 0.2; st.lean = lerp(0, 0.24, r) - lerp(0, 0.2, p); }
  if (t >= 20.95) { flip(20.95, -1, 1); walkTo(21.15, 21.62, 268, 500); const r = seg(t, 21.6, 21.75), p = seg(t, 21.75, 22.15); st.shF = 0.6 + lerp(0, 0.4, r) + lerp(0, 0.9, p); st.elF = 0.2; st.lean = lerp(0, 0.2, r) - lerp(0, 0.16, p); }
  if (t >= 22.2) { flip(22.2, 1, -1); walkTo(22.4, 22.95, 500, 368); st.shF = lerp(1.9, 0.6, seg(t, 22.2, 22.5)); st.lean = lerp(0.04, 0, seg(t, 22.2, 22.5)); }
  if (t >= 22.95) { flip(22.95, -1, 1); st.shF = 0.95 + Math.sin(t * 2.4) * 0.05; st.elF = 0.35; st.shB = -0.95; st.elB = -0.35; }
  return { k: CAST.jesus, st };
}
function hearts(t) {
  return {
    b: t < 4.8 ? 3 : t < 5.3 ? 2 : t < 20.9 ? 1 : 3,
    s: t < 9.15 ? 3 : t < 12.05 ? 2 : t < 22.2 ? 1 : 3,
  };
}

// ---------------------------------------------------------------- FX
const SHAKES = [[0.12, 9, 0.5], [4.85, 7, 0.35], [9.15, 6, 0.3], [12.0, 5, 0.35], [10.65, 4, 0.3], [17.4, 8, 0.45], [23.0, 6, 0.3]];
const PUNCH = [[0.12, 0.07, 0.45, 372, 820], [4.75, 0.09, 0.4, 230, 800], [9.15, 0.06, 0.35, 610, 860], [12.0, 0.05, 0.35, 520, 820], [17.4, 0.08, 0.5, 360, 820]];
function punchAt(t) { let z = 1, fx = 360, fy = 800; for (const [t0, a, d, x, y] of PUNCH) { const u = t - t0; if (u < 0 || u > d) continue; const k = a * Math.pow(1 - u / d, 2); if (k > z - 1) { z = 1 + k; fx = x; fy = y; } } return [z, fx, fy]; }
function shakeAt(t) { let x = 0, y = 0; for (const [t0, amp, d] of SHAKES) { const a = t - t0; if (a < 0 || a > d) continue; const k = amp * (1 - a / d); x += Math.sin(a * 71) * k; y += Math.cos(a * 53) * k * 0.7; } return [x, y]; }
function roarLines(c, x, y, dir, a) { if (a < 0.6) return; c.save(); c.globalAlpha = (a - 0.6) / 0.4; for (let i = -2; i <= 2; i++) { const ang = i * 0.28; lines(c, [[x + dir * Math.cos(ang) * 30, y + Math.sin(ang) * 30], [x + dir * Math.cos(ang) * 62, y + Math.sin(ang) * 62]], '#ffffff', 3.4); } c.restore(); }
function dust(c, x, y, age, size = 1) { if (age < 0 || age > 0.8) return; const R = rng(Math.round(x + y)), a = 1 - age / 0.8; for (let i = 0; i < 9; i++) { const dx = (R() - 0.5) * 2, r = (10 + R() * 14) * size * (0.6 + age), px = x + dx * (40 + age * 90) * size, py = y - 6 - R() * 18 * size - age * 20; c.globalAlpha = a * 0.75; ink(c, ell(px, py, r, r * 0.7), { fill: '#b59a76', line: 2 }); } c.globalAlpha = 1; }
function impactStar(c, x, y, age) { if (age < 0 || age > 0.25) return; const s = 1 + age * 3; c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = 1 - age / 0.25; const p = []; for (let i = 0; i < 16; i++) { const r = i % 2 ? 10 : 26, a = (i / 16) * Math.PI * 2; p.push([i ? 'L' : 'M', Math.cos(a) * r, Math.sin(a) * r]); } p.push(['Z']); ink(c, P(p), { fill: '#fff3b0', line: 2.4 }); c.restore(); }
function zzz(c, x, y, t, a) { if (a <= 0) return; c.save(); c.font = '900 22px Barlow'; c.textAlign = 'center'; c.lineJoin = 'round'; for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; c.globalAlpha = a * Math.sin(u * Math.PI); const px = x + u * 26, py = y - u * 50, fs = 14 + u * 10; c.font = `900 ${fs}px Barlow`; c.lineWidth = 4; c.strokeStyle = INK; c.strokeText('Z', px, py); c.fillStyle = '#ffffff'; c.fillText('Z', px, py); } c.restore(); }
function sweat(c, x, y, t) { for (let i = 0; i < 3; i++) { const u = (t * 1.1 + i / 3) % 1, px = x + (i - 1) * 30, py = y + u * 40; c.globalAlpha = 1 - u; ink(c, P([['M', px, py - 8], ['C', px + 5, py, px + 4.5, py + 5.5, px, py + 5.5], ['C', px - 4.5, py + 5.5, px - 5, py, px, py - 8], ['Z']]), { fill: '#c1dafa', line: 1.8 }); } c.globalAlpha = 1; }
function tremble(c, x, y) { lines(c, [[[x - 58, y - 10], [x - 64, y, x - 58, y + 10]], [[x - 67, y - 14], [x - 74, y, x - 67, y + 14]], [[x + 58, y - 10], [x + 64, y, x + 58, y + 10]], [[x + 67, y - 14], [x + 74, y, x + 67, y + 14]]], '#e8eef8', 2); }
function spearPiece(c, t) { // the snapped spear head flies and lands; later the broken shaft lies by BOASTFUL
  if (t >= 4.75) { const u = seg(t, 4.75, 5.4), x = lerp(250, 330, u), y = lerp(780, G + 18, u) - Math.sin(u * Math.PI) * 120, a = lerp(-1, 6, u);
    c.save(); c.translate(x, y); c.rotate(u < 1 ? a : 6.1); c.lineCap = 'round'; c.beginPath(); c.moveTo(-40, 0); c.lineTo(0, 0); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(); c.strokeStyle = '#9a6a3a'; c.lineWidth = 4; c.stroke(); spearTip(c, [0, 0], 0); c.restore(); }
  if (t >= 20.9) { const u = seg(t, 20.9, 21.2); c.save(); c.translate(lerp(214, 232, u), lerp(G - 110, G + 14, u * u)); c.rotate(lerp(-1.2, 0.15, u)); c.lineCap = 'round'; c.beginPath(); c.moveTo(-34, 0); c.lineTo(26, 0); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(); c.strokeStyle = '#9a6a3a'; c.lineWidth = 4; c.stroke(); c.restore(); }
}
function heartIcon(c, x, y, col) { c.save(); c.translate(x, y); c.scale(1.35, 1.35); c.translate(-x, -y); ink(c, P([['M', x, y + 8], ['C', x - 14, y - 2, x - 10, y - 12, x - 4, y - 10], ['C', x - 1, y - 9, x, y - 6, x, y - 5], ['C', x, y - 6, x + 1, y - 9, x + 4, y - 10], ['C', x + 10, y - 12, x + 14, y - 2, x, y + 8], ['Z']]), { fill: col, line: 2, stroke: '#000' }); c.restore(); }
function changeAge(t, key) { const n = hearts(t)[key]; let a = 0; while (a < 0.3 && hearts(t - a - 1 / FPS)[key] === n) a += 1 / FPS; return a; }
function hud(c, t) {
  const hs = hearts(t), lanes = [{ key: 'b', label: 'BOASTFUL', x: 178, color: '#ff9a8a' }, { key: 's', label: 'SCARED', x: 548, color: '#8fe3e0' }];
  if (t >= 17.5) lanes.splice(1, 0, { key: 'j', label: 'JESUS', x: 362, color: '#fdf8e0', pop: t - 17.5 });
  c.save(); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  for (const L of lanes) {
    c.save(); const lp = L.pop !== undefined ? (L.pop < 0.2 ? lerp(0.2, 1.15, easeOut(L.pop / 0.2)) : lerp(1.15, 1, sm(seg(L.pop, 0.2, 0.32)))) : 1;
    c.translate(L.x, 410); c.scale(lp, lp); c.translate(-L.x, -410);
    c.font = '800 28px Barlow'; c.lineWidth = 5; c.strokeStyle = '#05070d'; c.strokeText(L.label, L.x, 397); c.fillStyle = L.color; c.fillText(L.label, L.x, 397);
    if (L.key === 'j') { c.font = '900 34px Barlow'; c.lineWidth = 5.5; c.strokeStyle = '#000'; c.strokeText('∞', L.x + 10, 432); c.fillStyle = '#ffe9a0'; c.fillText('∞', L.x + 10, 432); heartIcon(c, L.x - 16, 420, '#ffd367'); c.restore(); continue; }
    const n = hs[L.key], age = changeAge(t, L.key), hit = age < 0.3 && t > 1 && hearts(t - 0.31)[L.key] > n, ps = age < 0.15 && t > 1 ? lerp(1.4, 1, age / 0.15) : 1, sh = hit ? Math.sin(t * 90) * 4 * (1 - age / 0.3) : 0;
    for (let i = 0; i < 3; i++) { const hx = L.x - 32 + i * 32 + sh, filled = i < n; c.save(); if (i === n - 1 || (hit && i === n)) { c.translate(hx, 424); c.scale(ps, ps); c.translate(-hx, -424); } heartIcon(c, hx, 424, filled ? '#ff4b5c' : '#3a2a30'); c.restore(); }
    c.restore();
  }
  c.restore();
}
function ctaOverlay(c, t) { // unskippable comment CTA: pulsing comment bubble + bouncing arrow toward the comment button
  const a = sm(seg(t, 25.5, 25.8)) * (1 - sm(seg(t, 27.6, 27.85))); if (a <= 0) return;
  const bounce = Math.abs(Math.sin((t - 25.5) * 6)) * 14, pulse = 1 + 0.08 * Math.sin((t - 25.5) * 12), pop = t < 25.8 ? lerp(0.3, 1.1, easeOut(seg(t, 25.5, 25.72))) : 1;
  c.save(); c.globalAlpha = a; c.translate(360, 560); c.scale(pop * pulse, pop * pulse);
  ink(c, P([['M', -110, -46], ['Q', -110, -66, -90, -66], ['L', 90, -66], ['Q', 110, -66, 110, -46], ['L', 110, 22], ['Q', 110, 42, 90, 42], ['L', -20, 42], ['L', -46, 70], ['L', -42, 42], ['L', -90, 42], ['Q', -110, 42, -110, 22], ['Z']]), { fill: '#ffffff', line: 5, detail: (x) => { x.fillStyle = 'rgba(0,0,0,.06)'; x.fillRect(-110, 10, 220, 32); } });
  c.font = '900 54px Barlow'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1a0d08'; c.fillText('AMEN', 0, -10);
  c.restore();
  c.save(); c.globalAlpha = a; c.translate(640, 1020 + bounce);
  ink(c, P([['M', -14, -70], ['L', 14, -70], ['L', 14, -20], ['L', 34, -20], ['L', 0, 16], ['L', -34, -20], ['L', -14, -20], ['Z']]), { fill: '#ffd367', line: 4 });
  c.restore();
}

function embers(c, t, gold) { // torch embers rising + dust motes drifting in the light beam
  const R = rng(77);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) { const tx = R() < 0.5 ? 120 : 600, sp = 40 + R() * 50, ph = R() * 10, u = ((t * sp / 260) + ph) % 1, x = tx + Math.sin((t + ph) * 2.2) * 14 + (R() - 0.5) * 40, y = 600 - u * 260; c.globalAlpha = (1 - u) * 0.9; c.fillStyle = gold > 0.5 ? '#fff1b0' : '#ffb050'; c.fill(ell(x, y, 1.6 + R(), 1.6 + R())); }
  for (let i = 0; i < 34; i++) { const ph = R() * 50, x = 360 + (R() - 0.5) * 300 + Math.sin(t * 0.6 + ph) * 18, y = 480 + ((R() * 420 + t * (8 + R() * 10)) % 420); c.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(t + ph)); c.fillStyle = gold > 0.5 ? '#ffe9a8' : '#c8d6ff'; c.fill(ell(x, y, 1.2, 1.2)); }
  c.restore();
}
function speedLines(c, t, x, y, a) { if (a <= 0) return; const R = rng(Math.floor(t * 20)); c.save(); c.globalAlpha = a; c.strokeStyle = '#ffffff'; for (let i = 0; i < 40; i++) { const ang = R() * Math.PI * 2, r0 = 260 + R() * 120, r1 = r0 + 160 + R() * 300; c.lineWidth = 1 + R() * 3; c.beginPath(); c.moveTo(x + Math.cos(ang) * r0, y + Math.sin(ang) * r0); c.lineTo(x + Math.cos(ang) * r1, y + Math.sin(ang) * r1); c.stroke(); } c.restore(); }
function grade(c, t, gold) { // cinematic grade: cool shadows / warm light, strong vignette
  const v = c.createRadialGradient(360, 760, 260, 360, 760, 820); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(${gold > 0.5 ? '40,10,0' : '0,4,20'},${0.55 - gold * 0.15})`); c.fillStyle = v; c.fillRect(0, 0, W, H);
  c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = gold > 0.01 ? `rgba(255,170,60,${0.35 * gold})` : 'rgba(0,0,0,0)'; c.fillRect(0, 0, W, H); c.fillStyle = `rgba(40,90,160,${0.3 * (1 - gold)})`; c.fillRect(0, 0, W, H); c.restore();
}
function impactFrame(c, t) { for (const t0 of [4.75, 17.4]) if (t >= t0 && t < t0 + 3 / FPS) { c.save(); c.globalCompositeOperation = 'difference'; c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.restore(); } }
// ---------------------------------------------------------------- frame
let FRAME0 = null;
function person(o) { const { k, st } = o; if (!st.rot) return drawChar(c, k, st); c.save(); c.translate(st.x, st.y); c.rotate(st.rot); drawChar(c, k, { ...st, x: 0, y: 0 }); c.restore(); }
function drawWorld(t) {
  const gold = sm(seg(t, 15.8, 17.1)), [sx0, sy0] = shakeAt(t), [z, zx, zy] = punchAt(t), sx = sx0 + zx * (1 - z), sy = sy0 + zy * (1 - z);
  c.setTransform(z, 0, 0, z, sx * S, sy * S); c.drawImage(DEN_N, 0, 0);
  if (gold > 0) { c.globalAlpha = gold; c.drawImage(DEN_G, 0, 0); c.globalAlpha = 1; }
  c.setTransform(S * z, 0, 0, S * z, sx * S, sy * S);
  torch(c, 120, t); torch(c, 600, t); embers(c, t, gold);
  const J = jesus(t), Bf = boastful(t), Sc = scared(t), LA = lionA(t), LB = lionB(t);
  c.save(); c.globalCompositeOperation = 'lighter';
  c.save(); c.translate(360, 40); c.scale(0.6, 1); const beam = c.createLinearGradient(0, 0, 0, 900); beam.addColorStop(0, `rgba(170,190,240,${0.22 + gold * 0.3})`); beam.addColorStop(1, 'rgba(170,190,240,0)'); c.fillStyle = beam; c.beginPath(); c.moveTo(-110, 0); c.lineTo(110, 0); c.lineTo(260, 900); c.lineTo(-260, 900); c.fill(); c.restore();
  if (t > 15.8) { const a = sm(seg(t, 15.8, 16.4)) * (1 - 0.6 * seg(t, 17.6, 18.6)); const g = c.createLinearGradient(J.st.x - 70, 0, J.st.x + 70, 0); g.addColorStop(0, 'rgba(255,220,140,0)'); g.addColorStop(0.5, `rgba(255,228,160,${0.45 * a})`); g.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = g; c.fillRect(J.st.x - 70, 0, 140, J.st.y); glow(c, J.st.x, J.st.y - 150, 160, `rgba(255,220,140,${0.4 * a})`); }
  if (t > 17.2) { c.save(); c.translate(J.st.x, J.st.y + 4); c.scale(1, 0.24); glow(c, 0, 0, 110, 'rgba(255,214,120,.75)'); c.restore(); }
  c.restore();
  // depth-sorted drawing
  const list = [];
  const lionItem = (L, sortY) => ({ y: sortY, draw: () => { if (L.vis === false) return; c.save(); if (L.alpha !== undefined) c.globalAlpha = L.alpha; drawLion(c, L); c.restore(); } });
  list.push(lionItem(LA, LA.front ? G + 1 : LA.y - 0.5));
  list.push(lionItem(LB, LB.y - 0.5));
  list.push({ y: G - 0.2, draw: () => person(Bf) });
  list.push({ y: G - 0.1, draw: () => person(Sc) });
  if (J.st.vis) list.push({ y: J.st.y, draw: () => drawChar(c, J.k, { ...J.st, y: J.st.y + (t > 17.4 ? Math.sin(t * 3) : 0) }) });
  list.sort((a, b) => a.y - b.y).forEach((o) => o.draw());
  // FX
  const lionMouth = (L) => [L.x + (L.face > 0 ? 1 : -1) * 150 * (L.scale || 1), L.y - (100 + (L.crouch || 0) * 0) * (L.scale || 1)];
  if (LA.roar > 0.6) { const [mx, my] = lionMouth(LA); roarLines(c, mx, my, Math.sign(LA.face) || 1, LA.roar); }
  if (LB.vis && LB.roar > 0.6) { const [mx, my] = lionMouth(LB); roarLines(c, mx, my, Math.sign(LB.face) || 1, LB.roar); }
  impactStar(c, 214, 800, t - 4.75); impactStar(c, 610, G - 20, t - 9.15);
  dust(c, 262, G, t - 4.9, 1.1); dust(c, 620, G, t - 9.15, 1); dust(c, 74, BACK, t - 17.95, 0.8); dust(c, 648, BACK, t - 17.95, 0.8); dust(c, 360, G, t - 17.4, 1.4);
  spearPiece(c, t);
  if (t < 6.8 || (t > 9.6 && t < 21.7)) tremble(c, Sc.st.x + (Sc.st.rot ? 30 : 0), 700 + (Sc.st.rot ? 30 : 0));
  if (t > 9.6 && t < 21.7) sweat(c, Sc.st.x + 50, 640, t);
  if (t > 5.2 && t < 20.3) sweat(c, 100, 770, t + 0.4);
  burst(c, 360, G - 10, t - 17.4);
  zzz(c, 168, BACK - 80, t, sm(seg(t, 20.3, 20.8))); zzz(c, 536, BACK - 80, t + 0.5, sm(seg(t, 20.4, 20.9)));
  badge(c, 210, 606, 'SAFE', '#5bbf6a', t - 20.9);
  badge(c, 540, 606, 'SAVED', '#4aa8d8', t - 22.2);
  graceStamp(c, t, 23.0, 500);
  speedLines(c, t, 300, 820, t > 4.45 && t < 4.95 ? 0.85 : 0);
  speedLines(c, t, 360, 800, t > 14.8 && t < 17.4 ? 0.55 * sm(seg(t, 14.8, 15.0)) : 0);
  speedLines(c, t, 360, 700, t > 16.6 && t < 17.45 ? 0.7 : 0);
  // slow-mo vignette during the pounce
  if (t > 14.8 && t < 17.5) { const a = sm(seg(t, 14.8, 15.1)) * (1 - sm(seg(t, 17.3, 17.5))) * 0.55; const v = c.createRadialGradient(360, 760, 200, 360, 760, 700); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = v; c.fillRect(0, 0, W, H); }
  grade(c, t, gold); impactFrame(c, t);
  if (t > 17.38 && t < 17.6) { c.fillStyle = `rgba(255,245,210,${0.85 * (1 - seg(t, 17.38, 17.6))})`; c.fillRect(0, 0, W, H); } // landing flash
}
function renderFrame(f, fmt = 'png', q = 0.95) {
  const t = (f % (DUR * FPS)) / FPS;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W * S, H * S);
  drawWorld(t);
  c.setTransform(S, 0, 0, S, 0, 0); hud(c, t); ctaOverlay(c, t);
  c.setTransform(1, 0, 0, 1, 0, 0);
  const [ci, ca, cb] = cardLayer(t, CARDS);
  if (ca > 0) { c.save(); c.globalAlpha = ca; if (cb > 0.01) c.filter = `blur(${cb * 10 * S}px)`; c.drawImage(CARD_IMG[ci], 0, 0); c.restore(); }
  if (FRAME0 && t > DUR - 0.3) { c.globalAlpha = sm(seg(t, DUR - 0.3, DUR)); c.drawImage(FRAME0, 0, 0); c.globalAlpha = 1; }
  return fmt === 'none' ? '' : out.toDataURL(fmt === 'jpeg' ? 'image/jpeg' : 'image/png', q);
}
window.renderFrame = renderFrame;
window.renderThumbArt = () => { // reference-style thumbnail: saturated sunburst, huge close-up cast, one clear emotion, no text
  c.setTransform(S, 0, 0, S, 0, 0); c.clearRect(0, 0, W, H);
  const g = c.createRadialGradient(360, 470, 20, 360, 560, 900); g.addColorStop(0, '#fff3b0'); g.addColorStop(0.18, '#ffc247'); g.addColorStop(0.42, '#ff6a2c'); g.addColorStop(0.7, '#c21f4f'); g.addColorStop(1, '#3a0d4f');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.globalCompositeOperation = 'soft-light'; c.translate(360, 470); for (let i = 0; i < 24; i++) { c.rotate(Math.PI / 12); c.fillStyle = i % 2 ? 'rgba(255,255,255,.35)' : 'rgba(120,0,60,.25)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-90, -1400); c.lineTo(90, -1400); c.fill(); } c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 360, 470, 330, 'rgba(255,236,170,.9)'); c.restore();
  // den arch silhouette + grate light
  c.fillStyle = '#2a0a33'; c.fill(P([['M', 0, 1280], ['L', 0, 980], ['C', 120, 940, 220, 1010, 360, 1000], ['C', 500, 990, 600, 930, 720, 970], ['L', 720, 1280], ['Z']]));
  c.fillStyle = 'rgba(40,8,50,.85)'; for (const x of [40, 680]) { c.beginPath(); c.moveTo(x - 40, 1280); c.lineTo(x - 30, 700); c.quadraticCurveTo(x, 680, x + 30, 700); c.lineTo(x + 40, 1280); c.fill(); }
  // Jesus descending, arms open, big
  drawChar(c, CAST.jesus, { x: 360, y: 810, scale: 1.75, shF: 1.75, elF: 0.35, shB: -1.75, elB: -0.35, tilt: 0.02 });
  // roaring lion, huge, bottom-left
  drawLion(c, { x: -60, y: 1290, scale: 2.45, face: 1, roar: 1, crouch: 0.2, tilt: -0.12, t: 1.3 });
  roarLines(c, 420, 980, 1, 1);
  // SCARED, huge close-up, bottom-right, crying + sweat
  drawChar(c, { ...SCARED, expr: 'worried' }, { x: 610, y: 1390, scale: 2.35, face: -1, shF: 0.4, elF: 2.85, shB: 0.4, elB: 2.4, tilt: 0.12 });
  for (const [x, y, sc] of [[505, 720, 2.2], [690, 700, 1.7]]) ink(c, P([['M', x, y - 9 * sc], ['C', x + 6 * sc, y, x + 5 * sc, y + 6 * sc, x, y + 6 * sc], ['C', x - 5 * sc, y + 6 * sc, x - 6 * sc, y, x, y - 9 * sc], ['Z']]), { fill: '#bfe2ff', line: 3 });
  tremble(c, 600, 820); lines(c, [[[470, 700], [458, 720, 470, 740]], [[455, 692], [440, 720, 455, 748]]], '#ffffff', 4);
  // broken spear + helmet on the floor = BOASTFUL already down
  c.save(); c.translate(430, 1210); c.rotate(-0.25); c.lineCap = 'round'; c.beginPath(); c.moveTo(-60, 0); c.lineTo(50, 0); c.strokeStyle = INK; c.lineWidth = 14; c.stroke(); c.strokeStyle = '#9a6a3a'; c.lineWidth = 8; c.stroke(); c.restore();
  const v = c.createRadialGradient(360, 640, 380, 360, 640, 900); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(30,0,30,.55)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  return out.toDataURL('image/jpeg', 0.95);
};
window.renderThumb = (t = 15.3) => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W * S, H * S); drawWorld(t); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(CARD_IMG[0], 0, 0); return out.toDataURL('image/jpeg', 0.95); };
await document.fonts.load('600 38px Barlow'); await document.fonts.load('900 56px Barlow'); await document.fonts.load('800 28px Barlow'); await document.fonts.load('800 25px Barlow'); await document.fonts.ready;
CARD_IMG = CARDS.map((cd) => offscreen((x) => paintCard(x, cd)));
renderFrame(0, 'none'); FRAME0 = document.createElement('canvas'); FRAME0.width = W * S; FRAME0.height = H * S; FRAME0.getContext('2d').drawImage(out, 0, 0);
window.ready = window.ok = true;
