// Small helpers: easing, keys, smooth curves, seeded noise.
import * as THREE from '../node_modules/three/build/three.module.js';
export { THREE };
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, k) => a + (b - a) * k;
export const inv = (a, b, t) => clamp((t - a) / (b - a));
export const ease = { lin: k => k, io: k => k * k * (3 - 2 * k), io5: k => k < .5 ? 16 * k ** 5 : 1 - (-2 * k + 2) ** 5 / 2, out: k => 1 - (1 - k) ** 3, in: k => k ** 3, in2: k => k * k, out2: k => 1 - (1 - k) ** 2, back: k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2 };
export const S = (a, b, t, e = 'io') => ease[e](inv(a, b, t));
export const hash = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + 1.3) * 43758.5453; return s - Math.floor(s); };
export function lerpDeep(a, b, k) {
  if (typeof a === 'number' && typeof b === 'number') return mix(a, b, k);
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => lerpDeep(v, b[i], k));
  if (a && b && typeof a === 'object') { const o = { ...b }; for (const n in a) o[n] = n in b ? lerpDeep(a[n], b[n], k) : a[n]; return o; }
  return k < .5 ? a : b;
}
export function key(t, ks) { // [[time, value, ease into it], ...]
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) return lerpDeep(ks[i - 1][1], ks[i][1], ease[ks[i][2] || 'io'](inv(ks[i - 1][0], ks[i][0], t)));
  return ks[ks.length - 1][1];
}
const flat = v => typeof v === 'number' ? [v] : Array.isArray(v) ? v.flatMap(flat) : Object.keys(v).sort().flatMap(k => flat(v[k])), unflat = (v, a) => typeof v === 'number' ? a.shift() : Array.isArray(v) ? v.map(x => unflat(x, a)) : Object.fromEntries(Object.keys(v).sort().map(k => [k, unflat(v[k], a)]));
export function curve(t, ks) { // [[time, value], ...]
  const n = ks.length; if (t <= ks[0][0]) return ks[0][1]; if (t >= ks[n - 1][0]) return ks[n - 1][1]; const F = ks.map(k => flat(k[1])), T = ks.map(k => k[0]); let i = 0; while (t > T[i + 1]) i++;
  const h = T[i + 1] - T[i], x = (t - T[i]) / h, out = F[0].map((_, c) => { const d = j => (F[j + 1][c] - F[j][c]) / (T[j + 1] - T[j]), m = j => { if (j === 0) return d(0) * .6; if (j === n - 1) return d(n - 2) * .6; const a = d(j - 1), b = d(j); if (a * b <= 0) return 0; const h0 = T[j] - T[j - 1], h1 = T[j + 1] - T[j], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; return (w1 + w2) / (w1 / a + w2 / b); }; const x2 = x * x, x3 = x2 * x; return F[i][c] * (2 * x3 - 3 * x2 + 1) + F[i + 1][c] * (3 * x2 - 2 * x3) + h * (m(i) * (x3 - 2 * x2 + x) + m(i + 1) * (x3 - x2)); });
  return unflat(ks[0][1], out);
}
export const hex = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];

