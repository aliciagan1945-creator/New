// Canvas-2D painters: ink shapes with rim light, the crocodile, stickmen, props.
// All coordinates are in output pixels of the lane (or hook) window.

export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Build a Path2D from a compact command list: [['M',x,y],['L',x,y],['Q',cx,cy,x,y],['C',a,b,c,d,x,y],['Z']]
export function P(cmds) {
  const p = new Path2D();
  for (const c of cmds) {
    const [k, ...a] = c;
    if (k === 'M') p.moveTo(...a); else if (k === 'L') p.lineTo(...a);
    else if (k === 'Q') p.quadraticCurveTo(...a); else if (k === 'C') p.bezierCurveTo(...a);
    else if (k === 'Z') p.closePath();
  }
  return p;
}

// Ink shape: fill (+ optional airbrush detail inside the clip), light rim band on the side facing
// the light (black -> rim -> thin inner black -> fill), then a uniform outer ink line.
export function inkShape(ctx, path, o) {
  const { fill, rim = null, light = [0, -1], rimW = 4, ink = '#070500', inkW = 3, innerW = 1.5, detail = null } = o;
  ctx.save();
  ctx.clip(path);
  if (rim) {
    ctx.fillStyle = rim; ctx.fill(path);
    ctx.save(); ctx.translate(-light[0] * rimW, -light[1] * rimW);
    ctx.fillStyle = fill; ctx.fill(path);
    ctx.lineWidth = innerW; ctx.strokeStyle = ink; ctx.stroke(path);
    ctx.restore();
  } else { ctx.fillStyle = fill; ctx.fill(path); }
  if (detail) detail(ctx);
  ctx.restore();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.lineWidth = inkW; ctx.strokeStyle = ink; ctx.stroke(path);
}

export function radial(ctx, x, y, r, stops) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}
export function linear(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}
export function glow(ctx, x, y, r, color, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = radial(ctx, x, y, r, [[0, color], [0.25, color + 'aa'], [1, color + '00']]);
  ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}

// ---------------------------------------------------------------- CROCODILE
export const CROC = {
  back: '#26300F', mid: '#4C5624', light: '#6E7536', belly: '#A39A5E', spot: '#1C240B',
  ink: '#050800', teeth: '#FFFBEF', teethShade: '#E2C8B0', gum: '#6E1A12', mouth: '#3e0b0e', tongue: '#b5545a',
  iris: '#D7A64A', irisRing: '#70450B',
};

function topY(x) { // back line of the body (units)
  const k = [[-900, -45], [-700, -40], [-400, -78], [-100, -114], [150, -125], [575, -128]];
  if (x <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) if (x <= k[i + 1][0]) { const t = (x - k[i][0]) / (k[i + 1][0] - k[i][0]); return k[i][1] + t * (k[i + 1][1] - k[i][1]); }
  return k[k.length - 1][1];
}

// o: {x,y (screen pos of body origin), s (px per unit), rot (rad), up, low (jaw angles rad),
//     rim, light (toward light, screen space), inkW (px), seed, legs:true}
export function drawCroc(ctx, o) {
  const C = { ...CROC, ...(o.pal || {}) };
  const s = o.s, iw = (o.inkW || 3) / s, rimW = (o.rimW || o.inkW * 1.3 || 4) / s;
  const L = o.light || [0, -1];
  // light dir in croc-local space (undo rotation)
  const cr = Math.cos(-(o.rot || 0)), sr = Math.sin(-(o.rot || 0));
  const light = [L[0] * cr - L[1] * sr, L[0] * sr + L[1] * cr];
  const R = rng(o.seed || 7);
  ctx.save();
  ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';

  const bodyGrad = linear(ctx, 0, -135, 0, 15, [[0, C.back], [0.45, C.mid], [0.75, C.light], [1, C.belly]]);
  const shade = (c) => { // airbrush: darker toward the back/tail, soft highlight on the flank
    c.fillStyle = linear(c, -900, 0, 500, 0, [[0, 'rgba(0,0,0,0.45)'], [0.6, 'rgba(0,0,0,0)']]); c.fillRect(-1000, -200, 1700, 300);
    c.fillStyle = radial(c, 300, -70, 260, [[0, 'rgba(255,240,180,0.10)'], [1, 'rgba(255,240,180,0)']]); c.fillRect(-1000, -200, 1700, 300);
  };

  // legs (far side first, darker)
  const leg = (x, dark) => P([['M', x - 40, -20], ['C', x - 20, 30, x + 10, 60, x + 50, 70], ['L', x + 105, 74], ['L', x + 86, 54], ['C', x + 55, 42, x + 40, 10, x + 50, -12], ['Z']]);
  if (o.legs !== false) {
    inkShape(ctx, leg(470, true), { fill: '#2a3312', ink: C.ink, inkW: iw });
    inkShape(ctx, leg(-40, true), { fill: '#2a3312', ink: C.ink, inkW: iw });
  }

  // body
  const body = P([['M', -1000, -45], ['C', -700, -40, -400, -80, -100, -114], ['C', 150, -128, 400, -130, 575, -128],
    ['L', 590, -72], ['C', 575, -20, 530, 2, 450, 6], ['C', 250, 16, 0, 12, -300, 2], ['C', -600, -6, -800, -10, -1000, -12], ['Z']]);
  inkShape(ctx, body, {
    fill: bodyGrad, rim: o.rim, light, rimW, ink: C.ink, inkW: iw, innerW: iw * 0.5, detail: (c) => {
      shade(c);
      c.fillStyle = C.spot; c.globalAlpha = 0.55;
      for (let i = 0; i < 16; i++) { const x = -950 + R() * 1450; c.beginPath(); c.ellipse(x, topY(x) + 30 + R() * 30, 18 + R() * 26, 7 + R() * 7, 0, 0, Math.PI * 2); c.fill(); }
      c.globalAlpha = 1;
      // belly scale segments
      c.strokeStyle = 'rgba(40,40,10,0.55)'; c.lineWidth = iw * 0.6;
      for (let x = -950; x < 470; x += 34) { c.beginPath(); c.moveTo(x, -10); c.lineTo(x + 4, 12); c.stroke(); }
      // skin folds
      c.strokeStyle = C.ink; c.lineWidth = iw * 0.55;
      for (let x = -800; x < 450; x += 120) { c.beginPath(); c.moveTo(x, topY(x) + 45); c.quadraticCurveTo(x + 30, topY(x) + 60, x + 10, topY(x) + 80); c.stroke(); }
    }
  });
  // scutes along the back
  for (let x = -980; x < 540; x += 36) {
    const y = topY(x) + 3;
    ctx.beginPath(); ctx.moveTo(x - 13, y); ctx.lineTo(x - 3, y - 16 - (x % 72 === 0 ? 5 : 0)); ctx.lineTo(x + 9, y); ctx.closePath();
    ctx.fillStyle = o.rim ? o.rim : C.back; ctx.fill(); ctx.lineWidth = iw * 0.8; ctx.strokeStyle = C.ink; ctx.stroke();
  }
  // near legs
  if (o.legs !== false) {
    inkShape(ctx, leg(400), { fill: linear(ctx, 0, -20, 0, 70, [[0, C.mid], [1, C.back]]), rim: o.rim, light, rimW, ink: C.ink, inkW: iw, innerW: iw * .5 });
    inkShape(ctx, leg(-110), { fill: linear(ctx, 0, -20, 0, 70, [[0, C.mid], [1, C.back]]), rim: o.rim, light, rimW, ink: C.ink, inkW: iw, innerW: iw * .5 });
    ctx.fillStyle = C.teeth;
    for (const fx of [455, -55]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(fx + k * 16, 74); ctx.lineTo(fx + 10 + k * 16, 86); ctx.lineTo(fx + 14 + k * 16, 72); ctx.fill(); ctx.lineWidth = iw * .6; ctx.stroke(); }
  }

  // ---- head: hinge at (575,-75)
  const up = o.up || 0, low = o.low || 0;
  ctx.save(); ctx.translate(575, -75);
  // mouth interior
  if (up + low > 0.02) {
    const ue = [[0, 5], [435, 0]].map(([x, y]) => rot([x, y], -up));
    const le = [[0, 0], [425, 2]].map(([x, y]) => rot([x, y], low));
    const m = P([['M', -20, 0], ['L', ...ue[1]], ['L', ...le[1]], ['Z']]);
    inkShape(ctx, m, {
      fill: linear(ctx, 0, 0, 420, 0, [[0, C.mouth], [1, '#7a1e24']]), ink: C.ink, inkW: iw, detail: (c) => {
        c.save(); c.rotate(low); c.fillStyle = C.tongue; c.beginPath(); c.ellipse(170, -8, 150, 22, -0.02, 0, Math.PI * 2); c.fill();
        c.strokeStyle = 'rgba(60,0,0,.6)'; c.lineWidth = iw * .6; c.beginPath(); c.moveTo(40, -8); c.lineTo(300, -10); c.stroke(); c.restore();
      }
    });
  }
  // lower jaw
  ctx.save(); ctx.rotate(low);
  const lj = P([['M', -20, -2], ['L', 425, 2], ['C', 442, 6, 440, 22, 420, 28], ['C', 300, 44, 120, 48, -20, 42], ['Z']]);
  if (up + low > 0.02) teethRow(ctx, 30, 410, 30, 0, -1, C, iw, [16, 24]);
  inkShape(ctx, lj, {
    fill: linear(ctx, 0, 0, 0, 45, [[0, C.light], [1, C.belly]]), ink: C.ink, inkW: iw, detail: (c) => {
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-30, 30, 480, 30);
      c.strokeStyle = 'rgba(30,30,5,.5)'; c.lineWidth = iw * .5; for (let x = 20; x < 400; x += 45) { c.beginPath(); c.arc(x, 22, 5, 0, Math.PI * 2); c.stroke(); }
    }
  });
  if (up + low > 0.02) { ctx.fillStyle = C.gum; ctx.fillRect(10, -3, 400, 5); }
  ctx.restore();
  // upper jaw
  ctx.save(); ctx.rotate(-up);
  const uj = P([['M', -70, -52], ['C', -25, -62, 0, -70, 15, -78], ['C', 30, -112, 78, -112, 92, -78], ['C', 160, -62, 300, -46, 380, -40],
    ['C', 395, -56, 420, -56, 432, -40], ['C', 447, -30, 450, -10, 437, 2], ['L', 0, 6], ['C', -30, 6, -60, -10, -70, -52], ['Z']]);
  teethRow(ctx, 22, 420, 27, 3, 1, C, iw, [18, 30]);
  inkShape(ctx, uj, {
    fill: linear(ctx, 0, -100, 0, 6, [[0, C.back], [0.5, C.mid], [1, C.light]]), rim: o.rim, light: rot(light, up), rimW, ink: C.ink, inkW: iw, innerW: iw * .5,
    detail: (c) => {
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(-30, -30, 90, 60, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(10,15,0,.6)'; c.lineWidth = iw * .5;
      for (let x = 120; x < 400; x += 38) { c.beginPath(); c.arc(x, -30 + (x % 3) * 4, 6, 0, Math.PI * 2); c.stroke(); }
    }
  });
  if (up + low > 0.02) { ctx.fillStyle = C.gum; ctx.fillRect(15, 0, 400, 5); }
  // nostril
  ctx.fillStyle = '#0b0f02'; ctx.beginPath(); ctx.ellipse(418, -40, 9, 5, -0.2, 0, Math.PI * 2); ctx.fill();
  // eye
  ctx.save(); ctx.translate(54, -84);
  ctx.beginPath(); ctx.ellipse(0, 0, 23, 15, -0.05, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, -4, -3, 24, [[0, '#F3CF78'], [0.6, C.iris], [1, C.irisRing]]); ctx.fill();
  ctx.lineWidth = iw * 1.1; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(3, 0, 3.6, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-6, -5, 3.2, 0, Math.PI * 2); ctx.fill();
  // heavy brow (angry)
  ctx.fillStyle = C.back; ctx.beginPath(); ctx.moveTo(-30, -14); ctx.quadraticCurveTo(0, -30, 32, -6); ctx.lineTo(30, -2); ctx.quadraticCurveTo(0, -18, -30, -8); ctx.closePath(); ctx.fill();
  ctx.lineWidth = iw * 1.3; ctx.beginPath(); ctx.moveTo(-28, -13); ctx.quadraticCurveTo(0, -26, 31, -5); ctx.stroke();
  ctx.restore();
  ctx.restore(); // upper
  ctx.restore(); // hinge
  ctx.restore();
}

function rot([x, y], a) { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; }
function teethRow(ctx, x0, x1, step, y, dir, C, iw, len) {
  let i = 0;
  for (let x = x0; x < x1; x += step, i++) {
    const l = len[i % 2] * (x > x1 - 60 ? 0.75 : 1), w = 8 + (i % 2) * 3;
    ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x + 1, y + dir * l); ctx.lineTo(x + w, y); ctx.closePath();
    ctx.fillStyle = linear(ctx, 0, y, 0, y + dir * l, [[0, C.teethShade], [0.5, C.teeth], [1, C.teeth]]); ctx.fill();
    ctx.lineWidth = iw * .7; ctx.strokeStyle = C.ink; ctx.stroke();
  }
}

// ---------------------------------------------------------------- STICKMAN
// Poses in head units relative to the hip (x right, y down).
export const POSES = {
  walk: { neck: [0.05, -2.0], head: [0.08, -2.55], eF: [0.32, -1.2], hF: [0.5, -0.45], eB: [-0.25, -1.2], hB: [-0.38, -0.45], kF: [0.38, 1.0], fF: [0.6, 2.05], kB: [-0.2, 1.02], fB: [-0.48, 2.0] },
  run: { neck: [0.35, -2.0], head: [0.47, -2.55], eF: [0.95, -1.4], hF: [1.45, -1.8], eB: [-0.45, -1.25], hB: [-0.88, -0.82], kF: [0.8, 0.75], fF: [0.6, 1.9], kB: [-0.35, 0.95], fB: [-1.05, 1.55] },
  sitPhone: { neck: [0.05, -2.0], head: [0.1, -2.55], eF: [0.55, -1.15], hF: [0.62, -1.95], eB: [-0.3, -1.0], hB: [0.05, -0.35], kF: [1.0, -0.15], fF: [1.1, 0.95], kB: [0.9, 0.0], fB: [0.85, 1.05] },
  rideCheer: { neck: [-0.05, -2.0], head: [-0.1, -2.55], eF: [0.55, -2.55], hF: [0.8, -3.25], eB: [-0.6, -2.45], hB: [-0.95, -3.1], kF: [0.75, 0.35], fF: [0.6, 1.2], kB: [-0.25, 0.45], fB: [-0.05, 1.25] },
  flee: { neck: [0.3, -2.0], head: [0.42, -2.55], eF: [0.9, -2.3], hF: [1.25, -3.0], eB: [-0.35, -2.4], hB: [-0.2, -3.15], kF: [0.85, 0.7], fF: [0.7, 1.9], kB: [-0.4, 0.95], fB: [-1.1, 1.5] },
};

// o: {hip:[x,y], head (diameter px), pose, flip, tint, injured:['kB'...], headMark, face}
export function drawStick(ctx, o) {
  const H = o.head, w = H * 0.28, ol = H * 0.075, p = POSES[o.pose], fx = o.flip ? -1 : 1;
  const J = (k) => k === 'hip' ? o.hip : [o.hip[0] + p[k][0] * H * fx, o.hip[1] + p[k][1] * H];
  const segs = [['neck', 'eB', 'hB'], ['hip', 'kB', 'fB'], ['hip', 'neck'], ['hip', 'kF', 'fF'], ['neck', 'eF', 'hF']];
  const inj = o.injured || [];
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const line = (s) => { ctx.beginPath(); ctx.moveTo(...J(s[0])); for (let i = 1; i < s.length; i++) ctx.lineTo(...J(s[i])); ctx.stroke(); };
  const hc = J('head');
  if (o.glow) { ctx.save(); ctx.shadowColor = o.glow; ctx.shadowBlur = H * 0.6; }
  ctx.strokeStyle = '#111'; ctx.lineWidth = w + ol * 2; segs.forEach(line);
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(hc[0], hc[1], H / 2 + ol, 0, Math.PI * 2); ctx.fill();
  if (o.glow) ctx.restore();
  for (const s of segs) {
    const isInj = s.some((k) => inj.includes(k));
    ctx.strokeStyle = isInj ? '#8B1E24' : (o.tint || '#fff'); ctx.lineWidth = w; line(s);
    if (isInj) { ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = w * 0.18; line(s); }
  }
  ctx.fillStyle = o.tint || '#fff'; ctx.beginPath(); ctx.arc(hc[0], hc[1], H / 2, 0, Math.PI * 2); ctx.fill();
  if (o.headMark) {
    ctx.save(); ctx.beginPath(); ctx.arc(hc[0], hc[1], H / 2, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#8B1E24'; ctx.beginPath(); ctx.ellipse(hc[0] + H * 0.18 * fx, hc[1] - H * 0.1, H * 0.22, H * 0.17, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#D3202E'; ctx.beginPath(); ctx.arc(hc[0] + H * 0.2 * fx, hc[1] - H * 0.08, H * 0.08, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  if (o.face === 'crazy') {
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(hc[0] + H * 0.08, hc[1] - H * 0.08, H * 0.07, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(hc[0] + H * 0.3, hc[1] - H * 0.1, H * 0.1, 0, 7); ctx.fill();
    ctx.lineWidth = H * 0.06; ctx.strokeStyle = '#111'; ctx.beginPath(); ctx.arc(hc[0] + H * 0.18, hc[1] + H * 0.05, H * 0.18, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  ctx.restore();
  return J;
}

// ---------------------------------------------------------------- ONE-EYED OGRE (original design)
// Lavender-grey skin, one huge red-orange eye, tusks, a single horn nub, fur loincloth, spiked wooden club.
export const OGRE = {
  skin: '#8A7F9E', skinLight: '#ADA2C0', skinShadow: '#5A4F70', belly: '#B9AABB', ink: '#0a0608',
  iris: '#E0502A', irisDark: '#8a2410', sclera: '#FFF8EE', tusk: '#FFF3DC', tuskShade: '#d8c29a',
  fur: '#6B4A2E', furDark: '#3e2a18', wood: '#7A5434', woodDark: '#4a301c', hair: '#2a2030', mouth: '#3a0d14', tongue: '#b4505c',
};
// o: {x,y (feet centre on ground), s (px per unit, ogre ~ 300 units tall), head:{dx,dy,rot}, arm (club angle rad, 0 = club straight up,
//     +1.6 = smashed forward-down), expr: 'angry'|'roar'|'happy'|'sleep'|'blink', rim, light, inkW, flip}
export function drawOgre(ctx, o) {
  const C = OGRE, s = o.s, iw = (o.inkW || 3) / s, rimW = (o.rimW || (o.inkW || 3) * 1.3) / s;
  const L = o.light || [0.5, -0.85], rim = o.rim || null;
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const skinG = (y0, y1) => linear(ctx, 0, y0, 0, y1, [[0, C.skinLight], [0.5, C.skin], [1, C.skinShadow]]);
  const sh = { rim, light: L, rimW, ink: C.ink, inkW: iw, innerW: iw * 0.5 };
  // back arm (no club)
  inkShape(ctx, P([['M', -60, -210], ['C', -110, -190, -125, -130, -118, -80], ['C', -115, -60, -95, -55, -88, -75], ['C', -90, -120, -70, -170, -40, -185], ['Z']]), { fill: C.skinShadow, ink: C.ink, inkW: iw });
  // legs
  for (const [lx, d] of [[-38, 1], [38, 0]]) {
    inkShape(ctx, P([['M', lx - 26, -70], ['C', lx - 30, -40, lx - 30, -15, lx - 34, 0], ['L', lx + 30, 0], ['C', lx + 26, -20, lx + 26, -45, lx + 22, -70], ['Z']]), { ...sh, fill: d ? C.skinShadow : skinG(-70, 0) });
    ctx.fillStyle = C.tusk; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(lx + 16 + k * -12, -3, 5, 4, 0, 0, 7); ctx.fill(); ctx.lineWidth = iw * .6; ctx.strokeStyle = C.ink; ctx.stroke(); }
  }
  // torso / belly (pear)
  const torso = P([['M', -70, -60], ['C', -95, -110, -90, -200, -55, -235], ['C', -20, -262, 30, -262, 62, -232], ['C', 95, -200, 100, -110, 72, -60], ['C', 40, -40, -40, -40, -70, -60], ['Z']]);
  inkShape(ctx, torso, { ...sh, fill: skinG(-260, -40), detail: (c) => {
    c.fillStyle = radial(c, 10, -110, 70, [[0, C.belly], [1, 'rgba(185,170,187,0)']]); c.fillRect(-100, -200, 200, 180);
    c.strokeStyle = 'rgba(40,20,50,.55)'; c.lineWidth = iw * .7; c.beginPath(); c.arc(8, -92, 4, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(-40, -150); c.quadraticCurveTo(-20, -140, -5, -150); c.moveTo(20, -150); c.quadraticCurveTo(38, -140, 55, -150); c.stroke();
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(-70, -140, 30, 90, 0, 0, 7); c.fill();
  } });
  // fur loincloth
  const cloth = P([['M', -74, -78], ['C', -30, -62, 30, -62, 76, -78], ['L', 70, -30], ['L', 52, -42], ['L', 36, -22], ['L', 16, -40], ['L', 0, -18], ['L', -18, -40], ['L', -36, -22], ['L', -52, -42], ['L', -70, -28], ['Z']]);
  inkShape(ctx, cloth, { fill: linear(ctx, 0, -80, 0, -20, [[0, C.fur], [1, C.furDark]]), ink: C.ink, inkW: iw, detail: (c) => { c.fillStyle = '#2a1a0c'; for (const [x, y] of [[-40, -60], [10, -55], [45, -62], [-10, -38]]) { c.beginPath(); c.ellipse(x, y, 7, 4, 0.3, 0, 7); c.fill(); } } });
  // head (pivot at neck 0,-232)
  const hd = o.head || { dx: 0, dy: 0, rot: 0 };
  ctx.save(); ctx.translate(hd.dx || 0, -228 + (hd.dy || 0)); ctx.rotate(hd.rot || 0);
  const head = P([['M', -48, -10], ['C', -62, -50, -55, -100, -20, -112], ['C', 10, -122, 45, -110, 56, -80], ['C', 66, -50, 62, -15, 50, 0], ['C', 20, 14, -25, 14, -48, -10], ['Z']]);
  // horn
  inkShape(ctx, P([['M', -8, -112], ['C', -6, -135, 4, -145, 12, -148], ['C', 12, -135, 14, -122, 16, -114], ['Z']]), { fill: linear(ctx, 0, -148, 0, -112, [[0, C.tusk], [1, C.tuskShade]]), ink: C.ink, inkW: iw });
  // ears
  inkShape(ctx, P([['M', -54, -60], ['C', -80, -75, -82, -40, -56, -36], ['Z']]), { ...sh, fill: C.skin });
  inkShape(ctx, P([['M', 58, -62], ['C', 84, -78, 88, -40, 60, -36], ['Z']]), { ...sh, fill: C.skin });
  const ex = o.expr || 'angry', open = ex === 'roar';
  inkShape(ctx, head, { ...sh, fill: skinG(-120, 10), detail: (c) => {
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(-40, -30, 25, 50, 0, 0, 7); c.fill();
    c.strokeStyle = C.hair; c.lineWidth = iw * 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-30 + i * 10, -108); c.lineTo(-34 + i * 11, -122); c.stroke(); }
  } });
  // mouth
  if (open) {
    inkShape(ctx, P([['M', -30, -22], ['C', -20, 2, 25, 2, 36, -22], ['C', 20, -12, -15, -12, -30, -22], ['Z']]), { fill: C.mouth, ink: C.ink, inkW: iw });
    ctx.fillStyle = C.tongue; ctx.beginPath(); ctx.ellipse(3, -6, 16, 5, 0, 0, 7); ctx.fill();
  } else if (ex === 'happy') {
    ctx.strokeStyle = C.ink; ctx.lineWidth = iw * 1.4; ctx.beginPath(); ctx.moveTo(-26, -24); ctx.quadraticCurveTo(4, -2, 34, -24); ctx.stroke();
  } else {
    ctx.strokeStyle = C.ink; ctx.lineWidth = iw * 1.4; ctx.beginPath(); ctx.moveTo(-28, -16); ctx.quadraticCurveTo(4, -26, 36, -16); ctx.stroke();
  }
  // tusks
  for (const tx of [-20, 26]) inkShape(ctx, P([['M', tx - 6, -20 + (open ? 2 : 0)], ['C', tx - 6, -34, tx, -42, tx + 4, -44], ['C', tx + 6, -34, tx + 7, -26, tx + 6, -18], ['Z']]), { fill: linear(ctx, 0, -44, 0, -18, [[0, C.tusk], [1, C.tuskShade]]), ink: C.ink, inkW: iw * .8 });
  // the one eye
  ctx.save(); ctx.translate(4, -68);
  if (ex === 'sleep' || ex === 'blink' || ex === 'happy') {
    ctx.fillStyle = C.skinShadow; ctx.beginPath(); ctx.ellipse(0, 0, 26, 20, 0, 0, 7); ctx.fill(); ctx.lineWidth = iw * 1.2; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.lineWidth = iw * 1.6; ctx.beginPath(); if (ex === 'happy') ctx.arc(0, 6, 16, Math.PI * 1.1, Math.PI * 1.9); else ctx.arc(0, -6, 18, 0.25, Math.PI - 0.25); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.ellipse(0, 0, 27, 21, 0, 0, 7); ctx.fillStyle = radial(ctx, -6, -6, 30, [[0, '#fff'], [0.8, C.sclera], [1, '#e2d2c6']]); ctx.fill(); ctx.lineWidth = iw * 1.2; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.save(); ctx.clip(); // veins
    ctx.strokeStyle = 'rgba(200,40,40,.45)'; ctx.lineWidth = iw * .4; for (const a of [0.3, 2.7, 3.6, 5.8]) { ctx.beginPath(); ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 20); ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 12); ctx.stroke(); }
    const lk = o.look || [6, 2]; ctx.fillStyle = radial(ctx, lk[0] - 3, lk[1] - 3, 15, [[0, '#ff8a4a'], [0.6, C.iris], [1, C.irisDark]]);
    ctx.beginPath(); ctx.arc(lk[0], lk[1], 12, 0, 7); ctx.fill(); ctx.lineWidth = iw * .8; ctx.stroke();
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(lk[0], lk[1], 5.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(lk[0] - 4, lk[1] - 4, 2.6, 0, 7); ctx.fill();
    ctx.restore();
    // heavy angry brow
    if (ex !== 'happy') { ctx.fillStyle = C.skinShadow; ctx.beginPath(); ctx.moveTo(-34, -22); ctx.quadraticCurveTo(0, -12, 34, -28); ctx.lineTo(34, -20); ctx.quadraticCurveTo(0, -4, -34, -14); ctx.closePath(); ctx.fill(); ctx.lineWidth = iw * 1.3; ctx.stroke(); }
  }
  ctx.restore(); ctx.restore(); // eye, head
  // club arm (pivot at shoulder 52,-205)
  ctx.save(); ctx.translate(52, -205); ctx.rotate(o.arm || 0);
  inkShape(ctx, P([['M', -18, -6], ['C', -10, -60, 0, -95, 10, -110], ['C', 22, -112, 32, -104, 30, -92], ['C', 26, -70, 20, -40, 18, 4], ['Z']]), { ...sh, fill: skinG(-110, 0) });
  // hand + club
  ctx.save(); ctx.translate(18, -112);
  if (!o.noClub) {
  const club = P([['M', -8, 10], ['C', -10, -40, -20, -90, -26, -120], ['C', -24, -150, 30, -150, 30, -120], ['C', 22, -90, 12, -40, 10, 10], ['Z']]);
  inkShape(ctx, club, { fill: linear(ctx, -26, 0, 30, 0, [[0, C.woodDark], [0.6, C.wood], [1, C.woodDark]]), rim, light: L, rimW, ink: C.ink, inkW: iw, innerW: iw * .5, detail: (c) => {
    c.strokeStyle = 'rgba(30,15,5,.6)'; c.lineWidth = iw * .6; c.beginPath(); c.ellipse(2, -100, 6, 9, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(-4, -60); c.quadraticCurveTo(0, -40, -2, -20); c.stroke();
  } });
  ctx.fillStyle = '#cfcfd4'; for (const [x, y, a] of [[-24, -118, -2.4], [28, -116, -0.7], [-18, -138, -2.0], [22, -138, -1.1], [2, -146, -1.57]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(13, 0); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill(); ctx.lineWidth = iw * .6; ctx.stroke(); ctx.restore(); }
  }
  inkShape(ctx, P([['M', -16, 0], ['C', -20, -16, 20, -18, 18, 0], ['C', 16, 12, -14, 12, -16, 0], ['Z']]), { fill: C.skin, ink: C.ink, inkW: iw });
  ctx.restore(); ctx.restore();
  ctx.restore();
}

// ---------------------------------------------------------------- ANGLE RIG STICKMAN (animatable)
// Angles: 0 = pointing straight down, + = rotate toward +x (forward). Lengths in head units.
const SEG = { torso: 2.0, thigh: 1.0, shin: 1.1, uarm: 0.85, farm: 0.9 };
const dir = (a) => [Math.sin(a), Math.cos(a)];
export function rigJoints(p, H) {
  const up = [Math.sin(p.lean), -Math.cos(p.lean)];
  const hip = [0, 0], neck = [up[0] * SEG.torso, up[1] * SEG.torso], head = [neck[0] + up[0] * 0.55, neck[1] + up[1] * 0.55];
  const add = (a, d, l) => [a[0] + d[0] * l, a[1] + d[1] * l];
  const eF = add(neck, dir(p.aF), SEG.uarm), hF = add(eF, dir(p.bF), SEG.farm), eB = add(neck, dir(p.aB), SEG.uarm), hB = add(eB, dir(p.bB), SEG.farm);
  const kF = add(hip, dir(p.tF), SEG.thigh), fF = add(kF, dir(p.sF), SEG.shin), kB = add(hip, dir(p.tB), SEG.thigh), fB = add(kB, dir(p.sB), SEG.shin);
  const J = { hip, neck, head, eF, hF, eB, hB, kF, fF, kB, fB };
  for (const k in J) J[k] = [J[k][0] * H, J[k][1] * H];
  return J;
}
// o: {x, ground, H, pose (angles), rot, seated:bool (hip at o.hipY), hipY, tint, injured, headMark, face, glow, flip, scaleX}
export function drawRig(ctx, o) {
  const H = o.H, J = rigJoints(o.pose, H), w = H * 0.28, ol = H * 0.075;
  let hipY = o.hipY;
  if (hipY == null) { const low = Math.max(J.fF[1], J.fB[1]); hipY = o.ground - low - w / 2; }
  ctx.save(); ctx.translate(o.x, hipY + (o.dy || 0)); if (o.flip) ctx.scale(-1, 1); ctx.rotate(o.rot || 0);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const segs = [['neck', 'eB', 'hB'], ['hip', 'kB', 'fB'], ['hip', 'neck'], ['hip', 'kF', 'fF'], ['neck', 'eF', 'hF']];
  const line = (s) => { ctx.beginPath(); ctx.moveTo(...J[s[0]]); for (let i = 1; i < s.length; i++) ctx.lineTo(...J[s[i]]); ctx.stroke(); };
  if (o.glow) { ctx.save(); ctx.shadowColor = o.glow; ctx.shadowBlur = H * 0.9; }
  ctx.strokeStyle = '#111'; ctx.lineWidth = w + ol * 2; segs.forEach(line);
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(J.head[0], J.head[1], H / 2 + ol, 0, 7); ctx.fill();
  if (o.glow) ctx.restore();
  const inj = o.injured || [];
  for (const s of segs) { const bad = s.some((k) => inj.includes(k)); ctx.strokeStyle = bad ? '#8B1E24' : (o.tint || '#fff'); ctx.lineWidth = w; line(s); if (bad) { ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = w * .18; line(s); } }
  const hc = J.head; ctx.fillStyle = o.tint || '#fff'; ctx.beginPath(); ctx.arc(hc[0], hc[1], H / 2, 0, 7); ctx.fill();
  if (o.headMark) { ctx.save(); ctx.beginPath(); ctx.arc(hc[0], hc[1], H / 2, 0, 7); ctx.clip(); ctx.fillStyle = '#8B1E24'; ctx.beginPath(); ctx.ellipse(hc[0] + H * .18, hc[1] - H * .1, H * .22, H * .17, .4, 0, 7); ctx.fill(); ctx.fillStyle = '#D3202E'; ctx.beginPath(); ctx.arc(hc[0] + H * .2, hc[1] - H * .08, H * .08, 0, 7); ctx.fill(); ctx.restore(); }
  if (o.face === 'crazy') { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(hc[0] + H * .08, hc[1] - H * .08, H * .07, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(hc[0] + H * .3, hc[1] - H * .1, H * .1, 0, 7); ctx.fill(); ctx.lineWidth = H * .06; ctx.strokeStyle = '#111'; ctx.beginPath(); ctx.arc(hc[0] + H * .18, hc[1] + H * .05, H * .18, .2, Math.PI - .2); ctx.stroke(); }
  if (o.face === 'sleep') { ctx.strokeStyle = '#111'; ctx.lineWidth = H * .05; ctx.beginPath(); ctx.arc(hc[0] + H * .2, hc[1] - H * .05, H * .09, 0.2, Math.PI - .2); ctx.stroke(); }
  if (o.bandage) { ctx.fillStyle = '#efe6d6'; ctx.save(); ctx.translate(hc[0], hc[1] - H * .15); ctx.rotate(-.3); ctx.fillRect(-H * .45, -H * .08, H * .9, H * .16); ctx.strokeStyle = '#111'; ctx.lineWidth = 1.5; ctx.strokeRect(-H * .45, -H * .08, H * .9, H * .16); ctx.restore(); }
  const out = {}; for (const k in J) { const p = J[k], c = Math.cos(o.rot || 0), s = Math.sin(o.rot || 0), fx = o.flip ? -1 : 1; out[k] = [o.x + fx * (p[0] * c - p[1] * s), hipY + (o.dy || 0) + p[0] * s + p[1] * c]; }
  ctx.restore();
  return out;
}

// Pose library (angles) and cycles
const R = (a) => a;
export const PZ = {
  stand: { lean: 0, aF: .15, bF: .1, aB: -.15, bB: -.1, tF: .08, sF: .05, tB: -.08, sB: -.05 },
  cheer: { lean: -.05, aF: 2.5, bF: 2.9, aB: -2.5, bB: -2.9, tF: .15, sF: .05, tB: -.15, sB: -.05 },
  sit: { lean: -.1, aF: .5, bF: 1.4, aB: -.3, bB: .2, tF: 1.5, sF: .2, tB: 1.4, sB: .15 },
  sitPhone: { lean: 0, aF: .5, bF: 2.9, aB: -.3, bB: .3, tF: 1.5, sF: .15, tB: 1.4, sB: .1 },
  lie: { lean: 0, aF: 2.9, bF: 2.9, aB: 2.7, bB: 2.8, tF: .05, sF: .0, tB: -.05, sB: 0 },
  duck: { lean: .9, aF: .9, bF: 2.2, aB: .6, bB: 2.0, tF: 1.4, sF: -.3, tB: .6, sB: -.6 },
  point: { lean: 0, aF: 1.5, bF: 1.6, aB: -.2, bB: -.1, tF: .08, sF: .05, tB: -.08, sB: -.05 },
  give: { lean: .1, aF: 1.2, bF: 1.5, aB: -.2, bB: -.1, tF: .1, sF: .05, tB: -.1, sB: -.05 },
  shrug: { lean: 0, aF: .9, bF: 2.6, aB: -.9, bB: -2.6, tF: .08, sF: .05, tB: -.08, sB: -.05 },
  dangle: { lean: 0, aF: 2.8, bF: 2.9, aB: -2.8, bB: -2.9, tF: .3, sF: .2, tB: -.6, sB: -1.2 },
  inPot: { lean: 0, aF: 2.0, bF: 2.8, aB: -2.0, bB: -2.8, tF: 0, sF: 0, tB: 0, sB: 0 },
  buried: { lean: 0, aF: 2.4, bF: 2.9, aB: -2.3, bB: -2.8, tF: 0, sF: 0, tB: 0, sB: 0 },
  frozen: { lean: .2, aF: 1.3, bF: 1.9, aB: -.6, bB: -.2, tF: .6, sF: .1, tB: -.5, sB: -.9 },
};
export function cycle(kind, ph, amt = 1) {
  const s = Math.sin(ph), c = Math.cos(ph);
  if (kind === 'run') {
    const leg = (p) => { const t = .2 + .75 * Math.sin(p); const bend = 1.4 * Math.max(0, -Math.cos(p - .4)); return [t, t - bend]; };
    const [tF, sF] = leg(ph), [tB, sB] = leg(ph + Math.PI);
    return { lean: .28, aF: -.9 * s + .2, bF: -.9 * s + 1.8, aB: .9 * s + .2, bB: .9 * s + 1.8, tF, sF, tB, sB };
  }
  if (kind === 'walk') {
    const leg = (p) => { const t = .35 * Math.sin(p); const bend = .5 * Math.max(0, -Math.cos(p)); return [t, t - bend]; };
    const [tF, sF] = leg(ph), [tB, sB] = leg(ph + Math.PI);
    return { lean: .05, aF: -.35 * s, bF: -.35 * s + .25, aB: .35 * s, bB: .35 * s + .25, tF, sF, tB, sB };
  }
  if (kind === 'flail') return { lean: .2, aF: 2.2 + .6 * s, bF: 2.6 + .6 * c, aB: -2.2 - .6 * c, bB: -2.6 + .6 * s, tF: .6 + .5 * s, sF: .3 + .4 * c, tB: -.4 - .5 * s, sB: -.2 + .4 * s };
  if (kind === 'dance') return { lean: .15 * s, aF: 2.3 + .4 * s, bF: 2.8, aB: -1.0 + .5 * c, bB: -2.4, tF: .25 + .2 * s, sF: .05, tB: -.25 + .2 * s, sB: -.05 };
  if (kind === 'dig') return { lean: .75 + .08 * s, aF: 1.1 + .9 * s, bF: 1.7 + .9 * s, aB: 1.1 - .9 * s, bB: 1.7 - .9 * s, tF: .55, sF: -.05, tB: -.35, sB: -.7 };
  if (kind === 'drill') { const r = cycle('run', ph); return { ...r, lean: .55, aF: 1.55, bF: 1.6, aB: 1.35, bB: 1.6 }; }
  if (kind === 'flex') return { lean: .25, aF: 1.6 + .3 * s, bF: 3.0, aB: -1.6, bB: -3.0, tF: .5, sF: -.2, tB: -.4, sB: -.2 };
  return PZ.stand;
}
export function mixPose(a, b, t) { const o = {}; for (const k in a) o[k] = a[k] + (b[k] - a[k]) * t; return o; }
