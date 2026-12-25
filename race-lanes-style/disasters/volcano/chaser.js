// VOLCANO chaser: a rolling wall of lava (crusted black skin, glowing fissures, molten curling lip, embers, smoke).
// Beat keys on `ogre`: x (front edge), expr ('angry' = tall raging wall, 'happy' = calm low river, 'sleep' = crusted, dim),
// surge (lunges forward and spits lava bombs that splash on the ground), burst (fountain from the top).
import { P, inkShape, linear, glow, rng } from '../paint.js';
const INK = '#070302';
const ease = (u) => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------------------------------------------------------------- the lava wall (lane scale)
function lavaWall(c, f, { x, gy, top, t, heat, seed, h = 264, lunge = 0 }) {
  const fx = x + lunge, crestX = fx - 46, R0 = rng(seed);
  const wob = (k) => Math.sin(t * 3.1 + k) * 5 + Math.sin(t * 5.3 + k * 1.7) * 3;
  const cmd = [['M', -60, gy + 8], ['L', -60, top + 20 + wob(0)]];
  for (let k = 1; k <= 4; k++) { const px = -60 + (crestX + 60) * k / 4; cmd.push(['Q', px - 30, top - 8 + wob(k), px, top + 12 + wob(k + 0.5) * (k === 4 ? 0 : 1)]); }
  const lip = [fx + 34 + wob(7), top + 38 + wob(8)];
  cmd.push(['C', crestX + 30, top - 24, lip[0] + 30, top - 6, lip[0], lip[1]]); // crest rolls over
  cmd.push(['C', lip[0] - 14, lip[1] + 22, fx - 18, top + 50, fx - 6, top + 70]);     // lip tucks under
  cmd.push(['C', fx + 26, top + (gy - top) * 0.45, fx + 34 + wob(9), gy - 36, fx + 12, gy + 6]); // bulging front face
  cmd.push(['Z']);
  const body = P(cmd);
  inkShape(c, body, { fill: linear(c, 0, top - 10, 0, gy, [[0, '#ffe27a'], [0.12, '#ff9a24'], [0.5, '#ff5a10'], [1, '#c02a06']]), rim: '#fff0b0', light: [0.6, -0.8], rimW: 4, ink: INK, inkW: 3.5, innerW: 1.2,
    detail: (k) => { // crust plates drift down the face; the molten rock glows through the seams between them
      const R = rng(seed + 7), span = fx + 90, ht = gy - top + 30;
      for (let n = 0; n < 90; n++) { // irregular slabs sliding down and forward along the face
        const u = R(), v0 = R(), sp = 0.08 + R() * 0.05, v = (v0 + t * sp) % 1, rx = 11 + R() * 17, ry = 7 + R() * 9, rot = -0.35 + (R() - 0.5) * 0.5;
        const px = -60 + u * span + v * 26, py = top + 14 + v * ht; if (px > fx + 40) continue;
        const shade = 0.75 + 0.25 * v; k.save(); k.translate(px, py); k.rotate(rot); k.beginPath();
        for (let q = 0; q < 7; q++) { const a = q / 7 * 6.283, rr = 0.75 + R() * 0.35; q ? k.lineTo(Math.cos(a) * rx * rr, Math.sin(a) * ry * rr) : k.moveTo(Math.cos(a) * rx * rr, Math.sin(a) * ry * rr); } k.closePath();
        k.fillStyle = `rgba(${30 + R() * 16 | 0},${11 + R() * 6 | 0},7,${Math.min(1, shade + (1 - heat) * 0.3)})`; k.fill();
        k.strokeStyle = 'rgba(140,60,34,.55)'; k.lineWidth = 1.4; k.beginPath(); k.arc(0, 0, rx * 0.6, 3.6, 5.6); k.stroke(); k.restore();
      }
      // bubbles popping on the molten surface
      for (let q = 0; q < 5; q++) { const ph = (t * 0.9 + q / 5) % 1, bx = 20 + q * (fx - 60) / 5 + Math.sin(q * 7) * 20, by = top + 18; k.strokeStyle = `rgba(255,240,170,${1 - ph})`; k.lineWidth = 2; k.beginPath(); k.arc(bx, by - 4, 3 + ph * 9, 0, 7); k.stroke(); }
      k.fillStyle = linear(k, 0, gy - 40, 0, gy + 6, [[0, 'rgba(255,110,20,0)'], [1, `rgba(255,150,40,${0.9 * heat})`]]); k.fillRect(-60, gy - 40, fx + 120, 50);
    } });
  // molten lip band along the crest
  c.save(); c.lineCap = 'round'; c.strokeStyle = '#ff7a1a'; c.lineWidth = 9 * heat + 3; c.beginPath(); c.moveTo(crestX - 40, top + 8 + wob(4)); c.bezierCurveTo(crestX + 30, top - 24, lip[0] + 30, top - 6, lip[0], lip[1]); c.stroke();
  c.strokeStyle = '#ffe58a'; c.lineWidth = 3.5 * heat + 1; c.stroke(); c.restore();
  // drips off the lip
  for (let d = 0; d < 3; d++) { const ph = (t * 1.4 + d / 3) % 1, dx = lip[0] - 4 + d * 5, dy = lip[1] + 6 + ph * (gy - lip[1] - 20); c.fillStyle = '#ffb040'; c.beginPath(); c.ellipse(dx + ph * 16, dy, 4, 7, 0, 0, 7); c.fill(); glow(f, dx + ph * 16, dy, 12, '#ff8a2a', 0.45 * heat); }
  // smoke rolling off the top
  for (let s = 0; s < 6; s++) { const ph = (t * 0.35 + s / 6) % 1, sx = crestX - 20 - s * 40 - ph * 60, sy = top - 10 - ph * 110; c.save(); c.globalAlpha = 0.55 * (1 - ph); c.fillStyle = '#2a1a1a'; c.beginPath(); c.arc(sx, sy, 16 + ph * 34, 0, 7); c.fill(); c.restore(); }
  // embers + heat glow (additive layer → bloom)
  for (let e = 0; e < 18; e++) { const R = rng(seed * 31 + e), ph = (t * (0.5 + R() * 0.6) + R()) % 1, ex = R() * (fx + 40) - 30 + Math.sin(t * 3 + e) * 10, ey = top + 20 - ph * 160; glow(f, ex, ey, 3 + R() * 3, '#ffb050', 0.8 * (1 - ph) * heat); }
  glow(f, fx + 10, gy - 60, 150, '#ff5a10', 0.28 * heat); glow(f, lip[0], lip[1], 46, '#ffb040', 0.45 * heat); glow(f, fx + 40, gy, 100, '#ff7a20', 0.32 * heat);
  return { lip, fx };
}
function blob(c, f, x, y, r, heat = 1) { c.fillStyle = '#ff8a1a'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, r, r * 0.85, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#ffe58a'; c.beginPath(); c.arc(x - r * 0.25, y - r * 0.25, r * 0.4, 0, 7); c.fill(); glow(f, x, y, r * 3, '#ff7a20', 0.6 * heat); }
function splash(c, f, x, gy, k, s = 1) { if (k < 0 || k > 1) return; const a = 1 - k; c.save(); c.globalAlpha = a; c.fillStyle = '#ff9a2a'; c.strokeStyle = INK; c.lineWidth = 2;
  for (let i = 0; i < 7; i++) { const ang = Math.PI + (i / 6) * Math.PI, d = (10 + 50 * k) * s; c.beginPath(); c.ellipse(x + Math.cos(ang) * d, gy + Math.sin(ang) * d * 0.7 + 90 * k * k, 4 * s, 4 * s, 0, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = '#ff6a10'; c.beginPath(); c.ellipse(x, gy + 2, 26 * s * (0.6 + k), 5 * s, 0, 0, 7); c.fill(); c.restore(); glow(f, x, gy, 70 * s, '#ff7a20', 0.9 * a); }

export function lane(c, f, o) {
  const { t, i, og, ox, gy } = o;
  if (ox < -260) return null;
  const calm = og.expr === 'happy' ? 1 : og.expr === 'sleep' ? 2 : 0, heat = calm === 2 ? 0.35 : calm ? 0.6 : 1;
  const sw = t - og.surgeT, lunge = sw >= 0 && sw < 0.9 ? 90 * Math.sin(Math.PI * sw / 0.9) : 0;
  const top = calm ? gy - 34 + Math.sin(t * 2 + i) * 3 : 30 + Math.sin(t * 1.7 + i) * 6;
  const W = lavaWall(c, f, { x: ox, gy, top, t, heat, seed: 4100 + i * 13, lunge });
  if (sw >= 0.22 && sw < 1.3) for (let b = 0; b < 5; b++) { // lava bombs spat forward
    const R = rng(i * 50 + b), u = clamp((sw - 0.22 - b * 0.04) / 0.55, 0, 1), tx = W.lip[0] + 110 + R() * 280, bx = W.lip[0] + (tx - W.lip[0]) * u, by = W.lip[1] + (gy - W.lip[1]) * u - Math.sin(u * Math.PI) * (70 + R() * 60);
    if (u > 0 && u < 1) blob(c, f, bx, by, 6 + R() * 5, heat); else if (u >= 1) splash(c, f, tx, gy, (sw - 0.77 - b * 0.04) / 0.5, 0.8 + R() * 0.4);
  }
  const bu = t - og.burstT;
  if (bu >= 0 && bu < 1.4) for (let b = 0; b < 9; b++) { const R = rng(i * 70 + b), u = clamp((bu - b * 0.05) / 1.0, 0, 1); if (u <= 0 || u >= 1) continue; const bx = W.lip[0] - 80 - R() * 140 + (R() - 0.4) * 160 * u, by = top - 4 - Math.sin(u * Math.PI) * (90 + R() * 70) + u * 40; blob(c, f, bx, by, 5 + R() * 6, heat); }
  if (bu >= 0 && bu < 0.6) glow(f, W.lip[0] - 120, top, 160, '#ffb040', 0.8 * (1 - bu / 0.6));
  return null;
}
export function shake(og, t) { const sw = t - og.surgeT, bu = t - og.burstT; let a = 0; if (sw > 0.75 && sw < 0.95) a = 6 * (1 - (sw - 0.75) / 0.2); if (bu > 0 && bu < 0.5) a = Math.max(a, 5 * (1 - bu / 0.5)); return a ? [Math.sin(t * 90) * a, Math.cos(t * 77) * a] : [0, 0]; }

// ---------------------------------------------------------------- acts (poses)
export const acts = {
  selfie: (t) => ({ lean: -0.12, aF: 2.35, bF: 2.75, aB: -0.4, bB: 0.6, tF: 0.12, sF: 0.05, tB: -0.12, sB: -0.05 }),
  surf: (t) => ({ lean: 0.12 + 0.05 * Math.sin(t * 4), aF: 1.7 + 0.2 * Math.sin(t * 5), bF: 1.6, aB: -1.6 - 0.2 * Math.sin(t * 5), bB: -1.5, tF: 0.75, sF: -0.35, tB: -0.55, sB: -0.95 }),
  hotfeet: (t) => { const s = Math.sin(t * 22); return { lean: 0.05, aF: 2.4 + 0.4 * s, bF: 2.8, aB: -2.4 + 0.4 * s, bB: -2.8, tF: 0.9 * Math.max(0, s), sF: -0.6 * Math.max(0, s), tB: -0.9 * Math.max(0, -s), sB: 0.6 * Math.max(0, -s) - 0.05 }; },
  carry: (t) => { const ph = t * 13, s = Math.sin(ph), leg = (p) => { const a = .2 + .6 * Math.sin(p); return [a, a - 1.1 * Math.max(0, -Math.cos(p - .4))]; }; const [tF, sF] = leg(ph), [tB, sB] = leg(ph + Math.PI); return { lean: 0.1, aF: 2.75, bF: 3.3, aB: -2.75, bB: -3.3, tF, sF, tB, sB }; },
  stranded: (t) => ({ lean: 0, aF: 0.5 + 0.05 * Math.sin(t * 30), bF: 2.6, aB: -0.5 - 0.05 * Math.sin(t * 30), bB: -2.6, tF: 0.04, sF: 0.0, tB: -0.04, sB: 0 }),
  roast: (t) => ({ lean: -0.1, aF: 1.25, bF: 1.2 + 0.05 * Math.sin(t * 3), aB: -0.3, bB: 0.2, tF: 1.5, sF: 0.2, tB: 1.4, sB: 0.15 }),
  sunbathe: (t) => ({ lean: 0, aF: 3.0, bF: -1.2, aB: 2.9, bB: -1.3, tF: 0.12, sF: 0.0, tB: -0.25 + 0.05 * Math.sin(t * 2), sB: 0.4 }),
  wave: (t) => ({ lean: 0, aF: 2.6 + 0.35 * Math.sin(t * 12), bF: 3.0, aB: -0.2, bB: -0.1, tF: 0.08, sF: 0.05, tB: -0.08, sB: -0.05 }),
};

// ---------------------------------------------------------------- props
function heli(c, f, x, gy, t) { // rescue helicopter on the pad (the finish)
  const y = gy - 4, rot = t * 40;
  inkShape(c, P([['M', x - 70, y - 30], ['C', x - 70, y - 78, x + 40, y - 86, x + 70, y - 56], ['C', x + 84, y - 40, x + 70, y - 22, x + 40, y - 20], ['L', x - 60, y - 20], ['Z']]), { fill: '#e8402e', rim: '#ffe0b0', light: [0.75, -0.66], rimW: 4, ink: INK, inkW: 3, innerW: 1.2,
    detail: (k) => { k.fillStyle = '#9fd8ff'; k.beginPath(); k.ellipse(x + 38, y - 56, 24, 18, 0.2, 0, 7); k.fill(); k.fillStyle = '#fff'; k.fillRect(x - 40, y - 52, 46, 10); k.fillStyle = '#e8402e'; k.fillRect(x - 22, y - 56, 10, 18); k.fillRect(x - 32, y - 52, 30, 10); } });
  inkShape(c, P([['M', x - 66, y - 52], ['L', x - 170, y - 62], ['L', x - 176, y - 48], ['L', x - 66, y - 34], ['Z']]), { fill: '#c8301e', ink: INK, inkW: 3 });
  c.save(); c.translate(x - 172, y - 56); c.rotate(rot); c.strokeStyle = 'rgba(30,30,30,.8)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-20, 0); c.lineTo(20, 0); c.stroke(); c.restore();
  c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 50, y - 2); c.lineTo(x + 50, y - 2); c.moveTo(x - 30, y - 20); c.lineTo(x - 36, y - 2); c.moveTo(x + 30, y - 20); c.lineTo(x + 36, y - 2); c.moveTo(x, y - 84); c.lineTo(x, y - 96); c.stroke();
  const sp = Math.abs(Math.sin(rot * 0.5)); c.save(); c.globalAlpha = 0.55; c.fillStyle = '#2a2a2a'; c.beginPath(); c.ellipse(x, y - 98, 150 * (0.4 + 0.6 * sp), 5, 0, 0, 7); c.fill(); c.restore();
  glow(f, x + 60, y - 70, 14, '#ff3030', 0.5 + 0.5 * Math.sin(t * 8)); glow(f, x, y - 40, 150, '#ffd890', 0.25);
}
function pillar(c, f, x, gy) { inkShape(c, P([['M', x - 34, gy + 30], ['L', x - 30, gy - 2], ['C', x - 20, gy - 10, x + 20, gy - 10, x + 30, gy - 2], ['L', x + 36, gy + 30], ['Z']]), { fill: linear(c, 0, gy - 10, 0, gy + 30, [[0, '#3a2620'], [1, '#120806']]), rim: '#ffb060', light: [0.3, -0.95], rimW: 3, ink: INK, inkW: 2.5, innerW: 1 });
  c.save(); c.fillStyle = 'rgba(255,170,60,.9)'; for (const dx of [-60, 60]) { c.beginPath(); c.ellipse(x + dx, gy + 4, 22, 4, 0, 0, 7); c.fill(); } c.restore(); glow(f, x, gy + 6, 90, '#ff7a20', 0.6); }
function meltedTV(c, f, x, gy, t) { c.fillStyle = '#2a2a30'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - 30, gy + 2); c.quadraticCurveTo(x - 20, gy - 18, x - 6, gy - 20); c.lineTo(x + 14, gy - 16); c.quadraticCurveTo(x + 30, gy - 6, x + 34, gy + 2); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#5a7aa0'; c.beginPath(); c.ellipse(x + 2, gy - 9, 11, 5, -0.2, 0, 7); c.fill(); for (let s = 0; s < 3; s++) { const ph = (t * 0.7 + s / 3) % 1; c.save(); c.globalAlpha = 0.5 * (1 - ph); c.fillStyle = '#4a4a4a'; c.beginPath(); c.arc(x + s * 8 - 8, gy - 24 - ph * 40, 6 + ph * 8, 0, 7); c.fill(); c.restore(); } }
export function prop(c, f, p, x, gy, t) {
  if (p.k === 'heli') heli(c, f, x, gy, t);
  if (p.k === 'pillar') pillar(c, f, x, gy);
  if (p.k === 'meltTV') meltedTV(c, f, x, gy, t);
}
export function hand(c, f, p, J, st, t) {
  const h = J.hF, fl = st.flip ? -1 : 1;
  if (p.k === 'phone') { c.save(); c.translate(h[0], h[1] - 6); c.rotate(-0.2 * fl); c.fillStyle = '#1a1a22'; c.strokeStyle = '#000'; c.lineWidth = 2; c.fillRect(-7, -12, 14, 22); c.strokeRect(-7, -12, 14, 22); c.fillStyle = '#7ad0ff'; c.fillRect(-5, -10, 10, 15); c.restore(); glow(f, h[0], h[1] - 6, 18, '#bfe8ff', 0.6); if ((t * 2) % 1 < 0.08) glow(f, h[0], h[1] - 8, 60, '#ffffff', 0.9); }
  if (p.k === 'tv') { const mx = (J.hF[0] + J.hB[0]) / 2, my = Math.min(J.hF[1], J.hB[1]) - 18;
    inkShape(c, P([['M', mx - 34, my - 24], ['L', mx + 34, my - 24], ['L', mx + 34, my + 22], ['L', mx - 34, my + 22], ['Z']]), { fill: '#3a3a44', ink: '#000', inkW: 3, detail: (k) => { k.fillStyle = '#6a9ac8'; k.fillRect(mx - 26, my - 17, 44, 32); k.fillStyle = 'rgba(255,255,255,.5)'; k.fillRect(mx - 22, my - 14, 14, 4); } });
    c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); c.moveTo(mx - 6, my - 24); c.lineTo(mx - 16, my - 40); c.moveTo(mx + 6, my - 24); c.lineTo(mx + 16, my - 40); c.stroke(); }
  if (p.k === 'stick') { const tip = [h[0] + fl * 56, h[1] - 22]; c.strokeStyle = '#6a4428'; c.lineWidth = 3; c.beginPath(); c.moveTo(h[0], h[1]); c.lineTo(...tip); c.stroke();
    c.fillStyle = '#fff6e6'; c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); c.ellipse(tip[0], tip[1], 7, 6, 0, 0, 7); c.fill(); c.stroke(); glow(f, tip[0], tip[1] - 6, 16, '#ffb040', 0.8); }
  if (p.k === 'mask') { const hd = J.head; c.save(); c.fillStyle = '#7ab0d8'; c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); c.ellipse(hd[0] + fl * 6, hd[1] + 7, 16, 9, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(hd[0] - fl * 12, hd[1] + 4); c.lineTo(hd[0] - fl * 26, hd[1] + 14 + Math.sin(t * 9) * 3); c.lineWidth = 4; c.strokeStyle = '#7ab0d8'; c.stroke(); c.restore(); }
  if (p.k === 'shades') { const hd = J.head; c.fillStyle = '#111'; c.beginPath(); c.ellipse(hd[0] + fl * 2, hd[1] - 2, 8, 6, 0, 0, 7); c.ellipse(hd[0] + fl * 16, hd[1] - 3, 7, 6, 0, 0, 7); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(hd[0] - fl * 16, hd[1] - 4); c.lineTo(hd[0] + fl * 22, hd[1] - 4); c.stroke(); }
}
export function overlay(c, f, { t, J, st, gy }) {
  if (st.act === 'surf') { const fx = (J.fF[0] + J.fB[0]) / 2, fy = Math.max(J.fF[1], J.fB[1]) + 4;
    inkShape(c, P([['M', fx - 46, fy], ['C', fx - 40, fy - 8, fx + 40, fy - 8, fx + 52, fy - 4], ['L', fx + 44, fy + 8], ['L', fx - 40, fy + 8], ['Z']]), { fill: '#241210', rim: '#ffb060', light: [0.3, -0.95], rimW: 2.5, ink: INK, inkW: 2.5, innerW: 1,
      detail: (k) => { k.strokeStyle = '#ff8a2a'; k.lineWidth = 2; k.beginPath(); k.moveTo(fx - 30, fy + 2); k.lineTo(fx - 4, fy + 4); k.lineTo(fx + 20, fy + 1); k.stroke(); } });
    for (let s = 0; s < 3; s++) { const ph = (t * 2 + s / 3) % 1; c.fillStyle = '#ff9a2a'; c.beginPath(); c.arc(fx - 56 - ph * 40, fy + 2 - Math.sin(ph * Math.PI) * 18, 4, 0, 7); c.fill(); } glow(f, fx, fy + 6, 70, '#ff7a20', 0.6); }
  if (st.act === 'hotfeet') for (const ft of [J.fF, J.fB]) { c.save(); c.translate(ft[0], ft[1] - 2); const s = 0.5 + 0.15 * Math.sin(t * 30); c.fillStyle = '#ff7a1a'; c.strokeStyle = '#3a0c02'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-8 * s * 2, 0); c.quadraticCurveTo(-6, -20 * s * 2, 0, -30 * s * 2); c.quadraticCurveTo(6, -20 * s * 2, 8 * s * 2, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); glow(f, ft[0], ft[1] - 10, 26, '#ff8a2a', 0.8); }
  if (st.act === 'stranded') { for (const dx of [-14, 18]) { const ph = (t * 1.5 + dx) % 1; c.fillStyle = '#c1dafa'; c.beginPath(); c.ellipse(J.head[0] + dx, J.head[1] - 8 + ph * 26, 3, 4.5, 0, 0, 7); c.fill(); } }
}

// ---------------------------------------------------------------- hook: the eruption and the bomb (0 – 1.8 s)
export function makeHook(A) {
  const { View, makeCanvas, tex, HOOK, FILM, drawRig, cycle, PR, ease: E, clamp: CL } = A;
  return new (class {
    constructor() {
      const w = HOOK.w, h = HOOK.h; this.v = new View(w, h);
      const stat = (fn, z, add, ord) => { const [cv, x] = makeCanvas(w, h); fn(x, w, h); return this.v.card(tex(cv), z, add, ord); };
      stat((c) => { c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#0a0408'], [0.4, '#3a0c10'], [0.75, '#9a3010'], [1, '#2a0a06']]); c.fillRect(0, 0, w, h);
        const R = rng(61); c.fillStyle = 'rgba(30,12,14,.85)'; for (let i = 0; i < 14; i++) { const x = R() * w, y = 60 + R() * 320; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + k * 60, y + Math.sin(k) * 10, 80, 26, 0, 0, 7); c.fill(); } } }, -70, false, 10);
      stat((c) => { const R = rng(62); // the volcano: smoke column, cone, crater glow, lava rivers
        c.fillStyle = 'rgba(34,18,20,.95)'; for (let i = 0; i < 18; i++) { const u = i / 17; c.beginPath(); c.arc(560 + Math.sin(u * 4) * 50 + u * 120, 420 - u * 420, 60 + u * 140, 0, 7); c.fill(); }
        const p = P([['M', 40, 980], ['C', 260, 820, 420, 560, 480, 430], ['L', 640, 430], ['C', 700, 560, 860, 820, 1080, 980], ['Z']]); c.fillStyle = '#1a0a0a'; c.fill(p);
        c.save(); c.clip(p); c.lineCap = 'round'; for (let k = 0; k < 7; k++) { let x = 500 + R() * 120, y = 436; c.strokeStyle = '#ff6a14'; c.lineWidth = 8 + R() * 8; c.beginPath(); c.moveTo(x, y); while (y < 990) { x += (R() - 0.5) * 50 + (k - 3) * 14; y += 30 + R() * 20; c.lineTo(x, y); } c.stroke(); c.strokeStyle = '#ffd070'; c.lineWidth = 3; c.stroke(); } c.restore();
        c.strokeStyle = '#050202'; c.lineWidth = 8; c.stroke(p); }, -40, false, 30);
      stat((c) => { glow(c, 560, 430, 300, '#ff6a14', 0.45); glow(c, 560, 430, 90, '#ffe08a', 0.7); c.fillStyle = linear(c, 0, 820, 0, 1060, [[0, 'rgba(255,90,20,0)'], [1, 'rgba(255,110,30,.35)']]); c.fillRect(0, 820, w, 240); }, -39, true, 840);
      stat((c) => { const R = rng(63); c.fillStyle = 'rgba(210,200,190,.55)'; for (let i = 0; i < 260; i++) { const x = R() * w, y = R() * h, r = 1 + R() * 2.5; c.beginPath(); c.ellipse(x, y, r * 1.6, r, 0.4, 0, 7); c.fill(); } }, 5, false, 690);
      [this.playC, this.play] = makeCanvas(w, h); [this.fxC, this.fx] = makeCanvas(w, h);
      this.playT = tex(this.playC); this.fxT = tex(this.fxC); this.v.card(this.playT, 0, false, 500); this.v.card(this.fxT, 0.5, true, 900);
      this.v.setPost({ expo: 1.1, tint: [1.0, 0.84, 0.76], tintAmt: 0.14, vig: 0.6, focus: [0.5, 0.5], bloom: 0.8, sat: 1.0, lift: 0.0, fadeBottom: 200, fadeTop: 30 });
    }
    frame(t) {
      const c = this.play, f = this.fx, w = HOOK.w, h = HOOK.h, gy = 1070, smash = FILM.hook.smash;
      c.clearRect(0, 0, w, h); f.clearRect(0, 0, w, h);
      // lava fountain from the crater
      for (let b = 0; b < 26; b++) { const R = rng(900 + b), ph = (t * (0.7 + R() * 0.5) + R()) % 1, vx = (R() - 0.5) * 520, vy = 700 + R() * 500, x = 560 + vx * ph, y = 430 - vy * ph + 900 * ph * ph; blob(c, f, x, y, 5 + R() * 8); }
      // bombs streaking across the sky (trails), the last one is the big hit
      for (let b = 0; b < 4; b++) { const R = rng(950 + b), t0 = -0.4 + b * 0.25, u = (t - t0) / 1.1; if (u < 0 || u > 1) continue; const x = 560 + (R() * 900 - 200) * u, y = 430 - Math.sin(u * Math.PI) * 300 + u * 500; c.save(); c.strokeStyle = 'rgba(60,40,40,.6)'; c.lineWidth = 14; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 60 * (R() - 0.3), y - 80); c.stroke(); c.restore(); blob(c, f, x, y, 12); }
      const bx0 = 560, by0 = 430, bx1 = 640, by1 = gy - 10, ub = CL((t - (smash - 0.7)) / 0.7, 0, 1);
      if (t < smash) { const x = bx0 + (bx1 - bx0) * ub, y = by0 + (by1 - by0) * ub - Math.sin(ub * Math.PI) * 260; c.save(); c.strokeStyle = 'rgba(50,30,30,.7)'; c.lineWidth = 30; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 40, y - 140); c.stroke(); c.restore(); blob(c, f, x, y, 34); }
      // ground: black rock with glowing cracks
      const ground = P([['M', 0, gy - 10], ['C', 300, gy - 20, 700, gy, w, gy - 8], ['L', w, h], ['L', 0, h], ['Z']]);
      inkShape(c, ground, { fill: linear(c, 0, gy - 20, 0, h, [[0, '#2a1612'], [1, '#0a0604']]), rim: '#ffa060', light: [-0.4, -0.9], rimW: 5, ink: '#050302', inkW: 6, innerW: 2.5,
        detail: (k) => { const R = rng(64); k.strokeStyle = '#ff6a14'; k.lineWidth = 4; for (let i = 0; i < 12; i++) { let x = R() * w, y = gy + 10 + R() * 50; k.beginPath(); k.moveTo(x, y); for (let s = 0; s < 4; s++) { x += 30 + R() * 30; y += (R() - 0.5) * 16; k.lineTo(x, y); } k.stroke(); } } });
      glow(f, 560, gy, 400, '#ff5a10', 0.2);
      // stickman sprinting right, then thrown by the blast
      if (t < smash) drawRig(c, { x: 760 + t * 60, ground: gy - 4, H: 105, pose: cycle('run', t * 15), tint: '#fff4ec' });
      else { const u = t - smash; drawRig(c, { x: 820 + u * 140, hipY: gy - 240 - 640 * u + 760 * u * u, H: 105, pose: cycle('flail', t * 14), rot: u * 6, tint: '#fff4ec', headMark: true, injured: ['eF'] }); }
      if (t >= smash) { const k = CL((t - smash) / 0.6, 0, 1); PR.starburst(f, bx1, by1 - 30, 120 + 200 * k, 1 - k, '#ffe08a'); PR.debris(c, bx1, by1, k * 1.4, 3, 2.8, '#2a1410');
        for (let i = 0; i < 12; i++) { const a = -0.2 - i * 0.26, d = 60 + 380 * k * (0.6 + (i % 3) * 0.3); blob(c, f, bx1 + Math.cos(a) * d, by1 - 40 + Math.sin(a) * d * 0.8 + 500 * k * k, 9 + (i % 3) * 4); }
        glow(f, bx1, by1 - 40, 420 * (1 - k * 0.6), '#ffb040', 1 - k); }
      this.playT.needsUpdate = true; this.fxT.needsUpdate = true;
      const u = t - smash; let fl = [0, 0, 0, 0];
      if (u >= 0 && u < 0.32) { const a = u < 0.06 ? 0.75 * u / 0.06 : 0.75 * (1 - (u - 0.06) / 0.26); fl = [1, 0.55, 0.15, a]; }
      this.v.post.uniforms.flash.value.set(...fl);
      const sh = u > 0 && u < 0.3 ? [Math.sin(t * 90) * 20 * (1 - u / 0.3), Math.cos(t * 70) * 20 * (1 - u / 0.3)] : [Math.sin(t * 40) * 2, Math.cos(t * 33) * 2];
      this.v.draw(0, HOOK.y, sh);
    }
  })();
}
