// Shared Mercy Stick kit: title cards (cached, 9-frame fade + blur swap), burst, badges, GRACE stamp.
import { ink, glow, clamp, lerp, easeOut } from './paint.js';
const W = 720, S = 1.5, FPS = 60;
const seg = (t, a, b) => clamp((t - a) / (b - a)), sm = (u) => u * u * (3 - 2 * u);
export const RED = ['#ff4b3e', ['#3a0000', '#7a0d0a', '#b0201a']], GOLD = ['#ffd367', ['#a0640f', '#e8961c', '#ffc23a']], YEL = ['#f3d36b', ['#a0640f', '#e8961c', '#ffc23a']];
export function measureTracked(c, str, track) { let w = 0; for (const ch of str) w += c.measureText(ch).width + track; return w - track; }
export function drawTrackedAt(c, str, x, y, track, mode) { let cx = x; for (const ch of str) { mode === 'stroke' ? c.strokeText(ch, cx, y) : c.fillText(ch, cx, y); cx += c.measureText(ch).width + track; } }
export function paintCard(c, card) {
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
export function cardLayer(t, CARDS) { // returns [index, alpha, blur]
  let i = 0; for (let k = 0; k < CARDS.length; k++) if (t >= CARDS[k].t) i = k;
  const next = CARDS[i + 1] ? CARDS[i + 1].t : 99, D = 9 / FPS, G = 3 / FPS;
  if (t > next - D - G) { const u = seg(t, next - D - G, next - G); return [i, 1 - u, u]; }
  if (i > 0 && t < CARDS[i].t + D) { const u = seg(t, CARDS[i].t, CARDS[i].t + D); return [i, u, 1 - u]; }
  return [i, 1, 0];
}
export function burst(c, x, y, age) { // circle-burst kit for the landing
  if (age < 0 || age > 1.1) return; const a = 1 - age / 1.1;
  c.save(); c.globalCompositeOperation = 'lighter';
  glow(c, x, y, 160 + age * 140, `rgba(255,220,130,${0.6 * a})`);
  c.strokeStyle = `rgba(255,236,170,${a})`; c.lineWidth = 5 * a + 1; c.beginPath(); c.ellipse(x, y, 40 + age * 300, (40 + age * 300) * 0.24, 0, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 16; i++) { const ang = (i / 16) * Math.PI * 2, r0 = 115 + age * 200, r1 = r0 + 40 * a; c.beginPath(); c.moveTo(x + Math.cos(ang) * r0, y - 140 + Math.sin(ang) * r0 * 0.9); c.lineTo(x + Math.cos(ang) * r1, y - 140 + Math.sin(ang) * r1 * 0.9); c.strokeStyle = `rgba(255,240,190,${0.9 * a})`; c.lineWidth = 3; c.stroke(); }
  c.restore();
}
export function badge(c, x, y, txt, col, age) {
  if (age < 0) return; const s = age < 0.18 ? lerp(0.2, 1.18, easeOut(age / 0.18)) : lerp(1.18, 1, sm(seg(age, 0.18, 0.3))); const a = clamp(1 - (age - 2.0) / 0.25);
  if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); c.font = '900 26px Barlow'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const w = c.measureText(txt).width + 34, p = new Path2D(); p.roundRect(-w / 2, -21, w, 42, 21);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.translate(0, 4); c.fill(p); c.translate(0, -4);
  ink(c, p, { fill: col, line: 3, stroke: '#140a04', detail: (x) => { x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(-w / 2, -21, w, 14); } });
  c.lineWidth = 4; c.strokeStyle = '#140a04'; c.lineJoin = 'round'; c.strokeText(txt, 0, 1); c.fillStyle = '#ffffff'; c.fillText(txt, 0, 1);
  c.restore();
}
export function graceStamp(c, t, t0 = 23.0, y0 = 520) {
  const age = t - t0; if (age < 0) return; const a = clamp(1 - (age - 2.15) / 0.25); if (a <= 0) return;
  const s = age < 0.16 ? lerp(2.3, 0.94, easeOut(age / 0.16)) : lerp(0.94, 1, sm(seg(age, 0.16, 0.3)));
  c.save(); c.globalAlpha = a; c.translate(360, y0); c.rotate(-0.11); c.scale(s, s);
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
