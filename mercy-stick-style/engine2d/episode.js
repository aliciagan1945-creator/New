// "WHO WILL / SINK?" (walk on the water) — full 28 s episode in the Mercy Stick look. Pure Canvas2D.
// Design space 720×1280 (reference native), drawn at S = 1.5 → 1080×1920, 60 fps, seamless loop.
// Story formula: hook → pride (flaw A) → fear (flaw B) → both sink → "nobody can alone" → Jesus comes down (night→gold)
//                → grace lifts each one (badges) → GRACE stamp → thesis + verse.
import { INK, P, ell, ink, lines, glow, rng, clamp, lerp, easeOut, easeInOut } from './paint.js';
import { drawChar, CAST } from './char2d.js';

const W = 720, H = 1280, S = 1.5, FPS = 60, DUR = 28, GROUND = 896, YW = GROUND + 52; // YW = water line in front of the pier
const out = document.getElementById('out'), c = out.getContext('2d');
const seg = (t, a, b) => clamp((t - a) / (b - a)), sm = (u) => u * u * (3 - 2 * u);
function offscreen(draw) { const cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S; const x = cv.getContext('2d'); x.scale(S, S); draw(x); return cv; }

// ---------------------------------------------------------------- stage
const PAL = {
  night: { sky: ['#10141c', '#0b0e19', '#0f1727', '#121a2b', '#1b2339'], heaven: 'rgba(135,113,77,.85)', star: 1, hills: '#131825', sea: ['#1d2740', '#141c2f', '#0f1524', '#0a0d16'], refl: 'rgba(140,118,80,.22)', tick: [150, 170, 205], rim: '#4c5a78' },
  gold: { sky: ['#3b2512', '#6a4219', '#9c6424', '#cf8f38', '#f2bd62'], heaven: 'rgba(255,226,150,1)', star: 0.25, hills: '#6b4420', sea: ['#e7b866', '#b98440', '#7c5226', '#3a2410'], refl: 'rgba(255,220,140,.55)', tick: [255, 230, 175], rim: '#ffe1a0' },
};
function paintSky(c, p) {
  const g = c.createLinearGradient(0, 0, 0, GROUND); p.sky.forEach((col, i) => g.addColorStop([0, 0.2, 0.45, 0.7, 1][i], col));
  c.fillStyle = g; c.fillRect(0, 0, W, GROUND);
  glow(c, 360, -10, p === PAL.gold ? 440 : 300, p.heaven);
  const R = rng(11); c.fillStyle = '#ffffff';
  for (let i = 0; i < 70; i++) { const x = R() * W, y = R() * 840, r = R() < 0.85 ? 0.7 : 1.2; c.globalAlpha = (0.35 + R() * 0.6) * p.star; c.fill(ell(x, y, r, r)); }
  c.globalAlpha = 1; c.fillStyle = p.hills;
  c.fill(P([['M', 0, 868], ['C', 70, 846, 130, 858, 190, 850], ['C', 250, 842, 300, 860, 360, 862], ['C', 430, 864, 470, 846, 540, 848], ['C', 610, 850, 660, 840, 720, 852], ['L', 720, 880], ['L', 0, 880], ['Z']]));
  c.fillStyle = 'rgba(255,200,120,.75)'; for (const [x, y] of [[96, 858], [104, 860], [560, 852], [610, 851], [618, 853]]) c.fill(ell(x, y, 1.2, 1.2));
  const s = c.createLinearGradient(0, 878, 0, H); s.addColorStop(0, p.sea[0]); s.addColorStop(0.05, p.sea[1]); s.addColorStop(0.35, p.sea[2]); s.addColorStop(1, p.sea[3]);
  c.fillStyle = s; c.fillRect(0, 878, W, H - 878);
  c.save(); c.translate(360, 990); c.scale(0.55, 1); glow(c, 0, 0, 120, p.refl); c.restore();
  const R2 = rng(5);
  for (let i = 0; i < 60; i++) { const y = 884 + Math.pow(R2(), 1.6) * 220, x = R2() * W, w = 6 + (y - 880) * 0.08; c.strokeStyle = `rgba(${p.tick},${0.2 - (y - 880) / 1800})`; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - 2.5, x + w, y); c.stroke(); }
  c.fillStyle = 'rgba(10,10,20,.8)'; c.fillRect(0, 877, W, 1.2); c.fillStyle = p.rim; c.fillRect(0, 878, W, 1.4);
}
function paintProps(c) {
  // flat wet rock in the left lane (PROUD starts on it)
  ink(c, P([['M', 116, GROUND + 4], ['C', 117, GROUND - 9, 132, GROUND - 14, 156, GROUND - 13], ['C', 180, GROUND - 14, 195, GROUND - 9, 197, GROUND + 4], ['Q', 156, GROUND + 10, 116, GROUND + 4], ['Z']]),
    { fill: '#3d4456', shade: '#2a2f3d', shadeFn: (x) => x.fillRect(110, GROUND - 4, 100, 20), detail: (x) => lines(x, [[[126, GROUND - 9], [156, GROUND - 12.5, 186, GROUND - 9]]], '#6a7590', 1.6) });
  c.strokeStyle = 'rgba(150,170,205,.4)'; c.lineWidth = 1.3; c.beginPath(); c.ellipse(156, GROUND + 5, 48, 6, 0, 0, Math.PI * 2); c.stroke();
  // pier (ANXIOUS lane)
  const x0 = 452;
  for (const px of [470, 560, 650]) {
    ink(c, P([['M', px - 7, GROUND], ['L', px + 7, GROUND], ['L', px + 7, 1010], ['L', px - 7, 1010], ['Z']]), { fill: '#5d4331', shade: '#43301f', shadeFn: (x) => x.fillRect(px + 1, GROUND, 8, 120), line: 2.2 });
    c.strokeStyle = 'rgba(150,170,205,.35)'; c.lineWidth = 1.3; c.beginPath(); c.ellipse(px, 1008, 16, 3.5, 0, 0, Math.PI * 2); c.stroke();
  }
  ink(c, P([['M', x0, GROUND - 2], ['L', W + 5, GROUND - 2], ['L', W + 5, GROUND + 14], ['L', x0 + 4, GROUND + 14], ['Z']]), {
    fill: '#8a6447', shade: '#6a4a33', shadeFn: (x) => x.fillRect(x0, GROUND + 7, 300, 10),
    detail: (x) => { for (let i = x0 + 26; i < W; i += 30) lines(x, [[i, GROUND - 2], [i - 1, GROUND + 14]], '#5a3f2c', 1.3); lines(x, [[x0 + 4, GROUND + 1], [W, GROUND + 1]], '#b08763', 1.4); },
  });
  ink(c, P([['M', x0 + 8, GROUND - 46], ['L', x0 + 22, GROUND - 46], ['L', x0 + 22, GROUND - 1], ['L', x0 + 8, GROUND - 1], ['Z']]), { fill: '#7a5a40', shade: '#5a412d', shadeFn: (x) => x.fillRect(x0 + 16, GROUND - 50, 8, 60) });
  ink(c, ell(x0 + 15, GROUND - 46, 7, 2.6), { fill: '#9a7656', line: 2 });
  ink(c, P([['M', x0 + 5, GROUND - 30], ['Q', x0 + 15, GROUND - 26, x0 + 25, GROUND - 30], ['L', x0 + 25, GROUND - 24], ['Q', x0 + 15, GROUND - 20, x0 + 5, GROUND - 24], ['Z']]), { fill: '#c9a46a', line: 2 });
  ink(c, P([['M', 692, GROUND - 120], ['L', 704, GROUND - 120], ['L', 704, GROUND - 1], ['L', 692, GROUND - 1], ['Z']]), { fill: '#7a5a40', shade: '#5a412d', shadeFn: (x) => x.fillRect(699, GROUND - 130, 8, 140) });
  lines(c, [[698, GROUND - 112], [678, GROUND - 112], [678, GROUND - 104]], INK, 2.2);
  const lp = new Path2D(); lp.roundRect(669, GROUND - 104, 18, 22, 4);
  ink(c, lp, { fill: '#3a2c22', line: 2.2, detail: (x) => { x.fillStyle = '#ffd27a'; x.fillRect(672, GROUND - 100, 12, 15); } });
}
const SKY_N = offscreen((x) => paintSky(x, PAL.night)), SKY_G = offscreen((x) => paintSky(x, PAL.gold)), PROPS = offscreen(paintProps);

// ---------------------------------------------------------------- title cards (cached, swapped with a 9-frame fade + blur and 3 empty frames)
const RED = ['#ff4b3e', ['#3a0000', '#7a0d0a', '#b0201a']], GOLD = ['#ffd367', ['#a0640f', '#e8961c', '#ffc23a']], YEL = ['#f3d36b', ['#a0640f', '#e8961c', '#ffc23a']];
const CARDS = [
  { t: 0.0, l1: 'WHO WILL', l2: [['SINK?']] },
  { t: 3.2, l1: 'PROUD SAYS', l2: [['I CAN DO IT MYSELF.']] },
  { t: 6.8, l1: 'FEAR SAYS', l2: [['WHAT IF I SINK?']] },
  { t: 10.4, l1: 'BOTH OF THEM', l2: [['STARTED TO '], ['SINK.', ...RED]] },
  { t: 13.4, l1: 'NOBODY CAN DO IT', l2: [['ON THEIR OWN.']] },
  { t: 15.6, l1: 'THEN', l2: [['JESUS', ...GOLD], [' CAME DOWN.']] },
  { t: 18.8, l1: "HE DIDN'T WAIT", l2: [['FOR THEM TO SWIM.']] },
  { t: 22.4, l1: 'HE PULLED THEM UP', l2: [['BY '], ['GRACE.', ...YEL]] },
  { t: 25.4, l1: 'KEEP YOUR EYES', l2: [['ON '], ['JESUS.', ...GOLD]], verse: 'MATTHEW 14:31' },
];
function measureTracked(c, str, track) { let w = 0; for (const ch of str) w += c.measureText(ch).width + track; return w - track; }
function drawTrackedAt(c, str, x, y, track, mode) { let cx = x; for (const ch of str) { mode === 'stroke' ? c.strokeText(ch, cx, y) : c.fillText(ch, cx, y); cx += c.measureText(ch).width + track; } }
function paintCard(c, card) {
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  const sg = c.createLinearGradient(0, 150, 0, 380); sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(0.25, 'rgba(0,0,0,.42)'); sg.addColorStop(0.75, 'rgba(0,0,0,.42)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = sg; c.fillRect(0, 150, W, 230);
  c.font = '600 38px Barlow'; const t1 = 0.27 * 38, w1 = measureTracked(c, card.l1, t1);
  const full = card.l2.map((s) => s[0]).join('');
  let fs2 = 56; c.font = `900 ${fs2}px Barlow`; let w2 = measureTracked(c, full, 0.04 * fs2);
  if (w2 > 497) { fs2 *= 497 / w2; c.font = `900 ${fs2}px Barlow`; w2 = measureTracked(c, full, 0.04 * fs2); }
  const rw = Math.min(524, Math.max(w1, w2) + 30);
  for (const y of [184, 344]) { c.fillStyle = 'rgba(0,0,0,.85)'; c.fillRect(360 - rw / 2, y - 1.5, rw, 3.6); c.fillStyle = '#ffffff'; c.fillRect(360 - rw / 2, y - 0.5, rw, 1.8); }
  c.font = '600 38px Barlow'; c.lineJoin = 'round'; c.lineWidth = 2.4; c.strokeStyle = 'rgba(0,0,0,.9)';
  drawTrackedAt(c, card.l1, 360 - w1 / 2, 239, t1, 'stroke'); c.fillStyle = '#ffffff'; drawTrackedAt(c, card.l1, 360 - w1 / 2, 239, t1, 'fill');
  c.font = `900 ${fs2}px Barlow`; const t2 = 0.04 * fs2;
  const segs = []; let x = 360 - w2 / 2;
  for (const s of card.l2) { segs.push({ str: s[0], x, fill: s[1] || '#fffef4', glow: s[2] || ['#a0640f', '#e8961c', '#ffb52a'] }); x += measureTracked(c, s[0], t2) + c.measureText(' ').width * 0 + t2; }
  [[22, 0, 0.55], [12, 1, 0.9], [5, 2, 1]].forEach(([blur, gi, al]) => { c.save(); c.filter = `blur(${blur * S}px)`; c.globalAlpha = al; for (const sgm of segs) { c.fillStyle = sgm.glow[gi]; drawTrackedAt(c, sgm.str, sgm.x, 313, t2, 'fill'); drawTrackedAt(c, sgm.str, sgm.x, 313, t2, 'fill'); } c.restore(); });
  for (const sgm of segs) { c.fillStyle = sgm.fill; drawTrackedAt(c, sgm.str, sgm.x, 313, t2, 'fill'); }
  if (card.verse) { c.font = '800 25px Barlow'; const tv = 0.28 * 25, wv = measureTracked(c, card.verse, tv); c.lineWidth = 3; c.strokeStyle = '#000'; drawTrackedAt(c, card.verse, 360 - wv / 2, 476, tv, 'stroke'); c.fillStyle = '#ffd98a'; drawTrackedAt(c, card.verse, 360 - wv / 2, 476, tv, 'fill'); }
}
let CARD_IMG = [];
function cardLayer(t) { // returns [index, alpha, blur]
  let i = 0; for (let k = 0; k < CARDS.length; k++) if (t >= CARDS[k].t) i = k;
  const next = CARDS[i + 1] ? CARDS[i + 1].t : 99, D = 9 / FPS, G = 3 / FPS;
  if (t > next - D - G) { const u = seg(t, next - D - G, next - G); return [i, 1 - u, u]; }
  if (i > 0 && t < CARDS[i].t + D) { const u = seg(t, CARDS[i].t, CARDS[i].t + D); return [i, u, 1 - u]; }
  return [i, 1, 0];
}

// ---------------------------------------------------------------- timeline: characters
const STEP_T = [3.9, 4.9, 5.9], STEP_X = [156, 174, 192, 210], STEP_SINK = [-12, 26, 62, 104];
function proud(t) {
  const k = { ...CAST.proud }, st = { x: 156, sink: -12, shF: 1.95, elF: 1.15, shB: -0.65, elB: 1.95, tilt: -0.1, lean: -0.03, face: 1 };
  for (let i = 0; i < 3; i++) {
    const u = seg(t, STEP_T[i], STEP_T[i] + 0.45);
    if (t >= STEP_T[i]) { st.x = lerp(STEP_X[i], STEP_X[i + 1], sm(u)); st.sink = lerp(STEP_SINK[i], STEP_SINK[i + 1], u * u) - Math.sin(u * Math.PI) * 6; st.walk = (i + u) * Math.PI; }
  }
  if (t >= 6.4) st.sink = lerp(104, 140, seg(t, 6.4, 10.4));
  if (t >= 10.4) { // panic: sinks to the neck, mirror hand thrown up
    k.expr = 'worried'; const u = seg(t, 10.4, 12.6);
    st.sink = lerp(140, 206, easeOut(u)) + Math.sin(t * 5) * 3; st.tilt = 0.05;
    st.shF = lerp(1.95, 2.75 + Math.sin(t * 9) * 0.18, seg(t, 10.4, 10.8)); st.elF = lerp(1.15, 0.25, seg(t, 10.4, 10.8));
    st.shB = -1.2 + Math.sin(t * 8 + 1) * 0.35; st.elB = -0.6;
  }
  if (t >= 13.4) { st.sink = 206 + Math.sin(t * 3.2) * 4; st.shF = 2.7 + Math.sin(t * 4) * 0.12; }
  if (t >= 19.9) { // Jesus grabs the raised hand and lifts him out
    const u = seg(t, 20.25, 20.85); st.sink = lerp(206, 0, easeInOut(u)); st.shF = lerp(2.7, 2.2, u); st.elF = 0.1;
    st.shB = lerp(-1.2, -0.3, u); st.elB = lerp(-0.6, 0.2, u);
    if (t > 20.7) k.expr = 'smile';
    if (t > 20.4) st.prop = false; // lets go of the mirror (pride)
  }
  if (t >= 20.85) { const u = seg(t, 20.85, 21.3); st.shF = lerp(2.2, 0.4, sm(u)); st.elF = lerp(0.1, 0.5, u); st.shB = lerp(-0.3, -0.4, u); st.elB = 0.3; st.tilt = lerp(0.05, -0.04, u); }
  if (t >= 22.5) { const u = seg(t, 22.5, 23.3); st.x = lerp(210, 224, sm(u)); }
  if (t >= 23.3) { st.shF = 1.15 + Math.sin(t * 3) * 0.08; st.elF = 0.5; st.shB = -1.0; st.elB = -0.3; st.walk = (t - 23.3) * 7.3; st.tilt = -0.02; }
  return { k, st };
}
function anxious(t) {
  const k = { ...CAST.anxious }, st = { x: 548 + Math.sin(t * 57) * 0.6, base: GROUND, sink: 0, face: -1, shF: 0.35, elF: 2.9, shB: 0.35, elB: 1.5, tilt: 0.08, lean: 0.03 };
  if (t >= 7.0) { const u = seg(t, 7.0, 7.8); st.x = lerp(548, 506, sm(u)) + Math.sin(t * 70) * 0.8; st.walk = u * 2 * Math.PI; }
  if (t >= 7.9 && t < 8.9) { const u = seg(t, 7.9, 8.4), v = seg(t, 8.5, 8.9); st.walk = lerp(0, Math.PI * 0.5, u) - lerp(0, Math.PI * 0.5, v); st.lean = 0.03 + 0.08 * u - 0.08 * v; st.shB = -0.5; st.elB = 0.3; st.shF = 0.9; st.elF = 0.5; st.tilt = 0.22 * u; }
  if (t >= 8.9) { const u = seg(t, 8.9, 9.4); st.x = lerp(506, 520, sm(u)) + Math.sin(t * 80) * 1.1; }
  if (t >= 10.9) { // slips off the front edge of the pier into the water
    const u = seg(t, 11.1, 11.55); st.lean = lerp(0.03, 0.5, u); st.shF = lerp(0.35, 2.4, u); st.shB = lerp(0.35, 2.0, u); st.elF = 0.3; st.elB = 0.4;
    st.base = lerp(GROUND, YW, u * u); st.x = 520 - 10 * u;
    if (t >= 11.55) { const v = seg(t, 11.55, 12.3); st.base = YW; st.sink = lerp(0, 196, easeOut(v)) + Math.sin(t * 5.5) * 3; st.lean = lerp(0.5, 0.02, v); st.shF = 2.7 + Math.sin(t * 9) * 0.2; st.elF = 0.2; st.shB = -1.1 + Math.sin(t * 7) * 0.3; st.elB = -0.5; st.tilt = 0.12; }
  }
  if (t >= 13.4) { st.sink = 196 + Math.sin(t * 3.4 + 1) * 4; st.shF = 2.65 + Math.sin(t * 4.4) * 0.14; }
  if (t >= 21.6) { const u = seg(t, 21.9, 22.4); st.sink = lerp(196, 0, easeInOut(u)); st.shF = lerp(2.65, 2.2, u); st.shB = lerp(-1.1, -0.2, u); st.elB = lerp(-0.5, 0.3, u); if (t > 22.25) k.expr = 'smile'; }
  if (t >= 22.4) { const u = seg(t, 22.5, 23.3); st.shF = lerp(2.2, 0.5, sm(Math.min(1, u * 2))); st.elF = lerp(0.2, 1.9, sm(Math.min(1, u * 2))); st.x = lerp(510, 530, sm(u)); st.base = lerp(YW, GROUND + 30, sm(u)); st.tilt = 0.02; if (u > 0) st.walk = u * 3 * Math.PI; }
  if (t >= 23.3) { st.shF = 0.9 + Math.sin(t * 3 + 2) * 0.08; st.elF = 1.6; st.shB = 0.6; st.elB = 1.8; st.walk = (t - 23.3) * 7.3 + 1.5; }
  return { k, st };
}
function jesus(t) {
  const st = { x: 360, y: GROUND, face: 1, shF: 0.6, elF: 0.3, shB: -0.6, elB: -0.3, tilt: 0.02, vis: t >= 15.8 };
  if (t < 17.4) st.y = lerp(GROUND - 760, GROUND, easeOut(seg(t, 15.9, 17.4)));
  if (t >= 17.4 && t < 18.9) { st.tilt = Math.sin((t - 17.4) * 2.2) * 0.05; st.shF = lerp(0.6, 0.45, seg(t, 17.4, 17.8)); }
  const walkTo = (t0, t1, x0, x1, y0, y1) => { const u = seg(t, t0, t1); st.x = lerp(x0, x1, sm(u)); st.y = lerp(y0, y1, sm(u)); if (t > t0 && t < t1) st.walk = u * Math.max(2, Math.round(Math.abs(x1 - x0) / 18)) * Math.PI; };
  const flip = (t0, from, to) => { if (t >= t0) st.face = lerp(from, to, sm(seg(t, t0, t0 + 0.22))); };
  if (t >= 18.9) { flip(18.9, 1, -1); walkTo(19.12, 19.95, 360, 290, GROUND, GROUND); const r = seg(t, 19.95, 20.25), p = seg(t, 20.25, 20.85); st.shF = lerp(0.6, 0.55, r) + lerp(0, 0.9, p); st.elF = lerp(0.3, 0.15, r); st.lean = lerp(0, 0.22, r) - lerp(0, 0.18, p); }
  if (t >= 20.9) { flip(20.9, -1, 1); walkTo(21.12, 21.65, 290, 442, GROUND, GROUND + 38); const r = seg(t, 21.65, 21.9), p = seg(t, 21.9, 22.4); st.shF = 0.55 + lerp(0, 0.9, p); st.elF = 0.15; st.lean = lerp(0, 0.24, r) - lerp(0, 0.2, p); }
  if (t >= 22.45) { flip(22.45, 1, -1); walkTo(22.67, 23.3, 442, 360, GROUND + 38, GROUND); st.shF = lerp(1.45, 0.6, seg(t, 22.45, 22.8)); st.lean = lerp(0.04, 0, seg(t, 22.45, 22.8)); }
  if (t >= 23.3) { flip(23.3, -1, 1); st.shF = 0.95 + Math.sin(t * 2.4) * 0.05; st.elF = 0.35; st.shB = -0.95; st.elB = -0.35; st.walk = (t - 23.5 > 0) ? (t - 23.5) * 7.3 + 3 : undefined; }
  return { k: CAST.jesus, st };
}

// ---------------------------------------------------------------- FX
const SPLASH = [[4.35, 174, GROUND, 0.7], [5.35, 192, GROUND, 0.8], [6.35, 210, GROUND, 0.9], [10.5, 210, GROUND, 0.8], [11.55, 512, YW, 1.4], [20.4, 214, GROUND, 0.7], [20.85, 214, GROUND, 1.0], [22.4, 510, YW, 1.0]];
function splash(c, x, y, age, size, seed) {
  if (age < 0 || age > 0.9) return; const R = rng(seed), a = 1 - age / 0.9;
  c.save(); c.strokeStyle = `rgba(215,232,255,${0.85 * a})`; c.lineWidth = 2;
  for (let i = 0; i < 2; i++) { const rx = (24 + age * 120 * (1 + i * 0.5)) * size; c.beginPath(); c.ellipse(x, y + 2, rx, rx * 0.2, 0, 0, Math.PI * 2); c.stroke(); }
  for (let i = 0; i < 12 * size; i++) { const ang = -Math.PI * (0.1 + R() * 0.8), v = (90 + R() * 160) * size, px = x + Math.cos(ang) * v * age * 0.6, py = y - 4 + Math.sin(ang) * v * age + 380 * age * age; if (py > y + 4) continue; ink(c, ell(px, py, 2.4 + R() * 1.6, 3.2 + R() * 2), { fill: '#d9ecff', line: 1.6 }); }
  c.restore();
}
function ripples(c, x, y, t, col, n = 3) { for (let i = 0; i < n; i++) { const u = (t * 0.7 + i / n) % 1, rx = 30 + u * 90; c.strokeStyle = col.replace('A', (1 - u) * 0.75); c.lineWidth = 2; c.beginPath(); c.ellipse(x, y + 2, rx, rx * 0.2, 0, 0, Math.PI * 2); c.stroke(); } }
function waterline(c, x, y, t) { c.save(); c.strokeStyle = 'rgba(205,225,250,.85)'; c.lineWidth = 2; for (let i = 0; i < 2; i++) { const u = (t * 1.2 + i * 0.5) % 1, rx = 26 + u * 40; c.globalAlpha = 1 - u; c.beginPath(); c.ellipse(x, y + 1, rx, rx * 0.2, 0, 0, Math.PI * 2); c.stroke(); } c.restore(); }
function sweat(c, x, y, t) { for (let i = 0; i < 3; i++) { const u = (t * 1.1 + i / 3) % 1, px = x + (i - 1) * 30, py = y + u * 40; c.globalAlpha = 1 - u; ink(c, P([['M', px, py - 8], ['C', px + 5, py, px + 4.5, py + 5.5, px, py + 5.5], ['C', px - 4.5, py + 5.5, px - 5, py, px, py - 8], ['Z']]), { fill: '#c1dafa', line: 1.8 }); } c.globalAlpha = 1; }
function tremble(c, x, y) { lines(c, [[[x - 62, y - 10], [x - 68, y, x - 62, y + 10]], [[x - 71, y - 14], [x - 78, y, x - 71, y + 14]], [[x + 62, y - 10], [x + 68, y, x + 62, y + 10]], [[x + 71, y - 14], [x + 78, y, x + 71, y + 14]]], '#e8eef8', 2); }
function sparkle(c, x, y, s) { c.save(); c.fillStyle = '#ffffff'; c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, -9); c.lineTo(2, -2); c.lineTo(9, 0); c.lineTo(2, 2); c.lineTo(0, 9); c.lineTo(-2, 2); c.lineTo(-9, 0); c.lineTo(-2, -2); c.closePath(); c.fill(); c.restore(); }
function burst(c, x, y, age) { // circle-burst kit for the landing
  if (age < 0 || age > 1.1) return; const a = 1 - age / 1.1;
  c.save(); c.globalCompositeOperation = 'lighter';
  glow(c, x, y, 160 + age * 140, `rgba(255,220,130,${0.6 * a})`);
  c.strokeStyle = `rgba(255,236,170,${a})`; c.lineWidth = 5 * a + 1; c.beginPath(); c.ellipse(x, y, 40 + age * 300, (40 + age * 300) * 0.24, 0, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 16; i++) { const ang = (i / 16) * Math.PI * 2, r0 = 115 + age * 200, r1 = r0 + 40 * a; c.beginPath(); c.moveTo(x + Math.cos(ang) * r0, y - 140 + Math.sin(ang) * r0 * 0.9); c.lineTo(x + Math.cos(ang) * r1, y - 140 + Math.sin(ang) * r1 * 0.9); c.strokeStyle = `rgba(255,240,190,${0.9 * a})`; c.lineWidth = 3; c.stroke(); }
  c.restore();
}
function badge(c, x, y, txt, col, age) {
  if (age < 0) return; const s = age < 0.18 ? lerp(0.2, 1.18, easeOut(age / 0.18)) : lerp(1.18, 1, sm(seg(age, 0.18, 0.3))); const a = clamp(1 - (age - 2.0) / 0.25);
  if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); c.font = '900 26px Barlow'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const w = c.measureText(txt).width + 34, p = new Path2D(); p.roundRect(-w / 2, -21, w, 42, 21);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.translate(0, 4); c.fill(p); c.translate(0, -4);
  ink(c, p, { fill: col, line: 3, stroke: '#140a04', detail: (x) => { x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(-w / 2, -21, w, 14); } });
  c.lineWidth = 4; c.strokeStyle = '#140a04'; c.lineJoin = 'round'; c.strokeText(txt, 0, 1); c.fillStyle = '#ffffff'; c.fillText(txt, 0, 1);
  c.restore();
}
function graceStamp(c, t) {
  const age = t - 23.0; if (age < 0) return; const a = clamp(1 - (t - 25.15) / 0.25); if (a <= 0) return;
  const s = age < 0.16 ? lerp(2.3, 0.94, easeOut(age / 0.16)) : lerp(0.94, 1, sm(seg(age, 0.16, 0.3)));
  c.save(); c.globalAlpha = a; c.translate(360, 520); c.rotate(-0.11); c.scale(s, s);
  const p = new Path2D(), p2 = new Path2D(); p.roundRect(-150, -52, 300, 104, 14); p2.roundRect(-138, -41, 276, 82, 9);
  c.fillStyle = 'rgba(20,10,0,.45)'; c.fill(p);
  c.lineWidth = 10; c.strokeStyle = '#140a04'; c.stroke(p); c.lineWidth = 6; c.strokeStyle = '#f3d36b'; c.stroke(p);
  c.lineWidth = 6; c.strokeStyle = '#140a04'; c.stroke(p2); c.lineWidth = 2.5; c.strokeStyle = '#f3d36b'; c.stroke(p2);
  c.font = '900 76px Barlow'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = 9; c.strokeStyle = '#140a04'; c.lineJoin = 'round'; c.strokeText('GRACE', 0, 4);
  c.save(); c.filter = `blur(${8 * S}px)`; c.fillStyle = '#e8961c'; c.fillText('GRACE', 0, 4); c.restore();
  c.fillStyle = '#f3d36b'; c.fillText('GRACE', 0, 4);
  c.restore();
}
const SHAKES = [[11.55, 7, 0.35], [17.4, 6, 0.4], [23.0, 6, 0.3], [10.5, 3, 0.25]];
function shakeAt(t) { let x = 0, y = 0; for (const [t0, amp, d] of SHAKES) { const a = t - t0; if (a < 0 || a > d) continue; const k = amp * (1 - a / d); x += Math.sin(a * 71) * k; y += Math.cos(a * 53) * k * 0.7; } return [x, y]; }

// ---------------------------------------------------------------- HUD (lane labels + step counters with pop)
function counts(t) {
  const proudN = t < 4.35 ? 0 : t < 5.35 ? 1 : t < 6.35 ? 2 : 3;
  const walkN = (t0) => (t < t0 ? 0 : Math.floor((t - t0) / 0.43) + 1);
  return { proud: proudN + walkN(23.4), anxious: walkN(23.4), jesus: t < 17.4 ? 0 : 1 + (t > 19.12 ? Math.min(4, Math.floor((t - 19.12) / 0.2)) : 0) + (t > 21.12 ? Math.min(8, Math.floor((t - 21.12) / 0.066)) : 0) + (t > 22.67 ? Math.min(4, Math.floor((t - 22.67) / 0.16)) : 0) + walkN(23.5) };
}
function changeAge(t, key) { const n = counts(t)[key]; let a = 0; while (a < 0.2 && counts(t - a - 1 / FPS)[key] === n) a += 1 / FPS; return a; }
function footIcon(c, x, y, col) { ink(c, ell(x - 4, y + 2, 4, 7, -0.15), { fill: col, line: 2, stroke: '#000' }); ink(c, ell(x + 5, y - 4, 4, 7, 0.15), { fill: col, line: 2, stroke: '#000' }); }
function hud(c, t) {
  const n = counts(t);
  const lanes = [{ key: 'proud', label: 'PROUD', x: 178, color: '#c3a6f2' }, { key: 'anxious', label: 'ANXIOUS', x: 548, color: '#8fe3c4' }];
  if (t >= 17.5) lanes.splice(1, 0, { key: 'jesus', label: 'JESUS', x: 358, color: '#fdf8e0', pop: t - 17.5 });
  c.save(); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  for (const L of lanes) {
    c.save(); const lp = L.pop !== undefined ? (L.pop < 0.2 ? lerp(0.2, 1.15, easeOut(L.pop / 0.2)) : lerp(1.15, 1, sm(seg(L.pop, 0.2, 0.32)))) : 1;
    c.translate(L.x, 410); c.scale(lp, lp); c.translate(-L.x, -410);
    c.font = '800 28px Barlow'; c.lineWidth = 5; c.strokeStyle = '#05070d'; c.strokeText(L.label, L.x, 397); c.fillStyle = L.color; c.fillText(L.label, L.x, 397);
    const age = changeAge(t, L.key), ps = n[L.key] > 0 && age < 0.15 ? lerp(1.35, 1, age / 0.15) : 1;
    const shake = L.key === 'anxious' && t > 8.7 && t < 9.3 ? Math.sin(t * 90) * 3 : 0, red = L.key === 'anxious' && t > 8.7 && t < 9.3;
    c.font = '800 27px Barlow'; const txt = `${n[L.key]}`, tw = c.measureText(txt).width, gx = L.x - (tw + 30) / 2 + shake;
    footIcon(c, gx + 9, 418, '#ffffff');
    c.save(); c.translate(gx + 30 + tw / 2, 419); c.scale(ps, ps); c.translate(-(gx + 30 + tw / 2), -419);
    c.textAlign = 'left'; c.lineWidth = 5.5; c.strokeStyle = '#000'; c.strokeText(txt, gx + 30, 428); c.fillStyle = red ? '#ff6a5a' : '#ffffff'; c.fillText(txt, gx + 30, 428);
    c.restore(); c.restore();
  }
  c.restore();
}

// ---------------------------------------------------------------- frame
let FRAME0 = null;
function drawWorld(t) {
  const gold = sm(seg(t, 15.8, 17.1)), [sx, sy] = shakeAt(t);
  c.setTransform(1, 0, 0, 1, sx * S, sy * S); c.drawImage(SKY_N, 0, 0);
  if (gold > 0) { c.globalAlpha = gold; c.drawImage(SKY_G, 0, 0); c.globalAlpha = 1; }
  c.drawImage(PROPS, 0, 0);
  c.setTransform(S, 0, 0, S, sx * S, sy * S);
  const J = jesus(t), Pd = proud(t), A = anxious(t);
  // additive floor light per lane + Jesus' light
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const [x, col] of [[175, 'rgba(120,92,170,.5)'], [548, 'rgba(90,200,160,.42)']]) { c.save(); c.translate(x, GROUND + 6); c.scale(1, 0.26); glow(c, 0, 0, 80, col, 1 - gold * 0.6); c.restore(); }
  glow(c, 678, GROUND - 93, 60, 'rgba(255,190,90,.55)');
  if (t > 15.8) { const a = sm(seg(t, 15.8, 16.4)) * (1 - 0.6 * seg(t, 17.6, 18.6)); const g = c.createLinearGradient(J.st.x - 70, 0, J.st.x + 70, 0); g.addColorStop(0, 'rgba(255,220,140,0)'); g.addColorStop(0.5, `rgba(255,228,160,${0.42 * a})`); g.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = g; c.fillRect(J.st.x - 70, 0, 140, J.st.y); glow(c, J.st.x, J.st.y - 150, 150, `rgba(255,220,140,${0.4 * a})`); }
  if (t > 17.2) { c.save(); c.translate(J.st.x, J.st.y + 6); c.scale(1, 0.26); glow(c, 0, 0, 90, 'rgba(255,214,120,.8)'); c.restore(); ripples(c, J.st.x, J.st.y, t, 'rgba(255,222,150,A)'); }
  if (t > 21.0) { c.globalAlpha = sm(seg(t, 21.0, 21.5)); ripples(c, Pd.st.x, GROUND, t + 0.3, 'rgba(255,230,170,A)', 2); c.globalAlpha = 1; }
  if (t > 22.45) { c.globalAlpha = sm(seg(t, 22.45, 22.9)); ripples(c, A.st.x, A.st.base, t + 0.6, 'rgba(255,230,170,A)', 2); c.globalAlpha = 1; }
  c.restore();
  // characters, back to front
  const list = [];
  list.push({ y: GROUND + 0.1, draw: () => { const { k, st } = Pd; const y = GROUND + st.sink; if (st.sink > 1) { c.save(); c.beginPath(); c.rect(-50, -50, W + 100, GROUND + 50); c.clip(); drawChar(c, k, { ...st, y }); c.restore(); waterline(c, st.x, GROUND, t); } else drawChar(c, k, { ...st, y }); } });
  if (J.st.vis) list.push({ y: J.st.y, draw: () => drawChar(c, J.k, { ...J.st, y: J.st.y + Math.sin(t * 3) * 1 }) });
  list.push({ y: A.st.base + 0.2, draw: () => { const { k, st } = A; const y = st.base + st.sink; if (st.sink > 1) { c.save(); c.beginPath(); c.rect(-50, -50, W + 100, st.base + 50); c.clip(); drawChar(c, k, { ...st, y }); c.restore(); waterline(c, st.x, st.base, t); } else drawChar(c, k, { ...st, y }); } });
  list.sort((a, b) => a.y - b.y).forEach((o) => o.draw());
  // FX
  if (t < 10.4) sparkle(c, Pd.st.x + 60, GROUND + Pd.st.sink - 282, 0.8 + 0.35 * Math.abs(Math.sin(t * 4)));
  if (t > 6.8 && t < 11.1) { sweat(c, A.st.x, 600, t); tremble(c, A.st.x, 700 + (A.st.base - GROUND)); } else if (t < 6.8) tremble(c, A.st.x, 700);
  for (const [t0, x, y, s] of SPLASH) splash(c, x, y, t - t0, s, Math.round(t0 * 100));
  burst(c, 360, GROUND - 10, t - 17.4);
  badge(c, 214, 566, 'LIFTED', '#5bbf6a', t - 20.9);
  badge(c, 520, 566, 'SAVED', '#4aa8d8', t - 22.3);
  graceStamp(c, t);
}
function renderFrame(f, fmt = 'png', q = 0.95) {
  const t = (f % (DUR * FPS)) / FPS;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W * S, H * S);
  drawWorld(t);
  c.setTransform(S, 0, 0, S, 0, 0); hud(c, t);
  c.setTransform(1, 0, 0, 1, 0, 0);
  const [ci, ca, cb] = cardLayer(t);
  if (ca > 0) { c.save(); c.globalAlpha = ca; if (cb > 0.01) c.filter = `blur(${cb * 10 * S}px)`; c.drawImage(CARD_IMG[ci], 0, 0); c.restore(); }
  if (FRAME0 && t > DUR - 0.35) { c.globalAlpha = sm(seg(t, DUR - 0.35, DUR)); c.drawImage(FRAME0, 0, 0); c.globalAlpha = 1; } // seamless loop
  return fmt === 'none' ? '' : out.toDataURL(fmt === 'jpeg' ? 'image/jpeg' : 'image/png', q);
}
window.renderFrame = renderFrame;
window.renderThumb = (t = 16.7) => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W * S, H * S); drawWorld(t); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(CARD_IMG[0], 0, 0); return out.toDataURL('image/jpeg', 0.95); };
await document.fonts.load('600 38px Barlow'); await document.fonts.load('900 56px Barlow'); await document.fonts.load('800 28px Barlow'); await document.fonts.load('700 20px Barlow'); await document.fonts.ready;
CARD_IMG = CARDS.map((cd) => offscreen((x) => paintCard(x, cd)));
renderFrame(0, 'none'); FRAME0 = document.createElement('canvas'); FRAME0.width = W * S; FRAME0.height = H * S; FRAME0.getContext('2d').drawImage(out, 0, 0);
window.ready = window.ok = true;
