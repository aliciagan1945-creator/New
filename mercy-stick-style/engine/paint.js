// Canvas2D painting helpers for the Mercy Stick look: flat fill, one hard cel-shade band, thin fold lines, warm-black outline.
export const INK = '#1a0d08';      // warm near-black outline
export const OUT_W = 2.5;          // outline width in 720-space px
export const SS = 3;               // supersampling of part canvases (720-space px → texture px)

export function P(cmds) { // [['M',x,y],['L',x,y],['Q',cx,cy,x,y],['C',...],['Z']] → Path2D
  const p = new Path2D();
  for (const c of cmds) {
    if (c[0] === 'M') p.moveTo(c[1], c[2]); else if (c[0] === 'L') p.lineTo(c[1], c[2]);
    else if (c[0] === 'Q') p.quadraticCurveTo(c[1], c[2], c[3], c[4]);
    else if (c[0] === 'C') p.bezierCurveTo(c[1], c[2], c[3], c[4], c[5], c[6]);
    else if (c[0] === 'Z') p.closePath();
  }
  return p;
}
export function ell(x, y, rx, ry, rot = 0) { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); return p; }
export function rrect(x, y, w, h, r) { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; }

// fill → optional shade (a clip region painted darker) → optional detail fn (clipped) → outline
export function ink(c, path, { fill, shade, shadeFn, detail, line = OUT_W, stroke = INK, noStroke } = {}) {
  c.save();
  c.fillStyle = fill; c.fill(path);
  if (shade && shadeFn) { c.save(); c.clip(path); c.fillStyle = shade; shadeFn(c); c.restore(); }
  if (detail) { c.save(); c.clip(path); detail(c); c.restore(); }
  if (!noStroke) { c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = line; c.strokeStyle = stroke; c.stroke(path); }
  c.restore();
}
export function lines(c, pts, color, w = 1.2) { // thin inner detail line(s): pts = [[x,y],[x,y],...] or array of such
  c.save(); c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
  const arr = Array.isArray(pts[0][0]) ? pts : [pts];
  for (const s of arr) { c.beginPath(); c.moveTo(s[0][0], s[0][1]); for (let i = 1; i < s.length; i++) { const q = s[i]; if (q.length === 4) c.quadraticCurveTo(q[0], q[1], q[2], q[3]); else c.lineTo(q[0], q[1]); } c.stroke(); }
  c.restore();
}
export function glow(c, x, y, r, color, a = 1) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save(); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
