// The ANTLION: a horned sand beast buried to the chest, with a domed armoured head, sickle mandibles and two spiky forelegs.
// Same ink recipe as every card: fill -> rim band on the light side -> thin inner line -> outer ink.
import { P, inkShape, linear, radial } from './paint.js';

export const ANT = {
  shell: '#C98F4E', shellLight: '#E8B676', shellDark: '#7A4E26', band: '#5A3519', belly: '#E3C08A', ink: '#0a0604',
  mand: '#3A2214', mandLight: '#8A5A34', tooth: '#F4E6C8', eye: '#F6E24A', eyeHot: '#FF5A2A', bristle: '#2a170a', sand: '#E2B46E', sandDark: '#A97A40',
};
// Mandible tip in local units (closed), used by the runtime for grabs and impact sparks.
export const ANT_TIP = [250, -92];

// o: {x, y (sand line), s (px per unit; head ~ 250 units tall), jaw 0..1, expr: angry|roar|happy|sleep|blink,
//     head:{dx,dy,rot}, legs (phase), rim, light, inkW, shades, look:[dx,dy]}
export function drawAntlion(ctx, o) {
  const C = ANT, s = o.s, iw = (o.inkW || 3) / s, rimW = (o.rimW || (o.inkW || 3) * 1.3) / s;
  const L = o.light || [0.5, -0.85], rim = o.rim || null;
  const sh = { rim, light: L, rimW, ink: C.ink, inkW: iw, innerW: iw * 0.5 };
  const ex = o.expr || 'angry', jaw = o.jaw ?? 0.25, lp = o.legs || 0;
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const shellG = (y0, y1) => linear(ctx, 0, y0, 0, y1, [[0, C.shellLight], [0.45, C.shell], [1, C.shellDark]]);

  // back foreleg (darker)
  leg(ctx, 0, -30, lp + Math.PI, true, iw, sh);
  // thorax hump, half buried
  inkShape(ctx, P([['M', -150, 20], ['C', -170, -60, -120, -130, -40, -140], ['C', 20, -146, 60, -120, 70, -60], ['L', 60, 20], ['Z']]), { ...sh, fill: shellG(-140, 20), detail: (c) => {
    c.strokeStyle = C.band; c.lineWidth = iw * 3; for (const k of [0, 1, 2]) { c.beginPath(); c.moveTo(-150 + k * 40, 20); c.quadraticCurveTo(-130 + k * 40, -70, -70 + k * 38, -128 + k * 6); c.stroke(); }
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(-120, -40, 40, 80, 0.2, 0, 7); c.fill();
  } });
  // bristles on the hump
  ctx.strokeStyle = C.bristle; ctx.lineWidth = iw * 1.6;
  for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.22, bx = -45 + Math.cos(a) * 105, by = -40 + Math.sin(a) * 100; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a) * 22, by + Math.sin(a) * 22); ctx.stroke(); }

  leg(ctx, 40, -10, lp, false, iw, sh);
  // ---- head (pivot at 40,-110)
  const hd = o.head || { dx: 0, dy: 0, rot: 0 };
  ctx.save(); ctx.translate(40 + (hd.dx || 0), -110 + (hd.dy || 0)); ctx.rotate(hd.rot || 0);
  // lower mandible (behind head)
  mandible(ctx, 70, 38, 0.18 + 0.5 * jaw, 1, iw, sh);
  // horn
  inkShape(ctx, P([['M', -30, -110], ['C', -40, -160, -10, -205, 30, -212], ['C', 10, -190, 0, -160, 8, -116], ['Z']]), { ...sh, fill: linear(ctx, 0, -212, 0, -110, [[0, C.tooth], [1, C.shellDark]]) });
  // head dome
  const head = P([['M', -70, 40], ['C', -95, -20, -80, -100, -20, -120], ['C', 40, -138, 105, -100, 112, -40], ['C', 118, 0, 100, 36, 70, 50], ['C', 30, 64, -40, 64, -70, 40], ['Z']]);
  inkShape(ctx, head, { ...sh, fill: shellG(-130, 60), detail: (c) => {
    c.fillStyle = radial(c, 30, -70, 70, [[0, 'rgba(255,230,180,.45)'], [1, 'rgba(255,230,180,0)']]); c.fillRect(-90, -140, 220, 140);
    c.strokeStyle = C.band; c.lineWidth = iw * 3.2; c.beginPath(); c.moveTo(-60, -60); c.quadraticCurveTo(10, -100, 100, -70); c.stroke();
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(-60, 10, 40, 60, 0, 0, 7); c.fill();
    c.fillStyle = C.band; for (const [x, y, r] of [[-30, -88, 5], [60, -96, 4], [-50, -30, 4], [80, -50, 3.5]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  } });
  // face plate / mouth slit
  ctx.strokeStyle = C.ink; ctx.lineWidth = iw * 1.6;
  if (ex === 'roar') { inkShape(ctx, P([['M', 50, 22], ['C', 70, 52, 100, 50, 108, 20], ['C', 90, 30, 70, 30, 50, 22], ['Z']]), { fill: '#3a0d10', ink: C.ink, inkW: iw }); }
  else if (ex === 'happy') { ctx.beginPath(); ctx.moveTo(56, 20); ctx.quadraticCurveTo(82, 40, 106, 14); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(58, 26); ctx.quadraticCurveTo(84, 18, 106, 22); ctx.stroke(); }
  // eyes: one big, one small (stacked), glowing
  eye(ctx, 52, -38, 22, ex, iw, o.look || [5, 2]);
  eye(ctx, 88, -14, 13, ex, iw, o.look || [5, 2]);
  if (o.shades) {
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(52, -38, 30, 22, -0.15, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(92, -16, 20, 16, -0.15, 0, 7); ctx.fill();
    ctx.lineWidth = iw * 3; ctx.strokeStyle = '#111'; ctx.beginPath(); ctx.moveTo(78, -30); ctx.lineTo(74, -22); ctx.moveTo(24, -40); ctx.lineTo(4, -44); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(42, -48, 9, 4, -0.4, 0, 7); ctx.fill();
  }
  // upper mandible (in front)
  mandible(ctx, 76, 18, -(0.12 + 0.55 * jaw), -1, iw, sh);
  ctx.restore();
  // sand collar over the buried body
  inkShape(ctx, P([['M', -200, 30], ['C', -170, -10, -110, -4, -60, 4], ['C', -10, 0, 60, -6, 110, 6], ['C', 150, 14, 180, 20, 200, 30], ['L', 200, 60], ['L', -200, 60], ['Z']]),
    { fill: linear(ctx, 0, -10, 0, 60, [[0, C.sand], [1, C.sandDark]]), rim, light: L, rimW, ink: C.ink, inkW: iw, innerW: iw * .5, detail: (c) => {
      c.fillStyle = 'rgba(120,80,30,.35)'; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(-180 + i * 27, 22 + (i % 3) * 7, 3, 0, 7); c.fill(); } } });
  ctx.restore();
}

function eye(ctx, x, y, r, ex, iw, lk) {
  ctx.save(); ctx.translate(x, y);
  if (ex === 'sleep' || ex === 'blink' || ex === 'happy') {
    ctx.fillStyle = ANT.shellDark; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.lineWidth = iw * 1.2; ctx.strokeStyle = ANT.ink; ctx.stroke();
    ctx.lineWidth = iw * 1.6; ctx.beginPath(); if (ex === 'happy') ctx.arc(0, r * .3, r * .7, Math.PI * 1.1, Math.PI * 1.9); else ctx.arc(0, -r * .25, r * .75, 0.3, Math.PI - 0.3); ctx.stroke();
  } else {
    const hot = ex === 'roar' || ex === 'angry';
    ctx.fillStyle = radial(ctx, -r * .3, -r * .3, r * 1.2, [[0, '#fffbe0'], [0.45, hot ? '#FFB02A' : ANT.eye], [1, hot ? ANT.eyeHot : '#b89a10']]);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.lineWidth = iw * 1.3; ctx.strokeStyle = ANT.ink; ctx.stroke();
    ctx.fillStyle = '#120804'; ctx.beginPath(); ctx.ellipse(lk[0] * r / 22, lk[1] * r / 22, r * .22, r * .62, 0, 0, 7); ctx.fill(); // slit pupil
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-r * .35, -r * .38, r * .16, 0, 7); ctx.fill();
    if (hot) { ctx.fillStyle = ANT.shellDark; ctx.beginPath(); ctx.moveTo(-r * 1.2, -r * 1.05); ctx.lineTo(r * 1.15, -r * .55); ctx.lineTo(r * 1.15, -r * .2); ctx.lineTo(-r * 1.2, -r * .6); ctx.closePath(); ctx.fill(); ctx.lineWidth = iw * 1.2; ctx.stroke(); }
  }
  ctx.restore();
}

// sickle mandible pivoting at (px,py); dir -1 = upper (curves down at tip), +1 = lower (curves up)
function mandible(ctx, px, py, ang, dir, iw, sh) {
  const C = ANT; ctx.save(); ctx.translate(px, py); ctx.rotate(ang);
  const d = -dir; ctx.scale(1.3, 1.3);
  const m = P([['M', 0, -16 * d], ['C', 60, -34 * d, 130, -34 * d, 176, 4 * d], ['C', 184, 14 * d, 180, 26 * d, 166, 26 * d], ['C', 132, 2 * d, 70, 4 * d, 0, 16 * d], ['Z']]);
  inkShape(ctx, m, { ...sh, fill: linear(ctx, 0, -30, 0, 30, [[0, d < 0 ? C.mandLight : C.mand], [1, d < 0 ? C.mand : C.mandLight]]) });
  // inner teeth
  ctx.fillStyle = C.tooth; ctx.strokeStyle = C.ink; ctx.lineWidth = iw * .7;
  for (const tx of [44, 76, 108, 138]) { ctx.beginPath(); ctx.moveTo(tx - 7, 4 * d); ctx.lineTo(tx, 18 * d); ctx.lineTo(tx + 7, 3 * d); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

// spiky foreleg from (hx,hy), phase ph paddles the sand
function leg(ctx, hx, hy, ph, back, iw, sh) {
  const C = ANT, sw = Math.sin(ph), lift = Math.max(0, Math.sin(ph + 1.2));
  const k = [hx + 90 + 18 * sw, hy - 30 - 22 * lift], f = [hx + 175 + 36 * sw, 6 - 26 * lift];
  ctx.save();
  const fill = back ? C.shellDark : C.shell;
  const seg = (a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l * w, ny = dx / l * w;
    inkShape(ctx, P([['M', a[0] + nx, a[1] + ny], ['L', b[0] + nx * .6, b[1] + ny * .6], ['L', b[0] - nx * .6, b[1] - ny * .6], ['L', a[0] - nx, a[1] - ny], ['Z']]), back ? { fill, ink: C.ink, inkW: iw } : { ...sh, fill }); };
  seg([hx, hy], k, 13); seg(k, f, 9);
  ctx.strokeStyle = C.bristle; ctx.lineWidth = iw * 1.3;
  for (let i = 1; i < 4; i++) { const u = i / 4, x = k[0] + (f[0] - k[0]) * u, y = k[1] + (f[1] - k[1]) * u; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 10, y - 14); ctx.stroke(); }
  // claw
  inkShape(ctx, P([['M', f[0] - 6, f[1] - 4], ['C', f[0] + 14, f[1] - 6, f[0] + 24, f[1] + 4, f[0] + 26, f[1] + 14], ['C', f[0] + 14, f[1] + 6, f[0] + 4, f[1] + 6, f[0] - 6, f[1] + 6], ['Z']]), { fill: C.mand, ink: C.ink, inkW: iw });
  ctx.restore();
}
