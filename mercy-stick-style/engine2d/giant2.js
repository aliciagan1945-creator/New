// "WHO CAN / BEAT THE GIANT?" v2 — action cut. 8 on-screen attempts, moving camera across the valley, articulated giant (IK limbs),
// breaking + cartoon blood on hits, TRIES counters, new captions (no stamp). Mercy Stick look, Canvas2D, 720×1280 design at S = 1.5, 60 fps.
import { INK, P, ell, ink, lines, glow, rng, clamp, lerp, easeOut, easeInOut } from './paint.js';
import { drawChar, CAST } from './char2d.js';
import { drawGiantRig } from './giantrig.js';
import { RED, GOLD, YEL, paintCard, cardLayer, burst, badge } from './kit2d.js';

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
    if (st.broken) ink(c, P([['M', 26, -11], ['L', 70, -10], ['L', 62, -4], ['L', 74, 2], ['L', 64, 10], ['L', 26, 11], ['Z']]), { fill: '#dfe5ee', line: 2.6 });
    else ink(c, P([['M', 26, -11], ['L', 180, -9], ['L', 204, 0], ['L', 180, 9], ['L', 26, 11], ['Z']]), { fill: '#dfe5ee', shade: '#a9b3c2', shadeFn: (x) => x.fillRect(26, 1, 180, 12), line: 2.6, detail: (x) => lines(x, [[34, -1], [190, 0]], '#8c96a6', 1.6) });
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


// ---------------------------------------------------------------- cards (new wording — reactions, not dialogue)
const CARDS = [
  { t: 0.0, l1: 'WHO CAN', l2: [['BEAT THE GIANT?']] },
  { t: 2.3, l1: 'TRY #1:', l2: [['SWORD. '], ['SNAPPED.', ...RED]] },
  { t: 3.8, l1: 'TRY #2:', l2: [['SLING. '], ['CRUSHED.', ...RED]] },
  { t: 6.4, l1: 'TRY #3:', l2: [['CLIMB IT. '], ['FLICKED.', ...RED]] },
  { t: 9.9, l1: 'TRY #4 + #5:', l2: [['TOGETHER. '], ['NOPE.', ...RED]] },
  { t: 12.9, l1: 'TRIES #6 – #10:', l2: [['STILL '], ['NOTHING.', ...RED]] },
  { t: 14.9, l1: '10 TRIES.', l2: [['0 WINS.', ...RED]] },
  { t: 16.3, l1: 'ONE MORE', l2: [['STEPPED IN.', ...GOLD]] },
  { t: 18.5, l1: 'NO SWORD. NO ARMY.', l2: [['ONE STONE.', ...GOLD]] },
  { t: 21.2, l1: 'THEY TRIED 10 TIMES.', l2: [['HE NEEDED '], ['ONE.', ...GOLD]] },
  { t: 23.2, l1: 'THE BATTLE ISN\'T', l2: [['YOURS.', ...GOLD]], verse: '2 CHRONICLES 20:15' },
  { t: 25.4, l1: 'WHAT ARE YOU', l2: [['FIGHTING '], ['ALONE?', ...GOLD]] },
];
let CARD_IMG = [];

// ---------------------------------------------------------------- keyframe helpers
const mix = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
function track(t, keys) { // [[t, v, ease]]: ease of the segment ending at that key: s (smooth, default), l, o (out), i (in), h (hold → cut)
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) { const [t0, v0] = keys[i], [t1, v1, e] = keys[i + 1]; if (t < t1) { let u = (t - t0) / (t1 - t0); u = e === 'h' ? 0 : e === 'l' ? u : e === 'o' ? easeOut(u) : e === 'i' ? u * u * u : sm(u); return mix(v0, v1, u); } }
  return keys[keys.length - 1][1];
}
const easeIn = (u) => u * u * u;
const GX = 430, GY = 930, GS = 0.95;
const toB = (w) => [(w[0] - GX) / GS, (w[1] - GY) / GS];
const arc = (t, t0, t1, x0, x1, y0, y1, h) => { const u = seg(t, t0, t1); return [lerp(x0, x1, u), lerp(y0, y1, u) - Math.sin(u * Math.PI) * h, u]; };

// ---------------------------------------------------------------- the giant
const GIANT = {
  footL: [[0, [-70, -110]], [0.25, [-46, 0], 'i'], [2.5, [-46, 0]], [2.62, [-10, -70]], [2.75, [-170, -60], 'o'], [3.05, [-46, 0]], [12.0, [-46, 0]]],
  footR: [[0, [46, 0]], [12.25, [46, 0]], [12.42, [80, -130], 'o'], [12.7, [90, -130]], [12.82, [70, 0], 'i'], [16.35, [70, 0]], [16.6, [110, -20]], [16.8, [130, 0]]],
  handL: [[0, [-160, -210]], [0.25, [-160, -210]], [0.4, [-250, -360], 'o'], [1.0, [-250, -350]], [1.4, [-160, -210]],
    [7.9, [-160, -210]], [8.15, 'GRAB'], [8.3, 'GRAB'], [8.7, [-200, -440]], [9.0, [-210, -450]], [9.08, [-330, -330], 'o'], [9.5, [-160, -210]],
    [14.9, [-160, -210]], [15.3, [-250, -420], 'o'], [16.35, [-250, -420]], [16.7, [-170, -230]], [17.2, [-180, -240]], [17.6, [-300, -330]], [17.85, [-150, -10], 'i'], [18.5, [-150, -10]], [18.9, [-160, -200]]],
  handR: [[0, [160, -210]], [0.25, [160, -210]], [0.4, [250, -360], 'o'], [1.0, [250, -350]], [1.4, [160, -210]],
    [4.7, [160, -210]], [5.15, [180, -410]], [5.45, [210, -170], 'i'], [5.9, [210, -170]], [6.4, [160, -210]],
    [10.0, [160, -210]], [10.45, [120, -420]], [10.75, [60, -150], 'i'], [11.2, [60, -150]], [11.7, [160, -210]],
    [14.2, [160, -210]], [14.38, [220, -330]], [14.5, [-120, -300], 'o'], [14.85, [150, -230]],
    [15.0, [160, -210]], [15.5, [150, -420]], [15.95, [140, -440]], [16.35, [30, -230], 'i'], [16.5, [170, -430], 'o'], [17.2, [170, -260]]],
  club: [[0, 0.2], [0.4, 0.9], [1.0, 0.9], [1.4, 0.2], [4.7, 0.2], [5.15, 2.8], [5.45, -0.05, 'i'], [5.9, -0.05], [6.4, 0.2], [10.0, 0.2], [10.45, 2.9], [10.75, 0.72, 'i'], [11.2, 0.72], [11.7, 0.2],
    [14.2, 0.2], [14.38, 1.6], [14.5, 2.4], [14.85, 0.3], [15.0, 0.2], [15.5, 2.9], [15.95, 3.0], [16.35, 1.3, 'i']],
  drop: [[0, 0], [0.25, 0], [0.33, 34, 'o'], [0.6, 0], [5.45, 0], [5.52, 30, 'o'], [5.9, 0], [10.75, 0], [10.82, 40, 'o'], [11.3, 0], [16.35, 0], [16.5, 20], [16.9, 0], [17.85, 0], [17.95, 50, 'o'], [18.6, 10]],
  lean: [[0, 0], [0.3, -0.06], [1.0, 0], [5.3, 0.08], [5.6, 0], [10.7, 0.1], [11.2, 0], [16.35, 0], [16.55, -0.22, 'o'], [17.2, -0.05], [17.75, 0.22], [18.6, 0.12], [19.5, 0.12], [19.7, -0.15, 'o'], [20.0, 0]],
  mouth: [[0, 0], [0.25, 0], [0.32, 1, 'o'], [1.05, 1], [1.3, 0], [4.65, 0], [4.8, 1], [5.4, 1], [5.6, 0], [10.2, 0], [10.4, 0.9], [10.9, 0.9], [11.1, 0], [13.6, 0], [13.9, 0.7], [14.3, 0.7], [14.4, 0], [15.0, 0], [15.2, 1], [16.3, 1], [16.4, 0.5], [16.5, 1], [17.1, 1], [17.3, 0.2], [17.5, 0.8], [17.9, 1], [18.5, 0.6], [19.0, 0], [19.5, 0], [19.55, 1, 'o'], [20.8, 0.7]],
  look: [[0, 0], [2.25, 0], [2.35, -1], [3.2, -1], [3.6, 0], [4.6, 0], [4.7, 1], [5.9, 1], [6.3, 0], [7.6, 0], [7.8, -1], [9.1, -1], [9.4, 0], [11.8, -1], [13.0, 0], [13.6, 1], [14.3, 0], [14.4, -1], [15.0, -1], [16.0, -1], [18.4, -1]],
  headTilt: [[0, 0], [2.3, 0], [2.4, 0.18], [3.3, 0.18], [3.6, 0], [7.7, 0], [7.9, 0.16], [8.4, 0.1], [9.2, 0], [11.7, 0.2], [12.9, 0], [16.35, 0], [16.5, -0.2], [17.1, 0], [18.0, 0.1], [19.5, 0], [19.6, -0.35, 'o'], [19.9, 0.1]],
  laugh: [[0, 0], [8.45, 0], [8.6, 1], [9.05, 1], [9.25, 0], [12.4, 0], [12.5, 0.7], [12.9, 0.7], [13.0, 0]],
};
function grabTarget(t) { const p = proudGrabPoint(t); return toB(p); }
function giant(t) {
  const g = { x: GX, y: GY, scale: GS, t };
  for (const k of ['footL', 'footR', 'club', 'drop', 'lean', 'mouth', 'look', 'headTilt', 'laugh']) g[k] = track(t, GIANT[k]);
  const resolve = (keys) => keys.map(([tk, v, e]) => [tk, v === 'GRAB' ? grabTarget(tk) : v, e]);
  g.handL = track(t, resolve(GIANT.handL)); if (t >= 8.15 && t < 8.3) g.handL = grabTarget(t);
  g.handR = track(t, GIANT.handR);
  g.squint = (t > 11.8 && t < 12.9) || (t > 17.95 && t < 18.5);
  g.noClub = t >= 16.35; g.crack = t >= 4.55 ? lerp(0.35, 0.55, seg(t, 4.55, 4.8)) + (t >= 13.95 ? 0.15 : 0) : 0;
  g.helmetOff = t >= 19.5; g.bump = sm(seg(t, 19.5, 19.7)); g.blood = sm(seg(t, 19.55, 20.4)); g.dizzy = t >= 19.62 ? 1 : 0;
  g.fall = Math.pow(seg(t, 20.0, 20.8), 2.1);
  if (t < 0.25) g.drop = -10 * (1 - t / 0.25);
  if (t > DUR - 0.55) { const u = seg(t, DUR - 0.55, DUR); g.fall = 0; g.helmetOff = false; g.bump = 0; g.blood = 0; g.dizzy = 0; g.noClub = false; g.crack = 0; }
  return g;
}

// ---------------------------------------------------------------- humans
function runPose(st, t, ph, dir = 1, k = 1) { st.walk = ph; st.shF = 0.25 + Math.sin(ph) * 0.9 * k; st.elF = 1.4; st.shB = 0.25 - Math.sin(ph) * 0.9 * k; st.elB = 1.4; st.lean = 0.16 * k; st.y -= Math.abs(Math.sin(ph)) * 10 * k; }
function lie(st, side = -1) { st.rot = side * 1.45; st.y = G - 4; }
function flail(st, t, f = 1) { st.shF = 2.4 + Math.sin(t * 19) * 0.6 * f; st.elF = 0.6 + Math.sin(t * 23) * 0.4; st.shB = 2.2 + Math.sin(t * 17 + 2) * 0.6 * f; st.elB = 0.5; st.walk = t * 28; }
function proudGrabPoint(t) { // PROUD's collar when on the giant's belt (8.1–8.3)
  return [376, 700];
}
function proud(t) {
  const k = { ...PROUD }, st = { x: 150, y: G, face: 1, rot: 0, shF: 0.55, elF: 0.4, sword: 1.15, shB: -0.4, elB: 1.9, tilt: -0.08, lean: -0.04, t };
  k.expr = 'smug';
  // hook: hop from the stomp
  if (t < 1.0) { st.y = G - Math.max(0, Math.sin(seg(t, 0.28, 0.62) * Math.PI)) * 34; if (t > 0.3) k.expr = 'worried'; st.shF = 0.55 + Math.sin(t * 30) * 0.05; }
  // TRY 1 — sword charge
  if (t >= 1.0 && t < 1.2) { const u = sm(seg(t, 1.0, 1.2)); st.shF = lerp(0.55, 2.8, u); st.sword = lerp(1.15, -1.4, u); st.elF = lerp(0.4, -0.3, u); }
  if (t >= 1.2 && t < 1.9) { const u = seg(t, 1.2, 1.9); st.x = lerp(150, 318, u); runPose(st, t, u * 7 * Math.PI); st.shF = 2.7; st.sword = -1.4; st.elF = -0.3; }
  if (t >= 1.9 && t < 2.2) { const [x, y, u] = arc(t, 1.9, 2.2, 318, 352, G, G - 70, 170); st.x = x; st.y = y; st.shF = lerp(2.9, 0.9, easeIn(u)); st.sword = lerp(-1.6, 0.6, easeIn(u)); st.lean = lerp(-0.2, 0.3, u); st.walk = 1.2; st.shB = -1.2; }
  if (t >= 2.2 && t < 2.75) { const u = seg(t, 2.2, 2.32); st.x = 352; st.y = lerp(G - 70, G, easeIn(u)); st.broken = true; st.shF = 1.0 + 0.4 * sm(seg(t, 2.35, 2.6)); st.sword = 0.2; st.lean = 0.1; k.expr = 'worried'; st.tilt = 0.18; }
  if (t >= 2.75 && t < 3.3) { const [x, y, u] = arc(t, 2.75, 3.3, 352, 96, G, G, 210); st.x = x; st.y = y; st.rot = lerp(0, -Math.PI * 2 - 1.45, easeOut(u)); flail(st, t); st.prop = false; k.expr = 'worried'; }
  if (t >= 3.3 && t < 5.1) { st.x = 96; lie(st); st.prop = false; k.expr = 'worried'; st.shF = 2.4 + Math.sin(t * 9) * 0.2; st.shB = -1.4; }
  if (t >= 5.1 && t < 6.2) { const u = sm(seg(t, 5.1, 5.6)); st.x = 96; st.rot = lerp(-1.45, 0, u); st.y = lerp(G - 4, G, u); st.broken = true; st.shF = lerp(2.4, 0.9, u); st.sword = 0.4; k.expr = u > 0.8 ? 'smug' : 'worried'; st.tilt = -0.06; if (t > 5.7) { st.shF = 0.9 + 0.3 * Math.sin(t * 6); } }
  // TRY 3 — climb the giant
  if (t >= 6.2 && t < 6.85) { const u = seg(t, 6.2, 6.85); st.x = lerp(96, 372, u); runPose(st, t, u * 7 * Math.PI); st.broken = true; st.sword = 0.3; st.shF = 1.2; }
  if (t >= 6.85 && t < 7.8) { const u = seg(t, 6.85, 7.8), cl = u * 6 * Math.PI; st.x = lerp(372, 386, u); st.y = lerp(G - 50, 760, sm(u)); st.shF = 2.6 + Math.sin(cl) * 0.35; st.elF = 0.2; st.shB = 2.6 - Math.sin(cl) * 0.35; st.elB = 0.2; st.walk = cl; st.lean = 0.12; st.prop = false; k.expr = 'smug'; }
  if (t >= 7.8 && t < 8.15) { const u = seg(t, 7.8, 8.15); st.x = 386; st.y = 760; st.prop = false; const pu = Math.sin(u * Math.PI * 3); st.shF = 1.5 + Math.max(0, pu) * 0.3; st.elF = lerp(1.2, 0.1, Math.max(0, pu)); st.shB = 2.6; st.elB = 0.2; st.lean = 0.15; k.expr = 'smug'; }
  if (t >= 8.15 && t < 9.05) { const h = G2Hand(t); st.x = h[0]; st.y = h[1] + 228; st.rot = Math.sin(t * 7) * 0.12; flail(st, t, 0.8); st.prop = false; k.expr = 'worried'; st.tilt = 0.2; }
  if (t >= 9.05 && t < 9.45) { const h = G2Hand(9.05), u = seg(t, 9.05, 9.45); st.x = lerp(h[0], -140, u); st.y = h[1] + 228 - Math.sin(u * Math.PI * 0.6) * 160; st.rot = -u * 8; flail(st, t); st.prop = false; k.expr = 'worried'; }
  if (t >= 9.45 && t < 9.75) { st.x = 112; st.y = G; st.prop = false; k.expr = 'worried'; st.y = lerp(-200, G, easeIn(seg(t, 9.45, 9.75))); st.rot = lerp(-6.2, -7.73, seg(t, 9.45, 9.75)); flail(st, t); }
  if (t >= 9.75 && t < 10.0) { st.x = 112; lie(st); st.prop = false; k.expr = 'worried'; st.shF = 2.6; }
  // TRY 4 — charge together
  if (t >= 10.0 && t < 10.75) { const u = seg(t, 10.0, 10.75); st.x = lerp(112, 300, u); runPose(st, t, u * 7 * Math.PI); st.broken = true; st.sword = -1.2; st.shF = 2.6; st.elF = -0.2; st.rot = t < 10.15 ? lerp(-1.45, 0, sm(seg(t, 10.0, 10.15))) : 0; }
  if (t >= 10.75 && t < 11.35) { const [x, y, u] = arc(t, 10.75, 11.35, 300, 190, G, G, 190); st.x = x; st.y = y; st.rot = lerp(0, -Math.PI * 2 - 1.45, u); flail(st, t); st.prop = false; k.expr = 'worried'; }
  if (t >= 11.35 && t < 11.45) { st.x = 190; lie(st); st.prop = false; k.expr = 'worried'; }
  // TRY 5 — push the foot
  if (t >= 11.45 && t < 11.85) { const u = seg(t, 11.45, 11.85); st.x = lerp(190, 410, u); runPose(st, t, u * 5 * Math.PI); st.prop = false; st.rot = t < 11.55 ? lerp(-1.45, 0, sm(seg(t, 11.45, 11.55))) : 0; }
  if (t >= 11.85 && t < 12.35) { st.x = 410 + Math.sin(t * 40) * 1.5; st.lean = 0.42; st.shF = 1.6; st.elF = 0.1; st.shB = 1.5; st.elB = 0.1; st.walk = t * 8; st.prop = false; k.expr = 'worried'; st.tilt = 0.1; }
  if (t >= 12.35 && t < 12.9) { const u = seg(t, 12.35, 12.55); st.x = 410 + u * 30; st.rot = lerp(0, 1.45, easeIn(u)); st.y = G - 4; st.shF = 2.4; st.prop = false; k.expr = 'worried'; if (t > 12.82) st.y = G - 4 - Math.sin(seg(t, 12.82, 12.9) * Math.PI) * 16; }
  // TRY 6 — throw the hilt (12.9–13.5)
  if (t >= 12.9 && t < 13.5) { const u = sm(seg(t, 12.9, 13.0)); st.x = 300; st.rot = 0; st.broken = true; k.expr = 'smug'; st.shF = lerp(0.4, 2.9, sm(seg(t, 12.9, 13.1))) - lerp(0, 1.9, easeOut(seg(t, 13.1, 13.18))); st.sword = -1.2; st.lean = t < 13.1 ? -0.1 : 0.15; st.prop = t < 13.15; st.shB = -0.8; }
  // TRY 9 (14.1–14.9) — leap at the giant, swatted
  if (t >= 13.5 && t < 14.1) { st.x = 300; st.prop = false; st.shF = 0.6 + Math.sin(t * 12) * 0.2; st.shB = -0.4; k.expr = 'smug'; }
  if (t >= 14.1 && t < 14.45) { const [x, y, u] = arc(t, 14.1, 14.45, 300, 380, G, 760, 120); st.x = x; st.y = y; st.shF = 2.8; st.shB = 2.6; st.elF = 0.2; st.elB = 0.2; st.prop = false; st.walk = 1.4; st.lean = 0.2; k.expr = 'smug'; }
  if (t >= 14.45 && t < 14.95) { const [x, y, u] = arc(t, 14.45, 14.95, 380, 250, 760, G, 120); st.x = x; st.y = y; st.rot = lerp(0, -Math.PI * 2 - 1.45, easeOut(u)); flail(st, t); st.prop = false; k.expr = 'worried'; }
  if (t >= 14.95 && t < 21.0) { st.x = 250; lie(st); st.prop = false; k.expr = 'worried'; st.shF = 2.4 + Math.sin(t * 7) * 0.15; st.shB = -1.4; if (t > 16.4) { st.shF = 2.2; st.tilt = -0.2; } }
  // aftermath — pulled up, celebrates
  if (t >= 21.0 && t < 21.6) { const u = sm(seg(t, 21.0, 21.6)); st.x = 250; st.rot = lerp(-1.45, 0, u); st.y = lerp(G - 4, G, u); st.prop = false; st.shF = lerp(2.4, 1.7, u); st.elF = 0.1; k.expr = u > 0.6 ? 'smile' : 'worried'; }
  if (t >= 21.6) { st.x = 250; st.prop = false; k.expr = 'smile'; const hop = t > 22.0 && t < 23.2 ? Math.abs(Math.sin((t - 22.0) * 7.8)) : 0; st.y = G - hop * 56; st.shF = 2.8 - (1 - hop) * 0.6; st.elF = 0.1; st.shB = 2.6 - (1 - hop) * 0.6; st.elB = 0.1; st.walk = hop * 2;
    if (t >= 23.2 && t < 24.0) { const u = seg(t, 23.2, 24.0); st.x = lerp(250, 300, sm(u)); st.walk = u * 4 * Math.PI; st.shF = lerp(2.2, 0.6, sm(u)); st.shB = lerp(2.0, -0.4, sm(u)); }
    if (t >= 24.0) { st.x = 300; st.shF = t > 24.2 && t < 24.5 ? 2.9 : 0.6 + Math.sin(t * 3) * 0.05; st.elF = 0.1; st.shB = -0.4; st.elB = 0.2; if (t > 25.6) { st.shF = 2.6 + Math.sin(t * 9) * 0.25; st.elF = 0.3; } }
  }
  if (t > DUR - 0.55) { st.x = 150; st.y = G; st.rot = 0; st.shF = 0.55; st.shB = -0.4; st.elF = 0.4; st.elB = 1.9; st.prop = true; st.broken = false; st.sword = 1.15; st.walk = undefined; k.expr = 'smug'; }
  return { k, st };
}
function G2Hand(t) { return drawGiantPos(t).handL; }
let _gp = { t: -1, v: null };
function drawGiantPos(t) { // world positions of the giant's hands etc. (draws off-screen once per t)
  if (_gp.t === t) return _gp.v; const cv = drawGiantPos.cv || (drawGiantPos.cv = document.createElement('canvas').getContext('2d'));
  const g = giant(t); _gp = { t, v: drawGiantRig(cv, g) }; return _gp.v;
}
function afraid(t) {
  const k = { ...AFRAID }, st = { x: 600, y: G, face: -1, rot: 0, hide: 0, shF: 0.4, elF: 2.85, shB: 0.4, elB: 2.4, tilt: 0.1, lean: 0.03, t };
  st.x += Math.sin(t * 57) * 0.7;
  // cowering behind the rock
  if (t < 3.6) { st.hide = 1; st.y = G + 70; st.shF = 2.9; st.elF = 1.6; st.shB = 2.7; st.elB = 1.6; if (t < 1) st.y = G + 70 - Math.max(0, Math.sin(seg(t, 0.3, 0.6) * Math.PI)) * 30; }
  // TRY 2 — sling
  if (t >= 3.6 && t < 5.45) { const up = sm(seg(t, 3.6, 3.75)); st.hide = 1; st.y = lerp(G + 70, G - 10, up); k.expr = 'smug'; const spin = (t - 3.75) * 22;
    if (t < 4.3) { st.shF = 2.75 + Math.sin(spin) * 0.25; st.elF = 0.2; } else { const r = seg(t, 4.3, 4.4); st.shF = lerp(2.75, 1.3, easeOut(r)); st.elF = 0.1; }
    st.shB = 0.6; st.elB = 1.4; st.lean = t > 4.3 ? 0.12 : -0.05;
    if (t > 4.6 && t < 4.95) { st.shF = 2.8; st.shB = 2.8; st.elF = 0.1; st.elB = 0.1; k.expr = 'smile'; st.y = G - 10 - Math.abs(Math.sin((t - 4.6) * 9)) * 26; }
    if (t >= 4.95) { k.expr = 'worried'; st.shF = 2.9; st.elF = 1.5; st.shB = 2.7; st.y = lerp(G - 10, G + 40, sm(seg(t, 4.95, 5.2))); }
  }
  if (t >= 5.45 && t < 6.0) { const [x, y, u] = arc(t, 5.45, 6.0, 600, 662, G, G, 170); st.x = x; st.y = y; st.rot = lerp(0, Math.PI * 2 + 1.45, easeOut(u)); flail(st, t); k.expr = 'worried'; }
  if (t >= 6.0 && t < 6.6) { st.x = 662; lie(st, 1); k.expr = 'worried'; st.shF = 2.4; }
  if (t >= 6.6 && t < 10.0) { const u = sm(seg(t, 6.6, 7.0)); st.x = 662; st.rot = lerp(1.45, 0, u); st.y = lerp(G - 4, G, u); k.expr = 'worried'; st.shF = 2.9; st.elF = 1.6; st.shB = 2.7; st.elB = 1.6; st.tilt = 0.12;
    if (t > 8.5 && t < 9.6) { st.shF = 2.9; st.elF = 1.3 + Math.sin(t * 20) * 0.1; } }
  // TRY 4 — charge with PROUD
  if (t >= 10.0 && t < 10.75) { const u = seg(t, 10.0, 10.75); st.x = lerp(662, 530, u); runPose(st, t, u * 6 * Math.PI, -1); st.shF = 1.6; st.elF = 0.2; st.shB = 1.4; st.elB = 0.2; k.expr = 'smug'; }
  if (t >= 10.75 && t < 11.35) { const [x, y, u] = arc(t, 10.75, 11.35, 530, 620, G, G, 200); st.x = x; st.y = y; st.rot = lerp(0, Math.PI * 2 + 1.45, u); flail(st, t); k.expr = 'worried'; }
  if (t >= 11.35 && t < 11.5) { st.x = 620; lie(st, 1); k.expr = 'worried'; }
  // TRY 5 — pushes PROUD's back
  if (t >= 11.5 && t < 11.9) { const u = seg(t, 11.5, 11.9); st.x = lerp(620, 350, u); st.face = u < 0.35 ? lerp(-1, 1, u / 0.35) : 1; runPose(st, t, u * 5 * Math.PI); st.rot = t < 11.6 ? lerp(1.45, 0, sm(seg(t, 11.5, 11.6))) : 0; k.expr = 'worried'; }
  if (t >= 11.9 && t < 12.35) { st.x = 352; st.face = 1; st.lean = 0.45; st.shF = 1.5; st.elF = 0.1; st.shB = 1.4; st.elB = 0.1; st.walk = t * 8; k.expr = 'worried'; }
  if (t >= 12.35 && t < 12.9) { const u = seg(t, 12.37, 12.57); st.face = 1; st.x = 352 + u * 26; st.rot = lerp(0, 1.45, easeIn(u)); st.y = G - 4; st.shF = 2.4; k.expr = 'worried'; if (t > 12.82) st.y = G - 4 - Math.sin(seg(t, 12.82, 12.9) * Math.PI) * 16; }
  // TRIES 7–8 — pebbles (13.5–14.1)
  if (t >= 12.9 && t < 14.9) { st.x = 560; st.face = -1; st.rot = 0; k.expr = 'smug'; st.shB = 0.4; st.elB = 1.4;
    const th = [13.55, 13.7, 13.85].findLast((x) => t >= x - 0.08) ?? 0, a = t - th; st.shF = t < 13.47 ? 0.6 : a < 0 ? 2.6 : lerp(2.6, 1.2, easeOut(seg(a, 0, 0.06))); st.elF = 0.1; st.lean = a >= 0 && a < 0.1 ? 0.12 : 0;
    if (t >= 14.0) { k.expr = 'worried'; st.shF = 2.9; st.elF = 1.5; st.shB = 2.7; st.elB = 1.6; } }
  // runs to PROUD, kneels over him (14.9–15.4)
  if (t >= 14.9 && t < 15.4) { const u = seg(t, 14.9, 15.4); st.x = lerp(560, 330, u); st.face = -1; runPose(st, t, u * 6 * Math.PI); k.expr = 'worried'; }
  if (t >= 15.4 && t < 21.5) { st.x = 330; st.face = -1; st.y = G + 30; st.lean = 0.25; st.shF = 2.9; st.elF = 1.5; st.shB = 2.7; st.elB = 1.6; k.expr = 'worried'; st.tilt = 0.15; st.hide = 0; if (t > 17.0) { st.lean = 0.1; st.shF = 1.6; st.elF = 0.8; } }
  if (t >= 21.5) { const u = sm(seg(t, 21.5, 21.9)); st.x = 330; st.face = -1; st.y = lerp(G + 30, G, u); st.lean = lerp(0.1, 0, u); k.expr = 'smile'; const hop = t > 22.0 && t < 23.2 ? Math.abs(Math.sin((t - 22.1) * 7.8)) : 0; st.y -= hop * 56; st.shF = 2.8 - (1 - hop) * 0.6; st.elF = 0.1; st.shB = 2.6 - (1 - hop) * 0.6; st.elB = 0.1; st.walk = hop * 2;
    if (t >= 23.2 && t < 24.0) { const v = seg(t, 23.2, 24.0); st.x = lerp(330, 420, sm(v)); st.face = lerp(-1, -1, v); st.walk = v * 4 * Math.PI; st.shF = lerp(2.2, 0.6, sm(v)); st.shB = lerp(2.0, 0.4, sm(v)); }
    if (t >= 24.0) { st.x = 420; st.shF = t > 24.2 && t < 24.5 ? 2.9 : 0.8 + Math.sin(t * 3 + 2) * 0.05; st.elF = t > 24.2 && t < 24.5 ? 0.1 : 1.6; st.shB = 0.6; st.elB = 1.8; if (t > 25.6) { st.shF = 2.6 + Math.sin(t * 9 + 1) * 0.25; st.elF = 0.3; } }
  }
  if (t > DUR - 0.55) { st.x = 600; st.face = -1; st.rot = 0; st.hide = 1; st.y = G + 70; st.shF = 2.9; st.elF = 1.6; st.shB = 2.7; st.elB = 1.6; st.lean = 0.03; st.walk = undefined; k.expr = 'worried'; }
  return { k, st };
}
function jesus(t) {
  const st = { x: 760, y: G, face: -1, shF: 0.6, elF: 0.3, shB: -0.6, elB: -0.3, tilt: 0.02, vis: t >= 15.9 && t < DUR - 0.55, lean: 0 };
  if (t < 16.2) { const u = seg(t, 15.9, 16.2); st.x = lerp(780, 300, easeOut(u)); st.lean = 0.25 * (1 - u); st.walk = u * 6 * Math.PI; }
  if (t >= 16.2) { st.x = 300; st.face = 1; st.shF = lerp(0.6, 2.75, easeOut(seg(t, 16.15, 16.3))); st.elF = -0.2; }
  if (t >= 16.6) { st.shF = lerp(2.75, 1.0, sm(seg(t, 16.6, 17.0))); st.elF = 0.2; }
  if (t >= 17.5) { const u = seg(t, 17.5, 17.72); st.x = lerp(300, 196, easeOut(u)); st.lean = Math.sin(u * Math.PI) * -0.15; if (u < 1) st.walk = u * 2 * Math.PI; }
  if (t >= 18.6) { const b = seg(t, 18.6, 18.85), r = seg(t, 18.88, 19.05); st.lean = lerp(0, 0.4, sm(b)) - lerp(0, 0.4, sm(r)); st.shF = lerp(1.0, 0.15, b); st.elF = 0.1; }
  if (t >= 19.05) { const w = seg(t, 19.05, 19.25), th = seg(t, 19.25, 19.36); st.shF = lerp(0.15, 2.9, easeOut(w)) - lerp(0, 1.5, easeOut(th)); st.elF = lerp(0.1, -0.5, w) + lerp(0, 0.45, th); st.shB = -0.9; st.lean = -0.06 * w + 0.12 * th; }
  if (t >= 19.6) { st.shF = lerp(1.4, 0.6, seg(t, 19.6, 20.0)); st.lean = lerp(0.12, 0, seg(t, 19.6, 20.0)); }
  if (t >= 20.6) { const u = seg(t, 20.6, 21.0); st.x = lerp(196, 214, u); st.face = lerp(1, 1, u); }
  if (t >= 20.9 && t < 21.6) { st.x = 214; const r = seg(t, 20.9, 21.05), p = seg(t, 21.05, 21.6); st.lean = lerp(0, 0.3, sm(r)) - lerp(0, 0.3, sm(p)); st.shF = 0.9 + lerp(0, 0.4, r) + lerp(0, 0.9, p); st.elF = 0.2; }
  if (t >= 21.6) { st.x = 214; st.shF = 0.95 + Math.sin(t * 2.4) * 0.05; st.elF = 0.35; st.shB = -0.95; st.elB = -0.35;
    if (t >= 22.0 && t < 23.2) { st.shF = 2.4; st.shB = 2.2; st.elF = 0.2; st.elB = 0.2; }
    if (t >= 23.2 && t < 24.0) { const v = seg(t, 23.2, 24.0); st.x = lerp(214, 360, sm(v)); st.walk = v * 5 * Math.PI; st.shF = lerp(2.4, 0.9, sm(v)); st.shB = lerp(2.2, -0.9, sm(v)); }
    if (t >= 24.0) { st.x = 360; st.shF = 1.6 + Math.sin(t * 2) * 0.05; st.elF = 0.6; st.shB = 1.6; st.elB = 0.6; if (t > 25.6) { st.shF = 2.2 + Math.sin(t * 5) * 0.2; } } }
  return { k: CAST.jesus, st };
}

// ---------------------------------------------------------------- events: every hit (FX + SFX are driven from here)
const EV = [
  { t: 0.25, k: 'stomp', x: 390, y: 930, s: 1.3 },
  { t: 2.2, k: 'clang', x: 388, y: 836, s: 1.1, sword: 1 },
  { t: 2.75, k: 'hit', x: 352, y: 820, s: 1.0, blood: 1 },
  { t: 3.3, k: 'land', x: 96, y: G, s: 1 },
  { t: 4.55, k: 'shatter', x: 430, y: 660, s: 0.9 },
  { t: 5.45, k: 'smash', x: 610, y: 950, s: 1.6, blood: 0.7 },
  { t: 6.0, k: 'land', x: 662, y: G, s: 0.8 },
  { t: 7.95, k: 'tok', x: 400, y: 690, s: 0.5 },
  { t: 7.95 + 0.17, k: 'tok', x: 400, y: 690, s: 0.5 },
  { t: 9.05, k: 'whoosh', x: 300, y: 520, s: 1 },
  { t: 9.75, k: 'land', x: 112, y: G, s: 1.2 },
  { t: 10.75, k: 'quake', x: 400, y: 958, s: 2.0, blood: 0.8 },
  { t: 11.35, k: 'land', x: 400, y: G, s: 1.2 },
  { t: 12.55, k: 'land', x: 440, y: G, s: 0.9 },
  { t: 12.82, k: 'stomp', x: 500, y: 930, s: 1.1 },
  { t: 13.4, k: 'clang', x: 430, y: 470, s: 0.8 },
  { t: 13.62, k: 'tink', x: 440, y: 660, s: 0.4 }, { t: 13.77, k: 'tink', x: 420, y: 640, s: 0.4 }, { t: 13.92, k: 'tink', x: 450, y: 680, s: 0.4 },
  { t: 14.45, k: 'hit', x: 380, y: 740, s: 1.3, blood: 1.3 },
  { t: 14.95, k: 'land', x: 250, y: G, s: 1 },
  { t: 16.35, k: 'block', x: 318, y: 720, s: 2.0 },
  { t: 17.85, k: 'quake', x: 290, y: 958, s: 1.6 },
  { t: 19.5, k: 'ko', x: 430, y: 478, s: 1.5, blood: 0.9 },
  { t: 20.8, k: 'fall', x: 640, y: 930, s: 2.6 },
];
window.EVENTS = EV;
const SHAKE_K = { stomp: [9, 0.45], clang: [4, 0.2], hit: [7, 0.3], land: [4, 0.25], shatter: [5, 0.25], smash: [12, 0.5], tok: [0, 0], tink: [1, 0.1], whoosh: [0, 0], quake: [16, 0.6], block: [14, 0.6], ko: [10, 0.45], fall: [18, 0.9] };
function shakeAt(t) { let x = 0, y = 0; for (const e of EV) { const [amp, d] = SHAKE_K[e.k], a = t - e.t; if (a < 0 || a > d) continue; const k = amp * (1 - a / d); x += Math.sin(a * 71) * k; y += Math.cos(a * 53) * k * 0.7; } return [x, y]; }
const PUNCHY = ['stomp', 'clang', 'hit', 'smash', 'quake', 'block', 'ko', 'fall'];
function punchAt(t) { let z = 0; for (const e of EV) { if (!PUNCHY.includes(e.k)) continue; const u = t - e.t; if (u < 0 || u > 0.4) continue; z = Math.max(z, 0.07 * Math.min(1.4, e.s) * Math.pow(1 - u / 0.4, 2)); } return z; }

// ---------------------------------------------------------------- camera (cuts, whips, push-ins)
const CAM = [ // [t, zoom, fx, fy, ease] — fx/fy = world point at screen (360, 700). 'h' = hard cut
  [0, 1.45, 420, 640], [0.9, 1.0, 360, 700, 'o'],
  [1.2, 1.3, 260, 760, 'h'], [1.95, 1.45, 370, 790, 'l'], [2.6, 1.25, 340, 770], [2.8, 1.05, 270, 730, 'o'], [3.6, 1.05, 270, 730],
  [3.6, 1.4, 560, 780, 'h'], [4.35, 1.4, 560, 780], [4.5, 1.35, 440, 690, 'o'], [5.2, 1.3, 470, 700], [5.4, 1.1, 470, 720, 'o'], [6.2, 1.05, 420, 720],
  [6.85, 1.15, 380, 760], [7.8, 1.5, 400, 640], [8.3, 1.45, 390, 580], [9.0, 1.4, 380, 560], [9.15, 1.1, 260, 620, 'o'], [9.75, 1.0, 360, 700],
  [10.6, 1.0, 380, 720], [11.45, 1.0, 380, 720], [11.45, 1.55, 420, 840, 'h'], [12.3, 1.6, 420, 850], [12.9, 1.35, 420, 820],
  [12.9, 1.35, 330, 800, 'h'], [13.25, 1.35, 330, 800], [13.25, 1.5, 420, 560, 'h'], [13.5, 1.5, 420, 560],
  [13.5, 1.4, 520, 760, 'h'], [14.0, 1.4, 500, 740], [14.05, 1.15, 380, 700, 'h'], [14.9, 1.1, 340, 720],
  [15.0, 1.15, 380, 660, 'h'], [15.9, 1.32, 330, 700], [16.2, 1.2, 320, 720, 'o'], [17.2, 1.08, 340, 720],
  [17.2, 1.2, 300, 740, 'h'], [18.4, 1.2, 280, 740], [18.55, 1.35, 230, 780, 'h'], [19.28, 1.4, 240, 770], [19.4, 1.5, 420, 540, 'o'], [19.9, 1.45, 430, 560], [20.4, 1.0, 400, 700, 'o'],
  [21.0, 1.0, 360, 700], [21.0, 1.25, 280, 760, 'h'], [23.2, 1.2, 290, 760], [24.0, 1.1, 360, 740], [27.4, 1.18, 360, 730], [28.0, 1.45, 420, 640, 'o'],
];
function camAt(t) {
  let k0 = CAM[0], k1 = CAM[0];
  for (let i = 0; i < CAM.length; i++) { if (CAM[i][0] <= t) { k0 = CAM[i]; k1 = CAM[i + 1] || CAM[i]; } }
  let z, fx, fy;
  if (k1 === k0 || k1[4] === 'h') [z, fx, fy] = [k0[1], k0[2], k0[3]];
  else { let u = clamp((t - k0[0]) / (k1[0] - k0[0])); u = k1[4] === 'l' ? u : k1[4] === 'o' ? easeOut(u) : sm(u); z = lerp(k0[1], k1[1], u); fx = lerp(k0[2], k1[2], u); fy = lerp(k0[3], k1[3], u); }
  z *= 1 + punchAt(t);
  fx = clamp(fx, 360 / z, W - 360 / z); fy = clamp(fy, 700 / z, H - 580 / z);
  return [z, fx, fy];
}

// ---------------------------------------------------------------- FX
function dust(c, x, y, age, size = 1, dur = 0.9) { if (age < 0 || age > dur) return; const R = rng(Math.round(x * 7 + y)), a = 1 - age / dur; for (let i = 0; i < 12; i++) { const dx = (R() - 0.5) * 2, r = (12 + R() * 16) * size * (0.6 + age), px = x + dx * (50 + age * 110) * size, py = y - 6 - R() * 22 * size - age * 26; c.globalAlpha = a * 0.8; ink(c, ell(px, py, r, r * 0.7), { fill: '#a89878', line: 2 }); } c.globalAlpha = 1; }
function impactStar(c, x, y, age, s0 = 1, col = '#fff3b0') { if (age < 0 || age > 0.25) return; const s = (1 + age * 3) * s0; c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = 1 - age / 0.25; const p = []; for (let i = 0; i < 16; i++) { const r = i % 2 ? 10 : 26, a = (i / 16) * Math.PI * 2; p.push([i ? 'L' : 'M', Math.cos(a) * r, Math.sin(a) * r]); } p.push(['Z']); ink(c, P(p), { fill: col, line: 2.4 }); c.restore(); }
function speedLines(c, t, x, y, a) { if (a <= 0) return; const R = rng(Math.floor(t * 20)); c.save(); c.globalAlpha = a; c.strokeStyle = '#ffffff'; for (let i = 0; i < 40; i++) { const ang = R() * Math.PI * 2, r0 = 260 + R() * 120, r1 = r0 + 160 + R() * 300; c.lineWidth = 1 + R() * 3; c.beginPath(); c.moveTo(x + Math.cos(ang) * r0, y + Math.sin(ang) * r0); c.lineTo(x + Math.cos(ang) * r1, y + Math.sin(ang) * r1); c.stroke(); } c.restore(); }
function sweat(c, x, y, t) { for (let i = 0; i < 3; i++) { const u = (t * 1.1 + i / 3) % 1, px = x + (i - 1) * 30, py = y + u * 40; c.globalAlpha = 1 - u; ink(c, P([['M', px, py - 8], ['C', px + 5, py, px + 4.5, py + 5.5, px, py + 5.5], ['C', px - 4.5, py + 5.5, px - 5, py, px, py - 8], ['Z']]), { fill: '#c1dafa', line: 1.8 }); } c.globalAlpha = 1; }
function sparks(c, x, y, age, s = 1, seed = 1) { if (age < 0 || age > 0.35) return; const R = rng(seed * 97 + 3), a = 1 - age / 0.35; c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const ang = R() * Math.PI * 2, v = (160 + R() * 260) * s, d0 = v * age, d1 = d0 + 26 * s * a; c.strokeStyle = `rgba(255,${200 + R() * 55 | 0},120,${a})`; c.lineWidth = 3 * a + 1; c.beginPath(); c.moveTo(x + Math.cos(ang) * d0, y + Math.sin(ang) * d0 + 300 * age * age); c.lineTo(x + Math.cos(ang) * d1, y + Math.sin(ang) * d1 + 300 * age * age); c.stroke(); } glow(c, x, y, 60 * s * a, `rgba(255,230,150,${a * 0.8})`); c.restore(); }
function chunks(c, x, y, age, { n = 10, s = 1, col = '#7a7680', shade = '#5a5662', seed = 5, vx = 520, vy = 420, floor = G + 10, dur = 1.4 } = {}) { // ballistic debris that bounces + settles
  if (age < 0 || age > dur) return; const R = rng(seed), fade = clamp((dur - age) / 0.3);
  for (let i = 0; i < n; i++) { const ux = (R() - 0.5) * vx, uy = -(0.4 + R() * 0.6) * vy, r = (6 + R() * 12) * s, sp = (R() - 0.5) * 18; let px = x + ux * age, py = y + uy * age + 1100 * age * age, rot = sp * age;
    if (py > floor) { const tl = (-uy + Math.sqrt(uy * uy + 4 * 1100 * (floor - y))) / 2200; const ta = age - tl; px = x + ux * tl + ux * 0.25 * Math.min(ta, 0.3); py = floor - Math.max(0, Math.sin(Math.min(1, ta / 0.18) * Math.PI)) * 18 * s; rot = sp * tl; }
    c.save(); c.globalAlpha = fade; c.translate(px, py); c.rotate(rot); ink(c, P([['M', -r, 0], ['L', -r * 0.4, -r * 0.9], ['L', r * 0.8, -r * 0.6], ['L', r, r * 0.3], ['L', 0, r * 0.7], ['Z']]), { fill: R() > 0.5 ? col : shade, line: 2.2 }); c.restore(); }
  c.globalAlpha = 1;
}
function blood(c, x, y, age, s = 1, seed = 9) { // cartoon blood: droplets that arc out + small splats where they land
  if (age < 0 || age > 1.6) return; const R = rng(seed * 31 + 7), fade = clamp((1.6 - age) / 0.4);
  for (let i = 0; i < Math.round(9 * s); i++) { const ux = (R() - 0.5) * 380 * s, uy = -(120 + R() * 280) * s, r = (3 + R() * 5) * Math.min(1.3, s), fl = G + 4 + R() * 14;
    let px = x + ux * age, py = y + uy * age + 1000 * age * age; c.globalAlpha = fade;
    if (py >= fl) { const tl = (-uy + Math.sqrt(uy * uy + 4000 * (fl - y))) / 2000; px = x + ux * tl; ink(c, ell(px, fl, r * 2.2, r * 0.7), { fill: '#b3131a', line: 1.6 }); continue; }
    const vy = uy + 2000 * age, ang = Math.atan2(vy, ux); ink(c, ell(px, py, r * 1.5, r, ang), { fill: '#e0242c', line: 1.8, detail: (q) => { q.fillStyle = 'rgba(255,255,255,.6)'; q.fill(ell(px - r * 0.3, py - r * 0.3, r * 0.35, r * 0.25)); } }); }
  c.globalAlpha = 1;
}
function groundCrack(c, x, y, age, s = 1, seed = 3) { if (age < 0) return; const R = rng(seed), g = Math.min(1, age / 0.18), fade = clamp((3.0 - age) / 0.8); if (fade <= 0) return; c.save(); c.globalAlpha = fade; c.lineCap = 'round'; c.lineJoin = 'round';
  for (let b = 0; b < 7; b++) { const dir = (b / 6 - 0.5) * 2.6 + (R() - 0.5) * 0.3; let px = x, py = y; const pts = [[px, py]]; for (let j = 0; j < 5; j++) { px += Math.sin(dir + (R() - 0.5) * 0.8) * 40 * s * g; py += Math.abs(Math.cos(dir)) * 6 * s * g + (R() - 0.3) * 6 * g; pts.push([px, py]); }
    c.strokeStyle = INK; c.lineWidth = 6 * s; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.stroke(); c.strokeStyle = '#1a120c'; c.lineWidth = 3 * s; c.stroke(); }
  c.fillStyle = '#140c08'; c.fill(ell(x, y + 2, 40 * s * g, 9 * s * g)); c.restore(); }
function shockRing(c, x, y, age, s = 1, col = '255,236,170') { if (age < 0 || age > 0.6) return; const a = 1 - age / 0.6, r = (40 + age * 520) * s; c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(${col},${a})`; c.lineWidth = 8 * a + 1; c.beginPath(); c.ellipse(x, y, r, r * 0.26, 0, 0, Math.PI * 2); c.stroke(); c.restore(); }
function swish(c, pts, a) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.lineCap = 'round'; c.strokeStyle = '#ffffff'; for (let i = 0; i < 3; i++) { c.lineWidth = 10 - i * 3; c.beginPath(); c.moveTo(...pts[0]); c.quadraticCurveTo(...pts[1], ...pts[2]); c.stroke(); } c.restore(); }
function rock(c, t) { // AFRAID's boulder: smashed at 5.45
  const x = 600, y = G + 6;
  if (t >= 5.45 && t < DUR - 0.55) return;
  ink(c, P([['M', x - 70, y], ['C', x - 78, y - 60, x - 40, y - 104, x + 4, y - 102], ['C', x + 52, y - 100, x + 80, y - 60, x + 74, y], ['Q', x, y + 10, x - 70, y], ['Z']]), { fill: '#7a7680', shade: '#5a5662', shadeFn: (q) => { q.beginPath(); q.ellipse(x - 54, y - 40, 24, 50, 0, 0, Math.PI * 2); q.fill(); }, line: 3, detail: (q) => { lines(q, [[[x - 30, y - 84], [x + 10, y - 96, x + 44, y - 80]], [[x + 20, y - 40], [x + 30, y - 20]]], '#a8a4b0', 2.2); } });
}
function projectile(c, t, t0, t1, a, b, h, r = 7, glowy = false, spin = 0) { if (t < t0 || t > t1) return; const u = seg(t, t0, t1), x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * h;
  if (glowy) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, 40, 'rgba(255,236,160,.9)'); for (let k = 1; k < 6; k++) { const v = Math.max(0, u - k * 0.04); glow(c, lerp(a[0], b[0], v), lerp(a[1], b[1], v) - Math.sin(v * Math.PI) * h, 16 - k * 2, `rgba(255,220,140,${0.6 - k * 0.1})`); } c.restore(); }
  else { c.save(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.beginPath(); const v = Math.max(0, u - 0.12); c.moveTo(lerp(a[0], b[0], v), lerp(a[1], b[1], v) - Math.sin(v * Math.PI) * h); c.lineTo(x, y); c.stroke(); c.restore(); }
  ink(c, ell(x, y, r, r * 0.78, spin * u), { fill: glowy ? '#fff6d8' : '#9a96a2', line: 2.4 });
}
function hilt(c, x, y, rot) { c.save(); c.translate(x, y); c.rotate(rot); ink(c, P([['M', 0, -6], ['L', 18, -6], ['L', 18, 6], ['L', 0, 6], ['Z']]), { fill: '#6a4428', line: 2.2 }); ink(c, P([['M', 18, -20], ['L', 26, -20], ['L', 26, 20], ['L', 18, 20], ['Z']]), { fill: '#f0c040', line: 2.4 }); ink(c, P([['M', 26, -11], ['L', 70, -10], ['L', 62, -4], ['L', 74, 2], ['L', 64, 10], ['L', 26, 11], ['Z']]), { fill: '#dfe5ee', line: 2.6 }); c.restore(); }
function blade(c, x, y, rot) { c.save(); c.translate(x, y); c.rotate(rot); ink(c, P([['M', -60, -10], ['L', 70, -9], ['L', 94, 0], ['L', 70, 9], ['L', -52, 10], ['L', -62, 2], ['Z']]), { fill: '#dfe5ee', shade: '#a9b3c2', shadeFn: (q) => q.fillRect(-60, 1, 150, 12), line: 2.6 }); c.restore(); }
function sling(c, t, Af) { if (t < 3.75 || t > 4.45) return; const sh = [Af.st.x - 12 * Af.st.face * -1, Af.st.y - 195], a = Af.st.shF, hand = [Af.st.x + Af.st.face * Math.sin(a) * 84, Af.st.y - 195 + Math.cos(a) * 84];
  if (t < 4.3) { const sp = (t - 3.75) * 22, p = [hand[0] + Math.cos(sp) * 46, hand[1] - 10 + Math.sin(sp) * 16]; lines(c, [[hand, p]], INK, 3); ink(c, ell(p[0], p[1], 9, 7), { fill: '#6a4a30', line: 2.2 }); c.save(); c.globalAlpha = 0.5; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.ellipse(hand[0], hand[1] - 10, 46, 16, 0, 0, Math.PI * 2); c.stroke(); c.restore(); }
}
function helmetFly(c, t) { if (t < 19.5 || t > 21.2) return; const u = t - 19.5; for (const [sd, vx] of [[-1, -260], [1, 340]]) { const x = 430 + vx * u + sd * 20, y = 470 - 520 * u + 900 * u * u; if (y > G + 30) continue; c.save(); c.translate(x, y); c.rotate(sd * u * 9); ink(c, P([['M', 0, -30], ['C', sd * 30, -34, sd * 50, -12, sd * 48, 18], ['L', sd * 10, 10], ['L', sd * 16, -2], ['L', 0, 4], ['Z']]), { fill: '#c99a45', shade: '#9a7030', shadeFn: (q) => q.fillRect(-60, 4, 120, 20), line: 3 }); c.restore(); } }
function clubShatter(c, t) { const age = t - 16.35; if (age < 0) return; chunks(c, 330, 690, age, { n: 14, s: 1.4, col: '#8a5a32', shade: '#62401f', seed: 44, vx: 900, vy: 700, dur: 2.2 }); chunks(c, 330, 690, age, { n: 6, s: 0.8, col: '#d8dde6', shade: '#aab0ba', seed: 45, vx: 800, vy: 800, dur: 2.2 }); }
function dizzyStars(c, t, x, y) { c.save(); c.font = '900 30px Barlow'; c.textAlign = 'center'; c.lineJoin = 'round'; for (let i = 0; i < 4; i++) { const a = t * 5 + i * Math.PI / 2, px = x + Math.cos(a) * 60, py = y + Math.sin(a) * 16; c.lineWidth = 6; c.strokeStyle = INK; c.strokeText('★', px, py); c.fillStyle = '#ffe14a'; c.fillText('★', px, py); } c.restore(); }
function laughText(c, t, x, y, t0, t1) { if (t < t0 || t > t1) return; const R = rng(Math.floor(t * 6)); c.save(); c.font = '900 34px Barlow'; c.textAlign = 'center'; c.lineJoin = 'round'; for (let i = 0; i < 3; i++) { const px = x + (R() - 0.5) * 220, py = y + (R() - 0.5) * 100, a = R() * 0.6 - 0.3; c.save(); c.translate(px, py); c.rotate(a); c.lineWidth = 7; c.strokeStyle = INK; c.strokeText('HA!', 0, 0); c.fillStyle = '#ff6a4a'; c.fillText('HA!', 0, 0); c.restore(); } c.restore(); }

// ---------------------------------------------------------------- HUD — TRIES counters + K.O. payoff
const TRIES = { p: [2.75, 9.05, 10.75, 12.5, 13.4, 14.45], a: [5.45, 10.75, 12.5, 13.95] };
const triesAt = (t, key) => (t > DUR - 0.55 ? 0 : TRIES[key].filter((x) => t >= x).length);
function hud(c, t) {
  const lanes = [{ key: 'p', label: 'PROUD', x: 178, color: '#8fe6a8' }, { key: 'a', label: 'AFRAID', x: 548, color: '#ffd46a' }];
  if (t >= 16.4 && t < DUR - 0.55) lanes.splice(1, 0, { key: 'j', label: 'JESUS', x: 362, color: '#fdf8e0', pop: t - 16.4 });
  c.save(); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  for (const L of lanes) {
    c.save(); const lp = L.pop !== undefined ? (L.pop < 0.2 ? lerp(0.2, 1.15, easeOut(L.pop / 0.2)) : lerp(1.15, 1, sm(seg(L.pop, 0.2, 0.32)))) : 1;
    c.translate(L.x, 410); c.scale(lp, lp); c.translate(-L.x, -410);
    c.font = '800 28px Barlow'; c.lineWidth = 5; c.strokeStyle = '#05070d'; c.strokeText(L.label, L.x, 397); c.fillStyle = L.color; c.fillText(L.label, L.x, 397);
    if (L.key === 'j') {
      const win = t >= 20.85, wa = t - 20.85, ws = win ? (wa < 0.16 ? lerp(2.2, 0.9, easeOut(wa / 0.16)) : lerp(0.9, 1, sm(seg(wa, 0.16, 0.28)))) : 1;
      c.save(); c.translate(L.x, 432); c.scale(ws, ws); c.font = '900 30px Barlow'; c.lineWidth = 6; c.strokeStyle = '#000'; const s = win ? '1 TRY · 1 WIN' : '1 TRY'; c.strokeText(s, 0, 0); c.fillStyle = win ? '#ffd367' : '#ffffff'; c.fillText(s, 0, 0); c.restore();
      if (win) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, L.x, 422, 90, `rgba(255,210,120,${0.35 + 0.1 * Math.sin(t * 6)})`); c.restore(); }
      c.restore(); continue;
    }
    const n = triesAt(t, L.key), last = TRIES[L.key].filter((x) => t >= x).pop() ?? -9, age = t - last, ps = age < 0.2 ? lerp(1.7, 1, easeOut(age / 0.2)) : 1, sh = age < 0.3 ? Math.sin(t * 90) * 4 * (1 - age / 0.3) : 0;
    c.font = '800 21px Barlow'; c.lineWidth = 4; c.strokeStyle = '#000'; c.strokeText('TRIES', L.x - 20 + sh, 430); c.fillStyle = '#d8dce6'; c.fillText('TRIES', L.x - 20 + sh, 430);
    c.save(); c.translate(L.x + 30 + sh, 432); c.scale(ps, ps); c.font = '900 34px Barlow'; c.lineWidth = 6; c.strokeStyle = '#000'; c.strokeText(String(n), 0, 0); c.fillStyle = n ? '#ff4b5c' : '#ffffff'; c.fillText(String(n), 0, 0); c.restore();
    if (age < 0.55) { const a = 1 - age / 0.55, s = lerp(1.6, 1, easeOut(Math.min(1, age / 0.15))); c.save(); c.globalAlpha = a; c.translate(L.x + 60, 412 - age * 40); c.scale(s, s); c.lineWidth = 9; c.strokeStyle = '#000'; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, -10); c.lineTo(10, 10); c.moveTo(10, -10); c.lineTo(-10, 10); c.stroke(); c.lineWidth = 5; c.strokeStyle = '#ff3b3b'; c.stroke(); c.restore(); }
    c.restore();
  }
  c.restore();
}
function koSlam(c, t) { const age = t - 19.55; if (age < 0 || age > 1.6) return; const a = clamp((1.6 - age) / 0.25), s = age < 0.14 ? lerp(3, 0.92, easeOut(age / 0.14)) : lerp(0.92, 1, sm(seg(age, 0.14, 0.26)));
  c.save(); c.globalAlpha = a; c.translate(360, 640); c.rotate(-0.12); c.scale(s, s);
  const p = []; for (let i = 0; i < 22; i++) { const r = i % 2 ? 120 : 170 + (i % 4) * 16, an = (i / 22) * Math.PI * 2; p.push([i ? 'L' : 'M', Math.cos(an) * r * 1.25, Math.sin(an) * r * 0.75]); } p.push(['Z']);
  ink(c, P(p), { fill: '#ffe14a', line: 6, detail: (q) => { q.fillStyle = '#ff8a1a'; q.fill(ell(0, 0, 130, 74)); } });
  c.font = '900 120px Barlow'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = '#140a04'; c.strokeText('K.O.', 0, 6); c.fillStyle = '#ffffff'; c.fillText('K.O.', 0, 6);
  c.restore(); }
function ctaOverlay(c, t) {
  const a = sm(seg(t, 25.5, 25.8)) * (1 - sm(seg(t, 27.4, 27.6))); if (a <= 0) return;
  const bounce = Math.abs(Math.sin((t - 25.5) * 6)) * 14, pulse = 1 + 0.06 * Math.sin((t - 25.5) * 12), pop = t < 25.8 ? lerp(0.3, 1.1, easeOut(seg(t, 25.5, 25.72))) : 1;
  c.save(); c.globalAlpha = a; c.translate(360, 572); c.scale(pop * pulse, pop * pulse);
  ink(c, P([['M', -190, -46], ['Q', -190, -66, -170, -66], ['L', 170, -66], ['Q', 190, -66, 190, -46], ['L', 190, 22], ['Q', 190, 42, 170, 42], ['L', -40, 42], ['L', -66, 70], ['L', -62, 42], ['L', -170, 42], ['Q', -190, 42, -190, 22], ['Z']]), { fill: '#ffffff', line: 5 });
  c.font = '900 38px Barlow'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1a0d08'; c.fillText('MY GIANT IS ...', 0, -10);
  c.restore();
  c.save(); c.globalAlpha = a; c.translate(640, 1020 + bounce); ink(c, P([['M', -14, -70], ['L', 14, -70], ['L', 14, -20], ['L', 34, -20], ['L', 0, 16], ['L', -34, -20], ['L', -14, -20], ['Z']]), { fill: '#ffd367', line: 4 }); c.restore();
}
function grade(c, gold) {
  const v = c.createRadialGradient(360, 760, 260, 360, 760, 820); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(${gold > 0.5 ? '50,16,0' : '10,0,24'},${0.55 - gold * 0.15})`); c.fillStyle = v; c.fillRect(0, 0, W, H);
  c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = `rgba(255,170,60,${0.35 * gold})`; c.fillRect(0, 0, W, H); c.fillStyle = `rgba(90,40,160,${0.28 * (1 - gold)})`; c.fillRect(0, 0, W, H); c.restore();
}
function motes(c, t, gold) { const R = rng(55); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const ph = R() * 50, x = (R() * W + Math.sin(t * 0.5 + ph) * 20 + t * (6 + R() * 8)) % W, y = 500 + R() * 460 + Math.sin(t * 0.8 + ph) * 10; c.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(t + ph)); c.fillStyle = gold > 0.5 ? '#fff0b0' : '#ffb080'; c.fill(ell(x, y, 1.3, 1.3)); } c.restore(); }

// ---------------------------------------------------------------- frame
let FRAME0 = null;
function person(o, clipY) { const { k, st } = o; c.save(); if (clipY) { c.beginPath(); c.rect(-100, -100, W + 200, clipY + 100); c.clip(); } if (!st.rot) drawChar(c, k, st); else { c.translate(st.x, st.y); c.rotate(st.rot); drawChar(c, k, { ...st, x: 0, y: 0 }); } c.restore(); }
function drawWorld(t) {
  const gold = t > DUR - 0.55 ? 0 : sm(seg(t, 16.35, 17.3)), [sx, sy] = shakeAt(t), [z, fx, fy] = camAt(t);
  const tx = 360 - fx * z + sx, ty = 700 - fy * z + sy;
  c.setTransform(S * z, 0, 0, S * z, S * tx, S * ty);
  c.drawImage(VAL_D, -40, -40, W + 80, H + 80); if (gold > 0) { c.globalAlpha = gold; c.drawImage(VAL_G, -40, -40, W + 80, H + 80); c.globalAlpha = 1; }
  motes(c, t, gold);
  const J = jesus(t), Pr = proud(t), Af = afraid(t), Gi = giant(t);
  // light streak + glow under Jesus
  c.save(); c.globalCompositeOperation = 'lighter';
  if (t > 15.9 && t < 16.6) { const a = 1 - seg(t, 16.2, 16.6); const g = c.createLinearGradient(J.st.x, 0, 760, 0); g.addColorStop(0, `rgba(255,230,160,${0.8 * a})`); g.addColorStop(1, 'rgba(255,230,160,0)'); c.fillStyle = g; c.fillRect(J.st.x, G - 260, 760 - J.st.x, 240); }
  if (J.st.vis) { c.save(); c.translate(J.st.x, J.st.y + 4); c.scale(1, 0.24); glow(c, 0, 0, 110, 'rgba(255,214,120,.75)'); c.restore(); glow(c, J.st.x, J.st.y - 150, 150, 'rgba(255,220,140,.25)'); }
  c.restore();
  // ground damage under everything
  for (const e of EV) if (e.k === 'quake') groundCrack(c, e.x, e.y, t - e.t, e.s * 0.7, Math.round(e.t * 10));
  const gp = drawGiantRig(c, Gi);
  if (Gi.dizzy) dizzyStars(c, t, gp.forehead[0], gp.forehead[1] - 10);
  for (const e of EV) { const a = t - e.t; if (e.k === 'stomp' || e.k === 'land' || e.k === 'fall' || e.k === 'quake' || e.k === 'smash') dust(c, e.x, Math.max(e.y, 930), a, e.s * 0.9, e.k === 'fall' ? 1.4 : 0.9); }
  person(Af, Af.st.hide > 0 && t < 5.45 ? G + 2 : 0);
  rock(c, t);
  person(Pr);
  if (J.st.vis) drawChar(c, J.k, { ...J.st, y: J.st.y + (t > 16.3 ? Math.sin(t * 3) : 0) });
  sling(c, t, Af);
  // projectiles + broken bits
  if (t >= 2.2 && t < 3.6) { const u = t - 2.2, x = 400 + 260 * u, y = 820 - 620 * u + 900 * u * u; if (y < G + 4) blade(c, x, y, u * 14); else blade(c, 400 + 260 * 1.06, G, 0.06); }
  if (t >= 3.6 && t < 5.45) blade(c, 676, G - 4, 0.06);
  projectile(c, t, 4.3, 4.55, [610, 700], [430, 660], 70, 8);
  projectile(c, t, 13.15, 13.4, [330, 760], [430, 470], 80, 0);
  if (t >= 13.15 && t < 13.4) { const u = seg(t, 13.15, 13.4); hilt(c, lerp(330, 430, u), lerp(760, 470, u) - Math.sin(u * Math.PI) * 80, u * 14); }
  if (t >= 13.4 && t < 14.2) { const u = t - 13.4, x = 430 - 200 * u, y = 470 - 300 * u + 1300 * u * u; if (y < G) hilt(c, x, y, 14 + u * 12); }
  for (const [t0, dy] of [[13.55, 0], [13.7, -20], [13.85, 20]]) projectile(c, t, t0 - 0.0, t0 + 0.07, [540, 760], [440, 660 + dy], 20, 5);
  projectile(c, t, 19.25, 19.5, [240, 760], [430, 478], 70, 8, true);
  if (t >= 18.88 && t < 19.25) { const j = jesus(t).st; ink(c, ell(j.x + Math.sin(j.shF) * 82, j.y - 195 + Math.cos(j.shF) * 82, 7, 5.5), { fill: '#fff6d8', line: 2.4 }); }
  clubShatter(c, t); helmetFly(c, t);
  // swipes
  swish(c, [[300, 720], [360, 600], [400, 840]], t > 2.05 && t < 2.3 ? 1 - seg(t, 2.05, 2.3) : 0);
  swish(c, [[640, 560], [700, 760], [620, 930]], t > 5.25 && t < 5.55 ? 1 - seg(t, 5.25, 5.55) : 0);
  swish(c, [[560, 560], [470, 470], [330, 720]], t > 14.35 && t < 14.6 ? 1 - seg(t, 14.35, 14.6) : 0);
  swish(c, [[520, 360], [450, 420], [330, 690]], t > 16.1 && t < 16.4 ? 1 - seg(t, 16.1, 16.4) : 0);
  // hit FX from the event list
  for (const [i, e] of EV.entries()) { const a = t - e.t;
    if (['clang', 'tink', 'block'].includes(e.k)) sparks(c, e.x, e.y, a, e.s, i + 1);
    if (['clang', 'hit', 'shatter', 'smash', 'tok', 'tink', 'quake', 'ko', 'block'].includes(e.k)) impactStar(c, e.x, e.y, a, e.s * (e.k === 'tok' || e.k === 'tink' ? 0.6 : 1.2), e.k === 'block' ? '#fff6d0' : '#fff3b0');
    if (e.k === 'shatter') chunks(c, e.x, e.y, a, { n: 8, s: 0.6, seed: 21, vx: 500, vy: 300, dur: 1.2 });
    if (e.k === 'smash') chunks(c, 600, 900, a, { n: 14, s: 1.3, seed: 31, vx: 760, vy: 620, dur: 1.8 });
    if (e.k === 'quake') { chunks(c, e.x, e.y, a, { n: 10, s: 0.9, col: '#6a5a3a', shade: '#4a3e28', seed: 51 + i, vx: 600, vy: 520, dur: 1.2 }); shockRing(c, e.x, e.y, a, e.s * 0.8, '255,220,170'); }
    if (e.k === 'block') { shockRing(c, e.x, e.y, a, 2.2); burst(c, e.x, e.y + 240, a); }
    if (e.blood) blood(c, e.x, e.y, a, e.blood, i + 2);
    if (e.k === 'ko') { blood(c, e.x - 6, e.y + 10, a, 0.7, 77); sparks(c, e.x, e.y, a, 1.2, 88); }
    if (e.k === 'fall') shockRing(c, e.x, e.y, a, 2.4, '255,210,150');
  }
  laughText(c, t, 330, 450, 8.55, 9.05);
  if ((t > 3.3 && t < 5.1) || (t > 9.75 && t < 10.0)) sweat(c, Pr.st.x + 120, G - 60, t);
  if (t > 11.85 && t < 12.35) { sweat(c, 380, 740, t); sweat(c, 330, 750, t + 0.3); }
  if (t > 14.95 && t < 16.35) sweat(c, 330, 690, t);
  // speed lines + slow-mo vignette
  speedLines(c, t, 360, 800, t > 1.9 && t < 2.22 ? 0.8 : 0);
  speedLines(c, t, 380, 760, t > 9.05 && t < 9.4 ? 0.7 : 0);
  speedLines(c, t, 300, 760, t > 15.5 && t < 16.35 ? 0.55 * sm(seg(t, 15.5, 15.7)) : 0);
  speedLines(c, t, 430, 480, t > 19.25 && t < 19.55 ? 0.8 : 0);
  if (t > 15.5 && t < 16.4) { const a = sm(seg(t, 15.5, 15.8)) * (1 - sm(seg(t, 16.3, 16.4))) * 0.55; const v = c.createRadialGradient(330, 760, 200, 330, 760, 700); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = v; c.fillRect(-200, -200, W + 400, H + 400); }
}
function renderFrame(f, fmt = 'png', q = 0.95) {
  const t = (f % (DUR * FPS)) / FPS, gold = t > DUR - 0.55 ? 0 : sm(seg(t, 16.35, 17.3));
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W * S, H * S);
  drawWorld(t);
  c.setTransform(S, 0, 0, S, 0, 0); grade(c, gold);
  for (const t0 of [5.45, 10.75, 14.45, 16.35, 19.5]) if (t >= t0 && t < t0 + 3 / FPS) { c.save(); c.globalCompositeOperation = 'difference'; c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.restore(); }
  if (t > 16.33 && t < 16.6) { c.fillStyle = `rgba(255,245,210,${0.85 * (1 - seg(t, 16.33, 16.6))})`; c.fillRect(0, 0, W, H); }
  koSlam(c, t); hud(c, t); ctaOverlay(c, t);
  c.setTransform(1, 0, 0, 1, 0, 0);
  const [ci, ca, cb] = cardLayer(t, CARDS);
  if (ca > 0) { c.save(); c.globalAlpha = ca; if (cb > 0.01) c.filter = `blur(${cb * 10 * S}px)`; c.drawImage(CARD_IMG[ci], 0, 0); c.restore(); }
  if (FRAME0 && t > DUR - 0.3) { c.globalAlpha = sm(seg(t, DUR - 0.3, DUR)); c.drawImage(FRAME0, 0, 0); c.globalAlpha = 1; }
  return fmt === 'none' ? '' : out.toDataURL(fmt === 'jpeg' ? 'image/jpeg' : 'image/png', q);
}
window.renderFrame = renderFrame;
window.renderThumbArt = () => {
  c.setTransform(S, 0, 0, S, 0, 0); c.clearRect(0, 0, W, H);
  const g = c.createRadialGradient(330, 640, 20, 360, 640, 900); g.addColorStop(0, '#fff6c0'); g.addColorStop(0.16, '#ffd04a'); g.addColorStop(0.4, '#ff7a2a'); g.addColorStop(0.68, '#d02a5a'); g.addColorStop(1, '#2a0d5a');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.globalCompositeOperation = 'soft-light'; c.translate(330, 640); for (let i = 0; i < 24; i++) { c.rotate(Math.PI / 12); c.fillStyle = i % 2 ? 'rgba(255,255,255,.35)' : 'rgba(120,0,60,.25)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-90, -1400); c.lineTo(90, -1400); c.fill(); } c.restore();
  // giant (right) brings the club down — it shatters on Jesus's raised palm
  drawGiantRig(c, { x: 640, y: 1640, scale: 2.0, t: 0.4, handR: [-30, -640], club: 0.62, mouth: 1, crack: 0.6, drop: 10, lean: -0.05, look: -1, handL: [140, -120] });
  c.fillStyle = 'rgba(42,13,70,.28)'; c.fillRect(0, 0, W, H);
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 340, 650, 280, 'rgba(255,236,170,.95)'); c.restore();
  chunks(c, 350, 640, 0.1, { n: 16, s: 2.4, col: '#8a5a32', shade: '#62401f', seed: 44, vx: 2200, vy: 1500, dur: 2, floor: 2000 });
  sparks(c, 345, 660, 0.08, 2.4, 3);
  drawChar(c, CAST.jesus, { x: 250, y: 1190, scale: 1.75, shF: 2.75, elF: -0.2, shB: -0.9, elB: -0.3, tilt: -0.04 });
  drawChar(c, { ...AFRAID, expr: 'worried' }, { x: 560, y: 1520, scale: 2.0, face: -1, shF: 2.0, elF: 1.9, shB: 1.6, elB: 1.8, tilt: 0.12 });
  for (const [x, y, sc] of [[450, 900, 2.0], [650, 870, 1.6]]) ink(c, P([['M', x, y - 9 * sc], ['C', x + 6 * sc, y, x + 5 * sc, y + 6 * sc, x, y + 6 * sc], ['C', x - 5 * sc, y + 6 * sc, x - 6 * sc, y, x, y - 9 * sc], ['Z']]), { fill: '#bfe2ff', line: 3 });
  const v = c.createRadialGradient(360, 640, 380, 360, 640, 900); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(30,0,40,.55)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  return out.toDataURL('image/jpeg', 0.95);
};
await document.fonts.load('600 38px Barlow'); await document.fonts.load('900 56px Barlow'); await document.fonts.load('800 28px Barlow'); await document.fonts.load('800 25px Barlow'); await document.fonts.ready;
CARD_IMG = CARDS.map((cd) => offscreen((x) => paintCard(x, cd)));
renderFrame(0, 'none'); FRAME0 = document.createElement('canvas'); FRAME0.width = W * S; FRAME0.height = H * S; FRAME0.getContext('2d').drawImage(out, 0, 0);
window.ready = window.ok = true;
