// Animated props and FX for the ogre chase. Normal props draw on the play layer; *Glow fns draw on the additive fx layer.
import { P, inkShape, radial, linear, glow, rng } from './paint.js';
const INK = '#070506';

export function bonfire(c, x, y, t, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#5a3a22'; c.strokeStyle = INK; c.lineWidth = 2.5;
  for (const a of [-0.5, 0.5, 0]) { c.save(); c.rotate(a); c.fillRect(-30, -6, 60, 10); c.strokeRect(-30, -6, 60, 10); c.restore(); }
  for (let i = 0; i < 3; i++) {
    const f = Math.sin(t * 14 + i * 2) * 4, hh = [46, 34, 30][i] + f, ox = [0, -12, 12][i];
    const p = P([['M', ox - 14, -4], ['C', ox - 16, -hh * .5, ox - 4, -hh * .7, ox + Math.sin(t * 9 + i) * 4, -hh], ['C', ox + 6, -hh * .6, ox + 16, -hh * .4, ox + 14, -4], ['Z']]);
    inkShape(c, p, { fill: linear(c, 0, -hh, 0, 0, [[0, '#ffe680'], [0.5, '#ffa030'], [1, '#e04a10']]), ink: '#5a1a00', inkW: 2 });
  }
  c.restore();
}
export function bonfireGlow(c, x, y, t, s = 1) { const f = 1 + Math.sin(t * 11) * 0.08; glow(c, x, y - 25 * s, 150 * s * f, '#ff8a2a', 0.6); glow(c, x, y - 20 * s, 40 * s, '#fff0a0', 0.7); }

export function pot(c, x, y, t, broken = false) {
  c.save(); c.translate(x, y);
  if (!broken) {
    for (let i = 0; i < 3; i++) { const hh = 18 + Math.sin(t * 13 + i) * 4; c.fillStyle = '#ff9a30'; c.beginPath(); c.moveTo(-30 + i * 25, 0); c.quadraticCurveTo(-26 + i * 25, -hh, -20 + i * 25, 0); c.fill(); }
    const body = P([['M', -62, -70], ['C', -70, -30, -55, -4, -30, -2], ['L', 30, -2], ['C', 55, -4, 70, -30, 62, -70], ['Z']]);
    inkShape(c, body, { fill: linear(c, -60, 0, 60, 0, [[0, '#1a1a20'], [0.4, '#4a4a58'], [1, '#141418']]), ink: INK, inkW: 3 });
    c.fillStyle = '#3a3a44'; c.beginPath(); c.ellipse(0, -70, 66, 10, 0, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    // bubbling stew
    c.fillStyle = '#8aa030'; c.beginPath(); c.ellipse(0, -72, 58, 7, 0, 0, 7); c.fill();
    for (let i = 0; i < 4; i++) { const ph = (t * 1.5 + i * .27) % 1; c.strokeStyle = 'rgba(230,240,200,.7)'; c.lineWidth = 1.5; c.beginPath(); c.arc(-40 + i * 26, -78 - ph * 30, 4 + ph * 3, 0, 7); c.stroke(); }
  } else {
    const R = rng(9); c.fillStyle = '#3a3a44'; c.strokeStyle = INK; c.lineWidth = 2.5;
    for (let i = 0; i < 6; i++) { c.save(); c.translate(-60 + i * 24 + (R() - .5) * 20, -10 - R() * 20); c.rotate(R() * 3); c.beginPath(); c.moveTo(-14, 0); c.lineTo(10, -8); c.lineTo(14, 8); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    c.fillStyle = '#8aa030'; c.beginPath(); c.ellipse(0, -2, 80, 6, 0, 0, 7); c.fill();
  }
  c.restore();
}
// front rim of the pot (drawn after the stickman so he sits inside)
export function potFront(c, x, y) {
  c.save(); c.translate(x, y);
  const body = P([['M', -62, -60], ['C', -70, -30, -55, -4, -30, -2], ['L', 30, -2], ['C', 55, -4, 70, -30, 62, -60], ['Z']]);
  inkShape(c, body, { fill: linear(c, -60, 0, 60, 0, [[0, '#1a1a20'], [0.4, '#4a4a58'], [1, '#141418']]), ink: INK, inkW: 3 });
  c.strokeStyle = '#5a5a68'; c.lineWidth = 3; c.beginPath(); c.moveTo(-60, -58); c.lineTo(60, -58); c.stroke();
  c.restore();
}

export function fence(c, x, y, broken = 0) {
  c.save(); c.translate(x, y); c.fillStyle = '#8a6a4a'; c.strokeStyle = INK; c.lineWidth = 2.5;
  const R = rng(4);
  for (let i = 0; i < 5; i++) {
    c.save(); const px = -40 + i * 20;
    if (broken) { c.translate(px + broken * (40 + R() * 60), -30 - broken * R() * 50); c.rotate(broken * (R() * 4 - 2)); } else c.translate(px, -30);
    c.fillRect(-5, -30, 10, 60); c.strokeRect(-5, -30, 10, 60); c.restore();
  }
  if (!broken) { c.fillRect(-48, -48, 96, 7); c.strokeRect(-48, -48, 96, 7); c.fillRect(-48, -22, 96, 7); c.strokeRect(-48, -22, 96, 7); }
  c.restore();
}
export function turnip(c, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = '#2f7a2a'; c.lineWidth = 3; for (const a of [-.5, 0, .5]) { c.beginPath(); c.moveTo(0, -8); c.lineTo(Math.sin(a) * 14, -24); c.stroke(); }
  c.fillStyle = radial(c, -3, -2, 14, [[0, '#ffffff'], [0.5, '#e8d0f0'], [1, '#a060b0']]); c.beginPath(); c.moveTo(0, 10); c.quadraticCurveTo(-14, 2, -10, -6); c.quadraticCurveTo(0, -14, 10, -6); c.quadraticCurveTo(14, 2, 0, 10); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  c.restore();
}
export function bone(c, x, y, a = 0, s = 1) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.fillStyle = '#efe4c8'; c.strokeStyle = INK; c.lineWidth = 2;
  c.beginPath(); c.rect(-14, -3, 28, 6); c.fill(); c.stroke();
  for (const sx of [-14, 14]) for (const sy of [-4, 4]) { c.beginPath(); c.arc(sx, sy, 4.5, 0, 7); c.fill(); c.stroke(); }
  c.restore();
}
export function crystalBlock(c, x, y, t) {
  c.save(); c.translate(x, y);
  const p = P([['M', -46, 0], ['L', -52, -150], ['L', -20, -190], ['L', 30, -180], ['L', 54, -130], ['L', 48, 0], ['Z']]);
  c.globalAlpha = 0.62; c.fillStyle = linear(c, -50, 0, 50, 0, [[0, '#6a3cc8'], [0.5, '#c8a8ff'], [1, '#5a2cb0']]); c.fill(p); c.globalAlpha = 1;
  c.strokeStyle = '#0a0716'; c.lineWidth = 3; c.stroke(p);
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-30, -140); c.lineTo(-10, -60); c.moveTo(20, -160); c.lineTo(34, -110); c.stroke();
  c.restore();
}
export function gate(c, x, y) {
  c.save(); c.translate(x, y);
  const wall = P([['M', -150, 0], ['L', -150, -230], ['L', 150, -230], ['L', 150, 0], ['L', 70, 0], ['L', 70, -110], ['C', 70, -170, -70, -170, -70, -110], ['L', -70, 0], ['Z']]);
  inkShape(c, wall, { fill: linear(c, 0, -230, 0, 0, [[0, '#b0a0a8'], [1, '#6a5a60']]), rim: '#ffe0a0', light: [0.7, -0.7], rimW: 3, ink: INK, inkW: 3, innerW: 1.2, detail: (k) => { k.strokeStyle = 'rgba(40,30,30,.45)'; k.lineWidth = 1.5; for (let yy = -220; yy < 0; yy += 22) { k.beginPath(); k.moveTo(-150, yy); k.lineTo(150, yy); k.stroke(); for (let xx = -150 + ((yy / 22) % 2) * 20; xx < 150; xx += 40) { k.beginPath(); k.moveTo(xx, yy); k.lineTo(xx, yy + 22); k.stroke(); } } } });
  for (let i = -150; i < 150; i += 40) { c.fillStyle = '#9a8a90'; c.fillRect(i, -250, 24, 22); c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(i, -250, 24, 22); }
  // raised portcullis teeth
  c.strokeStyle = '#2a2020'; c.lineWidth = 4; for (let xx = -60; xx <= 60; xx += 20) { c.beginPath(); c.moveTo(xx, -150); c.lineTo(xx, -128); c.stroke(); }
  c.restore();
}
export function gateGlow(c, x, y) { glow(c, x, y - 60, 140, '#ffd27a', 0.7); }
export function zzz(c, x, y, t) {
  c.save(); c.font = '700 22px Oswald'; c.fillStyle = 'rgba(255,255,255,.8)'; c.strokeStyle = INK; c.lineWidth = 3;
  for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; c.globalAlpha = Math.sin(ph * Math.PI); c.font = `700 ${14 + ph * 14}px Oswald`; c.strokeText('Z', x + ph * 30 + i * 4, y - ph * 50); c.fillText('Z', x + ph * 30 + i * 4, y - ph * 50); }
  c.restore();
}
export function starburst(c, x, y, r, a = 1, col = '#fff') {
  c.save(); c.globalAlpha = a; c.translate(x, y); c.strokeStyle = col; c.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const ang = i / 12 * Math.PI * 2; c.lineWidth = r * 0.07; c.beginPath(); c.moveTo(Math.cos(ang) * r * 0.45, Math.sin(ang) * r * 0.45); c.lineTo(Math.cos(ang) * r, Math.sin(ang) * r); c.stroke(); }
  c.lineWidth = r * 0.08; c.beginPath(); c.arc(0, 0, r * 0.32, 0, 7); c.stroke(); c.restore();
}
export function debris(c, x, y, k, seed, s = 1, col = '#5a4630') {
  const R = rng(seed); c.save(); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 2 * s;
  for (let i = 0; i < 14; i++) { const ang = -Math.PI * (0.1 + R() * 0.8), sp = (60 + R() * 120) * s; const px = x + Math.cos(ang) * sp * k, py = y + Math.sin(ang) * sp * k + 160 * s * k * k; const r = (3 + R() * 6) * s; c.save(); c.translate(px, py); c.rotate(R() * 6 + k * 8); c.beginPath(); c.moveTo(-r, -r * .6); c.lineTo(r, -r); c.lineTo(r * .7, r); c.lineTo(-r * .8, r * .7); c.closePath(); c.fill(); c.stroke(); c.restore(); }
  c.restore();
}
export function flames(c, x, y, t, s = 1) { // on a character (head fire)
  for (let i = 0; i < 4; i++) { const hh = (18 + Math.sin(t * 15 + i * 1.7) * 5) * s, ox = (-9 + i * 6) * s; c.fillStyle = i % 2 ? '#ffb030' : '#ff6a1a'; c.beginPath(); c.moveTo(x + ox - 5 * s, y); c.quadraticCurveTo(x + ox, y - hh * 1.2, x + ox + 5 * s, y); c.fill(); }
}
export function smoke(c, x, y, t, s = 1) { c.save(); for (let i = 0; i < 4; i++) { const ph = (t * .8 + i / 4) % 1; c.globalAlpha = 0.5 * (1 - ph); c.fillStyle = '#6a6066'; c.beginPath(); c.arc(x - ph * 20 * s, y - ph * 60 * s, (6 + ph * 12) * s, 0, 7); c.fill(); } c.restore(); }
export function speedLines(c, x, y, n, len, col = 'rgba(255,255,255,.5)') { c.save(); c.strokeStyle = col; c.lineWidth = 2; for (let i = 0; i < n; i++) { const yy = y + (i - n / 2) * 18; c.beginPath(); c.moveTo(x - len, yy); c.lineTo(x, yy); c.stroke(); } c.restore(); }
export function skull(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#e8e4dc'; c.strokeStyle = '#111'; c.lineWidth = 3;
  c.beginPath(); c.arc(0, -6, 26, Math.PI * 0.85, Math.PI * 2.15); c.lineTo(14, 18); c.lineTo(-14, 18); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#111'; c.beginPath(); c.ellipse(-10, -4, 7, 8, 0, 0, 7); c.ellipse(10, -4, 7, 8, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(0, 6); c.lineTo(-4, 12); c.lineTo(4, 12); c.fill();
  c.restore();
}

// ================================================================== antlion pit props
const INK2 = '#0a0604';
export function goggles(c, hx, hy, H) { // on the stickman head (hx,hy = head centre)
  c.save(); c.lineWidth = 2; c.strokeStyle = INK2; c.fillStyle = '#3a2a1a'; c.fillRect(hx - H * .55, hy - H * .16, H * 1.1, H * .14);
  for (const dx of [H * .05, H * .32]) { c.fillStyle = '#7ad8ff'; c.beginPath(); c.arc(hx + dx, hy - H * .08, H * .16, 0, 7); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(hx + dx - H * .05, hy - H * .13, H * .05, 0, 7); c.fill(); }
  c.restore();
}
export function mapScroll(c, x, y) { inkShape(c, P([['M', x - 4, y - 14], ['L', x + 22, y - 18], ['L', x + 24, y + 6], ['L', x - 2, y + 10], ['Z']]), { fill: '#f0dca8', ink: INK2, inkW: 2, detail: (k) => { k.strokeStyle = '#b83a2a'; k.lineWidth = 1.6; k.setLineDash([3, 2]); k.beginPath(); k.moveTo(x, y + 4); k.quadraticCurveTo(x + 10, y - 12, x + 18, y - 6); k.stroke(); k.setLineDash([]); k.beginPath(); k.moveTo(x + 16, y - 9); k.lineTo(x + 21, y - 4); k.moveTo(x + 21, y - 9); k.lineTo(x + 16, y - 4); k.stroke(); } }); }
export function waterBottle(c, x, y) { inkShape(c, P([['M', x - 5, y - 18], ['L', x + 5, y - 18], ['L', x + 7, y - 12], ['L', x + 7, y + 10], ['L', x - 7, y + 10], ['L', x - 7, y - 12], ['Z']]), { fill: 'rgba(120,210,255,.9)', ink: INK2, inkW: 2, detail: (k) => { k.fillStyle = 'rgba(255,255,255,.6)'; k.fillRect(x - 5, y - 10, 3, 16); } }); c.fillStyle = '#d84a3a'; c.fillRect(x - 4, y - 23, 8, 5); }
export function parasol(c, x, y) {
  c.save(); c.strokeStyle = INK2; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 8, y - 90); c.stroke();
  const top = P([['M', x - 70, y - 78], ['Q', x - 8, y - 140, x + 54, y - 96], ['Q', x - 8, y - 92, x - 70, y - 78], ['Z']]);
  inkShape(c, top, { fill: '#ff6a5a', ink: INK2, inkW: 2.5, detail: (k) => { k.fillStyle = '#fff4e0'; for (const u of [0.2, 0.6]) { k.beginPath(); k.moveTo(x - 8, y - 118); k.lineTo(x - 70 + 124 * u, y - 86 + 8 * u); k.lineTo(x - 70 + 124 * (u + 0.2), y - 88 + 8 * u); k.closePath(); k.fill(); } } });
  c.restore();
}
export function chest(c, x, y, t) {
  inkShape(c, P([['M', x - 26, y], ['L', x - 26, y - 26], ['L', x + 26, y - 26], ['L', x + 26, y], ['Z']]), { fill: '#7a4a22', ink: INK2, inkW: 2.5, detail: (k) => { k.fillStyle = '#e8b830'; k.fillRect(x - 26, y - 16, 52, 5); k.fillRect(x - 4, y - 20, 8, 10); } });
  inkShape(c, P([['M', x - 26, y - 26], ['C', x - 30, y - 44, x - 10, y - 58, x + 10, y - 56], ['L', x + 28, y - 40], ['L', x + 26, y - 26], ['Z']]), { fill: '#8a5a2a', ink: INK2, inkW: 2.5 });
  c.fillStyle = '#ffd84a'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x - 16 + i * 8, y - 28 - (i % 2) * 4, 5, 0, 7); c.fill(); c.strokeStyle = INK2; c.lineWidth = 1.2; c.stroke(); }
}
export function chestGlow(c, x, y, t) { glow(c, x, y - 34, 70 + 6 * Math.sin(t * 7), '#ffc83a', 0.7); }
export function sandcastle(c, x, y) {
  const f = { fill: '#e8b874', ink: INK2, inkW: 2.5, rim: '#fff0c0', light: [0.6, -0.8], rimW: 2, innerW: 1 };
  inkShape(c, P([['M', x - 34, y], ['L', x - 34, y - 26], ['L', x + 34, y - 26], ['L', x + 34, y], ['Z']]), f);
  for (const dx of [-26, 0, 26]) inkShape(c, P([['M', dx + x - 9, y - 26], ['L', dx + x - 9, y - 44 - (dx ? 0 : 10)], ['L', dx + x + 9, y - 44 - (dx ? 0 : 10)], ['L', dx + x + 9, y - 26], ['Z']]), f);
  c.strokeStyle = INK2; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 54); c.lineTo(x, y - 74); c.stroke(); c.fillStyle = '#d83a4a'; c.beginPath(); c.moveTo(x, y - 74); c.lineTo(x + 16, y - 69); c.lineTo(x, y - 64); c.fill();
}
export function exitHole(c, x, y) { // daylight opening with a rope ladder; the finish
  c.save(); c.fillStyle = '#1a0e06'; c.beginPath(); c.ellipse(x, y - 110, 64, 110, 0, 0, 7); c.fill();
  c.fillStyle = linear(c, 0, y - 220, 0, y, [[0, '#ffffff'], [0.5, '#fff2c0'], [1, '#ffc870']]); c.beginPath(); c.ellipse(x, y - 110, 54, 100, 0, 0, 7); c.fill();
  c.lineWidth = 3; c.strokeStyle = INK2; c.beginPath(); c.ellipse(x, y - 110, 64, 110, 0, 0, 7); c.stroke();
  c.strokeStyle = '#8a5a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 14, y - 210); c.lineTo(x - 14, y); c.moveTo(x + 14, y - 210); c.lineTo(x + 14, y); for (let yy = y - 196; yy < y; yy += 22) { c.moveTo(x - 14, yy); c.lineTo(x + 14, yy); } c.stroke();
  c.restore();
}
export function exitGlow(c, x, y) { glow(c, x, y - 110, 160, '#fff0b0', 0.75); glow(c, x, y - 120, 60, '#ffffff', 0.6); }
export function sandMound(c, x, y, w = 60) { // drawn over a buried stickman
  inkShape(c, P([['M', x - w, y + 4], ['C', x - w * .6, y - 22, x + w * .6, y - 22, x + w, y + 4], ['Z']]), { fill: linear(c, 0, y - 22, 0, y + 4, [[0, '#f0c080'], [1, '#b07a40']]), rim: '#fff0c0', light: [0.6, -0.8], rimW: 2, ink: INK2, inkW: 2.5, innerW: 1 });
}
export function sandSpray(c, x, y, t, seed = 1, k = 1) { // clods thrown back while digging
  const R = rng(seed); c.save();
  for (let i = 0; i < 9 * k; i++) { const ph = (t * 2.2 + R()) % 1, a = -2.2 - R() * 0.7, sp = 50 + R() * 60;
    const px = x + Math.cos(a) * sp * ph, py = y + Math.sin(a) * sp * ph + 120 * ph * ph; c.globalAlpha = 1 - ph;
    c.fillStyle = i % 2 ? '#e8b46e' : '#c08848'; c.strokeStyle = INK2; c.lineWidth = 1.2; c.beginPath(); c.arc(px, py, 3 + R() * 3, 0, 7); c.fill(); c.stroke(); }
  c.restore();
}
export function sandBlast(c, x, y, u, seed = 3) { // spray fanning out of the beast toward the stickman
  const R = rng(seed); c.save();
  for (let i = 0; i < 40; i++) { const a = -0.35 + R() * 0.5, d = (120 + R() * 380) * u, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.6 + 60 * u * u;
    c.globalAlpha = Math.max(0, 1 - u) * 0.9; c.fillStyle = i % 3 ? '#f0c27e' : '#b9813f'; c.beginPath(); c.arc(px, py, 2 + R() * 4, 0, 7); c.fill(); }
  c.restore();
}
export function drillBit(c, x, y, t, s = 1) { // spinning cone on the hands
  c.save(); c.translate(x, y);
  const p = P([['M', 0, -11 * s], ['L', 40 * s, 0], ['L', 0, 11 * s], ['Z']]);
  inkShape(c, p, { fill: linear(c, 0, -11, 0, 11, [[0, '#e8f0f0'], [0.5, '#8a9aa0'], [1, '#4a5a60']]), ink: INK2, inkW: 2, detail: (k) => { k.strokeStyle = '#2a3a40'; k.lineWidth = 2; const o = (t * 120) % 10; for (let xx = -o; xx < 40 * s; xx += 10 * s) { k.beginPath(); k.moveTo(xx, -11 * s); k.lineTo(xx + 6 * s, 11 * s); k.stroke(); } } });
  c.restore();
}
export function sparks(c, x, y, t, col = '#d8ff7a') { c.save(); c.strokeStyle = col; c.lineWidth = 2; const R = rng(Math.floor(t * 30)); for (let i = 0; i < 8; i++) { const a = -1.2 + R() * 2.4, l = 8 + R() * 18; c.beginPath(); c.moveTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); } c.restore(); }
