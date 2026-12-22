// "WHO CAN / BEAT THE GIANT?" — Mercy Stick look, pure Canvas2D, 720×1280 design at S = 1.5, 60 fps, 28 s loop.
// hook (stomp) → PROUD swings a sword too big and is kicked away → AFRAID hides, the rock is smashed → the giant laughs →
// club raised, slow-mo → Jesus comes down (dusk → gold) → one small stone → the giant topples → he lifts both → GRACE → CTA.
import { INK, P, ell, ink, lines, glow, rng, clamp, lerp, easeOut, easeInOut } from './paint.js';
import { drawChar, CAST } from './char2d.js';
import { drawGiant } from './giant2d.js';
import { RED, GOLD, YEL, paintCard, cardLayer, burst, badge, graceStamp } from './kit2d.js';

const W = 720, H = 1280, S = 1.5, FPS = 60, DUR = 28, G = 968, BACK = 900;
const out = document.getElementById('out'), c = out.getContext('2d');
const seg = (t, a, b) => clamp((t - a) / (b - a)), sm = (u) => u * u * (3 - 2 * u);
function offscreen(draw) { const cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S; const x = cv.getContext('2d'); x.scale(S, S); draw(x); return cv; }

// ---------------------------------------------------------------- new cast (new outfits)
const base = { strap: '#6a4a30', sandal: '#5e432c', sleeve: 0.55, sleeveW0: 21, sleeveW1: 22, sleeveW2: 27, handF: 'fist', handB: 'open', skin: '#f6d6b8', skinShade: '#e2b893', skinDeep: '#bd916d' };
const PROUD = { // emerald tunic, gold sash, gold circlet, black curls, oversized sword
  ...base, robe: '#2f8a5a', robeShade: '#226a44', robeDeep: '#184e32', fold: '#1c5a3a', rim: 'rgba(170,255,200,.4)', sleeve: 0.4, expr: 'smug', hairC: '#1f1a22', hairD: '#120e14', hairL: '#4a4352',
  hairDraw(c, fx, fy, k) {
    const bumps = [[fx - 4, fy - 14, 25]]; for (let a = 0.7 * Math.PI; a <= 2.3 * Math.PI; a += 0.32) bumps.push([fx - 4 + Math.cos(a) * 24, fy - 14 + Math.sin(a) * 21, 8.5]);
    c.fillStyle = INK; for (const [x, y, r] of bumps) c.fill(ell(x, y, r + 2.4, r + 2.4)); c.fillStyle = k.hairC; for (const [x, y, r] of bumps) c.fill(ell(x, y, r, r));
    for (const [x, y, r] of bumps) if (r < 10) lines(c, [[x - 3, y], [x, y - 3, x + 3, y]], k.hairL, 1.3);
  },
  hairFront(c, fx, fy, k) {
    ink(c, P([['M', fx - 24, fy - 22], ['C', fx - 10, fy - 30, fx + 12, fy - 30, fx + 24, fy - 22], ['L', fx + 23, fy - 16], ['C', fx + 12, fy - 23, fx - 10, fy - 23, fx - 24, fy - 16], ['Z']]), { fill: '#f0c040', line: 2.2, detail: (x) => { x.fillStyle = '#e03050'; x.fill(ell(fx + 2, fy - 22.5, 3.2, 3.2)); lines(x, [[fx - 20, fy - 22], [fx, fy - 27, fx + 20, fy - 22]], '#fff2a8', 1.2); } });
  },
  paintBody(c) {
    ink(c, P([['M', -22, -196], ['L', -12, -200], ['L', 24, -128], ['L', 14, -124], ['Z']]), { fill: '#f0c040', shade: '#c09020', shadeFn: (x) => x.fillRect(14, -150, 12, 30), detail: (x) => lines(x, [[[-16, -196], [18, -128]]], '#fff2a8', 1.2) });
    ink(c, P([['M', -27, -134], ['Q', -2, -128, 24, -136], ['L', 24.5, -126], ['Q', -2, -118, -27.5, -124], ['Z']]), { fill: '#3a2a1a', line: 2, detail: (x) => { ink(x, ell(-2, -128, 5, 5), { fill: '#f0c040', line: 2 }); } });
  },
  hemDetail(x) { x.fillStyle = '#f0c040'; x.fill(P([['M', -40, -28], ['Q', -2, -20, 36, -28], ['L', 36, -20], ['Q', -2, -12, -40, -20], ['Z']])); lines(x, [[-40, -28], [-2, -20, 36, -28]], INK, 1.8); },
  prop(c, A, st) { // a sword far too big: blade length 170
    c.save(); c.translate(...A.wr); c.rotate(st.sword ?? 1.1);
    ink(c, P([['M', 0, -6], ['L', 18, -6], ['L', 18, 6], ['L', 0, 6], ['Z']]), { fill: '#6a4428', line: 2.2 });
    ink(c, P([['M', 18, -20], ['L', 26, -20], ['L', 26, 20], ['L', 18, 20], ['Z']]), { fill: '#f0c040', line: 2.4 });
    ink(c, P([['M', 26, -11], ['L', 180, -9], ['L', 204, 0], ['L', 180, 9], ['L', 26, 11], ['Z']]), { fill: '#dfe5ee', shade: '#a9b3c2', shadeFn: (x) => x.fillRect(26, 1, 180, 12), line: 2.6, detail: (x) => lines(x, [[34, -1], [190, 0]], '#8c96a6', 1.6) });
    c.restore();
  },
};
const AFRAID = { // mustard tunic, brown hooded cloak (hood up)
  ...base, handF: 'open', robe: '#d8a53a', robeShade: '#b5852a', robeDeep: '#8e661c', fold: '#946a1e', rim: 'rgba(255,230,150,.45)', sleeve: 0.7, expr: 'worried', hairC: '#7a5232', hairD: '#5a3a22', hairL: '#a07448',
  hairShape: (fx, fy) => P([['M', fx - 30, fy + 26], ['C', fx - 38, fy - 6, fx - 32, fy - 38, fx - 6, fy - 46], ['C', fx + 18, fy - 50, fx + 32, fy - 34, fx + 30, fy - 14], ['C', fx + 30, fy - 2, fx + 28, fy + 8, fx + 26, fy + 18], ['L', fx + 20, fy + 8], ['C', fx + 22, fy - 10, fx + 18, fy - 24, fx + 4, fy - 26], ['C', fx - 12, fy - 26, fx - 18, fy - 12, fx - 18, fy + 6], ['L', fx - 18, fy + 30], ['Z']]),
  hairShadeFn: (x, fx, fy) => { x.beginPath(); x.ellipse(fx - 30, fy, 9, 30, 0, 0, Math.PI * 2); x.fill(); },
  hairStrands: (x, fx, fy, k) => lines(x, [[[fx - 24, fy - 24], [fx - 6, fy - 42, fx + 18, fy - 38]], [[fx + 22, fy - 20], [fx + 25, fy - 4, fx + 23, fy + 10]]], k.hairL, 1.6),
  faceShape: (fx, fy) => P([['M', fx - 17, fy + 4], ['C', fx - 18, fy - 8, fx - 12, fy - 24, fx + 4, fy - 24], ['C', fx + 16, fy - 24, fx + 21, fy - 12, fx + 20, fy + 4], ['C', fx + 19, fy + 18, fx + 12, fy + 27, fx + 3, fy + 27], ['C', fx - 8, fy + 27, fx - 15, fy + 17, fx - 17, fy + 4], ['Z']]),
  hairFront(c, fx, fy, k) { lines(c, [[[fx - 8, fy - 22], [fx - 4, fy - 17, fx + 2, fy - 22]], [[fx + 2, fy - 22], [fx + 7, fy - 16, fx + 12, fy - 21]]], '#b07a3a', 2); },
  paintBody(c) {
    ink(c, P([['M', -30, -200], ['C', -18, -212, 16, -212, 28, -200], ['C', 30, -170, 26, -150, 24, -140], ['L', 18, -150], ['C', 16, -170, 6, -182, -2, -182], ['C', -12, -182, -22, -170, -24, -150], ['L', -32, -140], ['C', -34, -160, -34, -184, -30, -200], ['Z']]), { fill: '#7a5232', shade: '#5a3a22', shadeFn: (x) => x.fillRect(-36, -210, 12, 80) });
    ink(c, P([['M', -27, -126], ['Q', -2, -121, 24, -127], ['L', 24.5, -120], ['Q', -2, -114, -27.5, -119], ['Z']]), { fill: '#5a3a22', line: 2 });
  },
  hemDetail(x) { lines(x, [[[-36, -30], [-2, -23, 32, -30]]], '#8e661c', 2.4); },
};

// ---------------------------------------------------------------- valley battlefield (dusk + gold)
const PAL = {
  dusk: { sky: ['#1a1430', '#2c1d45', '#4a2a55', '#7a3a4a', '#b0583e'], sun: 'rgba(255,140,80,.55)', hillF: '#2a2238', hillB: '#3a2c48', grass: ['#3e4a32', '#2b3324'], tent: '#1c1626', water: ['#3a4a6a', '#24304a'], flag: '#8a2a3a' },
  gold: { sky: ['#6a3a12', '#a4601c', '#d88c30', '#f4b850', '#ffe08a'], sun: 'rgba(255,240,180,1)', hillF: '#8a6a34', hillB: '#a8844a', grass: ['#b8a050', '#8a7638'], tent: '#6a4e26', water: ['#f4d488', '#c89a50'], flag: '#d0503a' },
};
function paintValley(c, p) {
  const g = c.createLinearGradient(0, 0, 0, BACK); p.sky.forEach((col, i) => g.addColorStop([0, 0.25, 0.5, 0.75, 1][i], col)); c.fillStyle = g; c.fillRect(0, 0, W, BACK);
  glow(c, 360, 760, p === PAL.gold ? 420 : 260, p.sun);
  const R = rng(4);
  // clouds
  for (let i = 0; i < 7; i++) { const cx = R() * W, cy = 470 + R() * 200, w = 70 + R() * 90; c.fillStyle = p === PAL.gold ? 'rgba(255,240,200,.35)' : 'rgba(30,20,50,.55)'; for (let k = 0; k < 4; k++) c.fill(ell(cx + (k - 1.5) * w * 0.35, cy - Math.sin(k) * 8, w * 0.32, 14)); }
  // far ridge with an army camp (left) and another (right)
  c.fillStyle = p.hillB; c.fill(P([['M', 0, 820], ['C', 80, 760, 180, 770, 260, 800], ['C', 330, 830, 390, 830, 460, 800], ['C', 540, 766, 640, 760, 720, 800], ['L', 720, 910], ['L', 0, 910], ['Z']]));
  const tent = (x, y, s) => { c.fillStyle = p.tent; c.fill(P([['M', x - 16 * s, y], ['L', x, y - 22 * s], ['L', x + 16 * s, y], ['Z']])); c.fillRect(x - 0.8, y - 30 * s, 1.6, 10 * s); };
  for (const [x, y] of [[60, 790], [90, 784], [124, 782], [158, 786], [196, 792], [540, 780], [574, 774], [610, 772], [646, 774], [684, 780]]) tent(x, y, 1);
  for (const [x, y, side] of [[110, 770, 1], [600, 760, -1]]) { c.strokeStyle = p.tent; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + 16); c.lineTo(x, y - 30); c.stroke(); c.fillStyle = p.flag; c.fill(P([['M', x, y - 30], ['L', x + side * 26, y - 24], ['L', x, y - 16], ['Z']])); }
  c.fillStyle = 'rgba(255,190,110,.8)'; for (const [x, y] of [[74, 794], [140, 788], [560, 784], [628, 776]]) c.fill(ell(x, y, 1.6, 1.6));
  // near hills
  c.fillStyle = p.hillF; c.fill(P([['M', 0, 860], ['C', 120, 820, 200, 850, 300, 880], ['L', 300, 910], ['L', 0, 910], ['Z']])); c.fill(P([['M', 720, 850], ['C', 600, 816, 520, 850, 430, 884], ['L', 430, 910], ['L', 720, 910], ['Z']]));
  // valley floor
  const f = c.createLinearGradient(0, 890, 0, H); f.addColorStop(0, p.grass[0]); f.addColorStop(1, p.grass[1]); c.fillStyle = f; c.fillRect(0, 892, W, H - 892);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 890, W, 4);
  const R2 = rng(12); for (let i = 0; i < 90; i++) { const x = R2() * W, y = 905 + Math.pow(R2(), 1.3) * 370, h = 5 + (y - 900) * 0.025; c.strokeStyle = p === PAL.gold ? 'rgba(90,70,20,.6)' : 'rgba(20,28,16,.7)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x - 5, y - h); c.moveTo(x, y); c.lineTo(x, y - h * 1.3); c.moveTo(x + 3, y); c.lineTo(x + 5, y - h); c.stroke(); }
  // stream across the front with smooth stones
  const sY = 1060, w = c.createLinearGradient(0, sY - 24, 0, sY + 30); w.addColorStop(0, p.water[0]); w.addColorStop(1, p.water[1]);
  c.fillStyle = w; c.fill(P([['M', 0, sY - 18], ['C', 160, sY - 34, 300, sY - 4, 420, sY - 16], ['C', 540, sY - 28, 640, sY - 10, 720, sY - 22], ['L', 720, sY + 26], ['C', 600, sY + 34, 480, sY + 14, 340, sY + 22], ['C', 200, sY + 30, 90, sY + 14, 0, sY + 24], ['Z']]));
  lines(c, [[[0, sY - 18], [160, sY - 34, 300, sY - 4, 420, sY - 16]], [[420, sY - 16], [540, sY - 28, 640, sY - 10, 720, sY - 22]]], INK, 2.6);
  lines(c, [[[0, sY + 24], [90, sY + 14, 200, sY + 30, 340, sY + 22]], [[340, sY + 22], [480, sY + 14, 600, sY + 34, 720, sY + 26]]], INK, 2.6);
  for (const [x, y] of [[60, 1058], [150, 1062], [250, 1056], [470, 1062], [560, 1054], [650, 1060]]) { c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 14, y); c.quadraticCurveTo(x, y - 4, x + 14, y); c.stroke(); }
  for (const [x, y, r] of [[96, 1052, 8], [212, 1066, 7], [318, 1052, 9], [386, 1064, 6], [520, 1068, 8], [602, 1050, 7]]) ink(c, ell(x, y, r, r * 0.7), { fill: p === PAL.gold ? '#e8dcc0' : '#9aa0aa', line: 2, detail: (q) => { q.fillStyle = 'rgba(255,255,255,.5)'; q.fill(ell(x - r * 0.3, y - r * 0.25, r * 0.3, r * 0.18)); } });
}
const VAL_D = offscreen((x) => paintValley(x, PAL.dusk)), VAL_G = offscreen((x) => paintValley(x, PAL.gold));

// ---------------------------------------------------------------- cards
const CARDS = [
  { t: 0.0, l1: 'WHO CAN', l2: [['BEAT THE GIANT?']] },
  { t: 3.2, l1: 'PROUD SAYS', l2: [["I'M STRONG ENOUGH."]] },
  { t: 6.8, l1: 'AFRAID SAYS', l2: [["I'LL JUST HIDE."]] },
  { t: 10.4, l1: 'THE GIANT', l2: [['LAUGHED.', ...RED]] },
  { t: 13.4, l1: 'NOBODY BEATS', l2: [['THIS GIANT ALONE.']] },
  { t: 15.6, l1: 'THEN', l2: [['JESUS', ...GOLD], [' CAME DOWN.']] },
  { t: 18.8, l1: 'ONE SMALL STONE.', l2: [['ONE BIG FALL.']] },
  { t: 22.4, l1: 'THE BATTLE IS', l2: [["THE LORD'S."], ['', ...YEL]] },
  { t: 25.4, l1: "WHAT'S YOUR GIANT?", l2: [['COMMENT '], ['BELOW', ...GOLD]], verse: '1 SAMUEL 17:47' },
];
let CARD_IMG = [];

// ---------------------------------------------------------------- timeline
function giant(t) {
  const s = { x: 372, y: BACK, scale: 0.9, club: 0.25, armL: 0.25, stomp: 0, t };
  const st0 = seg(t, -0.01, 0.15); s.stomp = -0.9 * (1 - st0) * (t < 0.15 ? 1 : 0); // hook: left foot slams at 0.15
  if (t > DUR - 0.5) s.stomp = -0.9 * sm(seg(t, DUR - 0.5, DUR)); // loops into the slam
  if (t >= 4.3 && t < 5.0) { const u = seg(t, 4.3, 4.55), v = seg(t, 4.55, 4.8); s.stomp = -lerp(0, 0.5, u) + lerp(0, 0.5, v); } // kick PROUD
  if (t >= 8.4 && t < 9.6) { const u = seg(t, 8.4, 8.85), v = seg(t, 8.85, 9.0); s.club = lerp(0.25, 1.15, easeOut(u)) - lerp(0, 1.3, easeInOut(v)); } // smash the rock
  if (t >= 9.0 && t < 10.4) s.club = lerp(-0.05, 0.25, seg(t, 9.3, 10.0));
  if (t >= 10.4 && t < 13.4) { s.laugh = sm(seg(t, 10.4, 10.7)) * (1 - sm(seg(t, 12.6, 13.0))); s.club = 0.25 + s.laugh * 0.2; }
  if (t >= 12.8) { s.club = lerp(0.3, 1.2, easeInOut(seg(t, 12.8, 14.0))); }
  if (t >= 14.8) s.club = 1.2 + clamp((t - 14.8) / 0.8) * 0.06 + Math.max(0, t - 15.6) * 0.01; // slow-mo hold
  if (t >= 17.4) { const u = seg(t, 17.4, 17.9); s.club = lerp(1.26, 0.5, easeOut(u)); s.x = lerp(372, 392, easeOut(u)); s.dizzy = 0; }
  if (t >= 17.9) { s.x = 392; s.club = 0.5; s.laugh = 0; }
  if (t >= 19.95) { s.bump = sm(seg(t, 19.95, 20.15)); s.dizzy = sm(seg(t, 19.95, 20.1)); s.club = lerp(0.5, 0.1, seg(t, 20.0, 20.5)); }
  if (t >= 20.6) { s.fall = Math.pow(seg(t, 20.6, 21.35), 2.2); }
  return s;
}
function proud(t) {
  const k = { ...PROUD }, st = { x: 178, y: G, face: 1, rot: 0, shF: 0.55, elF: 0.4, sword: 1.15, shB: -0.4, elB: 1.9, tilt: -0.08, lean: -0.04 };
  if (t < 3.3) st.shF = 0.55 + Math.sin(t * 2) * 0.03;
  if (t >= 3.3) { const u = seg(t, 3.3, 4.0); st.shF = lerp(0.55, 2.7, easeInOut(u)) + Math.sin(t * 22) * 0.06 * u; st.elF = lerp(0.4, -0.2, u); st.sword = lerp(1.15, -1.6, easeInOut(u)); st.lean = lerp(-0.04, -0.1, u); st.x = lerp(178, 214, u); st.walk = u * 3 * Math.PI; k.expr = u > 0.5 ? 'worried' : 'smug'; } // heaves it up, wobbling
  if (t >= 4.0) { const u = seg(t, 4.0, 4.3); st.shF = lerp(2.7, 1.0, easeIn(u)); st.sword = lerp(-1.6, 0.2, easeIn(u)); st.lean = lerp(-0.1, 0.12, u); } // swing -> clang
  if (t >= 4.55) { const u = seg(t, 4.55, 5.05); k.expr = 'worried'; st.x = lerp(214, 150, easeOut(u)); st.y = G - Math.sin(u * Math.PI) * 120; st.rot = lerp(0, -0.72, u); st.shF = 2.6; st.shB = -1.5; st.elB = 0.6; st.prop = false; } // kicked away, sword flies
  if (t >= 5.05) { st.x = 150; st.y = G; st.rot = -0.72; st.prop = false; st.shF = 2.6 + Math.sin(t * 9) * 0.15; st.shB = -1.6 + Math.sin(t * 8 + 1) * 0.2; st.elF = 0.5; k.expr = 'worried'; }
  if (t >= 21.75) { const u = seg(t, 21.75, 22.2); st.rot = lerp(-0.72, 0, easeInOut(u)); st.shF = lerp(2.6, 2.3, u); st.shB = lerp(-1.6, -0.3, u); if (t > 22.0) k.expr = 'smile'; }
  if (t >= 22.2) { const u = seg(t, 22.2, 22.9); st.shF = lerp(2.3, 0.4, sm(seg(t, 22.2, 22.5))); st.x = lerp(150, 200, sm(u)); if (u > 0 && u < 1) st.walk = u * 4 * Math.PI; st.tilt = -0.03; }
  if (t >= 22.9) { st.shF = 0.9 + Math.sin(t * 3) * 0.06; st.elF = 0.4; st.shB = -0.6; st.elB = 0.2; }
  return { k, st };
}
const easeIn = (u) => u * u * u;
function afraid(t) {
  const k = { ...AFRAID }, st = { x: 560, y: G, face: -1, rot: 0, hide: 0, shF: 0.4, elF: 2.85, shB: 0.4, elB: 2.4, tilt: 0.1, lean: 0.03 };
  st.x += Math.sin(t * 57) * 0.7;
  if (t >= 7.0) { st.hide = sm(seg(t, 7.0, 7.5)); st.y = G + 70 * st.hide; st.shF = lerp(0.4, 2.9, st.hide); st.elF = lerp(2.85, 1.6, st.hide); st.shB = lerp(0.4, 2.7, st.hide); st.elB = 1.6; } // ducks behind the rock
  if (t >= 7.9 && t < 8.9) { const peek = sm(seg(t, 7.9, 8.15)) * (1 - sm(seg(t, 8.45, 8.7))); st.y = G + 70 - 48 * peek; }
  if (t >= 8.95) { const u = seg(t, 8.95, 9.4); st.y = lerp(G + 70, G, easeOut(u)); st.x = lerp(560, 600, u); st.rot = lerp(0, 0.22, u); st.shF = 2.9 + Math.sin(t * 11) * 0.1; st.elF = 1.4; st.shB = 2.4; } // rock smashed, thrown back
  if (t >= 9.4) { st.x = 600 + Math.sin(t * 50) * 0.8; st.rot = 0.22; st.shF = 2.2 + Math.sin(t * 11) * 0.05; st.elF = 1.5; st.shB = 1.8; st.elB = 1.2; st.tilt = 0.15; }
  if (t >= 22.3) { const u = seg(t, 22.3, 22.7); st.rot = lerp(0.22, 0, easeInOut(u)); st.shF = lerp(2.2, 2.3, u); st.elF = lerp(1.5, 0.1, u); st.shB = lerp(1.8, -0.2, u); if (t > 22.55) k.expr = 'smile'; }
  if (t >= 22.7) { const u = seg(t, 22.8, 23.4); st.x = lerp(600, 528, sm(u)); if (u > 0 && u < 1) st.walk = u * 3 * Math.PI; st.shF = lerp(2.3, 0.6, sm(seg(t, 22.7, 23.0))); st.elF = lerp(0.1, 1.7, sm(seg(t, 22.7, 23.0))); st.shB = 0.5; st.elB = 1.8; st.tilt = 0.02; }
  if (t >= 23.4) { st.shF = 0.8 + Math.sin(t * 3 + 2) * 0.06; st.elF = 1.6; st.shB = 0.6; st.elB = 1.8; }
  return { k, st };
}
function jesus(t) {
  const st = { x: 360, y: G, face: 1, shF: 0.6, elF: 0.3, shB: -0.6, elB: -0.3, tilt: 0.02, vis: t >= 15.8 };
  if (t < 17.4) st.y = lerp(G - 760, G, easeOut(seg(t, 15.9, 17.4)));
  const walkTo = (t0, t1, x0, x1) => { const u = seg(t, t0, t1); st.x = lerp(x0, x1, sm(u)); if (t > t0 && t < t1) st.walk = u * Math.max(2, Math.round(Math.abs(x1 - x0) / 20)) * Math.PI; };
  const flip = (t0, from, to) => { if (t >= t0) st.face = lerp(from, to, sm(seg(t, t0, t0 + 0.22))); };
  if (t >= 18.6) { const b = seg(t, 18.7, 19.0), r = seg(t, 19.05, 19.3); st.lean = lerp(0, 0.35, sm(b)) - lerp(0, 0.35, sm(r)); st.shF = lerp(0.6, 0.15, b); st.elF = lerp(0.3, 0.1, b); } // bends to the stream for a stone
  if (t >= 19.3) { const w = seg(t, 19.3, 19.6), th = seg(t, 19.6, 19.75); st.shF = lerp(0.15, 2.9, easeOut(w)) - lerp(0, 1.4, easeOut(th)); st.elF = lerp(0.1, -0.5, w) + lerp(0, 0.4, th); st.shB = -0.9; st.lean = -0.05 * w + 0.1 * th; } // wind-up + flick
  if (t >= 19.9) { st.shF = lerp(1.5, 0.6, seg(t, 19.9, 20.3)); st.lean = lerp(0.1, 0, seg(t, 19.9, 20.3)); }
  if (t >= 21.3) { flip(21.3, 1, -1); walkTo(21.42, 21.72, 360, 226); const r = seg(t, 21.7, 21.78), p = seg(t, 21.78, 22.2); st.shF = 0.6 + lerp(0, 0.4, r) + lerp(0, 0.9, p); st.elF = 0.2; st.lean = lerp(0, 0.24, r) - lerp(0, 0.2, p); }
  if (t >= 22.2) { flip(22.2, -1, 1); walkTo(22.25, 22.55, 226, 506); const r = seg(t, 22.5, 22.6), p = seg(t, 22.6, 22.95); st.shF = 0.6 + lerp(0, 0.4, r) + lerp(0, 0.9, p); st.elF = 0.2; st.lean = lerp(0, 0.2, r) - lerp(0, 0.16, p); }
  if (t >= 22.95) { flip(22.95, 1, -1); walkTo(23.0, 23.45, 506, 366); st.shF = lerp(1.9, 0.6, seg(t, 22.95, 23.2)); st.lean = 0; }
  if (t >= 23.45) { flip(23.45, -1, 1); st.shF = 0.95 + Math.sin(t * 2.4) * 0.05; st.elF = 0.35; st.shB = -0.95; st.elB = -0.35; }
  return { k: CAST.jesus, st };
}
function hearts(t) { return { p: t < 4.55 ? 3 : t < 5.05 ? 2 : t < 22.2 ? 1 : 3, a: t < 8.95 ? 3 : t < 11.5 ? 2 : t < 22.7 ? 1 : 3 }; }

// ---------------------------------------------------------------- FX
const SHAKES = [[0.15, 10, 0.5], [4.3, 4, 0.2], [4.55, 6, 0.3], [5.05, 4, 0.25], [9.0, 9, 0.45], [10.5, 3, 2.2], [17.4, 8, 0.45], [19.95, 5, 0.25], [21.35, 14, 0.8]];
const PUNCH = [[0.15, 0.08, 0.5, 340, 880], [4.3, 0.06, 0.35, 240, 860], [9.0, 0.08, 0.45, 560, 880], [17.4, 0.08, 0.5, 360, 820], [19.95, 0.1, 0.5, 372, 500], [21.35, 0.07, 0.6, 520, 880]];
function shakeAt(t) { let x = 0, y = 0; for (const [t0, amp, d] of SHAKES) { const a = t - t0; if (a < 0 || a > d) continue; const k = amp * (1 - a / d); x += Math.sin(a * 71) * k; y += Math.cos(a * 53) * k * 0.7; } return [x, y]; }
function punchAt(t) { let z = 1, fx = 360, fy = 800; for (const [t0, a, d, x, y] of PUNCH) { const u = t - t0; if (u < 0 || u > d) continue; const k = a * Math.pow(1 - u / d, 2); if (k > z - 1) { z = 1 + k; fx = x; fy = y; } } return [z, fx, fy]; }
function dust(c, x, y, age, size = 1, dur = 0.9) { if (age < 0 || age > dur) return; const R = rng(Math.round(x * 7 + y)), a = 1 - age / dur; for (let i = 0; i < 12; i++) { const dx = (R() - 0.5) * 2, r = (12 + R() * 16) * size * (0.6 + age), px = x + dx * (50 + age * 110) * size, py = y - 6 - R() * 22 * size - age * 26; c.globalAlpha = a * 0.8; ink(c, ell(px, py, r, r * 0.7), { fill: '#a89878', line: 2 }); } c.globalAlpha = 1; }
function impactStar(c, x, y, age, s0 = 1) { if (age < 0 || age > 0.25) return; const s = (1 + age * 3) * s0; c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = 1 - age / 0.25; const p = []; for (let i = 0; i < 16; i++) { const r = i % 2 ? 10 : 26, a = (i / 16) * Math.PI * 2; p.push([i ? 'L' : 'M', Math.cos(a) * r, Math.sin(a) * r]); } p.push(['Z']); ink(c, P(p), { fill: '#fff3b0', line: 2.4 }); c.restore(); }
function speedLines(c, t, x, y, a) { if (a <= 0) return; const R = rng(Math.floor(t * 20)); c.save(); c.globalAlpha = a; c.strokeStyle = '#ffffff'; for (let i = 0; i < 40; i++) { const ang = R() * Math.PI * 2, r0 = 260 + R() * 120, r1 = r0 + 160 + R() * 300; c.lineWidth = 1 + R() * 3; c.beginPath(); c.moveTo(x + Math.cos(ang) * r0, y + Math.sin(ang) * r0); c.lineTo(x + Math.cos(ang) * r1, y + Math.sin(ang) * r1); c.stroke(); } c.restore(); }
function sweat(c, x, y, t) { for (let i = 0; i < 3; i++) { const u = (t * 1.1 + i / 3) % 1, px = x + (i - 1) * 30, py = y + u * 40; c.globalAlpha = 1 - u; ink(c, P([['M', px, py - 8], ['C', px + 5, py, px + 4.5, py + 5.5, px, py + 5.5], ['C', px - 4.5, py + 5.5, px - 5, py, px, py - 8], ['Z']]), { fill: '#c1dafa', line: 1.8 }); } c.globalAlpha = 1; }
function tremble(c, x, y) { lines(c, [[[x - 58, y - 10], [x - 64, y, x - 58, y + 10]], [[x - 67, y - 14], [x - 74, y, x - 67, y + 14]], [[x + 58, y - 10], [x + 64, y, x + 58, y + 10]], [[x + 67, y - 14], [x + 74, y, x + 67, y + 14]]], '#e8eef8', 2); }
function laughText(c, t) { if (t < 10.5 || t > 12.9) return; const R = rng(Math.floor(t * 6)); c.save(); c.font = '900 34px Barlow'; c.textAlign = 'center'; c.lineJoin = 'round'; for (let i = 0; i < 3; i++) { const x = 260 + R() * 230, y = 470 + R() * 120, a = R() * 0.6 - 0.3; c.save(); c.translate(x, y); c.rotate(a); c.lineWidth = 7; c.strokeStyle = INK; c.strokeText('HA!', 0, 0); c.fillStyle = '#ff6a4a'; c.fillText('HA!', 0, 0); c.restore(); } c.restore(); }
function rock(c, t) { // AFRAID's hiding boulder, smashed by the club at 9.0
  const x = 560, y = G + 6;
  if (t < 9.0) { ink(c, P([['M', x - 70, y], ['C', x - 78, y - 60, x - 40, y - 104, x + 4, y - 102], ['C', x + 52, y - 100, x + 80, y - 60, x + 74, y], ['Q', x, y + 10, x - 70, y], ['Z']]), { fill: '#7a7680', shade: '#5a5662', shadeFn: (q) => { q.beginPath(); q.ellipse(x - 54, y - 40, 24, 50, 0, 0, Math.PI * 2); q.fill(); }, line: 3, detail: (q) => { lines(q, [[[x - 30, y - 84], [x + 10, y - 96, x + 44, y - 80]], [[x + 20, y - 40], [x + 30, y - 20]]], '#a8a4b0', 2.2); } }); return; }
  const u = seg(t, 9.0, 9.9), R = rng(31);
  for (let i = 0; i < 9; i++) { const vx = (R() - 0.5) * 520, vy = -200 - R() * 300, px = x + vx * u, py = Math.min(G + 10, y - 50 + vy * u + 900 * u * u), r = 12 + R() * 16, rot = R() * 6 + u * 8 * (R() - 0.5);
    c.save(); c.translate(px, py); c.rotate(u < 1 ? rot : rot); ink(c, P([['M', -r, 0], ['L', -r * 0.4, -r * 0.9], ['L', r * 0.8, -r * 0.6], ['L', r, r * 0.3], ['L', 0, r * 0.7], ['Z']]), { fill: '#7a7680', line: 2.6 }); c.restore(); }
}
function stone(c, t) { // the small glowing stone: picked up 19.0, thrown 19.65, hits 19.95
  if (t < 19.65 || t > 19.97) return; const u = seg(t, 19.65, 19.95), x = lerp(392, 368, u), y = lerp(780, 490, u) - Math.sin(u * Math.PI) * 60;
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, 40, 'rgba(255,236,160,.9)'); for (let k = 1; k < 6; k++) { const v = Math.max(0, u - k * 0.04); glow(c, lerp(392, 368, v), lerp(780, 490, v) - Math.sin(v * Math.PI) * 60, 16 - k * 2, `rgba(255,220,140,${0.6 - k * 0.1})`); } c.restore();
  ink(c, ell(x, y, 8, 6), { fill: '#fff6d8', line: 2.4 });
}
function heartIcon(c, x, y, col) { c.save(); c.translate(x, y); c.scale(1.35, 1.35); c.translate(-x, -y); ink(c, P([['M', x, y + 8], ['C', x - 14, y - 2, x - 10, y - 12, x - 4, y - 10], ['C', x - 1, y - 9, x, y - 6, x, y - 5], ['C', x, y - 6, x + 1, y - 9, x + 4, y - 10], ['C', x + 10, y - 12, x + 14, y - 2, x, y + 8], ['Z']]), { fill: col, line: 2, stroke: '#000' }); c.restore(); }
function changeAge(t, key) { const n = hearts(t)[key]; let a = 0; while (a < 0.3 && hearts(t - a - 1 / FPS)[key] === n) a += 1 / FPS; return a; }
function hud(c, t) {
  const hs = hearts(t), lanes = [{ key: 'p', label: 'PROUD', x: 178, color: '#8fe6a8' }, { key: 'a', label: 'AFRAID', x: 548, color: '#ffd46a' }];
  if (t >= 17.5) lanes.splice(1, 0, { key: 'j', label: 'JESUS', x: 362, color: '#fdf8e0', pop: t - 17.5 });
  c.save(); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  for (const L of lanes) {
    c.save(); const lp = L.pop !== undefined ? (L.pop < 0.2 ? lerp(0.2, 1.15, easeOut(L.pop / 0.2)) : lerp(1.15, 1, sm(seg(L.pop, 0.2, 0.32)))) : 1;
    c.translate(L.x, 410); c.scale(lp, lp); c.translate(-L.x, -410);
    c.font = '800 28px Barlow'; c.lineWidth = 5; c.strokeStyle = '#05070d'; c.strokeText(L.label, L.x, 397); c.fillStyle = L.color; c.fillText(L.label, L.x, 397);
    if (L.key === 'j') { c.font = '900 34px Barlow'; c.lineWidth = 5.5; c.strokeStyle = '#000'; c.strokeText('∞', L.x + 10, 432); c.fillStyle = '#ffe9a0'; c.fillText('∞', L.x + 10, 432); heartIcon(c, L.x - 16, 420, '#ffd367'); c.restore(); continue; }
    const n = hs[L.key], age = changeAge(t, L.key), hit = age < 0.3 && t > 1 && hearts(t - 0.31)[L.key] > n, ps = age < 0.15 && t > 1 ? lerp(1.4, 1, age / 0.15) : 1, sh = hit ? Math.sin(t * 90) * 4 * (1 - age / 0.3) : 0;
    for (let i = 0; i < 3; i++) { const hx = L.x - 32 + i * 32 + sh; c.save(); if (i === n - 1 || (hit && i === n)) { c.translate(hx, 424); c.scale(ps, ps); c.translate(-hx, -424); } heartIcon(c, hx, 424, i < n ? '#ff4b5c' : '#3a2a30'); c.restore(); }
    c.restore();
  }
  c.restore();
}
function ctaOverlay(c, t) {
  const a = sm(seg(t, 25.5, 25.8)) * (1 - sm(seg(t, 27.6, 27.85))); if (a <= 0) return;
  const bounce = Math.abs(Math.sin((t - 25.5) * 6)) * 14, pulse = 1 + 0.06 * Math.sin((t - 25.5) * 12), pop = t < 25.8 ? lerp(0.3, 1.1, easeOut(seg(t, 25.5, 25.72))) : 1;
  c.save(); c.globalAlpha = a; c.translate(360, 572); c.scale(pop * pulse, pop * pulse);
  ink(c, P([['M', -170, -46], ['Q', -170, -66, -150, -66], ['L', 150, -66], ['Q', 170, -66, 170, -46], ['L', 170, 22], ['Q', 170, 42, 150, 42], ['L', -40, 42], ['L', -66, 70], ['L', -62, 42], ['L', -150, 42], ['Q', -170, 42, -170, 22], ['Z']]), { fill: '#ffffff', line: 5 });
  c.font = '900 40px Barlow'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1a0d08'; c.fillText('MY GIANT IS ...', 0, -10);
  c.restore();
  c.save(); c.globalAlpha = a; c.translate(640, 1020 + bounce); ink(c, P([['M', -14, -70], ['L', 14, -70], ['L', 14, -20], ['L', 34, -20], ['L', 0, 16], ['L', -34, -20], ['L', -14, -20], ['Z']]), { fill: '#ffd367', line: 4 }); c.restore();
}
function grade(c, gold) {
  const v = c.createRadialGradient(360, 760, 260, 360, 760, 820); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(${gold > 0.5 ? '50,16,0' : '10,0,24'},${0.55 - gold * 0.15})`); c.fillStyle = v; c.fillRect(-60, -60, W + 120, H + 120);
  c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = `rgba(255,170,60,${0.35 * gold})`; c.fillRect(-60, -60, W + 120, H + 120); c.fillStyle = `rgba(90,40,160,${0.28 * (1 - gold)})`; c.fillRect(-60, -60, W + 120, H + 120); c.restore();
}
function motes(c, t, gold) { const R = rng(55); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const ph = R() * 50, x = (R() * W + Math.sin(t * 0.5 + ph) * 20 + t * (6 + R() * 8)) % W, y = 500 + R() * 460 + Math.sin(t * 0.8 + ph) * 10; c.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(t + ph)); c.fillStyle = gold > 0.5 ? '#fff0b0' : '#ffb080'; c.fill(ell(x, y, 1.3, 1.3)); } c.restore(); }

// ---------------------------------------------------------------- frame
let FRAME0 = null;
function person(o, clipY) { const { k, st } = o; c.save(); if (clipY) { c.beginPath(); c.rect(-100, -100, W + 200, clipY + 100); c.clip(); } if (!st.rot) drawChar(c, k, st); else { c.translate(st.x, st.y); c.rotate(st.rot); drawChar(c, k, { ...st, x: 0, y: 0 }); } c.restore(); }
function drawWorld(t) {
  const gold = sm(seg(t, 15.8, 17.1)), [sx0, sy0] = shakeAt(t), [z, zx, zy] = punchAt(t), sx = sx0 + zx * (1 - z), sy = sy0 + zy * (1 - z);
  c.setTransform(z, 0, 0, z, sx * S, sy * S); c.drawImage(VAL_D, 0, 0); if (gold > 0) { c.globalAlpha = gold; c.drawImage(VAL_G, 0, 0); c.globalAlpha = 1; }
  c.setTransform(S * z, 0, 0, S * z, sx * S, sy * S);
  motes(c, t, gold);
  const J = jesus(t), Pr = proud(t), Af = afraid(t), Gi = giant(t);
  c.save(); c.globalCompositeOperation = 'lighter';
  if (t > 15.8) { const a = sm(seg(t, 15.8, 16.4)) * (1 - 0.6 * seg(t, 17.6, 18.6)); const g = c.createLinearGradient(J.st.x - 70, 0, J.st.x + 70, 0); g.addColorStop(0, 'rgba(255,220,140,0)'); g.addColorStop(0.5, `rgba(255,228,160,${0.45 * a})`); g.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = g; c.fillRect(J.st.x - 70, 0, 140, J.st.y); glow(c, J.st.x, J.st.y - 150, 160, `rgba(255,220,140,${0.4 * a})`); }
  if (t > 17.2) { c.save(); c.translate(J.st.x, J.st.y + 4); c.scale(1, 0.24); glow(c, 0, 0, 110, 'rgba(255,214,120,.75)'); c.restore(); }
  c.restore();
  drawGiant(c, Gi);
  dust(c, 330, BACK, t - 0.15, 1.3); dust(c, 330, BACK, t - 4.8, 0.8); dust(c, 660, BACK, t - 21.35, 2.2, 1.3); dust(c, 520, G, t - 9.0, 1.3);
  person(Pr);
  person(Af, Af.st.hide > 0 && t < 9.0 ? G + 2 : 0);
  rock(c, t);
  if (J.st.vis) drawChar(c, J.k, { ...J.st, y: J.st.y + (t > 17.4 ? Math.sin(t * 3) : 0) });
  stone(c, t);
  // FX
  impactStar(c, 300, 870, t - 4.3); impactStar(c, 560, 900, t - 9.0, 1.4); impactStar(c, 370, 486, t - 19.95, 1.2);
  if (t >= 4.55) { const u = seg(t, 4.55, 5.2), x = lerp(260, 420, u), y = lerp(840, G + 12, u) - Math.sin(u * Math.PI) * 220; c.save(); c.translate(x, y); c.rotate(u < 1 ? -1 + u * 9 : 8 + 0.1); ink(c, P([['M', -10, -4], ['L', 150, -4], ['L', 170, 0], ['L', 150, 4], ['L', -10, 4], ['Z']]), { fill: '#dfe5ee', line: 2.4 }); ink(c, P([['M', -14, -14], ['L', -8, -14], ['L', -8, 14], ['L', -14, 14], ['Z']]), { fill: '#f0c040', line: 2 }); c.restore(); }
  if (t > 5.05 && t < 21.75) sweat(c, 80, 780, t + 0.4);
  if (t < 7.0 || (t > 9.4 && t < 22.3)) tremble(c, Af.st.x + (Af.st.rot ? 26 : 0), 700 + (Af.st.rot ? 20 : 0) + (t < 7 ? 0 : 0));
  if (t > 9.4 && t < 22.3) sweat(c, Af.st.x + 46, 640, t);
  laughText(c, t);
  speedLines(c, t, 300, 860, t > 4.0 && t < 4.35 ? 0.8 : 0);
  speedLines(c, t, 372, 600, t > 14.8 && t < 17.4 ? 0.55 * sm(seg(t, 14.8, 15.0)) : 0);
  speedLines(c, t, 360, 700, t > 16.6 && t < 17.45 ? 0.7 : 0);
  speedLines(c, t, 372, 470, t > 19.6 && t < 20.0 ? 0.8 : 0);
  burst(c, 360, G - 10, t - 17.4);
  if (t >= 19.95 && t < 21.0) { c.save(); c.font = '900 30px Barlow'; c.textAlign = 'center'; for (let i = 0; i < 4; i++) { const a = t * 5 + i * Math.PI / 2; c.lineWidth = 6; c.strokeStyle = INK; c.lineJoin = 'round'; c.strokeText('★', 372 + Math.cos(a) * 60, 448 + Math.sin(a) * 16); c.fillStyle = '#ffe14a'; c.fillText('★', 372 + Math.cos(a) * 60, 448 + Math.sin(a) * 16); } c.restore(); }
  badge(c, 200, 606, 'SAFE', '#5bbf6a', t - 22.2);
  badge(c, 528, 606, 'FREE', '#4aa8d8', t - 22.7);
  graceStamp(c, t, 23.5, 500);
  if (t > 14.8 && t < 17.5) { const a = sm(seg(t, 14.8, 15.1)) * (1 - sm(seg(t, 17.3, 17.5))) * 0.55; const v = c.createRadialGradient(360, 760, 200, 360, 760, 700); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = v; c.fillRect(-60, -60, W + 120, H + 120); }
  grade(c, gold);
  for (const t0 of [9.0, 17.4, 19.95]) if (t >= t0 && t < t0 + 3 / FPS) { c.save(); c.globalCompositeOperation = 'difference'; c.fillStyle = '#ffffff'; c.fillRect(-60, -60, W + 120, H + 120); c.restore(); }
  if (t > 17.38 && t < 17.6) { c.fillStyle = `rgba(255,245,210,${0.85 * (1 - seg(t, 17.38, 17.6))})`; c.fillRect(-60, -60, W + 120, H + 120); }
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
window.renderThumbArt = () => { // reference-style thumbnail: saturated sunburst, huge close-ups, one emotion, no text
  c.setTransform(S, 0, 0, S, 0, 0); c.clearRect(0, 0, W, H);
  const g = c.createRadialGradient(330, 640, 20, 360, 640, 900); g.addColorStop(0, '#fff6c0'); g.addColorStop(0.16, '#ffd04a'); g.addColorStop(0.4, '#ff7a2a'); g.addColorStop(0.68, '#d02a5a'); g.addColorStop(1, '#2a0d5a');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.globalCompositeOperation = 'soft-light'; c.translate(330, 640); for (let i = 0; i < 24; i++) { c.rotate(Math.PI / 12); c.fillStyle = i % 2 ? 'rgba(255,255,255,.35)' : 'rgba(120,0,60,.25)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-90, -1400); c.lineTo(90, -1400); c.fill(); } c.restore();
  // the giant looms huge from the right, club raised, laughing
  drawGiant(c, { x: 560, y: 1500, scale: 2.3, club: 1.2, laugh: 1, t: 0.4 });
  c.fillStyle = 'rgba(42,13,70,.35)'; c.fillRect(0, 0, W, H);
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 300, 760, 260, 'rgba(255,236,170,.85)'); c.restore();
  // Jesus with the glowing stone, calm
  drawChar(c, CAST.jesus, { x: 290, y: 1110, scale: 1.55, shF: 2.6, elF: -0.4, shB: -0.9, elB: -0.3, tilt: 0.02 });
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 384, 690, 50, 'rgba(255,240,170,1)'); c.restore(); ink(c, ell(384, 690, 12, 9), { fill: '#fff6d8', line: 3 });
  // AFRAID huge close-up bottom-left, hood up, sweating
  drawChar(c, { ...AFRAID, expr: 'worried' }, { x: 120, y: 1430, scale: 2.1, face: 1, shF: 0.4, elF: 2.85, shB: 0.4, elB: 2.4, tilt: -0.1 });
  for (const [x, y, sc] of [[220, 830, 2.0], [40, 800, 1.6]]) ink(c, P([['M', x, y - 9 * sc], ['C', x + 6 * sc, y, x + 5 * sc, y + 6 * sc, x, y + 6 * sc], ['C', x - 5 * sc, y + 6 * sc, x - 6 * sc, y, x, y - 9 * sc], ['Z']]), { fill: '#bfe2ff', line: 3 });
  const v = c.createRadialGradient(360, 640, 380, 360, 640, 900); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(30,0,40,.55)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  return out.toDataURL('image/jpeg', 0.95);
};
await document.fonts.load('600 38px Barlow'); await document.fonts.load('900 56px Barlow'); await document.fonts.load('800 28px Barlow'); await document.fonts.load('800 25px Barlow'); await document.fonts.ready;
CARD_IMG = CARDS.map((cd) => offscreen((x) => paintCard(x, cd)));
renderFrame(0, 'none'); FRAME0 = document.createElement('canvas'); FRAME0.width = W * S; FRAME0.height = H * S; FRAME0.getContext('2d').drawImage(out, 0, 0);
window.ready = window.ok = true;
