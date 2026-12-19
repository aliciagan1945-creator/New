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
