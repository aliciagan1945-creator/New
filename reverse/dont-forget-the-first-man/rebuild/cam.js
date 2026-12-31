// Camera fitting: find position, yaw and pitch so that known 3D points land on the picture positions measured on the reference.
import { HT, W } from './engine.js';
const D = Math.PI / 180;
export const dirOf = (yaw, pitch) => [Math.cos(yaw * D) * Math.cos(pitch * D), Math.sin(pitch * D), Math.sin(yaw * D) * Math.cos(pitch * D)];
export function project(c, P) { const f = dirOf(c.yaw, c.pitch), r = [-Math.sin(c.yaw * D), 0, Math.cos(c.yaw * D)], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], d = [P[0] - c.p[0], P[1] - c.p[1], P[2] - c.p[2]], z = d[0] * f[0] + d[1] * f[1] + d[2] * f[2]; let x = (d[0] * r[0] + d[1] * r[1] + d[2] * r[2]) / z, y = (d[0] * u[0] + d[1] * u[1] + d[2] * u[2]) / z; const a = -(c.roll || 0) * D, X = x * Math.cos(a) - y * Math.sin(a), Y = x * Math.sin(a) + y * Math.cos(a), k = 1 / Math.tan(c.fov * D / 2); return [.5 + X * k * .5 * (16 / 9), .5 - Y * k * .5, z]; }
export function fit(init, pts, lam = [.02, .02, .02, .002, .002]) {
  let v = [...init.p, init.yaw, init.pitch]; const v0 = [...v], mk = v => ({ ...init, p: v.slice(0, 3), yaw: v[3], pitch: v[4] });
  const res = v => { const c = mk(v), r = []; for (const [P, x, y, w = 1] of pts) { const q = project(c, P); if (q[2] < .1) { r.push(5, 5); continue; } if (x != null) r.push((q[0] - x) * .5625 * 10 * w); if (y != null) r.push((q[1] - y) * 10 * w); } v.forEach((x, i) => r.push((x - v0[i]) * lam[i])); return r; };
  let mu = .01, r = res(v), E = r.reduce((a, b) => a + b * b, 0);
  for (let it = 0; it < 120; it++) {
    const h = [.001, .001, .001, .01, .01], J = v.map((_, j) => { const q = [...v]; q[j] += h[j]; return res(q).map((a, i) => (a - r[i]) / h[j]); }), n = v.length, A = [], b = [];
    for (let i = 0; i < n; i++) { A.push([]); for (let j = 0; j < n; j++) A[i][j] = J[i].reduce((s, a, k) => s + a * J[j][k], 0); b.push(-J[i].reduce((s, a, k) => s + a * r[k], 0)); A[i][i] *= 1 + mu; A[i][i] += 1e-9; }
    for (let i = 0; i < n; i++) { for (let j = i + 1; j < n; j++) { const f = A[j][i] / A[i][i]; for (let k = i; k < n; k++) A[j][k] -= f * A[i][k]; b[j] -= f * b[i]; } } const d = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let k = i + 1; k < n; k++) s -= A[i][k] * d[k]; d[i] = s / A[i][i]; }
    const q = v.map((x, i) => x + Math.max(-20, Math.min(20, d[i]))), r2 = res(q), E2 = r2.reduce((a, b) => a + b * b, 0); if (E2 < E) { const done = E - E2 < 1e-10; v = q; r = r2; E = E2; mu *= .4; if (done) break; } else { mu *= 4; if (mu > 1e8) break; }
  }
  const c = mk(v); c.err = Math.sqrt(E); return c;
}
export const toCam = c => { const d = dirOf(c.yaw, c.pitch); return { p: c.p, l: [c.p[0] + d[0], c.p[1] + d[1], c.p[2] + d[2]], fov: c.fov, roll: c.roll || 0 }; };
// ground point seen at picture position (x, y)
export function groundAt(c, x, y, gy = 0) { const f = dirOf(c.yaw, c.pitch), r = [-Math.sin(c.yaw * D), 0, Math.cos(c.yaw * D)], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], k = Math.tan(c.fov * D / 2), X = (x - .5) * 2 * k * .5625, Y = (.5 - y) * 2 * k, a = -(c.roll || 0) * D, xx = X * Math.cos(a) + Y * Math.sin(a), yy = -X * Math.sin(a) + Y * Math.cos(a); const d = [0, 1, 2].map(i => f[i] + r[i] * xx + u[i] * yy), t = (gy - c.p[1]) / d[1]; return [c.p[0] + d[0] * t, gy, c.p[2] + d[2] * t]; }
